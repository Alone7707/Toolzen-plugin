// 点击正文下方空白必须能把光标放进编辑器，并且可以直接输入。
// 回归的是：.cm-scroller 的 padding 抵消了 .cm-content 的拉伸高度，
// 导致底部留白落在滚动容器上、点击只聚焦到 scroller。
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

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' +
    encodeURIComponent('# 标题\n\n正文只有一行。')
)
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)

console.log('=== 1. 内容区必须撑满滚动容器 ===')
const geo = await page.evaluate(() => {
  const scroller = document.querySelector('.cm-scroller')
  const content = document.querySelector('.cm-content')
  const s = scroller.getBoundingClientRect()
  const c = content.getBoundingClientRect()
  return {
    scrollerH: Math.round(s.height),
    contentH: Math.round(c.height),
    scrollerBottom: Math.round(s.bottom),
    contentBottom: Math.round(c.bottom)
  }
})
ok(
  '内容区高度接近滚动容器',
  geo.contentH >= geo.scrollerH - 60,
  `content=${geo.contentH} scroller=${geo.scrollerH}`
)
ok(
  '内容区底部覆盖到可视区底部',
  geo.contentBottom >= geo.scrollerBottom - 10,
  `contentBottom=${geo.contentBottom} scrollerBottom=${geo.scrollerBottom}`
)

console.log('=== 2. 点击内容下方空白 → 聚焦并输入 ===')
const box = await page.locator('.tzmd__editor').boundingBox()
// 点在编辑器靠下的位置，那里远低于最后一行的文字。
const clickY = box.y + box.height - 50
await page.mouse.click(box.x + box.width / 2, clickY)
await page.waitForTimeout(250)

const focused = await page.evaluate(() => {
  const active = document.activeElement
  const content = document.querySelector('.cm-content')
  const sel = window.getSelection()
  return {
    cls: active?.className || '',
    isContent: active?.classList?.contains('cm-content') || false,
    editorFocused: document.querySelector('.cm-editor')?.classList.contains('cm-focused'),
    // 折叠光标由原生选区表示，不一定有 .cm-cursor 元素。
    caretInside: Boolean(sel?.anchorNode && content?.contains(sel.anchorNode))
  }
})
ok('焦点落在 cm-content', focused.isContent, focused.cls)
ok('编辑器处于聚焦态', focused.editorFocused)
ok('光标位于编辑区内', focused.caretInside)

await page.keyboard.type('底部点击输入。')
await page.waitForTimeout(300)
const text = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('输入进入文档', /底部点击输入/.test(text), JSON.stringify(text.slice(-30)))

console.log('=== 3. 长文档滚动后仍可点击底部 ===')
await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' +
    encodeURIComponent(
      Array.from({ length: 60 }, (_, i) => `## 第 ${i + 1} 节\n\n这一段是正文内容，用来把页面撑长。`).join('\n\n')
    )
)
await page.waitForSelector('.tzmd')
await page.waitForTimeout(900)
const box2 = await page.locator('.tzmd__editor').boundingBox()
await page.mouse.click(box2.x + box2.width / 2, box2.y + box2.height - 40)
await page.waitForTimeout(250)
const focused2 = await page.evaluate(() => ({
  isContent: document.activeElement?.classList?.contains('cm-content') || false
}))
ok('长文档底部点击也能聚焦', focused2.isContent)
const before = await page.evaluate(() => document.querySelectorAll('.cm-line').length)
await page.keyboard.type('末尾追加。')
await page.waitForTimeout(300)
const after = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('长文档底部输入生效', /末尾追加/.test(after), `lines ${before}`)

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
