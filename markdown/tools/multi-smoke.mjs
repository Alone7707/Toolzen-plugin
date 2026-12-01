// 多账户冒烟：两个令牌互不影响、分段切换、分页追加、断开当前账户。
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

/** 打开弹层并填入一个令牌；弹层已打开时直接在里面追加。 */
async function connect(token, label = '') {
  if (!(await page.locator('[role="dialog"]').count())) {
    await page.locator('.tb__btn[title="Notion"]').click()
    await page.waitForTimeout(400)
  }
  if (await page.locator('.nt__add').count()) {
    await page.locator('.nt__add').first().click()
    await page.waitForTimeout(300)
  }
  await page.locator('input[type="password"]').fill(token)
  if (label) await page.locator('#nt-label').fill(label)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1600)
}

await page.goto('http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent('# 多账户\n\n正文。'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

await connect('good-token')
let stats = await page.evaluate(() => ({
  label: document.querySelector('.nt__status-label')?.textContent?.trim() || '',
  tabs: document.querySelectorAll('.nt__account').length,
  items: document.querySelectorAll('.nt__item').length,
  text: document.querySelector('.nt__list')?.textContent || ''
}))
ok('第一个账户连接成功', /ToolZen Mock Integration/.test(stats.label), stats.label)
ok('列出第一个账户的 3 个页面', stats.items === 3, `items=${stats.items}`)
ok('页面内容正确', /项目计划/.test(stats.text) && !/第二账户/.test(stats.text))

await connect('second-token')
stats = await page.evaluate(() => ({
  label: document.querySelector('.nt__status-label')?.textContent?.trim() || '',
  tabs: document.querySelectorAll('.nt__account').length,
  items: document.querySelectorAll('.nt__item').length,
  text: document.querySelector('.nt__list')?.textContent || '',
  more: Boolean(document.querySelector('.nt__more'))
}))
ok('第二个账户连接成功', /Second Integration/.test(stats.label), stats.label)
ok('出现两个账户分段', stats.tabs === 2, `tabs=${stats.tabs}`)
ok('第二个账户有 50 条第一页', stats.items === 50, `items=${stats.items}`)
ok('第一个账户页面不可见', !/项目计划/.test(stats.text))
ok('有加载更多', stats.more)

await page.locator('.nt__more').click()
await page.waitForTimeout(1200)
const afterMore = await page.locator('.nt__item').count()
ok('加载更多后达到 56 条', afterMore === 56, `items=${afterMore}`)

await page.locator('.nt__account').first().click()
await page.waitForTimeout(1200)
stats = await page.evaluate(() => ({
  label: document.querySelector('.nt__status-label')?.textContent?.trim() || '',
  items: document.querySelectorAll('.nt__item').length,
  text: document.querySelector('.nt__list')?.textContent || ''
}))
ok('切回第一个账户', /ToolZen Mock Integration/.test(stats.label), stats.label)
ok('列表回到第一个账户的 3 条', stats.items === 3, `items=${stats.items}`)
ok('切回后能看到项目计划', /项目计划/.test(stats.text))

// 断开当前（第一个）账户，应自动顺延到剩下的第二个账户。
await page.locator('.nt__link').click()
await page.waitForTimeout(300)
await page.locator('.nt__small--danger').click()
await page.waitForTimeout(1500)
stats = await page.evaluate(() => ({
  label: document.querySelector('.nt__status-label')?.textContent?.trim() || '',
  tabs: document.querySelectorAll('.nt__account').length
}))
ok('断开后顺延到剩余账户', /Second Integration/.test(stats.label), stats.label)
ok('账户分段只剩一个', stats.tabs === 1, `tabs=${stats.tabs}`)

await page.keyboard.press('Escape')
await page.waitForTimeout(300)
// 刷新后账户仍在（宿主 db 持久化）。
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)
const persisted = await page.evaluate(() => Boolean(document.querySelector('.nd__handle')))
ok('刷新后账户持久化', persisted)

console.log('\nerrors:', errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
