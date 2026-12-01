// 端到端验收：从 Notion 打开含「不可映射块」的页面，改一段后保存，
// 这些块必须还在 Notion 上，不能被删掉。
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
const PAGE_ID = '99999999-1111-4111-8111-111111111111'

/** 读取 mock 里某页面的块类型序列。 */
const blockTypes = () =>
  page.evaluate((pageId) => {
    const state = window.__api.__notion
    const ids = state.children.get(pageId) || []
    return ids.map((id) => state.blocks.get(id)?.type || '?')
  }, PAGE_ID)

/** 读取某页面所有块的文本拼接。 */
const blockText = () =>
  page.evaluate((pageId) => {
    const state = window.__api.__notion
    const ids = state.children.get(pageId) || []
    return ids
      .map((id) => {
        const b = state.blocks.get(id)
        if (!b) return ''
        const data = b[b.type] || {}
        return (data.rich_text || []).map((r) => r.plain_text ?? r.text?.content ?? '').join('')
      })
      .join('\n')
  }, PAGE_ID)

await page.goto(BASE + '?text=' + encodeURIComponent('# 占位\n\n正文。'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

console.log('=== 1. 造一个含各种块的页面 ===')
await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]
  let seq = 0
  const makeId = () => `aaaaaaa${String(++seq).padStart(4, '0')}-0000-4000-8000-000000000000`

  // 页面对象直接仿照 mock 的内部结构。
  const page = {
    object: 'page',
    id: pageId,
    created_time: '2026-10-20T00:00:00.000Z',
    last_edited_time: '2026-10-20T00:00:00.000Z',
    created_by: { object: 'user', id: 'bot' },
    last_edited_by: { object: 'user', id: 'bot' },
    cover: null,
    icon: null,
    parent: { type: 'workspace', workspace: true },
    archived: false,
    in_trash: false,
    properties: {
      title: { id: 'title', type: 'title', title: rt('保留测试页') }
    },
    url: `https://www.notion.so/${pageId.replace(/-/g, '')}`,
    public_url: null
  }
  state.pages.set(pageId, page)
  state.owners.set(pageId, 'good-token')

  const ids = []
  const add = (type, payload, extra = {}) => {
    const block = {
      object: 'block',
      id: makeId(),
      parent: { type: 'page_id', page_id: pageId },
      created_time: '2026-10-20T00:00:00.000Z',
      last_edited_time: '2026-10-20T00:00:00.000Z',
      created_by: { object: 'user', id: 'bot' },
      last_edited_by: { object: 'user', id: 'bot' },
      has_children: false,
      archived: false,
      in_trash: false,
      type,
      [type]: payload,
      ...extra
    }
    state.blocks.set(block.id, block)
    state.parentOf.set(block.id, pageId)
    ids.push(block.id)
    return block
  }

  add('heading_1', { rich_text: rt('保留测试') })
  add('paragraph', { rich_text: rt('第一段原文。') })
  add('callout', { rich_text: rt('这是重要提示'), icon: { type: 'emoji', emoji: '💡' } })
  add('child_page', { title: '我的子页面' }, { has_children: true })
  add('child_database', { title: '我的数据库' }, { has_children: true })
  add('equation', { expression: 'E = mc^2' })
  add('bookmark', { url: 'https://example.com/x' })
  add('paragraph', { rich_text: rt('最后一段。') })
  state.children.set(pageId, ids)
}, PAGE_ID)

let types = await blockTypes()
ok('页面已造好', types.length === 8, types.join(','))

console.log('=== 2. 打开页面并只改第一段 ===')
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
const editorText = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('编辑器里读到了正文', /第一段原文/.test(editorText), JSON.stringify(editorText.slice(0, 60)))

// 用真实键盘编辑：点进第一段，全选这一行后改写。
// （直接 dispatch 不会触发 onChange，source 不会更新，测不到真实路径。）
const firstPara = page.locator('.cm-line', { hasText: '第一段原文。' }).first()
await firstPara.click()
await page.keyboard.press('Home')
await page.keyboard.press('Shift+End')
await page.keyboard.type('第一段改过了。')
await page.waitForTimeout(600)
const edited = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('编辑器里修改已生效', /第一段改过了/.test(edited), JSON.stringify(edited.slice(0, 60)))

console.log('=== 3. 保存 ===')
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
const toast = await page.locator('.tzmd__toast').innerText().catch(() => '')
ok('保存成功', /Notion/.test(toast), toast)

console.log('=== 4. 不可映射的块必须还在 ===')
types = await blockTypes()
const text = await blockText()
ok('callout 还在', types.includes('callout'), types.join(','))
ok('子页面还在', types.includes('child_page'), types.join(','))
ok('子数据库还在', types.includes('child_database'), types.join(','))
ok('公式还在', types.includes('equation'), types.join(','))
ok('书签还在', types.includes('bookmark'), types.join(','))
ok('修改生效', /第一段改过了/.test(text), text.replace(/\n/g, ' | ').slice(0, 100))
ok('末段还在', /最后一段/.test(text))
ok('没有重复插入 callout 文本', (text.match(/这是重要提示/g) || []).length === 1,
  `出现 ${(text.match(/这是重要提示/g) || []).length} 次`)

console.log('=== 5. 二次保存应无变化（幂等） ===')
const before = await blockText()
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
const after = await blockText()
ok('再次保存内容不变', before === after, `${before.length} → ${after.length}`)
types = await blockTypes()
ok('再次保存后块数不变', types.length === 8, `blocks=${types.length}: ${types.join(',')}`)

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
