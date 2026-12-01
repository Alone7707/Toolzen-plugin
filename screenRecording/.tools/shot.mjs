/*
 * 用 CDP 驱动无头 Chromium：真实渲染插件产物、驱动交互并截图。
 *
 * 用法：node .tools/shot.mjs [baseUrl] [outDir]
 * 依赖本机 Playwright 缓存的 Chromium（可用 CHROME_PATH 覆盖）。
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const BASE = process.argv[2] || 'http://127.0.0.1:4599/.tools/harness/index.html'
/*
 * 每个场景都带上 fresh=1 清掉上次的偏好：插件会记忆模式，
 * 不清掉的话场景之间会互相污染，断言就不可复现。
 */
const HARNESS = BASE.includes('?') ? BASE : `${BASE}?fresh=1`
/** 在基础 URL 上追加参数。 */
function withParams(extra) {
  return `${HARNESS}${HARNESS.includes('?') ? '&' : '?'}${extra}`
}
const OUT = resolve(process.argv[3] || '.tools/shots')
mkdirSync(OUT, { recursive: true })

/** 找到可用的 Chromium 可执行文件。 */
function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  const root = join(process.env.LOCALAPPDATA || '', 'ms-playwright')
  const candidates = [
    join(root, 'chromium-1228', 'chrome-win64', 'chrome.exe'),
    join(root, 'chromium_headless_shell-1228', 'chrome-win64', 'headless_shell.exe')
  ]
  for (const item of candidates) if (existsSync(item)) return item
  throw new Error('找不到 Chromium，请设置 CHROME_PATH')
}

const CHROME = findChrome()
const PORT = 9333
const PROFILE = join(tmpdir(), `sr-shot-${Date.now()}`)

const chrome = spawn(CHROME, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--disable-dev-shm-usage',
  '--no-first-run',
  '--no-default-browser-check',
  '--autoplay-policy=no-user-gesture-required',
  '--use-fake-ui-for-media-stream',
  '--use-fake-device-for-media-stream',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${PROFILE}`,
  'about:blank'
], { stdio: 'ignore' })

/** 等待 CDP 端口就绪。 */
async function waitForCdp(timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/version`)
      if (response.ok) return await response.json()
    } catch {
      // 还没起来。
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('CDP 端口未就绪')
}

/** 打开一个新标签页并返回它的 CDP 会话。 */
async function openTarget(url) {
  const response = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })
  const target = await response.json()
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((res, rej) => {
    socket.onopen = res
    socket.onerror = rej
  })
  let id = 0
  const pending = new Map()
  const events = []
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) {
      const { resolve: res, reject: rej } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) rej(new Error(JSON.stringify(message.error)))
      else res(message.result)
    } else if (message.method) {
      events.push(message)
    }
  }
  /** 发送 CDP 命令。 */
  function send(method, params = {}) {
    id += 1
    const messageId = id
    return new Promise((res, rej) => {
      pending.set(messageId, { resolve: res, reject: rej })
      socket.send(JSON.stringify({ id: messageId, method, params }))
    })
  }
  await send('Page.enable')
  await send('Runtime.enable')
  return { send, socket, events, targetId: target.id }
}

/** 在页面里执行表达式并取回 JSON 结果。 */
async function evaluate(session, expression) {
  const result = await session.send('Runtime.evaluate', {
    expression: `(async () => { ${expression} })()`,
    awaitPromise: true,
    returnByValue: true
  })
  if (result.exceptionDetails) {
    throw new Error(`页面异常：${result.exceptionDetails.exception?.description || result.exceptionDetails.text}`)
  }
  return result.result.value
}

/** 截图保存。 */
async function shot(session, name) {
  const result = await session.send('Page.captureScreenshot', { format: 'png' })
  const file = join(OUT, `${name}.png`)
  writeFileSync(file, Buffer.from(result.data, 'base64'))
  return file
}

/** 设定视口尺寸。 */
async function setViewport(session, width, height) {
  await session.send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: false
  })
}

/** 等待若干毫秒（让动画与流稳定）。 */
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const results = []
/** 记录一条断言结果。 */
function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`)
}

/** 找出所有横向越界的元素，用于窄窗审计。 */
const OFFENDER_SNIPPET = `
  const offenders = []
  for (const el of document.querySelectorAll('.sr-root *')) {
    const r = el.getBoundingClientRect()
    if (r.width === 0) continue
    if (r.right > window.innerWidth + 0.5 || r.left < -0.5) offenders.push(el.className || el.tagName)
  }
`

async function main() {
  await waitForCdp()

  // ============ 1. 宽窗 · 全屏模式（对照参考图 1） ============
  const s = await openTarget(HARNESS)
  await setViewport(s, 1398, 950)
  await wait(2600)
  await shot(s, '01-fullscreen-wide')

  const full = await evaluate(s, `
    const el = document.querySelector('.sr-root')
    const tabs = [...document.querySelectorAll('.tab')].map(t => t.textContent.trim())
    const active = document.querySelector('.tab.is-active')?.textContent.trim() || ''
    const title = document.querySelector('.group-title')?.textContent.trim() || ''
    const video = document.querySelector('.preview video')
    const chips = [...document.querySelectorAll('.settings-panel .chip')].map(c => c.textContent.trim())
    const checked = [...document.querySelectorAll('.settings-panel .ui-check.is-on .text')].map(t => t.textContent.trim())
    return {
      tabs, active, title, chips, checked,
      hasVideo: !!video,
      videoW: video?.videoWidth || 0,
      videoH: video?.videoHeight || 0,
      stage: el?.dataset.stage,
      startText: document.querySelector('.start')?.textContent.trim() || '',
      hint: document.querySelector('.hint')?.textContent.trim() || '',
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overflowY: document.documentElement.scrollHeight - document.documentElement.clientHeight
    }
  `)
  check('全屏模式三个 Tab 齐全', full.tabs.length === 3, full.tabs.join(' / '))
  check('默认选中「全屏录制」', full.active.includes('全屏录制'), full.active)
  check('存在倒计时分组', full.title.includes('倒计时'), full.title)
  check('倒计时提供 3–9 秒共 7 项', full.chips.filter((c) => c.includes('秒')).length === 7)
  check('默认勾选三个操作录制项', full.checked.length === 3, full.checked.join(','))
  check('底部提示 F10', full.hint.includes('F10'), full.hint)
  check('开始录制按钮存在', full.startText.includes('开始录制'), full.startText)
  check('预览已取到实时画面', full.hasVideo && full.videoW > 0, `${full.videoW}x${full.videoH}`)
  check('宽窗无横向溢出', full.overflowX <= 0, `溢出 ${full.overflowX}px`)
  check('宽窗无纵向溢出', full.overflowY <= 0, `溢出 ${full.overflowY}px`)

  /*
   * 需求：「当前被选中的模式Tab会有高亮底色和粗体字提示」。
   * 用计算样式断言，而不是只看截图：底色要与未选中的不同、字重要更粗。
   */
  const tabStyles = await evaluate(s, `
    const tabs = [...document.querySelectorAll('.tab')]
    const active = tabs.find(t => t.classList.contains('is-active'))
    const idle = tabs.find(t => !t.classList.contains('is-active'))
    const header = document.querySelector('.app-header')
    const a = getComputedStyle(active)
    const i = getComputedStyle(idle)
    const h = getComputedStyle(header)
    // 把颜色换算成亮度，用来判断「能不能看出来」
    const lum = (css) => {
      const m = css.match(/(\\d+)[,\\s]+(\\d+)[,\\s]+(\\d+)/)
      if (!m) return null
      return 0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]
    }
    return {
      activeBg: a.backgroundColor,
      idleBg: i.backgroundColor,
      headerBg: h.backgroundColor,
      activeWeight: a.fontWeight,
      idleWeight: i.fontWeight,
      activeLum: lum(a.backgroundColor),
      headerLum: lum(h.backgroundColor)
    }
  `)
  check('选中 Tab 有区别于未选中的高亮底色',
    tabStyles.activeBg !== tabStyles.idleBg, `${tabStyles.activeBg} vs ${tabStyles.idleBg}`)
  check('选中 Tab 是粗体字',
    Number(tabStyles.activeWeight) >= 700 && Number(tabStyles.activeWeight) > Number(tabStyles.idleWeight),
    `${tabStyles.activeWeight} vs ${tabStyles.idleWeight}`)
  /*
   * 关键：选中胶囊的底色必须与栏底色有明显差异。
   * 两者都是白色时字符串虽然「不同」（rgba(0,0,0,0) vs rgb(255,255,255)），
   * 但视觉上完全看不出高亮——这里用亮度差把它挡住。
   */
  check('选中 Tab 的底色与栏底色对比明显（亮度差 ≥ 6）',
    tabStyles.activeLum !== null && tabStyles.headerLum !== null &&
    Math.abs(tabStyles.activeLum - tabStyles.headerLum) >= 6,
    `胶囊 ${tabStyles.activeBg} vs 栏 ${tabStyles.headerBg}`)

  /*
   * 需求：「界面底部或悬浮栏始终提示快捷键 按 F10 结束录制，
   * 保证用户在任何模式下都能快速终止操作」。三种模式都要能看到，这里逐一切过去断言。
   */
  for (const [index, modeName] of [[0, '全屏'], [1, '窗口'], [2, '区域']]) {
    if (index !== 0) {
      await evaluate(s, `document.querySelectorAll('.tab')[${index}].click(); return true`)
      await wait(1600)
    }
    const hintVisible = await evaluate(s, `
      const hints = [...document.querySelectorAll('.hint, .rec-bar .hint')]
      const visible = hints.filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && el.textContent.includes('F10')
      })
      return { count: visible.length, text: visible[0]?.textContent.trim() || '' }
    `)
    check(`${modeName}模式可见 F10 结束录制提示`, hintVisible.count > 0, hintVisible.text)
  }
  // 回到全屏继续后面的用例
  await evaluate(s, `document.querySelectorAll('.tab')[0].click(); return true`)
  await wait(1400)

  // ============ 2. 切换到窗口模式（对照参考图 2） ============
  await evaluate(s, `document.querySelectorAll('.tab')[1].click(); return true`)
  await wait(1500)
  await shot(s, '02-window-mode')

  const win = await evaluate(s, `
    const rows = [...document.querySelectorAll('.window-list .item')]
    const groups = [...document.querySelectorAll('.group-title')].map(t => t.textContent.trim())
    const selected = document.querySelector('.window-list .item.is-selected')
    return {
      rowCount: rows.length,
      names: rows.slice(0, 3).map(r => r.querySelector('.name')?.textContent.trim()),
      groups,
      hasSelected: !!selected,
      selectedName: selected?.querySelector('.name')?.textContent.trim() || '',
      lockedIcon: !!selected?.querySelector('.locked'),
      hasCountdown: groups.some(g => g.includes('倒计时')),
      opsCount: [...document.querySelectorAll('.settings-panel .ui-check')].filter(c => c.textContent.trim().match(/鼠标指针|点击|按键/)).length,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }
  `)
  check('窗口列表列出了可录制窗口', win.rowCount > 0, `${win.rowCount} 个`)
  check('窗口模式也提供倒计时（用户要求：三种模式都要有）', win.hasCountdown, win.groups.join(','))
  check('窗口模式操作录制只留「鼠标指针」', win.opsCount === 1, `实际 ${win.opsCount} 项`)
  check('默认选中第一个窗口', win.hasSelected, win.selectedName)
  check('选中行出现红色录像机图标', win.lockedIcon)
  check('窗口模式无横向溢出', win.overflowX <= 0, `溢出 ${win.overflowX}px`)

  // 点击另一行，验证选中态切换
  await evaluate(s, `
    const rows = [...document.querySelectorAll('.window-list .item')]
    if (rows[2]) rows[2].click()
    return true
  `)
  await wait(1200)
  const switched = await evaluate(s, `return { name: document.querySelector('.window-list .item.is-selected .name')?.textContent.trim() || '' }`)
  check('点击可切换选中的窗口', switched.name.length > 0, switched.name)

  // ============ 3. 区域模式（对照参考图 3） ============
  await evaluate(s, `document.querySelectorAll('.tab')[2].click(); return true`)
  await wait(1800)
  await shot(s, '03-region-mode')

  const region = await evaluate(s, `
    const handles = document.querySelectorAll('.handle')
    const size = document.querySelector('.size')
    const bar = document.querySelector('.float-bar')
    const box = document.querySelector('.shade')
    return {
      handles: handles.length,
      sizeText: size?.textContent.trim() || '',
      hasBar: !!bar,
      barButtons: bar ? [...bar.querySelectorAll('.ui-check')].length : 0,
      barStart: bar?.querySelector('.float-start')?.textContent.trim() || '',
      boxW: box ? Math.round(box.getBoundingClientRect().width) : 0,
      boxH: box ? Math.round(box.getBoundingClientRect().height) : 0,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }
  `)
  check('选区有 8 个控制点', region.handles === 8, `实际 ${region.handles}`)
  check('顶部显示实时像素尺寸', /\d+\s*x\s*\d+/.test(region.sizeText), region.sizeText)
  check('悬浮控制栏存在', region.hasBar)
  check('悬浮栏含声音与操作选项', region.barButtons === 5, `${region.barButtons} 项`)
  check('悬浮栏含开始录制按钮', region.barStart.includes('开始录制'), region.barStart)
  check('区域模式无横向溢出', region.overflowX <= 0, `溢出 ${region.overflowX}px`)

  // 需求：控制点是「8 个白色的控制点」，四角 + 四边中点
  const handleInfo = await evaluate(s, `
    const handles = [...document.querySelectorAll('.handle')]
    const styles = handles.map(h => getComputedStyle(h))
    const box = document.querySelector('.shade').getBoundingClientRect()
    // 按方位分类：四角 + 四边中点
    const positions = handles.map(h => h.className.replace('handle ', ''))
    const corners = positions.filter(p => ['h-nw','h-ne','h-se','h-sw'].includes(p)).length
    const edges = positions.filter(p => ['h-n','h-e','h-s','h-w'].includes(p)).length
    return {
      allWhite: styles.every(s => s.backgroundColor === 'rgb(255, 255, 255)'),
      corners,
      edges,
      size: styles[0] ? styles[0].width + ' x ' + styles[0].height : ''
    }
  `)
  check('控制点都是白色', handleInfo.allWhite, handleInfo.size)
  check('控制点为四角 + 四边中点', handleInfo.corners === 4 && handleInfo.edges === 4,
    `四角 ${handleInfo.corners} / 四边 ${handleInfo.edges}`)

  // 需求：选框顶部实时显示像素尺寸
  const sizeAbove = await evaluate(s, `
    const size = document.querySelector('.size')
    const box = document.querySelector('.shade')
    if (!size || !box) return { above: false }
    const s = size.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    return { above: s.bottom <= b.top + 1, text: size.textContent.trim() }
  `)
  check('像素尺寸显示在选框顶部', sizeAbove.above, sizeAbove.text)

  // 拖拽控制点，验证尺寸实时变化
  const beforeDrag = region.sizeText
  await evaluate(s, `
    const handle = document.querySelector('.h-se')
    const r = handle.getBoundingClientRect()
    handle.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.x + 4, clientY: r.y + 4, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: r.x - 60, clientY: r.y - 40, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: r.x - 60, clientY: r.y - 40, bubbles: true }))
    return true
  `)
  await wait(500)
  const afterDrag = await evaluate(s, `return { size: document.querySelector('.size')?.textContent.trim() || '' }`)
  check('拖拽控制点会改变选区尺寸', afterDrag.size !== beforeDrag, `${beforeDrag} → ${afterDrag.size}`)
  await shot(s, '04-region-resized')

  // ============ 4. 设置页 ============
  await evaluate(s, `document.querySelector('.settings').click(); return true`)
  await wait(700)
  await shot(s, '05-settings-page')
  const settings = await evaluate(s, `
    const page = document.querySelector('.settings-page')
    return {
      cards: [...document.querySelectorAll('.settings-page .card-title')].map(t => t.textContent.trim()),
      capRows: document.querySelectorAll('.cap').length,
      hasBoardTitle: (page?.textContent || '').includes('宿主能力')
    }
  `)
  // 宿主能力矩阵已按用户要求移除；这里改成断言它**确实不在**，防止将来又被加回来。
  check('设置页不再列出宿主能力矩阵', settings.capRows === 0 && settings.hasBoardTitle === false,
    `cap 行数=${settings.capRows}`)
  check('设置页保留用户该看的板块',
    settings.cards.includes('录制默认值') && settings.cards.includes('快捷键'), settings.cards.join(' / '))
  await evaluate(s, `document.querySelector('.close').click(); return true`)
  await wait(500)

  // ============ 5. 倒计时 → 录制中 → 结束 → 结果 ============
  await evaluate(s, `document.querySelectorAll('.tab')[0].click(); return true`)
  await wait(1200)
  await evaluate(s, `document.querySelector('.start').click(); return true`)
  await wait(1200)
  await shot(s, '06-countdown')
  const counting = await evaluate(s, `return { stage: document.querySelector('.sr-root').dataset.stage, num: document.querySelector('.countdown-num')?.textContent.trim() || '' }`)
  check('开始录制先进入倒计时', counting.stage === 'countdown', `阶段=${counting.stage} 数字=${counting.num}`)

  await wait(3600)
  const recording = await evaluate(s, `
    return {
      stage: document.querySelector('.sr-root').dataset.stage,
      hasBar: !!document.querySelector('.rec-bar'),
      clock: document.querySelector('.clock')?.textContent.trim() || '',
      hint: document.querySelector('.rec-bar .hint')?.textContent.trim() || ''
    }
  `)
  check('倒计时结束后进入录制中', recording.stage === 'recording', `阶段=${recording.stage}`)
  check('录制中收缩为悬浮控制条', recording.hasBar)
  check('录制中显示计时', /\d{2}:\d{2}/.test(recording.clock), recording.clock)
  check('控制条提示 F10', recording.hint.includes('F10'), recording.hint)
  await wait(2500)
  await shot(s, '07-recording')

  const ticking = await evaluate(s, `return { clock: document.querySelector('.clock')?.textContent.trim() || '' }`)
  check('计时在走', ticking.clock !== recording.clock, `${recording.clock} → ${ticking.clock}`)

  await evaluate(s, `document.querySelector('.stop').click(); return true`)
  await wait(3500)
  await shot(s, '08-result')
  const resultState = await evaluate(s, `
    const v = document.querySelector('.result video')
    return {
      stage: document.querySelector('.sr-root').dataset.stage,
      hasVideo: !!v,
      src: v?.src ? v.src.slice(0, 12) : '',
      stats: [...document.querySelectorAll('.stat')].map(s => s.textContent.trim()),
      unsaved: !!document.querySelector('.unsaved')
    }
  `)
  check('结束后进入结果页', resultState.stage === 'result', `阶段=${resultState.stage}`)
  check('结果页可播放录像', resultState.hasVideo && resultState.src.startsWith('blob:'), resultState.src)
  check('结果页显示时长与容量', resultState.stats.length === 3, resultState.stats.join(' | '))
  check('未保存时明确提示还在内存', resultState.unsaved)

  await evaluate(s, `document.querySelector('.primary').click(); return true`)
  await wait(2500)
  await shot(s, '09-saved')
  const savedState = await evaluate(s, `
    const api = window.__api
    return {
      saved: !!document.querySelector('.saved'),
      text: document.querySelector('.saved')?.textContent.trim() || '',
      files: api?.__mock?.savedFiles?.map(f => ({ name: f.name, bytes: f.bytes })) || []
    }
  `)
  check('保存后给出明确反馈', savedState.saved, savedState.text.slice(0, 60))
  check('真的产出了录像文件数据', savedState.files.length > 0 && savedState.files[0].bytes > 0,
    savedState.files.map((f) => `${f.name} ${f.bytes}B`).join(', '))
  await s.send('Page.close')

  // ============ 5b. 倒计时可用 Esc / F10 取消 ============
  // 界面文案写的是「按 Esc 或 F10 取消」，这两条必须真的能用。
  for (const [key, label] of [['Escape', 'Esc'], ['F10', 'F10']]) {
    const cancel = await openTarget(HARNESS)
    await setViewport(cancel, 1398, 950)
    await wait(2600)
    await evaluate(cancel, `document.querySelector('.start').click(); return true`)
    await wait(1000)
    const during = await evaluate(cancel, `return { stage: document.querySelector('.sr-root').dataset.stage }`)
    check(`倒计时中（准备用 ${label} 取消）`, during.stage === 'countdown', `阶段=${during.stage}`)

    await evaluate(cancel, `
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(key)}, bubbles: true }))
      return true
    `)
    await wait(700)
    const after = await evaluate(cancel, `
      return {
        stage: document.querySelector('.sr-root').dataset.stage,
        hasCountdown: !!document.querySelector('.countdown'),
        hasPreview: !!document.querySelector('.preview')
      }
    `)
    check(`按 ${label} 能取消倒计时`, after.stage === 'idle' && !after.hasCountdown,
      `阶段=${after.stage}`)
    check(`取消 ${label} 后回到可再次录制的状态`, after.hasPreview)
    await cancel.send('Page.close')
  }

  // ============ 5c. 录制中按 F10 能结束录制 ============
  {
    const f10 = await openTarget(HARNESS)
    await setViewport(f10, 1398, 950)
    await wait(2600)
    await evaluate(f10, `document.querySelector('.start').click(); return true`)
    await wait(4400)
    const rec = await evaluate(f10, `return { stage: document.querySelector('.sr-root').dataset.stage }`)
    check('F10 测试：已进入录制中', rec.stage === 'recording', `阶段=${rec.stage}`)

    await evaluate(f10, `
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      return true
    `)
    await wait(3500)
    const stopped = await evaluate(f10, `return { stage: document.querySelector('.sr-root').dataset.stage }`)
    check('录制中按 F10 能结束录制', stopped.stage === 'result', `阶段=${stopped.stage}`)
    await f10.send('Page.close')
  }

  // ============ 5d. 配置跨模式同步 ============
  // 需求：「用户在右侧修改的任何配置，都会在当前模式下的界面中实时勾选/取消」。
  {
    const sync = await openTarget(HARNESS)
    await setViewport(sync, 1398, 950)
    await wait(2600)

    // 全屏模式：麦克风由关到开、点击由开到关（默认操作项全选），并改倒计时
    await evaluate(sync, `
      const checks = [...document.querySelectorAll('.settings-panel .ui-check')]
      const mic = checks.find(c => c.textContent.includes('麦克风'))
      if (mic) mic.click()
      const click = checks.find(c => c.textContent.includes('点击'))
      if (click) click.click()
      const chip = [...document.querySelectorAll('.settings-panel .chip')].find(c => c.textContent.includes('7 秒'))
      if (chip) chip.click()
      return true
    `)
    await wait(600)
    const inFull = await evaluate(sync, `
      const on = [...document.querySelectorAll('.settings-panel .ui-check.is-on .text')].map(t => t.textContent.trim())
      const countdown = document.querySelector('.settings-panel .chip.is-on')?.textContent.trim() || ''
      return { on, countdown }
    `)
    check('全屏模式：麦克风可开启', inFull.on.includes('麦克风'), inFull.on.join(','))
    check('全屏模式：「点击」可取消', !inFull.on.includes('点击'), inFull.on.join(','))
    check('倒计时切到 7 秒', inFull.countdown.includes('7'), inFull.countdown)

    // 切到区域模式：同一份配置应带过去
    await evaluate(sync, `document.querySelectorAll('.tab')[2].click(); return true`)
    await wait(1800)
    const inRegion = await evaluate(sync, `
      const bar = document.querySelector('.float-bar')
      const on = bar ? [...bar.querySelectorAll('.ui-check.is-on .text')].map(t => t.textContent.trim()) : []
      return { on, hasBar: !!bar }
    `)
    check('切到区域模式后配置同步过去',
      inRegion.hasBar && inRegion.on.includes('麦克风') && !inRegion.on.includes('点击'),
      inRegion.on.join(','))

    // 在区域模式的悬浮栏里改一次（扬声器开、点击恢复），切回全屏应保持
    await evaluate(sync, `
      const bar = document.querySelector('.float-bar')
      const speaker = [...bar.querySelectorAll('.ui-check')].find(c => c.textContent.includes('扬声器'))
      if (speaker) speaker.click()
      const click = [...bar.querySelectorAll('.ui-check')].find(c => c.textContent.includes('点击'))
      if (click) click.click()
      return true
    `)
    await wait(500)
    await evaluate(sync, `document.querySelectorAll('.tab')[0].click(); return true`)
    await wait(1600)
    const backToFull = await evaluate(sync, `
      const on = [...document.querySelectorAll('.settings-panel .ui-check.is-on .text')].map(t => t.textContent.trim())
      return { on }
    `)
    check('区域模式里改的配置回全屏仍保持',
      backToFull.on.includes('扬声器') && backToFull.on.includes('点击'), backToFull.on.join(','))

    // 切到窗口模式：麦克风保留，但「点击」不应出现（该模式只有鼠标指针）
    await evaluate(sync, `document.querySelectorAll('.tab')[1].click(); return true`)
    await wait(1500)
    const inWindow = await evaluate(sync, `
      const on = [...document.querySelectorAll('.settings-panel .ui-check.is-on .text')].map(t => t.textContent.trim())
      return { on }
    `)
    check('窗口模式保留麦克风设置', inWindow.on.includes('麦克风'), inWindow.on.join(','))
    check('窗口模式不出现「点击」项', !inWindow.on.includes('点击'), inWindow.on.join(','))
    await sync.send('Page.close')
  }

  // ============ 6. 旧客户端降级 ============
  // 注意：普通浏览器天生自带 getDisplayMedia，所以「旧客户端」在这里仍能录整屏。
  // 这里只验证它不崩溃、并能如实说明窗口枚举缺失。
  const legacy = await openTarget(withParams('api=legacy'))
  await setViewport(legacy, 1398, 950)
  await wait(2200)
  await shot(legacy, '10-legacy-fullscreen')
  const legacyState = await evaluate(legacy, `
    return {
      stage: document.querySelector('.sr-root').dataset.stage,
      hasPreview: !!document.querySelector('.preview'),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }
  `)
  check('旧客户端不崩溃、正常渲染', legacyState.stage === 'idle' && legacyState.hasPreview)
  check('旧客户端无横向溢出', legacyState.overflowX <= 0, `溢出 ${legacyState.overflowX}px`)

  await evaluate(legacy, `document.querySelectorAll('.tab')[1].click(); return true`)
  await wait(900)
  await shot(legacy, '11-legacy-window')
  const legacyWin = await evaluate(legacy, `return { stateTitle: document.querySelector('.state-title')?.textContent.trim() || '' }`)
  check('旧客户端窗口模式显示空状态说明', legacyWin.stateTitle.includes('无法枚举窗口'), legacyWin.stateTitle)
  await legacy.send('Page.close')

  // ============ 6b. 完全没有采集通道（最坏情况） ============
  const nocap = await openTarget(withParams('api=legacy&nocapture=1'))
  await setViewport(nocap, 1398, 950)
  await wait(2200)
  await shot(nocap, '10b-no-capture')
  const nocapState = await evaluate(nocap, `
    return {
      stage: document.querySelector('.sr-root').dataset.stage,
      notice: document.querySelector('.notice-text')?.textContent.trim() || '',
      startDisabled: document.querySelector('.start')?.disabled ?? null,
      hasPreview: !!document.querySelector('.preview')
    }
  `)
  check('无任何采集通道时如实提示', nocapState.notice.length > 0, nocapState.notice.slice(0, 80))
  check('无任何采集通道时禁用开始录制', nocapState.startDisabled === true, `disabled=${nocapState.startDisabled}`)
  check('无采集通道时界面仍完整渲染', nocapState.hasPreview && nocapState.stage === 'idle')
  await nocap.send('Page.close')

  // ============ 7. 无宿主 api（浏览器预览） ============
  const none = await openTarget(withParams('api=none'))
  await setViewport(none, 1398, 950)
  await wait(2000)
  await shot(none, '12-no-api')
  const noneState = await evaluate(none, `
    return {
      rendered: !!document.querySelector('.sr-root'),
      stage: document.querySelector('.sr-root')?.dataset.stage
    }
  `)
  check('无宿主 api 时界面仍可渲染', noneState.rendered, `阶段=${noneState.stage}`)
  await none.send('Page.close')

  // ============ 8. 窄窗（真实客户端约 751×517） ============
  const narrow = await openTarget(HARNESS)
  await setViewport(narrow, 751, 517)
  await wait(2600)
  await shot(narrow, '13-narrow-fullscreen')
  const narrowState = await evaluate(narrow, `
    const tabs = [...document.querySelectorAll('.tab')]
    const tops = tabs.map(t => Math.round(t.getBoundingClientRect().top))
    ${OFFENDER_SNIPPET}
    return {
      wrapped: new Set(tops).size > 1,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overflowY: document.documentElement.scrollHeight - document.documentElement.clientHeight,
      offenders: [...new Set(offenders)].slice(0, 8),
      startVisible: !!document.querySelector('.start'),
      previewH: Math.round(document.querySelector('.frame')?.getBoundingClientRect().height || 0)
    }
  `)
  check('窄窗下模式胶囊不换行', !narrowState.wrapped)
  check('窄窗无横向溢出', narrowState.overflowX <= 0, `溢出 ${narrowState.overflowX}px，越界元素：${narrowState.offenders.join(', ')}`)
  check('窄窗无纵向溢出', narrowState.overflowY <= 0, `溢出 ${narrowState.overflowY}px`)
  check('窄窗仍有可用预览区', narrowState.previewH > 80, `${narrowState.previewH}px`)
  check('窄窗开始按钮可见', narrowState.startVisible)

  await evaluate(narrow, `document.querySelectorAll('.tab')[1].click(); return true`)
  await wait(1400)
  await shot(narrow, '14-narrow-window')
  const narrowWin = await evaluate(narrow, `
    ${OFFENDER_SNIPPET}
    return {
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      offenders: [...new Set(offenders)].slice(0, 8)
    }
  `)
  check('窄窗窗口模式无横向溢出', narrowWin.overflowX <= 0, `越界：${narrowWin.offenders.join(', ')}`)

  await evaluate(narrow, `document.querySelectorAll('.tab')[2].click(); return true`)
  await wait(1800)
  await shot(narrow, '15-narrow-region')
  const narrowRegion = await evaluate(narrow, `
    ${OFFENDER_SNIPPET}
    return {
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      handles: document.querySelectorAll('.handle').length,
      offenders: [...new Set(offenders)].slice(0, 8)
    }
  `)
  check('窄窗区域模式无横向溢出', narrowRegion.overflowX <= 0, `越界：${narrowRegion.offenders.join(', ')}`)
  check('窄窗区域模式控制点仍在', narrowRegion.handles === 8, `${narrowRegion.handles}`)
  await narrow.send('Page.close')

  /*
   * ============ 8b. 骨架布局必须在「scoped 样式失效」时依然成立 ============
   *
   * 真实客户端上出现过预览被压成一条缝、配置栏掉到下面的故障，根因是骨架样式
   * 依赖了 scoped 的 data-v 属性。这里用 noscope=1 抹掉全部 data-v-* 属性，
   * 断言骨架仍然成立 —— 这是那次真机故障的回归防线。
   */
  const noscope = await openTarget(withParams('noscope=1'))
  await setViewport(noscope, 751, 559)
  await wait(2600)
  await shot(noscope, '20-noscope-layout')
  const skeleton = await evaluate(noscope, `
    const box = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    }
    const content = box('.content')
    const settings = box('.settings-panel')
    const frame = box('.frame')
    return {
      content, settings, frame,
      // 配置栏是否掉到内容区下面
      stacked: !!(content && settings && settings.y >= content.y + content.height - 2),
      // 预览框是否被压扁（宽高比过大说明成了细缝）
      aspect: frame ? +(frame.w / Math.max(1, frame.h)).toFixed(2) : null,
      // 配置栏是否还在右侧
      sideBySide: !!(content && settings && settings.x >= content.x + content.width - 2)
    }
  `)
  check('scoped 失效时配置栏仍在预览右侧（不掉到下面）',
    skeleton.sideBySide && !skeleton.stacked,
    `content ${skeleton.content?.w}x${skeleton.content?.h} @x=${skeleton.content?.x}，settings @x=${skeleton.settings?.x} y=${skeleton.settings?.y}`)
  check('scoped 失效时预览框不被压扁',
    skeleton.frame && skeleton.frame.h >= 180 && skeleton.aspect < 4,
    `${skeleton.frame?.w}x${skeleton.frame?.h}（宽高比 ${skeleton.aspect}）`)
  await noscope.send('Page.close')

  // ============ 9. 深色模式 ============
  const dark = await openTarget(withParams('dark=1'))
  await setViewport(dark, 1398, 950)
  await wait(2200)
  await shot(dark, '16-dark')
  const darkState = await evaluate(dark, `
    const root = document.querySelector('.sr-root')
    return { bg: getComputedStyle(root).backgroundColor, theme: document.documentElement.dataset.theme }
  `)
  check('深色模式生效', darkState.theme === 'dark' && darkState.bg !== 'rgb(255, 255, 255)', `${darkState.theme} / ${darkState.bg}`)
  await dark.send('Page.close')

  // ============ 汇总 ============
  const failed = results.filter((r) => !r.ok)
  console.log(`\n===== 共 ${results.length} 项断言，通过 ${results.length - failed.length}，失败 ${failed.length} =====`)
  for (const item of failed) console.log(`  FAIL  ${item.label}  — ${item.detail}`)
  console.log(`截图输出：${OUT}`)
  return failed.length
}

let exitCode = 1
try {
  exitCode = await main()
} catch (error) {
  console.error('自检失败：', error?.message || error)
  exitCode = 1
} finally {
  try {
    chrome.kill()
  } catch {
    // 忽略。
  }
}
process.exit(exitCode)
