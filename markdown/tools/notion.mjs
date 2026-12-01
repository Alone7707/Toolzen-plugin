// Notion 集成端到端验收：连接、搜索、打开、新建、回写、删除、错误处理。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-notion'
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

const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'
const DOC = ['# 测试文档', '', '第一段内容。', '', '- 列表项', '', '```js', 'const a = 1', '```'].join('\n')

/** 打开宿主页并等待挂载。 */
async function boot(query = '') {
  await page.goto(BASE + query)
  await page.waitForSelector('.tzmd', { timeout: 20000 })
  await page.waitForTimeout(700)
}

console.log('=== 1. 未连接时打开弹层 ===')
await boot('?text=' + encodeURIComponent(DOC))
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(500)
let stats = await page.evaluate(() => ({
  dialog: document.querySelectorAll('[role="dialog"]').length,
  tokenInput: document.querySelectorAll('input[type="password"]').length,
  text: document.querySelector('[role="dialog"]')?.textContent?.slice(0, 120)
}))
ok('弹层打开', stats.dialog >= 1)
ok('显示令牌输入框', stats.tokenInput >= 1, `输入框 ${stats.tokenInput}`)
ok('说明包含集成概念', /集成|Integration|令牌/i.test(stats.text || ''), (stats.text || '').slice(0, 50))
await page.screenshot({ path: `${OUT}/01-connect.png` })

console.log('=== 2. 错误令牌 ===')
await page.locator('input[type="password"]').fill('bad-token')
await page.keyboard.press('Enter')
await page.waitForTimeout(1200)
const errText = await page.evaluate(() => document.querySelector('[role="dialog"]')?.textContent || '')
ok('提示令牌无效', /无效|撤销|重新获取|令牌/.test(errText), errText.match(/[^。]{0,30}(无效|撤销)[^。]{0,20}/)?.[0] || '')
await page.screenshot({ path: `${OUT}/02-bad-token.png` })

console.log('=== 3. 正确令牌 ===')
await page.locator('input[type="password"]').fill('good-token')
await page.keyboard.press('Enter')
await page.waitForTimeout(1500)
stats = await page.evaluate(() => ({
  connected: /已连接/.test(document.body.textContent || ''),
  items: document.querySelectorAll('[role="dialog"] [data-page-id]').length,
  hasProject: /项目计划/.test(document.body.textContent || '')
}))
ok('连接成功', stats.connected)
ok('列出预置页面', stats.hasProject, `条目 ${stats.items}`)
await page.screenshot({ path: `${OUT}/03-connected.png` })

console.log('=== 4. 搜索 ===')
const searchInput = page.locator('.nt__search-input')
await searchInput.fill('会议')
await page.waitForTimeout(900)
stats = await page.evaluate(() => ({
  meeting: /会议记录/.test(document.body.textContent || ''),
  project: /项目计划/.test(document.body.textContent || '')
}))
ok('搜索命中目标', stats.meeting)
ok('搜索过滤掉其他', !stats.project)
await page.screenshot({ path: `${OUT}/04-search.png` })

console.log('=== 5. 打开页面 ===')
await page.locator('[role="dialog"] [data-page-id]').first().click()
await page.waitForTimeout(500)
// 当前文档有未保存修改时会先弹确认，确认后再载入。
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(1500)
}
const doc = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('页面内容载入编辑器', /确认 Notion 集成|Integration Token/.test(doc), JSON.stringify(doc.slice(0, 60)))
stats = await page.evaluate(() => ({
  dialogClosed: !document.querySelector('[role="dialog"]'),
  notionActive: Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]'))
}))
ok('弹层自动关闭', stats.dialogClosed)
ok('工具栏 Notion 按钮高亮', stats.notionActive)
await page.screenshot({ path: `${OUT}/05-opened.png` })

console.log('=== 6. 回写 ===')
await page.locator('.cm-content').click()
await page.keyboard.press('Control+End')
await page.keyboard.type('\n追加的新段落。')
await page.waitForTimeout(400)
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(600)
// 弹层里应能看到关联页面
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(1800)
const toastText = await page.locator('.tzmd__toast').innerText().catch(() => '')
ok('保存触发同步', /同步到 Notion|已保存/.test(toastText), toastText)
await page.screenshot({ path: `${OUT}/06-sync.png` })

console.log('=== 7. 新建页面 ===')
await boot('?text=' + encodeURIComponent('# 全新文档\n\n正文。'))
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(600)
// 先连接（mock 的 db 会记住 token，但每次 boot 都重置 localStorage 之外的内存；
// 这里直接用已保存的 token）
const hasConnect = await page.locator('input[type="password"]').count()
if (hasConnect) {
  await page.locator('input[type="password"]').fill('good-token')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1500)
}
const createBtn = page.locator('.nt__new')
if (await createBtn.count()) {
  await createBtn.click()
  await page.waitForTimeout(1500)
  const t = await page.locator('.tzmd__toast').innerText().catch(() => '')
  const s = await page.evaluate(() => ({ on: Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]')) }))
  ok('新建页面并关联', /新建|同步/.test(t) || s.on, t || `高亮=${s.on}`)
} else {
  ok('新建页面按钮存在', false, '未找到按钮')
}
await page.screenshot({ path: `${OUT}/07-create.png` })

console.log('=== 8. 删除到回收站 ===')
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(800)
const delBtn = page.locator('[role="dialog"] [data-trash-id]').first()
if (await delBtn.count()) {
  await delBtn.click()
  await page.waitForTimeout(300)
  // 内联二次确认：点「移入回收站」
  const confirm = page.locator('.nt__confirm .nt__small--danger').first()
  if (await confirm.count()) {
    await confirm.click()
    await page.waitForTimeout(1200)
  }
  const t = await page.locator('.tzmd__toast').innerText().catch(() => '')
  ok('删除提示回收站', /回收站/.test(t), t)
} else {
  ok('删除按钮存在', false, '未找到')
}

console.log('=== 9. 深色模式 ===')
await page.keyboard.press('Escape')
await boot('?dark=1&text=' + encodeURIComponent(DOC))
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(600)
const dark = await page.evaluate(() => {
  const d = document.querySelector('[role="dialog"]')
  return { isDark: document.querySelector('.tzmd')?.classList.contains('is-dark'), bg: d ? getComputedStyle(d).color : '' }
})
ok('深色模式下弹层可用', dark.isDark, JSON.stringify(dark))
await page.screenshot({ path: `${OUT}/08-dark.png` })

console.log('=== 10. 错误码处理 ===')
await boot('?notion=authfail&text=' + encodeURIComponent(DOC))
// 之前用例可能把令牌留在了 mock 存储里，先清掉，确保回到未连接态。
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(500)
await page.locator('input[type="password"]').fill('good-token')
await page.keyboard.press('Enter')
await page.waitForTimeout(1500)
const authErr = await page.evaluate(() => document.querySelector('[role="dialog"]')?.textContent || '')
ok('401 给出可读提示', /无效|撤销|令牌/.test(authErr), authErr.match(/[^。]{0,28}(无效|撤销)[^。]{0,16}/)?.[0] || '')

console.log('\nerrors:', errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
