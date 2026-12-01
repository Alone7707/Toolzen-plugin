// 更细的点击定位验收：每行的上缘 / 中心 / 下缘，以及含图片与代码块的文档。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })

const DOC = [
  '# 标题',
  '',
  '正文 A。',
  '',
  '```js',
  'const a = 1',
  '```',
  '',
  '![图片](https://toolzen.top/favicon.ico)',
  '',
  '> 引用',
  '',
  '- 列表项',
  '- [ ] 任务项',
  '',
  '| 表头 | 值 |',
  '| --- | --- |',
  '| 单元 | 1 |',
  '',
  '---',
  '',
  '## 结尾',
  '',
  '正文 B。'
].join('\n')

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC)
)
await page.waitForSelector('.cm-line')
await page.waitForTimeout(1200)

const lines = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((el, index) => {
    const rect = el.getBoundingClientRect()
    return { index, text: el.textContent.slice(0, 14), top: rect.top, height: rect.height }
  })
)

/** 读出当前光标所在行索引。 */
const activeLine = () =>
  page.evaluate(() => {
    const el = document.querySelector('.cm-activeLine')
    if (!el) return -1
    return [...document.querySelectorAll('.cm-line')].indexOf(el)
  })

let total = 0
let miss = 0
const misses = []

// 上缘 +2px、中心、下缘 -2px 三个位置分别验证。
const PROBES = [
  { name: '上缘', ratio: 0.1 },
  { name: '中心', ratio: 0.5 },
  { name: '下缘', ratio: 0.9 }
]

for (const line of lines) {
  if (!line.text.trim()) continue
  for (const probe of PROBES) {
    const y = line.top + line.height * probe.ratio
    await page.mouse.click(420, y)
    await page.waitForTimeout(50)
    const active = await activeLine()
    total += 1
    if (active !== line.index) {
      miss += 1
      misses.push(`#${line.index}(${probe.name}) → #${active}  ${JSON.stringify(line.text)}`)
    }
  }
}

console.log(`共 ${total} 次点击，偏移 ${miss} 次`)
if (misses.length) {
  console.log('偏移明细：')
  for (const item of misses) console.log('  ' + item)
}

await browser.close()
