// 回归：从 Notion 打开的文档，草稿必须记住页面关联。
// 曾经的问题：草稿只存正文/路径/标题，恢复后 notionPage 为空，
// 保存时退化成「另存为本地文件」，而不是写回原来的 Notion 页面。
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

const PAGE_ID = '55555555-4444-4444-8444-444444444444'
const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'

const dialogs = () => page.evaluate(() => window.__api.__mock.dialogs.map((d) => d[0]))
const toastText = () => page.locator('.tzmd__toast').innerText().catch(() => '')
const editorText = () =>
  page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'))

/** 往 mock 里塞一个页面。 */
async function seedPage() {
  await page.evaluate((pageId) => {
    const state = window.__api.__notion
    const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]
    let seq = 0
    const makeId = () => `eeeeeee${String(++seq).padStart(4, '0')}-0000-4000-8000-000000000000`
    state.pages.set(pageId, {
      object: 'page', id: pageId,
      created_time: '2026-10-20T00:00:00.000Z', last_edited_time: '2026-10-20T00:00:00.000Z',
      created_by: { object: 'user', id: 'bot' }, last_edited_by: { object: 'user', id: 'bot' },
      cover: null, icon: null, parent: { type: 'workspace', workspace: true },
      archived: false, in_trash: false,
      properties: { title: { id: 'title', type: 'title', title: rt('草稿测试页') } },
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
    add('paragraph', { rich_text: rt('Notion 里的原文。') })
    state.children.set(pageId, ids)
  }, PAGE_ID)
}

console.log('=== 1. 连接并打开 Notion 页面 ===')
await page.goto(BASE + '?text=')
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)
await seedPage()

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
ok('页面已打开', /Notion 里的原文/.test(await editorText()), JSON.stringify((await editorText()).slice(0, 30)))

console.log('=== 2. 编辑并等草稿落盘 ===')
await page.locator('.cm-line', { hasText: 'Notion 里的原文' }).first().click()
await page.keyboard.press('End')
await page.keyboard.type('草稿追加。')
// 草稿防抖 2.5 秒。
await page.waitForTimeout(3200)

const draftInfo = await page.evaluate(() => {
  const raw = window.localStorage.getItem('tzmock_db_tzmd_drafts')
  const all = raw ? JSON.parse(raw) : {}
  return Object.entries(all).map(([key, value]) => ({
    key,
    hasNotion: Boolean(value?.notion?.id),
    notionId: value?.notion?.id || '',
    textLength: (value?.text || '').length
  }))
})
console.log('  草稿槽位:', JSON.stringify(draftInfo))
const notionSlot = draftInfo.find((item) => item.key.startsWith('notion:'))
ok('草稿用 notion:<pageId> 槽位', Boolean(notionSlot), JSON.stringify(draftInfo.map((d) => d.key)))
ok('草稿保存了页面关联', Boolean(notionSlot?.hasNotion && notionSlot.notionId === PAGE_ID),
  JSON.stringify(notionSlot))

console.log('=== 3. 重启插件后恢复草稿 ===')
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(1200)
// mock 的 Notion 数据在内存里，reload 会清空；真实环境不会，这里补种回来。
await seedPage()
// 空文档应该出现欢迎页，带「继续上次草稿」。
const hasRestore = await page.locator('.wp__action', { hasText: '继续上次草稿' }).count()
ok('欢迎页提供草稿恢复', hasRestore === 1, `count=${hasRestore}`)

await page.locator('.wp__action', { hasText: '继续上次草稿' }).click()
await page.waitForTimeout(900)
const restoredText = await editorText()
ok('草稿内容已恢复', /草稿追加/.test(restoredText), JSON.stringify(restoredText.slice(0, 40)))
const notionOn = await page.evaluate(() =>
  Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]'))
)
ok('恢复后仍标记 Notion 关联', notionOn)

console.log('=== 4. 保存必须回写 Notion，而不是弹本地另存为 ===')
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
let used = await dialogs()
ok('未弹出本地保存对话框', !used.includes('save'), JSON.stringify(used))
ok('提示已写入 Notion', /Notion/.test(await toastText()), await toastText())

const notionBody = await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const ids = state.children.get(pageId) || []
  return ids.map((id) => {
    const b = state.blocks.get(id)
    return (b?.[b.type]?.rich_text || []).map((r) => r.plain_text ?? r.text?.content ?? '').join('')
  }).join('\n')
}, PAGE_ID)
ok('内容写回了原页面', /草稿追加/.test(notionBody), JSON.stringify(notionBody.slice(0, 60)))

console.log('=== 5. 普通空白草稿不受影响 ===')
await page.goto(BASE + '?text=')
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)
await page.locator('.cm-content').focus()
await page.keyboard.type('一条普通本地草稿。')
await page.waitForTimeout(3200)
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(1000)
await page.locator('.wp__action', { hasText: '继续上次草稿' }).click()
await page.waitForTimeout(800)
ok('普通草稿能恢复', /普通本地草稿/.test(await editorText()))
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(800)
used = await dialogs()
ok('普通草稿保存仍走本地另存为', used.includes('save'), JSON.stringify(used))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
