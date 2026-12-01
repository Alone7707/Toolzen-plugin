// 用 Playwright 渲染插件并截图、打印断言。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const BASE = process.argv[2] || 'http://127.0.0.1:8080/tools/harness/index.html'
const OUT = process.argv[3] || 'tools/shots'
// 页面地址与截图目录。

await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1398, height: 950 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
page.on('console', (message) => {
  const text = message.text()
  if (/favicon|Failed to load resource/.test(text)) return
  if (message.type() === 'error') errors.push(`console: ${text}`)
})

/** 截图。 */
async function shot(name) {
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log(`shot ${name}`)
}

/** 打开页面并等待挂载。 */
async function boot(query = '') {
  await page.goto(`${BASE}${query}`)
  await page.waitForSelector('.tzmd', { timeout: 20000 })
  await page.waitForTimeout(700)
}

console.log('--- 1. 欢迎页 ---')
await boot()
await shot('01-welcome')
console.log('标题:', await page.locator('.wp__title').innerText().catch(() => '无'))
console.log('按钮:', (await page.locator('.wp__actions').innerText()).replace(/\n/g, ' / '))

console.log('--- 2. 示例文档 ---')
await page.getByRole('button', { name: /打开示例/ }).click()
await page.waitForTimeout(900)
await shot('02-sample')
console.log('大纲项:', await page.locator('.ol__item').count())
console.log('统计栏:', (await page.locator('.sb').innerText()).replace(/\n/g, ' / '))
console.log('行数:', await page.locator('.cm-line').count())

console.log('--- 3. 活动行显示语法标记 ---')
await page.locator('.cm-line').nth(0).click()
await page.waitForTimeout(350)
await shot('03-active-heading')

console.log('--- 4. 深色主题 ---')
await boot('?dark=1')
await page.getByRole('button', { name: /打开示例/ }).click()
await page.waitForTimeout(800)
await shot('04-dark')

console.log('--- 5. 分栏 ---')
await page.locator('.tb__seg-btn').nth(2).click()
await page.waitForTimeout(800)
await shot('05-split')

console.log('--- 6. 预览 ---')
await page.locator('.tb__seg-btn').nth(3).click()
await page.waitForTimeout(700)
await shot('06-preview')
console.log('预览标题:', await page.locator('.markdown-body h1').first().innerText().catch(() => '无'))
console.log('预览表格数:', await page.locator('.markdown-body table').count())
console.log('代码高亮 token:', await page.locator('.markdown-body .hljs-keyword').count())

console.log('--- 7. 源码 ---')
await page.locator('.tb__seg-btn').nth(1).click()
await page.waitForTimeout(600)
await shot('07-source')

console.log('--- 8. 无 api 降级 ---')
await boot('?api=none')
await shot('08-no-api')
console.log('欢迎页:', await page.locator('.wp__title').innerText().catch(() => '无'))

console.log('--- 9. 窄窗口 ---')
await page.setViewportSize({ width: 820, height: 620 })
await page.waitForTimeout(400)
await shot('09-narrow')

console.log('--- 错误汇总 ---')
console.log(errors.length ? errors.join('\n') : '无 pageerror / console.error')

await browser.close()
