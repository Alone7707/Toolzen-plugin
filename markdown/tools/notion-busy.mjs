// 回归防线：Notion 服务器在海外，打开页面与保存回写都要跨洋请求，慢的时候长达数秒。
// 这段时间里如果不锁住编辑区，会出现三类问题：
//   1) 打开页面期间用户继续往文档里打字，随后 loadDocument 用服务端内容整份替换，输入被静默丢弃；
//   2) 保存回写期间用户继续编辑，新改动不在本次快照里，用户却以为已经保存；
//   3) 请求进行中界面毫无反馈，用户以为按钮没反应而反复点击。
// 反向也要防：遮罩必须在请求结束后移除，不能把编辑器永久锁死；遮罩必须同时盖住大纲与编辑区，
// 只盖正文会让侧栏看起来还能操作。
//
// 约定（实现未完成时用例应当失败，这是预期）：
//   - 遮罩元素 .tzmd__busy 覆盖 .tzmd__body，带 aria-busy="true"，内含「正在…」文案；
//   - 遮罩期间编辑不可用，允许两种实现之一：
//       a. EditorState.readOnly —— 注意本仓库的 CodeMirror 6 只在 .cm-content 上写
//          aria-readonly="true"，不会把 contenteditable 改成 false，两种都要认；
//       b. 遮罩拦截指针事件 —— elementFromPoint 落进 .tzmd__busy。
//
// 判据刻意宽松到这二者之一，但「输入的文字不进入文档」用真实鼠标点击 + 键盘输入来验证，
// 因此两种机制都不生效时会明确失败。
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

let failures = 0
const ok = (name, pass, detail = '') => {
  if (!pass) failures += 1
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'
const PAGE_ID = '99999999-1111-4111-8111-111111111111'
const MARKER = '不该出现'

/** 读取 mock 里某页面的块类型序列。 */
const blockTypes = () =>
  page.evaluate((pageId) => {
    const state = window.__api.__notion
    const ids = state.children.get(pageId) || []
    return ids.map((id) => state.blocks.get(id)?.type || '?')
  }, PAGE_ID)

/** 编辑器里的纯文本。 */
const editorText = () =>
  page.evaluate(() => document.querySelector('.cm-content')?.innerText || '')

/** 采集遮罩与可编辑性的全部判据。 */
const probeBusy = () =>
  page.evaluate(() => {
    const overlay = document.querySelector('.tzmd__busy')
    const body = document.querySelector('.tzmd__body')
    const content = document.querySelector('.cm-content')
    const editor = document.querySelector('.tzmd__editor') || document.querySelector('.cm-editor')
    const outline = document.querySelector('.ol')

    const rect = (el) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    }
    /** 外层矩形覆盖内层矩形的比例，用于判断遮罩是否真的盖住某块区域。 */
    const cover = (outer, inner) => {
      if (!outer || !inner || !inner.w || !inner.h) return null
      const l = Math.max(outer.x, inner.x)
      const t = Math.max(outer.y, inner.y)
      const r = Math.min(outer.x + outer.w, inner.x + inner.w)
      const b = Math.min(outer.y + outer.h, inner.y + inner.h)
      const inter = Math.max(0, r - l) * Math.max(0, b - t)
      return Math.round((inter / (inner.w * inner.h)) * 1000) / 1000
    }

    const overlayRect = rect(overlay)
    const editorRect = rect(editor)
    let hitIsBusy = false
    let hitText = ''
    if (editorRect && editorRect.w > 0 && editorRect.h > 0) {
      const hit = document.elementFromPoint(
        editorRect.x + editorRect.w / 2,
        editorRect.y + Math.min(editorRect.h / 2, 120)
      )
      if (hit) {
        hitIsBusy = Boolean(hit.closest && hit.closest('.tzmd__busy'))
        hitText = hit.tagName.toLowerCase() + (hit.className ? '.' + String(hit.className).split(/\s+/)[0] : '')
      }
    }

    return {
      present: Boolean(overlay),
      overlayAria: overlay ? overlay.getAttribute('aria-busy') : null,
      bodyAria: body ? body.getAttribute('aria-busy') : null,
      overlayText: overlay ? String(overlay.textContent || '').trim().slice(0, 30) : '',
      contentEditable: content ? content.getAttribute('contenteditable') : null,
      ariaReadonly: content ? content.getAttribute('aria-readonly') : null,
      hitIsBusy,
      hitText,
      coverEditor: cover(overlayRect, editorRect),
      coverOutline: cover(overlayRect, rect(outline))
    }
  })

/** 给宿主 network.fetch 包一层延迟，模拟海外网络。重复调用不会叠加延迟。 */
async function installDelay(ms = 1200) {
  await page.evaluate((delayMs) => {
    const api = window.__api
    if (!window.__notionFetchOriginal) window.__notionFetchOriginal = api.network.fetch
    const original = window.__notionFetchOriginal
    window.__notionFetchStats = { hits: 0, paths: [] }
    api.network.fetch = async (url, options) => {
      const text = String(url || '')
      if (text.includes('api.notion.com')) {
        window.__notionFetchStats.hits += 1
        window.__notionFetchStats.paths.push(text.replace('https://api.notion.com', ''))
        await new Promise((resolve) => setTimeout(resolve, delayMs))
      }
      return original(url, options)
    }
  }, ms)
}

/** 本轮实际打到 Notion 的请求（含方法无关的路径），用于说明遮罩期间确实有请求在飞。 */
const fetchStats = () =>
  page.evaluate(() => ({ ...(window.__notionFetchStats || { hits: 0, paths: [] }) }))

/** 等遮罩消失，返回等待耗时。 */
async function waitBusyGone(timeout = 15000) {
  const start = Date.now()
  const gone = await page
    .waitForFunction(() => !document.querySelector('.tzmd__busy'), null, { timeout, polling: 100 })
    .then(() => true)
    .catch(() => false)
  return { gone, ms: Date.now() - start }
}

await page.goto(BASE + '?text=')
await page.waitForSelector('.tzmd', { timeout: 20000 })
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd', { timeout: 20000 })
await page.waitForTimeout(600)

// 欢迎页盖着编辑器，点「新建文档」拿到一份空白且 dirty=false 的文档。
// 这样点开 Notion 页面时不会被 confirmDiscard 拦一道，遮罩的起点就是点击那一刻。
await page.locator('.wp__action--primary').click()
await page.waitForTimeout(300)

console.log('=== 0. 造页面并连接 Notion ===')
await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]
  let seq = 0
  const makeId = () => `bbbbbbb${String(++seq).padStart(4, '0')}-0000-4000-8000-000000000000`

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
      title: { id: 'title', type: 'title', title: rt('遮罩测试页') }
    },
    url: `https://www.notion.so/${pageId.replace(/-/g, '')}`,
    public_url: null
  }
  state.pages.set(pageId, page)
  state.owners.set(pageId, 'good-token')

  const ids = []
  const add = (type, payload) => {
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
      [type]: payload
    }
    state.blocks.set(block.id, block)
    state.parentOf.set(block.id, pageId)
    ids.push(block.id)
  }

  add('heading_1', { rich_text: rt('遮罩测试') })
  add('paragraph', { rich_text: rt('第一段正文。') })
  add('paragraph', { rich_text: rt('第二段正文。') })
  state.children.set(pageId, ids)
}, PAGE_ID)

const seeded = await blockTypes()
ok('页面已造好', seeded.length === 3, seeded.join(','))

await page.locator('.tb__btn[title="Notion"]').click()
await page.waitForTimeout(400)
if (await page.locator('.nt__add').count()) {
  await page.locator('.nt__add').first().click()
  await page.waitForTimeout(300)
}
await page.locator('input[type="password"]').fill('good-token')
await page.keyboard.press('Enter')
await page.waitForTimeout(1600)

const listReady = await page.locator(`[data-page-id="${PAGE_ID}"] .nt__item-main`).count()
ok('页面列表里能看到目标页面', listReady > 0, `count=${listReady}`)

// 从抽屉打开而不是从弹层打开：弹层自己是全屏 fixed 遮罩，会把「点击落在哪」这件事搅浑，
// 遮罩是否真的挡住指针就测不出来了。抽屉关闭后，编辑区上方只剩 .tzmd__busy。
await page.keyboard.press('Escape')
await page.waitForTimeout(400)
await page.locator('.nd__handle').hover()
await page.waitForTimeout(600)
const drawerItem = page.locator(`.nd__page[title="遮罩测试页"]`)
const drawerReady = await drawerItem.count()
ok('抽屉里能看到目标页面', drawerReady > 0, `count=${drawerReady}`)

console.log('=== 1. 打开页面期间必须有遮罩且不可编辑 ===')
await installDelay(1200)
const openStatsBefore = (await fetchStats()).hits

await drawerItem.click()
await page.waitForTimeout(200)

let state = await probeBusy()
const openStats = await fetchStats()
ok(
  '打开：200ms 内出现 .tzmd__busy',
  state.present,
  `present=${state.present} 已发请求=${openStats.hits - openStatsBefore}`
)
const ariaBusy = state.overlayAria === 'true' || state.bodyAria === 'true'
ok(
  '打开：遮罩标记 aria-busy=true',
  ariaBusy,
  `overlay=${JSON.stringify(state.overlayAria)} body=${JSON.stringify(state.bodyAria)}`
)
ok(
  '打开：遮罩文案是「正在…」',
  /正在/.test(state.overlayText),
  JSON.stringify(state.overlayText)
)
ok(
  '打开：遮罩覆盖编辑区',
  state.coverEditor !== null && state.coverEditor >= 0.95,
  `覆盖比例=${state.coverEditor}`
)
ok(
  '打开：遮罩覆盖大纲侧栏',
  state.coverOutline !== null && state.coverOutline >= 0.95,
  `覆盖比例=${state.coverOutline}`
)

const locked = state.contentEditable === 'false' || state.ariaReadonly === 'true' || state.hitIsBusy
ok(
  '打开：遮罩期间编辑被锁（readOnly 或指针被拦）',
  locked,
  `contenteditable=${JSON.stringify(state.contentEditable)} aria-readonly=${JSON.stringify(state.ariaReadonly)} hit=${JSON.stringify(state.hitText)} hitIsBusy=${state.hitIsBusy}`
)

if (state.present) {
  // 真实输入路径：鼠标点进编辑区再打字。遮罩挡指针时点击落在遮罩上；
  // 只实现 readOnly 时点击能进编辑器，但输入会被拒。
  const before = await editorText()
  const box = await page.locator('.cm-content').boundingBox()
  if (box) {
    await page.mouse.click(box.x + Math.min(60, box.width / 2), box.y + Math.min(28, box.height / 2))
    await page.keyboard.type(MARKER)
    await page.waitForTimeout(150)
    const after = await editorText()
    ok(
      '打开：遮罩期间输入的文字没有进入文档',
      !after.includes(MARKER),
      `输入前 ${before.length} 字 → 输入后 ${after.length} 字`
    )
  } else {
    ok('打开：遮罩期间输入的文字没有进入文档', false, '拿不到 .cm-content 的位置')
  }
} else {
  ok('打开：遮罩期间输入的文字没有进入文档', false, '遮罩未出现，未执行输入')
}

const stillBusy = await probeBusy()
ok(
  '打开：请求未结束时遮罩仍在',
  stillBusy.present,
  `present=${stillBusy.present} 已发请求=${(await fetchStats()).hits - openStatsBefore}`
)

// 两个串行请求各延迟 1200ms，实际耗时超过 2 秒；固定等 2 秒会误判，改为等文档真正载入。
await page
  .waitForFunction(
    () => /第一段正文/.test(document.querySelector('.cm-content')?.innerText || ''),
    null,
    { timeout: 15000, polling: 100 }
  )
  .catch(() => {})

const openGone = await waitBusyGone(4000)
ok('打开：请求结束后遮罩移除', openGone.gone, `等待 ${openGone.ms}ms`)

await page.waitForTimeout(200)
state = await probeBusy()
ok(
  '打开：结束后编辑器恢复可编辑',
  !state.present && state.contentEditable !== 'false' && state.ariaReadonly !== 'true',
  `present=${state.present} contenteditable=${JSON.stringify(state.contentEditable)} aria-readonly=${JSON.stringify(state.ariaReadonly)}`
)
const loaded = await editorText()
ok('打开：正文已载入', /第一段正文/.test(loaded), JSON.stringify(loaded.replace(/\s+/g, ' ').slice(0, 50)))

// 反向对照：解锁后同样的鼠标 + 键盘路径必须能写进去。
// 否则上面「输入没有进入文档」可能只是因为这个点击根本没聚焦到编辑器，用例会假通过。
{
  const before = await editorText()
  const box = await page.locator('.cm-content').boundingBox()
  if (box) {
    await page.mouse.click(box.x + Math.min(60, box.width / 2), box.y + Math.min(28, box.height / 2))
    await page.keyboard.type('解锁后可以输入')
    await page.waitForTimeout(200)
    const after = await editorText()
    ok(
      '打开：遮罩移除后同样的输入路径可以写入',
      after.includes('解锁后可以输入') && after.length > before.length,
      `输入前 ${before.length} 字 → 输入后 ${after.length} 字`
    )
    // 撤掉这行，后面的保存断言才对得上内容。
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(200)
  } else {
    ok('打开：遮罩移除后同样的输入路径可以写入', false, '拿不到 .cm-content 的位置')
  }
}

console.log('=== 2. 保存回写期间必须有遮罩 ===')
// 先制造一处真实改动，让保存走到 PATCH blocks，而不只是 PATCH 页面标题。
await page.locator('.cm-content').click()
await page.keyboard.press('Control+End')
await page.keyboard.type('\n保存期间的改动。')
await page.waitForTimeout(300)

await installDelay(1200)
const saveStatsBefore = (await fetchStats()).hits

await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(200)

state = await probeBusy()
ok(
  '保存：200ms 内出现 .tzmd__busy',
  state.present,
  `present=${state.present} 已发请求=${(await fetchStats()).hits - saveStatsBefore}`
)
ok(
  '保存：遮罩标记 aria-busy=true',
  state.overlayAria === 'true' || state.bodyAria === 'true',
  `overlay=${JSON.stringify(state.overlayAria)} body=${JSON.stringify(state.bodyAria)}`
)

const saveGone = await waitBusyGone(15000)
const saveStats = await fetchStats()
ok(
  '保存：请求结束后遮罩移除',
  saveGone.gone,
  `等待 ${saveGone.ms}ms，请求 ${saveStats.hits - saveStatsBefore} 次：${saveStats.paths.slice(-4).join(' | ')}`
)

let toast = ''
await page
  .waitForFunction(
    () => /Notion/.test(document.querySelector('.tzmd__toast')?.textContent || ''),
    null,
    { timeout: 6000, polling: 100 }
  )
  .catch(() => {})
toast = await page.locator('.tzmd__toast').innerText().catch(() => '')
ok('保存：提示已写入 Notion', /Notion/.test(toast), JSON.stringify(toast))

const savedText = await page.evaluate((pageId) => {
  const state = window.__api.__notion
  const ids = state.children.get(pageId) || []
  return ids
    .map((id) => {
      const block = state.blocks.get(id)
      const rich = block?.[block.type]?.rich_text || []
      return rich.map((r) => r.plain_text ?? r.text?.content ?? '').join('')
    })
    .join('\n')
}, PAGE_ID)
ok('保存：改动确实写进了 Notion', /保存期间的改动/.test(savedText), JSON.stringify(savedText.slice(0, 60)))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log(failures === 0 ? '\n全部通过。' : `\n${failures} 项失败。`)
process.exitCode = failures === 0 ? 0 : 1
