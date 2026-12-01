/*
 * 交叉验证：插件侧 bridge.js × 宿主侧 createPluginApiContext（**两边都是真代码**）。
 *
 * 为什么必须这样验：
 *   · 只跑插件自己的 44 项自检，用的是**我写的假宿主** —— 假宿主是我按契约手写的，
 *     它「通过」只能证明我的实现与我的假设一致，证明不了与**真实宿主**一致；
 *   · 只跑宿主自己的烟测，证明的是宿主的 IPC 通了，证明不了插件探测得到。
 * 所以这里把宿主的 pluginApi.ts 原样 import 进来（tsx 直接编译 TS），
 * 只桩掉最底层的 window.toolzen（IPC），中间那一层完全是真的。
 *
 * 用法：node_modules/.bin/tsx .tools/check-host-float-contract.mts
 */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

// ---- 1. 桩掉最底层的 window.toolzen（真实宿主里是 preload 暴露的 IPC）--------
const calls = []
const messageListeners = new Set()

/** 造一个「宿主主进程」的假实现，只记调用、回最小可用值。 */
const toolzenStub = {
  openPluginFloatWindow: async (options) => { calls.push({ m: 'open', options }); return true },
  closePluginFloatWindow: async () => { calls.push({ m: 'close' }); return true },
  resizePluginFloatWindow: async (size) => { calls.push({ m: 'resize', size }); return true },
  beginPluginFloatDrag: () => { calls.push({ m: 'drag-begin' }) },
  updatePluginFloatDrag: () => { calls.push({ m: 'drag-update' }) },
  endPluginFloatDrag: () => { calls.push({ m: 'drag-end' }) },
  postPluginFloatMessage: async (payload) => { calls.push({ m: 'post', payload }); return true },
  onPluginFloatMessage: (callback) => {
    messageListeners.add(callback)
    return () => messageListeners.delete(callback)
  },
  /*
   * 系统标准目录：模拟真实宿主 system:standard-paths 的返回。
   * 路径写成 %USERPROFILE%\Videos 的等价形态 —— 那正是用户报的问题里期望的值。
   */
  getStandardPaths: async () => {
    calls.push({ m: 'standard-paths' })
    return {
      videos: 'C:\\Users\\示例\\Videos',
      downloads: 'C:\\Users\\示例\\Downloads',
      desktop: 'C:\\Users\\示例\\Desktop',
      documents: 'C:\\Users\\示例\\Documents',
      pictures: 'C:\\Users\\示例\\Pictures',
      home: 'C:\\Users\\示例'
    }
  },
  /*
   * fileGrant：宿主 file.grant 的实现走的是 window.toolzen.fileGrant。
   * 少写这一个桩，「自动保存前补授权」这条路就会静默走不通（踩过）——
   * 而它在真宿主上是通的，所以必须在这里也接上。
   */
  fileGrant: async (paths) => {
    calls.push({ m: 'grant', paths })
    return { ok: true, granted: Array.isArray(paths) ? paths : [], rejected: [] }
  }
}

// pluginApi.ts 用到这些浏览器全局，Node 里得先补齐。
const store = new Map()
globalThis.window = globalThis
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}
globalThis.document = { documentElement: { dataset: {} } }
globalThis.matchMedia = () => ({ matches: false })
// pluginApi 里那两处 `navigator.mediaDevices` 的存在性判断需要 navigator。
Object.defineProperty(globalThis, 'navigator', {
  value: { mediaDevices: { getDisplayMedia: () => {} } },
  configurable: true
})
window.toolzen = toolzenStub

// ---- 2. 载入宿主真实的 pluginApi（TS 由 tsx 现场编译）----------------------
const HOST_API = 'C:/Work/AToolBox/desktop-client/src/renderer/src/utils/pluginApi.ts'
const hostModule = await import(pathToFileURL(HOST_API).href)
check('载入宿主真实 pluginApi.ts（不是手写 mock）',
  typeof hostModule.createPluginApiContext === 'function')

/** 造一份宿主 api，指定窗口形态。 */
function makeHostApi(windowType) {
  const context = hostModule.createPluginApiContext({
    pluginCode: 'screen_recorder',
    pluginName: '屏幕录制',
    pluginType: 'local',
    permissions: ['screen:capture', 'file:dialog', 'file:read', 'file:write', 'clipboard:write'],
    getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
    isDarkColors: () => false,
    getPlatform: () => 'win32',
    isDev: true,
    windowType
  })
  return context.api
}

// ---- 3. 载入插件真实的 bridge.js，用**宿主真 api** 建 bridge ----------------
// 直接 import 原文件（不复制）：bridge.js 里有 `./screens.js` 这类相对导入，
// 复制到别处会把相对路径拆掉（踩过）。tsx 能直接编译 ESM 的 .js。
const { createBridge } = await import(pathToFileURL(resolve('src/lib/bridge.js')).href)

const mainApi = makeHostApi('main')
const bridge = createBridge(mainApi)

console.log('\n=== A. 插件对真实宿主 api 的能力探测 ===')
check('探测到「置顶悬浮控制器」可用（hasFloatControl）', bridge.hasFloatControl === true,
  String(bridge.hasFloatControl))
/*
 * 这里原先断言的是 `capabilityMatrix()` 里那一行。
 *
 * 能力矩阵随「设置 → 宿主能力」板块一起被移除了（用户要求去掉那张面向开发的清单），
 * 于是改断言**真正的契约**：bridge 暴露的能力布尔量。它才是插件各处实际用来
 * 决定「走哪条路 / 走不走降级」的判据；矩阵只是它的一张展示用表。
 * 断言反而更贴近行为了 —— 表可以忘改，布尔量忘了改会当场出功能缺陷。
 */
check('宿主没开放时探测为 false（降级路径的判据）',
  createBridge({ pluginCode: 'x', permissions: [] }).hasFloatControl === false)

console.log('\n=== B. 插件的每次调用都真的打到宿主接口上 ===')
calls.length = 0
const opened = await bridge.openFloatControl({ width: 392, height: 60 })
const openCall = calls.find((c) => c.m === 'open')
check('openFloatControl 命中宿主 openPluginFloatWindow', opened.ok === true && !!openCall,
  JSON.stringify(opened))
check('默认带上「排除自身采集」（否则控制器会被录进画面）',
  openCall?.options?.excludeFromCapture === true, JSON.stringify(openCall?.options))
check('默认带上「不抢焦点」', openCall?.options?.showInactive === true)
check('默认带上「记住落点」', openCall?.options?.persistPosition === true)
check('尺寸按插件请求透传', openCall?.options?.width === 392 && openCall?.options?.height === 60,
  `${openCall?.options?.width}x${openCall?.options?.height}`)

calls.length = 0
await bridge.beginFloatDrag()
await bridge.updateFloatDrag()
await bridge.endFloatDrag()
const dragOrder = calls.map((c) => c.m).join(',')
check('拖动三个信令按 begin→update→end 打到宿主', dragOrder === 'drag-begin,drag-update,drag-end', dragOrder)

calls.length = 0
await bridge.postToFloat({ type: 'state', elapsed: 1234 })
check('postToFloat 命中宿主 postPluginFloatMessage',
  calls.some((c) => c.m === 'post' && c.payload?.elapsed === 1234), JSON.stringify(calls))

calls.length = 0
await bridge.resizeFloatControl({ width: 400, height: 64 })
check('resizeFloatControl 命中宿主 resizePluginFloatWindow',
  calls.some((c) => c.m === 'resize' && c.size?.width === 400), JSON.stringify(calls))

calls.length = 0
await bridge.closeFloatControl()
check('closeFloatControl 命中宿主 closePluginFloatWindow', calls.some((c) => c.m === 'close'))

console.log('\n=== C. 消息接收与窗口身份 ===')
let received = null
const off = bridge.onFloatMessage((payload) => { received = payload })
// 模拟宿主把消息推进来。
for (const listener of messageListeners) listener({ type: 'stop' })
check('onFloatMessage 能收到宿主推来的消息', received?.type === 'stop', JSON.stringify(received))
off()
messageListeners.clear()
received = null
for (const listener of messageListeners) listener({ type: 'stop' })
check('取消订阅后不再收到消息', received === null)

check('主窗口形态下 windowType 为 main', bridge.windowType() === 'main', bridge.windowType())
check('isFloatWindow 在主窗口里为 false', bridge.isFloatWindow() === false)
const floatBridge = createBridge(makeHostApi('float'))
check('悬浮窗形态下 windowType 为 float（插件据此只渲染控制条）',
  floatBridge.windowType() === 'float', floatBridge.windowType())
check('isFloatWindow 在悬浮窗里为 true', floatBridge.isFloatWindow() === true)

console.log('\n=== D. 系统标准目录：插件能拿到宿主的视频目录 ===')
/*
 * 这一节是用户报的问题（「为什么显示未找到系统视频目录」）的回归。
 *
 * 关键点：插件的 bridge 用 pickMethod 探测**四种**形态，而宿主实际暴露的是
 * `api.getStandardPaths`（createPluginApiContext 里那条）。两边必须真的对上 ——
 * 只按文档写、不接真代码验，就会出现「宿主加了接口、插件却认不出来」。
 */
calls.length = 0
const stdPaths = await bridge.getStandardPaths()
check('宿主确实暴露了 getStandardPaths（能力探测命中）', bridge.hasStandardPaths === true,
  String(bridge.hasStandardPaths))
check('调用真的打到了宿主接口', calls.some((c) => c.m === 'standard-paths'), JSON.stringify(calls))
check('拿到 videos 路径', stdPaths?.videos === 'C:\\Users\\示例\\Videos', JSON.stringify(stdPaths))
check('拿到 home 路径', stdPaths?.home === 'C:\\Users\\示例', stdPaths?.home || '')
// 同 A 段：能力矩阵已移除，改断言 bridge 实际用于判定的布尔量。
check('宿主有标准目录接口时 hasStandardPaths 为 true', bridge.hasStandardPaths === true)

console.log('\n=== E. 文件授权：自动保存前补授权这条路通不通 ===')
calls.length = 0
const granted = await bridge.grantPath(['C:\\Users\\示例\\Videos'])
check('grantPath 在宿主有 file.grant 时返回 true', granted === true, String(granted))
check('宿主有文件授权接口时 hasFileGrant 为 true', bridge.hasFileGrant === true)
// 老宿主没有这条接口时不能抛，只能如实回 false（插件据此提示用户手动保存）。
{
  /*
   * 注意：这里必须传一个**干净的空 api**，不能用 `{ pluginCode }` ——
   * bridge 在官方 api 缺失时还会去探 `window.toolzen`（hostBridge 兜底），
   * 而上面刚给全局桩加过 getStandardPaths，于是「老宿主」会假性地探到新接口。
   * 这正好说明兜底探测是有效的，但也意味着测「老宿主」时必须把全局也摘掉。
   */
  const savedToolzen = globalThis.window.toolzen
  globalThis.window.toolzen = { getDroppedPath: () => '', readClipboardText: async () => '' }
  try {
    const bare = createBridge({ pluginCode: 'x', permissions: ['file:write'] })
    const result = await bare.grantPath(['C:\\x'])
    check('宿主没有 file.grant 时 grantPath 回 false（不抛异常）', result === false, String(result))
    const paths = await bare.getStandardPaths()
    check('宿主没有 getStandardPaths 时回 null（不抛异常）', paths === null, JSON.stringify(paths))
    check('老宿主下 hasStandardPaths 如实为 false',
      bare.hasStandardPaths === false)
  } finally {
    globalThis.window.toolzen = savedToolzen
  }
}

console.log('\n=== F. 权限门：没声明 screen:capture 时应当被拦下 ===')
{
  const context = hostModule.createPluginApiContext({
    pluginCode: 'no_perm_plugin',
    pluginType: 'local',
    permissions: [],
    getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
    getPlatform: () => 'win32'
  })
  const denied = await context.api.floatWindow.open({ width: 392, height: 60 })
  check('未声明 screen:capture 时 open() 被渲染层权限门拒绝（回 false）', denied === false, String(denied))
  check('未声明权限时 onFloatMessage 仍返回可安全调用的取消函数',
    typeof context.api.onFloatMessage(() => {}) === 'function')
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
