/*
 * 验证修复：直接加载**真实的** src/lib/compositor.js，量成品视频的帧率与关键帧数。
 *
 * ── 为什么不挂整个插件 ────────────────────────────────────────────────
 * 本会话里 .tools/browser-harness.mjs（挂 Vue + 插件产物）在单进程无头下会让页面级
 * CDP 永久无响应（已二分确认：连「只搭骨架不挂插件」也一样超时）。所以这里不走那套，
 * 只把 **compositor.js 这个模块本身**用 blob import 加载进页面 —— 验的是真正的修复代码。
 *
 * ── 为什么用「启动 + 轮询」而不是一次长求值 ────────────────────────────
 * 直录对照组会触发编码器反复重建，把单进程无头的主线程跑满；那时一次 await 到底的
 * `Runtime.evaluate` 永远不会返回（踩过，表现是一句没有上下文的「超时」）。
 * 所以录制在页面里**异步启动**，Node 侧每 300ms 轮询一次进度 —— 哪一步卡住一眼可见。
 *
 * ── 量什么 ────────────────────────────────────────────────────────────
 *   ① 目标帧率是否真的生效（设置 30 就该得到约 30fps 的成品）；
 *   ② 源尺寸反复变化时，关键帧是否不再暴涨（= 编码器没被反复重建）；
 *   ③ 中转层的画布尺寸改了几次（应远小于尺寸变化次数）。
 *
 * 源用 MediaStreamTrackGenerator 投递**可变尺寸**的帧 —— 这是唯一能真正复刻
 * 「被录窗口尺寸变了、采集帧尺寸跟着变」的手段。
 *
 * 用法：node .tools/check-frame-relay.mjs
 */
import { launchChrome, sleep } from './cdp.mjs'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { analyzeWebm } from './lib/webm-stats.mjs'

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
  /** 求值（短超时；调用方负责轮询而不是一次等到底）。 */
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

const OUT_DIR = '.tools/recordings/frame-relay'
mkdirSync(OUT_DIR, { recursive: true })

// 真实的 compositor.js 源码，每轮注入。
const compositorSource = readFileSync('src/lib/compositor.js', 'utf8')

/*
 * 每个场景起**独立**的 Chromium 进程。
 * 单进程无头里渲染线程与浏览器主线程是同一个：一个场景把主线程跑满之后，
 * 同进程里的后续场景都会在求值上超时。独立进程才互不影响。
 */
async function withPage(fn) {
  const chrome = await launchChrome(11700)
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

/**
 * 录制一轮：页面里异步启动，Node 侧轮询。
 * @param {{seconds:number, sourceFps:number, targetFps:number,
 *          sizes:Array<{w:number,h:number}>, useRelay:boolean}} cfg
 */
async function run(label, cfg) {
  return await withPage(async (page) => {
    // 启动（立即返回，不等录制结束）。
    await page.ev(`
      const CFG = ${JSON.stringify(cfg)}
      window.__state = { phase: 'starting', log: [] }

      const gen = new MediaStreamTrackGenerator({ kind: 'video' })
      const writer = gen.writable.getWriter()
      const sourceVideo = document.createElement('video')
      sourceVideo.muted = true
      sourceVideo.playsInline = true
      sourceVideo.srcObject = new MediaStream([gen])
      /*
       * **不能 await play()**：单进程无头里 play() 返回的 Promise 可能永不 settle
       * （自检底座里也踩过同一个坑）。照常调用让它开始解码，但不等它。
       */
      try { sourceVideo.play().catch(() => {}) } catch { /* 忽略 */ }

      const src = document.createElement('canvas')
      src.width = CFG.sizes[0].w
      src.height = CFG.sizes[0].h
      const sctx = src.getContext('2d', { alpha: false })

      let n = 0
      let writeErrors = 0
      const startedAt = performance.now()
      /*
       * 源帧必须**先**开始投递，再建中转层。
       *
       * createFrameRelay.start() 会等 video.videoWidth 出现（没有源帧就永远等不到），
       * 而 videoWidth 只有真的收到帧才会有值 —— 顺序反了就是死锁，
       * 表现成 start() 一直不返回。
       */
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
        relay = window.__compositor.createFrameRelay(sourceVideo, {
          fps: CFG.targetFps,
          resizeSettleMs: 400
        })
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
      window.__chunks = chunks
      let recError = ''
      const rec = new MediaRecorder(recordStream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 6000000 })
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data) }
      rec.onerror = (e) => { recError = String((e.error && e.error.name) || e.error) }
      rec.start(400)

      window.__state = { phase: 'recording', sourceFrames: 0 }

      // 异步收尾，不阻塞求值返回。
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

        const blob = new Blob(chunks, { type: 'video/webm' })
        const bytes = new Uint8Array(await blob.arrayBuffer())
        let binary = ''
        for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
        window.__result = {
          sourceFrames: n, writeErrors, relayStats, recError,
          bytes: bytes.length, base64: btoa(binary)
        }
        window.__state = { phase: 'done', sourceFrames: n, writeErrors, relayStats, recError }
      })()
      return 'started'
    `)

    // 轮询进度。
    const deadline = Date.now() + 120000
    let state = null
    while (Date.now() < deadline) {
      state = await page.ev('return window.__state || null', 30000)
      if (state?.phase === 'done' || state?.phase === 'error') break
      await sleep(300)
    }
    if (!state || state.phase !== 'done') {
      return { label, cfg, error: `未完成：${JSON.stringify(state)}` }
    }

    const result = await page.ev('return window.__result', 60000)
    const bytes = Buffer.from(result.base64, 'base64')
    writeFileSync(`${OUT_DIR}/${label}.webm`, bytes)
    delete result.base64
    return { label, cfg, raw: result, analysis: analyzeWebm(new Uint8Array(bytes)) }
  })
}

const SMALL = { w: 640, h: 400 }
const BIG = { w: 1000, h: 620 }
const ALTERNATE = [SMALL, BIG, SMALL, BIG, SMALL, BIG, SMALL, BIG]

console.log('\n===== 场景 1：源尺寸反复变化，直录 vs 中转（目标 60fps）=====')
const direct = await run('direct-60-variable', {
  seconds: 5, sourceFps: 60, targetFps: 60, sizes: ALTERNATE, useRelay: false
})
const relayed = await run('relay-60-variable', {
  seconds: 5, sourceFps: 60, targetFps: 60, sizes: ALTERNATE, useRelay: true
})
console.log('  直录  ：', JSON.stringify({ ...direct.analysis, relayStats: direct.raw?.relayStats, error: direct.error }))
console.log('  中转  ：', JSON.stringify({ ...relayed.analysis, relayStats: relayed.raw?.relayStats, error: relayed.error }))

check('中转能跑起来并投出帧', relayed.raw?.relayStats?.pushed > 0,
  `投帧=${relayed.raw?.relayStats?.pushed}`)
check('直录对照组确实复现了关键帧风暴（前提成立）',
  direct.analysis?.keyframes >= 20,
  `直录关键帧=${direct.analysis?.keyframes}`)
check('源尺寸反复变化时，中转**不再**产生关键帧风暴',
  relayed.analysis.keyframes <= Math.max(8, direct.analysis.keyframes / 4),
  `直录关键帧=${direct.analysis.keyframes}，中转关键帧=${relayed.analysis.keyframes}`)
check('中转后成品帧率不塌（直录会明显掉帧）',
  relayed.analysis.avgFps >= direct.analysis.avgFps,
  `直录=${direct.analysis.avgFps}fps，中转=${relayed.analysis.avgFps}fps`)
check('中转画布尺寸几乎不改（只在尺寸稳定后才改）',
  relayed.raw?.relayStats?.resizeCount <= 3,
  `改了 ${relayed.raw?.relayStats?.resizeCount} 次（源尺寸变了 7 次）`)

console.log('\n===== 场景 2：帧率设置是否真的生效（尺寸固定，中转）=====')
const at30 = await run('relay-30-fixed', {
  seconds: 5, sourceFps: 60, targetFps: 30, sizes: [SMALL], useRelay: true
})
const at60 = await run('relay-60-fixed', {
  seconds: 5, sourceFps: 60, targetFps: 60, sizes: [SMALL], useRelay: true
})
console.log('  设 30fps →', JSON.stringify(at30.analysis))
console.log('  设 60fps →', JSON.stringify(at60.analysis))

check('设置 30fps 时成品约 30fps（±4）',
  at30.analysis.avgFps >= 26 && at30.analysis.avgFps <= 34,
  `实测 ${at30.analysis.avgFps}fps`)
check('设置 60fps 时成品明显高于 30fps',
  at60.analysis.avgFps >= 40,
  `实测 ${at60.analysis.avgFps}fps`)
check('两个档位确实不同（说明设置真的落到了编码节奏上）',
  at60.analysis.avgFps - at30.analysis.avgFps >= 8,
  `60档=${at60.analysis.avgFps}，30档=${at30.analysis.avgFps}`)

console.log('\n===== 场景 3：区域合成器仍按选区尺寸裁剪 =====')
const region = await withPage(async (page) => {
  // 同样「启动 + 轮询」：一次等到底的长求值在单进程无头里会超时。
  await page.ev(`
    window.__state = { phase: 'starting' }
    const gen = new MediaStreamTrackGenerator({ kind: 'video' })
    const writer = gen.writable.getWriter()
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.srcObject = new MediaStream([gen])
    try { video.play().catch(() => {}) } catch { /* 忽略 */ }

    const src = document.createElement('canvas')
    src.width = 1280
    src.height = 800
    const sctx = src.getContext('2d', { alpha: false })
    const startedAt = performance.now()
    let n = 0
    const timer = setInterval(async () => {
      n += 1
      sctx.fillStyle = 'hsl(' + (n * 7 % 360) + ',72%,46%)'
      sctx.fillRect(0, 0, src.width, src.height)
      try {
        const frame = new VideoFrame(src, { timestamp: Math.round((performance.now() - startedAt) * 1000) })
        await writer.write(frame)
        frame.close()
      } catch { /* 忽略 */ }
    }, 16)

    // 等源出画再建合成器（合成器要读 videoWidth）。
    const deadline = performance.now() + 5000
    while (!video.videoWidth && performance.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50))
    }
    if (!video.videoWidth) {
      clearInterval(timer)
      window.__state = { phase: 'error', error: '源没出画' }
      return 'started'
    }

    const compositor = window.__compositor.createRegionCompositor(video, { x: 100, y: 60, width: 480, height: 300 }, { fps: 30 })
    compositor.start()
    const stream = compositor.captureStream()

    const chunks = []
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 6000000 })
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data) }
    rec.start(400)
    window.__state = { phase: 'recording' }

    ;(async () => {
      await new Promise((r) => setTimeout(r, 4000))
      clearInterval(timer)
      await new Promise((resolve) => { rec.onstop = resolve; try { rec.stop() } catch { resolve() }; setTimeout(resolve, 5000) })
      compositor.stop()
      try { await writer.close() } catch { /* 忽略 */ }

      const blob = new Blob(chunks, { type: 'video/webm' })
      const bytes = new Uint8Array(await blob.arrayBuffer())
      let binary = ''
      for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
      window.__result = {
        pushed: compositor.pushedFrames,
        canvasW: compositor.canvas.width,
        canvasH: compositor.canvas.height,
        base64: btoa(binary)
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
  if (!state || state.phase !== 'done') throw new Error(`区域场景未完成：${JSON.stringify(state)}`)
  return await page.ev('return window.__result', 60000)
})

const regionBytes = Buffer.from(region.base64, 'base64')
writeFileSync(`${OUT_DIR}/region-crop.webm`, regionBytes)
const regionStats = analyzeWebm(new Uint8Array(regionBytes))
console.log('  区域合成器：', JSON.stringify({ pushed: region.pushed, canvas: `${region.canvasW}x${region.canvasH}`, ...regionStats }))

check('区域合成器的画布尺寸等于选区尺寸',
  region.canvasW === 480 && region.canvasH === 300,
  `${region.canvasW}x${region.canvasH}`)
check('区域成品分辨率等于选区尺寸',
  regionStats.trackSizes.includes('480x300'),
  `成品分辨率=${(regionStats.trackSizes || []).join(',')}`)
check('区域合成器按目标帧率投帧（设 30）',
  regionStats.avgFps >= 26 && regionStats.avgFps <= 34,
  `实测 ${regionStats.avgFps}fps`)

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
