/*
 * 验证修复对 **MP4（H.264）** 同样有效 —— 插件默认输出已经是 MP4。
 *
 * 为什么必须单独验一遍：修复依据的 Chromium 代码路径
 * （media_recorder_encoder_wrapper.cc 的 EncodePendingTasks）是**编解码器无关**的：
 * 只要帧尺寸与当前编码器不一致就 Flush + 重建。所以结论应当对 H.264 一样成立，
 * 但「应当」不是证据，这里用真实 MP4 录一遍量关键帧与帧率。
 *
 * 用法：node .tools/check-frame-relay-mp4.mjs
 */
import { launchChrome, sleep } from './cdp.mjs'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { analyzeWebm } from './lib/webm-stats.mjs'
import { analyzeMp4 } from './lib/mp4-stats.mjs'

/** 按容器选统计器：MP4 是 fMP4（moof/trun），WebM 是 EBML，两套完全不同。 */
function analyze(bytes) {
  // ftyp 在第 4~8 字节。
  const isMp4 = bytes.length > 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70
  return isMp4 ? analyzeMp4(bytes) : analyzeWebm(bytes)
}

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 连一个 about:blank 页面。 */
async function connect(port) {
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
  const ws = new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws 失败')) })
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  }
  const send = (method, params = {}, sessionId, timeout = 60000) => new Promise((resolve, reject) => {
    id += 1
    const mid = id
    const timer = setTimeout(() => reject(new Error(`超时 ${method}`)), timeout)
    pending.set(mid, (m) => { clearTimeout(timer); resolve(m) })
    const payload = { id: mid, method, params }
    if (sessionId) payload.sessionId = sessionId
    ws.send(JSON.stringify(payload))
  })
  let target = null
  for (let i = 0; i < 25 && !target; i++) {
    const r = await send('Target.getTargets')
    target = r.result.targetInfos.find((t) => t.type === 'page') || null
    if (!target) await sleep(200)
  }
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })
  const sid = attached.result.sessionId
  await send('Runtime.enable', {}, sid)
  const ev = async (expr, timeout = 60000) => {
    const out = await send('Runtime.evaluate', {
      expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true
    }, sid, timeout)
    if (out.result?.exceptionDetails) {
      throw new Error(out.result.exceptionDetails.exception?.description || out.result.exceptionDetails.text)
    }
    return out.result.result.value
  }
  return { ev, close: () => { try { ws.close() } catch { /* 忽略 */ } } }
}

const OUT_DIR = '.tools/recordings/frame-relay-mp4'
mkdirSync(OUT_DIR, { recursive: true })
const compositorSource = readFileSync('src/lib/compositor.js', 'utf8')
const MIME = 'video/mp4;codecs=avc1.640028,mp4a.40.2'

/** 每个场景独立起浏览器（单进程无头下同进程连续跑会把主线程跑满）。 */
async function withPage(fn) {
  const chrome = await launchChrome(11800)
  try {
    const page = await connect(chrome.port)
    await page.ev(`
      const src = ${JSON.stringify(compositorSource)}
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
      window.__compositor = await import(url)
      return Object.keys(window.__compositor).length
    `)
    return await fn(page)
  } finally {
    chrome.kill()
    await sleep(600)
  }
}

/** 录制一轮（MP4）。 */
async function run(label, cfg) {
  return await withPage(async (page) => {
    await page.ev(`
      const CFG = ${JSON.stringify(cfg)}
      const MIME = ${JSON.stringify(MIME)}
      window.__state = { phase: 'starting' }
      window.__mime = MediaRecorder.isTypeSupported(MIME) ? MIME : ''

      const gen = new MediaStreamTrackGenerator({ kind: 'video' })
      const writer = gen.writable.getWriter()
      const sourceVideo = document.createElement('video')
      sourceVideo.muted = true
      sourceVideo.playsInline = true
      sourceVideo.srcObject = new MediaStream([gen])
      try { sourceVideo.play().catch(() => {}) } catch { /* 忽略 */ }

      const src = document.createElement('canvas')
      src.width = CFG.sizes[0].w
      src.height = CFG.sizes[0].h
      const sctx = src.getContext('2d', { alpha: false })

      let n = 0
      let writeErrors = 0
      const startedAt = performance.now()
      // 源帧必须先流起来，中转层才等得到 videoWidth。
      const srcTimer = setInterval(async () => {
        n += 1
        const size = CFG.sizes[(n - 1) % CFG.sizes.length]
        if (src.width !== size.w || src.height !== size.h) {
          src.width = size.w
          src.height = size.h
        }
        sctx.fillStyle = 'hsl(' + (n * 7 % 360) + ',72%,46%)'
        sctx.fillRect(0, 0, src.width, src.height)
        sctx.fillStyle = '#fff'
        sctx.font = '700 44px monospace'
        sctx.fillText(String(n).padStart(5, '0'), 20, 60)
        try {
          const frame = new VideoFrame(src, { timestamp: Math.round((performance.now() - startedAt) * 1000) })
          await writer.write(frame)
          frame.close()
        } catch { writeErrors += 1 }
      }, Math.max(1, Math.round(1000 / CFG.sourceFps)))

      let relay = null
      let recordStream = null
      if (CFG.useRelay) {
        relay = window.__compositor.createFrameRelay(sourceVideo, { fps: CFG.targetFps, resizeSettleMs: 400 })
        const ok = await relay.start(5000)
        if (!ok) {
          clearInterval(srcTimer)
          window.__state = { phase: 'error', error: '中转层 start() 返回 false' }
          return 'started'
        }
        recordStream = relay.captureStream()
      } else {
        recordStream = new MediaStream([gen])
      }

      const chunks = []
      let recError = ''
      const options = { videoBitsPerSecond: 6000000 }
      if (window.__mime) options.mimeType = window.__mime
      const rec = new MediaRecorder(recordStream, options)
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data) }
      rec.onerror = (e) => { recError = String((e.error && e.error.name) || e.error) }
      rec.start(400)
      window.__state = { phase: 'recording' }

      ;(async () => {
        await new Promise((r) => setTimeout(r, CFG.seconds * 1000))
        clearInterval(srcTimer)
        const relayStats = relay
          ? { pushed: relay.pushedFrames, resizeCount: relay.resizeCount, targetFps: relay.targetFps }
          : null
        if (relay) relay.stop()
        window.__state = { phase: 'stopping', sourceFrames: n, writeErrors, relayStats, recError }
        await new Promise((r) => setTimeout(r, 300))
        await new Promise((resolve) => { rec.onstop = resolve; try { rec.stop() } catch { resolve() }; setTimeout(resolve, 5000) })
        try { await writer.close() } catch { /* 忽略 */ }

        const blob = new Blob(chunks, { type: rec.mimeType || 'video/mp4' })
        const bytes = new Uint8Array(await blob.arrayBuffer())
        let binary = ''
        for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
        window.__result = {
          sourceFrames: n, writeErrors, relayStats, recError, mime: rec.mimeType || '',
          bytes: bytes.length, base64: btoa(binary)
        }
        window.__state = { phase: 'done' }
      })()
      return 'started'
    `)

    const deadline = Date.now() + 120000
    let state = null
    while (Date.now() < deadline) {
      state = await page.ev('return window.__state || null', 30000)
      if (state?.phase === 'done' || state?.phase === 'error') break
      await sleep(300)
    }
    if (!state || state.phase !== 'done') return { label, cfg, error: `未完成：${JSON.stringify(state)}` }

    const result = await page.ev('return window.__result', 60000)
    const bytes = Buffer.from(result.base64, 'base64')
    writeFileSync(`${OUT_DIR}/${label}.mp4`, bytes)
    delete result.base64
    return { label, cfg, raw: result, analysis: analyze(new Uint8Array(bytes)) }
  })
}

const SMALL = { w: 640, h: 400 }
const BIG = { w: 1000, h: 620 }
const ALTERNATE = [SMALL, BIG, SMALL, BIG, SMALL, BIG, SMALL, BIG]

// 先确认这个环境真的支持 MP4（不支持的话下面的断言没有意义）。
const support = await withPage(async (page) => await page.ev(`
  return { mp4: MediaRecorder.isTypeSupported(${JSON.stringify(MIME)}) }
`))
console.log('MP4 支持：', JSON.stringify(support))
check('本环境支持 MP4（H.264 + AAC）', support.mp4 === true)

console.log('\n===== MP4：源尺寸反复变化，直录 vs 中转（目标 60fps）=====')
const direct = await run('direct-60-variable', {
  seconds: 5, sourceFps: 60, targetFps: 60, sizes: ALTERNATE, useRelay: false
})
const relayed = await run('relay-60-variable', {
  seconds: 5, sourceFps: 60, targetFps: 60, sizes: ALTERNATE, useRelay: true
})
console.log('  直录：', JSON.stringify({ ...direct.analysis, relayStats: direct.raw?.relayStats, mime: direct.raw?.mime }))
console.log('  中转：', JSON.stringify({ ...relayed.analysis, relayStats: relayed.raw?.relayStats, mime: relayed.raw?.mime }))

check('录出来的确实是 MP4', /mp4/i.test(direct.raw?.mime || ''), direct.raw?.mime)
check('直录对照组复现了关键帧风暴（前提成立）',
  direct.analysis?.keyframes >= 20, `直录关键帧=${direct.analysis?.keyframes}`)
check('MP4 下中转同样消掉了关键帧风暴',
  relayed.analysis.keyframes <= Math.max(8, direct.analysis.keyframes / 4),
  `直录关键帧=${direct.analysis.keyframes}，中转关键帧=${relayed.analysis.keyframes}`)
check('MP4 下中转的成品帧率不低于直录',
  relayed.analysis.avgFps >= direct.analysis.avgFps,
  `直录=${direct.analysis.avgFps}fps，中转=${relayed.analysis.avgFps}fps`)

/*
 * 容器复核：本机 ffmpeg 是 Playwright 的精简版（只有 matroska/webm 的 demuxer），
 * 读不了 MP4，所以这里直接检查 fMP4 的结构本身 —— 这比调外部工具更可靠：
 *   · ftyp 的品牌应是 isom/mp42/avc1 一类；
 *   · stsd 的样本描述 fourcc 应是 avc1（H.264）；
 *   · 必须存在 mvex/trex（分片 MP4 的标志）。
 */
const mp4Bytes = readFileSync(`${OUT_DIR}/relay-60-variable.mp4`)
const brand = mp4Bytes.toString('latin1', 8, 12)
const hasAvc1 = mp4Bytes.includes(Buffer.from('avc1', 'latin1'))
const hasTrex = mp4Bytes.includes(Buffer.from('trex', 'latin1'))
console.log(`  MP4 结构：brand=${brand} avc1=${hasAvc1} trex=${hasTrex}`)
check('MP4 品牌合法（isom / mp42 / avc1 等）',
  /^(isom|iso[0-9]|mp4[0-9]|avc1|dash)$/.test(brand), brand)
check('样本描述是 avc1（真 H.264）', hasAvc1 === true)
check('是分片 MP4（含 mvex/trex）', hasTrex === true)

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
