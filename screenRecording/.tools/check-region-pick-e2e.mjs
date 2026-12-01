/*
 * 桌面级区域选区验收。
 *
 * ── 这个套件守的是什么 ──────────────────────────────────────────────
 * 用户的要求：区域录制要在**自己的屏幕上**框选，而不是把画面投射进插件窗口里选。
 *
 * 实现分两条路，本套件两条都要验：
 *   A. 宿主开放 `api.overlay.selectRegion` → 必须走桌面覆盖层（用户要的那条）；
 *   B. 宿主没开放 → 退回插件窗口内选区，且**如实提示**，不能假装能桌面框选。
 *
 * 坐标换算的正确性由 check-region-pick.mjs 的 23 项确定性单测兜底（纯逻辑、更快），
 * 这里只验「界面确实调了宿主、确实按选区取流、确实显示结果」。
 *
 * 用法：node .tools/check-region-pick-e2e.mjs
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

console.log('=== A. 产物静态校验（两类界面都在包内）===')
const js = readFileSync('dist/index.js', 'utf8')
check('包含桌面级框选组件', js.includes('在真实屏幕上框选'))
check('包含降级的窗口内选区组件', js.includes('拖拽移动选区'))
check('调用了宿主的 overlay.selectRegion', js.includes('selectRegion'))
check('按宿主能力二选一（hasRegionOverlay）', js.includes('hasRegionOverlay'))
check('录制期调用 holdSessionReset', js.includes('holdSessionReset'))
check('声明了 screen:capture 权限', readFileSync('dist/manifest.json', 'utf8').includes('screen:capture'))
check('区域模式会按框选所在屏取流（chooseDisplayForRect）', js.includes('chooseDisplayForRect'))
check('坐标换算走 regionToVideoRect', js.includes('regionToVideoRect'))

console.log('\n=== B. 宿主开放 overlay：必须走真实桌面框选 ===')
const chrome = await launchChrome(10280)
try {
  const page = await createPage(chrome.port, {
    width: 1200,
    height: 860,
    api: 'mock',
    // 新版宿主：开放 screen:capture（含 overlay.selectRegion）
    exposeScreenCapture: true,
    exposeSources: false,
    // 让假覆盖层返回一个明确的矩形，便于断言换算结果
    regionRect: { x: 0, y: 0, width: 640, height: 400 },
    defaultMode: 'region',
    fresh: true,
    maxFrames: 60,
    settle: 3000
  })

  const initial = await page.evaluate(`
    return {
      hasDesktopPick: Boolean(document.querySelector('.pick-stage')),
      hasLegacyPick: Boolean(document.querySelector('.stage canvas, .region .stage')),
      startDisabled: Boolean(document.querySelector('.float-start')?.disabled),
      pickBtn: (document.querySelector('.pick-btn')||{}).textContent?.trim() || '',
      hasPreview: Boolean(document.querySelector('.pick-live')),
      hasPanel: Boolean(document.querySelector('.settings-panel'))
    }
  `, 20000)
  console.log('初始状态：', JSON.stringify(initial))
  check('走的是桌面级框选界面（不是窗口内选区）', initial.hasDesktopPick === true)
  check('未框选时不能直接开录', initial.startDisabled === true)
  check('按钮文案引导去屏幕上框选', initial.pickBtn.includes('框选'), initial.pickBtn)
  check('未框选时不显示区域预览', initial.hasPreview === false)
  check('未框选时不占右栏（引导区占满宽度）', initial.hasPanel === false)

  // 点「在屏幕上框选」→ 应调用宿主 overlay 并回显结果。
  // 注意等待时间：框选后要按新的目标屏重新取流，取流要等真机解码，
  // 给足 4s，否则会在「按钮还没解禁」的中间态上误判失败。
  const picked = await page.evaluate(`
    document.querySelector('.pick-btn').click()
    await new Promise(r => setTimeout(r, 4000))
    const panel = document.querySelector('.settings-panel')
    const panelBox = panel ? panel.getBoundingClientRect() : null
    const liveBox = (document.querySelector('.pick-live')||{getBoundingClientRect:()=>null}).getBoundingClientRect()
    const canvas = document.querySelector('.pick-live canvas')
    return {
      regionSelectCalls: window.__api.__mock.regionSelectCalls.length,
      doneText: (document.querySelector('.pick-done .pick-title')||{}).textContent?.trim() || '',
      startDisabled: Boolean(document.querySelector('.float-start')?.disabled),
      requested: window.__api.__mock.requestedSources.slice(),
      hasPreview: Boolean(document.querySelector('.pick-live')),
      hasCanvas: Boolean(canvas),
      canvasSize: canvas ? (canvas.width + 'x' + canvas.height) : '',
      hasPanel: Boolean(panel),
      panelWidth: panelBox ? Math.round(panelBox.width) : 0,
      previewWidth: liveBox ? Math.round(liveBox.width) : 0,
      hasFloatBar: Boolean(document.querySelector('.float-bar')),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      panelStartDisabled: Boolean(panel && panel.querySelector('.start') && panel.querySelector('.start').disabled)
    }
  `, 30000)
  console.log('框选后：', JSON.stringify(picked))
  check('确实调用了宿主的桌面覆盖层', picked.regionSelectCalls >= 1, `${picked.regionSelectCalls} 次`)
  check('回显了框选结果尺寸（640 × 400）', picked.doneText.includes('640'), picked.doneText)
  check('框选后可以开始录制', picked.startDisabled === false)
  check('按框选所在屏取流（带 sourceId，不是整屏）',
    picked.requested.some((item) => item.kind === 'screen' && item.sourceId),
    JSON.stringify(picked.requested))

  console.log('\n=== B2. 框选完成后：自动显示面板 + 红框内预览该区域 ===')
  check('框选完成后自动显示右侧面板', picked.hasPanel === true)
  check('面板有可用宽度', picked.panelWidth >= 200, `${picked.panelWidth}px`)
  check('红框内出现区域预览', picked.hasPreview === true)
  check('预览真的画出了裁剪画面（canvas 尺寸 = 选区像素）',
    picked.canvasSize === '640x400', picked.canvasSize)
  check('预览占到了可用宽度', picked.previewWidth >= 200, `${picked.previewWidth}px`)
  check('面板出现后悬浮栏让位（不重复摆一份勾选项）', picked.hasFloatBar === false)
  check('面板里的「开始录制」可用', picked.panelStartDisabled === false)
  check('无横向溢出', picked.overflow === false)

  // 真的开录：确认 holdSessionReset 被调用（录制期不被会话重置踢掉）
  /*
   * 区域模式现在也有倒计时（用户要求三种模式都要有），所以点开始之后
   * **先进入 countdown**，等它走完才真正起录。等待时间必须盖过 3 秒倒计时，
   * 否则量到的是倒计时中途的状态：hold 还没申请、预览合成器也还没拆。
   */
  const recording = await page.evaluate(`
    document.querySelector('.settings-panel .start').click()
    await new Promise(r => setTimeout(r, 5500))
    return {
      holds: window.__api.__mock.holdCalls.slice(),
      stage: document.querySelector('.sr-root')?.dataset.stage || '',
      canvasDuringRec: Boolean(document.querySelector('.pick-live canvas'))
    }
  `, 25000)
  console.log('开录后：', JSON.stringify(recording))
  check('区域模式点开始先走倒计时再起录（最终进入录制态）',
    recording.stage === 'recording', `阶段=${recording.stage}`)
  check('录制开始后压住了会话重置（hold=true）',
    recording.holds.includes(true), JSON.stringify(recording.holds))
  /*
   * 录制期预览必须停：开录后主窗口会被收起，没人看画面，
   * 而合成器是一条 30fps 的 rAF + drawImage 循环，白占 CPU 与录制抢资源。
   */
  check('录制期拆掉预览合成器（不空转抢 CPU）',
    recording.canvasDuringRec === false, `canvas=${recording.canvasDuringRec}`)

  /*
   * 结束录制 → 结果页 → 点「重新录制」回到 idle。
   * 结果页会整体替换工作区（canvas 自然不存在），所以必须在回到 idle 之后再断言预览恢复。
   * 用 F10 结束：这才是用户真实路径（录制期主窗口已收起，界面按钮点不到）。
   */
  const afterStop = await page.evaluate(`
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
    await new Promise(r => setTimeout(r, 4000))
    const stageAfterStop = document.querySelector('.sr-root')?.dataset.stage || ''
    const btn = [...document.querySelectorAll('.result button')].find(b => b.textContent.includes('重新录制'))
    if (btn) btn.click()
    await new Promise(r => setTimeout(r, 4500))
    return {
      stageAfterStop,
      stage: document.querySelector('.sr-root')?.dataset.stage || '',
      canvasBack: Boolean(document.querySelector('.pick-live canvas'))
    }
  `, 40000)
  console.log('结束后：', JSON.stringify(afterStop))
  check('结束录制后进入结果页', afterStop.stageAfterStop === 'result', afterStop.stageAfterStop)
  check('回到待录制后区域预览自动恢复',
    afterStop.canvasBack === true, `stage=${afterStop.stage}`)

  await page.close()
} finally {
  chrome.kill()
}

console.log('\n=== C. 宿主未开放 overlay：如实降级为窗口内选区 ===')
const chrome2 = await launchChrome(10281)
try {
  const page = await createPage(chrome2.port, {
    width: 1200,
    height: 860,
    api: 'mock',
    // 不开放 screen:capture：overlay 为 null，应走窗口内选区
    exposeScreenCapture: false,
    exposeSources: false,
    defaultMode: 'region',
    fresh: true,
    maxFrames: 60,
    settle: 3000
  })
  const fallback = await page.evaluate(`
    return {
      hasDesktopPick: Boolean(document.querySelector('.pick-stage')),
      hasLegacyPick: Boolean(document.querySelector('.region .stage')),
      hasFloatBar: Boolean(document.querySelector('.float-bar'))
    }
  `, 20000)
  console.log('降级状态：', JSON.stringify(fallback))
  check('未开放 overlay 时不显示桌面框选界面', fallback.hasDesktopPick === false)
  check('退回窗口内选区（功能仍完整）', fallback.hasLegacyPick === true)
  check('配置栏仍在（可选声音与操作）', fallback.hasFloatBar === true)
  await page.close()
} finally {
  chrome2.kill()
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
