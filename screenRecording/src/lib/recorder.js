/*
 * 录制引擎：倒计时、音轨混音、MediaRecorder 生命周期与时长统计。
 * 与界面解耦，方便在自检脚本里单独驱动。
 */
import { patchWebmDuration } from './webm.js'

/*
 * 可选的编码格式，按优先级探测。
 *
 * ── 为什么 MP4 排在最前 ───────────────────────────────────────────────
 * 用户要的是 MP4（兼容性：Windows 播放器 / 剪辑软件 / 手机都能直接放）。
 *
 * ── codec string 必须写全，不能写 h264 / aac ─────────────────────────
 * 实测（Electron 43 / Chromium 150）：
 *   'video/mp4;codecs=h264,aac'                 → isTypeSupported = **false**
 *   'video/mp4;codecs=avc1.42E01E,mp4a.40.2'    → true  ✅
 * 也就是说**简写一律不认**，必须用 RFC 6381 的完整形态（avc1.<profile><level>）。
 * 这正是过去「明明写了 MP4 候选却总是录成 WebM」的原因。
 *
 * ── 音频编码也必须写进 mimeType ───────────────────────────────────────
 * 另一个实测陷阱：只写 `codecs=avc1.640028`（不写音频）而流上有音轨时，
 * Chromium 会**把 Opus 塞进 MP4 壳**（ffprobe 确认 codec=opus）——
 * 「MP4 壳装 WebM 芯」，兼容性反而更差，正好违背换 MP4 的初衷。
 * 而写全 `mp4a.40.2`、流上却没音轨时不会报错，正常录成「只有 h264」的 MP4。
 * 所以这里**无条件带上音频编码**，不必在录制前判断有没有音轨。
 *
 * profile 选 High（avc1.640028）：实测可录，ffprobe 认 profile=High；
 * 再往后备里退 Baseline，兼容性最好但压缩率略低。
 */
const MIME_CANDIDATES = [
  { mimeType: 'video/mp4;codecs=avc1.640028,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264 High + AAC)' },
  { mimeType: 'video/mp4;codecs=avc1.4d002a,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264 Main + AAC)' },
  { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264 Baseline + AAC)' },
  // MP4 完全不可用时才退 WebM：能录，但兼容性不如 MP4。
  { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm', label: 'WebM (VP9 + Opus)' },
  { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm', label: 'WebM (VP8 + Opus)' },
  { mimeType: 'video/webm', ext: 'webm', label: 'WebM' }
]

/**
 * 挑选当前环境支持的最佳编码格式。
 *
 * 优先 MP4（H.264 + AAC）；都不支持时退回 WebM。
 * 连 isTypeSupported 都没有的环境（老宿主）交给 MediaRecorder 自己挑，
 * 此时按 WebM 记账 —— 那是 Chromium 的默认输出，避免文件名与实际内容不符。
 */
export function pickMimeType() {
  if (typeof window === 'undefined' || typeof window.MediaRecorder !== 'function') return null
  const supports = typeof window.MediaRecorder.isTypeSupported === 'function'
    ? (type) => window.MediaRecorder.isTypeSupported(type)
    : () => false
  for (const candidate of MIME_CANDIDATES) {
    if (supports(candidate.mimeType)) return candidate
  }
  return { mimeType: '', ext: 'webm', label: '默认格式' }
}

/** 把秒数格式化成 mm:ss 或 hh:mm:ss。 */
export function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (value) => String(value).padStart(2, '0')
  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`
}

/** 把字节数格式化成易读容量。 */
export function formatSize(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index++
  }
  return `${value < 10 && index > 0 ? value.toFixed(1) : Math.round(value)} ${units[index]}`
}

/**
 * 生成带时间戳的默认文件名。
 *
 * 默认扩展名是 mp4：现在首选格式就是 MP4（见 MIME_CANDIDATES）。
 * 调用方应当传录制器**实际采用**的格式扩展名（result.format.ext），
 * 这里的默认值只兜底「格式未知」的情况。
 */
export function defaultFileName(ext = 'mp4', mode = 'fullscreen') {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  const label = { fullscreen: '全屏', window: '窗口', region: '区域' }[mode] || '录制'
  return `录屏-${label}-${stamp}.${ext}`
}

/**
 * 把屏幕流与麦克风流合并成一条流。
 * 没有麦克风时原样返回屏幕流，避免多建一条无用轨道。
 */
export function mergeStreams(videoStream, microphoneStream) {
  if (!microphoneStream || !microphoneStream.getAudioTracks().length) return videoStream
  const merged = new MediaStream()
  for (const track of videoStream.getVideoTracks()) merged.addTrack(track)
  const screenAudio = videoStream.getAudioTracks()
  for (const track of screenAudio) merged.addTrack(track)
  for (const track of microphoneStream.getAudioTracks()) merged.addTrack(track)
  return merged
}

/**
 * 等采集画面里「不再有插件窗口」。
 *
 * ── 为什么需要它 ──────────────────────────────────────────────────────
 * MediaRecorder 录下的**第一帧就是视频封面**。而收起窗口是异步的：渲染层发完 IPC
 * 就返回了，主进程那边才真正 `hide()`；这中间采集管线里还压着几帧「窗口还在」的画面。
 * 不等就起录，封面必然是插件自己的界面 —— 用户看到的就是「封面是插件截图」。
 *
 * ── 为什么不是单纯的 setTimeout ───────────────────────────────────────
 * 判据要求**时间与真实新帧两条都满足**：
 *   · 只看时间：机器繁忙、或 hide 在 IPC 队列里排队时不够，封面照样会脏；
 *   · 只看帧数：那几帧可能在窗口消失**之前**就产出了，数够也不代表画面已经干净。
 * 两者都满足才放行，并且有总预算兜底 —— 这个函数**绝不允许卡住**，
 * 拿不到帧回调时退回按时间判定。
 *
 * @param {HTMLVideoElement|null} video 采集流所在的 video（没有就用纯时间兜底）
 * @param {{minDelayMs?:number, frames?:number, extraBudgetMs?:number}} options
 *   minDelayMs: 最短等待（默认 100ms ≈ 30fps 下 3 帧）
 *   frames: 额外要确认的新帧数（默认 2）
 *   extraBudgetMs: 最短等待之外还允许等多久（默认 200ms），总预算 = 两者之和
 * @returns {Promise<{frames:number, waitedMs:number, timedOut:boolean}>}
 */
export function waitForCaptureSettled(video, options = {}) {
  const minDelayMs = Math.max(0, Number(options.minDelayMs ?? 100))
  const wantFrames = Math.max(1, Number(options.frames ?? 2))
  const extraBudgetMs = Math.max(0, Number(options.extraBudgetMs ?? 200))
  const totalBudgetMs = minDelayMs + extraBudgetMs
  const canWatchFrames = Boolean(video && typeof video.requestVideoFrameCallback === 'function')

  return new Promise((resolve) => {
    const startedAt = Date.now()
    let frames = 0
    let settled = false
    let frameHandle = null

    /** 收尾；只兑现一次。 */
    const finish = (timedOut) => {
      if (settled) return
      settled = true
      if (frameHandle !== null && canWatchFrames) {
        try {
          video.cancelVideoFrameCallback(frameHandle)
        } catch {
          // 忽略：元素可能已经被卸载。
        }
      }
      clearTimeout(budgetTimer)
      resolve({ frames, waitedMs: Date.now() - startedAt, timedOut })
    }

    /** 每来一帧（或每过一个检查点）重新判定一次。 */
    const check = () => {
      if (settled) return
      const timeReady = Date.now() - startedAt >= minDelayMs
      // 看不到帧回调时只能按时间判定；否则还要求真的收到过新帧。
      const framesReady = !canWatchFrames || frames >= wantFrames
      if (timeReady && framesReady) {
        finish(false)
        return
      }
      if (canWatchFrames) frameHandle = video.requestVideoFrameCallback(onFrame)
      else setTimeout(check, 20)
    }

    const onFrame = () => {
      frames += 1
      check()
    }
    const budgetTimer = setTimeout(() => finish(true), totalBudgetMs)
    check()
  })
}

/** 停止流上的全部轨道。 */
export function stopStream(stream) {
  if (!stream) return
  try {
    for (const track of stream.getTracks()) track.stop()
  } catch {
    // 轨道可能已被宿主回收。
  }
}

/**
 * 创建录制会话。
 * 用法：const session = createRecordingSession({ stream, fps, bitrate })
 *      session.start() → 拿到 Blob；session.stop() 结束。
 */
export function createRecordingSession(options = {}) {
  const { stream, fps = 30, videoBitsPerSecond, audioBitsPerSecond } = options
  const format = pickMimeType()
  let recorder = null
  let chunks = []
  let startedAt = 0
  let stoppedAt = 0
  let timer = null
  const listeners = { tick: [], stop: [], error: [] }

  /** 触发一类监听器。 */
  function emit(type, payload) {
    for (const handler of listeners[type] || []) {
      try {
        handler(payload)
      } catch (error) {
        if (typeof console !== 'undefined') console.error('[屏幕录制] 监听器异常', error)
      }
    }
  }

  const session = {
    /** 本次使用的编码格式信息。 */
    format,
    /** 录制是否进行中。 */
    get active() {
      return Boolean(recorder && recorder.state === 'recording')
    },
    /** 已录制毫秒数。 */
    get elapsed() {
      if (!startedAt) return 0
      return (stoppedAt || Date.now()) - startedAt
    },
    /**
     * 已落到分片里的字节数。
     *
     * 悬浮控制条要显示「录了多大」，让用户对磁盘占用有个感觉（录 4K 时尤其需要）。
     * MediaRecorder 每秒切一次分片（见 start(1000)），所以这个值是滞后的但够用；
     * 不要为了精确去读 recorder 内部状态 —— 那是没有公开接口的。
     */
    get bytes() {
      let total = 0
      for (const chunk of chunks) total += chunk.size || 0
      return total
    },
    /** 注册监听，返回取消函数。 */
    on(type, handler) {
      if (!listeners[type]) return () => {}
      listeners[type].push(handler)
      return () => {
        const index = listeners[type].indexOf(handler)
        if (index >= 0) listeners[type].splice(index, 1)
      }
    },
    /** 开始录制。 */
    start() {
      if (typeof window === 'undefined' || typeof window.MediaRecorder !== 'function') {
        return { ok: false, code: 'NOT_SUPPORTED', message: '当前环境不支持 MediaRecorder' }
      }
      if (!stream) return { ok: false, code: 'NO_STREAM', message: '没有可录制的流' }
      try {
        const recorderOptions = { videoBitsPerSecond, audioBitsPerSecond }
        if (format && format.mimeType) recorderOptions.mimeType = format.mimeType
        recorder = new window.MediaRecorder(stream, recorderOptions)
      } catch (error) {
        return { ok: false, code: 'INTERNAL', message: error?.message }
      }
      chunks = []
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data)
      }
      recorder.onerror = (event) => {
        emit('error', event?.error || event)
      }
      recorder.onstop = async () => {
        stoppedAt = Date.now()
        /*
         * 用**录制器实际采用的** mimeType，而不是我们请求的那个。
         *
         * Chromium 会把请求的 codec string 规范化（实测：请求 avc1.640028
         * 实际得到 avc1.640015 —— level 被改写了）。Blob 的 type 若仍写请求值，
         * 就与实际内容不符，播放器/后续处理可能据此误判。
         */
        const type = (recorder && recorder.mimeType) || (format && format.mimeType) || 'video/webm'
        const raw = new Blob(chunks, { type })
        const duration = session.elapsed
        /*
         * 只有 WebM 需要补时长。
         *
         * MediaRecorder 产出的 WebM 是「直播式」封装：Info 里没有 Duration，
         * 播放器会认为时长是 Infinity，进度条不能拖。
         * **MP4 不需要**：它是结构化容器，实测录 2s 得到 duration=2.017，
         * 有限且可 seek（所以这里不能无脑套 WebM 的补丁，那会破坏 MP4 结构）。
         */
        let blob = raw
        if (/webm/i.test(type)) {
          try {
            blob = await patchWebmDuration(raw, duration)
          } catch {
            blob = raw
          }
        }
        emit('stop', { blob, duration, format })
      }
      // 每秒切一次分片，避免长时间录制时内存里只有一个巨大的 Blob。
      try {
        recorder.start(1000)
      } catch (error) {
        return { ok: false, code: 'INTERNAL', message: error?.message }
      }
      startedAt = Date.now()
      stoppedAt = 0
      timer = setInterval(() => emit('tick', { elapsed: session.elapsed, bytes: session.bytes }), 250)
      return { ok: true, format }
    },
    /** 结束录制；返回的 Promise 在数据封装完成后兑现。 */
    stop() {
      return new Promise((resolve) => {
        if (timer) {
          clearInterval(timer)
          timer = null
        }
        if (!recorder || recorder.state === 'inactive') {
          resolve(null)
          return
        }
        const done = session.on('stop', (payload) => {
          done()
          resolve(payload)
        })
        try {
          recorder.stop()
        } catch {
          done()
          resolve(null)
        }
      })
    },
    /** 立刻丢弃录制（出错清理用）。 */
    abort() {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
      try {
        if (recorder && recorder.state !== 'inactive') recorder.stop()
      } catch {
        // 忽略。
      }
      chunks = []
      startedAt = 0
      stoppedAt = 0
    }
  }
  return session
}

/**
 * 倒计时器。
 * 每 100ms 回调一次，返回取消函数；到点时回调 onDone。
 */
export function runCountdown(seconds, { onTick, onDone } = {}) {
  const total = Math.max(0, Number(seconds) || 0)
  if (total <= 0) {
    if (onDone) onDone()
    return () => {}
  }
  const endAt = Date.now() + total * 1000
  let raf = null
  let finished = false
  /** 单帧推进。 */
  const step = () => {
    const remain = endAt - Date.now()
    if (remain <= 0) {
      if (!finished) {
        finished = true
        if (onDone) onDone()
      }
      return
    }
    if (onTick) onTick({ remain, remainingSeconds: Math.ceil(remain / 1000) })
    raf = requestAnimationFrame(step)
  }
  if (typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(step)
  else raf = setTimeout(step, 100)
  return () => {
    finished = true
    if (typeof cancelAnimationFrame === 'function' && raf) cancelAnimationFrame(raf)
    else if (raf) clearTimeout(raf)
  }
}
