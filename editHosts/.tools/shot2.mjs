// 新版界面截图自检：浅色 / 深色 / 窄窗 / 各弹层。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const BASE = process.argv[2] || 'http://127.0.0.1:4612/.tools/harness/index.html'
const OUT = process.argv[3] || '.tools/shots2'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Users\\77073\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1398, height: 900 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
page.on('console', (message) => {
  const text = message.text()
  if (/favicon|Failed to load resource/.test(text)) return
  if (message.type() === 'error') errors.push(`console: ${text}`)
})

async function shot(name) {
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log(`shot ${name}`)
}

async function boot(query = '') {
  await page.goto(`${BASE}${query}`)
  await page.waitForSelector('.hosts', { timeout: 20000 })
  await page.waitForTimeout(450)
}

async function text(selector) {
  return (await page.locator(selector).first().innerText().catch(() => '')).replace(/\n/g, ' / ')
}

console.log('--- 1 系统视图（映射） ---')
await boot()
await shot('01-system-mapping')
console.log('标题:', await text('.topbar__title'))
console.log('状态条:', await text('.status'))
console.log('视图栏:', await text('.viewbar'))
console.log('表格行数:', await page.locator('.mapping__row').count())

console.log('--- 2 系统视图（源文件） ---')
await page.getByRole('tab', { name: /源文件/ }).click()
await page.waitForTimeout(250)
await shot('02-system-source')
console.log('代码行数:', await page.locator('.code__line').count())

console.log('--- 3 深色模式 ---')
await boot('?dark=1')
await page.getByRole('tab', { name: /映射/ }).click()
await page.waitForTimeout(200)
await shot('03-dark-system')
await page.getByRole('tab', { name: /源文件/ }).click()
await page.waitForTimeout(250)
await shot('04-dark-source')

console.log('--- 4 切到开发环境（空） ---')
await boot()
await page.getByRole('button', { name: '开发环境' }).click()
await page.waitForTimeout(300)
await shot('05-dev-empty-mapping')
console.log('空状态:', await text('.mapping__empty'))
console.log('底部按钮:', await text('.bottombar'))

console.log('--- 5 编辑并写入 ---')
await page.getByRole('button', { name: '编辑' }).click()
await page.waitForTimeout(300)
await shot('06-editing')
await page.locator('.editor__textarea').fill(
  '127.0.0.1 dev.example.com\n127.0.0.1 api.dev.example.com # 本地接口\n10.0.0.8 db.dev.example.com\nnot-an-ip broken.example.com'
)
await page.waitForTimeout(300)
await shot('07-editing-with-error')
console.log('异常行号:', await page.locator('.gutter__line.is-invalid').allInnerTexts())
await page.locator('.editor__textarea').press('Control+s')
await page.waitForTimeout(350)
await shot('08-after-save')
console.log('状态条:', await text('.status'))

page.once('dialog', (dialog) => dialog.accept())
await page.getByRole('button', { name: '写入系统 hosts' }).click()
await page.waitForTimeout(600)
await shot('09-applied')
console.log('状态条:', await text('.status'))
console.log('toast:', await text('.toast'))

console.log('--- 6 回到系统视图 ---')
await page.getByRole('button', { name: /系统 hosts/ }).first().click()
await page.waitForTimeout(500)
await page.getByRole('tab', { name: /映射/ }).click()
await page.waitForTimeout(250)
await shot('10-system-after-apply')
console.log('系统表格行数:', await page.locator('.mapping__row').count())
console.log('侧栏已生效标记:', await text('.side__badge'))

console.log('--- 7 反馈弹层 ---')
await page.getByRole('button', { name: /帮助/ }).click()
await page.waitForTimeout(300)
await shot('11-help')
await page.getByRole('button', { name: '知道了' }).click()
await page.getByRole('button', { name: /设置/ }).click()
await page.waitForTimeout(300)
await shot('12-settings')
await page.getByRole('button', { name: '取消' }).click()
await page.getByRole('button', { name: /新建分组/ }).click()
await page.waitForTimeout(300)
await shot('13-new-group')
await page.getByRole('button', { name: '创建' }).click()
await page.waitForTimeout(350)
await shot('14-created')

console.log('--- 8 窄窗 ---')
await page.setViewportSize({ width: 640, height: 620 })
await page.waitForTimeout(400)
await shot('15-narrow')
console.log('窄窗是否收起侧栏:', (await page.locator('.side').count()) === 0 ? '是' : '否')
await page.setViewportSize({ width: 1398, height: 900 })

console.log('--- 9 写入失败 ---')
await boot('?fail=1')
await page.getByRole('button', { name: '开发环境' }).click()
await page.waitForTimeout(250)
await page.getByRole('button', { name: '编辑' }).click()
await page.locator('.editor__textarea').fill('1.2.3.4 blocked.example.com')
await page.locator('.editor__textarea').press('Control+s')
await page.waitForTimeout(250)
page.once('dialog', (dialog) => dialog.accept())
await page.getByRole('button', { name: '写入系统 hosts' }).click()
await page.waitForTimeout(500)
await shot('16-write-error')
console.log('错误弹层:', await text('.modal__panel'))

console.log('--- 10 无 api ---')
await boot('?api=none')
await shot('17-no-api')
console.log('降级:', await text('.error'))

console.log('--- 错误汇总 ---')
console.log(errors.length ? errors.join('\n') : '无 pageerror / console.error')
await browser.close()
