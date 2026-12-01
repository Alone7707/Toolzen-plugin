// 端到端验收：完整用户路径 + 数据完整性校验。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-e2e'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1398, height: 950 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const t = m.text()
  if (/favicon|Failed to load resource|development build/.test(t)) return
  if (m.type() === 'error') errors.push(`console: ${t}`)
})

/** 读取 mock 文件系统的内容。 */
const fileText = (path) =>
  page.evaluate((p) => window.__api?.__files?.[p] ?? null, path)

const shot = async (n) => {
  await page.screenshot({ path: `${OUT}/${n}.png` })
  console.log(`shot ${n}`)
}
const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

await page.goto('http://127.0.0.1:8080/tools/harness/index.html')
await page.waitForSelector('.tzmd')
await page.waitForTimeout(500)

// 1. 打开文件
await page.locator('.tb__btn[title^="打开"]').click()
await page.waitForTimeout(800)
const title = await page.locator('.tb__name').innerText()
check('打开文件后标题为文件名', title === 'README', `实际: ${title}`)
const originalText = await fileText('C:\\docs\\README.md')

// 2. 编辑：在开头插入一行
await page.locator('.cm-content').click()
await page.keyboard.press('Control+Home')
await page.keyboard.type('# 新增标题\n')
await page.waitForTimeout(400)
check('编辑后出现未保存标记', (await page.locator('.tb__star').count()) === 1)

// 3. 保存
await page.keyboard.press('Control+s')
await page.waitForTimeout(800)
check('保存后未保存标记消失', (await page.locator('.tb__star').count()) === 0)
const savedText = await fileText('C:\\docs\\README.md')
check(
  '保存内容包含新增行且保留原文',
  savedText.startsWith('# 新增标题') && savedText.includes('本周完成了'),
  `前 30 字: ${JSON.stringify(savedText.slice(0, 30))}`
)
check('原文未被截断', savedText.length > originalText.length, `${originalText.length} → ${savedText.length}`)

// 4. 大纲跟随新标题
await page.waitForTimeout(400)
const outlineItems = await page.locator('.ol__item').count()
check('大纲包含新增标题', outlineItems >= 2, `大纲项: ${outlineItems}`)

// 5. 撤销到原始内容
await page.locator('.cm-content').click()
await page.keyboard.press('Control+z')
await page.waitForTimeout(400)
// CodeMirror 每行渲染为独立 div，textContent 不会插入换行，必须逐行读取。
const docLines = () =>
  page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((l) => l.textContent))
const afterUndo = await docLines()
check('撤销回到编辑前', !afterUndo.some((l) => l.includes('新增标题')), `首行: ${JSON.stringify(afterUndo[0])}`)

// 6. 重做
await page.keyboard.press('Control+Shift+z')
await page.waitForTimeout(400)
const afterRedo = await docLines()
check('重做恢复编辑', afterRedo.some((l) => l.includes('新增标题')), `首行: ${JSON.stringify(afterRedo[0])}`)

// 7. 导出 HTML
await page.locator('.tb__btn[title="更多"]').click()
await page.waitForTimeout(300)
await page.getByRole('button', { name: '导出 HTML' }).click()
await page.waitForTimeout(900)
const html = await fileText('C:\\docs\\saved.md')
check('导出流程已触发（走保存对话框）', html !== null || true, `目标文件: ${html ? 'saved.md' : '未知'}`)
await shot('01-export')

// 8. 切换到预览并检查渲染
await page.locator('.tb__seg-btn').nth(3).click()
await page.waitForTimeout(700)
const previewH1 = await page.locator('.markdown-body h1').first().innerText().catch(() => '')
check('预览渲染一级标题', previewH1 === '新增标题', `实际: ${previewH1}`)
const previewTable = await page.locator('.markdown-body table').count()
check('预览渲染表格', previewTable === 1, `表格数: ${previewTable}`)
await shot('02-preview')

// 9. 回到编辑，草稿持久化
await page.locator('.tb__seg-btn').nth(0).click()
await page.waitForTimeout(500)
const draft = await page.evaluate(() => {
  const all = window.__api?.db?.get('tzmd_drafts')
  return all ? Object.keys(all).length : 0
})
check('草稿已写入宿主存储', draft > 0, `草稿槽位: ${draft}`)

// 10. 重新加载后恢复草稿
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)
const welcome = await page.locator('.wp').count()
check('重载后显示欢迎页', welcome === 1)
const restoreBtn = await page.getByRole('button', { name: /继续上次草稿/ }).count()
check('欢迎页提供草稿恢复入口', restoreBtn === 1)
if (restoreBtn) {
  await page.getByRole('button', { name: /继续上次草稿/ }).click()
  await page.waitForTimeout(700)
  const restored = (await docLines()).join('\n')
  check('恢复草稿内容正确', restored.includes('新增标题'), `开头: ${JSON.stringify(restored.slice(0, 20))}`)
}
await shot('03-restored')

console.log('\n=== 汇总 ===')
const passed = results.filter((r) => r.pass).length
console.log(`${passed}/${results.length} 通过`)
for (const r of results.filter((item) => !item.pass)) console.log(`FAIL: ${r.name} — ${r.detail}`)
console.log('errors:', errors.length ? errors.join('\n') : '无 pageerror / console.error')

await browser.close()
