// 抽屉冒烟：连接后把手出现、悬停展开、面板列出全部页面、移出收起。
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

await page.goto('http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent('# 抽屉测试\n\n正文。'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

ok('未连接时没有把手', (await page.locator('.nd').count()) === 0)

await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(400)
await page.locator('input[type="password"]').fill('good-token')
await page.keyboard.press('Enter')
await page.waitForTimeout(1500)
const label = await page.locator('.nt__status-label').innerText().catch(() => '')
ok('账户名取 bot 名称', /ToolZen Mock Integration/.test(label), label)

await page.keyboard.press('Escape')
await page.waitForTimeout(400)
ok('连接后出现把手', (await page.locator('.nd__handle').count()) === 1)

await page.locator('.nd__handle').hover()
await page.waitForTimeout(500)
const opened = await page.evaluate(() => ({
  open: document.querySelector('.nd')?.classList.contains('is-open'),
  panel: Boolean(document.querySelector('.nd__panel')),
  text: document.querySelector('.nd__panel')?.textContent || ''
}))
ok('悬停展开', opened.open && opened.panel)
ok('面板列出全部页面', /项目计划/.test(opened.text) && /会议记录/.test(opened.text), opened.text.slice(0, 60))

await page.mouse.move(760, 500)
await page.waitForTimeout(700)
const closed = await page.evaluate(() => !document.querySelector('.nd')?.classList.contains('is-open'))
ok('移出后收起', closed)

// 打开一个页面，抽屉应自动收起并载入正文。
await page.locator('.nd__handle').hover()
await page.waitForTimeout(400)
await page.locator('.nd__page').first().click()
await page.waitForTimeout(600)
// 有未保存修改时会先弹确认，这里按“放弃并继续”处理。
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(1500)
}
const after = await page.evaluate(() => ({
  open: document.querySelector('.nd')?.classList.contains('is-open'),
  doc: [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'),
  notionOn: Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]'))
}))
ok('打开页面后抽屉收起', !after.open)
ok('正文已载入', /第一阶段|确认 Notion 集成/.test(after.doc), after.doc.slice(0, 40))
ok('工具栏 Notion 按钮高亮', after.notionOn)

console.log('\nerrors:', errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
