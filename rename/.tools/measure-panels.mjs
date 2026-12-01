// 规则面板高度测量：每个模式占多高、编号卡片占多高，用于「别占太大位置」的量化验收。
// 用法：node .tools/measure-panels.mjs <url> [宽] [高]
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const BASE = process.argv[2] || 'http://127.0.0.1:4606/.tools/harness/index.html'
const W = Number(process.argv[3] || 751)
const H = Number(process.argv[4] || 517)

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Users\\77073\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe'
})
const page = await browser.newPage({ viewport: { width: W, height: H } })
await page.goto(`${BASE}?api=mock&clip=1`)
await page.waitForSelector('.tzr-head')
await page.waitForTimeout(700)

/** 量一次当前界面：规则面板、编号卡片、列表可视行数。 */
async function measure(label) {
  const report = await page.evaluate(() => {
    const box = (selector) => {
      const el = document.querySelector(selector)
      if (!el) return null
      const rect = el.getBoundingClientRect()
      return { w: Math.round(rect.width), h: Math.round(rect.height) }
    }
    const rows = document.querySelectorAll('.tzr-row').length
    const listBody = document.querySelector('.tzr-list-body') || document.querySelector('.tzr-panel')
    const rowH = document.querySelector('.tzr-row')?.getBoundingClientRect().height || 0
    const visibleRows = listBody && rowH ? Math.floor(listBody.getBoundingClientRect().height / rowH) : 0
    return {
      panel: box('.tzr-mode'),
      seq: box('.tzr-seq-card'),
      sample: box('.tzr-mode-footer'),
      rows,
      visibleRows
    }
  })
  console.log(
    `${label.padEnd(6, '　')} 规则面板 ${String(report.panel?.h ?? 0).padStart(3)}px` +
      `（编号卡片 ${String(report.seq?.h ?? 0).padStart(3)}px / ${report.seq?.w ?? 0}px 宽，底部行 ${report.sample?.h ?? 0}px）` +
      `；列表可同时看到 ${report.visibleRows}/${report.rows} 行`
  )
  return report
}

await measure('查找替换')
for (const label of ['插入内容', '自动编号', '手动编辑']) {
  await page.locator('.tzr-mode-chip', { hasText: label }).first().click()
  await page.waitForTimeout(250)
  await measure(label)
}

await browser.close()
