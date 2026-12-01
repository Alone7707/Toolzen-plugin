// 表格渲染验收：非编辑态显示真实表格，光标进入后回到源码。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-table'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const t = m.text()
  if (/favicon|Failed to load resource|development build/.test(t)) return
  if (m.type() === 'error') errors.push(`console: ${t}`)
})

const DOC = [
  '# 表格测试',
  '',
  '下面是一个表格：',
  '',
  '| 用户痛点 | 解决方案 | 备注 |',
  '| --- | --- | :---: |',
  '| 软件太多，查找麻烦 | 使用快捷搜索快速启动应用 | 常用 |',
  '| 常用网页入口分散 | 提供网页收藏和快速打开 | 高频 |',
  '| 文本处理重复繁琐 | 提供文本格式化、大小写转换等工具 | 中 |',
  '| 开发工具分散 | 提供 JSON 格式化、Base64、URL 编解码等插件 | 中 |',
  '| 常用功能入口不统一 | 通过一个桌面入口聚合所有工具 | 低 |',
  '',
  '表格后的正文。'
].join('\n')

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC)
)
await page.waitForSelector('.cm-line')
await page.waitForTimeout(900)

const check = (name, pass, detail = '') =>
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)

// 光标默认在文档开头（第 1 行），不在表格里 → 应渲染为真实表格。
let stats = await page.evaluate(() => ({
  widgets: document.querySelectorAll('.cm-tr').length,
  tables: document.querySelectorAll('.cm-tr-head').length,
  heads: document.querySelectorAll('.cm-tr-head .cm-td').length,
  rows: document.querySelectorAll('.cm-tr:not(.cm-tr-head):not(.cm-tr-sep)').length,
  sourceLines: [...document.querySelectorAll('.cm-line')].filter((l) =>
    l.textContent.trim().startsWith('|')
  ).length
}))
console.log('渲染态:', JSON.stringify(stats))
check('表格渲染为表格行', stats.tables === 1, `表头行 ${stats.tables}`)
check('表头 3 列', stats.heads === 3, `实际 ${stats.heads}`)
check('数据 5 行', stats.rows === 5, `实际 ${stats.rows}`)
check('源码行已收起', stats.sourceLines === 0, `残留 ${stats.sourceLines} 行`)
await page.screenshot({ path: `${OUT}/01-rendered.png` })

// 点击表格 → 源码态
await page.locator('.cm-tr-head').click()
await page.waitForTimeout(600)
stats = await page.evaluate(() => ({
  widgets: document.querySelectorAll('.cm-tr').length,
  sourceLines: [...document.querySelectorAll('.cm-line')].filter((l) =>
    l.textContent.trim().startsWith('|')
  ).length,
  activeText: document.querySelector('.cm-activeLine')?.textContent?.slice(0, 28),
  focusOk: document.activeElement?.classList?.contains('cm-td') === true,
  focusCls: document.activeElement?.className
}))
console.log('点击后:', JSON.stringify(stats))
check('点击后仍在表格内编辑', stats.widgets === 7 && stats.sourceLines === 0)
check('焦点落在单元格上', stats.focusOk === true, 'activeElement=' + stats.focusCls)
await page.screenshot({ path: `${OUT}/02-source.png` })

// 移动到表格外 → 恢复渲染
await page.locator('.cm-content').click()
await page.keyboard.press('Control+Home')
await page.waitForTimeout(700)
stats = await page.evaluate(() => ({
  widgets: document.querySelectorAll('.cm-tr').length,
  rows: document.querySelectorAll('.cm-tr-head').length
}))
console.log('移出后:', JSON.stringify(stats))
check('光标移出后恢复渲染', stats.widgets === 7 && stats.rows === 1)

// 对齐方式
const aligns = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-tr-head .cm-td')].map((th) => th.style.textAlign)
)
console.log('列对齐:', JSON.stringify(aligns))
check('第三列居中', aligns[2] === 'center', JSON.stringify(aligns))

// 点击定位是否准确（表格渲染后不应影响其他行）
await page.locator('.cm-line', { hasText: '表格后的正文' }).click()
await page.waitForTimeout(400)
const activeText = await page.evaluate(
  () => document.querySelector('.cm-activeLine')?.textContent
)
check('表格下方正文可点击定位', (activeText || '').includes('表格后的正文'), activeText)
await page.screenshot({ path: `${OUT}/03-after.png` })

console.log('errors:', errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
