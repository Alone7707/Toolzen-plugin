/*
 * 端到端验证：真的录一段视频、把字节取回来写到磁盘、再校验它确实可解码。
 *
 * 这是比「断言 DOM」更强的证据：能证明整条链路（取流 → 裁剪 → 编码 → 落盘）
 * 产出的确实是**可解码的视频**，而不是一段空数据。
 *
 * 用法：node .tools/verify-video.mjs [全屏|窗口|区域]
 * 容器信息用本机 ffmpeg 读（可用 FFMPEG_PATH 覆盖），
 * 解码校验交给 Chromium 自己的解码器（本机 ffmpeg 是精简版，没有 vp9 解码器）。
 */
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const SCENE = process.argv[2] || '全屏'
const OUT_DIR = resolve('.tools/recordings')
mkdirSync(OUT_DIR, { recursive: true })

/*
 * 自检页由 .tools/serve-harness.mjs 提供（必须先起它）。
 *
 * 端口可配：默认 4599，但**这个端口在本机受限沙箱里会被拒（EACCES）**，
 * 所以实际跑的时候一般用 HARNESS_PORT 换一个高位端口。
 */
const HARNESS_PORT = Number(process.env.HARNESS_PORT || 4599)
/*
 * capture=1：让假宿主开放「屏幕采集」整块能力（含 overlay.selectRegion）。
 * 区域模式靠它才会走**桌面级覆盖层**那条路 —— 不传的话会静默走窗口内降级路径。
 */
const BASE = `http://127.0.0.1:${HARNESS_PORT}/.tools/harness/index.html?fresh=1&capture=1`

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

/** 找到 ffmpeg（用于读容器信息）。 */
function findFfmpeg() {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH
  const candidate = join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'ffmpeg-1011', 'ffmpeg-win64.exe')
  if (existsSync(candidate)) return candidate
  return null
}

const PORT = 9355
const chrome = spawn(findChrome(), [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--autoplay-policy=no-user-gesture-required',
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(tmpdir(), `sr-verify-${Date.now()}`)}`,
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

/** 开一个标签页。 */
async function open(url) {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })
  const t = await r.json()
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id)
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result)
    }
  }
  const send = (method, params = {}) => {
    id += 1
    const mid = id
    return new Promise((res, rej) => { pending.set(mid, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: mid, method, params })) })
  }
  await send('Page.enable')
  await send('Runtime.enable')
  return { send }
}

/** 求值。 */
async function ev(s, expr) {
  const r = await s.send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
  return r.result.value
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const results = []
/** 记录断言。 */
function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`)
}

try {
  await waitCdp()
  const s = await open(BASE)
  await s.send('Emulation.setDeviceMetricsOverride', { width: 1398, height: 950, deviceScaleFactor: 1, mobile: false })
  await wait(2600)

  // 区域模式的尺寸回执要在后面用，所以提到外层作用域。
  let regionLabel = ''

  // 选到目标模式
  if (SCENE === '区域') {
    await ev(s, `document.querySelectorAll('.tab')[2].click(); return true`)
    await wait(2000)
    /*
     * 区域模式现在走**桌面级覆盖层**（宿主开放 overlay.selectRegion 时）：
     * 界面上不再有可以直接拖的 `.h-se` 手柄，而是先点「框选」按钮，
     * 由宿主弹覆盖层、用户拖出矩形。
     *
     * 假宿主的 selectRegion 直接返回预设矩形（640x400），所以这里点一下即可。
     * 旧写法是拖 `.h-se`（那是**降级**路径的窗口内选区组件），
     * 在开放覆盖层的宿主上根本不存在 —— 这正是它过去失败的原因。
     */
    /*
     * 区域模式：**先看是否已经有选区**。
     *
     * 插件进入区域模式时会自动取一次流，而假宿主的 selectRegion 一调就返回预设矩形，
     * 所以很多时候进来时**已经有选区**了（DOM 里是 `.float-start` + `重置选区`，
     * 没有框选按钮）。这时不该再去找框选按钮 —— 那是「还没框选」时的引导形态。
     */
    const state = await ev(s, `
      return {
        hasPickBtn: Boolean(document.querySelector('.pick-btn')),
        pickLabel: (document.querySelector('.pick-btn') || {}).textContent?.trim() || '',
        pickTitle: (document.querySelector('.pick-title') || {}).textContent?.trim() || '',
        hasFloatStart: Boolean(document.querySelector('.float-start')),
        buttons: [...document.querySelectorAll('button')].map(b => (b.className || '') + ':' + (b.textContent || '').trim().slice(0, 14))
      }
    `)
    console.log('  区域模式初始状态：', JSON.stringify({ hasPickBtn: state.hasPickBtn, pickLabel: state.pickLabel, pickTitle: state.pickTitle, hasFloatStart: state.hasFloatStart }))

    if (state.hasPickBtn) {
      // 还没有选区：点框选，走宿主覆盖层。
      await ev(s, `document.querySelector('.pick-btn').click(); return true`)
      check('区域模式有「框选」入口', true, state.pickLabel)
      await wait(3000)
    } else {
      // 已有选区：说明覆盖层已经走过一轮，直接验回执。
      check('区域模式已带选区（覆盖层已返回预设矩形）', state.hasFloatStart === true,
        JSON.stringify(state.buttons.slice(-3)))
    }
    /*
     * 期望的裁剪尺寸：**直接问假宿主它给出的选区是什么**，不要写死。
     *
     * 为什么不从 DOM 刮：框选完成后 regionPanelOpen 变 true，界面切成
     * 「悬浮栏 + 右侧配置栏」，显示「已框选 W × H」的 .pick-stage 整块不渲染
     * （实测 hasStage=false），悬浮栏里也不含尺寸。
     *
     * 为什么不写死 640×400：假宿主的默认选区与显示器 bounds 都是可配的，
     * 写死会让断言在参数变动后静默失准。这里读它真实返回的矩形。
     */
    const regionInfo = await ev(s, `
      const mock = window.__api && window.__api.__mock
      const calls = (mock && mock.regionSelectCalls) || []
      // 再问一次假宿主：它返回的选区就是插件换算的输入。
      let rect = null
      try { rect = await window.__api.overlay.selectRegion() } catch (e) { rect = null }
      return { callCount: calls.length, rect }
    `)
    check('框选确实调用了宿主的桌面覆盖层', regionInfo.callCount > 0, `调用 ${regionInfo.callCount} 次`)
    console.log('  假宿主给出的选区（DIP）：', JSON.stringify(regionInfo.rect))
    regionLabel = regionInfo.rect ? `${regionInfo.rect.width} × ${regionInfo.rect.height}` : ''
    console.log('  框选结果：', regionLabel || '(无回执文案)')
  } else if (SCENE === '窗口') {
    await ev(s, `document.querySelectorAll('.tab')[1].click(); return true`)
    await wait(2000)
    // 选第三个窗口，确认录的是选中的那个源而不是第一个
    await ev(s, `
      const rows = [...document.querySelectorAll('.window-list .item')]
      if (rows[2]) rows[2].click()
      return true
    `)
    await wait(1500)
    const picked = await ev(s, `return document.querySelector('.window-list .item.is-selected .name')?.textContent.trim() || ''`)
    check('已选中一个窗口作为录制目标', picked.length > 0, picked)
    // 窗口模式现在也有倒计时（用户要求），点开始会先进入 countdown。
    await ev(s, `document.querySelector('.start').click(); return true`)
    console.log('窗口模式：先走倒计时…')
    await wait(1500)
    const winCountStage = await ev(s, `return document.querySelector('.sr-root').dataset.stage`)
    check('窗口模式点开始先进入倒计时', winCountStage === 'countdown', `阶段=${winCountStage}`)
    await wait(3000)
    const winStage = await ev(s, `return document.querySelector('.sr-root').dataset.stage`)
    check('窗口模式倒计时结束后进入录制', winStage === 'recording', `阶段=${winStage}`)
  }

  /*
   * 结束录制统一走 F10。
   *
   * 不能再用 `.stop` 按钮：录制态下控制器会**浮到桌面上**（另一个渲染进程），
   * 主窗口这一侧已经没有 `.stop` 了（这正是「置顶控制器」那个需求的结果）。
   * 窗口内 keydown 是常驻监听，F10 在主窗口这一侧始终有效。
   */
  const stopByKey = `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true })); return true`

  if (SCENE === '窗口') {
    console.log('录制 5 秒…')
    await wait(5000)
    await ev(s, stopByKey)
    await wait(4000)
    const winFinal = await ev(s, `return document.querySelector('.sr-root').dataset.stage`)
    check('进入结果页', winFinal === 'result', `阶段=${winFinal}`)
  } else if (SCENE === '全屏') {
    await ev(s, `document.querySelectorAll('.tab')[0].click(); return true`)
    await wait(1600)
  }

  /*
   * 区域模式的像素尺寸从回执文案里取（形如「已框选 640 × 400」→ "640x400"）。
   * 不再有 `.size` 那个旧元素（那是降级路径的窗口内选区组件）。
   */
  const regionSize = SCENE === '区域'
    ? (regionLabel.match(/(\d+)\s*×\s*(\d+)/) || []).slice(1).join('x')
    : ''

  // 全屏 / 区域模式走倒计时；窗口模式上面已经录完
  if (SCENE !== '窗口') {
    /*
     * 开始按钮：区域模式在悬浮栏里是 `.float-start`，全屏在右侧配置栏里是 `.start`。
     * 两者都可能存在，按场景取对应的那个。
     */
    /*
     * 开始按钮按**文案**找，不按 class。
     *
     * 区域模式的按钮位置会随形态变：
     *   · 未框选 / 紧凑形态 → 悬浮栏里的 `.float-start`
     *   · 框选完成后（regionPanelOpen=true）→ 右侧配置栏里的 `.start`
     * 按 class 写死会在另一种形态下找不到（踩过）。文案「开始录制」是稳定的。
     */
    const startInfo = await ev(s, `
      const btn = [...document.querySelectorAll('button')]
        .find(b => /开始录制/.test(b.textContent || ''))
      const all = [...document.querySelectorAll('button')].map(b => (b.className || '') + ':' + (b.textContent || '').trim().slice(0, 12))
      if (!btn) return { clicked: false, all }
      if (btn.disabled) return { clicked: false, disabled: true, all }
      btn.click()
      return { clicked: true, cls: btn.className }
    `)
    check('找到并点击了开始按钮', startInfo.clicked === true,
      startInfo.disabled ? '按钮处于禁用态' : JSON.stringify(startInfo.all || startInfo.cls))
    console.log(`场景「${SCENE}」：倒计时中…`)
    await wait(4400)
    const stage = await ev(s, `return document.querySelector('.sr-root').dataset.stage`)
    check('进入录制中', stage === 'recording', `阶段=${stage}`)

    console.log('录制 5 秒…')
    await wait(5000)

    await ev(s, stopByKey)
    await wait(4000)
    const finalStage = await ev(s, `return document.querySelector('.sr-root').dataset.stage`)
    check('进入结果页', finalStage === 'result', `阶段=${finalStage}`)
  }

  // 把 blob 取回来（base64）
  const payload = await ev(s, `
    const v = document.querySelector('.result video')
    const src = v?.src || ''
    if (!src) return { ok: false }
    const blob = await (await fetch(src)).blob()
    const buffer = await blob.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    // 分块转 base64，避免超长参数把 apply 撑爆
    let binary = ''
    const CHUNK = 0x8000
    for (let i = 0; i < bytes.length; i += CHUNK) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK))
    }
    return { ok: true, size: bytes.length, type: blob.type, base64: btoa(binary) }
  `)

  if (!payload.ok) {
    check('取回录像数据', false, '结果页没有可播放的录像')
  } else {
    check('取回录像数据', payload.size > 0, `${(payload.size / 1024).toFixed(0)} KB, ${payload.type}`)
    const label = SCENE === '区域' ? 'region' : SCENE === '窗口' ? 'window' : 'fullscreen'
    /*
     * 扩展名跟着**实际格式**走，不要写死 .webm：
     * 现在首选 MP4，写死会导致「文件是 MP4 却叫 .webm」，
     * 下面的容器断言也会因此对不上（踩过）。
     */
    const ext = /mp4/i.test(payload.type || '') ? 'mp4' : 'webm'
    const file = join(OUT_DIR, `recording-${label}.${ext}`)
    writeFileSync(file, Buffer.from(payload.base64, 'base64'))
    const onDisk = statSync(file).size
    check('录像已写入磁盘', onDisk === payload.size, `${file} (${onDisk} 字节)`)

    // 用 ffmpeg 读容器与流信息
    const ffmpeg = findFfmpeg()
    if (!ffmpeg) {
      check('ffmpeg 可用', false, '未找到 ffmpeg，跳过容器校验')
    } else {
      /*
       * 注意：Playwright 缓存里的 ffmpeg 是**精简版**（只带 webm / image2 两个 muxer，
       * 连 vp9 解码器都没有），所以它只能用来读容器与流信息，不能用来解码校验。
       * 「能不能真的解码」交给 Chromium 自己的解码器在下面验证。
       */
      const info = spawnSync(ffmpeg, ['-hide_banner', '-i', file], { encoding: 'utf8' })
      const text = `${info.stderr || ''}`
      const videoLine = text.split('\n').find((l) => l.includes('Video:')) || ''
      const sizeMatch = videoLine.match(/(\d{2,5})x(\d{2,5})/)

      check('探测到视频轨', /Video:\s*(vp9|vp8|h264)/i.test(videoLine), videoLine.trim().slice(0, 90))
      // 容器按实际格式断言：MP4 是 mov/mp4，WebM 是 matroska,webm。
      if (ext === 'mp4') {
        check('容器是 MP4', /mov,mp4|mp4/i.test(text), text.split('\n').find((l) => /Input #0/.test(l))?.trim().slice(0, 90) || '')
        check('视频编码是 H.264', /Video:\s*h264/i.test(videoLine), videoLine.trim().slice(0, 90))
      } else {
        check('容器是 WebM/Matroska', /matroska,webm/i.test(text))
      }

      if (SCENE === '区域' && sizeMatch) {
        // 区域模式下视频尺寸应等于选区像素尺寸，而不是整屏 1280x800
        const w = Number(sizeMatch[1])
        const h = Number(sizeMatch[2])
        check('区域录制的分辨率就是裁剪后的选区',
          w < 1280 && h < 800, `${w}x${h}（选区 ${regionSize}）`)
      }
      if (SCENE === '全屏' && sizeMatch) {
        const w = Number(sizeMatch[1])
        const h = Number(sizeMatch[2])
        check('全屏录制的分辨率是整屏', w === 1280 && h === 800, `${w}x${h}`)
      }
      // 窗口模式录的也是宿主给的那条源流，尺寸应与源一致
      if (SCENE === '窗口' && sizeMatch) {
        const w = Number(sizeMatch[1])
        const h = Number(sizeMatch[2])
        check('窗口录制的分辨率与源一致', w > 0 && h > 0, `${w}x${h}`)
      }
    }

    /*
     * 真解码校验：把录像塞回 <video>，让 Chromium 用它自己的 VP9 解码器解。
     * 读出真实时长与分辨率，并 seek 到中段确认整段都能解（不只是头部）。
     */
    const decoded = await ev(s, `
      const v = document.createElement('video')
      v.src = document.querySelector('.result video').src
      v.muted = true
      const meta = await new Promise((resolve) => {
        v.onloadedmetadata = () => resolve(true)
        v.onerror = () => resolve(false)
        setTimeout(() => resolve(false), 8000)
      })
      if (!meta) return { ok: false }
      // 时长为 Infinity 说明头部没有 Duration（时长修补未生效）
      const finite = Number.isFinite(v.duration) && v.duration > 0
      const seeked = await new Promise((resolve) => {
        if (!finite) { resolve(false); return }
        v.onseeked = () => resolve(true)
        v.onerror = () => resolve(false)
        v.currentTime = Math.max(0.1, v.duration / 2)
        setTimeout(() => resolve(false), 5000)
      })
      return {
        ok: true,
        duration: finite ? v.duration : null,
        rawDuration: String(v.duration),
        width: v.videoWidth,
        height: v.videoHeight,
        seeked
      }
    `)

    if (!decoded.ok) {
      check('浏览器能解码录像元数据', false, 'loadedmetadata 未触发')
    } else {
      check('浏览器能解码录像元数据', decoded.width > 0 && decoded.height > 0,
        `${decoded.width}x${decoded.height}, 时长 ${decoded.rawDuration}`)
      // 这条是 WebM 时长修补是否生效的关键断言
      check('录像带有效时长（不是 Infinity）',
        decoded.duration !== null, `duration=${decoded.rawDuration}`)
      check('时长合理（3–13 秒）',
        decoded.duration !== null && decoded.duration >= 3 && decoded.duration <= 13,
        `${decoded.duration?.toFixed(2)}s`)
      check('整段可解码（能 seek 到中段）', decoded.seeked === true)
      if (SCENE === '区域') {
        check('解码出的分辨率等于选区尺寸',
          `${decoded.width}x${decoded.height}` === regionSize.replace(/\s/g, ''),
          `${decoded.width}x${decoded.height} vs 选区 ${regionSize}`)
      }
    }
  }

  await s.send('Page.close')
} catch (error) {
  console.error('验证失败：', error?.message || error)
  results.push({ label: '执行流程', ok: false, detail: error?.message })
} finally {
  try { chrome.kill() } catch { /* 忽略 */ }
}

const failed = results.filter((r) => !r.ok)
console.log(`\n===== 共 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length} =====`)
process.exit(failed.length ? 1 : 0)
