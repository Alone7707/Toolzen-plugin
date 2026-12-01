/*
 * 交互调试：打开自检页，按步骤驱动界面并 dump 关键内部状态。
 * 用法：node .tools/debug.mjs [场景]
 *   场景：region（选区尺寸异常）| record（录制进不去）| all（默认）
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const BASE = process.env.HARNESS_URL || 'http://127.0.0.1:4599/.tools/harness/index.html'
const SCENE = process.argv[2] || 'all'

/** 找到 Chromium。 */
function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  const root = join(process.env.LOCALAPPDATA || '', 'ms-playwright')
  for (const item of [
    join(root, 'chromium-1228', 'chrome-win64', 'chrome.exe'),
    join(root, 'chromium_headless_shell-1228', 'chrome-win64', 'headless_shell.exe')
  ]) if (existsSync(item)) return item
  throw new Error('找不到 Chromium')
}

const PORT = 9344
const chrome = spawn(findChrome(), [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--autoplay-policy=no-user-gesture-required',
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(tmpdir(), `sr-dbg-${Date.now()}`)}`,
  'about:blank'
], { stdio: 'ignore' })

/** 等待 CDP 就绪。 */
async function waitCdp(timeout = 20000) {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`)
      if (r.ok) return
    } catch { /* 继续等 */ }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error('CDP 未就绪')
}

/** 开标签页。 */
async function open(url) {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })
  const t = await r.json()
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map()
  const logs = []
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id)
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result)
    } else if (m.method === 'Runtime.consoleAPICalled') {
      logs.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
    } else if (m.method === 'Runtime.exceptionThrown') {
      logs.push('EXCEPTION: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
    }
  }
  /** 发命令。 */
  const send = (method, params = {}) => {
    id += 1
    const mid = id
    return new Promise((res, rej) => { pending.set(mid, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: mid, method, params })) })
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Log.enable')
  return { send, logs }
}

/** 求值。 */
async function ev(s, expr) {
  const r = await s.send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
  return r.result.value
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

try {
  await waitCdp()
  const s = await open(BASE)
  await s.send('Emulation.setDeviceMetricsOverride', { width: 1398, height: 950, deviceScaleFactor: 1, mobile: false })
  await wait(2600)

  if (SCENE === 'region' || SCENE === 'all') {
    console.log('\n===== 场景：区域选区尺寸 =====')
    await ev(s, `document.querySelectorAll('.tab')[2].click(); return true`)
    await wait(2000)
    const info = await ev(s, `
      const stage = document.querySelector('.stage')
      const shade = document.querySelector('.shade')
      const sr = stage.getBoundingClientRect()
      const content = document.querySelector('.content').getBoundingClientRect()
      const overlay = document.querySelector('.region')?.getBoundingClientRect()
      return {
        stageRect: { w: Math.round(sr.width), h: Math.round(sr.height) },
        contentRect: { w: Math.round(content.width), h: Math.round(content.height) },
        overlayRect: overlay ? { w: Math.round(overlay.width), h: Math.round(overlay.height) } : null,
        shadeRect: shade ? { w: Math.round(shade.getBoundingClientRect().width), h: Math.round(shade.getBoundingClientRect().height) } : null,
        sizeText: document.querySelector('.size')?.textContent.trim(),
        videoW: document.querySelector('.stage video')?.videoWidth || 0,
        videoH: document.querySelector('.stage video')?.videoHeight || 0,
        stageHTML: stage.className
      }
    `)
    console.log(JSON.stringify(info, null, 2))
    console.log('控制台:', s.logs.slice(-8))
  }

  if (SCENE === 'record' || SCENE === 'all') {
    console.log('\n===== 场景：录制流程 =====')
    await ev(s, `document.querySelectorAll('.tab')[0].click(); return true`)
    await wait(1600)
    const before = await ev(s, `
      return {
        stage: document.querySelector('.sr-root').dataset.stage,
        hasPreviewVideo: !!document.querySelector('.preview video'),
        videoW: document.querySelector('.preview video')?.videoWidth || 0
      }
    `)
    console.log('点击前:', JSON.stringify(before))

    await ev(s, `document.querySelector('.start').click(); return true`)
    await wait(4600)
    const after = await ev(s, `
      return {
        stage: document.querySelector('.sr-root').dataset.stage,
        notice: document.querySelector('.notice-text')?.textContent.trim() || '',
        hasBar: !!document.querySelector('.rec-bar'),
        hasCountdown: !!document.querySelector('.countdown')
      }
    `)
    console.log('倒计时结束后:', JSON.stringify(after, null, 2))
    console.log('控制台:', s.logs.slice(-12))
  }

  await s.send('Page.close')
} catch (error) {
  console.error('调试失败：', error?.message || error)
} finally {
  try { chrome.kill() } catch { /* 忽略 */ }
}
process.exit(0)
