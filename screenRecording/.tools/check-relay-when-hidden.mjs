/*
 * 验收：窗口被最小化（界面收起来了）之后，**中转层还按不按帧率投帧**。
 *
 * 这是第 ④ 条修复的正确性前提。用户要求「窗口/区域模式开始录制时把界面隐藏起来」，
 * 而隐藏界面 = 页面变 hidden = 主线程定时器被 Chromium 节流。修复前实测：
 *   · 只靠 setInterval 的中转层：可见 30.5/s → 最小化 **1.3/s**（成品变幻灯片）；
 *   · 采集轨本身仍在流（直录 MediaRecorder 只从 23fps 掉到 18.4fps）。
 * 所以 compositor.js 补了一条**推式驱动**：页面隐藏时用 MediaStreamTrackProcessor
 * 读采集帧，读到一帧就画一帧 —— 它由媒体管线驱动，不走主线程定时器。
 *
 * 这里加载**真实的 src/lib/compositor.js**（blob import），在真实 Electron 里
 * 用真实桌面采集流跑「可见 → 最小化」两段，比较成品帧数。
 *
 * 用法：node .tools/check-relay-when-hidden.mjs
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeMp4 } from './lib/mp4-stats.mjs'

const EXE = process.env.TOOLZEN_EXE
  || 'C:/Work/AToolBox/node_modules/.pnpm/electron@43.4.1/node_modules/electron/dist/electron.exe'

if (!existsSync(EXE)) {
  console.log(`跳过：找不到 Electron ${EXE}`)
  process.exit(0)
}

// 真实产物：直接读源码而不是 dist，避免「忘了重新构建」导致测的是旧代码。
const compositorSource = readFileSync('src/lib/compositor.js', 'utf8')
const dir = mkdtempSync(join(tmpdir(), 'relay-hidden-'))

writeFileSync(join(dir, 'page.html'), `<!doctype html><html><body>
<video id="v" muted playsinline autoplay></video>
<script>
let relay = null
window.__setup = async function (sourceId, compositorSrc) {
  const stream = await navigator.mediaDevices.getUserMedia({audio:false,
    video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:sourceId},optional:[]}})
  const video = document.getElementById('v')
  video.srcObject = stream
  await video.play()
  // 等真出画：compositor 的 start() 也要拿到 videoWidth 才建流。
  const deadline = Date.now() + 5000
  while (!video.videoWidth && Date.now() < deadline) await new Promise(r => setTimeout(r, 50))

  const url = URL.createObjectURL(new Blob([compositorSrc], { type: 'text/javascript' }))
  const mod = await import(url)
  relay = mod.createFrameRelay(video, { fps: 30, resizeSettleMs: 400 })
  const ok = await relay.start()
  return { ok, videoWidth: video.videoWidth, videoHeight: video.videoHeight }
}
/** 用中转流录 ms 毫秒，返回成品。 */
window.__record = function (ms, mime) {
  return new Promise(function (resolve) {
    const stream = relay.captureStream()
    const chunks = []
    const rec = new MediaRecorder(stream, mime && MediaRecorder.isTypeSupported(mime) ? {mimeType:mime} : undefined)
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data) }
    rec.onstop = async function () {
      const blob = new Blob(chunks, { type: rec.mimeType })
      const buf = await blob.arrayBuffer()
      const bytes = new Uint8Array(buf)
      let bin = ''
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
      resolve({ mime: rec.mimeType, size: blob.size, b64: btoa(bin), pushed: relay.pushedFrames })
    }
    rec.start()
    setTimeout(function () { if (rec.state !== 'inactive') rec.stop() }, ms)
  })
}
window.__hidden = function () { return document.visibilityState === 'hidden' }
</script></body></html>`)

writeFileSync(join(dir, 'main.js'), `
const { app, BrowserWindow, desktopCapturer } = require('electron')
const PAGE = 'file:///' + ${JSON.stringify(join(dir, 'page.html').replace(/\\/g, '/'))}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const MP4 = 'video/mp4;codecs=avc1.640028,mp4a.40.2'
const SRC = ${JSON.stringify(compositorSource)}

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 700, height: 460, show: true, frame: false,
    // 与宿主开的独立插件窗口一致：**不写** backgroundThrottling。
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  })
  await win.loadURL(PAGE)
  await wait(800)
  const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } })
  const setup = await win.webContents.executeJavaScript(
    'window.__setup(' + JSON.stringify(sources[0].id) + ',' + JSON.stringify(SRC) + ')')

  await wait(1200)
  const visible = await win.webContents.executeJavaScript('window.__record(4000,' + JSON.stringify(MP4) + ')')

  win.minimize()
  await wait(1500)
  const hiddenFlag = await win.webContents.executeJavaScript('window.__hidden()')
  const minimized = await win.webContents.executeJavaScript('window.__record(4000,' + JSON.stringify(MP4) + ')')

  console.log('HIDDEN_RESULT ' + JSON.stringify({ setup, hiddenFlag, visible, minimized }))
  app.quit()
}).catch((error) => {
  console.log('HIDDEN_ERROR ' + String(error && error.message || error))
  app.quit()
})
`)

const child = spawn(EXE, [join(dir, 'main.js')], { stdio: ['ignore', 'pipe', 'pipe'] })
const lines = []
child.stdout.on('data', (b) => lines.push(String(b)))
child.stderr.on('data', (b) => lines.push(String(b)))

const killTimer = setTimeout(() => { try { child.kill() } catch { /* 忽略 */ } }, 180000)
child.on('exit', () => {
  clearTimeout(killTimer)
  const text = lines.join('')
  const match = text.match(/HIDDEN_RESULT (\{.*\})/)
  if (!match) {
    console.log('没拿到结果，原始输出：')
    console.log(text.slice(0, 3000))
    process.exit(1)
  }
  const d = JSON.parse(match[1])
  let pass = 0
  let fail = 0
  const check = (label, ok, detail = '') => {
    if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
    else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
  }

  console.log(`中转层启动：${JSON.stringify(d.setup)}`)
  console.log(`最小化后 document.visibilityState 是 hidden：${d.hiddenFlag}`)
  const vis = analyzeMp4(Buffer.from(d.visible.b64, 'base64'))
  const min = analyzeMp4(Buffer.from(d.minimized.b64, 'base64'))
  /*
   * pushedFrames 是**累计值**，两段之间要取差值才是各自的投帧数。
   * 不取差值会把「上一段投的」也算进这一段，看起来像投帧数翻倍。
   */
  const minPushed = d.minimized.pushed - d.visible.pushed
  console.log('')
  console.log(`可见（对照）  投帧 ${d.visible.pushed}（累计）  成品 ${vis.frames} 帧 / ${vis.avgFps}fps  关键帧 ${vis.keyframes}`)
  console.log(`最小化（实验）投帧 ${minPushed}（本段）    成品 ${min.frames} 帧 / ${min.avgFps}fps  关键帧 ${min.keyframes}`)
  console.log('')

  check('中转层在最小化后确实处于隐藏态（前提成立）', d.hiddenFlag === true)
  /*
   * 对照组的门槛刻意放宽到 12fps。
   *
   * 这个探针用的是**整块屏幕**（本机 2880x1800），中转画布跟着源尺寸走，
   * 编码器在这么大的画布上本来就跑不满 30fps（实测 21.6fps，投帧侧确实是 33/s）。
   * 拿 24fps 卡它只会得到一个与本次修复无关的红灯 —— 这里要验的是
   * 「隐藏前后有没有掉下来」，所以真正的判据是下面的**相对比较**。
   */
  check('可见时中转层在正常投帧（对照成立）', vis.avgFps >= 12, `${vis.avgFps}fps`)
  /*
   * 主断言（绝对下限）：修复前实测 1.3fps，推式驱动约 21fps。
   * 门槛取 15fps：低于它说明推式驱动没生效，用户看到的就是幻灯片。
   */
  check('最小化后中转层仍按接近源帧率投帧（不再掉成幻灯片）',
    min.avgFps >= 15, `${min.avgFps}fps（修复前为 1.3fps）`)
  /*
   * 主断言（相对比较）：这才是「隐藏界面没有代价」的直接证据。
   * 同一段采集、同一块画布，只是页面从可见变隐藏 —— 帧率不该明显下降。
   * 门槛 70% 留出编码器抖动与后台调度的余量。
   */
  check('最小化后的帧率不明显低于可见时（隐藏界面没有代价）',
    min.avgFps >= vis.avgFps * 0.7,
    `可见 ${vis.avgFps}fps → 隐藏 ${min.avgFps}fps（比值 ${(min.avgFps / Math.max(0.1, vis.avgFps) * 100).toFixed(0)}%）`)
  check('最小化后画面仍在动（帧数远多于 1 秒 1 帧）', min.frames >= 60, `${min.frames} 帧 / 4 秒`)

  console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
  process.exit(fail === 0 ? 0 : 1)
})
