// 交互流程验收：打开文件、编辑、保存、另存为、查找替换、列表续行、撤销。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'
const OUT = 'tools/shots-flow'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1398, height: 950 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const t = m.text()
  if (/favicon|Failed to load resource|development build/.test(t)) return
  if (m.type() === 'error') errors.push(`console: ${t}`)
})

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log(`shot ${name}`)
}
const api = () => page.evaluate(() => ({ toasts: window.__api?.__mock.toasts, writes: window.__api?.__mock.writes, files: Object.keys(window.__api?.__files || {}) }))

await page.goto(BASE)
await page.waitForSelector('.tzmd')
await page.waitForTimeout(600)

console.log('=== 1. 打开文件 ===')
await page.locator('.tb__btn[title^="打开"]').click()
await page.waitForTimeout(900)
await shot('01-opened')
console.log('标题:', await page.locator('.tb__name').innerText())
console.log('状态:', (await page.locator('.sb').innerText()).replace(/\n/g, ' / '))
console.log('api:', JSON.stringify(await api()))

console.log('=== 2. 编辑文本 ===')
await page.locator('.cm-content').click()
await page.keyboard.type('# ')
await page.waitForTimeout(300)
console.log('未保存标记:', await page.locator('.tb__star').count())

console.log('=== 3. Ctrl+S 保存 ===')
await page.keyboard.press('Control+s')
await page.waitForTimeout(700)
await shot('02-saved')
console.log('未保存标记(应为0):', await page.locator('.tb__star').count())
console.log('写入次数:', (await api()).writes)

console.log('=== 4. 列表续行 ===')
await page.locator('.cm-content').click()
await page.keyboard.press('Control+End')
await page.keyboard.press('Enter')
await page.keyboard.type('- 第一项')
await page.keyboard.press('Enter')
await page.keyboard.type('第二项')
await page.waitForTimeout(300)
const listText = await page.evaluate(() => {
  const lines = [...document.querySelectorAll('.cm-line')]
  return lines.slice(-3).map((l) => l.textContent)
})
console.log('列表续行结果:', JSON.stringify(listText))
await shot('03-list')

console.log('=== 5. 撤销 ===')
await page.keyboard.press('Control+z')
await page.waitForTimeout(300)
const afterUndo = await page.evaluate(() => [...document.querySelectorAll('.cm-line')].slice(-2).map((l) => l.textContent))
console.log('撤销后:', JSON.stringify(afterUndo))

console.log('=== 6. 查找替换 ===')
await page.keyboard.press('Control+f')
await page.waitForTimeout(400)
await page.locator('.fb__input').first().fill('完成')
await page.waitForTimeout(500)
await shot('04-find')
console.log('命中显示:', await page.locator('.fb__count').innerText())
await page.locator('.fb__input').first().press('Enter')
await page.waitForTimeout(300)
console.log('跳转后计数:', await page.locator('.fb__count').innerText())
// 展开替换
await page.locator('.fb__toggle').click()
await page.waitForTimeout(200)
await page.locator('.fb__input').nth(1).fill('搞定')
await page.getByRole('button', { name: '全部替换' }).click()
await page.waitForTimeout(500)
console.log('替换提示:', await page.locator('.tzmd__toast').innerText().catch(() => '无'))
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
await shot('05-after-replace')

console.log('=== 7. 另存为 ===')
await page.keyboard.press('Control+Shift+s')
await page.waitForTimeout(700)
console.log('另存后标题:', await page.locator('.tb__name').innerText())
console.log('api:', JSON.stringify(await api()))

console.log('=== 8. 大纲跳转 ===')
// 前面的替换已改过正文，重新打开原始文件，确保有标题可跳。
await page.locator('.tb__btn[title^="打开"]').click()
await page.waitForTimeout(500)
// 有未保存修改时会先弹确认。
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(800)
}
console.log('重新打开后大纲项:', await page.locator('.ol__item').count())
await page.locator('.ol__item').first().click()
await page.waitForTimeout(500)
console.log('光标行:', await page.evaluate(() => document.querySelector('.sb__item--soft')?.textContent))
await shot('06-outline')

console.log('=== 9. 未保存确认 ===')
await page.locator('.cm-content').click()
await page.keyboard.type('x')
await page.waitForTimeout(200)
await page.locator('.tb__btn[title^="新建"]').click()
await page.waitForTimeout(400)
const confirmVisible = await page.locator('.cf__title').count()
console.log('确认弹层:', confirmVisible > 0 ? await page.locator('.cf__title').innerText() : '未出现')
await shot('07-confirm')
if (confirmVisible) {
  await page.getByRole('button', { name: '返回编辑' }).click()
  await page.waitForTimeout(300)
}

console.log('=== 错误汇总 ===')
console.log(errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
