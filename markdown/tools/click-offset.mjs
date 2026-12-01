// 点击定位验收：点击每一行的可见位置，检查光标落在哪一行。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })

const DOC = [
  '# 一级标题',
  '',
  '## 二级标题',
  '',
  '正文第一段。',
  '',
  '### 三级标题',
  '',
  '正文第二段。',
  '',
  '#### 四级标题',
  '',
  '正文第三段。',
  '',
  '##### 五级标题',
  '',
  '正文第四段。'
].join('\n')

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC)
)
await page.waitForSelector('.cm-line')
await page.waitForTimeout(700)

/** 读取每行的实际矩形与文本。 */
const lines = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((el, index) => {
    const rect = el.getBoundingClientRect()
    return { index, text: el.textContent.slice(0, 12), top: rect.top, height: rect.height }
  })
)

console.log('行布局：')
for (const line of lines) {
  console.log(
    `  #${String(line.index).padStart(2)} top=${line.top.toFixed(1)} h=${line.height.toFixed(1)}  ${JSON.stringify(line.text)}`
  )
}

console.log('\n点击每一行垂直中心，检查光标落在哪一行：')
let mismatches = 0
for (const line of lines) {
  // 跳过空行：点它在视觉上等于点相邻行，容易误判。
  if (!line.text.trim()) continue
  const y = line.top + line.height / 2
  await page.mouse.click(420, y)
  await page.waitForTimeout(60)
  const active = await page.evaluate(() => {
    const el = document.querySelector('.cm-activeLine')
    if (!el) return -1
    return [...document.querySelectorAll('.cm-line')].indexOf(el)
  })
  const ok = active === line.index
  if (!ok) mismatches += 1
  console.log(
    `  ${ok ? 'ok  ' : 'MISS'} 目标 #${line.index} → 实际 #${active}   ${JSON.stringify(line.text)}`
  )
}
console.log(`\n偏移次数: ${mismatches}`)

await browser.close()
