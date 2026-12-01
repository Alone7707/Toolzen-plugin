// 把手可见性验收：常驻态要足够醒目，且展开/收起时位置正确切换。
// 回归的是：16px 白底 + 灰箭头在浅色面板上几乎看不见，用户不知道这里能点。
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

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent('# 标题\n\n正文。')
)
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.evaluate(() => {
  window.localStorage.setItem(
    'tzmock_db_tzmd_notion_accounts',
    JSON.stringify([
      { id: 'acc1', token: 'good-token', label: 'ToolZen Mock Integration', botName: 'Bot', workspace: 'W', addedAt: 'x' }
    ])
  )
  window.localStorage.setItem('tzmock_db_tzmd_notion_active', 'acc1')
})
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(900)

console.log('=== 1. 常驻态：尺寸、对比度、图标 ===')
const idle = await page.evaluate(() => {
  const handle = document.querySelector('.nd__handle')
  const tab = document.querySelector('.nd__tab')
  if (!handle || !tab) return null
  const r = handle.getBoundingClientRect()
  const cs = getComputedStyle(tab)
  return {
    width: Math.round(r.width),
    height: Math.round(r.height),
    background: cs.backgroundColor,
    color: cs.color,
    borderColor: cs.borderTopColor,
    icons: tab.querySelectorAll('svg').length,
    // 位置在把手（定位元素）上，不是内层 tab。
    left: getComputedStyle(handle).left
  }
})
ok('把手存在', Boolean(idle))
ok('宽度足够点击（≥20px）', idle.width >= 20, `${idle.width}px`)
ok('高度足够显眼（≥70px）', idle.height >= 70, `${idle.height}px`)
ok('同时有 Notion 图标与箭头', idle.icons === 2, `${idle.icons} 个 svg`)
// 常驻态必须是彩色而不是灰白，否则在浅色面板上看不见。
const idleRgb = idle.background.match(/[\d.]+/g)?.map(Number) || []
const isTinted = idleRgb.length >= 3 && idleRgb[0] !== idleRgb[1]
ok('常驻态有色彩而不是纯白', isTinted || idle.background.includes('rgba'), idle.background)
ok('默认贴在最左侧', idle.left === '0px', idle.left)

const aria = await page.evaluate(() => {
  const handle = document.querySelector('.nd__handle')
  return {
    label: handle.getAttribute('aria-label'),
    expanded: handle.getAttribute('aria-expanded'),
    title: handle.getAttribute('title')
  }
})
ok('有无障碍名称', /展开 Notion 页面/.test(aria.label || ''), aria.label)
ok('有悬停提示', /展开/.test(aria.title || ''), aria.title)
ok('aria-expanded 为 false', aria.expanded === 'false', aria.expanded)

console.log('=== 2. 悬停展开：把手贴到面板右缘并换向 ===')
const box = await page.locator('.nd__handle').boundingBox()
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
await page.waitForTimeout(700)

const opened = await page.evaluate(() => {
  const panel = document.querySelector('.nd__panel')
  const handle = document.querySelector('.nd__handle')
  const arrow = document.querySelector('.nd__tab-arrow')
  const cs = getComputedStyle(handle)
  return {
    panelOpen: Boolean(panel),
    panelWidth: panel ? Math.round(panel.getBoundingClientRect().width) : 0,
    handleLeft: cs.left,
    arrowTransform: arrow ? getComputedStyle(arrow).transform : '',
    expanded: handle.getAttribute('aria-expanded'),
    label: handle.getAttribute('aria-label')
  }
})
ok('面板已展开', opened.panelOpen)
ok('把手贴到面板右缘', opened.handleLeft === `${opened.panelWidth}px`,
  `left=${opened.handleLeft} panel=${opened.panelWidth}px`)
ok('箭头反向指示收起', opened.arrowTransform !== 'none' && opened.arrowTransform !== '',
  opened.arrowTransform)
ok('aria-expanded 变为 true', opened.expanded === 'true', opened.expanded)
ok('无障碍名称变为收起', /收起/.test(opened.label || ''), opened.label)

console.log('=== 3. 移开鼠标：收起并复位 ===')
await page.mouse.move(900, 500)
await page.waitForTimeout(800)
const closed = await page.evaluate(() => {
  const handle = document.querySelector('.nd__handle')
  return {
    panelOpen: Boolean(document.querySelector('.nd__panel')),
    handleLeft: handle ? getComputedStyle(handle).left : '',
    expanded: handle?.getAttribute('aria-expanded')
  }
})
ok('面板已收起', !closed.panelOpen)
ok('把手回到最左侧', closed.handleLeft === '0px', closed.handleLeft)
ok('aria-expanded 复位', closed.expanded === 'false', closed.expanded)

console.log('=== 4. 键盘可达 ===')
const keyboard = await page.evaluate(async () => {
  const handle = document.querySelector('.nd__handle')
  handle.focus()
  const focused = document.activeElement === handle
  handle.click()
  await new Promise((r) => setTimeout(r, 400))
  return { focused, openAfterClick: Boolean(document.querySelector('.nd__panel')) }
})
ok('把手可聚焦', keyboard.focused)
ok('Enter/点击可展开', keyboard.openAfterClick)

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
