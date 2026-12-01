// 刷新按钮验收：抽屉与弹层的刷新都能重新拉取列表（Notion 端新增页面后能反映出来）。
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

const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'

/** 打开宿主页并等待挂载。 */
async function boot(query = '') {
  await page.goto(BASE + query)
  await page.waitForSelector('.tzmd', { timeout: 20000 })
  await page.waitForTimeout(700)
}

/** 连接第一个账户。 */
async function connect(token = 'good-token') {
  await page.locator('.tb__btn[title="Notion"]').click()
  await page.waitForTimeout(400)
  if (await page.locator('.nt__add').count()) {
    await page.locator('.nt__add').first().click()
    await page.waitForTimeout(300)
  }
  await page.locator('input[type="password"]').fill(token)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1600)
}

/** 往 mock 的 Notion 里加一条页面：复制已有页面的结构，只换 id、标题与所有者。 */
async function addPageInMock({ id, title, owner = 'good-token' }) {
  await page.evaluate(
    ({ id, title, owner }) => {
      const state = window.__api.__notion
      const template = [...state.pages.values()][0]
      const page = JSON.parse(JSON.stringify(template))
      page.id = id
      page.url = `https://www.notion.so/${id.replace(/-/g, '')}`
      page.last_edited_time = '2026-10-23T12:00:00.000Z'
      page.created_time = page.last_edited_time
      page.properties = {
        title: {
          id: 'title',
          type: 'title',
          title: [{ type: 'text', text: { content: title }, plain_text: title }]
        }
      }
      state.pages.set(id, page)
      state.owners.set(id, owner)
      state.blocks.set(id, [])
      state.children.set(id, [])
    },
    { id, title, owner }
  )
}

await boot('?text=' + encodeURIComponent('# 刷新测试\n\n正文。'))
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

console.log('=== 1. 弹层刷新按钮存在 ===')
await connect()
let stats = await page.evaluate(() => ({
  btn: Boolean(document.querySelector('.nt__refresh')),
  label: document.querySelector('.nt__refresh')?.getAttribute('aria-label') || '',
  items: document.querySelectorAll('.nt__item').length
}))
ok('弹层有刷新按钮', stats.btn)
ok('刷新按钮有无障碍名称', stats.label === '重新拉取页面列表', stats.label)
ok('初次加载列出 3 条', stats.items === 3, `items=${stats.items}`)

console.log('=== 2. Notion 端新增页面后，点刷新能拉到 ===')
await addPageInMock({ id: '99999999-9999-4999-8999-999999999999', title: '刷新后新增的页面' })
await page.locator('.nt__refresh').click()
await page.waitForTimeout(1500)
stats = await page.evaluate(() => ({
  items: document.querySelectorAll('.nt__item').length,
  text: document.querySelector('.nt__list')?.textContent || '',
  disabled: Boolean(document.querySelector('.nt__refresh[disabled]'))
}))
ok('刷新后条目数变为 4', stats.items === 4, `items=${stats.items}`)
ok('刷新后能看到新页面', /刷新后新增的页面/.test(stats.text))
ok('刷新结束按钮恢复可用', !stats.disabled)

console.log('=== 3. 搜索结果按当前关键词重查 ===')
await page.locator('.nt__search-input').fill('读书')
await page.waitForTimeout(1200)
let searched = await page.evaluate(() => ({
  items: document.querySelectorAll('.nt__item').length,
  text: document.querySelector('.nt__list')?.textContent || ''
}))
ok('搜索命中读书笔记', searched.items === 1 && /读书笔记/.test(searched.text), `items=${searched.items}`)
await page.locator('.nt__refresh').click()
await page.waitForTimeout(1500)
searched = await page.evaluate(() => ({
  items: document.querySelectorAll('.nt__item').length,
  text: document.querySelector('.nt__list')?.textContent || '',
  head: document.querySelector('.nt__list-head')?.textContent?.trim() || ''
}))
ok('搜索中刷新保持过滤', searched.items === 1 && /读书笔记/.test(searched.text), `items=${searched.items}`)
ok('列表头仍显示搜索结果', /搜索结果/.test(searched.head), searched.head)

// 清空搜索，让后续抽屉与弹层都回到全量列表。
await page.locator('.nt__search-input').fill('')
await page.waitForTimeout(1200)

console.log('=== 4. 抽屉刷新按钮 ===')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)
await page.locator('.nd__handle').hover()
await page.waitForTimeout(600)
stats = await page.evaluate(() => ({
  open: Boolean(document.querySelector('.nd__panel')),
  btn: Boolean(document.querySelector('.nd__refresh')),
  items: document.querySelectorAll('.nd__item').length
}))
ok('抽屉展开', stats.open)
ok('抽屉有刷新按钮', stats.btn)
ok('抽屉列出全部 4 条', stats.items === 4, `items=${stats.items}`)

await addPageInMock({ id: '88888888-8888-4888-8888-888888888888', title: '抽屉刷新出现的页面' })
await page.locator('.nd__refresh').click()
// 抽屉是悬停展开的：重渲染后鼠标需要回到面板内，否则会按 300ms 延迟收起。
const panel = await page.locator('.nd__panel').boundingBox()
if (panel) await page.mouse.move(panel.x + panel.width / 2, panel.y + panel.height / 2)
await page.waitForTimeout(1500)
stats = await page.evaluate(() => ({
  open: Boolean(document.querySelector('.nd__panel')),
  items: document.querySelectorAll('.nd__item').length,
  text: document.querySelector('.nd__list')?.textContent || ''
}))
ok('抽屉刷新后条目增加', stats.open && stats.items === 5, `open=${stats.open} items=${stats.items}`)
ok('抽屉能看到新增页面', /抽屉刷新出现的页面/.test(stats.text))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
