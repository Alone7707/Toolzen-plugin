// 针对性验收：列表续行、任务框、撤销重做、光标移动、装饰正确性。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-flow'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1200, height: 880 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const t = m.text()
  if (/favicon|Failed to load resource|development build/.test(t)) return
  if (m.type() === 'error') errors.push(`console: ${t}`)
})

const shot = async (n) => {
  await page.screenshot({ path: `${OUT}/${n}.png` })
  console.log(`shot ${n}`)
}
const lines = () => page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((l) => l.textContent))
const doc = () => page.evaluate(() => window.__api?.__mock && document.querySelector('.cm-content').textContent)

/** 用给定文本启动。 */
async function boot(text) {
  await page.goto('http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(text))
  await page.waitForSelector('.cm-line')
  await page.waitForTimeout(500)
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+End')
  await page.keyboard.press('End')
  await page.waitForTimeout(150)
}

console.log('=== 1. 无序列表续行 ===')
await boot('- 第一项')
await page.keyboard.press('Enter')
await page.keyboard.type('第二项')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))
await shot('10-list-continue')

console.log('=== 2. 有序列表序号递增 ===')
await boot('1. 第一步')
await page.keyboard.press('Enter')
await page.keyboard.type('第二步')
await page.keyboard.press('Enter')
await page.keyboard.type('第三步')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))

console.log('=== 3. 空列表项回车退出 ===')
await boot('- 内容')
await page.keyboard.press('Enter')
await page.keyboard.press('Enter')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))

console.log('=== 4. 任务列表 ===')
await boot('- [ ] 待办')
await page.keyboard.press('Enter')
await page.keyboard.type('另一项')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))
await shot('11-task')

console.log('=== 5. 引用续行 ===')
await boot('> 引用内容')
await page.keyboard.press('Enter')
await page.keyboard.type('第二行')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))

console.log('=== 6. 加粗快捷键 ===')
await boot('选中这段文字')
await page.keyboard.press('Control+a')
await page.keyboard.press('Control+b')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))

console.log('=== 7. 撤销 / 重做 ===')
await page.keyboard.press('Control+z')
await page.waitForTimeout(250)
console.log('撤销后:', JSON.stringify(await lines()))
await page.keyboard.press('Control+Shift+z')
await page.waitForTimeout(250)
console.log('重做后:', JSON.stringify(await lines()))

console.log('=== 8. 标题快捷键 ===')
await boot('普通段落')
await page.keyboard.press('Control+Alt+2')
await page.waitForTimeout(300)
console.log('结果:', JSON.stringify(await lines()))
await shot('12-heading')

console.log('=== 9. 装饰：列表圆点与任务框 ===')
await boot('- 项目\n- [ ] 待办\n- [x] 已完成')
await page.waitForTimeout(400)
const deco = await page.evaluate(() => {
  const first = document.querySelectorAll('.cm-line')[0]
  return {
    dots: document.querySelectorAll('.cm-list-dot').length,
    boxes: document.querySelectorAll('.cm-task-checkbox').length,
    checked: document.querySelectorAll('.cm-task-checkbox.is-checked').length,
    firstHtml: first.innerHTML.slice(0, 200)
  }
})
console.log('装饰:', JSON.stringify(deco))
await shot('13-decorations')

console.log('=== 10. 点击任务框切换 ===')
await page.locator('.cm-task-checkbox').first().click()
await page.waitForTimeout(400)
const afterToggle = await page.evaluate(() => document.querySelector('.cm-content').textContent)
console.log('切换后文本:', JSON.stringify(afterToggle))

console.log('=== 错误汇总 ===')
console.log(errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
