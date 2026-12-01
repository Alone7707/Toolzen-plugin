// 端到端：在真实页面上做「调整顺序」和「开头插入」，保存后顺序必须与编辑器一致、不能重复。
//
// 这是用户报告的 bug：编辑 Notion 文档后顺序全乱，排好序再保存又出现重复内容。
// 单测（tools/notion-order.mjs）已经覆盖差分逻辑，这里验证它确实一路走到 Notion。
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
// 用 mock 预置、且属于 good-token 的页面，这样它能被 /v1/search 列出来。
const PAGE_ID = '11111111-1111-4111-8111-111111111111'

/** 页面顶层块的文本序列。 */
const pageLines = () =>
  page.evaluate((pageId) => {
    const state = window.__api.__notion
    const ids = state.children.get(pageId) || []
    return ids.map((id) => {
      const b = state.blocks.get(id)
      if (!b) return '(missing)'
      const data = b[b.type] || {}
      const rich = data.rich_text || data.title
      const text = Array.isArray(rich)
        ? rich.map((r) => r.plain_text ?? r.text?.content ?? '').join('')
        : String(rich || '')
      return `${b.type}:${text}`
    })
  }, PAGE_ID)

/** 编辑器里的非空行文本。 */
const editorLines = () =>
  page.evaluate(() =>
    [...document.querySelectorAll('.cm-line')]
      .map((l) => l.textContent.trim())
      .filter(Boolean)
  )

/** 造一个干净的页面，块类型只用 Markdown 能完整往返的。 */
async function seedPage(lines) {
  await page.evaluate(
    ({ pageId, lines }) => {
      const state = window.__api.__notion
      // 清掉旧数据
      for (const id of state.children.get(pageId) || []) {
        state.blocks.delete(id)
        state.parentOf.delete(id)
      }
      state.children.delete(pageId)
      const rt = (t) => [{ type: 'text', text: { content: t }, plain_text: t, annotations: {} }]
      let seq = 0
      const makeId = () => `bbbbbbb${String(++seq).padStart(4, '0')}-0000-4000-8000-000000000000`
      state.pages.set(pageId, {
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
        properties: { title: { id: 'title', type: 'title', title: rt('排序测试页') } },
        url: `https://www.notion.so/${pageId.replace(/-/g, '')}`,
        public_url: null
      })
      state.owners.set(pageId, 'good-token')
      const ids = []
      for (const line of lines) {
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
          type: 'paragraph',
          paragraph: { rich_text: rt(line) }
        }
        state.blocks.set(block.id, block)
        state.parentOf.set(block.id, pageId)
        ids.push(block.id)
      }
      state.children.set(pageId, ids)
    },
    { pageId: PAGE_ID, lines }
  )
}

/** 打开页面。 */
async function openPage() {
  await page.locator('.tb__btn[title="Notion"]').click()
  await page.waitForTimeout(500)
  if (await page.locator('.nt__add').count()) {
    await page.locator('.nt__add').first().click()
    await page.waitForTimeout(300)
  }
  // 没有账户时弹层直接显示令牌输入框。
  if (await page.locator('input[type="password"]').count()) {
    await page.locator('input[type="password"]').fill('good-token')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1800)
  }
  await page.locator(`[data-page-id="${PAGE_ID}"] .nt__item-main`).click()
  await page.waitForTimeout(1200)
  if (await page.locator('.cf__btn--primary').count()) {
    await page.locator('.cf__btn--primary').click()
    await page.waitForTimeout(1500)
  }
}

const save = async () => {
  await page.locator('.tb__btn[title^="保存"]').click()
  await page.waitForTimeout(2500)
}

// ---------- 准备 ----------
await page.goto(BASE + '?text=' + encodeURIComponent('# 占位'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)

console.log('=== 1. 调整顺序后保存，Notion 上顺序与编辑器一致、无重复 ===')
await seedPage(['第一段。', '第二段。', '第三段。'])
await openPage()
let lines = await editorLines()
ok('读到三段', lines.length === 3, JSON.stringify(lines))

// 全选后重排：把第三段挪到最前
await page.locator('.cm-content').click()
await page.keyboard.press('Control+a')
await page.evaluate(() => {
  const dt = new DataTransfer()
  dt.setData('text/plain', '第三段。\n\n第一段。\n\n第二段。')
  document.querySelector('.cm-content').dispatchEvent(
    new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
  )
})
await page.waitForTimeout(800)
lines = await editorLines()
ok('编辑器里顺序已改', lines.join(',') === '第三段。,第一段。,第二段。', JSON.stringify(lines))

await save()
let saved = await pageLines()
const texts = saved.map((l) => l.split(':')[1])
ok('Notion 上顺序正确', texts.join(',') === '第三段。,第一段。,第二段。', JSON.stringify(saved))
ok('没有重复内容', new Set(texts).size === texts.length, JSON.stringify(texts))

console.log('=== 2. 再次原样保存必须零变化（幂等） ===')
const before = await pageLines()
await save()
const after = await pageLines()
ok('二次保存内容与块数都不变', JSON.stringify(before) === JSON.stringify(after),
  `${before.length} → ${after.length}`)

console.log('=== 3. 在开头插入内容，不能跑到末尾 ===')
await page.locator('.cm-content').click()
await page.keyboard.press('Control+a')
await page.evaluate(() => {
  const dt = new DataTransfer()
  dt.setData('text/plain', '新的开头。\n\n第三段。\n\n第一段。\n\n第二段。')
  document.querySelector('.cm-content').dispatchEvent(
    new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
  )
})
await page.waitForTimeout(800)
await save()
saved = await pageLines()
const texts2 = saved.map((l) => l.split(':')[1])
ok('开头插入位置正确', texts2[0] === '新的开头。', JSON.stringify(texts2))
ok('原有内容顺序未乱', texts2.slice(1).join(',') === '第三段。,第一段。,第二段。', JSON.stringify(texts2))

console.log('=== 4. 删除中间一段，其他段不动 ===')
await page.locator('.cm-content').click()
await page.keyboard.press('Control+a')
await page.evaluate(() => {
  const dt = new DataTransfer()
  dt.setData('text/plain', '新的开头。\n\n第三段。\n\n第二段。')
  document.querySelector('.cm-content').dispatchEvent(
    new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
  )
})
await page.waitForTimeout(800)
await save()
saved = await pageLines()
const texts3 = saved.map((l) => l.split(':')[1])
ok('删除生效', texts3.join(',') === '新的开头。,第三段。,第二段。', JSON.stringify(texts3))
ok('删除后也没有重复', new Set(texts3).size === texts3.length, JSON.stringify(texts3))

console.log('=== 5. 撤销重排后仍然正确 ===')
await page.locator('.cm-content').click()
await page.keyboard.press('Control+a')
await page.evaluate(() => {
  const dt = new DataTransfer()
  dt.setData('text/plain', '第二段。\n\n新的开头。\n\n第三段。')
  document.querySelector('.cm-content').dispatchEvent(
    new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
  )
})
await page.waitForTimeout(800)
await save()
saved = await pageLines()
const texts4 = saved.map((l) => l.split(':')[1])
ok('第二次重排也正确', texts4.join(',') === '第二段。,新的开头。,第三段。', JSON.stringify(texts4))
ok('第二次重排无重复', new Set(texts4).size === texts4.length, JSON.stringify(texts4))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
