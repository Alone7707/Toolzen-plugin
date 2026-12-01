/*
 * 骨架契约检查：验证「scoped 样式失效」时骨架**依然成立**。
 *
 * 背景：客户端里插件样式由运行时注入 <style>。一旦 scoped 选择器
 * （[data-v-xxx]）没命中，只有 scoped 规则的骨架会整体退化成 display:block，
 * 导致配置栏掉到预览下面、预览被挤成一条红边、文档被撑高（真实故障）。
 * App.vue 因此把骨架放在非 scoped 块里兜底，本脚本就是那份兜底的回归测试。
 *
 * 判据刻意**不是**「两种模式像素级相同」——scoped 生效时组件自带的
 * padding / border 本来就会让尺寸差几像素（例如 .content 的 15px 内边距、
 * .app-header 的 1px 下边框）。真正要守的是**骨架关系**：
 *   · 不溢出、配置栏在预览右侧（不是掉到下面）；
 *   · 预览框有合理高度、没被压扁；
 *   · 图标没有退回浏览器默认尺寸；
 *   · 两种模式的骨架尺寸差异在「内边距/边框」量级之内。
 *
 * 用法：node .tools/check-skeleton.mjs
 * 每个场景各起一个独立 Chromium：受限沙箱下浏览器进程只能稳定服务
 * 启动时那一个页面，复用同一进程会让后一个场景拿到脏状态（踩过）。
 */
import { launchChrome, createPage } from './browser-harness.mjs'

const WIDTH = 751
const HEIGHT = 559
// 允许的尺寸差：够容纳组件的 padding 与 border，但不允许骨架塌掉。
const TOLERANCE = 40

const MEASURE = `
  const box = (sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      x: Math.round(r.x), y: Math.round(r.y),
      w: Math.round(r.width), h: Math.round(r.height),
      display: cs.display, dir: cs.flexDirection
    }
  }
  // 任意 data-v-* 属性都算（scope id 随文件内容变化，不能写死）
  const dataV = [...document.querySelectorAll('*')].some(el =>
    el.getAttributeNames().some(name => name.startsWith('data-v-')))
  return {
    docScrollH: document.documentElement.scrollHeight,
    docScrollW: document.documentElement.scrollWidth,
    hasDataV: dataV,
    root: box('.sr-root'),
    header: box('.app-header'),
    workspace: box('.sr-workspace'),
    content: box('.sr-content'),
    frame: box('.frame'),
    settings: box('.settings-panel'),
    uiIconSizes: [...document.querySelectorAll('.ui-icon')].slice(0, 8).map(el => {
      const r = el.getBoundingClientRect()
      return Math.round(r.width) + 'x' + Math.round(r.height)
    })
  }
`

/** 起一个独立 Chromium，跑一个场景并返回测量结果。 */
async function measureScenario(port, noscope) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(port, {
      width: WIDTH,
      height: HEIGHT,
      // 用 legacy 宿主：没有采集能力，插件不会取流。
      // 受限沙箱的单进程无头下，canvas→video 解码会把主线程卡死，CDP 随即超时。
      api: 'legacy',
      fresh: true,
      noscope,
      settle: 900
    })
    return await page.evaluate(MEASURE)
  } finally {
    chrome.kill()
  }
}

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) {
    pass += 1
    console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`)
  } else {
    fail += 1
    console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`)
  }
}

/** 骨架关系判据：配置栏在预览右侧、未掉到下面。 */
function sideBySide(m) {
  return Boolean(
    m.content && m.settings
    && m.settings.x >= m.content.x + m.content.w - 2
    && Math.abs(m.settings.y - m.content.y) <= 4
  )
}

/** 预览框是否未被压扁。 */
function frameHealthy(m) {
  if (!m.frame) return false
  return m.frame.h >= 150 && m.frame.w / Math.max(1, m.frame.h) < 6
}

console.log('=== 骨架契约检查（751×559）===\n')

const normal = await measureScenario(9850, false)
const noscope = await measureScenario(9851, true)

console.log('正常  ：', JSON.stringify(normal))
console.log('noscope：', JSON.stringify(noscope))
console.log('')

// 两个场景确实走了不同分支，否则这个测试本身没意义
check('正常场景带 scoped 属性', normal.hasDataV === true, `hasDataV=${normal.hasDataV}`)
check('noscope 场景已抹掉 scoped 属性', noscope.hasDataV === false, `hasDataV=${noscope.hasDataV}`)

// ---- 骨架关系：两种模式都必须成立 ----
for (const [label, m] of [['正常', normal], ['noscope', noscope]]) {
  check(`${label}：无纵向溢出`, m.docScrollH <= HEIGHT, `文档高=${m.docScrollH} 视口=${HEIGHT}`)
  check(`${label}：无横向溢出`, m.docScrollW <= WIDTH, `文档宽=${m.docScrollW} 视口=${WIDTH}`)
  check(`${label}：配置栏在预览右侧`, sideBySide(m),
    m.content && m.settings
      ? `content x=${m.content.x} w=${m.content.w} / settings x=${m.settings.x} y=${m.settings.y}`
      : '缺少元素')
  check(`${label}：预览框未被压扁`, frameHealthy(m),
    m.frame ? `${m.frame.w}×${m.frame.h}（宽高比 ${(m.frame.w / Math.max(1, m.frame.h)).toFixed(2)}）` : '缺少 .frame')
  check(`${label}：工作区方向为横向 flex`, m.workspace && m.workspace.display === 'flex' && m.workspace.dir === 'row',
    m.workspace ? `${m.workspace.display} / ${m.workspace.dir}` : '缺少 .workspace')
  check(`${label}：配置栏为纵向 flex`, m.settings && m.settings.display === 'flex' && m.settings.dir === 'column',
    m.settings ? `${m.settings.display} / ${m.settings.dir}` : '缺少 .settings-panel')

  const badIcons = m.uiIconSizes.filter((s) => {
    const [w, h] = s.split('x').map(Number)
    return w > 60 || h > 60
  })
  check(`${label}：图标未退回默认尺寸`, badIcons.length === 0,
    `异常=${badIcons.join(',') || '无'}；抽样=${m.uiIconSizes.join(',')}`)
}

// ---- 两种模式的骨架尺寸差异应在内边距/边框量级 ----
for (const key of ['root', 'workspace', 'content', 'frame', 'settings']) {
  const a = normal[key]
  const b = noscope[key]
  if (!a || !b) {
    check(`${key} 存在`, false, `正常=${JSON.stringify(a)} noscope=${JSON.stringify(b)}`)
    continue
  }
  const dw = Math.abs(a.w - b.w)
  const dh = Math.abs(a.h - b.h)
  check(`${key} 尺寸差异在内边距量级内`, dw <= TOLERANCE && dh <= TOLERANCE,
    `宽差 ${dw}px / 高差 ${dh}px（容差 ${TOLERANCE}px）`)
}

console.log(`\n===== 共 ${pass + fail} 项断言，通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
