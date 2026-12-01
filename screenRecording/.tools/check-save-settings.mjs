/*
 * 回归：设置页的「保存位置」区块。
 *
 * 用户要的是「结束录制自动保存到系统视频目录」，那设置里必须能看见并改：
 *   · 自动保存开关；
 *   · 当前实际会存到哪个目录，以及**这个目录是哪来的**（系统给的 / 自己选的）；
 *   · 换目录的入口。
 *
 * 为什么要单独测「目录来源」的文案：用户改了目录却没生效时，
 * 界面必须能解释为什么（系统目录优先于用户配置），否则他只会觉得「设置没用」。
 *
 * 用法：node .tools/check-save-settings.mjs
 */
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 打开设置页并读「保存位置」区块。 */
const OPEN_AND_READ = `
  // 从侧栏进设置（与真实用户路径一致）。
  const gear = document.querySelector('.icon-button[title*="设置"], .sr-root [title*="设置"]')
  if (gear) gear.click()
  await new Promise(r => setTimeout(r, 900))
  const cards = [...document.querySelectorAll('.settings-page .card')]
  const card = cards.find(c => (c.querySelector('.card-title') || {}).textContent?.includes('保存位置'))
  if (!card) return { found: false, titles: cards.map(c => (c.querySelector('.card-title')||{}).textContent?.trim()) }
  const rows = [...card.querySelectorAll('.row')]
  const dirValue = (card.querySelector('.dir-value') || {}).textContent?.trim() || ''
  const chips = [...card.querySelectorAll('.chip')].map(c => ({
    text: c.textContent.trim(),
    on: c.classList.contains('is-on'),
    disabled: c.disabled
  }))
  return {
    found: true,
    dirValue,
    chips,
    rowLabels: rows.map(r => (r.querySelector('.row-label') || {}).textContent?.trim()),
    desc: card.querySelector('.card-desc')?.textContent?.replace(/\\s+/g, ' ').trim() || '',
    hasPickButton: chips.some(c => c.text.includes('更改'))
  }
`

console.log('=== A. 宿主给了系统视频目录：显示该目录，并说明来源是「系统」===')
{
  const chrome = await launchChrome(10790)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 20, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32', standardPaths: { videos: 'C:\\Users\\示例\\Videos' }
    })
    const r = await page.evaluate(OPEN_AND_READ, 30000)
    console.log('  读到：', JSON.stringify(r, null, 2))

    check('设置页里有「保存位置」区块', r.found === true, JSON.stringify(r.titles))
    if (r.found) {
      check('显示当前会存到的目录', r.dirValue.includes('Videos'), r.dirValue)
      check('有自动保存开关且默认开', r.chips.some((c) => c.text === '开' && c.on), JSON.stringify(r.chips))
      check('有「更改…」按钮', r.hasPickButton === true)
      check('说明目录来自系统（不是让用户自己猜）',
        r.desc.includes('系统视频目录'), r.desc)
    }
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 宿主没给目录：如实说明「未确定」并引导去选 ===')
{
  const chrome = await launchChrome(10791)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 20, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32', standardPaths: null
    })
    const r = await page.evaluate(OPEN_AND_READ, 30000)
    console.log('  读到：', JSON.stringify({ dirValue: r.dirValue, desc: r.desc }, null, 2))

    check('目录显示为「未确定」（不假装知道）', r.dirValue.includes('未确定'), r.dirValue)
    check('说明宿主未提供、引导用户去选',
      r.desc.includes('未提供') || r.desc.includes('更改'), r.desc)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== C. 用户选过目录：显示该目录，并说明来源是「你选的」===')
{
  const chrome = await launchChrome(10792)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      maxFrames: 20, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32', standardPaths: null,
      preMount: `
        const saved = { saveDir: 'D:\\\\我的录像', autoSave: true }
        try { localStorage.setItem('screen_recorder:prefs', JSON.stringify(saved)) } catch {}
        try { window.__api.db.put('prefs', saved) } catch {}
      `
    })
    const r = await page.evaluate(OPEN_AND_READ, 30000)
    console.log('  读到：', JSON.stringify({ dirValue: r.dirValue, desc: r.desc }, null, 2))

    check('显示用户选的目录', r.dirValue.includes('我的录像'), r.dirValue)
    check('说明这是「你选择的目录」', r.desc.includes('你选择'), r.desc)
    check('提供「用系统目录」按钮（能改回去）',
      r.chips.some((c) => c.text.includes('用系统目录')), JSON.stringify(r.chips.map((c) => c.text)))
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== D. 更改目录：走目录选择对话框并写进偏好 ===')
{
  const chrome = await launchChrome(10793)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 20, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32', standardPaths: null,
      // 假宿主在对话框里「选」这个目录。
      openDialogResult: ['E:\\录屏归档']
    })
    const r = await page.evaluate(`
      const gear = document.querySelector('.icon-button[title*="设置"], .sr-root [title*="设置"]')
      if (gear) gear.click()
      await new Promise(r => setTimeout(r, 900))
      const card = [...document.querySelectorAll('.settings-page .card')]
        .find(c => (c.querySelector('.card-title') || {}).textContent?.includes('保存位置'))
      const pick = [...card.querySelectorAll('.chip')].find(c => c.textContent.includes('更改'))
      pick.click()
      await new Promise(r => setTimeout(r, 1200))
      const mock = window.__api.__mock
      return {
        dirValue: (card.querySelector('.dir-value') || {}).textContent?.trim() || '',
        stored: mock.store.get('prefs') || null,
        toasts: mock.toasts.slice()
      }
    `, 30000)
    console.log('  选完：', JSON.stringify(r, null, 2))

    check('选完立刻显示新目录', r.dirValue.includes('录屏归档'), r.dirValue)
    check('**目录被写进偏好**（下次进来自动保存用它）',
      r.stored && String(r.stored.saveDir || '').includes('录屏归档'),
      JSON.stringify(r.stored))
    check('给用户反馈（toast）', r.toasts.some((t) => t.includes('录屏归档')), JSON.stringify(r.toasts))
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== E. 关掉自动保存后：录完不自动写盘 ===')
{
  const chrome = await launchChrome(10794)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32', standardPaths: { videos: 'C:\\Users\\示例\\Videos' },
      preMount: `
        const saved = { autoSave: false }
        try { localStorage.setItem('screen_recorder:prefs', JSON.stringify(saved)) } catch {}
        try { window.__api.db.put('prefs', saved) } catch {}
      `
    })
    const r = await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 8000))
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      await new Promise(r => setTimeout(r, 6000))
      const mock = window.__api.__mock
      return {
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        savedFiles: mock.savedFiles.length,
        text: (document.querySelector('.result .meta')?.innerText || '').replace(/\\s+/g, ' ').trim()
      }
    `, 60000)
    console.log('  状态：', JSON.stringify(r))

    check('关掉后录完不自动写盘', r.savedFiles === 0, String(r.savedFiles))
    check('仍然如实提示录像还在内存里、可手动保存',
      r.text.includes('还在内存里') || r.text.includes('保存录像'), r.text)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
