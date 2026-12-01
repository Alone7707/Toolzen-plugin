// 回归：分离窗口后，可视区域要停在分离前的位置，不能跳回顶部。
//
// 曾经的问题：loadDocument 里有个 nextTick 会 scrollTo({ top: 0 })，
// 而 restoreDetached 也在 nextTick 之后设 scrollTop，两者竞争，
// 结果光标还原了、可视区域却被拉回顶部。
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

/** 造一份中等长度的文档（约 1300 字符，快照能塞进 URL）。 */
function buildDoc() {
  const parts = []
  for (let i = 1; i <= 40; i += 1) {
    parts.push(`## 第 ${i} 节`, '', `正文 ${i}。`, '', `- 项 A${i}`, `- 项 B${i}`, '')
  }
  return parts.join('\n')
}

const DOC = buildDoc()

/** 打开主窗口并灌入文档。 */
async function openMain() {
  await page.goto(BASE + '?text=' + encodeURIComponent('# 起始'))
  await page.waitForSelector('.cm-line')
  await page.evaluate(() => window.localStorage.clear())
  await page.waitForTimeout(500)
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+a')
  await page.evaluate((text) => {
    const dt = new DataTransfer()
    dt.setData('text/plain', text)
    document.querySelector('.cm-content').dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
    )
  }, DOC)
  await page.waitForTimeout(2000)
}

const readSnapshot = () =>
  page.evaluate(() => {
    const raw = window.__api.__mock.detachProvider()?.initialText || ''
    const PREFIX = 'tzmd-detach:'
    if (!raw.startsWith(PREFIX)) return null
    try {
      return JSON.parse(raw.slice(PREFIX.length))
    } catch {
      return null
    }
  })

const scrollerTop = () => page.evaluate(() => document.querySelector('.cm-scroller').scrollTop)

console.log('=== 1. 主窗口滚到中间，快照记下位置 ===')
await openMain()
const mainState = await page.evaluate(async () => {
  const scroller = document.querySelector('.cm-scroller')
  const max = scroller.scrollHeight - scroller.clientHeight
  if (max <= 100) return { skip: true, max }
  scroller.scrollTop = Math.round(max * 0.45)
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const raw = window.__api.__mock.detachProvider()?.initialText || ''
  const parsed = JSON.parse(raw.slice('tzmd-detach:'.length))
  return {
    skip: false,
    scrollTop: scroller.scrollTop,
    snapshotScroll: parsed.scrollTop,
    snapshotCursor: parsed.cursor,
    max
  }
})
if (mainState.skip) {
  console.log(`SKIP  文档高度不足（max=${mainState.max}）`)
  await browser.close()
  process.exit(0)
}
ok('快照记录的滚动位置与实际一致',
  Math.abs(mainState.snapshotScroll - mainState.scrollTop) <= 1,
  `snapshot=${mainState.snapshotScroll} actual=${mainState.scrollTop}`)
ok('滚动位置不在顶部', mainState.snapshotScroll > 50, String(mainState.snapshotScroll))

const snapshot = await readSnapshot()

console.log('=== 2. 用快照启动新窗口，可视区域要停在同一位置 ===')
await page.goto(BASE + '?detach=' + encodeURIComponent(JSON.stringify(snapshot)))
await page.waitForSelector('.cm-line')
// 等到还原流程跑完（内部连续几帧确认）。
await page.waitForTimeout(1800)
const restoredTop = await scrollerTop()
ok('独立窗口滚动位置还原',
  Math.abs(restoredTop - mainState.snapshotScroll) <= 4,
  `期望 ${mainState.snapshotScroll}，实际 ${restoredTop}`)
ok('没有跳回顶部', restoredTop > 50, String(restoredTop))
// 注意：CodeMirror 只把可视区附近的行放进 DOM（滚动到 45% 时约 63 行），
// 用 .cm-line 拼出的文本看不到文档末尾。判断内容完整性要看状态栏行数——
// 它来自文档本身，不受虚拟滚动影响。
const restoredStatus = await page.evaluate(
  () => document.querySelector('.sb').innerText.replace(/\s+/g, ' ').trim()
)
ok('文档内容完整', /280 行/.test(restoredStatus), restoredStatus)

console.log('=== 3. 滚动位置稳定，不会被后续渲染拉回 ===')
await page.waitForTimeout(1200)
const stableTop = await scrollerTop()
ok('1.2 秒后仍在原位', Math.abs(stableTop - restoredTop) <= 4, `${restoredTop} → ${stableTop}`)

console.log('=== 4. 位于顶部时也正常（scrollTop=0 不报错） ===')
await openMain()
const topSnapshot = await page.evaluate(async () => {
  const scroller = document.querySelector('.cm-scroller')
  scroller.scrollTop = 0
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const raw = window.__api.__mock.detachProvider()?.initialText || ''
  return JSON.parse(raw.slice('tzmd-detach:'.length))
})
await page.goto(BASE + '?detach=' + encodeURIComponent(JSON.stringify(topSnapshot)))
await page.waitForSelector('.cm-line')
await page.waitForTimeout(1200)
ok('顶部场景滚动为 0', (await scrollerTop()) === 0, String(await scrollerTop()))

console.log('=== 5. 普通打开文件仍回到顶部（keepScroll 默认行为没变） ===')
await page.goto(BASE + '?text=' + encodeURIComponent(DOC))
await page.waitForSelector('.cm-line')
await page.waitForTimeout(800)
ok('常规载入停在顶部', (await scrollerTop()) === 0, String(await scrollerTop()))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
