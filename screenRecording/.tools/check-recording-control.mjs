/*
 * 置顶悬浮控制器验收：「点开始录制 → 弹出浮在顶层的控制器 → 停止录制才消失」。
 *
 * ── 为什么必须单独一套断言 ──────────────────────────────────────────────
 * 控制器不是一个 div，而是**宿主开出来的另一个窗口**里跑的**另一份插件代码**：
 *   · 主窗口里录着，悬浮窗里显示控制条，中间靠宿主转发消息；
 *   · 悬浮窗里没有采集流、没有 MediaRecorder，它只能把「结束」的意图发回主窗口。
 * 所以「主窗口里有个 .rec-bar」这种断言完全测不出真形态。这里真的挂第二个实例
 * （`mountFloatWindow()`，走 `getWindowType() === 'float'` 那条分支），并断言：
 *   ① 开始录制时**请求了**置顶窗（含排除自身采集这个关键选项）；
 *   ② 悬浮窗那一侧真的渲染出控制条，且拿到主窗口推来的计时；
 *   ③ 悬浮窗点「结束」能真的让主窗口停下（意图是转发的，不是自己处理的）；
 *   ④ 停止录制后置顶窗**被关掉**（否则屏幕上永久留一条，且它不在任务栏里）；
 *   ⑤ 宿主没开放这个能力时，如实退回窗口内控制条，不报错、不白屏。
 *
 * 用法：node .tools/check-recording-control.mjs
 */
import { readFileSync } from 'node:fs'
import { launchChrome, createPage, sleep } from './browser-harness.mjs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== A. 产物静态校验 ===')
const js = readFileSync('dist/index.js', 'utf8')
check('探测了宿主的置顶悬浮窗能力（floatWindow）', js.includes('floatWindow'))
check('打开悬浮窗时要求排除自身采集（否则控制器会被录进画面）', js.includes('excludeFromCapture'))
check('悬浮窗按 getWindowType() 区分自己这一侧', js.includes("getWindowType"))
check('停止录制时会关掉置顶窗（closeFloatControl）', js.includes('closeFloatControl'))
check('控制条支持拖动（位移交给主进程）', js.includes('drag-start') && js.includes('drag-move'))
check('失联时如实改口（不再假装还在录）', js.includes('与录制窗口失联'))

/** 跑一遍完整链路：开始录制 → 悬浮窗出现 → 悬浮窗点结束 → 结果页。 */
async function runFloatFlow(port, opts = {}) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200, ...opts
    })

    // ---- 1. 点开始录制，等倒计时走完进入录制态 ----
    const started = await page.evaluate(`
      const start = document.querySelector('.actions .start') || document.querySelector('.float-start')
      if (!start) return { ok: false, reason: '没找到开始按钮' }
      start.click()
      await new Promise(r => setTimeout(r, 6500))
      const api = window.__api
      return {
        ok: true,
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        floatCalls: JSON.parse(JSON.stringify(api.__mock.floatCalls)),
        windowCalls: api.__mock.windowCalls.slice(),
        // 主窗口里还留着一条控制条吗？弹出成功的话应当**不再重复渲染**。
        mainBarCount: document.querySelectorAll('.sr-root .rec-bar').length,
        note: document.querySelector('.floating-note')?.textContent.trim() || ''
      }
    `, 40000)
    console.log('  开始录制后：', JSON.stringify({ ...started, floatCalls: started.floatCalls.map((c) => c.type) }))

    // ---- 2. 挂上「置顶窗」那一侧，看它自己渲染出什么 ----
    await page.mountFloatWindow()
    await sleep(1200)
    const floatSide = await page.evaluate(`
      const host = document.getElementById('float-app')
      const bar = host?.querySelector('.rec-bar')
      const rect = bar?.getBoundingClientRect()
      const style = bar ? getComputedStyle(bar) : null
      return {
        hasBar: !!bar,
        stage: host?.querySelector('.sr-root')?.dataset.stage || '',
        floating: bar?.classList.contains('is-floating') || false,
        clock: bar?.querySelector('.clock')?.textContent.trim() || '',
        stopText: bar?.querySelector('.stop-text')?.textContent.trim() || '',
        // 悬浮窗里**不该**有采集 video / 设置面板，它只该有那一条控制条
        hasCaptureVideo: !!host?.querySelector('.capture-video'),
        hasSettingsPanel: !!host?.querySelector('.settings-panel'),
        // 材质：半透明 + 模糊，才读得出「浮在上面的一层」
        background: style?.backgroundColor || '',
        backdrop: style?.backdropFilter || style?.webkitBackdropFilter || '',
        // 圆角胶囊
        radius: style?.borderTopLeftRadius || '',
        width: Math.round(rect?.width || 0),
        height: Math.round(rect?.height || 0)
      }
    `)
    console.log('  悬浮窗那一侧：', JSON.stringify(floatSide))

    // ---- 3. 在悬浮窗里点「结束」：意图必须转发回主窗口才真的停得下来 ----
    const stopResult = await page.evaluate(`
      const host = document.getElementById('float-app')
      const stop = host?.querySelector('.stop')
      if (!stop) return { clicked: false }
      stop.click()
      await new Promise(r => setTimeout(r, 4200))
      const api = window.__api
      return {
        clicked: true,
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        floatCalls: JSON.parse(JSON.stringify(api.__mock.floatCalls)).map(c => c.type),
        windowCalls: api.__mock.windowCalls.slice(),
        hasVideo: !!document.querySelector('.result video')
      }
    `, 40000)
    console.log('  悬浮窗点结束后：', JSON.stringify(stopResult))

    await page.close()
    return { started, floatSide, stopResult }
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 宿主开放置顶窗：弹出 → 同步 → 结束 → 关闭 ===')
const { started, floatSide, stopResult } = await runFloatFlow(10720, {
  exposeScreenCapture: true, exposeSources: false
})

check('录制确实开始了', started.ok === true && started.stage === 'recording', `stage=${started.stage}`)
check('开始录制时请求了置顶悬浮窗',
  started.floatCalls.some((c) => c.type === 'open'),
  started.floatCalls.map((c) => c.type).join(','))
check('请求里带了「排除自身采集」（不然控制器会被录进画面）',
  started.floatCalls.find((c) => c.type === 'open')?.options?.excludeFromCapture === true)
check('请求里带了「不抢焦点」（弹出时不打断用户正在做的事）',
  started.floatCalls.find((c) => c.type === 'open')?.options?.showInactive === true)
check('控制器弹出后主窗口里不再重复摆一条（两条会让人分不清哪条是真的）',
  started.mainBarCount === 0 && started.note.includes('桌面最上层'),
  `mainBar=${started.mainBarCount} note=${started.note.slice(0, 24)}`)
check('弹出控制器后主窗口照样收起（控制器上有关闭入口，不会把用户困住）',
  started.windowCalls.some((c) => c.startsWith('hide')),
  JSON.stringify(started.windowCalls))

check('置顶窗那一侧真的渲染出控制条', floatSide.hasBar && floatSide.stage === 'float', `stage=${floatSide.stage}`)
check('控制条处于「置顶悬浮」形态（可拖动）', floatSide.floating)
check('控制条拿到了主窗口推来的计时', /\d{2}:\d{2}/.test(floatSide.clock), floatSide.clock)
check('悬浮窗里只有控制条，没有采集 video', !floatSide.hasCaptureVideo)
check('悬浮窗里没有设置面板（那边不负责配置）', !floatSide.hasSettingsPanel)
check('材质是半透明（不是实心色块，否则会读成桌面上的补丁）',
  /rgba\(/.test(floatSide.background), floatSide.background)
check('材质带背景模糊（浮层的「厚度」来自它）',
  /blur/.test(floatSide.backdrop), floatSide.backdrop)
check('控制条是圆角胶囊', parseFloat(floatSide.radius) >= 20, floatSide.radius)
check('控制条尺寸贴合窗口（宽 392 内撑满）', floatSide.width >= 380 && floatSide.height >= 48,
  `${floatSide.width}x${floatSide.height}`)

check('在悬浮窗里点「结束」能真的停下录制（意图是转发回主窗口的）',
  stopResult.clicked && stopResult.stage === 'result',
  `stage=${stopResult.stage}`)
check('停止录制后置顶窗被关掉（否则屏幕上永久留一条，且它不在任务栏里）',
  stopResult.floatCalls.includes('close'),
  stopResult.floatCalls.join(','))
check('停止后主窗口恢复显示', stopResult.windowCalls.includes('show'), JSON.stringify(stopResult.windowCalls))
check('结束后回到结果页且录像可播放', stopResult.stage === 'result' && stopResult.hasVideo)

console.log('\n=== C. 宿主没开放置顶窗：如实退回窗口内控制条 ===')
{
  const chrome = await launchChrome(10721)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200,
      exposeScreenCapture: true, exposeSources: false, exposeFloatWindow: false
    })

    /*
     * 设置页**不再列宿主能力矩阵**（用户要求去掉）。
     *
     * 这里保留「打开设置页」这一步，但断言反过来：页面上不该再有
     * `.cap` / `需要开放` 那套开发期清单。去掉的理由是普通用户看不懂接口名，
     * 也不该为「某个接口没开放」负责；真正需要用户知道的信息已由各处就地说明。
     *
     * 不能等开录之后再看：录制态整窗收缩成一条控制条，顶栏连同「设置」入口
     * 一起被换掉了，那时页面上根本没有设置页可查。
     */
    const cap = await page.evaluate(`
      const gear = document.querySelector('.settings')
      if (!gear) return { opened: false, reason: '没找到设置入口' }
      gear.click()
      await new Promise(r => setTimeout(r, 700))
      const page = document.querySelector('.settings-page')
      return {
        opened: Boolean(page),
        capRows: document.querySelectorAll('.cap').length,
        hasBoardTitle: (page?.textContent || '').includes('宿主能力'),
        hasMissingTag: (page?.textContent || '').includes('需要开放'),
        groups: [...document.querySelectorAll('.settings-page .card-title')].map(t => t.textContent.trim())
      }
    `)
    console.log('  设置页：', JSON.stringify(cap))
    check('设置页能正常打开', cap.opened === true, cap.reason || '')
    check('设置页不再有「宿主能力」板块', cap.hasBoardTitle === false && cap.capRows === 0,
      `cap 行数=${cap.capRows} 标题=${cap.hasBoardTitle}`)
    check('设置页不再出现「需要开放」这类开发期措辞', cap.hasMissingTag === false)
    check('设置页保留用户该看的内容（录制默认值 / 保存 / 快捷键）',
      cap.groups.includes('录制默认值') && cap.groups.includes('快捷键'), cap.groups.join(' / '))

    // 从设置页退回去，再开录，验降级形态。
    const legacy = await page.evaluate(`
      document.querySelector('.settings-page .close')?.click()
      await new Promise(r => setTimeout(r, 500))
      const start = document.querySelector('.actions .start')
      if (!start) return { ok: false }
      start.click()
      await new Promise(r => setTimeout(r, 6500))
      return {
        ok: true,
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        hasBar: !!document.querySelector('.sr-root .rec-bar'),
        hasNote: !!document.querySelector('.floating-note'),
        hint: document.querySelector('.rec-bar .hint')?.textContent.trim() || ''
      }
    `, 40000)
    console.log('  无置顶窗能力时：', JSON.stringify(legacy))
    check('宿主没开放时照样能录（降级不报错）', legacy.ok && legacy.stage === 'recording', legacy.stage)
    check('退回窗口内的控制条', legacy.hasBar, `bar=${legacy.hasBar}`)
    check('不显示「已浮在桌面最上层」那句说明（没浮就别这么说）', !legacy.hasNote)
    check('窗口内控制条仍然提示 F10', legacy.hint.includes('F10'), legacy.hint)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== C2. 无障碍：减弱动效/透明时仍可用（不是「什么都不做」）===')
{
  const chrome = await launchChrome(10723)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })
    // 显式声明成「用户要求减弱动效与透明」。
    await page.setMediaFeatures({ reducedMotion: true, reducedTransparency: true })
    await page.evaluate(`
      const start = document.querySelector('.actions .start')
      start.click()
      await new Promise(r => setTimeout(r, 6500))
      return true
    `, 40000)
    await page.mountFloatWindow()
    await sleep(1200)
    const a11y = await page.evaluate(`
      const bar = document.getElementById('float-app').querySelector('.rec-bar')
      const style = getComputedStyle(bar)
      const ring = getComputedStyle(bar.querySelector('.ring'))
      return {
        hasBar: !!bar,
        clock: bar.querySelector('.clock')?.textContent.trim() || '',
        // 减弱透明 → 材质应当变成实心（不透明），而不是继续半透明
        background: style.backgroundColor,
        backdrop: style.backdropFilter || style.webkitBackdropFilter || '',
        // 减弱动效 → 扩散环不该还在动
        ringAnimation: ring.animationName,
        // 但「录制中」这个状态必须还在（红点仍在）
        coreVisible: !!bar.querySelector('.core')
      }
    `)
    console.log('  减弱动效/透明时：', JSON.stringify(a11y))
    check('减弱动效时控制条照样渲染且计时正常', a11y.hasBar && /\d{2}:\d{2}/.test(a11y.clock), a11y.clock)
    check('减弱动效时停掉扩散动画（换成静态表达）', a11y.ringAnimation === 'none', a11y.ringAnimation)
    check('减弱动效时仍保留「正在录制」的状态表达', a11y.coreVisible)
    check('减弱透明时材质变成实心（不再是半透明）',
      /^rgb\(/.test(a11y.background) && a11y.backdrop === 'none',
      `${a11y.background} / ${a11y.backdrop}`)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== D. 拖动：位移必须交给主进程算（渲染层算不准多屏坐标）===')
{
  const chrome = await launchChrome(10722)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })
    await page.evaluate(`
      const start = document.querySelector('.actions .start')
      start.click()
      await new Promise(r => setTimeout(r, 6500))
      return true
    `, 40000)
    await page.mountFloatWindow()
    await sleep(1200)

    const drag = await page.evaluate(`
      const host = document.getElementById('float-app')
      const bar = host.querySelector('.rec-bar')
      const rect = bar.getBoundingClientRect()
      const opts = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX: rect.left + 200, clientY: rect.top + 26 }
      bar.dispatchEvent(new PointerEvent('pointerdown', opts))
      bar.dispatchEvent(new PointerEvent('pointermove', { ...opts, clientX: rect.left + 240 }))
      bar.dispatchEvent(new PointerEvent('pointerup', { ...opts, clientX: rect.left + 240 }))
      await new Promise(r => setTimeout(r, 400))
      const api = window.__api
      return {
        calls: JSON.parse(JSON.stringify(api.__mock.floatCalls)).map(c => c.type),
        draggingClass: bar.classList.contains('is-dragging')
      }
    `)
    console.log('  拖动后：', JSON.stringify(drag))
    check('按下控制条会通知主进程开始拖动', drag.calls.includes('drag-start'), drag.calls.join(','))
    check('拖动中会持续同步位移', drag.calls.includes('drag-move'), drag.calls.join(','))
    check('抬手会结束拖动（不会让主进程一直以为在拖）', drag.calls.includes('drag-end'), drag.calls.join(','))
    check('抬手后不再处于拖动态', drag.draggingClass === false)

    // 点「结束」按钮不该被当成拖动（按钮上的 mousedown 必须留给按钮自己）
    const onButton = await page.evaluate(`
      const bar = document.getElementById('float-app').querySelector('.rec-bar')
      const stop = bar.querySelector('.stop')
      const rect = stop.getBoundingClientRect()
      const before = JSON.parse(JSON.stringify(window.__api.__mock.floatCalls)).length
      stop.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 2, isPrimary: true, button: 0, clientX: rect.left + 10, clientY: rect.top + 10 }))
      await new Promise(r => setTimeout(r, 200))
      const after = JSON.parse(JSON.stringify(window.__api.__mock.floatCalls)).slice(before).map(c => c.type)
      return { added: after }
    `)
    check('按在「结束」按钮上不会误触发拖动', !onButton.added.includes('drag-start'), onButton.added.join(','))

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== E. 骨架契约：scoped 样式失效时控制条不能变成一根隐形条 ===')
/*
 * 置顶控制器窗口里**只有这一条东西**，所以它的样式失效是最危险的一种：
 * 主界面塌了用户看得出「布局坏了」，这里塌了用户看到的是**桌面上什么都没有** ——
 * 既不知道在录，也点不到「结束」，只能去按 F10。
 * 实测过：scoped 一旦失效，控制条会退化成 display:block + 透明底 + 无圆角。
 * 所以断言「它必须还有材质、还是横排、结束按钮还点得到」。
 */
{
  const chrome = await launchChrome(10724)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })
    await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 6500))
      return true
    `, 40000)
    await page.mountFloatWindow()
    await sleep(1000)
    /*
     * 必须**挂载之后**再抹 data-v-*。
     * 置顶窗那一侧是重新 import 一次产物，属性是新加的；在挂载前抹掉等于什么都没测
     * （第一版就是这么写的，断言全过、其实测的是正常状态）。
     */
    await page.evaluate(`
      for (const el of document.querySelectorAll('*')) {
        for (const name of [...el.getAttributeNames()]) {
          if (name.startsWith('data-v-')) el.removeAttribute(name)
        }
      }
      return 'stripped'
    `)
    await sleep(600)
    const bare = await page.evaluate(`
      const bar = document.getElementById('float-app')?.querySelector('.rec-bar')
      if (!bar) return { hasBar: false }
      const st = getComputedStyle(bar)
      const stop = bar.querySelector('.stop')
      const rect = bar.getBoundingClientRect()
      return {
        hasBar: true,
        display: st.display,
        radius: parseFloat(st.borderTopLeftRadius),
        background: st.backgroundColor,
        width: Math.round(rect.width),
        stopDisplay: stop ? getComputedStyle(stop).display : '',
        stopHeight: stop ? Math.round(stop.getBoundingClientRect().height) : 0,
        stopClickable: stop ? stop.getBoundingClientRect().width > 40 : false,
        // 图标不能退回浏览器默认的 300×150
        svgWidth: Math.round(bar.querySelector('svg')?.getBoundingClientRect().width || 0)
      }
    `)
    console.log('  scoped 失效后：', JSON.stringify(bare))
    check('scoped 失效时控制条仍然可见（不是一根透明条）',
      bare.hasBar && bare.background !== 'rgba(0, 0, 0, 0)', bare.background)
    check('scoped 失效时仍是横排胶囊（不是竖着散开）',
      bare.display === 'flex' && bare.radius >= 20, `${bare.display} / ${bare.radius}px`)
    check('scoped 失效时「结束」按钮仍点得到（否则用户只能去按 F10）',
      bare.stopDisplay === 'flex' && bare.stopClickable, `${bare.stopDisplay} ${bare.stopHeight}px`)
    check('scoped 失效时图标不会退回 300×150 把整条撑破',
      bare.svgWidth > 0 && bare.svgWidth < 40, `${bare.svgWidth}px`)
    check('scoped 失效时控制条不超出窗口宽度', bare.width <= 400, `${bare.width}px`)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== F. 失联看门狗：主窗口不推心跳时控制条必须改口 ===')
/*
 * 这条断言是为了钉住一个真缺陷：早先的代码里 `floatConnected` 只有被置 true 的地方，
 * **没有任何地方置 false** —— 那句「与录制窗口失联」永远不可能出现。
 * 主窗口一旦被会话重置卸载，用户会对着一条停在 00:12 的控制条以为还在录。
 * 所以这里真的等过心跳超时窗口，确认它改口。
 */
{
  const chrome = await launchChrome(10725)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })
    await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 6500))
      return true
    `, 40000)
    await page.mountFloatWindow()
    await sleep(1500)

    // 挂载后会报一次到、主窗口回一次状态，此时应当是「连通」的。
    const online = await page.evaluate(`
      const bar = document.getElementById('float-app').querySelector('.rec-bar')
      return {
        disconnectedClass: bar.classList.contains('is-disconnected'),
        offline: bar.querySelector('.offline')?.textContent.trim() || ''
      }
    `)
    check('刚挂上时是连通的（不报失联）',
      online.disconnectedClass === false && online.offline === '',
      JSON.stringify(online))

    // 掐断转发：主窗口推的心跳再也到不了悬浮窗（模拟宿主转发中断 / 主窗口被卸载）。
    await page.evaluate(`
      window.__floatBus.toFloat.emit = () => {}
      return true
    `)
    // 看门狗 2 秒一跳、阈值 6 秒，等 9 秒足够。
    await sleep(9000)

    const offline = await page.evaluate(`
      const bar = document.getElementById('float-app').querySelector('.rec-bar')
      return {
        disconnectedClass: bar.classList.contains('is-disconnected'),
        offline: bar.querySelector('.offline')?.textContent.trim() || '',
        stillHasStop: !!bar.querySelector('.stop')
      }
    `)
    console.log('  掐断转发 9 秒后：', JSON.stringify(offline))
    check('主窗口不再推心跳后，控制条如实改口「与录制窗口失联」',
      offline.disconnectedClass === true && offline.offline.includes('失联'),
      JSON.stringify(offline))
    check('失联状态下仍然能点「结束」（不能把用户困住）', offline.stillHasStop)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== G. 宿主真实悬浮窗 DOM 链：控制条不能被 grid + overflow:auto 挤扁 ===')
/*
 * 前面几段把控制条挂在「父级只有 #app」的简化骨架里，而**真实宿主**中间还夹着两层：
 *   main.plugin-float-window（透明外壳）
 *     div.remote-plugin-host（style.css: display:grid; height:100%; overflow:auto）
 * 这两层是从 desktop-client 源码抄来的，不是我猜的。
 *
 * 为什么必须单独验：插件自己的骨架契约是按「父级只有 #app」写的，
 * 而 grid + overflow:auto 的宿主容器一旦没兜住，表现是控制条被挤扁或冒出滚动条 ——
 * 这两种在只看插件自己的自检里**都看不见**。宿主的烟测也测不到，
 * 因为它用的是内置 smoke 插件，不是这份产物。
 */
{
  const chrome = await launchChrome(10726)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })
    await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 6500))
      return true
    `, 40000)
    // 关键：用宿主真实的 DOM 链挂载，而不是简化的单层容器。
    await page.mountFloatWindow({ hostChain: true, width: 392, height: 60 })
    await sleep(1500)

    const chained = await page.evaluate(`
      const mount = document.getElementById('float-app')
      const shell = mount.querySelector('.plugin-float-window')
      const inner = mount.querySelector('.remote-plugin-host')
      const bar = mount.querySelector('.rec-bar')
      if (!bar) return { hasBar: false }
      const rect = bar.getBoundingClientRect()
      const shellRect = shell.getBoundingClientRect()
      const innerRect = inner.getBoundingClientRect()
      return {
        hasBar: true,
        // 控制条必须撑满那一格，而不是缩成内容高度或溢出
        barW: Math.round(rect.width),
        barH: Math.round(rect.height),
        innerW: Math.round(innerRect.width),
        innerH: Math.round(innerRect.height),
        shellW: Math.round(shellRect.width),
        shellH: Math.round(shellRect.height),
        // 宿主容器是 overflow:auto —— 只要控制条不超出，就不该出现滚动条
        innerScrollH: inner.scrollHeight,
        innerClientH: inner.clientHeight,
        innerScrollW: inner.scrollWidth,
        innerClientW: inner.clientWidth,
        display: getComputedStyle(bar).display,
        clock: bar.querySelector('.clock')?.textContent.trim() || '',
        stopClickable: (() => {
          const s = bar.querySelector('.stop')
          return s ? s.getBoundingClientRect().width > 40 && s.getBoundingClientRect().height > 20 : false
        })(),
        // 透明外壳不能画出底色（透明窗里的白底会变成桌面上一个方块）
        shellBg: getComputedStyle(shell).backgroundColor
      }
    `)
    console.log('  宿主真实链路里：', JSON.stringify(chained))

    check('真实链路里控制条仍然渲染出来', chained.hasBar && chained.display === 'flex', chained.display)
    check('控制条撑满宿主给的格子（没有被 grid 挤扁）',
      chained.barH >= 50 && chained.barW >= 380, `${chained.barW}x${chained.barH}`)
    check('控制条与宿主容器同宽同高（没有各自缩水）',
      chained.barW === chained.innerW && chained.barH === chained.innerH,
      `bar ${chained.barW}x${chained.barH} vs inner ${chained.innerW}x${chained.innerH}`)
    check('宿主容器（overflow:auto）没有冒出滚动条',
      chained.innerScrollH <= chained.innerClientH && chained.innerScrollW <= chained.innerClientW,
      `scroll ${chained.innerScrollW}x${chained.innerScrollH} vs client ${chained.innerClientW}x${chained.innerClientH}`)
    check('真实链路里计时正常', /\d{2}:\d{2}/.test(chained.clock), chained.clock)
    check('真实链路里「结束」按钮仍点得到', chained.stopClickable)
    check('透明外壳没有画出底色（否则桌面上会出现一个方块）',
      chained.shellBg === 'rgba(0, 0, 0, 0)' || chained.shellBg === 'transparent', chained.shellBg)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
