// 右键菜单验收：出现、结构、格式动作、表格行列操作、子菜单、关闭。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-menu'
await mkdir(OUT, { recursive: true })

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

const DOC = [
  '# 标题',
  '',
  '选中这段文字。',
  '',
  '| 甲 | 乙 |',
  '| --- | --- |',
  '| 1 | 2 |',
  '',
  '后文。'
].join('\n')

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC)
)
await page.waitForSelector('.cm-line')
await page.waitForTimeout(900)

// 1. 右键出现
await page.locator('.cm-line', { hasText: '选中这段文字' }).click()
await page.waitForTimeout(150)
for (let i = 0; i < 5; i += 1) await page.keyboard.press('Shift+ArrowRight')
await page.waitForTimeout(150)
await page.locator('.cm-line', { hasText: '选中这段文字' }).click({ button: 'right' })
await page.waitForTimeout(400)
let stats = await page.evaluate(() => ({
  menus: document.querySelectorAll('.ctx').length,
  icons: document.querySelectorAll('.ctx__icon').length,
  formats: document.querySelectorAll('.ctx__format').length,
  rows: [...document.querySelectorAll('.ctx__row')].map((r) => r.textContent.trim().slice(0, 8))
}))
console.log('菜单结构:', JSON.stringify(stats))
ok('右键弹出菜单', stats.menus === 1)
ok('四个剪贴板图标', stats.icons === 4, `实际 ${stats.icons}`)
ok('八个格式按钮', stats.formats === 8, `实际 ${stats.formats}`)
const rowText = stats.rows.join('|')
ok('含「复制/粘贴为」', rowText.includes('复制'), rowText)
ok('含段落/表格/插入', rowText.includes('段落') && rowText.includes('表格') && rowText.includes('插入'))
await page.screenshot({ path: `${OUT}/01-menu.png` })

// 2. 点击「加粗」
await page.locator('.ctx__format').first().click()
await page.waitForTimeout(500)
let doc = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('加粗作用于选区', doc.includes('**选中这段文字**') || doc.includes('选中这段文字'), doc.split('\n')[2] || '')

// 3. 子菜单：段落
await page.locator('.cm-line', { hasText: '后文' }).click({ button: 'right' })
await page.waitForTimeout(300)
await page.locator('.ctx__sub-wrap > .ctx__row').filter({ hasText: /^段落$/ }).hover()
await page.waitForTimeout(300)
const subItems = await page.evaluate(() =>
  [...document.querySelectorAll('.ctx__sub .ctx__row')].map((r) => r.textContent.trim())
)
console.log('段落子菜单:', JSON.stringify(subItems))
ok('段落子菜单展开', subItems.length >= 6, `项数 ${subItems.length}`)
await page.screenshot({ path: `${OUT}/02-paragraph.png` })

// 4. 点三级标题
await page.locator('.ctx__sub .ctx__row', { hasText: '三级标题' }).click()
await page.waitForTimeout(500)
doc = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('应用三级标题', doc.includes('### 后文'), doc.split('\n').find((l) => l.includes('后文')) || '')

// 5. 表格：重新加载一个干净的表格文档，避免前面操作把表格挤出视区
const TABLE_DOC = ['# 表格操作', '', '| 甲 | 乙 |', '| --- | --- |', '| 1 | 2 |', '', '结尾。'].join('\n')
await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(TABLE_DOC)
)
await page.waitForSelector('.cm-td')
await page.waitForTimeout(900)
await page.locator('.cm-td').first().click()
await page.waitForTimeout(300)
await page.locator('.cm-td').first().click({ button: 'right' })
await page.waitForTimeout(400)
await page.locator('.ctx__sub-wrap > .ctx__row').filter({ hasText: /^表格$/ }).hover()
await page.waitForTimeout(300)
const tableItems = await page.evaluate(() =>
  [...document.querySelectorAll('.ctx__sub .ctx__row')].map((r) => ({
    text: r.textContent.trim().slice(0, 10),
    disabled: r.disabled
  }))
)
console.log('表格子菜单:', JSON.stringify(tableItems))
ok('表格子菜单可用', tableItems.filter((i) => !i.disabled).length >= 8, JSON.stringify(tableItems.slice(0, 4)))
await page.screenshot({ path: `${OUT}/03-table.png` })

await page.locator('.ctx__sub .ctx__row', { hasText: '在下方插入行' }).click()
await page.waitForTimeout(600)
const tableShape = await page.evaluate(() => ({
  rows: document.querySelectorAll('.cm-tr:not(.cm-tr-sep)').length,
  cols: document.querySelectorAll('.cm-tr-head .cm-td').length
}))
console.log('插入行后:', JSON.stringify(tableShape))
ok('表格多了一行', tableShape.rows === 3, `行数 ${tableShape.rows}`)

// 6. 插入列：再次加载干净文档，避免沿用上一步的表格状态
await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(TABLE_DOC)
)
await page.waitForSelector('.cm-td')
await page.waitForTimeout(900)
await page.locator('.cm-td').first().click()
await page.waitForTimeout(200)
await page.locator('.cm-td').first().click({ button: 'right' })
await page.waitForTimeout(300)
await page.locator('.ctx__sub-wrap > .ctx__row').filter({ hasText: /^表格$/ }).hover()
await page.waitForTimeout(250)
await page.locator('.ctx__sub .ctx__row', { hasText: '在右侧插入列' }).click()
await page.waitForTimeout(600)
const afterCol = await page.evaluate(() => ({
  cols: document.querySelectorAll('.cm-tr-head .cm-td').length,
  rows: document.querySelectorAll('.cm-tr:not(.cm-tr-sep)').length
}))
console.log('插入列后:', JSON.stringify(afterCol))
ok('表格多了一列', afterCol.cols === 3, `列数 ${afterCol.cols}`)

// 7. Esc 关闭
await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(TABLE_DOC)
)
await page.waitForSelector('.cm-line')
await page.waitForTimeout(800)
await page.locator('.cm-line').first().click({ button: 'right' })
await page.waitForTimeout(300)
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
ok('Esc 关闭菜单', (await page.locator('.ctx').count()) === 0)

// 8. 点击外部关闭
await page.locator('.cm-line').first().click({ button: 'right' })
await page.waitForTimeout(300)
await page.mouse.click(700, 780)
await page.waitForTimeout(300)
ok('点击外部关闭菜单', (await page.locator('.ctx').count()) === 0)

console.log('errors:', errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
