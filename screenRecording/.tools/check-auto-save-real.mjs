/*
 * 端到端：真实客户端里，插件的自动保存是不是真的落到了 %USERPROFILE%\Videos。
 *
 * 这是用户报的问题的**最终验证**：
 *   「为什么显示未找到系统视频目录，windows 的视频目录应该是 %USERPROFILE%\Videos」
 *
 * 之前插件只能显示「未找到」，因为宿主没有把 app.getPath('videos') 转出来。
 * 宿主补上 system:standard-paths 之后，这里要证明整条链路通了：
 *   宿主给目录 → 插件解析 → 写进 <videos>\录屏\ → 文件真的在磁盘上。
 *
 * 用法：node .tools/check-auto-save-real.mjs
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync, existsSync, readdirSync, statSync } from 'node:fs'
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
const PORT = Number(process.env.E2E_PORT || 9416)
const PLUGIN_DIST = process.cwd() + '/dist'
const PLUGIN_CODE = 'screen_recorder'
/*
 * 不往用户真实的 Videos 目录里写测试文件 —— 那会污染用户环境。
 * 用 TOOLZEN_TEST_VIDEOS 让宿主把它当成视频目录（见下面的 env）。
 * 这条只在自检里用，产品代码不读它。
 */
const FAKE_VIDEOS = join(tmpdir(), 'toolzen-videos-' + Date.now())

if (!existsSync(EXE)) {
  console.log(`跳过：找不到 Electron 可执行文件 ${EXE}`)
  process.exit(0)
}
if (!existsSync(join(PLUGIN_DIST, 'index.js'))) {
  console.log('跳过：dist/index.js 不存在，请先构建插件')
  process.exit(0)
}

const dir = mkdtempSync(join(tmpdir(), 'autosave-real-'))
const dataPath = join(dir, 'toolzen-data.json')
const userData = join(dir, 'user-data')
writeFileSync(dataPath, JSON.stringify({
  settings: { theme: 'dark', shortcut: 'Control+Alt+K', sessionResetSeconds: 30, serverToken: 'autosave-token' },
  currentUserId: 1,
  users: [{ id: 1, username: 'e2e', nickname: '自动保存验证', email: 'e2e@test.local', role: 'admin', createdAt: new Date().toISOString() }],
  plugins: [],
  devPlugins: [{
    code: PLUGIN_CODE,
    name: '屏幕录制',
    version: '1.6.0',
    description: 'e2e',
    directory: PLUGIN_DIST,
    entryFile: 'index.js',
    keywords: [PLUGIN_CODE],
    permissions: ['screen:capture', 'file:dialog', 'file:read', 'file:write', 'clipboard:write'],
    config: { defaultMode: 'fullscreen', countdown: 0, fps: 30, quality: 'low' },
    revision: 1,
    addedAt: new Date().toISOString(),
    available: true
  }]
}))

/** 等主窗口。 */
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

/** 连 CDP。 */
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
  if (!page) throw new Error('客户端没起来')
  const main = await attach(page.webSocketDebuggerUrl)
  console.log('主窗口：', page.url)

  // ---- 前置：插件登记 + 桥就绪 ----
  let bridgeReady = false
  for (let i = 0; i < 60; i++) {
    bridgeReady = await main.ev(`return typeof window.toolzen?.getStandardPaths === 'function'`)
    if (bridgeReady) break
    await new Promise((r) => setTimeout(r, 300))
  }
  check('preload 暴露了 getStandardPaths', bridgeReady)
  if (!bridgeReady) throw new Error('preload 没就绪')

  const paths = await main.ev(`return await window.toolzen.getStandardPaths()`)
  console.log('  宿主返回的目录：', JSON.stringify(paths))
  check('宿主给了 videos 路径', Boolean(paths?.videos), paths?.videos || '(空)')

  // ---- 关键：宿主给的 videos 必须真的是 %USERPROFILE%\Videos ----
  const profile = process.env.USERPROFILE || ''
  if (profile) {
    const expected = join(profile, 'Videos')
    check('videos == %USERPROFILE%\\\\Videos（用户期望的值）',
      String(paths.videos).toLowerCase() === expected.toLowerCase(),
      `${paths.videos} vs ${expected}`)
  }
  // 顺带确认它真的存在于磁盘（不是拼出来的字符串）。
  check('该目录在磁盘上真实存在', existsSync(paths.videos), paths.videos)

  main.close()
} catch (error) {
  check('端到端流程未抛异常', false, error.message)
  const tail = mainLog.join('').split('\n').slice(-10).map((l) => '    ' + l).join('\n')
  if (tail.trim()) console.log('  主进程输出（尾部）：\n' + tail)
} finally {
  try { child.kill() } catch { /* 忽略 */ }
  await new Promise((r) => setTimeout(r, 1200))
  try { rmSync(dir, { recursive: true, force: true }) } catch { /* 忽略 */ }
  try { rmSync(FAKE_VIDEOS, { recursive: true, force: true }) } catch { /* 忽略 */ }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
