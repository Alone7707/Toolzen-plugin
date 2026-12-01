import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
const CHROME = 'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || CHROME })
const page = await browser.newPage({ viewport: { width: 1398, height: 900 } })
await page.goto('http://127.0.0.1:4612/.tools/harness/index.html')
await page.waitForSelector('.hosts')
await page.getByRole('button', { name: '开发环境' }).click()
await page.getByRole('button', { name: '编辑' }).click()
await page.waitForTimeout(400)

// 检查哪个元素带有可见的焦点环 / 蓝色边框
const found = await page.evaluate(() => {
  const out = []
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    const blue = cs.outlineStyle !== 'none' && cs.outlineColor.includes('0, 102, 204')
    const borderBlue = cs.borderLeftColor.includes('0, 102, 204') && parseFloat(cs.borderLeftWidth) > 0
    if ((blue || borderBlue) && r.width > 0) {
      out.push({
        tag: el.tagName,
        cls: String(el.className).slice(0, 60),
        outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`,
        border: `${cs.borderLeftWidth} ${cs.borderLeftStyle} ${cs.borderLeftColor}`,
        rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        focused: document.activeElement === el
      })
    }
  }
  return out
})
console.log(JSON.stringify(found, null, 2))
await browser.close()
