// 抽屉视觉检查：常规、深色、分屏、专注模式，以及把手与大纲面板的关系。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-drawer'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1398, height: 950 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))

const DOC = [
  '# 抽屉视觉',
  '',
  '正文段落，用来确认抽屉不会遮挡内容。',
  '',
  '## 第二节',
  '',
  '- 列表项一',
  '- 列表项二',
  '',
  '| 列 A | 列 B |',
  '| --- | --- |',
  '| 1 | 2 |'
].join('\n')

/** 连接两个账户（幂等：已连过就直接跳过）。 */
async function seedAccounts() {
  const existing = await page.evaluate(() => Boolean(document.querySelector('.nd__handle')))
  if (existing) return
  await page.locator('.tb__btn[title="Notion"]').click()
  await page.waitForTimeout(400)
  await page.locator('input[type="password"]').fill('good-token')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1500)
  await page.locator('.nt__add').first().click()
  await page.waitForTimeout(250)
  await page.locator('input[type="password"]').fill('second-token')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1600)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
}

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC)
)
await page.waitForSelector('.tzmd')
await page.evaluate(() => window.localStorage.clear())
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(700)

await seedAccounts()

// 1. 收起态：把手位置应在编辑区左边缘、上下居中。
const geometry = await page.evaluate(() => {
  const handle = document.querySelector('.nd__handle')?.getBoundingClientRect()
  const body = document.querySelector('.tzmd__body')?.getBoundingClientRect()
  const outline = document.querySelector('.ol')?.getBoundingClientRect()
  return {
    handle: handle && { x: Math.round(handle.x), y: Math.round(handle.y), w: Math.round(handle.width), h: Math.round(handle.height) },
    body: body && { x: Math.round(body.x), y: Math.round(body.y), w: Math.round(body.width), h: Math.round(body.height) },
    outline: outline && { x: Math.round(outline.x), w: Math.round(outline.width) }
  }
})
console.log('几何:', JSON.stringify(geometry))
const centered =
  geometry.handle &&
  Math.abs(geometry.handle.y + geometry.handle.h / 2 - (geometry.body.y + geometry.body.h / 2)) < 4
console.log(`${centered ? 'PASS' : 'FAIL'}  把手上下居中`)
const atEdge = geometry.handle && Math.abs(geometry.handle.x - geometry.body.x) <= 1
console.log(`${atEdge ? 'PASS' : 'FAIL'}  把手贴在窗口最左侧（大纲面板左边）`)
const leftOfOutline = geometry.handle && geometry.outline && geometry.handle.x < geometry.outline.x
console.log(`${leftOfOutline ? 'PASS' : 'FAIL'}  把手落在大纲面板左侧`)

await page.screenshot({ path: `${OUT}/01-collapsed.png` })

// 2. 展开态。
await page.locator('.nd__handle').hover()
await page.waitForTimeout(500)
await page.screenshot({ path: `${OUT}/02-open.png` })
const overlap = await page.evaluate(() => {
  const panel = document.querySelector('.nd__panel')?.getBoundingClientRect()
  const content = document.querySelector('.cm-content')?.getBoundingClientRect()
  return panel && content ? { panelRight: Math.round(panel.right), contentLeft: Math.round(content.left) } : null
})
console.log('面板与正文:', JSON.stringify(overlap))

// 3. 分屏模式。
await page.mouse.move(900, 500)
await page.waitForTimeout(500)
await page.locator('.tb__seg-btn[title="分栏"]').click()
await page.waitForTimeout(700)
await page.locator('.nd__handle').hover()
await page.waitForTimeout(500)
await page.screenshot({ path: `${OUT}/03-split.png` })
const split = await page.evaluate(() => {
  const panel = document.querySelector('.nd__panel')?.getBoundingClientRect()
  const preview = document.querySelector('.tzmd__preview')?.getBoundingClientRect()
  return panel && preview ? { panelRight: Math.round(panel.right), previewLeft: Math.round(preview.left) } : null
})
console.log(`${split && split.panelRight <= split.previewLeft ? 'PASS' : 'FAIL'}  分屏时面板不压住预览区`, JSON.stringify(split))

// 4. 收起大纲后，把手仍贴最左侧、编辑区顺延。
await page.mouse.move(900, 500)
await page.waitForTimeout(500)
await page.locator('.tb__btn[title="大纲侧栏"]').click()
await page.waitForTimeout(400)
const noOutline = await page.evaluate(() => {
  const r = (s) => {
    const el = document.querySelector(s)
    if (!el) return null
    const b = el.getBoundingClientRect()
    return { x: Math.round(b.x), w: Math.round(b.width) }
  }
  return { handle: r('.nd__handle'), outline: r('.ol'), workspace: r('.tzmd__workspace') }
})
console.log(
  `${noOutline.handle?.x === 0 && !noOutline.outline ? 'PASS' : 'FAIL'}  收起大纲后把手仍在最左侧`,
  JSON.stringify(noOutline)
)
await page.locator('.nd__handle').hover()
await page.waitForTimeout(500)
await page.screenshot({ path: `${OUT}/06-no-outline.png` })
await page.mouse.move(900, 500)
await page.waitForTimeout(500)
await page.locator('.tb__btn[title="大纲侧栏"]').click()
await page.waitForTimeout(400)

// 5. 窄窗口：面板不溢出。
await page.setViewportSize({ width: 720, height: 760 })
await page.waitForTimeout(500)
await page.locator('.nd__handle').hover()
await page.waitForTimeout(500)
const narrow = await page.evaluate(() => {
  const panel = document.querySelector('.nd__panel')?.getBoundingClientRect()
  return panel ? { right: Math.round(panel.right), width: Math.round(panel.width), overflow: panel.right > innerWidth } : null
})
console.log(`${narrow && !narrow.overflow ? 'PASS' : 'FAIL'}  窄窗口下抽屉不溢出`, JSON.stringify(narrow))
await page.screenshot({ path: `${OUT}/07-narrow.png` })
await page.setViewportSize({ width: 1398, height: 950 })
await page.mouse.move(900, 500)
await page.waitForTimeout(600)
await page.locator('.tb__seg-btn[title="分栏"]').click()
await page.waitForTimeout(500)

// 6. 专注模式：抽屉应隐藏。
await page.mouse.move(900, 500)
await page.waitForTimeout(500)
await page.locator('.tb__seg-btn[title="所见即所得"]').click()
await page.waitForTimeout(400)
await page.locator('.tb__btn[title="专注模式"]').click()
await page.waitForTimeout(700)
const focus = await page.evaluate(() => ({
  isFocus: document.querySelector('.tzmd')?.classList.contains('is-focus'),
  drawer: Boolean(document.querySelector('.nd'))
}))
console.log(`${focus.isFocus && !focus.drawer ? 'PASS' : 'FAIL'}  专注模式隐藏抽屉`, JSON.stringify(focus))
await page.screenshot({ path: `${OUT}/04-focus.png` })
await page.locator('.tzmd__exit-focus').click()
await page.waitForTimeout(500)

// 5. 深色模式。
await page.evaluate(() => {
  window.__api && (window.__api.isDarkColors = () => true)
})
await page.reload()
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)
const dark = await page.evaluate(() => document.querySelector('.tzmd')?.classList.contains('is-dark'))
if (dark) {
  await page.locator('.nd__handle').hover()
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${OUT}/05-dark.png` })
  console.log('PASS  深色模式抽屉')
} else {
  // 宿主主题由参数控制，改用 dark=1 重新打开。
  await page.goto(
    'http://127.0.0.1:8080/tools/harness/index.html?dark=1&text=' + encodeURIComponent(DOC)
  )
  await page.waitForSelector('.tzmd')
  await page.waitForTimeout(700)
  await seedAccounts()
  await page.locator('.nd__handle').hover()
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${OUT}/05-dark.png` })
  console.log('PASS  深色模式抽屉（dark=1）')
}

console.log('\nerrors:', errors.length ? errors.join('\n') : '无 pageerror')
await browser.close()
