// 右键菜单位置验收：每次打开都要跟随鼠标，而不是停在左上角。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))

const ok = (name, pass, detail = '') =>
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)

const DOC = [
  '# 标题',
  '',
  '第一段文字。',
  '',
  '第二段文字。',
  '',
  '第三段文字。'
].join('\n')

await page.goto(
  'http://127.0.0.1:8080/tools/harness/index.html?text=' + encodeURIComponent(DOC)
)
await page.waitForSelector('.cm-line')
await page.waitForTimeout(900)

/** 在指定坐标右键并返回菜单矩形。 */
async function openAt(x, y) {
  await page.mouse.click(x, y, { button: 'right' })
  await page.waitForTimeout(350)
  return page.evaluate(() => {
    const el = document.querySelector('.ctx')
    if (!el) return null
    const rect = el.getBoundingClientRect()
    return { left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width) }
  })
}

/** 关闭菜单。 */
async function close() {
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
}

// 选点都在菜单完全放得下的范围内，避免把「自动避让」误判成「没跟随鼠标」。
const COORDS = [
  [640, 300],
  [300, 400],
  [900, 200],
  [500, 450]
]

for (let index = 0; index < COORDS.length; index += 1) {
  const [x, y] = COORDS[index]
  const rect = await openAt(x, y)
  const near = rect && Math.abs(rect.left - x) <= 4 && Math.abs(rect.top - y) <= 4
  ok(
    `第 ${index + 1} 次打开跟随鼠标 (${x},${y})`,
    Boolean(near),
    rect ? `菜单在 (${rect.left},${rect.top})` : '菜单未出现'
  )
  await close()
}

// 靠近右下角时应自动上移，不能超出视口。
const edge = await openAt(1270, 890)
const inside =
  edge && edge.left + edge.width <= 1280 && edge.top < 890
ok('靠近右下角时自动避让', Boolean(inside), edge ? JSON.stringify(edge) : '无菜单')
await close()

// 靠近左上角时不应被裁掉。
const topLeft = await openAt(5, 5)
ok('靠近左上角时留出边距', Boolean(topLeft && topLeft.left >= 8 && topLeft.top >= 8), JSON.stringify(topLeft))
await close()

console.log('errors:', errors.length ? errors.join('\n') : '无 pageerror')
await browser.close()
