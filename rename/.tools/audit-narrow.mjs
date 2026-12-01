// 窄窗口布局审计：按真实客户端尺寸（默认 751×517）渲染，列出所有横向裁剪/溢出的元素。
// 用法：node .tools/audit-narrow.mjs http://127.0.0.1:4606/.tools/harness/index.html [宽] [高]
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

/** 采集当前界面的溢出/裁剪情况。 */
async function audit(label) {
  const report = await page.evaluate(() => {
    const app = document.querySelector('#app')
    const appBox = app.getBoundingClientRect()
    const clipped = []
    const outside = []
    for (const el of app.querySelectorAll('*')) {
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) continue
      const style = getComputedStyle(el)
      const name = `${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ').filter(Boolean).slice(0, 2).join('.')}`
      const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24)
      // 内容被横向裁掉（有省略号或被 overflow 截断）。
      if (el.scrollWidth - el.clientWidth > 2 && style.overflowX !== 'auto' && style.overflowX !== 'scroll') {
        clipped.push({ name, text, by: el.scrollWidth - el.clientWidth, w: Math.round(box.width) })
      }
      // 元素右边缘超出容器（布局溢出）。
      if (box.right > appBox.right + 1 || box.left < appBox.left - 1) {
        outside.push({ name, text, right: Math.round(box.right - appBox.right), left: Math.round(box.left - appBox.left) })
      }
    }
    return {
      docOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      rootOverflow: (() => {
        const root = document.querySelector('.tzr')
        return { x: root.scrollWidth - root.clientWidth, y: root.scrollHeight - root.clientHeight }
      })(),
      headH: Math.round(document.querySelector('.tzr-head').getBoundingClientRect().height),
      listW: Math.round(document.querySelector('.tzr-list-head')?.getBoundingClientRect().width || 0),
      clipped: clipped.slice(0, 14),
      outside: outside.slice(0, 8)
    }
  })
  console.log(`\n=== ${label}（${W}×${H}）===`)
  console.log(
    `文档横向溢出 ${report.docOverflowX}px；根节点 x/y 溢出 ${report.rootOverflow.x}/${report.rootOverflow.y}px；头部高 ${report.headH}px；表头宽 ${report.listW}px`
  )
  console.log(`被裁剪元素 ${report.clipped.length} 个：`)
  for (const item of report.clipped) console.log(`  - ${item.name} 宽${item.w} 裁掉${item.by}px 「${item.text}」`)
  console.log(`越界元素 ${report.outside.length} 个：`)
  for (const item of report.outside) console.log(`  - ${item.name} 左${item.left} 右${item.right} 「${item.text}」`)
}

await audit('文件列表 · 查找替换')
for (const label of ['插入内容', '自动编号', '手动编辑']) {
  await page.locator('.tzr-mode-chip', { hasText: label }).first().click()
  await page.waitForTimeout(250)
  await audit(`文件列表 · ${label}`)
}
// 执行确认弹层（插件里唯一的弹层，诊断/能力面板已按需求移除）
await page.locator('.tzr-manual-input').first().fill('窄窗弹层测试.jpg')
await page.waitForTimeout(200)
await page.getByRole('button', { name: /执行重命名/ }).click()
await page.waitForTimeout(400)
await audit('执行确认弹层')

await browser.close()
