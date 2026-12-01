// 回归：滚动后正文必须真的被绘制出来，不能「内容在但显示空白、点一下才恢复」。
//
// 曾经的问题：.cm-scroller 上加了 contain: layout。CodeMirror 是虚拟滚动，
// 滚动时动态增删行；布局隔离后浏览器算不准重绘范围，整片正文会保持空白。
//
// 判据不能用 DOM 查询（那时行已经在 DOM 里了），必须看真实像素：
// 用 CDP 截图，再在页面里用 OffscreenCanvas 采样深色像素比例。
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

/** 造一份长文档，贴近用户截图（1200+ 行、大量标题）。 */
function buildDoc(sections = 300) {
  const parts = []
  for (let i = 1; i <= sections; i += 1) {
    parts.push(
      `## 第 ${i} 节`,
      '',
      `今日工作总结：完成联调流程保存与规则生成，核对保存后流程回显与配置版本是否正确。涉及 **重点一** 与 \`config.json\`。`,
      '',
      `1. 验证规则测试在未绑定文书、绑定多个文书场景下的模板选择与提示是否正常`,
      `2. 整理 AI 与 GRL 两路测试结果差异，完善跳过、执行失败等状态的展示`,
      '',
      `> 明日计划：继续跟进规则流程与测试接口的联调问题`,
      ''
    )
  }
  return parts.join('\n')
}

const DOC = buildDoc(300)
console.log('文档行数:', DOC.split('\n').length)

// CDP 会话用来截取真实像素。
const cdp = await page.context().newCDPSession(page)

/** 截一块区域，返回 base64 PNG。 */
async function capture(clip) {
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    clip: { ...clip, scale: 1 },
    captureBeyondViewport: false
  })
  return data
}

/** 在页面里把 base64 PNG 解码并统计深色像素比例。 */
async function inkRatio(base64) {
  return page.evaluate(async (b64) => {
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i)
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height)
    let ink = 0
    let total = 0
    // 每隔 2 像素采样一次。
    for (let y = 0; y < bitmap.height; y += 2) {
      for (let x = 0; x < bitmap.width; x += 2) {
        const idx = (bitmap.width * y + x) * 4
        const r = data[idx]
        const g = data[idx + 1]
        const b = data[idx + 2]
        total += 1
        if (r < 170 && g < 170 && b < 170) ink += 1
      }
    }
    return total ? ink / total : 0
  }, base64)
}

await page.goto(BASE + '?text=' + encodeURIComponent('# 起始'))
await page.waitForSelector('.cm-line')
await page.evaluate(() => window.localStorage.clear())
await page.waitForTimeout(500)
await page.locator('.cm-content').click()
await page.keyboard.press('Control+a')
await page.evaluate((text) => {
  const dt = new DataTransfer()
  dt.setData('text/plain', text)
  document.querySelector('.cm-content').dispatchEvent(
    new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
  )
}, DOC)
await page.waitForTimeout(2500)

const box = await page.locator('.cm-scroller').boundingBox()
const clip = {
  x: Math.round(box.x),
  y: Math.round(box.y),
  width: Math.round(box.width),
  height: Math.round(box.height)
}

/** 滚动到比例位置，等两帧后截图统计墨迹。 */
async function scrollAndMeasure(ratio) {
  await page.evaluate((r) => {
    const scroller = document.querySelector('.cm-scroller')
    const max = scroller.scrollHeight - scroller.clientHeight
    scroller.scrollTop = Math.round(max * r)
  }, ratio)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  )
  return inkRatio(await capture(clip))
}

console.log('=== 1. 各滚动位置都必须画出内容 ===')
const ratios = [0.1, 0.3, 0.5, 0.7, 0.9]
const results = []
for (const ratio of ratios) {
  const ink = await scrollAndMeasure(ratio)
  results.push({ ratio, ink })
  console.log(`  ${Math.round(ratio * 100)}% 位置墨迹比例: ${(ink * 100).toFixed(2)}%`)
}
// 有文字的页面墨迹比例通常 3% 以上；低于 1% 基本就是空白。
const blank = results.filter((item) => item.ink < 0.01)
ok('滚动后没有出现空白画面', blank.length === 0,
  blank.length ? `空白位置: ${blank.map((b) => `${Math.round(b.ratio * 100)}%`).join(', ')}` : '')

console.log('=== 2. 连续滚动过程中也不能出现空白帧 ===')
await page.evaluate(() => {
  document.querySelector('.cm-scroller').scrollTop = 0
})
await page.waitForTimeout(400)
const frameInk = []
for (let i = 0; i < 8; i += 1) {
  frameInk.push(await scrollAndMeasure(0.08 + i * 0.1))
}
const blankFrames = frameInk.filter((v) => v < 0.01).length
ok('连续滚动没有空白帧', blankFrames === 0,
  `空白帧 ${blankFrames}/${frameInk.length}，各帧 ${frameInk.map((v) => (v * 100).toFixed(1)).join('/')}`)

console.log('=== 3. 点击前后画面不该有差异 ===')
await scrollAndMeasure(0.5)
const beforeInk = await inkRatio(await capture(clip))
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
await page.waitForTimeout(300)
const afterInk = await inkRatio(await capture(clip))
ok('无需点击就已经画出内容',
  beforeInk > 0.01 && Math.abs(afterInk - beforeInk) < 0.02,
  `点击前 ${(beforeInk * 100).toFixed(2)}% → 点击后 ${(afterInk * 100).toFixed(2)}%`)

console.log('=== 4. 滚动位置仍然正确（没有被绘制优化破坏） ===')
// 判据看「首个可见行有没有变」，而不是 scrollTop 绝对值。
// CodeMirror 测完行高后会做锚点补偿，scrollTop 可能微调上百 px，
// 但用户看到的内容不该跳；被绘制优化破坏的情形是被拉回顶部。
const anchor = () =>
  page.evaluate(() => {
    const scroller = document.querySelector('.cm-scroller')
    const top = scroller.getBoundingClientRect().top
    const first = [...document.querySelectorAll('.cm-line')].find(
      (el) => el.getBoundingClientRect().bottom > top + 1
    )
    return { scrollTop: scroller.scrollTop, text: first?.textContent?.slice(0, 20) || null }
  })
const target = await page.evaluate(() => {
  const scroller = document.querySelector('.cm-scroller')
  const max = scroller.scrollHeight - scroller.clientHeight
  scroller.scrollTop = Math.round(max * 0.62)
  return scroller.scrollTop
})
// 设完 scrollTop 要先等一帧，CodeMirror 才会渲染出该位置的行。
await page.evaluate(
  () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
)
const anchorBefore = await anchor()
await page.waitForTimeout(500)
const anchorAfter = await anchor()
ok('滚动位置稳定（首行不变）',
  anchorBefore.text === anchorAfter.text && anchorAfter.scrollTop > target * 0.95,
  `期望 ${target}，实际 ${anchorAfter.scrollTop}；首行 ${anchorBefore.text} → ${anchorAfter.text}`)
ok('没有被拉回顶部', anchorAfter.scrollTop > 1000, String(anchorAfter.scrollTop))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
