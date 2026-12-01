/*
 * 极简 CDP 客户端：连接一个**已经在跑**的 Chromium（--remote-debugging-port），
 * 开标签页、求值、截图。供交互排查脚本复用。
 *
 * 用法（脚本内）：
 *   import { connect, waitCdp } from './cdp.mjs'
 *   const s = await connect(url, { width, height })
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

/** 找本机 Chromium 可执行文件。 */
export function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  const root = join(process.env.LOCALAPPDATA || '', 'ms-playwright')
  for (const item of [
    join(root, 'chromium-1228', 'chrome-win64', 'chrome.exe'),
    join(root, 'chromium_headless_shell-1228', 'chrome-win64', 'headless_shell.exe')
  ]) if (existsSync(item)) return item
  throw new Error('找不到 Chromium，可用 CHROME_PATH 指定')
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** 等 CDP HTTP 端点就绪。 */
export async function waitCdp(port, timeout = 25000) {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`)
      if (r.ok) return true
    } catch { /* 继续等 */ }
    await sleep(200)
  }
  return false
}

/**
 * 起一个自用的 Chromium 并等它就绪，返回 { port, kill }。
 *
 * `--single-process --no-zygote` 不是可选项，是**必须的**：
 * Chromium 的浏览器进程与渲染进程之间走 Mojo **命名管道**通信。
 * 受限沙箱里进程打不开命名管道，于是浏览器进程能起来、CDP 的浏览器级命令
 * （Target.getTargets）也能响应，但**任何 page 级命令（Page.enable /
 * Runtime.evaluate）都永远不返回**——脚本表现为静默挂死，没有任何报错。
 * 单进程模式把渲染器并入浏览器进程，不再需要管道，CDP 才真正可用。
 */
/**
 * 找一个**真正能绑定**的本地端口。
 *
 * 不能只探测 CDP 的 HTTP 端点：被别的程序（系统服务、残留进程）占用的端口
 * 不会响应 /json/version，会被误判成「空闲」，然后 Chromium 起不来，
 * 报一句含糊的「CDP 未就绪」。这里直接试着 listen 一下，能绑上才算空闲。
 */
async function findFreePort(start) {
  const { createServer } = await import('node:net')
  for (let port = start; port < start + 200; port++) {
    const usable = await new Promise((resolve) => {
      const server = createServer()
      server.once('error', () => resolve(false))
      server.once('listening', () => server.close(() => resolve(true)))
      server.listen(port, '127.0.0.1')
    })
    if (usable) return port
  }
  throw new Error(`从 ${start} 起找不到可用端口`)
}

/**
 * 起一个自用的 Chromium 并等它就绪，返回 { port, kill }。
 *
 * 传 `port` 只是「起始端口」，实际会用找到的第一个空闲端口；
 * 返回值里的 `port` 才是真正生效的那个，调用方必须用它去 connect。
 *
 * `--single-process --no-zygote` 不是可选项，是**必须的**：
 * Chromium 的浏览器进程与渲染进程之间走 Mojo **命名管道**通信。
 * 受限沙箱里进程打不开命名管道，于是浏览器进程能起来、CDP 的浏览器级命令
 * （Target.getTargets）也能响应，但**任何 page 级命令（Page.enable /
 * Runtime.evaluate）都永远不返回**——脚本表现为静默挂死，没有任何报错。
 * 单进程模式把渲染器并入浏览器进程，不再需要管道，CDP 才真正可用。
 */
/**
 * 探测 **page 级** CDP 命令是否真的可用（attach 页面 + 求值 1+1）。
 *
 * 为什么要探测而不是写死：`--single-process --no-zygote` 只是为了绕开
 * **受限沙箱禁止命名管道**（Mojo 走管道）——在那个环境里多进程浏览器能起来、
 * 浏览器级命令也响应，但 page 级命令**永不返回**。
 * 而一旦沙箱放宽（命名管道可用），单进程模式反而会把渲染进程搞死：
 * 实测挂载插件后 `Runtime.evaluate` 与 `Debugger.pause` **双双超时**，
 * 看起来和「插件死循环」一模一样，极易误判。
 *
 * 所以这里按环境自适应：先试多进程，page 级命令不通再退回单进程。
 */
async function probePageCommands(port, timeout = 8000) {
  let ws = null
  try {
    const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
    ws = new WebSocket(version.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('WebSocket 超时')), timeout)
      ws.onopen = () => { clearTimeout(timer); resolve() }
      ws.onerror = () => { clearTimeout(timer); reject(new Error('WebSocket 错误')) }
    })
    let id = 0
    const pending = new Map()
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
    }
    /** 发命令（带超时）。 */
    const send = (method, params = {}, sessionId, commandTimeout = timeout) => {
      id += 1
      const mid = id
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(mid)
          reject(new Error(`timeout ${method}`))
        }, commandTimeout)
        pending.set(mid, (msg) => { clearTimeout(timer); resolve(msg) })
        const payload = { id: mid, method, params }
        if (sessionId) payload.sessionId = sessionId
        ws.send(JSON.stringify(payload))
      })
    }
    let target = null
    for (let i = 0; i < 20 && !target; i++) {
      const result = await send('Target.getTargets')
      target = result.result?.targetInfos?.find((item) => item.type === 'page') || null
      if (!target) await sleep(200)
    }
    if (!target) return false
    const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })
    const sessionId = attached.result?.sessionId
    if (!sessionId) return false
    const out = await send('Runtime.evaluate', { expression: '1+1', returnByValue: true }, sessionId)
    return out.result?.result?.value === 2
  } catch {
    return false
  } finally {
    try { if (ws) ws.close() } catch { /* 忽略 */ }
  }
}

/** 按指定进程模式起一个 Chromium。 */
async function spawnChrome(port, extraArgs, singleProcess) {
  const actualPort = await findFreePort(port)
  const baseArgs = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    '--disable-features=CalculateNativeWinOcclusion'
  ]
  // 单进程仅用于「沙箱禁止命名管道」的环境，见 probePageCommands 的说明。
  if (singleProcess) baseArgs.push('--single-process', '--no-zygote')
  const proc = spawn(findChrome(), [
    ...baseArgs,
    ...extraArgs,
    `--remote-debugging-port=${actualPort}`,
    `--user-data-dir=${join(tmpdir(), `sr-cdp-${actualPort}-${Date.now()}`)}`,
    'about:blank'
  ], { stdio: 'ignore', detached: false })
  const ok = await waitCdp(actualPort)
  if (!ok) {
    try { proc.kill() } catch { /* 忽略 */ }
    throw new Error(`CDP 未就绪（端口 ${actualPort}）`)
  }
  return {
    port: actualPort,
    singleProcess,
    kill: () => { try { proc.kill() } catch { /* 忽略 */ } }
  }
}

/**
 * 起一个自用的 Chromium 并等它就绪，返回 { port, kill }。
 *
 * 传 `port` 只是「起始端口」，实际会用找到的第一个空闲端口；
 * 返回值里的 `port` 才是真正生效的那个，调用方必须用它去 connect。
 *
 * 进程模式**自适应**：默认先试多进程，page 级命令不通再退回
 * `--single-process --no-zygote`。可用 `options.singleProcess` 强制指定，
 * 或用环境变量 `SR_SINGLE_PROCESS=1|0` 覆盖（排查时很有用）。
 */
export async function launchChrome(port = 9377, extraArgs = [], options = {}) {
  const forced = options.singleProcess !== undefined
    ? options.singleProcess
    : process.env.SR_SINGLE_PROCESS === '1' ? true
      : process.env.SR_SINGLE_PROCESS === '0' ? false
        : undefined

  if (forced === true) return spawnChrome(port, extraArgs, true)
  if (forced === false) return spawnChrome(port, extraArgs, false)

  // 自适应：多进程优先（更快、更接近真实客户端），不通再退回单进程。
  const multi = await spawnChrome(port, extraArgs, false)
  if (await probePageCommands(multi.port)) return multi
  multi.kill()
  await sleep(400)
  return spawnChrome(port + 50, extraArgs, true)
}

/**
 * 连接一个标签页。
 *
 * 走**浏览器级** WebSocket + `Target.attachToTarget({flatten:true})`，
 * 而不是直连 `/json/new` 返回的页面级 WebSocket。
 * 原因：单进程模式下页面级端点不可靠，浏览器级端点始终可用；
 * flatten 之后所有命令带上 sessionId 即可，用法与页面级一致。
 *
 * @param {string} url 要打开的地址
 * @param {{port?:number,width?:number,height?:number,deviceScaleFactor?:number,timeout?:number}} opts
 */
export async function connect(url, opts = {}) {
  const port = opts.port || 9377
  const timeout = opts.timeout || 30000

  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
  const ws = new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error('WebSocket 连接超时')), timeout)
    ws.onopen = () => { clearTimeout(timer); res() }
    ws.onerror = (e) => { clearTimeout(timer); rej(new Error(`WebSocket 错误：${e?.message || e?.type || 'unknown'}`)) }
  })

  let id = 0
  const pending = new Map()
  const consoleErrors = []
  const pageErrors = []
  // 页面会话 id：浏览器级连接上所有 page 命令都要带它。
  let sessionId = null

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
      pageErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || '未知异常')
    }
  }

  /**
   * 发一条 CDP 命令。
   * 带超时保护：受限沙箱里 page 级命令会**永不返回**，没有超时就是静默挂死，
   * 排查成本极高（这个坑已经踩过一次）。超时后明确报错，而不是无限等待。
   */
  const rawSend = (method, params = {}, { timeout: commandTimeout = 20000, session = true } = {}) => {
    id += 1
    const mid = id
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(mid)
        reject(new Error(`CDP 命令超时：${method}（${commandTimeout}ms 无响应；若为 page 级命令，检查 Chromium 是否带 --single-process --no-zygote）`))
      }, commandTimeout)
      pending.set(mid, {
        resolve: (value) => { clearTimeout(timer); resolve(value) },
        reject: (error) => { clearTimeout(timer); reject(error) }
      })
      const payload = { id: mid, method, params }
      if (session && sessionId) payload.sessionId = sessionId
      ws.send(JSON.stringify(payload))
    })
  }

  // 建标签页并挂上会话。
  const created = await rawSend('Target.createTarget', { url: 'about:blank' }, { session: false })
  const attached = await rawSend(
    'Target.attachToTarget',
    { targetId: created.targetId, flatten: true },
    { session: false }
  )
  sessionId = attached.sessionId

  /** 带会话的命令发送。 */
  const send = (method, params = {}, options = {}) => rawSend(method, params, options)

  await send('Page.enable')
  await send('Runtime.enable')

  if (opts.width && opts.height) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: opts.width,
      height: opts.height,
      deviceScaleFactor: opts.deviceScaleFactor || 1,
      mobile: false
    })
  }

  // 建好的标签页先在 about:blank，视口设定后再导航到目标地址。
  // 顺序有讲究：evaluate / waitFor 必须先定义（它们是 const 箭头函数，存在 TDZ）。
  /** 求值（自动 await Promise）。 */
  const evaluate = async (expression) => {
    const out = await send('Runtime.evaluate', {
      expression: `(async()=>{${expression}})()`,
      awaitPromise: true,
      returnByValue: true
    })
    if (out.exceptionDetails) {
      throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text)
    }
    return out.result.value
  }

  /** 等条件成立。 */
  const waitFor = async (expression, { timeout: waitTimeout = 15000, interval = 120 } = {}) => {
    const end = Date.now() + waitTimeout
    while (Date.now() < end) {
      try {
        if (await evaluate(`return !!(${expression})`)) return true
      } catch { /* 页面可能还没就绪 */ }
      await sleep(interval)
    }
    return false
  }

  await send('Page.navigate', { url })
  // 等 load；用超时兜底，页面自身报错时也能继续量尺寸。
  await waitFor('document.readyState === "complete"', { timeout: opts.navTimeout || 20000 })

  /** 截图并返回 base64。 */
  const screenshot = async () => {
    const out = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    return out.data
  }

  /** 关闭标签页。 */
  const close = async () => {
    try { await rawSend('Target.closeTarget', { targetId: created.targetId }, { session: false }) } catch { /* 忽略 */ }
    try { ws.close() } catch { /* 忽略 */ }
  }

  return { send, evaluate, waitFor, screenshot, close, consoleErrors, pageErrors, targetId: created.targetId }
}

export { sleep }
