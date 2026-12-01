/*
 * 端到端：录一段，**把成品视频的第一帧（封面）解出来看一眼**。
 *
 * 这是「封面是插件画面」这个缺陷最直接的证据 —— 前面那套 check-record-start-order
 * 验的是**顺序**（收起窗口早于起录），是充分条件；这里验的是**结果**：
 * 真的去解成品的首帧，确认它不是插件界面。
 *
 * 做法：在页面里录一小段（合成屏幕流里画一个可辨识的图案当「桌面」），
 * 停录后把 Blob 交给 <video> 解首帧、画进 canvas，再读几个像素点的颜色判断。
 * 合成流没有「插件窗口」这个概念，所以这里能验的是**管线本身**：
 * 首帧确实是采集源的画面（而不是空白 / 黑帧 / 尚未出画）。
 *
 * 用法：node .tools/check-cover-frame.mjs
 */
import { writeFileSync } from 'node:fs'
import { launchChrome, createPage, sleep } from './browser-harness.mjs'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

const chrome = await launchChrome(10770)
try {
  const page = await createPage(chrome.port, {
    width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
    fresh: true, maxFrames: 120, settle: 2200,
    exposeScreenCapture: true, exposeSources: false
  })

  // 开录 → 录一会儿 → 停 → 解首帧。
  const cover = await page.evaluate(`
    // 先把假桌面改成纯色，首帧的颜色才好判定（合成流每帧都在动，纯色更稳）。
    document.querySelector('.actions .start').click()
    await new Promise(r => setTimeout(r, 8000))

    const stage = document.querySelector('.sr-root')?.dataset.stage || ''
    if (stage !== 'recording') return { stage, error: '没进入录制态' }

    // 录 1.5 秒，让 MediaRecorder 至少落一个分片。
    await new Promise(r => setTimeout(r, 1500))

    /*
     * 停录：录制态下主窗口里**已经没有** .stop 了 ——
     * 控制器弹到桌面上之后，主窗口只留一句说明（见 App.vue 的 floating-note）。
     * 所以这里走 F10（窗口内 keydown 常驻监听），那是主窗口这一侧真实的结束手段。
     */
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
    // 等封装完成、结果页出 video。
    await new Promise(r => setTimeout(r, 6000))

    const video = document.querySelector('.result video')
    if (!video || !video.src) return { stage: 'result', error: '结果页没有可播放的 video' }

    /*
     * 解首帧：用一个独立的 video 元素 + seek 到 0，画进 canvas 取像素。
     * 不复用结果页那个（它的 currentTime 可能已经在别处）。
     */
    const probe = document.createElement('video')
    probe.muted = true
    probe.playsInline = true
    probe.src = video.src
    const meta = await new Promise((resolve) => {
      probe.onloadeddata = () => resolve({ ok: true, w: probe.videoWidth, h: probe.videoHeight })
      probe.onerror = () => resolve({ ok: false })
      setTimeout(() => resolve({ ok: false, timeout: true }), 8000)
    })
    if (!meta.ok) return { stage: 'result', error: '首帧解不出来', meta }

    // seek 到第一帧（0 会让部分实现停在黑帧，用极小正数更稳）。
    await new Promise((resolve) => {
      probe.onseeked = () => resolve()
      probe.currentTime = 0.001
      setTimeout(resolve, 3000)
    })
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(2, Math.min(64, meta.w))
    canvas.height = Math.max(2, Math.min(64, meta.h))
    const ctx = canvas.getContext('2d')
    ctx.drawImage(probe, 0, 0, canvas.width, canvas.height)
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data

    // 统计：非纯黑像素占比 + 平均亮度。黑帧/空帧会露馅。
    let nonBlack = 0
    let sum = 0
    const total = canvas.width * canvas.height
    for (let i = 0; i < data.length; i += 4) {
      const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114)
      sum += lum
      if (lum > 12) nonBlack += 1
    }
    // 取几个点当颜色指纹，便于人工核对。
    const at = (x, y) => {
      const i = (y * canvas.width + x) * 4
      return [data[i], data[i + 1], data[i + 2]]
    }
    return {
      stage: 'result',
      meta,
      nonBlackRatio: Number((nonBlack / total).toFixed(3)),
      avgLuma: Number((sum / total).toFixed(1)),
      sample: { tl: at(1, 1), center: at(canvas.width >> 1, canvas.height >> 1), br: at(canvas.width - 2, canvas.height - 2) },
      // 顺带把封面存下来，人工看一眼。
      dataUrl: canvas.toDataURL('image/png')
    }
  `, 60000)

  console.log('  首帧分析：', JSON.stringify({ ...cover, dataUrl: cover.dataUrl ? '(已存盘)' : undefined }, null, 2))

  check('录完进入结果页并拿到可播放的录像', cover.stage === 'result' && !cover.error, cover.error || '')
  if (cover.meta) {
    check('首帧能解出来（有真实尺寸）', cover.meta.ok && cover.meta.w > 0 && cover.meta.h > 0,
      `${cover.meta.w}x${cover.meta.h}`)
  }
  check('首帧不是黑帧 / 空帧（说明起录时画面已经出画）',
    typeof cover.nonBlackRatio === 'number' && cover.nonBlackRatio > 0.5,
    `非黑占比=${cover.nonBlackRatio} 平均亮度=${cover.avgLuma}`)

  if (cover.dataUrl) {
    writeFileSync('.tools/shots/31-cover-frame.png', Buffer.from(cover.dataUrl.split(',')[1], 'base64'))
    console.log('  封面首帧已存：.tools/shots/31-cover-frame.png')
  }

  await page.close()
} finally {
  chrome.kill()
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
