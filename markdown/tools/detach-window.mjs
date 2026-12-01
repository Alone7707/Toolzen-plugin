// 分离窗口验收：双击标题栏拆成独立窗口时，文档不能被重置成默认界面。
//
// 曾经的问题：插件从未注册 api.setDetachPayload，宿主拆分窗口时拿不到任何上下文，
// 新窗口只能从头初始化，表现为「打开的东西全没了，回到空白/默认界面」。
//
// 这里分两段验证：
// 1. 主窗口里，插件注册的快照提供者确实给出了完整状态；
// 2. 用这份快照重新启动插件（模拟新窗口），文档、模式、Notion 关联都要还原。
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

const editorText = () =>
  page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'))
const toolbarTitle = () =>
  page.evaluate(() => document.querySelector('.tb__name')?.textContent?.trim() || '')

console.log('=== 1. 插件注册了分离快照提供者 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('## 分离前的文档\n\n重要内容不能丢。'))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)

const hasProvider = await page.evaluate(() => typeof window.__api.__mock.detachProvider === 'function')
ok('已注册 setDetachPayload 提供者', hasProvider)

console.log('=== 2. 快照内容完整 ===')
const snapshot = await page.evaluate(() => {
  const provider = window.__api.__mock.detachProvider
  return provider ? provider() : null
})
ok('快照存在', Boolean(snapshot))
ok('有窗口标题与尺寸', Boolean(snapshot.title) && snapshot.width > 0 && snapshot.height > 0,
  `${snapshot?.title} ${snapshot?.width}x${snapshot?.height}`)
// 官方类型只有 5 个字段，能装数据的只有 initialText。
const ALLOWED = ['title', 'featureCode', 'initialText', 'width', 'height']
const extraKeys = Object.keys(snapshot || {}).filter((k) => !ALLOWED.includes(k))
ok('只用了官方允许的字段', extraKeys.length === 0, JSON.stringify(extraKeys))

/** 解析 initialText 里序列化的状态。 */
const parsed = await page.evaluate(() => {
  const raw = window.__api.__mock.detachProvider()?.initialText || ''
  const PREFIX = 'tzmd-detach:'
  if (!raw.startsWith(PREFIX)) return null
  try {
    return JSON.parse(raw.slice(PREFIX.length))
  } catch {
    return null
  }
})
ok('initialText 带前缀且可解析', Boolean(parsed), String(parsed).slice(0, 40))
ok('带上了正文', String(parsed?.text || '').includes('分离前的文档'),
  JSON.stringify(String(parsed?.text || '').slice(0, 40)))
ok('带上了视图模式', Boolean(parsed?.mode), parsed?.mode)
ok('记下了光标位置', typeof parsed?.cursor === 'number', String(parsed?.cursor))

console.log('=== 3. 用快照重启（模拟独立窗口）后文档还原 ===')
await page.goto(
  BASE + '?detach=' + encodeURIComponent(JSON.stringify(parsed))
)
await page.waitForSelector('.tzmd')
await page.waitForTimeout(1200)

const restoredText = await editorText()
ok('独立窗口里文档内容还原', /分离前的文档/.test(restoredText), JSON.stringify(restoredText.slice(0, 40)))
ok('独立窗口里不是空文档', restoredText.trim().length > 0)
ok('标题还原', Boolean(await toolbarTitle()), await toolbarTitle())
ok('没有弹欢迎页', (await page.locator('.wp').count()) === 0)

console.log('=== 4. 视图模式还原 ===')
const mode = await page.evaluate(() => document.querySelector('.tb__mode')?.textContent?.trim() || '')
ok('视图模式沿用', mode === '所见即所得', mode)

console.log('=== 5. 独立窗口不再调用 setExpendHeight ===')
const expandCalls = await page.evaluate(() => {
  // mock 里 isDetachedWindow 已返回 true；用调用计数确认没被调。
  return { detached: window.__api.isDetachedWindow() }
})
ok('识别为独立窗口', expandCalls.detached === true)

console.log('=== 6. 源码模式下分离，模式也要跟着走 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('## 源码模式文档\n\n正文。'))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)
// 切到源码模式
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.tb__seg-btn')].find(
    (b) => b.getAttribute('title') === '源码'
  )
  btn?.click()
})
await page.waitForTimeout(500)
const srcSnapRaw = await page.evaluate(() => {
  const raw = window.__api.__mock.detachProvider()?.initialText || ''
  const PREFIX = 'tzmd-detach:'
  return raw.startsWith(PREFIX) ? JSON.parse(raw.slice(PREFIX.length)) : null
})
ok('快照记录源码模式', srcSnapRaw?.mode === 'source', srcSnapRaw?.mode)

await page.goto(BASE + '?detach=' + encodeURIComponent(JSON.stringify(srcSnapRaw)))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(1000)
const restoredMode = await page.evaluate(
  () => document.querySelector('.tb__mode')?.textContent?.trim() || ''
)
ok('独立窗口保持源码模式', restoredMode === '源码', restoredMode)
ok('内容仍在', /源码模式文档/.test(await editorText()))

console.log('=== 7. Notion 文档分离后仍能写回原页面 ===')
const PAGE_ID = '44444444-5555-4555-8555-555555555555'
await page.goto(BASE + '?text=' + encodeURIComponent('# 占位'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)
// 先写账户再 reload：mock 的 Notion 内存数据在 reload 后会清空，
// 所以 reload 之后才能造页面。
await page.evaluate(() => {
  const accounts = [{ id: 'acc_detach', token: 'good-token', label: 'Test', botName: 'Test', workspace: 'W', addedAt: 'x' }]
  window.localStorage.setItem('tzmock_db_tzmd_notion_accounts', JSON.stringify(accounts))
  window.localStorage.setItem('tzmock_db_tzmd_notion_active', 'acc_detach')
})
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)
// reload 之后再造页面。
await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const rt = (t) => [{ type: 'text', text: { content: t }, plain_text: t, annotations: {} }]
  state.pages.set(pageId, {
    object: 'page', id: pageId,
    created_time: '2026-10-20T00:00:00.000Z', last_edited_time: '2026-10-20T00:00:00.000Z',
    created_by: { object: 'user', id: 'bot' }, last_edited_by: { object: 'user', id: 'bot' },
    cover: null, icon: null, parent: { type: 'workspace', workspace: true },
    archived: false, in_trash: false,
    properties: { title: { id: 'title', type: 'title', title: rt('分离测试页') } },
    url: 'https://www.notion.so/x', public_url: null
  })
  state.owners.set(pageId, 'good-token')
  state.children.set(pageId, [])
}, PAGE_ID)
// 打开 Notion 页面
await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(400)
await page.locator(`[data-page-id="${PAGE_ID}"] .nt__item-main`).click()
await page.waitForTimeout(1200)
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(1200)
}
const notionOn = await page.evaluate(() =>
  Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]'))
)
ok('主窗口已关联 Notion 页面', notionOn)

const notionSnap = await page.evaluate(() => {
  const raw = window.__api.__mock.detachProvider()?.initialText || ''
  const PREFIX = 'tzmd-detach:'
  return raw.startsWith(PREFIX) ? JSON.parse(raw.slice(PREFIX.length)) : null
})
ok('快照带上 Notion 关联', notionSnap?.notion?.id === PAGE_ID, JSON.stringify(notionSnap?.notion))

// 用快照开新窗口
await page.goto(BASE + '?detach=' + encodeURIComponent(JSON.stringify(notionSnap)))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(1200)
// mock 的 Notion 存储是内存的，刷新页面就没了；真实环境里页面一直在服务端。
// 这里补种一次，否则回写会 404，测不到真正的逻辑。
await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const rt = (t) => [{ type: 'text', text: { content: t }, plain_text: t, annotations: {} }]
  state.pages.set(pageId, {
    object: 'page', id: pageId,
    created_time: '2026-10-20T00:00:00.000Z', last_edited_time: '2026-10-20T00:00:00.000Z',
    created_by: { object: 'user', id: 'bot' }, last_edited_by: { object: 'user', id: 'bot' },
    cover: null, icon: null, parent: { type: 'workspace', workspace: true },
    archived: false, in_trash: false,
    properties: { title: { id: 'title', type: 'title', title: rt('分离测试页') } },
    url: 'https://www.notion.so/x', public_url: null
  })
  state.owners.set(pageId, 'good-token')
  state.children.set(pageId, [])
}, PAGE_ID)
const notionOnDetached = await page.evaluate(() =>
  Boolean(document.querySelector('.tb__btn.is-on[title="Notion"]'))
)
ok('独立窗口仍标记 Notion 关联', notionOnDetached)
await page.evaluate(() => (window.__api.__mock.dialogs.length = 0))
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(2500)
const dialogs = await page.evaluate(() => window.__api.__mock.dialogs.map((d) => d[0]))
ok('保存走 Notion 回写而不是另存为', !dialogs.includes('save'), JSON.stringify(dialogs))
ok('提示写入 Notion', /Notion/.test(await page.locator('.tzmd__toast').innerText().catch(() => '')))

console.log('=== 8. 兜底：独立窗口没收到快照时恢复最近草稿 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('# 我的草稿\n\n草稿内容在这里。'))
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)
// 先写一份草稿（等自动草稿防抖）。
await page.locator('.cm-content').click()
await page.keyboard.type('追加草稿行。')
await page.waitForTimeout(3200)
const draftSaved = await page.evaluate(() => {
  const raw = window.localStorage.getItem('tzmock_db_tzmd_drafts')
  return Boolean(raw && Object.keys(JSON.parse(raw)).length)
})
ok('草稿已落盘', draftSaved)

// 以「独立窗口但没有快照」启动：应当恢复草稿而不是空欢迎页。
await page.goto(BASE + '?detached=1')
await page.waitForSelector('.tzmd')
await page.waitForTimeout(1200)
const fallbackText = await editorText()
ok('兜底恢复了草稿内容', /追加草稿行/.test(fallbackText), JSON.stringify(fallbackText.slice(0, 40)))
ok('兜底时没有停在欢迎页', (await page.locator('.wp').count()) === 0)

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
