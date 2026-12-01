import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const CHROME = 'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || CHROME })
const page = await browser.newPage({ viewport: { width: 1398, height: 900 } })
await page.goto('http://127.0.0.1:4612/.tools/harness/index.html')
await page.waitForSelector('.hosts')
await page.getByRole('button', { name: '开发环境' }).click()
await page.getByRole('button', { name: '编辑' }).click()
await page.waitForTimeout(300)

const info = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      w: Math.round(r.width),
      h: Math.round(r.height),
      x: Math.round(r.x),
      y: Math.round(r.y),
      display: cs.display,
      flex: cs.flex,
      width: cs.width,
      minWidth: cs.minWidth,
      outline: cs.outlineWidth,
      border: cs.borderWidth
    }
  }
  return {
    editor: pick('.editor'),
    pane: pick('.editor__pane'),
    gutter: pick('.gutter'),
    textarea: pick('.editor__textarea'),
    content: pick('.content'),
    focused: document.activeElement?.className
  }
})

console.log(JSON.stringify(info, null, 2))
await browser.close()
