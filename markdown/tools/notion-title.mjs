// 回归：编辑正文不能改掉文档标题。
// 曾经的问题：打开 Notion 页面后，正文一改动就把 docTitle 换成正文首个标题，
// 保存时再把 Notion 页面名改成它。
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

const PAGE_ID = '77777777-2222-4222-8222-222222222222'

await page.goto('http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent('# 占位'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

// 页面标题（月度工作总结）与正文首个标题（8月18日）故意不同。
await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]
  let seq = 0
  const makeId = () => `ccccccc${String(++seq).padStart(4, '0')}-0000-4000-8000-000000000000`
  state.pages.set(pageId, {
    object: 'page', id: pageId,
    created_time: '2026-10-20T00:00:00.000Z', last_edited_time: '2026-10-20T00:00:00.000Z',
    created_by: { object: 'user', id: 'bot' }, last_edited_by: { object: 'user', id: 'bot' },
    cover: null, icon: null, parent: { type: 'workspace', workspace: true },
    archived: false, in_trash: false,
    properties: { title: { id: 'title', type: 'title', title: rt('月度工作总结') } },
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
  add('paragraph', { rich_text: rt('工作总结：联调流程保存。') })
  add('heading_2', { rich_text: rt('8月19日') })
  state.children.set(pageId, ids)
}, PAGE_ID)

const notionTitle = () =>
  page.evaluate((id) => {
    const prop = window.__api.__notion.pages.get(id)?.properties?.title
    return (prop?.title || []).map((t) => t.plain_text ?? t.text?.content ?? '').join('')
  }, PAGE_ID)
const toolbarTitle = () =>
  page.evaluate(() => document.querySelector('.tb__name')?.textContent?.trim() || '')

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

console.log('=== 1. 打开后标题正确 ===')
ok('工具栏显示页面名', (await toolbarTitle()) === '月度工作总结', await toolbarTitle())
ok('Notion 页面名未变', (await notionTitle()) === '月度工作总结')

console.log('=== 2. 编辑正文不影响标题 ===')
await page.locator('.cm-line', { hasText: '工作总结' }).first().click()
await page.keyboard.press('End')
await page.keyboard.type('已更新。')
await page.waitForTimeout(500)
ok('编辑后工具栏标题不变', (await toolbarTitle()) === '月度工作总结', await toolbarTitle())

console.log('=== 3. 保存后 Notion 页面名不变 ===')
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
ok('保存后 Notion 标题未变', (await notionTitle()) === '月度工作总结', await notionTitle())
ok('保存后工具栏标题未变', (await toolbarTitle()) === '月度工作总结', await toolbarTitle())

const body = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('正文修改已写入', /已更新/.test(body), JSON.stringify(body.slice(0, 50)))

console.log('=== 4. 普通新文档仍然按首个标题命名 ===')
await page.goto('http://127.0.0.1:8080/tools/harness/index.html?text=')
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)
await page.locator('.cm-content').focus()
await page.keyboard.type('# 新文档标题')
await page.waitForTimeout(500)
const plainTitle = await page.evaluate(
  () => document.querySelector('.tb__name')?.textContent?.trim() || ''
)
ok('无 Notion 关联时按首个标题命名', plainTitle === '新文档标题', plainTitle)

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
