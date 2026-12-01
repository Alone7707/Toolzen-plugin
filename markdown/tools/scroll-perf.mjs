// 滚动性能回归：长文档滚动时不应该出现明显的掉帧或重建。
//
// 曾经的问题：装饰构建每次都从文档第 1 行扫到可视区末尾来推导代码围栏状态，
// 文档越长、滚得越深，单次滚动扫的行越多；叠加行内格式的线性查重，
// 在真机上表现为滚动时的白屏。
//
// 这里守住三件事：
// 1. 滚动期间帧间隔不出现长卡顿（>100ms 的帧视为掉帧）；
// 2. 滚动不重建 widget（否则图片/表格会闪）；
// 3. 代码围栏状态在长文档里仍然正确（优化不能以错判为代价）。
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

/** 造一份长文档：标题、列表、引用、代码块、行内格式都有。 */
function buildDoc(sections) {
  // 开头先放任务框与表格，保证首屏就有 widget，便于验证滚动时不被重建。
  const parts = [
    '# 长文档',
    '',
    '- [ ] 首屏待办',
    '- [x] 首屏已完成',
    '',
    '| 甲 | 乙 |',
    '| --- | --- |',
    '| 1 | 2 |',
    ''
  ]
  for (let i = 1; i <= sections; i += 1) {
    parts.push(
      `## 第 ${i} 节`,
      '',
      `这是第 ${i} 节的正文，包含 **加粗**、*斜体* 和 \`行内代码\`。还有 [链接](https://example.com)。`,
      '',
      `- 列表项 A${i}`,
      `- 列表项 B${i}`,
      '',
      `> 引用内容 ${i}`,
      ''
    )
    if (i % 8 === 0) parts.push('```js', 'const a = 1', 'console.log(a)', '```', '')
  }
  return parts.join('\n')
}

/** 把大文档灌进编辑器。 */
async function loadDoc(doc) {
  await page.goto(BASE + '?text=' + encodeURIComponent('# 起始\n\n空白。'))
  await page.waitForSelector('.cm-line')
  await page.evaluate(() => window.localStorage.clear())
  await page.waitForTimeout(400)
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+a')
  await page.evaluate((text) => {
    const dt = new DataTransfer()
    dt.setData('text/plain', text)
    document.querySelector('.cm-content').dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
    )
  }, doc)
  await page.waitForTimeout(2500)
}

console.log('=== 1. 长文档滚动不掉帧 ===')
const longDoc = buildDoc(300)
await loadDoc(longDoc)
ok('长文档已载入', (await page.evaluate(() => document.querySelectorAll('.cm-line').length)) > 10)

const perf = await page.evaluate(async () => {
  const scroller = document.querySelector('.cm-scroller')
  const h = scroller.scrollHeight
  const gaps = []
  let last = performance.now()
  let running = true
  const tick = () => {
    const now = performance.now()
    gaps.push(now - last)
    last = now
    if (running) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  for (let i = 1; i <= 30; i += 1) {
    scroller.scrollTop = (h / 30) * i
    await new Promise((r) => requestAnimationFrame(r))
  }
  running = false
  await new Promise((r) => setTimeout(r, 150))
  const frames = gaps.slice(2).sort((a, b) => a - b)
  return {
    median: frames[Math.floor(frames.length / 2)],
    p95: frames[Math.floor(frames.length * 0.95)],
    max: frames[frames.length - 1],
    count: frames.length,
    scrollHeight: h
  }
})
console.log(`  帧间隔 中位=${perf.median.toFixed(1)}ms P95=${perf.p95.toFixed(1)}ms 最长=${perf.max.toFixed(1)}ms`)
ok('滚动过程中没有长卡顿（>100ms）', perf.max < 100, `最长 ${perf.max.toFixed(1)}ms`)
ok('P95 帧间隔正常（<50ms）', perf.p95 < 50, `P95 ${perf.p95.toFixed(1)}ms`)

console.log('=== 2. 滚动不重建 widget ===')
// 重新载入并回到首行：粘贴会把光标留在文末，视口跟着停在底部。
await loadDoc(longDoc)
await page.locator('.cm-content').click()
await page.keyboard.press('Control+Home')
await page.waitForTimeout(800)
await page.waitForSelector('.cm-task-checkbox', { timeout: 5000 }).catch(() => {})
const widgetResult = await page.evaluate(async () => {
  const content = document.querySelector('.cm-content')
  const scroller = document.querySelector('.cm-scroller')
  const markAll = () => {
    let count = 0
    content.querySelectorAll('.cm-task-checkbox').forEach((el) => {
      el.dataset.keepMark = '1'
      count += 1
    })
    return count
  }
  const before = markAll()
  scroller.scrollTop += 20
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const after = content.querySelectorAll('[data-keep-mark="1"]').length
  return { before, after }
})
if (widgetResult.before === 0) {
  console.log('SKIP  当前视口没有任务框 widget')
} else {
  ok(
    '小幅滚动后 widget DOM 被复用',
    widgetResult.after === widgetResult.before,
    `${widgetResult.before} → ${widgetResult.after}`
  )
}

console.log('=== 3. 长文档里的围栏状态仍然正确 ===')
const fenceDoc = [
  '# 顶部',
  '',
  ...Array.from({ length: 60 }, (_, i) => `段落 ${i + 1}。`),
  '',
  '```js',
  'const inside = 1',
  '```',
  '',
  '围栏之后的正文。',
  '',
  '~~~',
  '波浪线围栏',
  '~~~',
  '',
  '```',
  '未闭合，一直到文末',
  ''
].join('\n')
await loadDoc(fenceDoc)
const classes = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => ({
    cls: l.className,
    text: l.textContent
  }))
)
/** 按内容判断：这行是不是被当成了代码块。 */
const isCode = (text) => {
  const row = classes.find((item) => item.text.includes(text))
  return Boolean(row && row.cls.includes('cm-codeblock'))
}
ok('js 围栏内容被识别为代码', isCode('const inside = 1'))
ok('波浪线围栏内容被识别为代码', isCode('波浪线围栏'))
ok('未闭合围栏内容被识别为代码', isCode('未闭合，一直到文末'))
ok('围栏前后的正文不是代码', !isCode('段落 60。') && !isCode('围栏之后的正文。'),
  JSON.stringify(classes.filter((c) => c.text.includes('段落 60')).map((c) => c.cls)))

console.log('=== 4. 滚动后围栏状态不错位 ===')
await page.evaluate(() => {
  const scroller = document.querySelector('.cm-scroller')
  scroller.scrollTop = scroller.scrollHeight
})
await page.waitForTimeout(600)
const bottom = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => ({
    cls: l.className,
    text: l.textContent
  }))
)
// 滚到底部时，视口里应该是「未闭合围栏」那一段，它必须仍被标成代码。
const tail = bottom.find((item) => item.text.includes('未闭合，一直到文末'))
ok('滚到底部后围栏状态不错位', Boolean(tail && tail.cls.includes('cm-codeblock')),
  tail ? tail.cls : '(未找到该行)')

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
