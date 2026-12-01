/*
 * 浏览器自检底座：在**受限沙箱**里也能真实渲染插件产物并驱动交互。
 *
 * 为什么不能直接导航：
 * 本机沙箱禁止进程打开命名管道，Chromium 的多进程 Mojo 通信因此不可用。
 * 加 `--single-process --no-zygote` 后浏览器进程可用，但**一旦 Page.navigate
 * 到 http:// 页面，所有 page 级 CDP 命令就永久超时**（浏览器进程不再响应）。
 * 实测：about:blank 上求值正常，导航后 Runtime.evaluate 全部 TIMEOUT。
 *
 * 绕法：不导航。在 about:blank 上
 *   ① 用 <style>/innerHTML 搭出页面骨架；
 *   ② 把 Vue 全局构建**内联**成 <script> 注入（脚本注入不受限，已实测可用）；
 *   ③ 把 mock 宿主与插件产物读成文本，用 **blob URL 动态 import**
 *      （页面内 fetch 被跨域挡掉，blob 不受影响，已实测可用）。
 * 于是不依赖任何网络加载，插件照样真实渲染。
 *
 * 用法：
 *   import { createPage } from './browser-harness.mjs'
 *   const chrome = await launchChrome(9600)
 *   const page = await createPage(9600, { width: 751, height: 559 })
 *   await page.evaluate('...')
 */
import { readFileSync } from 'node:fs'
import { launchChrome, sleep } from './cdp.mjs'

/** 读取一个文件为文本（相对插件工程根目录）。 */
function read(file) {
  return readFileSync(file, 'utf8')
}

/**
 * 在 about:blank 上建出一个能跑插件的页面。
 *
 * @param {number} port 已启动的 Chromium 的调试端口
 * @param {{width?:number,height?:number,api?:string,dark?:boolean,fresh?:boolean,
 *          hostlike?:boolean,noscope?:boolean,nocapture?:boolean}} opts
 *   api: mock | legacy | partial | none
 */
export async function createPage(port, opts = {}) {
  const width = opts.width || 751
  const height = opts.height || 559
  const apiMode = opts.api || 'mock'
  // 直接以某个模式开局（省掉「先挂全屏再点 Tab」这一步，便于定位渲染问题）。
  const defaultMode = opts.defaultMode || 'fullscreen'
  /*
   * 宿主配置：**只有显式传了 defaultMode 才带上它**。
   *
   * 不能无脑塞一个 `defaultMode: 'fullscreen'` —— 那会让「默认模式」这类断言
   * 变成「插件读到了我塞的配置」，而不是「插件自己的默认值」，测试就失去意义。
   */
  const hostConfig = {
    countdown: 3,
    fps: 30,
    quality: 'high',
    ...(opts.defaultMode ? { defaultMode: opts.defaultMode } : {})
  }

  /*
   * 假宿主的权限门按**真实 manifest.json** 来。
   *
   * 为什么不写死：写死的话，manifest 少声明一个权限（例如自动保存需要的
   * file:write）时假宿主照样放行，自检全绿而真客户端静默失败。
   * 从 manifest 读就不会漂 —— 那正是宿主渲染层权限门的判据。
   */
  const manifestPermissions = (() => {
    try {
      return JSON.parse(read('manifest.json')).permissions || []
    } catch {
      return []
    }
  })()

  // ---- 连接浏览器级 CDP，并附加到已有的 about:blank 页面 ----
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
  const ws = new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WebSocket 连接失败')) })

  let id = 0
  const pending = new Map()
  const consoleErrors = []
  const pageErrors = []

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    if (msg.id && pending.has(msg.id)) {
      const entry = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) entry.reject(new Error(JSON.stringify(msg.error)))
      else entry.resolve(msg.result)
      return
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '))
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(
        msg.params.exceptionDetails?.exception?.description
        || msg.params.exceptionDetails?.text
        || '未知异常'
      )
    }
  }

  /** 发命令（带超时，避免静默挂死）。 */
  const send = (method, params = {}, sessionId, timeout = 25000) => {
    id += 1
    const mid = id
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(mid)
        reject(new Error(`CDP 超时：${method}（${timeout}ms）`))
      }, timeout)
      pending.set(mid, {
        resolve: (v) => { clearTimeout(timer); resolve(v) },
        reject: (e) => { clearTimeout(timer); reject(e) }
      })
      const payload = { id: mid, method, params }
      if (sessionId) payload.sessionId = sessionId
      ws.send(JSON.stringify(payload))
    })
  }

  /*
   * 附加到**启动时自带的那个 about:blank 页面**，不要自己新建标签页。
   *
   * 这是受限沙箱下最反直觉的一条：Target.createTarget 建出来的新页面，
   * 附加后 Runtime.enable 直接超时——只有浏览器启动时那个页面可用。
   * 所以一个 Chromium 进程只服务一个页面；要跑多场景就多起进程。
   *
   * 另一条硬约束：**只能停在 about:blank**。Page.navigate 到 http:// 之后
   * 浏览器进程就不再响应任何 page 级命令，内容必须靠注入。
   */
  /*
   * 等 about:blank 页面目标出现。
   *
   * 注意不能只看 /json/version：那个 HTTP 端点在**页面目标之前**就已就绪，
   * 直接查 Target.getTargets 有时拿不到 page，脚本会以
   * 「Chromium 没有可用的 page 目标」这种误导性错误挂掉（踩过）。
   */
  let pageTarget = null
  const deadline = Date.now() + 20000
  while (Date.now() < deadline && !pageTarget) {
    const targets = await send('Target.getTargets')
    pageTarget = targets.targetInfos.find((item) => item.type === 'page') || null
    if (!pageTarget) await sleep(200)
  }
  if (!pageTarget) throw new Error('Chromium 没有可用的 page 目标（需要 about:blank 启动页）')
  const attached = await send('Target.attachToTarget', { targetId: pageTarget.targetId, flatten: true })
  const sid = attached.sessionId

  await send('Runtime.enable', {}, sid)
  await send('Page.enable', {}, sid)
  /*
   * 视口与媒体特性。
   *
   * `SR_NO_EMULATION=1` 可整段跳过：本会话实测「单进程无头 + Emulation」会让
   * 页面级 CDP 永久无响应（求值一律超时），需要这个开关来二分定位到底是
   * Emulation 的锅还是插件真的卡死。定位完就不必再传它。
   */
  const skipEmulation = process.env.SR_NO_EMULATION === '1'
  if (!skipEmulation) {
    await send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: false
    }, sid)
    /*
     * 把媒体特性声明成普通用户的默认值。
     *
     * 无头 Chromium 默认报 `prefers-reduced-motion: reduce` 和
     * `prefers-reduced-transparency: reduce` 都是 true（已实测）。插件对这两条
     * 偏好都有正确响应，所以不声明的话，所有自检看到的都是「无障碍降级形态」，
     * 断言材质、模糊、动效时会误判成插件写错了。显式声明成 no-preference 之后，
     * 测的才是绝大多数用户看到的默认形态。
     */
    await send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'prefers-reduced-motion', value: 'no-preference' },
        { name: 'prefers-reduced-transparency', value: 'no-preference' },
        { name: 'prefers-contrast', value: 'no-preference' }
      ]
    }, sid)
  }

  /** 求值（自动 await Promise）。 */
  const evaluate = async (expression, timeout = 25000) => {
    const out = await send('Runtime.evaluate', {
      expression: `(async()=>{${expression}})()`,
      awaitPromise: true,
      returnByValue: true
    }, sid, timeout)
    if (out.exceptionDetails) {
      throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text)
    }
    return out.result.value
  }

  /**
   * 带步骤名的求值：超时/异常时能立刻知道卡在哪一步。
   * 受限沙箱里 CDP 挂死的表现是「没有任何输出」，没有步骤名几乎无法定位。
   */
  const step = async (label, expression, timeout) => {
    const startedAt = Date.now()
    try {
      const value = await evaluate(expression, timeout)
      if (process.env.SR_HARNESS_TRACE) console.log(`  [harness] ${label} ok ${Date.now() - startedAt}ms`)
      return value
    } catch (error) {
      if (process.env.SR_HARNESS_TRACE) console.log(`  [harness] ${label} 失败 ${Date.now() - startedAt}ms：${error.message}`)
      throw new Error(`[${label}] ${error.message}`)
    }
  }

  /** 截图。 */
  const screenshot = async () => {
    const out = await send('Page.captureScreenshot', { format: 'png' }, sid)
    return out.data
  }

  /**
   * 覆盖媒体特性（prefers-reduced-motion / -transparency / -contrast）。
   *
   * 无头 Chromium 默认把 `prefers-reduced-motion: reduce` 与
   * `prefers-reduced-transparency: reduce` 都报成 **true**（已实测）。
   * 插件对这两条偏好都做了正确的响应，所以不覆盖的话，断言「材质是半透明的」
   * 永远测不到 —— 它测到的是「减弱透明」那条分支。用 CDP 显式声明成 no-preference，
   * 断言的才是普通用户看到的默认形态；想验无障碍分支就显式传 reduce。
   *
   * @param {{reducedMotion?:boolean, reducedTransparency?:boolean, contrastMore?:boolean}} want
   */
  const setMediaFeatures = async (want = {}) => {
    const features = [
      { name: 'prefers-reduced-motion', value: want.reducedMotion ? 'reduce' : 'no-preference' },
      { name: 'prefers-reduced-transparency', value: want.reducedTransparency ? 'reduce' : 'no-preference' },
      { name: 'prefers-contrast', value: want.contrastMore ? 'more' : 'no-preference' }
    ]
    await send('Emulation.setEmulatedMedia', { features }, sid)
    return features
  }

  // ---- 搭骨架 ----
  // 注意：**不要**动 document.documentElement.innerHTML。
  // 整块替换文档内容会让执行上下文失效，后续 Runtime.evaluate 全部超时（踩过）。
  // about:blank 本来就有 head/body，只补一个 #app 容器和样式即可。
  const hostlikeCss = opts.hostlike
    ? 'html, body { height: auto !important; } #app { height: auto !important; }'
    : ''
  await step('搭骨架', `
    const style = document.createElement('style')
    style.textContent = \`
      html, body { margin: 0; height: 100%; background: #eef0f4; }
      #app { width: 100%; height: 100%; background: #fff; }
      \${${JSON.stringify(hostlikeCss)}}
    \`
    document.head.appendChild(style)
    const app = document.createElement('div')
    app.id = 'app'
    document.body.appendChild(app)
    ${opts.dark ? "document.documentElement.dataset.theme = 'dark'" : ''}
    return 'skeleton-ok'
  `)

  // ---- 内联注入 Vue ----
  const vueSource = read('node_modules/vue/dist/vue.global.js')
  await step('注入 Vue', `
    const el = document.createElement('script')
    el.textContent = ${JSON.stringify(vueSource)}
    document.head.appendChild(el)
    return typeof window.Vue
  `)

  /*
   * 修好 <video>.play() 的 Promise。
   *
   * 受限沙箱的单进程无头 Chromium 里，**play() 返回的 Promise 永不 settle**，
   * 而插件的 attachStreamToVideo 会 await 它（这是正确实现：要等真正出画）。
   * 结果插件永远停在「取流中」，预览与截图都拿不到画面。
   *
   * 这里把 play() 包一层：照常调用原始实现（解码照跑，实测 videoWidth 正常），
   * 但立刻返回一个已兑现的 Promise，让插件流程继续。
   * 只在自检环境生效，不改变插件本身。
   */
  await step('修正 video.play', `
    const originalPlay = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function patchedPlay() {
      try { originalPlay.call(this).catch(() => {}) } catch { /* 忽略 */ }
      return Promise.resolve()
    }
    return 'play-patched'
  `)

  /*
   * 把 requestAnimationFrame 降频到约 12fps。
   *
   * 假宿主的「屏幕画面」是一个无限 rAF 绘制循环。单进程模式下渲染线程与
   * 浏览器主线程是同一个，全速 rAF 会把主线程占满，CDP 的 Runtime.evaluate
   * 直接超时（表现和「页面卡死」一样，且没有任何报错）。
   * 降频后画面照常动，CDP 也有机会插进来。仅自检环境生效。
   *
   * ── 为什么不能「到点就直接回调」 ──────────────────────────────────────
   * 之前这里两个分支都**立刻** `callback(time)`，等于没降频：rAF 照旧每帧全速跑，
   * 主线程依旧被占满，于是所有自检都在 Runtime.evaluate 上超时。
   * 真正的降频必须**推迟**回调 —— 用 setTimeout 把不足间隔的那些帧推到够间隔再执行。
   * 只推迟、不丢帧：丢帧会让「画面在动」这类断言失去意义。
   */
  await step('降频 rAF', `
    const originalRaf = window.requestAnimationFrame.bind(window)
    const MIN_INTERVAL = 80
    let last = 0
    window.requestAnimationFrame = (callback) => {
      const now = performance.now()
      const wait = Math.max(0, MIN_INTERVAL - (now - last))
      // 先占住时间戳，避免同一批被推迟的回调挤在同一刻全放行。
      last = now + wait
      return setTimeout(() => originalRaf(callback), wait)
    }
    window.cancelAnimationFrame = (handle) => clearTimeout(handle)
    return 'raf-throttled'
  `)

  // ---- 去掉采集接口（模拟最坏情况） ----
  if (opts.nocapture) {
    await evaluate(`
      const md = navigator.mediaDevices
      if (!md) return 'nocapture-skip(about:blank 无 mediaDevices)'
      for (const name of ['getDisplayMedia', 'getUserMedia']) {
        try { Object.defineProperty(md, name, { value: undefined, configurable: true }) } catch {}
      }
      return 'nocapture-ok'
    `)
  }

  // ---- 造假宿主（blob import mock-api.js） ----
  const mockSource = read('.tools/harness/mock-api.js')
  const apiKind = apiMode === 'none' ? 'null' : apiMode
  await step('造假宿主', `
    window.toolzen = window.toolzen || { getDroppedPath: () => '', readClipboardText: async () => '' }
    const src = ${JSON.stringify(mockSource)}
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
    const mod = await import(url)
    window.__mock = mod
    /*
     * floatBus：置顶控制器与主窗口之间的两条**反向**单向总线。
     * 真实宿主是 IPC 转发，方向必须分清 —— 用一条双向总线的话，
     * 主窗口发的状态会立刻回到主窗口自己手里。
     */
    window.__floatBus = {
      toFloat: mod.createBus ? mod.createBus() : null,
      toMain: mod.createBus ? mod.createBus() : null
    }
    const kind = ${JSON.stringify(apiKind)}
    window.__api = kind === 'none' ? null
      : kind === 'legacy' ? mod.createLegacyHostApi()
      : kind === 'partial' ? mod.createPartialHostApi()
      : mod.createMockApi({ dark: ${Boolean(opts.dark)}, windowType: ${JSON.stringify(opts.windowType || 'main')}, pluginCode: ${JSON.stringify(opts.pluginCode || 'screen_recorder')}, maxFrames: ${Number(opts.maxFrames) || 0}, exposeSources: ${opts.exposeSources === false ? 'false' : 'true'}, exposeScreenCapture: ${Boolean(opts.exposeScreenCapture)}, regionRect: ${JSON.stringify(opts.regionRect === undefined ? undefined : opts.regionRect)}, speakerAudio: ${opts.speakerAudio === false ? 'false' : 'true'}, floatBus: window.__floatBus, exposeFloatWindow: ${opts.exposeFloatWindow === false ? 'false' : 'true'}, config: ${JSON.stringify(hostConfig)}, platform: ${JSON.stringify(opts.platform || 'win32')}, standardPaths: ${opts.standardPaths === null ? 'null' : JSON.stringify(opts.standardPaths === undefined ? undefined : opts.standardPaths)}, enforceGrant: ${opts.enforceGrant === false ? 'false' : 'true'}, grantFails: ${opts.grantFails ? 'true' : 'false'}, permissions: ${JSON.stringify(opts.permissions === undefined ? manifestPermissions : opts.permissions)}, openDialogResult: ${JSON.stringify(opts.openDialogResult || [])} })
    /*
     * stripStreamApi：把「宿主直接给流」这条通道摘掉。
     * stripSources：把窗口/屏幕枚举摘掉（模拟真实 ToolZen）。
     * stripDisplays：连显示器清单一起摘掉（模拟最极端的宿主）。
     * 三者都只为二分排查「取流/枚举/选屏是不是卡住主线程的触发条件」。
     */
    if (${Boolean(opts.stripStreamApi)} && window.__api) {
      delete window.__api.getDisplayMediaStream
      delete window.__api.capture
    }
    if (${Boolean(opts.stripSources)} && window.__api) {
      delete window.__api.desktopCapturer
      delete window.__api.screen
      delete window.__api.getSources
    }
    if (${Boolean(opts.stripDisplays)} && window.__api) {
      delete window.__api.getAllDisplays
      delete window.__api.getPrimaryDisplay
    }
    /*
     * apiPatch：一段在挂载插件**之前**执行的源码字符串，用来改造假宿主。
     * 二分排查时用它替换某个方法，观察是哪一个调用触发问题。
     *
     * 这段补丁整体用 IIFE 包住，且**不要**再套 if 花括号：
     * 补丁里若自带 {} 会把外层的花括号配对搞坏。
     */
    if (${opts.apiPatch ? 'true' : 'false'}) {
      (function () {
        ${opts.apiPatch || ''}
      })()
    }
    return 'api-ok'
  `, 30000)

  // ---- blob import 插件产物并挂载 ----
  const pluginSource = read('dist/index.js')
  await step('挂载插件', `
    if (${Boolean(opts.fresh)}) { try { localStorage.removeItem('screen_recorder:prefs') } catch {} }
    /*
     * preMount：挂载**之前**在页面里执行的源码，用来预置存储等前置状态
     * （例如「上次停在区域模式」的旧偏好记录）。整体用 IIFE 包住，避免
     * 补丁自带的 {} 破坏外层结构。
     */
    if (${opts.preMount ? 'true' : 'false'}) {
      (function () {
        ${opts.preMount || ''}
      })()
    }
    const src = ${JSON.stringify(pluginSource)}
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
    const mod = await import(url)
    const app = window.Vue.createApp(mod.default, {
      config: ${JSON.stringify(hostConfig)},
      initialText: '',
      enterAction: { code: 'main', type: 'open', payload: '' },
      api: window.__api
    })
    app.mount('#app')
    window.__app = app
    return 'mounted'
  `, 30000)

  // ---- 抹掉 data-v-*（验证非 scoped 兜底样式） ----
  if (opts.noscope) {
    await evaluate(`
      for (const el of document.querySelectorAll('*')) {
        for (const name of [...el.getAttributeNames()]) {
          if (name.startsWith('data-v-')) el.removeAttribute(name)
        }
      }
      return 'noscope-ok'
    `)
  }

  /**
   * 另开一个容器，把**同一个插件产物**再挂一份，冒充宿主开出来的那个置顶控制窗。
   *
   * 为什么必须真的挂第二个实例：控制器不是插件里的一段静态 DOM，它是一个独立窗口
   * 里跑的另一份插件代码，靠宿主转发消息跟主窗口通信。只断言「主窗口里有个 div」
   * 完全测不出「它弹出来了没有、状态同步了没有、停录后关掉了没有」。
   *
   * 这一侧拿到的 api 与主窗口**共用同一份记账对象**（这样 floatCalls 是同一份），
   * 只有 getWindowType() 不同 —— 正是真实宿主区分两个窗口的方式。
   *
   * @param {{hostChain?: boolean, width?: number, height?: number}} options
   *   hostChain: 复刻宿主真实的悬浮窗 DOM 链（见下），用来验「控制条在真实链路里还成立」。
   */
  const mountFloatWindow = async (options = {}) => {
    const width = options.width || 392
    const height = options.height || 60
    /*
     * 宿主真实的悬浮窗结构（从 desktop-client 的源码抄来的，不是猜的）：
     *
     *   html.plugin-float-document          ← FloatWindowApp 挂的类，透明底
     *     body > #app
     *       main.plugin-float-window        ← 透明外壳
     *         div.remote-plugin-host        ← style.css: display:grid; height:100%; overflow:auto
     *           <插件根 .sr-root[data-stage=float]>
     *
     * 为什么非要在自检里复刻这一层：插件自己的骨架契约是按「父级只有 #app」写的，
     * 而真实链路中间还夹着一个 **grid + overflow:auto** 的宿主容器。它一旦没兜住，
     * 表现就是控制条被挤扁或冒出滚动条 —— 而这两种在只看插件自己的自检里都看不见。
     */
    const hostChainCss = options.hostChain
      ? `
        html.plugin-float-document, html.plugin-float-document body, html.plugin-float-document #app {
          margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: transparent !important;
        }
        html.plugin-float-document body { scrollbar-width: none; }
        #float-app { position: fixed; left: 40px; top: 40px; width: ${width}px; height: ${height}px; }
        #float-app .plugin-float-window { width: 100%; height: 100%; overflow: hidden; background: transparent; }
        #float-app .remote-plugin-host { display: grid; min-height: 0; min-width: 0; height: 100%; overflow: auto; }
      `
      : ''
    return await evaluate(`
      const host = document.createElement('div')
      host.id = 'float-app'
      host.style.cssText = 'position:fixed;left:40px;top:40px;width:${width}px;height:${height}px;background:transparent;'
      if (${Boolean(options.hostChain)}) {
        document.documentElement.classList.add('plugin-float-document')
        const shell = document.createElement('div')
        shell.className = 'plugin-float-window'
        const inner = document.createElement('div')
        inner.className = 'remote-plugin-host'
        shell.appendChild(inner)
        host.appendChild(shell)
        document.body.appendChild(host)
        window.__floatMount = inner
        const s = document.createElement('style')
        s.textContent = ${JSON.stringify(hostChainCss)}
        document.head.appendChild(s)
      } else {
        document.body.appendChild(host)
        window.__floatMount = host
      }
      const src = ${JSON.stringify(pluginSource)}
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
      const mod = await import(url)
      /*
       * 悬浮窗那一侧的 api：用**同一个假宿主工厂**另造一份，并显式传 windowType: 'float'。
       *
       * 不能拿主窗口那份 api 做 Object.create 再覆盖 getWindowType ——
       * 那个方法本来就是工厂自己定义在实例上的自有属性，会盖住原型链上的覆盖，
       * 结果悬浮窗仍然以为自己跑在主窗口里（踩过：断言全过，其实什么都没测）。
       * 两侧共用同一组 __mock 记录数组，所以 floatCalls 是同一份、断言能对上。
       */
      const shared = window.__api.__mock
      const floatApi = window.__mock.createMockApi({
        windowType: 'float',
        floatBus: window.__floatBus,
        maxFrames: ${Number(opts.maxFrames) || 0},
        exposeSources: ${opts.exposeSources === false ? 'false' : 'true'},
        exposeScreenCapture: ${Boolean(opts.exposeScreenCapture)},
        speakerAudio: ${opts.speakerAudio === false ? 'false' : 'true'},
        config: {},
        // 共用主窗口那一份记账数组：自检断言的是「主窗口这一侧看到了什么」。
        sharedRecords: { floatCalls: shared.floatCalls }
      })
      const app = window.Vue.createApp(mod.default, {
        config: {},
        initialText: '',
        enterAction: { code: 'main', type: 'open', payload: '' },
        api: floatApi
      })
      app.mount(window.__floatMount)
      window.__floatApp = app
      window.__floatApi = floatApi
      return 'float-mounted'
    `, 30000)
  }

  /** 拆掉那个冒充的控制窗容器。 */
  const unmountFloatWindow = async () => {
    return await evaluate(`
      const host = document.getElementById('float-app')
      if (host) host.remove()
      document.documentElement.classList.remove('plugin-float-document')
      window.__floatApp = null
      window.__floatMount = null
      return 'float-unmounted'
    `, 10000)
  }

  await sleep(opts.settle || 900)

  /** 等条件成立。 */
  const waitFor = async (expression, timeout = 15000) => {
    const end = Date.now() + timeout
    while (Date.now() < end) {
      try {
        if (await evaluate(`return !!(${expression})`)) return true
      } catch { /* 忽略 */ }
      await sleep(120)
    }
    return false
  }

  /**
   * 关闭页面。
   * 不关标签页（关了就没有可用的 page 目标了），只断开 WebSocket 并清空页面内容，
   * 让同一个 Chromium 进程可以继续跑下一个场景。
   */
  const close = async () => {
    try {
      await evaluate(`
        const app = document.getElementById('app')
        if (app) app.innerHTML = ''
        for (const el of document.querySelectorAll('style, script')) {
          if (el.textContent && el.textContent.length > 2000) el.remove()
        }
        return 'cleared'
      `, 8000)
    } catch { /* 忽略 */ }
    try { ws.close() } catch { /* 忽略 */ }
  }

  return { evaluate, waitFor, screenshot, close, consoleErrors, pageErrors, send, sid, mountFloatWindow, unmountFloatWindow, setMediaFeatures }
}

export { launchChrome, sleep }
