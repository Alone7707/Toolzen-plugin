/*
 * 宿主能力封装。
 *
 * 录屏插件比普通插件更依赖宿主：当前 ToolZen 插件 API（api prop）里**没有**任何
 * 屏幕采集、窗口枚举或文件写入能力，所以这里按「先探测、再降级」的方式接入，
 * 每一路都同时尝试官方候选接口与浏览器标准接口，宿主开放任一形态即可直接生效，
 * 一个都没有时界面仍可正常渲染并如实告知缺什么。
 */

import { buildScreenCatalog, buildScreenIdMap } from './screens.js'

/** 宿主未提供某能力时的统一返回码。 */
const NOT_SUPPORTED = 'NOT_SUPPORTED'

/** 读取宿主内部 bridge（仅在官方 api 缺失时作为最后兜底）。 */
function hostBridge() {
  return typeof window === 'undefined' ? null : window.toolzen || null
}

/**
 * 当前是否运行在 Electron 渲染层。
 *
 * 这个判断决定「旧式桌面采集」能不能用：`chromeMediaSource: 'desktop'` 是 Chromium 的
 * 非标准约束，**只有 Electron 会真正处理它**。在普通浏览器里这个约束会被当成未知项忽略，
 * `getUserMedia` 会退化成「打开摄像头」——那会静默录到摄像头画面而不是屏幕，是很危险的降级。
 * 所以旧式通道只在 Electron 里启用。
 */
function detectElectron() {
  if (typeof navigator === 'undefined') return false
  return /Electron\/\d+/i.test(navigator.userAgent || '')
}

/** 从若干候选对象里找出第一个可调用的方法，返回 [owner, fn]。 */
function pickMethod(candidates) {
  for (const [owner, fn] of candidates) {
    if (owner && typeof fn === 'function') return [owner, fn]
  }
  return [null, null]
}

/**
 * 创建插件运行环境封装。
 * `api` 在浏览器预览或宿主加载失败时为 null，所有方法都做空值兜底。
 */
export function createBridge(api) {
  const bridge = hostBridge()
  const isBrowserPreview = !api

  // ---- 屏幕采集能力探测 ----------------------------------------------------
  // 依次尝试：api.desktopCapturer.getSources、api.screen.getSources、
  // api.getSources、api.getDesktopSources、window.toolzen.getSources。
  const [sourcesOwner, getSourcesFn] = pickMethod([
    [api && api.desktopCapturer, api && api.desktopCapturer && api.desktopCapturer.getSources],
    [api && api.screen, api && api.screen && api.screen.getSources],
    [api, api && api.getSources],
    [api, api && api.getDesktopSources],
    [bridge, bridge && bridge.getSources],
    [bridge, bridge && bridge.desktopCapturer && bridge.desktopCapturer.getSources]
  ])

  // 直接由宿主返回 MediaStream 的形态（最理想，插件不必自己拼 getUserMedia）。
  const [streamOwner, getStreamFn] = pickMethod([
    [api, api && api.getDisplayMediaStream],
    [api && api.screen, api && api.screen && api.screen.getStream],
    [api && api.capture, api && api.capture && api.capture.getStream],
    [bridge, bridge && bridge.getDisplayMediaStream]
  ])

  const hasSourcesApi = Boolean(getSourcesFn)
  const hasStreamApi = Boolean(getStreamFn)
  /*
   * 宿主是否给出显示器清单（getPrimaryDisplay / getAllDisplays）。
   *
   * 这是「选屏幕」的第二条命脉：宿主没有开放屏幕源枚举时，也能靠这套接口
   * 合成 `screen:<下标>:0` 来锁定单块屏幕（见 lib/screens.js 的推导）。
   */
  const [displayOwner, getDisplaysFn] = pickMethod([
    [api && api.screen, api && api.screen && api.screen.getAllDisplays],
    [api, api && api.getAllDisplays],
    [bridge, bridge && bridge.getAllDisplays]
  ])
  const hasDisplayListApi = Boolean(getDisplaysFn)
  /*
   * 桌面级区域选区（真实桌面上的透明覆盖层）。
   *
   * 这是「在真实屏幕上框选」与「只能在插件窗口里拖」的分水岭：
   * 宿主有 `api.overlay.selectRegion` 就走覆盖层，没有才退回窗口内选区。
   */
  const [regionOwner, selectRegionFn] = pickMethod([
    [api && api.overlay, api && api.overlay && api.overlay.selectRegion],
    [api && api.capture, api && api.capture && api.capture.pickRegion],
    [api, api && api.selectRegion]
  ])
  const hasRegionOverlay = Boolean(selectRegionFn)
  /*
   * 录制中的**置顶悬浮控制器**。
   *
   * 「浮在桌面最上层、停止录制才消失」这件事**只有主进程做得到**：需要一个
   * transparent + frame:false + alwaysOnTop + skipTaskbar 的小窗，而且必须开
   * 内容保护（Windows 的 WDA_EXCLUDEFROMCAPTURE），否则控制器自己会被录进画面 ——
   * 这是本能力最容易漏掉的一点，漏了用户会发现录像里有个控制条在飘。
   *
   * 宿主开放 `api.floatWindow` 时插件把控制条放进那个窗里；没开放时退回
   * 「插件窗口内的控制条 + 收缩窗口」，功能完整、只是盖不住别的应用。
   */
  const floatOwner = (api && api.floatWindow) || (api && api.overlay && api.overlay.floatWindow) || null
  const hasFloatControl = Boolean(floatOwner && typeof floatOwner.open === 'function')
  /** 读取当前窗口类型（'main' | 'detach' | 'float'）。 */
  const [windowTypeOwner, getWindowTypeFn] = pickMethod([[api, api && api.getWindowType]])
  /** 悬浮窗里接收/发送消息（宿主做两侧转发）。 */
  const [floatPostOwner, floatPostFn] = pickMethod([
    [floatOwner, floatOwner && floatOwner.post],
    [api, api && api.postFloatMessage]
  ])
  const [floatEventOwner, onFloatMessageFn] = pickMethod([
    [api, api && api.onFloatMessage]
  ])
  /** 查询系统级媒体权限状态（macOS TCC / Windows 隐私总开关）。 */
  const [mediaStatusOwner, mediaStatusFn] = pickMethod([
    [api && api.systemPreferences, api && api.systemPreferences && api.systemPreferences.getMediaAccessStatus],
    [api, api && api.getMediaAccessStatus]
  ])
  const hasMediaAccessStatus = Boolean(mediaStatusFn)
  /**
   * 录制期间阻止宿主会话重置。
   * 主窗口收起 30s 后插件页默认会被卸载，录制随之中断 —— 靠它兜住。
   */
  const holdSessionResetFn = api && typeof api.holdSessionReset === 'function' ? api.holdSessionReset : null
  // 浏览器标准通道：只要渲染层有 getDisplayMedia 就具备理论可能。
  const hasBrowserDisplayMedia = typeof navigator !== 'undefined'
    && Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia)
  const hasUserMedia = typeof navigator !== 'undefined'
    && Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  const hasMediaRecorder = typeof window !== 'undefined' && typeof window.MediaRecorder === 'function'
  /*
   * Electron 旧式桌面采集：`chromeMediaSource: 'desktop'` 约束至今仍在渲染层可用，
   * 不依赖宿主的 setDisplayMediaRequestHandler。这是「宿主什么都不开放」时唯一能录到画面的通道。
   *
   * 但它在普通浏览器里会被忽略并退化成摄像头，所以只在 Electron 中启用（见 detectElectron）。
   */
  const isElectron = detectElectron()
  const hasLegacyDesktop = hasUserMedia && isElectron
  // 系统音频（扬声器）需要宿主以 loopback 方式给出，或走旧式桌面音频约束。
  const hasLoopbackAudio = hasStreamApi || hasSourcesApi || hasLegacyDesktop
  // 文件落盘：宿主写入接口 / 保存对话框 / 浏览器下载。
  const [fileWriteOwner, fileWriteFn] = pickMethod([
    [api && api.file, api && api.file && api.file.write],
    [api, api && api.saveFile],
    [bridge, bridge && bridge.writeFile]
  ])
  const hasSaveDialog = Boolean(api && typeof api.showSaveDialog === 'function')
  const hasFileWriteApi = Boolean(fileWriteFn)
  /*
   * 「标准目录」探测：宿主是否告诉插件系统视频目录在哪。
   *
   * 这是「自动保存到系统视频目录」能不能**零配置**成立的前提。渲染层拿不到
   * Electron 的 app.getPath，插件也算不出用户主目录，所以只能靠宿主给。
   * 宿主没开放时不是致命错误：用户在设置里选一次目录并记住，一样能自动保存
   * （见 saveTarget.js 的降级链）。
   */
  const [standardPathsOwner, getStandardPathsFn] = pickMethod([
    [api && api.paths, api && api.paths && api.paths.getStandardPaths],
    [api && api.system, api && api.system && api.system.getPaths],
    [api, api && api.getStandardPaths],
    [bridge, bridge && bridge.getStandardPaths]
  ])
  const hasStandardPaths = Boolean(getStandardPathsFn)
  /*
   * 文件授权：把某个绝对路径登记进本次会话的可写范围。
   *
   * **这条是自动保存能成立的关键**：宿主 file.write 只认「本次会话授权过的路径」，
   * 而 file.grant 本身**不要求用户交互**（只校验是不是绝对路径）。所以插件可以
   * 每次录制结束时把记住的目标目录重新授权一次，然后直接写 —— 不必每次都弹对话框。
   */
  const [grantOwner, grantFn] = pickMethod([
    [api && api.file, api && api.file && api.file.grant],
    [api, api && api.grantFilePaths],
    [bridge, bridge && bridge.fileGrant]
  ])
  const hasFileGrant = Boolean(grantFn)
  /*
   * 注意解构的是**两个**槽位。
   *
   * `pickMethod` 返回的是 `[owner, fn]`，而这里的调用形态是 `fn.call(owner, ...)`：
   * 只解构第一个会拿到 **owner 对象本身**，`call` 时抛 TypeError 又被 catch 吞掉，
   * 结果是「能力探测显示可用、实际永远注册不上」——而且没有任何报错。
   * 全局 F10 就曾因此静默失效（录制中窗口一收起，用户就无法结束录制）。
   */
  const [shortcutRegisterOwner, shortcutRegisterFn] = pickMethod([[api, api && api.registerShortcut]])
  const [shortcutUnregisterOwner, shortcutUnregisterFn] = pickMethod([[api, api && api.unregisterShortcut]])

  /** 显示宿主 Toast；没有 api.toast 时退化为控制台输出。 */
  function toast(message, duration = 2600) {
    if (api && typeof api.toast === 'function') {
      api.toast(String(message), duration)
      return
    }
    if (typeof console !== 'undefined') console.info(`[屏幕录制] ${message}`)
  }

  /**
   * 枚举可录制的屏幕与窗口。
   * 返回 { ok, code, sources }，source 形如
   * { id, name, kind: 'screen' | 'window', displayId, thumbnail, appIcon, raw }。
   */
  async function listSources(options = {}) {
    const types = options.types || ['screen', 'window']
    const thumbnailSize = options.thumbnailSize || { width: 320, height: 200 }
    if (!hasSourcesApi) {
      return { ok: false, code: NOT_SUPPORTED, sources: [] }
    }
    try {
      const result = await getSourcesFn.call(sourcesOwner, { types, thumbnailSize, fetchWindowIcons: true })
      // 兼容数组直返与 { ok, sources } 信封两种形态。
      const rawList = Array.isArray(result) ? result : Array.isArray(result?.sources) ? result.sources : []
      if (result && result.ok === false) {
        return { ok: false, code: result.code || 'INTERNAL', sources: [], message: result.message }
      }
      const sources = rawList.map((item) => ({
        id: String(item.id || item.sourceId || ''),
        name: String(item.name || item.title || '未命名'),
        kind: item.kind === 'screen' || String(item.id || '').startsWith('screen') ? 'screen' : 'window',
        displayId: item.display_id || item.displayId || '',
        thumbnail: item.thumbnail || item.thumbnailDataUrl || '',
        appIcon: item.appIcon || item.appIconDataUrl || '',
        raw: item
      })).filter((item) => item.id)
      return { ok: true, sources }
    } catch (error) {
      return { ok: false, code: 'INTERNAL', sources: [], message: error?.message }
    }
  }

  /**
   * Electron 旧式桌面采集通道。
   *
   * `desktopCapturer` 从 Electron 17 起只允许主进程调用，但 `getUserMedia` 的
   * `chromeMediaSource: 'desktop'` 约束至今仍在渲染层可用：
   * 不传 sourceId 时抓取整个主屏；传 sourceId 时抓取宿主枚举出来的那个窗口/屏幕。
   * 这条路径**不经过** `setDisplayMediaRequestHandler`，所以宿主不必额外配置，
   * 是当前唯一「不依赖新宿主 API」就能录到画面的通道。
   *
   * 代价：不传 sourceId 时只能整屏，无法枚举窗口，也无法选其它显示器。
   */
  async function acquireLegacyDesktop(options = {}) {
    // 非 Electron 环境一律不碰这条通道：约束会被忽略并退化成摄像头。
    if (!hasLegacyDesktop) return { ok: false, code: NOT_SUPPORTED, stream: null }
    const { sourceId, wantSpeaker = false, fps = 30, width, height } = options
    try {
      const mandatory = { chromeMediaSource: 'desktop' }
      // 只有在宿主给出合法 sourceId 时才带上；带上无效值会直接 InvalidStateError。
      if (sourceId) mandatory.chromeMediaSourceId = sourceId
      if (fps) mandatory.maxFrameRate = fps
      if (width) mandatory.minWidth = width
      if (height) mandatory.minHeight = height
      const constraints = { video: { mandatory } }
      // 系统回环音频同样走旧式约束；宿主不支持时这一路会整体失败，由上层降级。
      if (wantSpeaker) constraints.audio = { mandatory: { chromeMediaSource: 'desktop' } }
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      return { ok: true, stream, via: 'legacy-desktop' }
    } catch (error) {
      return { ok: false, code: error?.name || 'INTERNAL', message: error?.message, stream: null }
    }
  }

  /**
   * 取得录制流。按「能录到」的优先级依次尝试：
   *   ① 宿主直接返回 MediaStream；
   *   ② 宿主已枚举出 sourceId → 旧式桌面约束精确抓取该窗口/屏幕；
   *   ③ 旧式桌面约束抓整屏（全屏模式可用，不需要任何宿主能力）；
   *   ④ 标准 getDisplayMedia（需要宿主装好 setDisplayMediaRequestHandler）。
   * 每一路失败都记录原因，全部失败时把最有用的一条错误抛给界面。
   *
   * options: { sourceId, kind, audio: { speaker, microphone }, width, height, fps, allowFullScreenFallback }
   */
  async function acquireStream(options = {}) {
    const {
      sourceId,
      kind = 'screen',
      audio = {},
      fps = 30,
      width,
      height,
      allowFullScreenFallback = true
    } = options
    const wantSpeaker = Boolean(audio.speaker)
    const failures = []

    // ① 宿主直接返回 MediaStream。
    if (hasStreamApi) {
      try {
        const stream = await getStreamFn.call(streamOwner, {
          sourceId,
          kind,
          audio: { speaker: wantSpeaker, microphone: Boolean(audio.microphone) },
          fps,
          width,
          height
        })
        const resolved = stream && stream.stream ? stream.stream : stream
        if (resolved && typeof resolved.getTracks === 'function') {
          return { ok: true, stream: resolved, via: 'host-stream', failures }
        }
        failures.push({ via: 'host-stream', code: 'EMPTY' })
      } catch (error) {
        failures.push({ via: 'host-stream', code: error?.name, message: error?.message })
      }
    }

    // ② 宿主枚举出的具体源 → 旧式桌面约束。
    if (sourceId && hasLegacyDesktop) {
      const result = await acquireLegacyDesktop({ sourceId, wantSpeaker, fps, width, height })
      if (result.ok) return { ...result, failures }
      failures.push({ via: 'legacy-desktop:source', code: result.code, message: result.message })
    }

    // ③ 整屏兜底：全屏模式没有 sourceId 也能录到整个主屏。
    if (!sourceId && allowFullScreenFallback && hasLegacyDesktop) {
      const result = await acquireLegacyDesktop({ wantSpeaker, fps, width, height })
      if (result.ok) return { ...result, failures }
      failures.push({ via: 'legacy-desktop:fullscreen', code: result.code, message: result.message })
    }

    // ④ 标准 getDisplayMedia。
    if (hasBrowserDisplayMedia) {
      try {
        const video = { frameRate: fps }
        if (width && height) {
          video.width = { ideal: width }
          video.height = { ideal: height }
        }
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video,
          audio: wantSpeaker,
          // 非标准但被 Electron 识别，用于请求系统回环音频。
          ...(wantSpeaker ? { systemAudio: 'include' } : {})
        })
        return { ok: true, stream, via: 'getDisplayMedia', failures }
      } catch (error) {
        failures.push({ via: 'getDisplayMedia', code: error?.name, message: error?.message })
      }
    }

    // 全部失败：优先报「有画面但没声音」这类可解释的原因。
    const primary = failures.find((item) => item.via.startsWith('legacy-desktop')) || failures[0]
    return {
      ok: false,
      code: primary?.code || NOT_SUPPORTED,
      message: primary?.message,
      stream: null,
      failures
    }
  }

  /** 取得麦克风音轨。 */
  async function acquireMicrophone() {
    if (!hasUserMedia) return { ok: false, code: NOT_SUPPORTED, stream: null }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      return { ok: true, stream }
    } catch (error) {
      return { ok: false, code: error?.name || 'INTERNAL', message: error?.message, stream: null }
    }
  }

  /** 枚举音频输入设备，用于设置页展示。 */
  async function listAudioInputs() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return []
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      return devices.filter((device) => device.kind === 'audioinput')
    } catch {
      return []
    }
  }

  /** 弹保存对话框，返回目标绝对路径（未声明 file:dialog 时为空串）。 */
  async function pickSavePath(defaultName) {
    if (!hasSaveDialog) return ''
    try {
      const result = await api.showSaveDialog({
        title: '保存录屏文件',
        defaultPath: defaultName,
        buttonLabel: '保存',
        filters: [
          { name: 'MP4 视频', extensions: ['mp4'] },
          { name: 'WebM 视频', extensions: ['webm'] }
        ]
      })
      return typeof result === 'string' ? result : ''
    } catch {
      return ''
    }
  }

  /**
   * 让用户挑一个**目录**（自动保存的落地位置）。
   *
   * 用 showOpenDialog 而不是 showSaveDialog：这里要的是目录，不是文件名。
   * 宿主选中的路径会被自动登记进会话授权（实测 plugin:show-open-dialog 里
   * 调了 grantPluginFilePaths），所以选完就能直接往里写。
   *
   * @returns {string} 目录绝对路径；取消或宿主不支持时为空串
   */
  async function pickSaveDir(defaultPath) {
    if (!api || typeof api.showOpenDialog !== 'function') return ''
    try {
      const result = await api.showOpenDialog({
        title: '选择录屏保存目录',
        defaultPath: String(defaultPath || ''),
        buttonLabel: '选择此目录',
        properties: ['openDirectory', 'createDirectory']
      })
      // 宿主回的是数组；取第一个。
      const list = Array.isArray(result) ? result : []
      return String(list[0] || '')
    } catch {
      return ''
    }
  }

  /**
   * 读取宿主的「标准目录」（视频 / 下载 / 桌面…）。
   *
   * 宿主没开放时回 null，由调用方走降级链（用户配置的目录 → 保存对话框）。
   * 返回值形状不强求：宿主给 { videos } 或 { video } 都能认。
   */
  async function getStandardPaths() {
    if (!getStandardPathsFn) return null
    try {
      const result = await getStandardPathsFn.call(standardPathsOwner)
      if (!result || typeof result !== 'object') return null
      const pick = (...keys) => {
        for (const key of keys) {
          const value = result[key]
          if (typeof value === 'string' && value.trim()) return value.trim()
        }
        return ''
      }
      return {
        videos: pick('videos', 'video', 'movies'),
        downloads: pick('downloads', 'download'),
        desktop: pick('desktop'),
        documents: pick('documents'),
        pictures: pick('pictures'),
        home: pick('home')
      }
    } catch {
      return null
    }
  }

  /**
   * 把一批绝对路径登记进本次会话的可写授权范围。
   *
   * 为什么每次都要调：宿主的授权是**会话级**的（进程内 Set，不落盘），
   * 客户端重启后就没了。所以自动保存前必须重新授权一次，否则写入会被
   * 判 not-granted —— 而那个失败是静默的（用户只看到「保存失败」）。
   *
   * @returns {boolean} 是否至少授权成功一个路径
   */
  async function grantPath(paths) {
    const list = (Array.isArray(paths) ? paths : [paths]).map((item) => String(item || '').trim()).filter(Boolean)
    if (!list.length) return false
    if (!grantFn) return false
    try {
      const result = await grantFn.call(grantOwner, list)
      if (!result || typeof result !== 'object') return false
      // 宿主回 { ok, granted, rejected }。
      return Array.isArray(result.granted) ? result.granted.length > 0 : result.ok === true
    } catch {
      return false
    }
  }

  /**
   * 把录好的数据写入磁盘。
   * ① 宿主 file.write（最优，返回真实路径）；
   * ② 宿主给路径 + 浏览器下载（锚点另存）；
   * ③ 纯浏览器下载兜底。
   *
   * `options.grantDir` 用于**自动保存**：目标目录是插件自己拼的（不是用户刚在
   * 对话框里选的），而宿主的写入护栏只认「本次会话授权过的路径」。宿主重启后
   * 授权会清空，所以这里先补一次授权再写 —— 少了这一步，自动保存会静默失败成
   * 「保存失败」，而用户根本不知道是授权问题。
   */
  async function saveRecording(blob, options = {}) {
    const fileName = options.fileName || 'screen-recording.mp4'
    if (hasFileWriteApi) {
      try {
        const buffer = await blob.arrayBuffer()
        const targetPath = options.targetPath || ''
        // 自动保存：先确保目标目录在本次会话的授权范围内。
        if (targetPath && options.grantDir) {
          const granted = await grantPath([targetPath, options.grantDir])
          if (!granted && typeof console !== 'undefined') {
            console.warn('[屏幕录制] 目标目录授权失败，写入可能被宿主拒绝', options.grantDir)
          }
        }
        const result = await fileWriteFn.call(fileWriteOwner, {
          path: targetPath,
          name: fileName,
          data: buffer,
          mimeType: blob.type
        })
        const ok = Array.isArray(result) ? result.length > 0 : result ? result.ok !== false : false
        if (ok) {
          const path = Array.isArray(result)
            ? result[0]
            : result?.path || result?.filePath || targetPath
          return { ok: true, via: 'host-file-write', path: path || '' }
        }
        /*
         * 宿主明确拒绝了：把原因带出去。
         *
         * 这里过去直接落到浏览器下载兜底，用户看到的是「弹了个下载框」而不是
         * 「写入被拒」——自动保存场景下那是误导（他期望的是静默落盘）。
         * 所以带上 code，由调用方决定要不要退回对话框。
         */
        const code = result && typeof result === 'object' ? result.code || '' : ''
        const message = result && typeof result === 'object' ? result.message || '' : ''
        if (options.requireHostWrite) {
          return { ok: false, via: 'host-file-write', code: code || 'failed', message }
        }
      } catch (error) {
        if (typeof console !== 'undefined') console.warn('[屏幕录制] 宿主写入失败，改用浏览器下载', error)
        if (options.requireHostWrite) {
          return { ok: false, via: 'host-file-write', code: 'INTERNAL', message: error?.message }
        }
      }
    } else if (options.requireHostWrite) {
      // 自动保存要求真落盘，宿主没有写入能力时如实失败，不要偷偷改成下载。
      return { ok: false, via: 'none', code: NOT_SUPPORTED, message: '宿主未开放文件写入能力' }
    }
    // 浏览器下载：Electron 里会走宿主下载流程。
    try {
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = fileName
      anchor.style.display = 'none'
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      // 交给下载线程读完再释放。
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      return { ok: true, via: 'browser-download', path: '' }
    } catch (error) {
      return { ok: false, via: 'none', message: error?.message }
    }
  }

  /** 注册全局快捷键（F10 结束录制）。 */
  async function registerShortcut(accelerator, callback) {
    if (!shortcutRegisterFn) return false
    try {
      return Boolean(await shortcutRegisterFn.call(shortcutRegisterOwner, accelerator, callback))
    } catch {
      return false
    }
  }

  /** 注销全局快捷键。 */
  async function unregisterShortcut(accelerator) {
    if (!shortcutUnregisterFn) return false
    try {
      return Boolean(accelerator
        ? await shortcutUnregisterFn.call(shortcutUnregisterOwner, accelerator)
        : await shortcutUnregisterFn.call(shortcutUnregisterOwner))
    } catch {
      return false
    }
  }

  /** 收起主窗口，让录制不把自己录进去。 */
  function hideMainWindow() {
    if (api && typeof api.hideMainWindow === 'function') {
      api.hideMainWindow()
      return true
    }
    return false
  }

  /** 分离为独立窗口（区域选区的悬浮层需要）。 */
  async function detachWindow(options = {}) {
    if (!api || typeof api.detachWindow !== 'function') return false
    try {
      return Boolean(await api.detachWindow(options))
    } catch {
      return false
    }
  }

  /** 调整主窗口高度。 */
  async function setExpendHeight(height, options = {}) {
    if (!api || typeof api.setExpendHeight !== 'function') return 0
    try {
      return Number(await api.setExpendHeight(height, options)) || 0
    } catch {
      return 0
    }
  }

  /** 读取宿主主题。 */
  function isDarkColors() {
    return Boolean(api && typeof api.isDarkColors === 'function' && api.isDarkColors())
  }

  /**
   * 当前平台标识（'win32' / 'darwin' / 'linux'）。
   *
   * 用于选对「系统视频目录」的名字：Windows 叫 Videos、macOS 叫 Movies、
   * Linux 走 XDG。宿主没给时退回 navigator.platform，再不行给空串
   * （saveTarget.js 会落到 default 分支，不会崩）。
   */
  function getPlatform() {
    const [owner, fn] = pickMethod([
      [api, api && api.getPlatform],
      [bridge, bridge && bridge.getPlatform]
    ])
    if (fn) {
      try {
        const value = fn.call(owner)
        if (value) return String(value)
      } catch {
        // 忽略，继续用下面的兜底。
      }
    }
    if (typeof navigator !== 'undefined') return String(navigator.platform || '')
    return ''
  }

  /** 读取当前主显示器信息（用于区域选区的坐标换算）。 */
  async function getPrimaryDisplay() {
    const [owner, fn] = pickMethod([
      [api && api.screen, api && api.screen && api.screen.getPrimaryDisplay],
      [api, api && api.getPrimaryDisplay],
      [bridge, bridge && bridge.getPrimaryDisplay]
    ])
    if (!fn) return null
    try {
      const display = await fn.call(owner)
      return display || null
    } catch {
      return null
    }
  }

  /** 读取全部显示器。 */
  async function getAllDisplays() {
    const [owner, fn] = pickMethod([
      [api && api.screen, api && api.screen && api.screen.getAllDisplays],
      [api, api && api.getAllDisplays],
      [bridge, bridge && bridge.getAllDisplays]
    ])
    if (!fn) return []
    try {
      const displays = await fn.call(owner)
      return Array.isArray(displays) ? displays : []
    } catch {
      return []
    }
  }

  /**
   * 列出「可以录哪几块屏幕」，并给出每块屏幕对应的采集源 id。
   *
   * 两条来源，优先用宿主枚举的一手结果：
   *   ① 宿主开放了 desktopCapturer.getSources → 直接用它的 id（最权威）；
   *   ② 宿主只给了显示器清单（ToolZen 就是这种）→ 自己合成 `screen:<下标>:0`。
   *
   * ②是修复「全屏录制录到所有屏幕」的关键：宿主没开放枚举时，过去会因为没有
   * sourceId 而退回整屏兜底，现在可以精确指定某一块屏幕。
   *
   * 返回 { ok, items, displays, primaryId, idMap, via }。
   */
  async function listScreens() {
    const [displays, primary] = await Promise.all([getAllDisplays(), getPrimaryDisplay()])
    const primaryId = primary ? primary.id : null
    const idMap = buildScreenIdMap(displays)

    // ① 宿主能枚举屏幕源：以它为准。
    if (hasSourcesApi) {
      const result = await listSources({ types: ['screen'] })
      const enumerated = result.ok ? result.sources.filter((item) => item.kind === 'screen') : []
      if (enumerated.length) {
        return {
          ok: true,
          items: buildScreenCatalog({ displays, primaryId, enumerated, idMap, canCaptureById }),
          displays,
          primaryId,
          idMap,
          via: 'enumerated'
        }
      }
    }

    // ② 没有枚举能力：用显示器清单 + 自造 sourceId。
    const items = buildScreenCatalog({
      displays,
      primaryId,
      enumerated: [],
      idMap,
      // 合成 id 只有在「能按 id 精确采集」时才有意义。
      canCaptureById: canCaptureById()
    })
    return { ok: items.length > 0, items, displays, primaryId, idMap, via: items.length ? 'synthesized' : 'none' }
  }

  /** 是否具备「按 sourceId 精确采集某一块屏幕」的通道。 */
  function canCaptureById() {
    // 宿主直给流、或 Electron 旧式桌面约束，都能按 id 锁定具体屏幕。
    // getDisplayMedia 不在此列：它选不了源，只能靠宿主的 request handler。
    return hasStreamApi || hasLegacyDesktop
  }

  /**
   * 在**真实桌面**上开覆盖层让用户框选区域。
   *
   * 返回屏幕坐标（DIP）矩形，取消时为 null。
   * 宿主没开放 overlay 时返回 { ok:false, code:'NOT_SUPPORTED' }，
   * 由界面决定是否退回「插件窗口内选区」。
   */
  async function selectRegion() {
    if (!selectRegionFn) return { ok: false, code: NOT_SUPPORTED, rect: null }
    try {
      const rect = await selectRegionFn.call(regionOwner)
      if (!rect || typeof rect !== 'object') return { ok: false, code: 'CANCELED', rect: null }
      const x = Number(rect.x)
      const y = Number(rect.y)
      const width = Number(rect.width)
      const height = Number(rect.height)
      if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
        return { ok: false, code: 'CANCELED', rect: null }
      }
      return { ok: true, rect: { x, y, width, height } }
    } catch (error) {
      return { ok: false, code: error?.name || 'INTERNAL', message: error?.message, rect: null }
    }
  }

  /** 查询系统级媒体权限状态；宿主没开放时回 'unknown'。 */
  async function getMediaAccessStatus(type = 'screen') {
    if (!mediaStatusFn) return 'unknown'
    try {
      const status = String(await mediaStatusFn.call(mediaStatusOwner, type) || '')
      const allowed = ['not-determined', 'granted', 'denied', 'restricted', 'unknown']
      return allowed.includes(status) ? status : 'unknown'
    } catch {
      // Linux 上这个接口可能直接抛，统一按「未知」处理。
      return 'unknown'
    }
  }

  // ---- 置顶悬浮控制器 --------------------------------------------------------

  /** 当前这个插件页跑在哪种窗口里（'main' | 'detach' | 'float'）。 */
  function windowType() {
    if (!getWindowTypeFn) return 'main'
    try {
      return String(getWindowTypeFn.call(windowTypeOwner) || 'main')
    } catch {
      return 'main'
    }
  }

  /** 当前页是不是那个置顶悬浮控制器窗口。 */
  function isFloatWindow() {
    return windowType() === 'float'
  }

  /**
   * 打开置顶悬浮控制器窗口。
   *
   * 宿主会在所有普通窗口之上开一个小窗，加载**本插件自己的产物**并进入 float 模式
   * （`api.getWindowType() === 'float'`），由插件渲染控制条 —— 样式归插件，窗口能力归宿主。
   *
   * 返回 { ok, code }；宿主没开放该能力时 code 为 'NOT_SUPPORTED'，
   * 界面据此退回「插件窗口内控制条」。
   */
  async function openFloatControl(options = {}) {
    if (!hasFloatControl) return { ok: false, code: NOT_SUPPORTED }
    try {
      const result = await floatOwner.open({
        width: options.width,
        height: options.height,
        // 内容保护：不让控制器被自己的采集录进去（宿主侧映射 setContentProtection）。
        excludeFromCapture: options.excludeFromCapture !== false,
        // 无焦点显示：弹出时不抢走用户正在操作的窗口焦点。
        showInactive: options.showInactive !== false,
        // 记住上次落点，避免每次录制都跳回默认位置。
        persistPosition: options.persistPosition !== false
      })
      const ok = result === true || (result && result.ok !== false)
      return { ok: Boolean(ok), code: ok ? '' : (result?.code || 'INTERNAL') }
    } catch (error) {
      return { ok: false, code: error?.name || 'INTERNAL', message: error?.message }
    }
  }

  /** 关闭置顶悬浮控制器窗口。 */
  async function closeFloatControl() {
    if (!hasFloatControl || typeof floatOwner.close !== 'function') return false
    try {
      return Boolean(await floatOwner.close())
    } catch {
      return false
    }
  }

  /** 主窗口 → 悬浮窗：推一条消息（计时、阶段、保存进度等）。 */
  async function postToFloat(payload) {
    if (!floatPostFn) return false
    try {
      return Boolean(await floatPostFn.call(floatPostOwner, payload))
    } catch {
      return false
    }
  }

  /**
   * 悬浮窗 → 主窗口 / 主窗口接收悬浮窗消息。
   * 返回取消函数；宿主没开放时返回空函数。
   */
  function onFloatMessage(callback) {
    if (!onFloatMessageFn || typeof callback !== 'function') return () => {}
    try {
      const off = onFloatMessageFn.call(floatEventOwner, callback)
      return typeof off === 'function' ? off : () => {}
    } catch {
      return () => {}
    }
  }

  /** 拖动悬浮窗（控制条上按住拖动，位置由主进程按屏幕坐标算）。 */
  function beginFloatDrag() {
    if (floatOwner && typeof floatOwner.beginDrag === 'function') {
      try { floatOwner.beginDrag() } catch { /* 忽略 */ }
    }
  }

  function updateFloatDrag() {
    if (floatOwner && typeof floatOwner.updateDrag === 'function') {
      try { floatOwner.updateDrag() } catch { /* 忽略 */ }
    }
  }

  function endFloatDrag() {
    if (floatOwner && typeof floatOwner.endDrag === 'function') {
      try { floatOwner.endDrag() } catch { /* 忽略 */ }
    }
  }

  /** 让悬浮窗按内容重新量一次尺寸（控制条文案变化时用）。 */
  async function resizeFloatControl(size = {}) {
    if (!floatOwner || typeof floatOwner.resize !== 'function') return false
    try {
      return Boolean(await floatOwner.resize({ width: size.width, height: size.height }))
    } catch {
      return false
    }
  }

  /**
   * 录制期间抑制宿主会话重置。开始录制时 hold(true)，结束时 hold(false)。
   * 宿主没开放时返回 false，不影响录制本身。
   */
  async function holdSessionReset(held) {
    if (!holdSessionResetFn) return false
    try {
      return Boolean(await holdSessionResetFn.call(api, Boolean(held)))
    } catch {
      return false
    }
  }

  /**
   * 收起主窗口，并让本插件页**不被会话重置卸载**。
   *
   * 宿主把「隐藏窗口 + 别重置我」并成一次调用（`api.hideMainWindowKeepAlive`），
   * 因为这两件事几乎总是成对出现，分开调容易漏掉后一步 —— 漏了就会在会话重置
   * （默认 30s）后把插件页卸掉、录制静默中断。
   * 内部顺序是「先取持有、再收窗口」：反过来收窗口那一下可能已经把重置定时器排上了。
   *
   * @param {boolean} hold 是否同时持有会话（默认 true）
   * @returns {boolean} 是否真的用上了宿主的一体化接口
   */
  function hideMainWindowKeepAlive(hold = true) {
    if (api && typeof api.hideMainWindowKeepAlive === 'function') {
      api.hideMainWindowKeepAlive(Boolean(hold))
      return true
    }
    /*
     * 降级：宿主没有一体化接口时手动拼同样的语义。
     * 顺序同样要紧 —— 先 hold 再隐藏，否则隐藏那一下可能先排上重置计时。
     */
    void holdSessionReset(hold)
    if (api && typeof api.hideMainWindow === 'function') {
      api.hideMainWindow()
      return false
    }
    if (bridge && typeof bridge.minimizeWindow === 'function') {
      void bridge.minimizeWindow()
      return false
    }
    return false
  }

  /** 是否支持「隐藏窗口但保持存活」的一体化接口。 */
  const hasKeepAliveHide = Boolean(api && typeof api.hideMainWindowKeepAlive === 'function')
  /** 是否具备独立的窗口隐藏能力（用于降级路径）。 */
  const hasHideWindow = Boolean(
    (api && typeof api.hideMainWindow === 'function')
    || (bridge && typeof bridge.minimizeWindow === 'function')
  )
  /**
   * 独立插件窗口（宿主 `plugin-window:open` 开出来的那个）的收起 / 恢复能力。
   *
   * 为什么要单独认它：宿主可以把这个插件页放进一个**独立窗口**里
   * （`api.getWindowType() === 'detach'`，用户双击插件顶栏就会分离）。
   * 那个窗口和主窗体是两个不同的 BrowserWindow，而
   * `hideMainWindowKeepAlive()` 按定义只收**主窗体** ——
   * 于是独立窗口模式下点了「开始录制」，插件自己的界面纹丝不动地留在屏幕上，
   * 用户看到的就是那个带 − □ × 的空白窗口。
   */
  const canMinimizeOwnWindow = Boolean(bridge && typeof bridge.minimizePluginWindow === 'function')
  const canRestoreOwnWindow = Boolean(bridge && typeof bridge.enterPluginWindow === 'function')

  /** 本插件页所在窗口的插件编码（恢复独立窗口时要靠它定位）。 */
  function pluginCode() {
    try {
      return String(api?.getPluginInfo?.().code || '')
    } catch {
      return ''
    }
  }

  /**
   * 收起「**本插件所在的**那个窗口」。
   *
   * 这是「开始录制时把界面藏起来」的唯一正确入口：主窗体和独立窗口是两回事，
   * 按窗口类型分派才不会出现「收了 A、用户看着 B」。
   *
   * 独立窗口只能**最小化**（宿主没开放 hide，只开放了 plugin-window:minimize），
   * 好在它 `skipTaskbar: false`，最小化后任务栏里有图标，用户找得回来；
   * 恢复则由 {@link restoreSelfWindow} 用 `plugin-window:enter` 完成。
   *
   * @param {boolean} hold 是否同时申请「别做会话重置」
   * @returns {'detach'|'main'|''} 实际收起了哪一类窗口；空串表示没能力收起
   */
  function hideSelfWindow(hold = true) {
    // 悬浮控制条本身：它就是要留在桌面上的，不能收。
    if (isFloatWindow()) return ''
    if (windowType() === 'detach') {
      if (!canMinimizeOwnWindow) return ''
      void holdSessionReset(hold)
      try {
        bridge.minimizePluginWindow()
        return 'detach'
      } catch {
        return ''
      }
    }
    // 主窗体：走宿主的一体化接口（内部先 hold 再隐藏），没有就降级。
    if (hideMainWindowKeepAlive(hold)) return 'main'
    return hasHideWindow ? 'main' : ''
  }

  /**
   * 把 {@link hideSelfWindow} 收起的窗口恢复出来。
   *
   * **只负责窗口，不碰会话持有** —— 释放持有由调用方在恢复之前无条件做一次
   * （`releaseSessionHold` 里那行），两条分支都要走。放在这里会变成重复调用：
   * 宿主侧虽然按令牌去重、重复释放无害，但调用记录里会出现两次 false，
   * 让「收起/释放成对」这类断言失去分辨力。
   *
   * 独立窗口那条**必须**走 `plugin-window:enter`：宿主内部会
   * `isMinimized() → restore()` 再 `show() + focus()`，这是唯一能程序化还原
   * 被最小化的独立窗口的通路（没有单独的 restore 接口）。
   * 少了这一步，录完的结果页就在任务栏里躺着，用户以为插件坏了。
   *
   * @param {'detach'|'main'|string} kind hideSelfWindow 的返回值
   */
  async function restoreSelfWindow(kind) {
    if (kind === 'detach') {
      if (!canRestoreOwnWindow) return false
      const code = pluginCode()
      if (!code) return false
      try {
        return Boolean(await bridge.enterPluginWindow({ pluginCode: code }))
      } catch {
        return false
      }
    }
    return showMainWindow()
  }

  /**
   * 把主窗口重新显示出来。
   *
   * **录制结束必须调**：宿主的窗口设了 `skipTaskbar: true`，收起后**任务栏里没有图标**，
   * 用户无法自行把它找回来 —— 不恢复就等于把插件窗口弄丢了。
   *
   * @returns {boolean} 是否成功调用到宿主的显示接口
   */
  async function showMainWindow() {
    if (api && typeof api.showMainWindow === 'function') {
      try {
        return Boolean(await api.showMainWindow())
      } catch {
        return false
      }
    }
    if (bridge && typeof bridge.showMainWindow === 'function') {
      try {
        return Boolean(await bridge.showMainWindow())
      } catch {
        return false
      }
    }
    return false
  }

  /** 读取鼠标当前屏幕坐标（操作高亮用）。 */
  async function getCursorScreenPoint() {
    const [owner, fn] = pickMethod([
      [api && api.screen, api && api.screen && api.screen.getCursorScreenPoint],
      [api, api && api.getCursorScreenPoint],
      [bridge, bridge && bridge.getCursorScreenPoint]
    ])
    if (!fn) return null
    try {
      return (await fn.call(owner)) || null
    } catch {
      return null
    }
  }

  /** 读取当前插件的配置副本。 */
  function getPluginConfig() {
    if (api && typeof api.getPluginConfig === 'function') {
      try {
        return api.getPluginConfig() || {}
      } catch {
        return {}
      }
    }
    return {}
  }

  /** 读取持久化配置。 */
  function readStore(key) {
    if (api && api.db && typeof api.db.get === 'function') {
      try {
        return api.db.get(key)
      } catch {
        return null
      }
    }
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(`screen_recorder:${key}`) : null
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }

  /** 写入持久化配置。 */
  function writeStore(key, value) {
    if (api && api.db && typeof api.db.put === 'function') {
      try {
        return Boolean(api.db.put(key, value))
      } catch {
        return false
      }
    }
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(`screen_recorder:${key}`, JSON.stringify(value))
        return true
      }
    } catch {
      return false
    }
    return false
  }

  /** 复制文本到剪贴板（保存路径提示用）。 */
  async function copyText(text) {
    if (api && typeof api.copyText === 'function') {
      try {
        return Boolean(await api.copyText(String(text)))
      } catch {
        return false
      }
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(text))
        return true
      }
    } catch {
      return false
    }
    return false
  }

  /** 在文件管理器中定位文件。 */
  async function reveal(path) {
    if (!api || !api.file || typeof api.file.reveal !== 'function' || !path) return false
    try {
      return Boolean(await api.file.reveal(path))
    } catch {
      return false
    }
  }

  /*
   * 这里原先有一个 `capabilityMatrix()`：把下面这些能力探测结果整理成一张
   * 「可用 / 需要开放」的表，喂给「设置 → 宿主能力」板块。
   *
   * 那个板块已按用户要求移除（普通用户看不懂接口名，也不该为「某个接口没开放」负责），
   * 这张表随之失去唯一消费者，所以整块删掉 —— 留着一个没人调用的 40 行函数，
   * 只会让后来的人以为界面上还有这么一处。
   *
   * 真正的判据是下面这些 `hasXxx` / `canXxx` 布尔量：插件各处就是靠它们决定
   * 「走哪条路、要不要降级」的。要排查某条能力有没有探到，直接看这些布尔量。
   */

  /** 当前是否具备「能真正录出一段视频」的最小能力集。 */
  const canRecord = hasMediaRecorder && (hasStreamApi || hasLegacyDesktop || hasBrowserDisplayMedia)
  /** 能否枚举并选择具体窗口：这是「窗口录制」模式的前提。 */
  const canPickWindow = hasSourcesApi || hasStreamApi
  /**
   * 能否选择「录哪一块屏幕」。
   *
   * 过去这里只认 hasSourcesApi，于是宿主不开放枚举时就完全不能选屏幕，
   * 全屏模式只能退回「整个桌面」。现在只要**能拿到显示器清单**、并且有
   * 「按 id 精确采集」的通道，就能用自造的 `screen:<下标>:0` 锁定单块屏幕。
   */
  const canPickScreen = (hasSourcesApi || hasDisplayListApi) && canCaptureById()
  /** 能否做区域选区：需要宿主提供覆盖层或裁剪能力。 */
  const canSelectRegion = hasSourcesApi || hasStreamApi

  return {
    isBrowserPreview,
    hasSourcesApi,
    hasStreamApi,
    hasLegacyDesktop,
    hasBrowserDisplayMedia,
    hasUserMedia,
    hasMediaRecorder,
    hasLoopbackAudio,
    hasSaveDialog,
    hasFileWriteApi,
    hasStandardPaths,
    hasFileGrant,
    hasDisplayListApi,
    hasRegionOverlay,
    hasFloatControl,
    hasMediaAccessStatus,
    hasKeepAliveHide,
    hasHideWindow,
    canMinimizeOwnWindow,
    canRestoreOwnWindow,
    hideSelfWindow,
    restoreSelfWindow,
    canRecord,
    canPickWindow,
    canPickScreen,
    canSelectRegion,
    canCaptureById,
    toast,
    listSources,
    listScreens,
    selectRegion,
    windowType,
    isFloatWindow,
    openFloatControl,
    closeFloatControl,
    postToFloat,
    onFloatMessage,
    beginFloatDrag,
    updateFloatDrag,
    endFloatDrag,
    resizeFloatControl,
    getMediaAccessStatus,
    holdSessionReset,
    hideMainWindowKeepAlive,
    showMainWindow,
    acquireStream,
    acquireMicrophone,
    listAudioInputs,
    pickSavePath,
    pickSaveDir,
    getStandardPaths,
    grantPath,
    saveRecording,
    registerShortcut,
    unregisterShortcut,
    hideMainWindow,
    detachWindow,
    setExpendHeight,
    isDarkColors,
    getPlatform,
    getPrimaryDisplay,
    getAllDisplays,
    getCursorScreenPoint,
    readStore,
    writeStore,
    copyText,
    reveal,
    getPluginConfig
  }
}

export { NOT_SUPPORTED }
