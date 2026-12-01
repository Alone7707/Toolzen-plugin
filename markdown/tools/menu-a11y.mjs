// 菜单可访问性与深色模式验收。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const OUT = 'tools/shots-menu'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const ok = (n, p, d = '') => console.log(`${p ? 'PASS' : 'FAIL'}  ${n}${d ? ' — ' + d : ''}`)

/** 打开示例文档并右键。 */
const DOC = ['# 标题', '', '正文内容。'].join('\n')

async function openMenu(query = '') {
  await page.goto(
    'http://127.0.0.1:8080/tools/harness/index.html?text=' +
      encodeURIComponent(DOC) + (query ? '&' + query.slice(1) : '')
  )
  await page.waitForSelector('.cm-line')
  await page.waitForTimeout(800)
  await page.locator('.cm-line').first().click({ button: 'right' })
  await page.waitForTimeout(350)
}

// 1. 角色与标签
await openMenu()
let stats = await page.evaluate(() => ({
  menus: document.querySelectorAll('[role="menu"]').length,
  items: document.querySelectorAll('[role="menuitem"]').length,
  labelled: document.querySelectorAll('[role="menuitem"][aria-label], [role="menuitem"]:not(:has(svg))').length,
  menuLabel: document.querySelector('[role="menu"]')?.getAttribute('aria-label')
}))
ok('菜单有 role=menu', stats.menus >= 1)
ok('菜单项有 role=menuitem', stats.items >= 12, `项数 ${stats.items}`)
ok('菜单有无障碍名称', Boolean(stats.menuLabel), stats.menuLabel)
await page.screenshot({ path: `${OUT}/10-final.png` })

// 2. 键盘导航
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(200)
let focused = await page.evaluate(() => document.activeElement?.getAttribute('title') || document.activeElement?.textContent?.trim())
ok('方向键可聚焦菜单项', Boolean(focused), String(focused))
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(150)
const focused2 = await page.evaluate(() => document.activeElement?.getAttribute('title') || document.activeElement?.textContent?.trim())
ok('方向键移动焦点', focused2 !== focused, `${focused} → ${focused2}`)

// 3. 深色模式
await openMenu('?dark=1')
const dark = await page.evaluate(() => {
  const el = document.querySelector('.ctx')
  const cs = getComputedStyle(el)
  const root = document.querySelector('.tzmd')
  return {
    isDark: root.classList.contains('is-dark'),
    bg: cs.backgroundColor,
    color: cs.color,
    text3: getComputedStyle(root).getPropertyValue('--text-3').trim()
  }
})
ok('深色模式菜单跟随主题', dark.isDark && dark.bg === 'rgb(35, 36, 39)', JSON.stringify(dark))
await page.screenshot({ path: `${OUT}/11-dark.png` })

// 4. 尺寸：紧凑
const size = await page.evaluate(() => {
  const r = document.querySelector('.ctx').getBoundingClientRect()
  return { w: Math.round(r.width), h: Math.round(r.height) }
})
ok('菜单紧凑（宽 <= 200）', size.w <= 200, `宽 ${size.w} 高 ${size.h}`)

console.log('errors:', errors.length ? errors.join('\n') : '无 pageerror')
await browser.close()
