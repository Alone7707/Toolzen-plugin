// 用 Playwright 渲染插件并截图、打印断言。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const BASE = process.argv[2] || 'http://127.0.0.1:4611/.tools/harness/index.html'
const OUT = process.argv[3] || '.tools/shots'
// 页面地址与截图目录。

await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Users\\77073\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe'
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
  await page.waitForSelector('.hosts', { timeout: 20000 })
  await page.waitForTimeout(450)
}

console.log('--- 1. 系统视图 ---')
await boot()
await shot('01-system')
console.log('标题:', await page.locator('.hosts__title').innerText())
console.log('行数:', await page.locator('.editor .code__line').count())
console.log('统计:', (await page.locator('.hosts__stats').innerText()).replace(/\n/g, ' / '))
console.log('底栏:', (await page.locator('.hosts__foot').innerText()).replace(/\n/g, ' / '))

console.log('--- 2. 切到开发环境 ---')
await page.getByRole('button', { name: '开发环境' }).click()
await page.waitForTimeout(250)
await shot('02-dev-empty')
console.log('标题:', await page.locator('.hosts__title').innerText())

console.log('--- 3. 编辑并输入 hosts ---')
await page.getByRole('button', { name: '编辑分组' }).click()
await page.waitForTimeout(200)
await page.locator('.editor__textarea').fill('127.0.0.1 dev.example.com\n127.0.0.1 api.dev.example.com # 本地接口')
await page.waitForTimeout(200)
await shot('03-dev-editing')
console.log('行号数量:', await page.locator('.gutter__line').count())

console.log('--- 4. Ctrl+S 保存 ---')
await page.locator('.editor__textarea').press('Control+s')
await page.waitForTimeout(300)
await shot('04-dev-saved')
console.log('统计:', (await page.locator('.hosts__stats').innerText()).replace(/\n/g, ' / '))

console.log('--- 5. 写入系统 hosts ---')
page.once('dialog', (dialog) => dialog.accept())
await page.getByRole('button', { name: '写入系统 hosts' }).click()
await page.waitForTimeout(500)
await shot('05-after-write')
console.log('写入后系统文本前 60 字:', (await page.evaluate(() => window.__app?.$data ? '' : document.body.innerText)).slice(0, 0) || '(skip)')
console.log('toast:', await page.locator('.hosts__toast').innerText().catch(() => '无'))

console.log('--- 6. 回到系统视图确认被覆盖 ---')
await page.locator('.hs-side__title').click()
await page.waitForTimeout(500)
await shot('06-system-after-write')
const code = await page.locator('.editor__code').innerText()
console.log('系统内容是否已覆盖:', code.includes('dev.example.com'))

console.log('--- 7. 帮助弹层 ---')
await page.locator('.hs-icon[title="帮助"]').click()
await page.waitForTimeout(300)
await shot('07-help')
console.log('帮助标题:', await page.locator('.help__title').innerText())
await page.getByRole('button', { name: '知道了' }).click()
await page.waitForTimeout(200)

console.log('--- 8. 设置弹层 ---')
await page.locator('.hs-icon[title="设置"]').click()
await page.waitForTimeout(300)
await shot('08-settings')
await page.getByRole('button', { name: '取消' }).click()
await page.waitForTimeout(200)

console.log('--- 9. 新建分组 ---')
await page.locator('.hs-icon[title="新建分组"]').click()
await page.waitForTimeout(300)
await shot('09-add-group')
await page.getByRole('button', { name: '创建' }).click()
await page.waitForTimeout(300)
await shot('10-new-group')
console.log('侧栏分组:', (await page.locator('.hs-side__scroll').innerText()).replace(/\n/g, ' / '))

console.log('--- 10. 窄窗口 ---')
await page.setViewportSize({ width: 760, height: 620 })
await page.waitForTimeout(300)
await shot('11-narrow')
await page.setViewportSize({ width: 1398, height: 950 })

console.log('--- 11. 无 api 降级 ---')
await boot('?api=none')
await shot('12-no-api')
console.log('无 api 状态:', (await page.locator('.hosts__error, .editor__state').first().innerText().catch(() => '')).replace(/\n/g, ' / '))

console.log('--- 12. 写入失败 ---')
await boot('?fail=1')
await page.getByRole('button', { name: '开发环境' }).click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: '编辑分组' }).click()
await page.locator('.editor__textarea').fill('1.2.3.4 blocked.example.com')
await page.locator('.editor__textarea').press('Control+s')
await page.waitForTimeout(200)
page.once('dialog', (dialog) => dialog.accept())
await page.getByRole('button', { name: '写入系统 hosts' }).click()
await page.waitForTimeout(500)
await shot('13-write-error')
console.log('错误弹层:', (await page.locator('.hosts__dialog-panel').innerText().catch(() => '无')).replace(/\n/g, ' / '))

console.log('--- 错误汇总 ---')
console.log(errors.length ? errors.join('\n') : '无 pageerror / console.error')

await browser.close()
