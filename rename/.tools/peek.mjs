// 单屏截图：指定模式与尺寸，用于快速目视核对。用法：node .tools/peek.mjs <url> <模式> [宽] [高] [输出名]
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const BASE = process.argv[2] || 'http://127.0.0.1:4606/.tools/harness/index.html'
const MODE = process.argv[3] || '自动编号'
const W = Number(process.argv[4] || 751)
const H = Number(process.argv[5] || 517)
const OUT = process.argv[6] || `peek-${MODE}-${W}.png`

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Users\\77073\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe'
})
const page = await browser.newPage({ viewport: { width: W, height: H } })
await page.goto(`${BASE}?api=mock&clip=1`)
await page.waitForSelector('.tzr-head')
await page.waitForTimeout(600)
if (MODE && MODE !== '-') {
  await page.locator('.tzr-mode-chip', { hasText: MODE }).first().click()
  await page.waitForTimeout(400)
}
await page.screenshot({ path: OUT })
console.log(`shot ${OUT}（${MODE} @ ${W}×${H}）`)
await browser.close()
