// 从 Chromium 渲染层视角探测剪贴板（与插件所处的环境同源）。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Users\\77073\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe',
  headless: false
})
const context = await browser.newContext()
await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:4603' })
const page = await context.newPage()
await page.goto('http://127.0.0.1:4603/.tools/harness/index.html')
await page.waitForTimeout(400)

const result = await page.evaluate(async () => {
  const out = { readText: null, readTextError: null, items: [], readError: null, pasteEvent: null }
  try {
    out.readText = await navigator.clipboard.readText()
  } catch (error) {
    out.readTextError = String(error)
  }
  try {
    const items = await navigator.clipboard.read()
    out.items = items.map((item) => ({ types: item.types }))
  } catch (error) {
    out.readError = String(error)
  }
  // 模拟 Ctrl+V：看渲染层能不能收到文件
  out.pasteEvent = await new Promise((resolve) => {
    const onPaste = (event) => {
      const transfer = event.clipboardData
      resolve({
        files: transfer ? [...transfer.files].map((file) => ({ name: file.name, type: file.type, size: file.size, path: file.path ?? null })) : [],
        types: transfer ? [...transfer.types] : [],
        text: transfer ? String(transfer.getData('text') || '').slice(0, 200) : ''
      })
    }
    window.addEventListener('paste', onPaste, { once: true })
    setTimeout(() => resolve({ timeout: true }), 3000)
  })
  return out
})

console.log(JSON.stringify(result, null, 2))
await browser.close()
