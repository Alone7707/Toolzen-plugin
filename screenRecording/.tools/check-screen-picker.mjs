/*
 * 全屏「选择录制屏幕」验收。
 *
 * ── 这个套件守的是什么缺陷 ────────────────────────────────────────────
 * 用户反馈：**全屏录制录的是所有屏幕**，而且没法选。
 *
 * 根因（已在宿主 app.asar 里核实）：ToolZen **没有**开放屏幕源枚举
 * （desktopCapturer.getSources 不存在，只有 screen:all-displays 这类显示器接口）。
 * 于是插件旧逻辑判定「不能选屏幕」→ 不带 sourceId → 取流落到旧式桌面约束的
 * 整屏兜底分支，抓的是 kFullDesktopScreenId（所有显示器拼成一张）。
 *
 * 修法：宿主给了显示器清单，插件就自己合成 `screen:<下标>:0` 作为采集源 id
 * （Chromium 的 DesktopMediaID 格式，旧式 getUserMedia 认这个字符串）。
 *
 * ── 沙箱限制（已定位清楚）────────────────────────────────────────────
 * 只要假宿主**枚举出**任何 kind:'screen' 的源，本沙箱的单进程渲染进程就整体无响应：
 *   · 截图超时（合成器也走不了）→ 不是 JS 死循环，是渲染进程卡住；
 *   · 连「取流永远返回 null」「源列表只有一块屏幕」「完全不取流」也一样卡；
 *   · 换成 kind:'window' 的源立刻正常。
 * 因此浏览器部分**刻意用 stripSources 摘掉枚举** —— 这恰好就是真实 ToolZen 的
 * 环境，既能验证修复、又绕开沙箱限制。逻辑正确性由 check-screens.mjs 的
 * 32 项确定性单测兜底。
 *
 * 用法：node .tools/check-screen-picker.mjs
 */
import { readFileSync } from 'node:fs'
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== A. 产物静态校验 ===')
const js = readFileSync('dist/index.js', 'utf8')

check('产物包含屏幕选择器组件', js.includes('sr-screen-picker'))
check('选择器标题为「录制屏幕」', js.includes('录制屏幕'))
check('具备 canPickScreen 能力位', js.includes('canPickScreen'))
// 核心：全屏模式必须和窗口模式一样带上 sourceId
check('全屏模式会带上 sourceId（wantsSource 含 fullscreen）',
  js.includes('mode.value === "window" || mode.value === "fullscreen"'),
  '检查 wantsSource 判定')
// 核心：不能再出现「只有窗口模式才要 source」的老逻辑
check('不再只给窗口模式指定 source',
  !/const wantsSource = mode.value === "window";/.test(js))
// 核心：宿主不开放枚举时，也要靠显示器清单自造 source id
check('包含自造采集源 id 的逻辑（screen:<下标>:0）',
  js.includes('screen:') && (js.includes('screen:${') || js.includes('screen:" +') || /screen:\d/.test(js)),
  '检查 buildScreenCatalog 的合成分支是否进包')
check('包含屏幕目录模块（listScreens）', js.includes('listScreens'))
check('能力位不再只依赖枚举（canPickScreen 含 hasDisplayListApi）',
  js.includes('hasDisplayListApi'))
// 单屏/多屏：选择器只在 >1 块时出现
check('选择器仅在多屏时出现', js.includes('screenCatalog.value.length > 1'))
// 切换屏幕会重新取流
check('切换屏幕会重新取流', js.includes('mode.value === "window" || mode.value === "fullscreen"'))
// 主屏标记
check('选择器支持主屏标记', js.includes('primary-badge'))
// 顺序假设的自我纠正
check('会核对实际录到的屏幕（matchScreenBySize）', js.includes('matchScreenBySize'))
check('顺序不符时会纠正映射（reconcileScreenIdMap）', js.includes('reconcileScreenIdMap'))

console.log('\n=== B. 真实 ToolZen 环境：无枚举能力，但必须能选屏幕 ===')
const chrome = await launchChrome(10280)
try {
  const page = await createPage(chrome.port, {
    width: 1398,
    height: 950,
    api: 'mock',
    // 摘掉枚举：这正是真实 ToolZen 的环境（只有显示器清单，没有 getSources）
    stripSources: true,
    fresh: true,
    maxFrames: 60,
    settle: 3000
  })

  const data = await page.evaluate(`
    const v = document.querySelector('.frame video')
    const chips = [...document.querySelectorAll('.sr-screen-picker .screen-chip')]
    const api = window.__api
    return {
      hasPicker: Boolean(document.querySelector('.sr-screen-picker')),
      chipCount: chips.length,
      chipLabels: chips.map(el => el.textContent.replace(/\\s+/g, ' ').trim()),
      selectedIndex: chips.findIndex(el => el.classList.contains('is-on')),
      primaryIndex: chips.findIndex(el => el.querySelector('.primary-badge')),
      requested: (api && api.__mock && api.__mock.requestedSources) ? api.__mock.requestedSources.slice() : [],
      videoSize: v ? (v.videoWidth + 'x' + v.videoHeight) : '无 video',
      docScrollH: document.documentElement.scrollHeight,
      hasNotice: Boolean(document.querySelector('.notice')),
      tabs: [...document.querySelectorAll('.tab')].map(el => el.textContent.trim())
    }
  `, 20000)
  console.log('场景数据：', JSON.stringify({
    hasPicker: data.hasPicker,
    chipCount: data.chipCount,
    chipLabels: data.chipLabels,
    selectedIndex: data.selectedIndex,
    primaryIndex: data.primaryIndex,
    requested: data.requested,
    videoSize: data.videoSize
  }))

  check('无枚举能力时**仍然显示**屏幕选择器（核心修复）', data.hasPicker === true)
  check('列出全部两块屏幕', data.chipCount === 2, `实际 ${data.chipCount}`)
  check('默认选中主显示器', data.selectedIndex === 0, `选中下标 ${data.selectedIndex}`)
  check('主屏有「主」标记', data.primaryIndex === 0)
  // 核心：绝不能不带 sourceId —— 那就是「录了所有屏幕」的旧行为
  const firstReq = data.requested.find((item) => item.kind === 'screen')
  check('取流带上了选中屏幕的 sourceId（而非空=整屏）',
    Boolean(firstReq && firstReq.sourceId), `sourceId=${firstReq ? firstReq.sourceId : '（无请求）'}`)
  check('sourceId 是合成的 screen:0:0 形式',
    Boolean(firstReq && /^screen:0:0$/.test(firstReq.sourceId)), firstReq ? firstReq.sourceId : '')
  check('预览真的出画',
    /^\d+x\d+$/.test(data.videoSize) && !data.videoSize.startsWith('0x'), data.videoSize)
  check('不报错', data.hasNotice === false)
  check('无纵向溢出', data.docScrollH <= 950, `文档高=${data.docScrollH}`)
  check('界面结构完整（三个模式 Tab 仍在）', data.tabs.length === 3, data.tabs.join(' / '))

  console.log('\n=== C. 切到「屏幕 2」必须真的换源 ===')
  const switched = await page.evaluate(`
    const chips = [...document.querySelectorAll('.sr-screen-picker .screen-chip')]
    if (chips.length < 2) return { ok: false, reason: '没有第二块屏幕可选' }
    chips[1].click()
    await new Promise(r => setTimeout(r, 1500))
    const api = window.__api
    const req = (api.__mock.requestedSources || []).filter(i => i.kind === 'screen')
    const after = [...document.querySelectorAll('.sr-screen-picker .screen-chip')]
    return {
      ok: true,
      lastSourceId: req.length ? req[req.length - 1].sourceId : '',
      allSourceIds: req.map(i => i.sourceId),
      selectedIndex: after.findIndex(el => el.classList.contains('is-on'))
    }
  `, 20000)
  console.log('切换后：', JSON.stringify(switched))

  check('点击第二块屏幕后重新取流', switched.ok === true, switched.reason || '')
  check('第二次取流用的是 screen:1:0（不是仍抓屏幕 1）',
    switched.lastSourceId === 'screen:1:0', `实际=${switched.lastSourceId}`)
  check('选中态跟着切到第二块屏幕', switched.selectedIndex === 1, `下标=${switched.selectedIndex}`)
  check('两次取流的 sourceId 不同（确实换了源）',
    new Set(switched.allSourceIds || []).size >= 2, (switched.allSourceIds || []).join(' → '))

  await page.close()
} finally {
  chrome.kill()
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
