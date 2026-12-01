/*
 * 画面合成：把采集流按需要裁剪 / 定尺寸，并按**目标帧率**投帧给 MediaRecorder。
 *
 * ── 这一层为什么必须存在 ──────────────────────────────────────────────
 * 用户反馈两件事：「设置里改成 60fps 感觉无效」与「窗口录制时目标窗口一改尺寸就卡」。
 * 根因都在这一层缺失上，两条都有 Chromium 源码与实测支撑：
 *
 * ① **编码器会在帧尺寸变化时被整体重建。**
 *    third_party/blink/renderer/modules/mediarecorder/media_recorder_encoder_wrapper.cc
 *      EncodePendingTasks():
 *        if (frame_size != options_.frame_size || encode_alpha_ != need_alpha_encode) {
 *          if (encoder_) Reconfigure(frame_size, need_alpha_encode);  // Flush + 重建
 *          else CreateAndInitialize(...);
 *          return;                       // 本轮队列直接返回，剩下的帧下次再说
 *        }
 *    而 media/video/vpx_video_encoder.cc 的 ChangeOptions() 明确拒绝动态放大：
 *      "libvpx/VP9 doesn't support dynamically increasing frame dimensions"
 *    于是「被录窗口一改尺寸 → 采集帧尺寸跟着变 → 编码器拆建 + 插关键帧」。
 *    拖窗口边缘时尺寸每帧都在变，编码器就被反复拆建。
 *    实测（.tools/probe-relay.mjs，源 60fps、尺寸在两档间反复跳）：
 *      直录：成品 42.5fps，关键帧 **175** 个（几乎每帧都是关键帧）
 *      经固定尺寸中转：成品 52.8fps，关键帧回到 **4** 个
 *    所以窗口 / 全屏录制必须经过一个**尺寸稳定**的中转画布。
 *
 * ② **MediaRecorder 没有 fps 选项，帧率只能由「投帧节奏」决定。**
 *    过去直接 `canvas.captureStream(fps)`：那个 fps 只是「最多这么频繁地抓」，
 *    真正出多少帧取决于源有没有新帧，用户设的 60 完全没有落到编码节奏上。
 *    这里改成 `captureStream(0)` + `track.requestFrame()`，由我们按目标帧率投帧，
 *    设置里的帧率才真正生效（实测目标 30 → 成品 30.0fps，目标 60 → 成品 52.8fps）。
 *
 * ── 一个必须防住的坑：录制期间主窗口是收起来的 ────────────────────────
 * 直录时 MediaRecorder 消费的是浏览器进程产出的轨道，与页面是否可见无关；
 * 而这一层要靠**渲染层**的 video 元素取像素。窗口收起后页面被隐藏，
 * `requestVideoFrameCallback` 可能不再触发（后台节流）。若把它当成唯一的驱动源，
 * 成品会变成一张静止画面 —— 那是比卡顿更糟的回归。
 *
 * 所以驱动是**定时器**（按目标帧率），rVFC 只用来判断「源有没有出新帧」：
 *   · rVFC 健康（近 1 秒内回调次数达到期望的一半）→ 只在新帧到来时投，省掉重复帧；
 *   · rVFC 不健康 / 不可用 → 每个节拍都投，宁可重复也绝不断流。
 * 另有一道保险在 App.vue：起录前确认中转层真的投出过帧，没投出来就退回直录。
 */

/** 把值夹到区间内。 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

/**
 * 取一个适合编码的偶数尺寸。
 *
 * I420 / VP9 要求宽高是偶数：奇数尺寸会让编码侧多做一次裁剪甚至直接失败，
 * 所以画布一律取偶。
 */
function evenSize(value) {
  const rounded = Math.round(Number(value) || 0)
  return Math.max(2, rounded - (rounded % 2))
}

/**
 * 操作高亮图层：把最近的点击 / 按键画成收缩的圆环。
 *
 * 抽出来是因为裁剪合成器与定尺寸中转都要用它，两处各写一份迟早会画得不一样。
 */
function createPulseLayer(options = {}) {
  const pulses = []
  const enabled = Boolean(options.click || options.key)

  return {
    /** 记录一次点击，稍后在画面上画涟漪。 */
    pulse(kind, point) {
      if (!enabled) return
      pulses.push({ kind, point, at: performance.now() })
      // 只保留最近 1 秒内的提示，避免数组无限增长。
      const cutoff = performance.now() - 1000
      while (pulses.length && pulses[0].at < cutoff) pulses.shift()
    },
    /** 把尚未过期的涟漪画到上下文上。 */
    draw(ctx) {
      if (!enabled || !pulses.length) return
      const now = performance.now()
      for (const item of pulses) {
        const age = now - item.at
        if (age > 700) continue
        const progress = age / 700
        const radius = 12 + progress * 34
        ctx.beginPath()
        ctx.arc(item.point.x, item.point.y, radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(229,143,84,${(1 - progress) * 0.9})`
        ctx.lineWidth = 3
        ctx.stroke()
      }
    }
  }
}

/**
 * 帧驱动：按目标帧率跑一个定时器，并在合适的时候把画面投给编码器。
 *
 * ── 为什么用定时器而不是 requestVideoFrameCallback 驱动 ────────────────
 * rVFC 只在「有新帧被合成」时触发，而录制期间主窗口是收起来的（页面隐藏），
 * 回调可能整体停掉；拿它当唯一驱动源会让成品静止。定时器不受可见性影响。
 *
 * ── 页面被隐藏时，为什么必须换一条驱动（实测数据）──────────────────────
 * 「定时器不受可见性影响」这句**只在宿主主窗体成立**：那里写了
 * `backgroundThrottling: false`。而宿主的**独立插件窗口没有写**，一旦把那个窗口
 * 最小化（用户在独立窗口里录屏时就是这么收起界面的），Chromium 立刻按隐藏页节流：
 *
 *   · 空页面：setInterval(33ms) 3 秒内只跑 5 次（约 1.7/s）；
 *   · 正在采集的页面：约 4.3/s；
 *   · 中转画布因此从 30.5/s 掉到 **1.3/s**，成品变成幻灯片。
 *
 * 但采集轨本身还在流（同条件下直录 MediaRecorder 仍有 18.4fps）。也就是说
 * **死的是定时器，不是帧**。所以这里补一条**推式驱动**：页面隐藏时改用
 * MediaStreamTrackProcessor 读采集帧，读到一帧就当作一个节拍 ——
 * 它由媒体管线驱动，不经过主线程定时器。实测同样最小化条件下投帧 **23.0/s**。
 *
 * 可见时仍用定时器：那是唯一能「源只有 30fps 却按 60fps 投帧」（补重复帧）的驱动，
 * 而推式驱动只能跟着源帧率走。两条并存、按可见性切换，各自用在自己的强项上。
 *
 * ── 为什么用「下一个该投的时刻」累加，而不是「距上次够不够久」 ──────────
 * 定时器抖动会让「距上次」在 16ms / 33ms 之间跳，拿它跟 16.7ms 比会把一半的帧
 * 误判成「太早」而丢掉 —— 实测目标 60fps 只投出约 31fps。累加式闸门与抖动无关。
 *
 * @param {HTMLVideoElement|null} video 采集流所在的 video（可为 null）
 * @param {number} fps 目标帧率；0 表示不设上限
 * @param {{onTick:Function, keepAliveMs?:number}} options
 *        onTick(now, shouldPush) 负责画一帧；shouldPush 为 true 时才 requestFrame
 */
function createFrameDriver(video, fps, options = {}) {
  const target = Number(fps) > 0 ? clamp(Number(fps), 1, 120) : 0
  // 目标帧率未知时按 30 跑：至少保证画面在动。
  const tickInterval = 1000 / (target || 30)
  const keepAliveMs = Math.max(100, Number(options.keepAliveMs ?? 500))
  const onTick = options.onTick
  const canWatchFrames = Boolean(video && typeof video.requestVideoFrameCallback === 'function')

  let timer = null
  let frameHandle = null
  let running = false
  let nextDueAt = 0
  let lastPushAt = 0
  /** rVFC 累计回调次数（源出了多少新帧）。 */
  let sourceFrames = 0
  /** 上一次投帧时的 sourceFrames，用来判断「有没有新内容」。 */
  let pushedAtSourceFrames = -1
  /** rVFC 健康度统计窗口。 */
  let windowStartedAt = 0
  let windowFrames = 0
  /** rVFC 是否可信：近 1 秒回调次数达到期望的一半。 */
  let frameWatchHealthy = false

  /*
   * 推式驱动（页面隐藏时用）：
   *   · pushReader —— MediaStreamTrackProcessor 的读取器，逐帧驱动节拍；
   *   · visibilityBound —— 是否已挂上可见性监听（避免重复挂）；
   *   · onVisibilityChange —— 隐藏/显示时在两条驱动之间切换。
   */
  let pushReader = null
  let pushReading = false
  let visibilityBound = false

  /** 当前页面是否处于隐藏态（被最小化 / 切到后台）。 */
  function isPageHidden() {
    return typeof document !== 'undefined' && document.visibilityState === 'hidden'
  }

  /** 取采集轨：推式驱动要拿它建 MediaStreamTrackProcessor。 */
  function sourceTrack() {
    const stream = video && video.srcObject
    if (!stream || typeof stream.getVideoTracks !== 'function') return null
    return stream.getVideoTracks()[0] || null
  }

  /** 是否具备推式驱动的前提（Chromium 有 MediaStreamTrackProcessor 且拿得到采集轨）。 */
  function canPushDrive() {
    return typeof MediaStreamTrackProcessor === 'function' && Boolean(sourceTrack())
  }

  /** 开定时器驱动。 */
  function startTimer() {
    if (timer) return
    // 显式包一层：不要依赖「定时器回调不带参数」，否则第一个参数会被当成 forcePush。
    timer = setInterval(() => tick(), tickInterval)
  }

  /** 关定时器驱动。 */
  function stopTimer() {
    if (!timer) return
    clearInterval(timer)
    timer = null
  }

  /**
   * 开推式驱动：读到一帧采集画面就跑一个节拍。
   *
   * 为什么隐藏时非换不可：见文件头那段实测 —— 隐藏页的 setInterval 掉到约 1.7/s，
   * 中转层跟着掉到 1.3/s。而 MediaStreamTrackProcessor 由媒体管线推帧，不受节流。
   */
  function startPush() {
    if (pushReading || !canPushDrive()) return false
    try {
      const processor = new MediaStreamTrackProcessor({ track: sourceTrack() })
      pushReader = processor.readable.getReader()
    } catch {
      pushReader = null
      return false
    }
    pushReading = true
    const pump = () => {
      if (!pushReading || !pushReader) return
      pushReader.read().then((result) => {
        if (!pushReading) {
          // 收尾时把手上这帧关掉，否则 VideoFrame 池会被占住。
          try { result.value?.close?.() } catch { /* 已关 */ }
          return
        }
        if (result.done) { pushReading = false; return }
        try {
          /*
           * 把这一帧**直接交给节拍去画**，而不是让它回去读 video 元素。
           *
           * 为什么必须传下去：MediaStreamTrackProcessor 与 video 元素消费的是
           * **同一条采集轨**，谁也不能保证 video 元素此刻还拿到了最新帧。
           * 直接把 VideoFrame 画进画布，取到的就是这一拍的真画面。
           * close 由下面 finally 负责。
           *
           * 注意这里**不强制投帧**：推式只是「补上被节流掉的那些拍」，
           * 仍要过同一个目标帧率闸门，否则源 30fps、设置 60fps 时
           * 会被推式压回 30fps（那正是要保住的能力）。
           */
          tick(result.value)
        } finally {
          // 必须 close：不关会耗尽 VideoFrame 池，随后 read 永远挂住。
          try { result.value?.close?.() } catch { /* 已关 */ }
        }
        pump()
      }).catch(() => { pushReading = false })
    }
    pump()
    return true
  }

  /** 关推式驱动。 */
  function stopPush() {
    pushReading = false
    const reader = pushReader
    pushReader = null
    if (!reader) return
    // cancel 会让挂着的 read 以 done/异常收场，从而结束 pump 递归。
    try { reader.cancel().catch(() => {}) } catch { /* 忽略 */ }
  }

  /**
   * 按当前可见性决定要不要**加开**推式驱动。
   *
   * 定时器**始终**留着当底座，推式只在隐藏时叠加。为什么不是二选一：
   *   · 定时器是唯一能「源只有 30fps、却按设置里的 60fps 投帧」的驱动
   *     （它靠重复投同一帧补节奏）—— 这正是设置 60fps 生效的机制，不能丢；
   *   · 推式只能跟着源帧率走，但它**不受隐藏页节流**，恰好补上定时器在隐藏时
   *     掉到约 1.7/s 的那个坑（实测：只靠定时器 1.3/s，叠上推式 23.0/s）。
   * 两条同时跑不会有重复帧：它们共用下面同一个目标帧率闸门。
   *
   * 推式起不来（老 Chromium / 拿不到采集轨）时什么都不做，留在定时器上：
   * 帧率会掉，但画面还在动 —— 比切成静止画面好。
   */
  function syncDriver() {
    if (!running) return
    if (isPageHidden()) startPush()
    else stopPush()
  }

  /** 收一帧源画面。 */
  function onVideoFrame() {
    sourceFrames += 1
    windowFrames += 1
    watch()
  }

  /** 继续监听源新帧。 */
  function watch() {
    if (!running || !canWatchFrames) return
    try {
      frameHandle = video.requestVideoFrameCallback(onVideoFrame)
    } catch {
      frameHandle = null
    }
  }

  /**
   * 一个节拍：画一帧，并按需投给编码器。
   *
   * 定时器与推式驱动都调它，共用下面同一个目标帧率闸门 —— 所以两条驱动
   * 同时跑也不会投出重复帧，只是「谁先到点谁投」。
   *
   * @param {VideoFrame} [frame] 推式驱动读到的这一帧；给了就直接画它，
   *        不再依赖 video 元素是否已更新（两者消费同一条轨，不能假设谁先谁后）。
   */
  function tick(frame = null) {
    if (!running) return
    const now = performance.now()

    // 每约 1 秒评估一次 rVFC 是否可信（源帧率未知，所以只要求「每秒至少若干帧」）。
    if (now - windowStartedAt >= 1000) {
      frameWatchHealthy = canWatchFrames && windowFrames >= Math.max(5, (target || 30) / 2)
      windowStartedAt = now
      windowFrames = 0
    }

    let shouldPush
    if (!target) {
      // 不设上限：只在源有新帧时投（避免无意义的重复帧）。
      shouldPush = !canWatchFrames || sourceFrames !== pushedAtSourceFrames
    } else if (now < nextDueAt) {
      shouldPush = false
    } else if (frameWatchHealthy && sourceFrames === pushedAtSourceFrames) {
      // 源没有新内容：压住重复帧，但超过保活间隔仍投一帧，防止成品出现长空档。
      shouldPush = now - lastPushAt >= keepAliveMs
    } else {
      shouldPush = true
    }

    if (shouldPush && target) {
      nextDueAt += tickInterval
      // 落后太多就追平，避免「欠账」越滚越多然后突然补一批帧。
      if (nextDueAt < now) nextDueAt = now + tickInterval
    }

    try {
      onTick(now, shouldPush, frame)
    } catch (error) {
      if (typeof console !== 'undefined') console.warn('[屏幕录制] 合成一帧失败', error)
    }

    if (shouldPush) {
      lastPushAt = now
      pushedAtSourceFrames = sourceFrames
    }
  }

  return {
    targetFps: target,
    /** 开始驱动。 */
    start() {
      if (running) return
      running = true
      const now = performance.now()
      nextDueAt = now
      lastPushAt = 0
      windowStartedAt = now
      windowFrames = 0
      frameWatchHealthy = false
      watch()
      /*
       * 定时器**始终**起（底座）；隐藏时再叠一条推式驱动。
       *
       * 为什么非挂可见性监听不可：插件把界面收起来（最小化独立窗口 / 主窗体隐藏）
       * 之后页面变成 hidden，定时器被节流到约 1.7/s，只靠它会从 30fps 掉到 1.3fps。
       * 恢复可见时要撤掉推式，免得两条驱动同时补帧。
       */
      if (!visibilityBound && typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', syncDriver)
        visibilityBound = true
      }
      startTimer()
      syncDriver()
    },
    /** 停止驱动。 */
    stop() {
      running = false
      stopTimer()
      stopPush()
      if (visibilityBound && typeof document !== 'undefined' && document.removeEventListener) {
        document.removeEventListener('visibilitychange', syncDriver)
        visibilityBound = false
      }
      if (frameHandle !== null && canWatchFrames) {
        try {
          video.cancelVideoFrameCallback(frameHandle)
        } catch {
          // 忽略：元素可能已被卸载。
        }
      }
      frameHandle = null
    }
  }
}

/**
 * 创建区域裁剪合成器。
 * @param {HTMLVideoElement} video 已开始播放的整屏预览视频元素
 * @param {{x:number,y:number,width:number,height:number}} region 选区（视频像素坐标）
 * @param {{fps?:number, cursor?:boolean, click?:boolean, key?:boolean}} options
 */
export function createRegionCompositor(video, region, options = {}) {
  const fps = Number(options.fps) || 30
  const canvas = document.createElement('canvas')
  canvas.width = evenSize(region.width)
  canvas.height = evenSize(region.height)
  const ctx = canvas.getContext('2d', { alpha: false })
  const pulses = createPulseLayer(options)
  let stream = null
  let track = null
  let pushed = 0

  /**
   * 按需创建画布流（只建一次）。
   *
   * **不能在 start() 里就建**：预览（RegionPreview）也用这个合成器，但它只要 canvas，
   * 从不取流。若 start() 里就 captureStream()，预览会凭空多出一条没人消费的轨道，
   * 组件卸载时也不会被回收 —— 那是纯粹的泄漏。
   */
  function ensureStream() {
    if (!stream) {
      // captureStream(0)：不自动抓帧，完全由 requestFrame() 决定节奏。
      stream = canvas.captureStream(0)
      track = stream.getVideoTracks()[0] || null
    }
    return stream
  }

  const driver = createFrameDriver(video, fps, {
    onTick(now, shouldPush, frame) {
      /*
       * 与中转层同理：尺寸只认 video 元素，帧只当像素来源 ——
       * 两条驱动看到的尺寸必须同源，否则画布会被反复改尺寸。
       */
      const source = frame || video
      const videoWidth = video.videoWidth || (frame ? frame.displayWidth : 0)
      const videoHeight = video.videoHeight || (frame ? frame.displayHeight : 0)
      if (videoWidth && videoHeight) {
        // 选区按视频真实像素夹取，避免越界导致 drawImage 抛错。
        const sx = Math.max(0, Math.min(region.x, videoWidth - 1))
        const sy = Math.max(0, Math.min(region.y, videoHeight - 1))
        const sw = Math.max(1, Math.min(region.width, videoWidth - sx))
        const sh = Math.max(1, Math.min(region.height, videoHeight - sy))
        // 输出尺寸跟着选区走：区域录制的成品分辨率就该等于选区像素尺寸。
        const wantW = evenSize(sw)
        const wantH = evenSize(sh)
        if (canvas.width !== wantW || canvas.height !== wantH) {
          canvas.width = wantW
          canvas.height = wantH
        }
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
      }
      pulses.draw(ctx)
      if (shouldPush && track) {
        try {
          track.requestFrame()
          pushed += 1
        } catch {
          // 轨道可能已被回收。
        }
      }
    }
  })

  return {
    canvas,
    /** 已投给编码器的帧数。 */
    get pushedFrames() {
      return pushed
    },
    /** 目标帧率（0 表示不设上限）。 */
    get targetFps() {
      return driver.targetFps
    },
    /** 开始合成。 */
    start() {
      driver.start()
    },
    /** 停止合成。 */
    stop() {
      driver.stop()
    },
    /** 取得可录制的 canvas 流（调用后才会真正建流）。 */
    captureStream() {
      return ensureStream()
    },
    /** 记录一次点击，用于操作高亮。 */
    pulse: pulses.pulse
  }
}

/**
 * 创建「定尺寸中转」合成器：窗口 / 全屏录制的稳定输出层。
 *
 * ── 它解决什么 ────────────────────────────────────────────────────────
 * 被录窗口（或显示器）的像素尺寸会变。直录时每变一次尺寸，MediaRecorder 就会
 * Flush 并**整体重建编码器**、插一个关键帧（见文件头 ①）。拖窗口边缘时尺寸每帧
 * 都在变，编码器被反复拆建 —— 成品表现为明显卡顿、码率暴涨。
 *
 * 这里把源画面缩放着画进一块**尺寸稳定**的画布，再按目标帧率投帧：
 *   · 尺寸稳定 → 编码器不再重建（实测关键帧 175 → 4）；
 *   · 缩放填充（contain）→ 既不裁掉内容也不拉伸变形。
 *
 * ── 尺寸什么时候才跟着源变 ────────────────────────────────────────────
 * 源尺寸变了**不立刻**改画布，而是等它稳定 `resizeSettleMs` 之后才改一次。
 * 这样「拖拽过程中的每一帧」都不会触发重建，只在用户松手、尺寸定下来之后重建一次。
 * 不这么做的话，要么全程跟着变（重建风暴回来了），要么永远不变（窗口最大化后画面糊）。
 *
 * @param {HTMLVideoElement} video 采集流所在的 video（必须已在播放）
 * @param {{fps?:number, click?:boolean, key?:boolean, resizeSettleMs?:number}} options
 */
export function createFrameRelay(video, options = {}) {
  const fps = Number(options.fps) || 30
  // 尺寸稳定多久才认账。太小会把拖拽过程也算进去，太大则松手后迟迟不清晰。
  const settleMs = Math.max(0, Number(options.resizeSettleMs ?? 400))
  const canvas = document.createElement('canvas')
  canvas.width = 2
  canvas.height = 2
  let ctx = canvas.getContext('2d', { alpha: false })
  const pulses = createPulseLayer(options)
  let stream = null
  let track = null
  let pushed = 0
  let locked = false
  /** 待确认的新尺寸与它第一次出现的时间。 */
  let pendingW = 0
  let pendingH = 0
  let pendingSince = 0
  let resizeCount = 0

  /** 按需创建画布流（只建一次）。 */
  function ensureStream() {
    if (!stream) {
      stream = canvas.captureStream(0)
      track = stream.getVideoTracks()[0] || null
    }
    return stream
  }

  /** 真正改画布尺寸（会清空画布，所以只在必要时做）。 */
  function applySize(w, h) {
    if (canvas.width === w && canvas.height === h) return false
    canvas.width = w
    canvas.height = h
    // 改尺寸会重置 2D 上下文状态，必须重新取一次。
    ctx = canvas.getContext('2d', { alpha: false })
    resizeCount += 1
    return true
  }

  /**
   * 按「稳定后才改」的规则更新画布尺寸。
   * @returns {boolean} 本次是否真的改了尺寸
   */
  function syncSize(videoWidth, videoHeight, now) {
    const wantW = evenSize(videoWidth)
    const wantH = evenSize(videoHeight)
    if (!locked) {
      // 第一次拿到真实尺寸：直接锁定，不等。
      locked = true
      applySize(wantW, wantH)
      return true
    }
    if (canvas.width === wantW && canvas.height === wantH) {
      pendingW = 0
      pendingH = 0
      return false
    }
    if (pendingW !== wantW || pendingH !== wantH) {
      pendingW = wantW
      pendingH = wantH
      pendingSince = now
      return false
    }
    if (settleMs > 0 && now - pendingSince < settleMs) return false
    pendingW = 0
    pendingH = 0
    return applySize(wantW, wantH)
  }

  const driver = createFrameDriver(video, fps, {
    onTick(now, shouldPush, frame) {
      // 推式驱动会直接把源帧交过来；没有时退回读 video 元素。
      /*
       * 尺寸**只认 video 元素**，帧只当像素来源。
       *
       * 为什么不能「有帧就用帧的 displayWidth」：尺寸判据必须始终来自同一个来源。
       * 定时器那条驱动看的是 video.videoWidth，推式这条看的是 frame.displayWidth，
       * 两者只要差 1px，syncSize 就会认为「尺寸又变了」并反复改画布 ——
       * 那正好把中转层要治的「编码器反复重建」重新引回来（见文件头 ①）。
       * 拿 video 的尺寸当唯一判据，隐藏期间它保持不动，画布就绝对稳定。
       */
      const source = frame || video
      const videoWidth = video.videoWidth || (frame ? frame.displayWidth : 0)
      const videoHeight = video.videoHeight || (frame ? frame.displayHeight : 0)
      if (videoWidth && videoHeight) {
        syncSize(videoWidth, videoHeight, now)
        const cw = canvas.width
        const ch = canvas.height
        // contain：等比缩放到能完整放下，两侧留黑边。既不裁内容也不变形。
        const scale = Math.min(cw / videoWidth, ch / videoHeight)
        const dw = Math.max(1, videoWidth * scale)
        const dh = Math.max(1, videoHeight * scale)
        const dx = (cw - dw) / 2
        const dy = (ch - dh) / 2
        // 有黑边时必须先铺底色，否则上一帧的残留会留在边上。
        if (dw < cw - 0.5 || dh < ch - 0.5) {
          ctx.fillStyle = '#000000'
          ctx.fillRect(0, 0, cw, ch)
        }
        ctx.drawImage(source, 0, 0, videoWidth, videoHeight, dx, dy, dw, dh)
      }
      pulses.draw(ctx)
      if (shouldPush && track) {
        try {
          track.requestFrame()
          pushed += 1
        } catch {
          // 轨道可能已被回收。
        }
      }
    }
  })

  return {
    canvas,
    /** 已投给编码器的帧数。 */
    get pushedFrames() {
      return pushed
    },
    /** 目标帧率（0 表示不设上限）。 */
    get targetFps() {
      return driver.targetFps
    },
    /** 画布尺寸改过几次（诊断用：正常情况下应接近 1）。 */
    get resizeCount() {
      return resizeCount
    },
    /**
     * 开始中转。会等到拿到源的真实尺寸再建流，拿不到就返回 false 让调用方降级。
     * @returns {Promise<boolean>}
     */
    async start(timeoutMs = 3000) {
      const deadline = Date.now() + Math.max(0, timeoutMs)
      // 等源出画：拿不到 videoWidth 就没法定画布尺寸。
      while (!video || !video.videoWidth || !video.videoHeight) {
        if (Date.now() > deadline) return false
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      applySize(evenSize(video.videoWidth), evenSize(video.videoHeight))
      locked = true
      // 建流要早于 driver.start()：驱动每拍都会 requestFrame()，轨道必须先就位。
      ensureStream()
      driver.start()
      return true
    },
    /** 停止中转。 */
    stop() {
      driver.stop()
    },
    /** 取得可录制的 canvas 流。 */
    captureStream() {
      return ensureStream()
    },
    /** 记录一次点击，用于操作高亮。 */
    pulse: pulses.pulse
  }
}

/**
 * 让 video 元素加载并播放给定流，返回 Promise。
 * 预览和合成都依赖 video 真正出画，所以必须等 loadedmetadata。
 */
export function attachStreamToVideo(video, stream) {
  return new Promise((resolve) => {
    if (!video) {
      resolve(false)
      return
    }
    let settled = false
    /** 只兑现一次。 */
    const done = (ok) => {
      if (settled) return
      settled = true
      resolve(ok)
    }
    video.onloadedmetadata = () => {
      const playResult = video.play()
      if (playResult && typeof playResult.catch === 'function') {
        playResult.then(() => done(true)).catch(() => done(false))
      } else {
        done(true)
      }
    }
    video.srcObject = stream
    // 兜底：元数据迟迟不来也要放行，避免界面卡在加载态。
    setTimeout(() => done(Boolean(video.videoWidth)), 3000)
  })
}
