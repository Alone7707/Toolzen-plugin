/*
 * 回归：**起录必须晚于收起窗口**（否则视频封面是插件自己的画面）。
 *
 * ── 缺陷是什么 ────────────────────────────────────────────────────────
 * MediaRecorder 录下的**第一帧就是视频封面**。收起窗口是异步的：渲染层发完 IPC
 * 就返回了，主进程那边才真正 hide()，这中间采集管线里还压着几帧「窗口还在」的画面。
 * 原实现里 `session.start()` 排在收起窗口**之前**，于是封面必然是插件界面 ——
 * 用户看到的就是「封面是插件截图」。
 *
 * ── 怎么钉住它 ────────────────────────────────────────────────────────
 * 断言两个**可观测的顺序**，而不是去比对像素：
 *   ① 调 hide 的时刻必须早于 MediaRecorder 被创建的时刻；
 *   ② 两者之间至少隔了约定的最短等待（默认 100ms）。
 * 这两条正是「封面会不会脏」的充分条件 —— 只要起录发生在窗口真的收起之后、
 * 且隔了几帧，采集管线里就不会再有窗口画面。
 *
 * 用法：node .tools/check-record-start-order.mjs
 */
import { readFileSync } from 'node:fs'
import { launchChrome, createPage, sleep } from './browser-harness.mjs'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== A. 产物静态校验：等待逻辑确实存在 ===')
const js = readFileSync('dist/index.js', 'utf8')
check('产物里有「等画面稳定」的实现', js.includes('waitForCaptureSettled') || js.includes('requestVideoFrameCallback'))
check('起录前会判断窗口是否已收起', js.includes('sessionHidden'))

console.log('\n=== B. 真实顺序：收起窗口 → 等画面 → 起 MediaRecorder ===')
{
  const chrome = await launchChrome(10760)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })

    /*
     * 在页面里打点：给 hideMainWindowKeepAlive 与 MediaRecorder 各加一层记录。
     * 必须在**点开始录制之前**装好，否则抓不到先后顺序。
     */
    const timeline = await page.evaluate(`
      window.__marks = []
      const api = window.__api
      const stamp = (name) => window.__marks.push({ name, at: Date.now() })

      // ① 收起窗口的时刻
      const originalHide = api.hideMainWindowKeepAlive
      api.hideMainWindowKeepAlive = (hold) => {
        stamp('hide-window')
        return originalHide(hold)
      }

      // ② MediaRecorder 真正被创建的时刻（= 起录）
      const OriginalRecorder = window.MediaRecorder
      window.MediaRecorder = function (...args) {
        stamp('media-recorder-created')
        return new OriginalRecorder(...args)
      }
      window.MediaRecorder.isTypeSupported = OriginalRecorder.isTypeSupported
      window.MediaRecorder.prototype = OriginalRecorder.prototype

      return { installed: true }
    `)
    check('打点装好了', timeline.installed === true)

    // 点开始录制，等倒计时 + 起录走完。
    await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 8000))
      return true
    `, 40000)

    const result = await page.evaluate(`
      return {
        marks: window.__marks.slice(),
        stage: document.querySelector('.sr-root')?.dataset.stage || ''
      }
    `)
    const marks = result.marks || []
    const hide = marks.find((m) => m.name === 'hide-window')
    const start = marks.find((m) => m.name === 'media-recorder-created')
    console.log('  打点序列：', JSON.stringify(marks.map((m) => m.name)))
    console.log('  阶段：', result.stage)

    check('录制确实开始了', result.stage === 'recording', result.stage)
    check('两个关键打点都出现了（收起窗口 / 创建 MediaRecorder）',
      Boolean(hide) && Boolean(start),
      `hide=${Boolean(hide)} recorder=${Boolean(start)}`)

    if (hide && start) {
      const gap = start.at - hide.at
      console.log(`  收起窗口 → 起录 的间隔：${gap}ms`)
      check('**收起窗口发生在起录之前**（否则封面就是插件画面）',
        hide.at < start.at, `hide=${hide.at} start=${start.at}`)
      check('两者之间至少隔了约定的最短等待（≥100ms ≈ 30fps 下 3 帧）',
        gap >= 100, `${gap}ms`)
    }

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== C. 降级路径：收不起窗口时不该白等 ===')
/*
 * 没弹控制器、全局 F10 也注册不上时，走的是「只收缩窗口」那条降级路径 ——
 * 窗口还在屏幕上，那几帧本来就躲不掉。这时**不该**再去等画面稳定：
 * 等了也没用（画面里始终有窗口），只是白白推迟起录。
 */
{
  const chrome = await launchChrome(10761)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'legacy', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 90, settle: 2200,
      exposeScreenCapture: false, exposeSources: false
    })
    const marks = await page.evaluate(`
      window.__marks = []
      const stamp = (name) => window.__marks.push({ name, at: Date.now() })
      const OriginalRecorder = window.MediaRecorder
      window.MediaRecorder = function (...args) {
        stamp('media-recorder-created')
        return new OriginalRecorder(...args)
      }
      window.MediaRecorder.isTypeSupported = OriginalRecorder.isTypeSupported
      window.MediaRecorder.prototype = OriginalRecorder.prototype
      return true
    `)
    check('降级场景打点装好', marks === true)

    // legacy 宿主没有采集能力，这里只验「不因等待而卡住」：无论录不录得起来，都要能回到稳定态。
    const state = await page.evaluate(`
      const start = document.querySelector('.actions .start')
      if (start) start.click()
      await new Promise(r => setTimeout(r, 6000))
      return {
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        marks: window.__marks.map(m => m.name)
      }
    `, 30000)
    console.log('  降级场景：', JSON.stringify(state))
    check('降级场景下界面回到稳定态（没有卡在等待里）',
      state.stage === 'idle' || state.stage === 'recording' || state.stage === 'result',
      state.stage)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
