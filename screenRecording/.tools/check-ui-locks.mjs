/*
 * 四项用户反馈的回归验收。
 *
 * 需求原文（用户逐条提的）：
 *   ① 「开始录制倒计时 321 的遮罩层覆盖整个界面」—— 遮罩必须盖住顶栏与右侧配置栏，
 *      而不只是中间那块内容区；否则倒计时期间用户还能点 Tab 切模式、改配置。
 *   ② 「tab 栏已激活状态再点击不要再触发重新加载」—— 点当前已激活的 Tab
 *      不该再走一遍 handleModeChange（它会释放预览流并重新取流，画面会黑一下）。
 *   ③ 「录制完成页面上 tab 栏还能切换，但界面还是录制完成的界面，
 *       我希望 tab 栏不能点击，设置也不可点击」—— 结果页必须把顶栏整个禁用。
 *   ④ 「窗口录制和区域录制现在是没有倒计时的，我希望加上」——
 *      三种模式都要有倒计时（且设置面板里都能配）。
 *
 * 另有第 ④ 条的后半段（「这两个模式不像全屏录制，开始录制时会隐藏界面的，
 * 会出现如图的界面」）：宿主可以把插件页放进**独立窗口**，而插件原先只调
 * hideMainWindowKeepAlive（只收主窗体），于是独立窗口模式下界面留在屏幕上。
 * 这一条在 check-self-window-hide.mjs 里验，因为它要另一套窗口类型。
 *
 * 用法：node .tools/check-ui-locks.mjs
 */
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== ① 倒计时遮罩覆盖整个界面 ===')
{
  const chrome = await launchChrome(10700)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200, exposeScreenCapture: true, exposeSources: false
    })

    // 点开始 → 进入倒计时，量遮罩与顶栏/配置栏的几何关系。
    const geo = await page.evaluate(`
      const start = document.querySelector('.actions .start') || document.querySelector('.float-start')
      if (!start) return { ok: false, reason: '没找到开始按钮' }
      start.click()
      await new Promise(r => setTimeout(r, 900))
      const mask = document.querySelector('.countdown')
      const header = document.querySelector('.app-header')
      const panel = document.querySelector('.settings-panel')
      const root = document.querySelector('.sr-root')
      if (!mask) return { ok: false, reason: '遮罩没出现' }
      const m = mask.getBoundingClientRect()
      const h = header ? header.getBoundingClientRect() : null
      const p = panel ? panel.getBoundingClientRect() : null
      const rr = root.getBoundingClientRect()
      // 遮罩是否真的盖住了顶栏 / 配置栏（用它们的中心点做命中测试）。
      const hits = (el) => {
        if (!el) return null
        const b = el.getBoundingClientRect()
        const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)
        return Boolean(top && (top === mask || mask.contains(top)))
      }
      return {
        ok: true,
        stage: root.dataset.stage,
        mask: { w: Math.round(m.width), h: Math.round(m.height), top: Math.round(m.top), left: Math.round(m.left) },
        root: { w: Math.round(rr.width), h: Math.round(rr.height), top: Math.round(rr.top), left: Math.round(rr.left) },
        headerCenter: h ? { x: Math.round(h.left + h.width / 2), y: Math.round(h.top + h.height / 2) } : null,
        coversHeader: hits(header),
        coversPanel: hits(panel),
        hasPanel: Boolean(panel),
        // 顶栏与配置栏是不是遮罩的**兄弟**（说明遮罩挂在根节点、不在内容区里）。
        maskParentIsRoot: mask.parentElement === root
      }
    `)
    console.log('  几何：', JSON.stringify(geo))

    check('点开始后进入倒计时', geo.ok && geo.stage === 'countdown', `阶段=${geo.stage}`)
    check('遮罩挂在根节点上（不是内容区里）', geo.maskParentIsRoot === true)
    check('遮罩铺满整个插件窗口（宽高与根节点一致）',
      geo.ok && Math.abs(geo.mask.w - geo.root.w) <= 1 && Math.abs(geo.mask.h - geo.root.h) <= 1,
      `遮罩 ${geo.mask.w}x${geo.mask.h} vs 根 ${geo.root.w}x${geo.root.h}`)
    check('遮罩盖住了顶部模式 Tab 栏', geo.coversHeader === true)
    check('遮罩盖住了右侧配置栏', geo.hasPanel === false || geo.coversPanel === true,
      geo.hasPanel ? '' : '（该模式下没有配置栏，跳过）')
    check('遮罩从窗口左上角开始（不是从内容区开始）',
      Math.abs(geo.mask.top - geo.root.top) <= 1 && Math.abs(geo.mask.left - geo.root.left) <= 1,
      `遮罩原点 (${geo.mask.left},${geo.mask.top}) vs 根 (${geo.root.left},${geo.root.top})`)

    // 倒计时期间点 Tab：不该切走模式（遮罩挡住了，且 handleModeChange 也会挡）。
    const duringClick = await page.evaluate(`
      const before = document.querySelector('.sr-root').dataset.stage
      const tabs = [...document.querySelectorAll('.app-header .tab')]
      const winTab = tabs.find(t => /窗口/.test(t.textContent || ''))
      if (winTab) winTab.click()
      await new Promise(r => setTimeout(r, 600))
      return {
        before,
        after: document.querySelector('.sr-root').dataset.stage,
        activeTab: document.querySelector('.app-header .tab.is-active')?.textContent.trim() || ''
      }
    `)
    check('倒计时期间点 Tab 不会切走模式（遮罩挡住了）',
      duringClick.after === 'countdown', JSON.stringify(duringClick))

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== ② 已激活的 Tab 再点不重新加载 ===')
{
  const chrome = await launchChrome(10701)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2200, exposeScreenCapture: true, exposeSources: false
    })

    /*
     * 判据：点已激活 Tab 之后**取流次数不变**。
     * 若它走了 handleModeChange，里面会 releasePreviewStream() + ensurePreviewStream()，
     * 取流次数必然增加 —— 那正是用户说的「重新加载」。
     */
    const same = await page.evaluate(`
      const api = window.__api
      const count = () => (api.__mock.requestedSources || []).length
      const before = count()
      const tabs = [...document.querySelectorAll('.app-header .tab')]
      const active = tabs.find(t => t.classList.contains('is-active'))
      if (!active) return { ok: false, reason: '没有已激活的 Tab' }
      active.click()
      await new Promise(r => setTimeout(r, 900))
      return {
        ok: true,
        label: active.textContent.trim(),
        before,
        after: count(),
        activeStill: document.querySelector('.app-header .tab.is-active')?.textContent.trim() || '',
        stage: document.querySelector('.sr-root').dataset.stage
      }
    `)
    console.log('  点已激活 Tab：', JSON.stringify(same))
    check('点已激活的 Tab 不重新取流（不触发重新加载）',
      same.ok && same.after === same.before, `取流 ${same.before} → ${same.after}`)
    check('点已激活的 Tab 后它仍是激活态', same.ok && same.activeStill === same.label, same.activeStill)

    // 对照：点**另一个** Tab 必须真的切模式（别把这条也一起挡掉了）。
    const other = await page.evaluate(`
      const tabs = [...document.querySelectorAll('.app-header .tab')]
      const target = tabs.find(t => !t.classList.contains('is-active'))
      if (!target) return { ok: false, reason: '没有别的 Tab' }
      target.click()
      await new Promise(r => setTimeout(r, 1200))
      return {
        ok: true,
        label: target.textContent.trim(),
        active: document.querySelector('.app-header .tab.is-active')?.textContent.trim() || ''
      }
    `)
    check('点另一个 Tab 仍然正常切换（没有把切换一起挡掉）',
      other.ok && other.active === other.label, JSON.stringify(other))

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== ③ 结果页禁用 Tab 与设置 ===')
{
  const chrome = await launchChrome(10702)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 60, settle: 2200, exposeScreenCapture: true, exposeSources: false
    })

    // 录一小段并结束，进入结果页。
    const result = await page.evaluate(`
      const start = document.querySelector('.actions .start') || document.querySelector('.float-start')
      if (!start) return { ok: false, reason: '没找到开始按钮' }
      start.click()
      await new Promise(r => setTimeout(r, 8000))
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      await new Promise(r => setTimeout(r, 4000))
      const root = document.querySelector('.sr-root')
      const tabs = [...document.querySelectorAll('.app-header .tab')]
      const settingsBtn = document.querySelector('.app-header .settings')
      const header = document.querySelector('.app-header')
      return {
        ok: true,
        stage: root.dataset.stage,
        tabCount: tabs.length,
        tabsDisabled: tabs.every(t => t.disabled === true),
        settingsDisabled: settingsBtn ? settingsBtn.disabled === true : null,
        headerLocked: header ? header.classList.contains('is-locked') : null,
        hasResult: Boolean(document.querySelector('.result, .result-panel, [class*="result"]'))
      }
    `)
    console.log('  结果页：', JSON.stringify(result))
    check('已进入结果页', result.ok && result.stage === 'result', `阶段=${result.stage}`)
    check('结果页上所有 Tab 都是禁用态', result.tabsDisabled === true, `${result.tabCount} 个 Tab`)
    check('结果页上设置按钮也是禁用态', result.settingsDisabled === true)
    check('结果页顶栏带 is-locked 标记（样式上看得出来点不动）', result.headerLocked === true)

    // 点了也不该有任何反应（stage 不变、设置页不打开）。
    const clicked = await page.evaluate(`
      const tabs = [...document.querySelectorAll('.app-header .tab')]
      const other = tabs.find(t => !t.classList.contains('is-active'))
      if (other) other.click()
      const settingsBtn = document.querySelector('.app-header .settings')
      if (settingsBtn) settingsBtn.click()
      await new Promise(r => setTimeout(r, 900))
      return {
        stage: document.querySelector('.sr-root').dataset.stage,
        settingsOpen: Boolean(document.querySelector('.settings-page')),
        active: document.querySelector('.app-header .tab.is-active')?.textContent.trim() || ''
      }
    `)
    check('结果页点 Tab 没有任何反应（仍停在结果页）', clicked.stage === 'result', JSON.stringify(clicked))
    check('结果页点设置打不开设置页', clicked.settingsOpen === false)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== ④ 窗口 / 区域模式也有倒计时 ===')
{
  for (const [label, mode] of [['窗口录制', 'window'], ['区域录制', 'region']]) {
    const chrome = await launchChrome(10703 + (mode === 'window' ? 0 : 1))
    try {
      const page = await createPage(chrome.port, {
        width: 1200, height: 860, api: 'mock', defaultMode: mode,
        fresh: true, maxFrames: 40, settle: 2600, exposeScreenCapture: true, exposeSources: false
      })

      /*
       * 区域模式要先框选，配置栏才会展开（它是「框完自动展开」的产物）。
       * 所以框选必须排在「读设置分组」之前 —— 否则读到的是收起状态的面板，
       * 看起来像「区域模式没有倒计时设置」，其实只是面板还没出来。
       */
      if (mode === 'region') {
        await page.evaluate(`
          const btn = [...document.querySelectorAll('button')].find(b => /框选|选择区域/.test(b.textContent || ''))
          if (btn) btn.click()
          await new Promise(r => setTimeout(r, 1800))
          return true
        `)
      }

      // 设置面板里要有倒计时分组（用户要能自己配）。
      const groups = await page.evaluate(`
        return [...document.querySelectorAll('.settings-panel .group-title')].map(t => t.textContent.trim())
      `)
      check(`${label}：设置面板提供倒计时分组`, groups.some((g) => g.includes('倒计时')), groups.join(' / '))

      const started = await page.evaluate(`
        const start = document.querySelector('.actions .start') || document.querySelector('.float-start')
        if (!start) return { ok: false, reason: '没找到开始按钮' }
        start.click()
        await new Promise(r => setTimeout(r, 900))
        const root = document.querySelector('.sr-root')
        const num = document.querySelector('.countdown .countdown-num')?.textContent.trim() || ''
        return { ok: true, stage: root.dataset.stage, num, hasMask: Boolean(document.querySelector('.countdown')) }
      `)
      console.log(`  ${label}：`, JSON.stringify(started))
      check(`${label}：点开始先进入倒计时`, started.ok && started.stage === 'countdown', `阶段=${started.stage}`)
      check(`${label}：倒计时显示数字`, /^[0-9]+$/.test(started.num), `数字=${started.num}`)

      // 等倒计时走完 → 进入录制。
      const after = await page.evaluate(`
        await new Promise(r => setTimeout(r, 4500))
        return { stage: document.querySelector('.sr-root').dataset.stage }
      `)
      check(`${label}：倒计时结束后进入录制`, after.stage === 'recording', `阶段=${after.stage}`)

      await page.close()
    } finally {
      chrome.kill()
    }
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
