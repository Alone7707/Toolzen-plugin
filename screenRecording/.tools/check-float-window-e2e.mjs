/*
 * 回归：置顶悬浮窗必须能**从主窗口**开出来、推状态、关掉。
 *
 * ── 为什么必须有这一套 ────────────────────────────────────────────────
 * 宿主自带的 pluginFloatWindowSmoke 在开窗前**手动**给探针登记了一份插件上下文
 * （`pluginWindowContexts.set(smokeContentsId, {...})`），而**主窗体从来没有这份登记**
 * （那张表只装独立窗口与悬浮窗）。于是它全绿，真实客户端里却必然抛「无效的插件编码」：
 *
 *   main：resolvePluginWindowRequest(senderId, null)      ← payload 被丢掉
 *   renderer：open/close/post 都没带 pluginCode           ← 与 detachWindow 不一致
 *
 * 也就是「测试自己搭了脚手架，于是测不出脚手架缺失」。这套断言不搭任何脚手架：
 * 用真实 Electron 客户端 + 真插件 + 真数据文件，走真实 IPC。
 *
 * ── 三个必须交代的坑（都踩过）────────────────────────────────────────
 * ① 要在启动后**立刻**做。临时数据目录里的 serverToken 是假的，异步的 profile 刷新
 *    一失败就走 normalizeUnauthenticatedPluginState()，把 devPlugins 清空并
 *    setDevPluginRoots([])，之后插件入口就 404。启动那一刻插件是真的登记着的。
 * ② **不需要先打开插件页**。悬浮窗加载的是插件产物本身，与主窗口里挂没挂插件页无关。
 * ③ 悬浮窗那个 CDP 目标**连不上**（无边框 + focusable:false + showInactive 的窗口
 *    `Runtime.enable` 会超时）。那是自检工具的限制，所以这里只断言「窗口真被建出来」；
 *    「那一侧渲染出了控制条」由 check-recording-control.mjs（54 项，含宿主真实 DOM 链）
 *    与宿主烟测的 floatEntryLoaded / contextIsFloat 覆盖。
 *
 * 用法：node .tools/check-float-window-e2e.mjs
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

const REPO = process.env.TOOLZEN_REPO || 'C:/Work/AToolBox'
const APP_DIR = join(REPO, 'desktop-client')
const EXE = process.env.TOOLZEN_EXE
  || join(REPO, 'node_modules/.pnpm/electron@43.4.1/node_modules/electron/dist/electron.exe')
const PORT = Number(process.env.E2E_PORT || 9413)
const PLUGIN_DIST = process.cwd() + '/dist'
const PLUGIN_CODE = 'screen_recorder'

if (!existsSync(EXE)) {
  console.log(`跳过：找不到 Electron 可执行文件 ${EXE}`)
  console.log('（用 TOOLZEN_EXE 指定，或先在本机跑一次客户端构建）')
  process.exit(0)
}
if (!existsSync(join(PLUGIN_DIST, 'index.js'))) {
  console.log('跳过：dist/index.js 不存在，请先构建插件')
  process.exit(0)
}

const dir = mkdtempSync(join(tmpdir(), 'float-e2e-'))
const dataPath = join(dir, 'toolzen-data.json')
const userData = join(dir, 'user-data')

writeFileSync(dataPath, JSON.stringify({
  // serverToken 必须有：账号以服务端为准，缺令牌会被当成未登录而清空插件。
  settings: { theme: 'dark', shortcut: 'Control+Alt+K', sessionResetSeconds: 30, serverToken: 'float-e2e-token' },
  currentUserId: 1,
  users: [{ id: 1, username: 'float_e2e', nickname: '悬浮窗验证', email: 'float@e2e.test', role: 'admin', createdAt: new Date().toISOString() }],
  plugins: [],
  devPlugins: [{
    code: PLUGIN_CODE,
    name: '屏幕录制',
    version: '1.5.1',
    description: 'e2e',
    directory: PLUGIN_DIST,
    entryFile: 'index.js',
    keywords: [PLUGIN_CODE],
    permissions: ['screen:capture', 'file:dialog', 'file:read', 'clipboard:write'],
    config: { defaultMode: 'fullscreen', countdown: 3, fps: 30, quality: 'high' },
    revision: 1,
    addedAt: new Date().toISOString(),
    available: true
  }]
}))

/** 等主窗口那个 page 目标。 */
async function waitForMainTarget(timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const targets = await res.json()
      const page = targets.find((t) => t.type === 'page' && /index\.html/.test(t.url || ''))
      if (page?.webSocketDebuggerUrl) return page
    } catch { /* 还没起来 */ }
    await new Promise((r) => setTimeout(r, 300))
  }
  return null
}

/** 连一个 CDP 目标。 */
async function attach(wsUrl, timeoutMs = 30000) {
  const ws = new WebSocket(wsUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WS 失败')) })
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); p.resolve(m.result) }
  }
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    id += 1
    const mid = id
    const timer = setTimeout(() => { pending.delete(mid); reject(new Error(`CDP 超时 ${method}`)) }, timeoutMs)
    pending.set(mid, { resolve: (v) => { clearTimeout(timer); resolve(v) } })
    ws.send(JSON.stringify({ id: mid, method, params }))
  })
  await send('Runtime.enable')
  const ev = async (expr) => {
    const out = await send('Runtime.evaluate', {
      expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true
    })
    if (out.exceptionDetails) throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text)
    return out.result.value
  }
  return { ev, close: () => { try { ws.close() } catch { /* 忽略 */ } } }
}

/** 当前有没有 window=float 那个目标。 */
async function hasFloatTarget() {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
    const targets = await res.json()
    return targets.some((t) => t.type === 'page' && /window=float/.test(t.url || ''))
  } catch {
    return false
  }
}

const child = spawn(EXE, ['.', `--remote-debugging-port=${PORT}`, `--user-data-dir=${userData}`], {
  cwd: APP_DIR,
  env: { ...process.env, TOOLZEN_DATA_PATH: dataPath },
  stdio: ['ignore', 'pipe', 'pipe']
})
const mainLog = []
child.stdout.on('data', (b) => mainLog.push(String(b)))
child.stderr.on('data', (b) => mainLog.push(String(b)))

try {
  const page = await waitForMainTarget()
  if (!page) throw new Error('客户端没起来（CDP 端点超时）')
  const main = await attach(page.webSocketDebuggerUrl)
  console.log('主窗口：', page.url)

  // ---- 前置：preload 桥就绪 ----
  let bridgeReady = false
  for (let i = 0; i < 60; i++) {
    bridgeReady = await main.ev(`return typeof window.toolzen?.openPluginFloatWindow === 'function'`)
    if (bridgeReady) break
    await new Promise((r) => setTimeout(r, 300))
  }
  check('preload 暴露了 openPluginFloatWindow', bridgeReady)
  if (!bridgeReady) throw new Error('preload 桥没就绪')

  const reg = await main.ev(`
    const data = await window.toolzen.getData()
    const rec = (data.plugins || []).find(p => p.code === ${JSON.stringify(PLUGIN_CODE)})
    return { hasRecorder: !!rec, entry: rec ? String(rec.entry) : '' }
  `)
  check('插件已登记进宿主（拿到入口地址）', reg.hasRecorder && !!reg.entry, reg.entry.slice(0, 60))
  if (!reg.hasRecorder) throw new Error('插件没登记上，无法验证')

  /*
   * ---- 核心三步：open → post → close，**在一次调用里做完** ----
   *
   * 为什么必须原子：临时数据目录里的 serverToken 是假的，宿主异步的资料刷新一失败
   * 就会走 normalizeUnauthenticatedPluginState() → 清空非内置插件 → 插件页卸载 →
   * 兜底 closeAllPluginFloatWindows()。实测这个清理**几百毫秒内**就会发生，
   * 拆成三次 CDP 往返会被它插进来（踩过：第二次 open 报「插件不存在或已卸载」）。
   *
   * 一次调用里三步之间只隔 IPC 往返（远快于一次网络刷新），所以竞态窗口可以忽略。
   * 这三步正好对应修复的三个点：开不出来 / 计时推不过去 / 关不掉。
   */
  const flow = await main.ev(`
    const out = {}
    try {
      out.opened = await window.toolzen.openPluginFloatWindow({ width: 392, height: 60, pluginCode: ${JSON.stringify(PLUGIN_CODE)} })
    } catch (e) { out.openError = String(e && e.message) }
    try {
      out.posted = await window.toolzen.postPluginFloatMessage({ pluginCode: ${JSON.stringify(PLUGIN_CODE)}, type: 'state', elapsed: 4321 })
    } catch (e) { out.postError = String(e && e.message) }
    try {
      out.closed = await window.toolzen.closePluginFloatWindow({ pluginCode: ${JSON.stringify(PLUGIN_CODE)} })
    } catch (e) { out.closeError = String(e && e.message) }
    return out
  `)
  console.log('  三步结果：', JSON.stringify(flow))

  check('从主窗口开悬浮窗成功（修复前抛「无效的插件编码」）',
    flow.opened === true, flow.openError || String(flow.opened))
  check('主窗口能把状态推给悬浮窗（修复前静默失败，计时停在 00:00）',
    flow.posted === true, flow.postError || String(flow.posted))
  check('主窗口能关掉悬浮窗（修复前静默回 false，控制器永久留在桌面上）',
    flow.closed === true, flow.closeError || String(flow.closed))

  // ---- 关闭后窗口真的消失 ----
  let stillThere = true
  for (let i = 0; i < 25; i++) {
    stillThere = await hasFloatTarget()
    if (!stillThere) break
    await new Promise((r) => setTimeout(r, 300))
  }
  check('关闭后窗口真的消失（它不在任务栏，漏关就永久留在屏幕上）', stillThere === false)

  main.close()
} catch (error) {
  check('端到端流程未抛异常', false, error.message)
  const tail = mainLog.join('').split('\n').slice(-12).map((l) => '    ' + l).join('\n')
  if (tail.trim()) console.log('  主进程输出（尾部）：\n' + tail)
} finally {
  try { child.kill() } catch { /* 忽略 */ }
  await new Promise((r) => setTimeout(r, 1200))
  try { rmSync(dir, { recursive: true, force: true }) } catch { /* 忽略 */ }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
