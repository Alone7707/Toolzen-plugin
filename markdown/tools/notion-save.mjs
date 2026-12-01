// Notion 保存语义验收：从 Notion 打开页面后，保存按钮与 Ctrl+S 都必须直接回写 Notion，
// 不能弹本地「另存为」对话框；切换文档后旧关联必须解除，避免误覆盖。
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

/** 读取 mock 宿主记录的对话框调用（含 save）。 */
const dialogs = () => page.evaluate(() => window.__api.__mock.dialogs.map((d) => d[0]))
/** 读取当前 toast 文案。 */
const toastText = () => page.locator('.tzmd__toast').innerText().catch(() => '')
/** 读取编辑器纯文本。 */
const editorText = () =>
  page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'))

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

await boot('?text=' + encodeURIComponent('# 空白\n\n正文。'))
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

console.log('=== 1. 连接并打开 Notion 页面 ===')
await connect()
await page.locator('[role="dialog"] [data-page-id]').first().click()
await page.waitForTimeout(900)
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(1500)
}
let text = await editorText()
ok('页面已载入', text.trim().length > 0 && /阶段|卡片|深度工作/.test(text), JSON.stringify(text.slice(0, 40)))
let state = await page.evaluate(() => ({
  path: document.querySelector('.sb__item.is-saved')?.textContent?.trim() || '',
  notionOn: Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]'))
}))
ok('工具栏显示已关联 Notion', state.notionOn)

console.log('=== 2. 保存按钮：直接回写，不弹本地对话框 ===')
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.locator('.cm-content').click()
await page.keyboard.press('Control+End')
await page.keyboard.type('\n保存按钮追加的段落。')
await page.waitForTimeout(300)
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(1800)
let used = await dialogs()
let toast = await toastText()
ok('保存未弹出本地保存对话框', !used.includes('save'), JSON.stringify(used))
ok('保存后提示已写入 Notion', /Notion/.test(toast), toast)
ok('保存后不再显示未保存', !/未保存/.test(await page.evaluate(() => document.querySelector('.sb__item')?.parentElement?.textContent || '')))

console.log('=== 3. Ctrl+S：同样直接回写 ===')
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.locator('.cm-content').click()
await page.keyboard.press('Control+End')
await page.keyboard.type('\n快捷键追加的段落。')
await page.waitForTimeout(300)
await page.keyboard.press('Control+s')
await page.waitForTimeout(1800)
used = await dialogs()
toast = await toastText()
ok('Ctrl+S 未弹出本地保存对话框', !used.includes('save'), JSON.stringify(used))
ok('Ctrl+S 提示已写入 Notion', /Notion/.test(toast), toast)

console.log('=== 4. 内容确实写进了 Notion ===')
const notionText = await page.evaluate(() => {
  const state = window.__api.__notion
  // 找到最近编辑的页面：取第一个页面的块文本拼接。
  const pageId = [...state.pages.keys()][0]
  const ids = state.children.get(pageId) || []
  return ids
    .map((id) => {
      const block = state.blocks.get(id)
      const rich = block?.[block.type]?.rich_text || []
      return rich.map((r) => r.plain_text ?? r.text?.content ?? '').join('')
    })
    .join('\n')
})
ok('Notion 侧包含新段落', /追加的段落/.test(notionText), JSON.stringify(notionText.slice(0, 80)))

console.log('=== 5. 切换文档后旧关联解除 ===')
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.locator('.tb__btn[title^="新建"]').click()
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(600)
}
const newState = await page.evaluate(() => ({
  notionOn: Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]')),
  title: document.querySelector('.tb__name')?.textContent?.trim() || ''
}))
ok('新建后不再标记 Notion 关联', !newState.notionOn, JSON.stringify(newState))
// 新建后欢迎页浮层会盖住编辑器，直接聚焦输入，避免点击被拦截。
await page.locator('.cm-content').focus()
await page.keyboard.type('新建的空文档内容。')
await page.waitForTimeout(300)
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.keyboard.press('Control+s')
await page.waitForTimeout(800)
used = await dialogs()
ok('新建文档 Ctrl+S 正常走本地另存为', used.includes('save'), JSON.stringify(used))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

const failed = (await page.evaluate(() => 0), 0)
await browser.close()
console.log('\n完成。')
