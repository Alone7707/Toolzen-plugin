/*
 * 假宿主：用真实可播放的合成视频流模拟「宿主提供的屏幕流」，
 * 这样在没有 Electron 宿主的浏览器里也能完整走通录制链路并截图验收。
 *
 * 三种档位：
 *   createMockApi()      宿主开放全部能力（枚举 / 取流 / 保存对话框 / 写文件 / 快捷键）
 *   createLegacyHostApi() 旧客户端：只有官方文本类接口，没有任何录屏能力
 *   createPartialHostApi() 只开放「标准 getDisplayMedia」而没有枚举能力
 */

/**
 * 生成一段带动态元素与时间戳的合成画面，作为「屏幕内容」。
 * 返回 { canvas, captureStream }：canvas 由调用方复用，每次取流都新建一条 MediaStream。
 *
 * @param {number} width 画布宽
 * @param {number} height 画布高
 * @param {{maxFrames?:number, tint?:string, label?:string}} options
 *   maxFrames 有限帧数后停笔（受限沙箱的单进程无头 Chromium 里，无限 rAF 会把主线程
 *   占满、CDP 全部超时；给自检截图用有限帧数即可，画面照样是真实解码出来的）。
 *   tint 是背景基色、label 是左上角角标，用来区分不同「屏幕」。
 */
function createScreenCanvas(width = 1280, height = 800, options = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const maxFrames = Number(options.maxFrames) || Infinity
  // 不同来源用不同基色，肉眼与断言都能分辨
  const tint = options.tint || '#1b3b6f'
  const label = options.label || ''
  let frame = 0
  /**
   * 还在消费这块 canvas 的活跃流数量。
   *
   * 为什么需要引用计数：同一个画面源会被**多次取流**（预览一次、框选后换屏再取一次、
   * 开录再取一次）。若画布在 maxFrames 后就彻底停笔，后取的流永远等不到一帧，
   * video.readyState 一直是 0 —— 表现为「界面有红框但预览空白」，
   * 会被误判成插件 bug。所以只要还有活流就继续画。
   */
  let activeStreams = 0
  let running = false
  /** 画一帧桌面样张。 */
  function draw() {
    frame++
    // 桌面背景渐变
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, tint)
    gradient.addColorStop(0.55, '#2f6fb5')
    gradient.addColorStop(1, '#8ec5e8')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)

    // 两条装饰曲线，模拟壁纸
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 46
    ctx.beginPath()
    ctx.moveTo(-40, height * 0.75)
    ctx.bezierCurveTo(width * 0.3, height * 0.35, width * 0.62, height * 0.95, width + 40, height * 0.42)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-40, height * 0.95)
    ctx.bezierCurveTo(width * 0.36, height * 0.6, width * 0.7, height * 1.05, width + 40, height * 0.66)
    ctx.stroke()

    // 一个「应用窗口」
    const wx = 90 + Math.sin(frame / 45) * 26
    const wy = 110 + Math.cos(frame / 60) * 18
    ctx.fillStyle = 'rgba(248,250,252,0.96)'
    ctx.beginPath()
    ctx.roundRect(wx, wy, 620, 400, 14)
    ctx.fill()
    ctx.fillStyle = '#e6e9ee'
    ctx.beginPath()
    ctx.roundRect(wx, wy, 620, 40, 14)
    ctx.fill()
    ctx.fillStyle = '#9aa4b2'
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.arc(wx + 22 + i * 17, wy + 20, 5.5, 0, Math.PI * 2)
      ctx.fill()
    }
    // 窗口里的文字行
    ctx.fillStyle = '#c3cad4'
    for (let i = 0; i < 7; i++) {
      const lineWidth = 300 + ((i * 97) % 220)
      ctx.beginPath()
      ctx.roundRect(wx + 34, wy + 78 + i * 38, lineWidth, 15, 7)
      ctx.fill()
    }

    // 一个移动的「鼠标指针」，方便目视确认操作录制
    const mx = width * 0.5 + Math.sin(frame / 32) * 240
    const my = height * 0.62 + Math.cos(frame / 41) * 130
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#20242b'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(mx, my)
    ctx.lineTo(mx + 17, my + 27)
    ctx.lineTo(mx + 7, my + 27)
    ctx.lineTo(mx + 3, my + 38)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 时间戳：证明画面在动
    ctx.fillStyle = 'rgba(0,0,0,0.42)'
    ctx.beginPath()
    ctx.roundRect(30, height - 66, 320, 42, 9)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 22px Consolas, monospace'
    ctx.fillText(`模拟屏幕 ${String(frame).padStart(5, '0')}`, 48, height - 38)

    // 来源角标：不同屏幕画不同的字，自检据此断言「录的是选中的那块」
    if (label) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'
      ctx.beginPath()
      ctx.roundRect(30, 30, 360, 52, 10)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '700 30px Consolas, monospace'
      ctx.fillText(label, 48, 66)
    }

    // 有限帧模式：画够就停，避免无限 rAF 把单进程无头的主线程占满。
    // 但有活流时不能停：停了后取的流就永远没有帧。
    if (frame < maxFrames || activeStreams > 0) requestAnimationFrame(draw)
    else running = false
  }
  draw()
  running = true

  /**
   * 取一条新流，并把它计入活跃流。
   * 流结束（轨道 stopped）时自动减计数，避免画布被已结束的流永久吊着跑。
   */
  function captureStream(fps = 30) {
    const stream = canvas.captureStream(fps)
    activeStreams += 1
    let released = false
    const release = () => {
      if (released) return
      released = true
      activeStreams = Math.max(0, activeStreams - 1)
      // 计数归零且已画够帧数 → 可以停了。
      if (activeStreams === 0 && frame >= maxFrames) running = false
    }
    for (const track of stream.getTracks()) track.addEventListener('ended', release)
    return stream
  }

  return { canvas, width, height, captureStream }
}

/**
 * 每次调用都返回**新的** MediaStream。
 *
 * 这一点很关键：插件在切换预览、结束录制时都会 stop 掉旧流的轨道（这是正确行为），
 * 如果假宿主复用同一条流，第二次取流就会拿到已经 ended 的轨道，
 * MediaRecorder 随即报 "error starting the MediaRecorder"。
 * 真实宿主每次采集都会给一条新流，所以这里也必须一致。
 *
 * @param {number} width 宽
 * @param {number} height 高
 * @param {number} fps 帧率
 * @param {{maxFrames?:number, tint?:string, label?:string}} options
 *   tint/label 让不同来源（不同屏幕）画出**可区分**的画面，
 *   自检据此断言「录的确实是被选中的那一块屏幕」。
 */
function createCanvasStream(width = 1280, height = 800, fps = 30, options = {}) {
  // 画面源按「尺寸 + 色调 + 标签」缓存复用（避免重复建 canvas），但流每次新建。
  const key = `${width}x${height}|${options.tint || ''}|${options.label || ''}`
  if (!sharedCanvases.has(key)) sharedCanvases.set(key, createScreenCanvas(width, height, options))
  return sharedCanvases.get(key).captureStream(fps)
}

const sharedCanvases = new Map()

/**
 * 一条单向消息总线（极简发布订阅）。
 *
 * 置顶控制器与主窗口是两个渲染进程，真实宿主用 IPC 在它们之间转发。
 * 自检里用这个复刻同一件事，而且**必须是两条反向的单向总线**：
 * 用一条双向总线的话，主窗口发的状态会立刻回到主窗口自己手里。
 */
function createBus() {
  const listeners = new Set()
  return {
    /** 订阅，返回取消函数。 */
    on(callback) {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },
    /** 发一条消息给订阅者。 */
    emit(payload) {
      for (const callback of [...listeners]) {
        try {
          callback(payload)
        } catch (error) {
          if (typeof console !== 'undefined') console.warn('[假宿主] 悬浮窗消息处理失败', error)
        }
      }
    },
    /** 是否有人订阅（自检用来判断转发两端都到位了）。 */
    get size() {
      return listeners.size
    }
  }
}

/** 生成一段合成音频流，作为「扬声器 / 麦克风」音源。 */
function createToneStream() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  const context = new AudioCtx()
  const destination = context.createMediaStreamDestination()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = 320
  gain.gain.value = 0.02
  oscillator.connect(gain)
  gain.connect(destination)
  oscillator.start()
  return destination.stream
}

/** 假的「可录制窗口」列表。 */
const FAKE_WINDOWS = [
  { id: 'window:1:0', name: 'ToolZen 悬浮球', kind: 'window' },
  { id: 'window:2:0', name: 'DeepSeek Harness 和另外 4 个页面 - 个人 - Microsoft Edge Beta', kind: 'window' },
  { id: 'window:3:0', name: 'AI 对话', kind: 'window' },
  { id: 'window:4:0', name: '下载 - 文件资源管理器', kind: 'window' },
  { id: 'window:5:0', name: '微信', kind: 'window' },
  { id: 'window:6:0', name: 'C:\\WINDOWS\\system32\\cmd.exe', kind: 'window' },
  { id: 'window:7:0', name: 'com.ccswitch.desktop-siw', kind: 'window' }
]

/** 假的「可录制屏幕」列表：默认两块，用来验证「单个屏幕全屏」的选择逻辑。 */
const FAKE_SCREENS = [
  { id: 'screen:0:0', name: '整个屏幕', kind: 'screen' },
  { id: 'screen:1:0', name: '整个屏幕 2', kind: 'screen' }
]

/**
 * 假的显示器 id：刻意用不透明大整数，复刻真实 Windows 上
 * 「display.id 是 DeviceID/DeviceKey 哈希、与枚举顺序无关」这一点。
 * 自检据此守住「采集源 id 必须按下标映射，不能拿 display.id 当键」。
 */
const DISPLAY_IDS = [-804311765, 738192004, 1600338472]

/**
 * 新宿主：开放全部录屏相关能力。
 * 用合成流冒充宿主采集到的屏幕流，保证浏览器里也能完整录制。
 *
 * `options.exposeSources === false` 用来模拟**真实 ToolZen**：不开放
 * desktopCapturer.getSources —— 那正是「全屏录到所有屏幕」缺陷的宿主环境。
 * 此时插件必须靠 getAllDisplays 自造 `screen:<下标>:0` 才能锁定单块屏幕。
 * 默认仍开放枚举，保持既有自检套件（窗口模式等）的前提不变。
 */
export function createMockApi(options = {}) {
  const windows = options.windows || FAKE_WINDOWS
  const screens = options.screens || FAKE_SCREENS
  // 是否开放屏幕/窗口枚举能力。默认开放；显式传 false 才摘掉（模拟真实 ToolZen）。
  const exposeSources = options.exposeSources !== false
  /*
   * 插件声明的权限（模拟宿主的权限门）。
   *
   * 默认按本插件 manifest.json 的实际声明来，这样「改了 manifest 忘了同步」
   * 或「用了某个 API 却没声明权限」都能被测出来。
   * 传 options.permissions 可覆盖，用于构造缺权限的场景。
   */
  const permissions = new Set(options.permissions || ['screen:capture', 'file:dialog', 'file:read', 'file:write', 'clipboard:write'])
  /** 是否声明了某权限。 */
  function hasPermission(permission) {
    return permissions.has(permission)
  }
  const grantedShortcuts = new Set()
  const savedFiles = []
  /*
   * 本次会话已授权的可写路径（模拟宿主 pluginGrantedPaths）。
   * 假宿主的 write 会照着它做授权检查，所以「自动保存忘了先 grant」会被测出来。
   */
  const grantedPaths = new Set()
  const store = new Map()
  const toasts = []
  /** 记录每次取流请求的 sourceId，供自检断言「录的是选中的那一块」。 */
  const requestedSources = []
  /** 记录桌面级框选的调用时间戳，供自检断言「真的弹了覆盖层」。 */
  const regionSelectCalls = []
  /** 记录 holdSessionReset 的开关序列，供自检断言录制期确实压住了会话重置。 */
  const holdCalls = []
  /** 记录窗口收起/显示的调用序列，供自检断言「收起」与「显示」成对出现。 */
  const windowCalls = []
  /*
   * 记录「收起 / 恢复**本插件所在窗口**」的调用序列（独立插件窗口那条路）。
   *
   * 与 windowCalls 分开记：独立窗口模式下滑块走的是 minimizePluginWindow，
   * 主窗体那条走 hideMainWindowKeepAlive —— 混在一起就分不清到底收了哪一个，
   * 而这正是用户反馈的那个缺陷的关键。
   */
  const selfWindowCalls = []
  /*
   * 记账数组可以由调用方**注入**（options.sharedRecords）。
   *
   * 为什么需要：置顶控制器是另一个窗口里的另一份插件代码，自检要为它再挂一个实例。
   * 若那一侧各记各的账，主窗口这一侧的 floatCalls 就看不到「在悬浮窗里点了结束」
   * 之后发生了什么，「弹出来又收干净」根本断言不了。真实宿主里两个窗口共用同一份
   * 主进程状态，所以共用一份记录才是忠实的。
   */
  const shared = options.sharedRecords || {}
  /** 记录置顶控制器的开/关/拖动调用，供自检断言它「弹出来又收干净」。 */
  const floatCalls = shared.floatCalls || []

  /**
   * 每次取流都返回一条全新的流，模拟真实宿主的采集行为。
   * 画面本身复用同一块 canvas，所以看起来是同一个「屏幕」，但轨道是新的。
   *
   * 同时记录**请求的 sourceId**：自检据此断言插件确实按选中的屏幕取流，
   * 而不是退回「整个桌面」（那正是「全屏录制录了所有屏幕」这个缺陷）。
   *
   * 关键：按 `screen:<下标>:0` 解析下标，而不是拿 id 去 screens 里查 ——
   * 真实宿主不枚举源，插件只能自造这种 id，mock 必须按同一规则解释，
   * 否则「选屏幕 2」会被当成找不到而退回屏幕 1，自检就失去意义。
   */
  function streamFor(sourceId, kind, wantAudio = false) {
    requestedSources.push({ sourceId: sourceId || '', kind: kind || '', audio: Boolean(wantAudio) })
    if (kind === 'window') {
      return createCanvasStream(1280, 800, 30, { maxFrames: options.maxFrames, tint: '#3d2a6b', label: '窗口' })
    }
    // 屏幕：按 `screen:<下标>:0` 的下标给不同色调与角标，便于区分「屏幕 1 / 屏幕 2」。
    let index = screens.findIndex((s) => s.id === sourceId)
    if (index < 0) {
      const parsed = /^screen:(\d+):/.exec(String(sourceId || ''))
      if (parsed) index = Number(parsed[1])
    }
    // 没有可用下标时退回 0：整屏兜底（多屏会被拼成一张）。
    if (!Number.isFinite(index) || index < 0) index = 0
    const tints = ['#1b3b6f', '#6b2a2a', '#2a6b45']
    const stream = createCanvasStream(1280, 800, 30, {
      maxFrames: options.maxFrames,
      tint: tints[index % tints.length],
      label: `屏幕 ${index + 1}`
    })
    /*
     * 请求系统声音时挂一条真实音轨。
     * 用来验证「勾了扬声器真的会让取流带上音频」——
     * options.speakerAudio === false 可模拟 Linux/未授权那种「要了但不给」的情况。
     */
    if (wantAudio && options.speakerAudio !== false) {
      const tone = createToneStream()
      if (tone) for (const track of tone.getAudioTracks()) stream.addTrack(track)
    }
    return stream
  }

  const api = {
    pluginCode: 'screen_recorder',
    // ---- 录屏能力 ----
    /** 宿主直接给流：本 mock 用它来验证「宿主直给」这条最高优先级通道。 */
    getDisplayMediaStream: async ({ sourceId, kind, audio } = {}) => {
      const id = sourceId || (kind === 'screen' ? screens[0].id : windows[0].id)
      return streamFor(id, kind, Boolean(audio && audio.speaker))
    },
    /*
     * screen:capture 那一组（新版宿主才有）。
     * 默认关闭，用 exposeScreenCapture:true 打开，模拟「宿主已开放 screen:capture」。
     */
    desktopCapturer: null,
    capture: null,
    systemPreferences: null,
    overlay: null,

    /*
     * 会话保持 / 窗口收起（**不需要任何权限**，见文档 window.html）。
     * mock 里始终提供，用于验证「开始录制收起窗口且不被重置」这条契约。
     */
    hideMainWindow: () => { windowCalls.push('hide') },
    hideMainWindowKeepAlive: (hold = true) => {
      windowCalls.push(hold ? 'hide+hold' : 'hide')
      if (hold) holdCalls.push(true)
    },
    showMainWindow: async () => { windowCalls.push('show'); return true },
    /*
     * 置顶悬浮控制器。
     *
     * 真实宿主会在所有窗口之上开一个小窗、把**本插件自己的产物**加载进去，
     * 并让那一侧 `getWindowType()` 返回 'float'。mock 复刻这套约定：
     *   · 主窗口这一侧：open/close 记账，并暴露 floatCalls 供断言；
     *   · 悬浮窗那一侧：由自检用 `windowType: 'float'` 另建一个 api 实例挂载，
     *     两侧通过同一个 floatBus 收发（方向必须分清，见 createBus 的说明）。
     */
    floatWindow: {
      open: async (openOptions = {}) => {
        floatCalls.push({ type: 'open', options: openOptions })
        if (options.floatBus) options.floatBus.toFloat.emit({ type: 'opened' })
        return true
      },
      close: async () => {
        floatCalls.push({ type: 'close' })
        return true
      },
      beginDrag: () => { floatCalls.push({ type: 'drag-start' }) },
      updateDrag: () => { floatCalls.push({ type: 'drag-move' }) },
      endDrag: () => { floatCalls.push({ type: 'drag-end' }) },
      resize: async () => true
    },
    /**
     * 发一条消息给**另一个**窗口。
     *
     * 方向由「我是谁」决定，不能由方法名决定 —— 真实宿主里两个窗口调的是同一个
     * `postFloatMessage`，主进程按发送者身份决定转给谁。mock 必须一致，否则
     * 主窗口发的状态会回到主窗口自己手里，悬浮窗永远收不到。
     */
    postFloatMessage: async (payload) => {
      if (!options.floatBus) return true
      const target = (options.windowType || 'main') === 'float' ? options.floatBus.toMain : options.floatBus.toFloat
      target.emit(payload)
      return true
    },
    /** 接收另一个窗口发来的消息。方向同样按「我是谁」定。 */
    onFloatMessage: (callback) => {
      if (!options.floatBus) return () => {}
      const source = (options.windowType || 'main') === 'float' ? options.floatBus.toFloat : options.floatBus.toMain
      return source.on(callback)
    },
    /** 当前窗口类型；悬浮窗那一侧的实例传 windowType: 'float'。 */
    getWindowType: () => options.windowType || 'main',
    /*
     * 插件身份。
     *
     * 独立窗口的「恢复」要靠 plugin-window:enter({ pluginCode }) 定位窗口，
     * 所以 detached 场景下插件必须能问出自己的编码 —— 缺了它，
     * restoreSelfWindow 只能放弃恢复，自检就测不出「录完能回到屏幕上」。
     */
    getPluginInfo: () => ({
      code: options.pluginCode || 'screen_recorder',
      name: '屏幕录制',
      version: '1.8.0',
      type: 'local'
    }),
    // ---- 系统能力 ----
    toast: (message) => {
      toasts.push(String(message))
    },
    showSaveDialog: async () => `C:\\Users\\示例\\Videos\\${options.saveName || '录屏-模拟.webm'}`,
    showOpenDialog: async () => options.openDialogResult || [],
    isDarkColors: () => Boolean(options.dark),
    getPlatform: () => options.platform || 'win32',
    /*
     * 标准目录：模拟宿主用 app.getPath('videos') 给出的绝对路径。
     * 传 standardPaths: null 可模拟「宿主没开放这条能力」，用于验降级链。
     */
    getStandardPaths: async () => {
      if (options.standardPaths === null) return null
      return options.standardPaths || {
        videos: 'C:\\Users\\示例\\Videos',
        downloads: 'C:\\Users\\示例\\Downloads',
        desktop: 'C:\\Users\\示例\\Desktop',
        home: 'C:\\Users\\示例'
      }
    },
    getAppName: async () => 'ToolZen（自检假宿主）',
    getAppVersion: async () => '1.0.0-mock',
    isDev: () => true,
    // ---- 文件写入 ----
    file: {
      /** 假写入：记录到内存，便于断言。 */
      write: async ({ path, name, data, mimeType }) => {
        /*
         * 模拟宿主渲染层的**权限门**：没声明 file:write 时直接回 not-granted。
         *
         * 这一层必须模拟。真实宿主在 pluginApi.ts 里就是这么拦的，而假宿主
         * 如果无条件放行，「manifest 忘了声明 file:write」这个缺陷就永远测不出来
         * —— 直到用户装上真客户端发现自动保存静默失败。
         */
        if (!hasPermission('file:write')) {
          return { ok: false, code: 'not-granted', message: '需要声明 file:write 权限' }
        }
        /*
         * 模拟宿主的授权护栏：只认「本次会话 grant 过」的路径。
         *
         * 这条护栏必须模拟 —— 真实宿主就是这样的（file:write-content 里查
         * isPluginPathGranted）。假宿主如果无条件放行，「自动保存忘了先授权」
         * 这个缺陷就永远测不出来。
         */
        if (options.enforceGrant !== false) {
          const target = String(path || '').toLowerCase()
          const allowed = [...grantedPaths].some((dir) => target.startsWith(String(dir).toLowerCase()))
          if (path && !allowed) {
            return { ok: false, code: 'not-granted', message: '该路径不在本次会话的授权范围内' }
          }
        }
        savedFiles.push({ path, name, bytes: data?.byteLength || 0, mimeType })
        return { ok: true, path: path || `C:\\Users\\示例\\Videos\\${name}` }
      },
      /** 假授权：记进会话授权集合，后续 write 才放行。 */
      grant: async (paths) => {
        // 权限门同上：file.grant 也需要 file:write。
        if (!hasPermission('file:write')) return { ok: false, granted: [], rejected: [] }
        /*
         * grantFails 模拟「授权失败」——真实场景里它会失败，例如宿主把
         * 该目录列为不可写、或策略禁止。必须能测出来，否则「自动保存失败」
         * 这条分支永远是死代码。
         */
        if (options.grantFails) return { ok: false, granted: [], rejected: [] }
        const granted = []
        for (const item of Array.isArray(paths) ? paths : []) {
          const value = String(item || '').trim()
          if (!value) continue
          grantedPaths.add(value)
          granted.push(value)
        }
        return { ok: true, granted, rejected: [] }
      },
      reveal: async () => true
    },
    // ---- 快捷键 ----
    registerShortcut: async (accelerator) => {
      grantedShortcuts.add(accelerator)
      return true
    },
    unregisterShortcut: async (accelerator) => {
      if (accelerator) grantedShortcuts.delete(accelerator)
      else grantedShortcuts.clear()
      return true
    },
    // ---- 窗口 ----
    /*
     * 注意：hideMainWindow / showMainWindow 已在上面「会话保持」那段定义过
     * （它们要记账，供自检断言收起与显示成对）。**不要在这里再定义一次** ——
     * 对象字面量里重复的键以后者为准，会把带记账的版本整个覆盖成空函数，
     * 自检就会误判成「插件没显示窗口」。
     */
    setExpendHeight: async (height) => height,
    isDetachedWindow: () => false,
    /*
     * getWindowType 已在上面「置顶控制器」那段定义过（它要读 options.windowType，
     * 悬浮窗那一侧的实例靠它区分自己）。**不要在这里再定义一次** ——
     * 对象字面量里重复的键以后者为准，会把那个版本覆盖成永远返回 'main'，
     * 于是悬浮窗那一侧以为自己是主窗口、渲染出整个主界面（刚踩过）。
     */
    setSubtitle: () => {},
    // ---- 剪贴板 ----
    copyText: async () => true,
    readClipboardText: async () => '',
    // ---- 主题 / 事件 ----
    onThemeChange: (callback) => {
      callback(options.dark ? 'dark' : 'light')
      return () => {}
    },
    onPluginEnter: () => () => {},
    onPluginOut: () => () => {},
    onPluginDetach: () => () => {},
    onWindowShow: () => () => {},
    onWindowHide: () => () => {},
    getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
    // ---- 显示器 ----
    /*
     * display.id 刻意用**不透明大整数**，而不是枚举下标。
     * 真实 Windows 上它是 DeviceID/DeviceKey 的哈希（如 -804311765），
     * 与「第几块屏」毫无关系。用下标冒充会让「按下标映射采集源 id」这类
     * 缺陷在自检里蒙混过关 —— 这里必须和真实宿主保持一致。
     */
    getPrimaryDisplay: async () => ({
      id: DISPLAY_IDS[0],
      bounds: { x: 0, y: 0, width: 1280, height: 800 },
      workArea: { x: 0, y: 0, width: 1280, height: 760 },
      workAreaSize: { width: 1280, height: 760 },
      scaleFactor: 1,
      rotation: 0
    }),
    getAllDisplays: async () => screens.map((item, index) => ({
      id: DISPLAY_IDS[index % DISPLAY_IDS.length],
      bounds: { x: index * 1280, y: 0, width: 1280, height: 800 },
      workAreaSize: { width: 1280, height: 760 },
      scaleFactor: 1
    })),
    getCursorScreenPoint: async () => ({ x: 640, y: 400 }),
    // ---- 配置 ----
    getPluginConfig: () => options.config || {},
    db: {
      get: (key) => (store.has(key) ? store.get(key) : null),
      put: (key, value) => {
        store.set(key, value)
        return true
      },
      remove: (key) => store.delete(key)
    },
    // 自检用：暴露内部记录
    __mock: {
      savedFiles,
      toasts,
      grantedShortcuts,
      grantedPaths,
      store,
      streamFor,
      createToneStream,
      requestedSources,
      regionSelectCalls,
      holdCalls,
      windowCalls,
      selfWindowCalls,
      floatCalls,
      exposeSources
    }
  }

  /*
   * 只有显式要求时才挂上 desktopCapturer（模拟「宿主开放了枚举」的老/理想宿主）。
   * exposeSources:false 则复刻旧版 ToolZen：插件必须走「显示器清单 + 自造 sourceId」。
   */
  if (exposeSources) {
    api.desktopCapturer = {
      /** 官方签名：{ types, thumbnailSize, fetchWindowIcons } → source 数组 */
      getSources: async ({ types = ['screen', 'window'] } = {}) => {
        const list = []
        if (types.includes('screen')) {
          // display_id 用枚举下标，和 getAllDisplays 的 id 对应，主屏判断才分得清
          screens.forEach((item, index) => list.push({ ...item, display_id: String(index), appIcon: null }))
        }
        if (types.includes('window')) {
          for (const item of windows) list.push({ ...item, display_id: '', appIcon: null })
        }
        return list
      }
    }
  }

  /*
   * 新版宿主的 `screen:capture` 能力组。
   * 只在 exposeScreenCapture:true 时挂上 —— 未开放时这些属性保持 null，
   * 插件应当走降级路径（自造 sourceId / 窗口内选区），自检据此验证两条路径。
   */
  if (options.exposeScreenCapture) {
    api.desktopCapturer = {
      getSources: async ({ types = ['screen', 'window'] } = {}) => {
        const list = []
        if (types.includes('screen')) {
          screens.forEach((item, index) => list.push({
            id: item.id,
            name: item.name,
            kind: 'screen',
            display_id: DISPLAY_IDS[index % DISPLAY_IDS.length] !== undefined ? String(index) : String(index),
            thumbnail: '',
            appIcon: ''
          }))
        }
        if (types.includes('window')) {
          windows.forEach((item) => list.push({
            id: item.id, name: item.name, kind: 'window', display_id: '', thumbnail: '', appIcon: ''
          }))
        }
        return list
      }
    }
    api.capture = {
      /** 按源取流；记录 sourceId 供自检断言「真的按选中源取」。 */
      getStream: async ({ sourceId, kind, audio } = {}) => {
        return streamFor(sourceId || (kind === 'screen' ? screens[0].id : windows[0].id), kind, Boolean(audio && audio.speaker))
      }
    }
    api.systemPreferences = {
      /** 假的系统权限状态；可用 options.mediaAccessStatus 覆盖。 */
      getMediaAccessStatus: async () => options.mediaAccessStatus || 'granted'
    }
    api.overlay = {
      /**
       * 假的桌面级框选：返回预设矩形（DIP 屏幕坐标）。
       * options.regionRect 给定时用它；给 null 表示用户取消。
       */
      selectRegion: async () => {
        regionSelectCalls.push(Date.now())
        return options.regionRect === undefined
          ? { x: 100, y: 80, width: 640, height: 400 }
          : options.regionRect
      }
    }
    api.holdSessionReset = async (held) => {
      holdCalls.push(Boolean(held))
      return true
    }
  }

  /*
   * 独立插件窗口（宿主 `plugin-window:open` 开出来的那个）的收起 / 恢复。
   *
   * 为什么 mock 必须有这一对：宿主可以把插件页放进**独立窗口**，那时
   * `getWindowType()` 是 'detach'，而 hideMainWindowKeepAlive 只收主窗体 ——
   * 插件必须改走 minimizePluginWindow / enterPluginWindow 才收得起来、回得来。
   * 不提供这两个接口就复刻不出那个场景，用户反馈的「开始录制后界面没被隐藏」
   * 在自检里就永远是绿的。
   *
   * 只挂到 `window.toolzen` 上（真实宿主里它们由 preload 暴露），
   * 并单独记到 selfWindowCalls，避免污染主窗体那套 windowCalls 断言。
   */
  if (typeof window !== 'undefined') {
    window.toolzen = window.toolzen || {}
    if (typeof window.toolzen.minimizePluginWindow !== 'function') {
      window.toolzen.minimizePluginWindow = () => { selfWindowCalls.push('minimize-self') }
    }
    if (typeof window.toolzen.enterPluginWindow !== 'function') {
      window.toolzen.enterPluginWindow = async (payload) => {
        selfWindowCalls.push({ type: 'restore-self', pluginCode: String(payload?.pluginCode || '') })
        return true
      }
    }
  }

  /*
   * 置顶控制器：宿主没开放时插件必须退回「窗口内控制条」。
   * `exposeFloatWindow: false` 用来复刻那种宿主（默认开放，方便大多数场景断言真形态）。
   */
  if (options.exposeFloatWindow === false) {
    delete api.floatWindow
    delete api.postFloatMessage
    delete api.onFloatMessage
  }

  /*
   * holdSessionReset 单独补上：按文档（window.html）它**不需要任何权限**，
   * 所以即便没开 screen:capture 也应该可用 —— 否则 mock 会误导插件以为
   * 「没权限就不能保持会话」，而真实宿主是放行的。
   */
  if (!api.holdSessionReset) {
    api.holdSessionReset = async (held) => {
      holdCalls.push(Boolean(held))
      return true
    }
  }

  return api
}

/**
 * 旧客户端：完全没有录屏能力，只有最基础的文本类接口。
 * 用来验证「宿主没开放能力时」界面是否如实降级、不报错。
 */
export function createLegacyHostApi() {
  return {
    pluginCode: 'screen_recorder',
    toast: () => {},
    isDarkColors: () => false,
    getPlatform: () => 'win32',
    showOpenDialog: async () => [],
    showSaveDialog: async () => '',
    copyText: async () => false,
    readClipboardText: async () => '',
    onThemeChange: () => () => {},
    onPluginEnter: () => () => {},
    onPluginOut: () => () => {},
    getPrimaryDisplay: async () => null,
    getAllDisplays: async () => [],
    getPluginConfig: () => ({})
  }
}

/**
 * 部分宿主：开放标准 getDisplayMedia 通道，但没有窗口枚举能力。
 * 用来验证「能录整屏、但选不了窗口」时的降级表现。
 */
export function createPartialHostApi() {
  const api = createLegacyHostApi()
  // 只提供标准采集通道，不给 desktopCapturer。
  api.getDisplayMediaStream = async () => createCanvasStream(1280, 800, 30)
  return api
}

export { createCanvasStream, createToneStream, createBus, FAKE_WINDOWS, FAKE_SCREENS }
