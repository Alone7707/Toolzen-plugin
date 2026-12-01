// 回归：Ctrl+S 只能触发一次保存。
//
// 曾经的问题：CodeMirror 的 keymap 里有 Mod-s，根节点上又有 @keydown 处理 Ctrl+S，
// 两处都调 saveFile()。没有本地路径时都会走「另存为」，真实环境里就是两个保存对话框。
//
// 关键：mock 的 showSaveDialog 默认同步立即返回，第一次调用后 filePath 就有值了，
// 第二次不会再弹窗，所以复现不出 bug。测试必须把它换成「异步 + 延迟」，
// 模拟真实原生对话框的行为，才能暴露重复调用。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const t = m.text()
  if (/favicon|Failed to load resource|development build/.test(t)) return
  if (m.type() === 'error') errors.push(`console: ${t}`)
})

const ok = (name, pass, detail = '') =>
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)

const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'

/** 每次独立启动，清空状态并装上「慢对话框」。 */
async function fresh() {
  await page.goto(BASE + '?text=' + encodeURIComponent('# 标题\n\n正文。'))
  await page.waitForSelector('.tzmd')
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
  await page.waitForSelector('.tzmd')
  await page.waitForTimeout(700)
  await page.evaluate(() => {
    window.__saveCalls = 0
    window.__writeCalls = 0
    const api = window.__api
    // 异步 + 延迟：真实原生对话框不会同步返回。
    api.showSaveDialog = async () => {
      window.__saveCalls += 1
      await new Promise((r) => setTimeout(r, 600))
      return 'C:\\docs\\saved.md'
    }
    const originalWrite = api.file.write
    api.file.write = async (payload) => {
      window.__writeCalls += 1
      return originalWrite(payload)
    }
  })
}

const saveCalls = () => page.evaluate(() => window.__saveCalls)
const writeCalls = () => page.evaluate(() => window.__writeCalls)

console.log('=== 1. 编辑器内 Ctrl+S：只调用一次保存对话框 ===')
await fresh()
await page.locator('.cm-content').click()
await page.keyboard.press('Control+s')
await page.waitForTimeout(3000)
ok('只弹一次保存对话框', (await saveCalls()) === 1, `calls=${await saveCalls()}`)
ok('只写一次文件', (await writeCalls()) === 1, `writes=${await writeCalls()}`)

console.log('=== 2. Ctrl+Shift+S 同样只触发一次 ===')
await fresh()
await page.locator('.cm-content').click()
await page.keyboard.press('Control+Shift+s')
await page.waitForTimeout(3000)
ok('Ctrl+Shift+S 只弹一次', (await saveCalls()) === 1, `calls=${await saveCalls()}`)

console.log('=== 3. 焦点在工具栏时 Ctrl+S 仍然生效且只一次 ===')
await fresh()
await page.locator('.tb__btn[title="Notion"]').focus()
await page.keyboard.press('Control+s')
await page.waitForTimeout(3000)
ok('工具栏聚焦时 Ctrl+S 生效', (await saveCalls()) === 1, `calls=${await saveCalls()}`)

console.log('=== 4. 点击工具栏保存按钮只一次 ===')
await fresh()
await page.locator('.tb__btn[title^="保存"]').click()
await page.waitForTimeout(3000)
ok('保存按钮只弹一次', (await saveCalls()) === 1, `calls=${await saveCalls()}`)

console.log('=== 5. 已有路径时 Ctrl+S 直接写入，不弹对话框 ===')
await fresh()
await page.locator('.cm-content').click()
await page.keyboard.press('Control+s')
await page.waitForTimeout(2500)
// 现在 filePath 已经有值（第一次另存为选定的路径）。
await page.evaluate(() => {
  window.__saveCalls = 0
  window.__writeCalls = 0
})
await page.locator('.cm-content').click()
await page.keyboard.press('Control+s')
await page.waitForTimeout(1500)
ok('第二次 Ctrl+S 不再弹对话框', (await saveCalls()) === 0, `calls=${await saveCalls()}`)
ok('第二次 Ctrl+S 直接写文件一次', (await writeCalls()) === 1, `writes=${await writeCalls()}`)

console.log('=== 6. Ctrl+S 不会顺带触发其他文件动作 ===')
await fresh()
await page.locator('.cm-content').click()
await page.keyboard.press('Control+s')
await page.waitForTimeout(2500)
const opened = await page.evaluate(() => window.__api.__mock.dialogs.filter((d) => d[0] === 'open').length)
ok('没有弹出打开对话框', opened === 0, `open=${opened}`)
const text = await page.evaluate(() =>
  [...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n')
)
ok('正文未被改动', /# 标题/.test(text) && /正文。/.test(text), JSON.stringify(text.slice(0, 30)))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
