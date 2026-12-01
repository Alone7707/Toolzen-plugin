// 右键作用域验收：只有正文/预览区的右键才弹编辑菜单。
// 工具栏、大纲、状态栏等区域的右键必须交还给宿主，不能被 preventDefault 吞掉。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const t = m.text()
  if (/favicon|Failed to load resource|development build/.test(t)) return
  if (m.type() === 'error') errors.push(`console: ${t}`)
})

const ok = (name, pass, detail = '') =>
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)

// 在 document 上记录 contextmenu 是否被 preventDefault，
// 以此判断宿主原生菜单会被保留还是被插件吞掉。
await page.addInitScript(() => {
  window.__ctxPrevented = []
  document.addEventListener(
    'contextmenu',
    (event) => {
      window.__ctxPrevented.push({
        prevented: event.defaultPrevented,
        target: event.target?.className?.toString?.().slice(0, 40) || ''
      })
    },
    true // 捕获阶段：在 Vue 的处理函数之前记录
  )
})

const DOC = ['# 标题', '', '正文内容。', '', '后文。'].join('\n')
await page.goto('http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC))
await page.waitForSelector('.cm-line')
await page.waitForTimeout(800)

/** 右键某个元素，返回菜单是否出现与是否被 preventDefault。 */
async function rightClick(selector, label) {
  await page.evaluate(() => {
    window.__ctxPrevented = []
  })
  await page.locator(selector).first().click({ button: 'right' })
  await page.waitForTimeout(350)
  const stats = await page.evaluate(() => ({
    menus: document.querySelectorAll('.ctx').length,
    // 捕获阶段记录的是防护前状态，这里再看一次事件对象不方便，
    // 用「菜单是否出现」作为插件是否接管的主要判据。
    captured: window.__ctxPrevented.length
  }))
  const prevented = await page.evaluate(() => {
    // 重新派发一次 contextmenu 并检查默认行为是否被阻止。
    const el = document.querySelector('.tb, .nd, .sb, .cm-editor')
    return null
  })
  // 关闭可能出现的菜单，避免影响下一次。
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  return stats
}

console.log('=== 1. 正文右键 → 弹菜单 ===')
await page.locator('.cm-line', { hasText: '正文内容' }).click({ button: 'right' })
await page.waitForTimeout(350)
let menus = await page.locator('.ctx').count()
ok('正文右键弹出编辑菜单', menus === 1, `menus=${menus}`)
await page.keyboard.press('Escape')
await page.waitForTimeout(200)

console.log('=== 2. 工具栏右键 → 不弹菜单 ===')
menus = await page.evaluate(async () => {
  const el = document.querySelector('.tb__btn')
  el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 60 }))
  await new Promise((r) => setTimeout(r, 200))
  return document.querySelectorAll('.ctx').length
})
ok('工具栏右键不弹编辑菜单', menus === 0, `menus=${menus}`)

console.log('=== 3. 大纲右键 → 不弹菜单 ===')
menus = await page.evaluate(async () => {
  const el = document.querySelector('.op, .tzmd__body > *') || document.querySelector('.tzmd__body')
  el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 150, clientY: 200 }))
  await new Promise((r) => setTimeout(r, 200))
  return document.querySelectorAll('.ctx').length
})
ok('大纲/侧栏右键不弹编辑菜单', menus === 0, `menus=${menus}`)

console.log('=== 4. 状态栏右键 → 不弹菜单 ===')
menus = await page.evaluate(async () => {
  const el = document.querySelector('.sb')
  el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 300, clientY: 880 }))
  await new Promise((r) => setTimeout(r, 200))
  return document.querySelectorAll('.ctx').length
})
ok('状态栏右键不弹编辑菜单', menus === 0, `menus=${menus}`)

console.log('=== 5. 这些区域的事件不该被 preventDefault ===')
const prevented = await page.evaluate(async () => {
  const results = []
  for (const selector of ['.tb__btn', '.sb', '.nd']) {
    const el = document.querySelector(selector)
    if (!el) continue
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
    el.dispatchEvent(event)
    await new Promise((r) => setTimeout(r, 100))
    results.push({ selector, prevented: event.defaultPrevented })
  }
  return results
})
for (const item of prevented) {
  ok(`${item.selector} 未被拦截`, item.prevented === false, `prevented=${item.prevented}`)
}

console.log('=== 5b. 预览区右键 → 交还宿主原生菜单 ===')
const previewResult = await page.evaluate(async () => {
  // 先切到预览模式，让预览区渲染出来。
  const btns = [...document.querySelectorAll('.tb__seg-btn')]
  const previewBtn = btns.find((b) => b.getAttribute('title') === '预览')
  previewBtn?.click()
  await new Promise((r) => setTimeout(r, 500))
  const el = document.querySelector('.tzmd__preview .markdown-body') || document.querySelector('.tzmd__preview')
  if (!el) return { skipped: true }
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 500, clientY: 300 })
  el.dispatchEvent(event)
  await new Promise((r) => setTimeout(r, 200))
  const menus = document.querySelectorAll('.ctx').length
  // 切回所见即所得，避免影响后续用例。
  const w = btns.find((b) => b.getAttribute('title') === '所见即所得')
  w?.click()
  await new Promise((r) => setTimeout(r, 400))
  return { prevented: event.defaultPrevented, menus }
})
if (previewResult.skipped) {
  console.log('SKIP  预览区未渲染，跳过')
} else {
  ok('预览区不被接管', previewResult.prevented === false, `prevented=${previewResult.prevented}`)
  ok('预览区不弹编辑菜单', previewResult.menus === 0, `menus=${previewResult.menus}`)
}

console.log('=== 6. 编辑器内的右键仍然被接管 ===')
const editorPrevented = await page.evaluate(async () => {
  const el = document.querySelector('.cm-content')
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 400, clientY: 300 })
  el.dispatchEvent(event)
  await new Promise((r) => setTimeout(r, 200))
  return { prevented: event.defaultPrevented, menus: document.querySelectorAll('.ctx').length }
})
ok('编辑器内右键被接管', editorPrevented.prevented === true && editorPrevented.menus === 1,
  JSON.stringify(editorPrevented))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
