/*
 * 决定性验证：**插件的真实 bridge 代码** × **宿主的真实 pluginApi 代码**。
 *
 * ── 为什么需要这一条 ──────────────────────────────────────────────────
 * 用户报「还是未找到系统视频目录」。可能的断点有三个：
 *   ① 宿主没开放接口            → 已排除（真客户端实测能调通，返回 %USERPROFILE%\Videos）
 *   ② 插件认不出宿主的接口形态  → **本文件专门验这个**
 *   ③ 用户跑的是旧构建          → 已排除（产物里都有 getStandardPaths）
 *
 * ② 是最隐蔽的一环：bridge 用 pickMethod 依次试四种形态，而宿主实际暴露的是
 * `api.getStandardPaths`。只验①（window.toolzen 能调通）证明不了②。
 *
 * 这里把宿主真实的 createPluginApiContext 与插件真实的 bridge.js 接起来跑
 * —— 两边都是真代码，中间不经过任何手写 mock。这正是 check-host-float-contract
 * 那一套的做法，本文件把「自动保存目标解析」这条链路端到端跑完。
 *
 * 用法：node_modules/.bin/tsx .tools/check-save-path-contract.mts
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

// ---- 1. 桩掉最底层 window.toolzen（真实宿主里是 preload 暴露的 IPC）----
const calls = []
/** 用**真客户端实测到的真实返回值**，不要编一个好看的。 */
const REAL_PATHS = {
  videos: 'C:\\Users\\77073\\Videos',
  downloads: 'C:\\Users\\77073\\Downloads',
  desktop: 'C:\\Users\\77073\\Desktop',
  documents: 'C:\\Users\\77073\\Documents',
  pictures: 'C:\\Users\\77073\\Pictures',
  home: 'C:\\Users\\77073'
}
const toolzenStub = {
  getStandardPaths: async () => { calls.push({ m: 'standard-paths' }); return { ...REAL_PATHS } },
  getPlatform: () => 'win32',
  fileGrant: async (paths) => { calls.push({ m: 'grant', paths }); return { ok: true, granted: paths, rejected: [] } },
  writeFileContent: async (payload) => { calls.push({ m: 'write', payload }); return { ok: true, path: payload.path } },
  showOpenDialog: async () => [],
  showSaveDialog: async () => ''
}

// pluginApi.ts 用到的浏览器全局。
const store = new Map()
globalThis.window = globalThis
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}
globalThis.document = { documentElement: { dataset: {} } }
globalThis.matchMedia = () => ({ matches: false })
Object.defineProperty(globalThis, 'navigator', {
  value: { mediaDevices: { getDisplayMedia: () => {} }, platform: 'Win32' },
  configurable: true
})
window.toolzen = toolzenStub

// ---- 2. 载入宿主真实的 pluginApi ----
const HOST_API = 'C:/Work/AToolBox/desktop-client/src/renderer/src/utils/pluginApi.ts'
const hostModule = await import(pathToFileURL(HOST_API).href)
check('载入宿主真实 pluginApi.ts', typeof hostModule.createPluginApiContext === 'function')

const context = hostModule.createPluginApiContext({
  pluginCode: 'screen_recorder',
  pluginName: '屏幕录制',
  pluginType: 'local',
  permissions: ['screen:capture', 'file:dialog', 'file:read', 'file:write', 'clipboard:write'],
  getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
  isDarkColors: () => false,
  getPlatform: () => 'win32',
  isDev: true,
  windowType: 'main'
})

// ---- 3. 载入插件真实的 bridge.js，用宿主真 api 建 bridge ----
const { createBridge } = await import(pathToFileURL(resolve('src/lib/bridge.js')).href)
const { resolveSaveDir, buildSavePath } = await import(pathToFileURL(resolve('src/lib/saveTarget.js')).href)

const bridge = createBridge(context.api)

console.log('\n=== A. 插件能不能认出宿主的「系统标准目录」接口 ===')
check('bridge.hasStandardPaths 为 true（探测命中宿主真实形态）',
  bridge.hasStandardPaths === true, String(bridge.hasStandardPaths))

calls.length = 0
const paths = await bridge.getStandardPaths()
check('真的调到了宿主接口', calls.some((c) => c.m === 'standard-paths'), JSON.stringify(calls))
check('拿到 videos', paths?.videos === REAL_PATHS.videos, paths?.videos || '(空)')
check('videos 就是 %USERPROFILE%\\\\Videos 形态',
  /^[A-Z]:\\Users\\[^\\]+\\Videos$/.test(paths?.videos || ''), paths?.videos || '')

console.log('\n=== B. 端到端：这一步产出的目录能不能让设置页显示对 ===')
/*
 * 这一节复现 App.vue 里 resolveAutoSaveTarget() 的算法 ——
 * 它决定了设置页那行字是「C:\Users\...\Videos」还是「未确定」。
 */
const resolved = resolveSaveDir({
  hostVideoDir: paths?.videos || '',
  configuredDir: '',
  platform: bridge.getPlatform()
})
console.log('  解析结果：', JSON.stringify(resolved))
check('**解析出的目录非空**（空就是用户看到的「未确定」）', resolved.dir !== '', resolved.dir)
check('来源标为 host（系统给的，不是用户选的）', resolved.source === 'host', resolved.source)
check('解析出的目录就是宿主给的 videos', resolved.dir === REAL_PATHS.videos, resolved.dir)
check('展示名是「视频」（Windows）', resolved.label === '视频', resolved.label)

const finalPath = buildSavePath(resolved.dir, '录屏-全屏-20260101-120000.webm', resolved.subfolder)
console.log('  最终落盘路径：', finalPath)
check('最终落盘路径落在 <videos>\\\\录屏\\\\ 下',
  finalPath === 'C:\\Users\\77073\\Videos\\录屏\\录屏-全屏-20260101-120000.webm', finalPath)

console.log('\n=== C. 反证：宿主不给目录时，插件确实会显示「未确定」 ===')
/*
 * 这条反证很重要：它证明「未确定」这个文案**真的只会在宿主不给时出现**。
 * 如果反证也拿到目录，说明插件有别的来源，那前面的结论就不成立。
 */
{
  const saved = globalThis.window.toolzen
  globalThis.window.toolzen = { getPlatform: () => 'win32' }
  try {
    const bare = createBridge({ pluginCode: 'x', permissions: ['file:write'] })
    check('老宿主下 hasStandardPaths 为 false', bare.hasStandardPaths === false, String(bare.hasStandardPaths))
    const empty = await bare.getStandardPaths()
    check('getStandardPaths 回 null（不抛异常）', empty === null, JSON.stringify(empty))
    const fallback = resolveSaveDir({ hostVideoDir: '', configuredDir: '', platform: 'win32' })
    check('**没有目录时 dir 为空** → 设置页才会显示「未确定」', fallback.dir === '', JSON.stringify(fallback))
    check('没有目录时来源标为 none', fallback.source === 'none', fallback.source)
  } finally {
    globalThis.window.toolzen = saved
  }
}

console.log('\n=== D. 授权：自动保存前补 grant 这条路通不通 ===')
calls.length = 0
const granted = await bridge.grantPath([REAL_PATHS.videos])
check('grantPath 返回 true', granted === true, String(granted))
check('真的调到了宿主的 fileGrant',
  calls.some((c) => c.m === 'grant' && (c.paths || []).includes(REAL_PATHS.videos)), JSON.stringify(calls))

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
