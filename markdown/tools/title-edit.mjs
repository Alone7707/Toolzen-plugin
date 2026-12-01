// 标题编辑验收：点工具栏标题可改，回车生效、Esc 取消。
// Notion 文档改页面名并在保存后写回；本地/未命名文档改正文首个 H1。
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

const PAGE_ID = '66666666-3333-4333-8333-333333333333'
const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'

const toolbarTitle = () =>
  page.evaluate(() => document.querySelector('.tb__name')?.textContent?.trim() || '')
const editorText = () =>
  page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'))

/** 点标题进入编辑态。 */
async function startRename() {
  await page.locator('.tb__name--editable').click()
  await page.waitForSelector('.tb__name-input', { timeout: 3000 })
}

console.log('=== 1. 本地文档：改标题改写 H1 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('# 旧标题\n\n正文内容。\n\n## 小节'))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)

ok('初始标题为旧标题', (await toolbarTitle()) === '旧标题', await toolbarTitle())
await startRename()
ok('出现标题输入框', (await page.locator('.tb__name-input').count()) === 1)
const preset = await page.locator('.tb__name-input').inputValue()
ok('输入框带出当前标题', preset === '旧标题', preset)

await page.locator('.tb__name-input').fill('新标题')
await page.keyboard.press('Enter')
await page.waitForTimeout(500)
ok('工具栏标题已更新', (await toolbarTitle()) === '新标题', await toolbarTitle())
let text = await editorText()
ok('H1 已改写', /^# 新标题$/m.test(text), JSON.stringify(text.slice(0, 30)))
ok('正文其他内容未动', /正文内容/.test(text) && /## 小节/.test(text))

console.log('=== 2. Esc 取消不生效 ===')
await startRename()
await page.locator('.tb__name-input').fill('不该生效的名字')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)
ok('Esc 后标题不变', (await toolbarTitle()) === '新标题', await toolbarTitle())
text = await editorText()
ok('Esc 后 H1 不变', /^# 新标题$/m.test(text) && !/不该生效/.test(text))

console.log('=== 3. 空白输入按取消处理 ===')
await startRename()
await page.locator('.tb__name-input').fill('   ')
await page.keyboard.press('Enter')
await page.waitForTimeout(400)
ok('空白输入后标题不变', (await toolbarTitle()) === '新标题', await toolbarTitle())

console.log('=== 4. 没有 H1 的文档：插入一行 H1 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('普通段落开头。\n\n## 二级标题'))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)
await startRename()
await page.locator('.tb__name-input').fill('新增的标题')
await page.keyboard.press('Enter')
await page.waitForTimeout(500)
text = await editorText()
ok('开头插入了 H1', text.startsWith('# 新增的标题'), JSON.stringify(text.slice(0, 40)))
ok('原内容保留', /普通段落开头/.test(text) && /## 二级标题/.test(text))
ok('二级标题未被提升为一级', /^## 二级标题$/m.test(text) && !/^# 二级标题$/m.test(text))

console.log('=== 5. Notion 文档：改页面名并回写 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('# 占位'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]
  let seq = 0
  const makeId = () => `ddddddd${String(++seq).padStart(4, '0')}-0000-4000-8000-000000000000`
  state.pages.set(pageId, {
    object: 'page', id: pageId,
    created_time: '2026-10-20T00:00:00.000Z', last_edited_time: '2026-10-20T00:00:00.000Z',
    created_by: { object: 'user', id: 'bot' }, last_edited_by: { object: 'user', id: 'bot' },
    cover: null, icon: null, parent: { type: 'workspace', workspace: true },
    archived: false, in_trash: false,
    properties: { title: { id: 'title', type: 'title', title: rt('原页面名') } },
    url: `https://www.notion.so/${pageId.replace(/-/g, '')}`, public_url: null
  })
  state.owners.set(pageId, 'good-token')
  const ids = []
  const add = (type, payload) => {
    const b = {
      object: 'block', id: makeId(), parent: { type: 'page_id', page_id: pageId },
      created_time: '2026-10-20T00:00:00.000Z', last_edited_time: '2026-10-20T00:00:00.000Z',
      created_by: { object: 'user', id: 'bot' }, last_edited_by: { object: 'user', id: 'bot' },
      has_children: false, archived: false, in_trash: false, type, [type]: payload
    }
    state.blocks.set(b.id, b); state.parentOf.set(b.id, pageId); ids.push(b.id)
  }
  add('heading_2', { rich_text: rt('8月18日') })
  add('paragraph', { rich_text: rt('正文。') })
  state.children.set(pageId, ids)
}, PAGE_ID)

await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(400)
if (await page.locator('.nt__add').count()) {
  await page.locator('.nt__add').first().click()
  await page.waitForTimeout(300)
}
await page.locator('input[type="password"]').fill('good-token')
await page.keyboard.press('Enter')
await page.waitForTimeout(1600)
await page.locator(`[data-page-id="${PAGE_ID}"] .nt__item-main`).click()
await page.waitForTimeout(1200)
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(1500)
}

const notionTitle = () =>
  page.evaluate((id) => {
    const prop = window.__api.__notion.pages.get(id)?.properties?.title
    return (prop?.title || []).map((t) => t.plain_text ?? t.text?.content ?? '').join('')
  }, PAGE_ID)

ok('打开后显示页面名', (await toolbarTitle()) === '原页面名', await toolbarTitle())
await startRename()
await page.locator('.tb__name-input').fill('改名后的页面')
await page.keyboard.press('Enter')
await page.waitForTimeout(500)
ok('工具栏立即显示新名', (await toolbarTitle()) === '改名后的页面', await toolbarTitle())
ok('此时 Notion 还没变', (await notionTitle()) === '原页面名', await notionTitle())
text = await editorText()
ok('正文 H1 未被改动', !/改名后的页面/.test(text), JSON.stringify(text.slice(0, 40)))

await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
ok('保存后 Notion 页面名已更新', (await notionTitle()) === '改名后的页面', await notionTitle())

console.log('=== 6. 改回原名 ===')
await startRename()
await page.locator('.tb__name-input').fill('原页面名')
await page.keyboard.press('Enter')
await page.waitForTimeout(400)
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
ok('可改回原名', (await notionTitle()) === '原页面名', await notionTitle())

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
