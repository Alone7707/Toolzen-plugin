// 新建空白文档后必须能直接在编辑区输入。
// 回归的是：WelcomePane（.wp，position:absolute; inset:0; z-index:5）在新建后仍然挂载，
// 盖住 .cm-content，点击被它接住、键盘输入也进不到编辑器。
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
/** 编辑器里所有行的文本。空文档时 .cm-line 里是 placeholder 小部件，要排除掉。 */
const editorText = () =>
  page.evaluate(() =>
    [...document.querySelectorAll('.cm-line')]
      .map((line) => {
        const clone = line.cloneNode(true)
        clone.querySelectorAll('.cm-placeholder, .cm-widgetBuffer').forEach((n) => n.remove())
        return clone.textContent
      })
      .join('\n')
  )
/** 欢迎页挂载数量。 */
const welcomeCount = () => page.locator('.wp').count()
/** 编辑区中心命中的元素：判断欢迎页是否真的拦截了点击。 */
const hitCenter = () =>
  page.evaluate(() => {
    const host = document.querySelector('.tzmd__editor')
    const wp = document.querySelector('.wp')
    if (!host) return { host: false }
    const r = host.getBoundingClientRect()
    const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return {
      host: true,
      tag: el?.tagName?.toLowerCase() || '',
      cls: typeof el?.className === 'string' ? el.className : '',
      inEditor: Boolean(el?.closest?.('.tzmd__editor')),
      inWelcome: Boolean(el?.closest?.('.wp')),
      wpPointer: wp ? getComputedStyle(wp).pointerEvents : null
    }
  })

/**
 * 点进 .cm-content 并输入。
 * 被欢迎页遮挡时 Playwright 的点击会超时，这里转成可读的失败信息而不是中断脚本。
 */
async function clickContentAndType(text) {
  let err = ''
  try {
    await page.locator('.cm-content').click({ timeout: 3000 })
  } catch (e) {
    err = String(e.message || e).split('\n')[0]
  }
  if (err) return err
  await page.waitForTimeout(200)
  await page.keyboard.type(text)
  await page.waitForTimeout(300)
  return ''
}

console.log('=== 1. 空白文档首次进入应显示欢迎页 ===')
await page.goto(BASE + '?text=')
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)
ok('存在欢迎页 .wp', (await welcomeCount()) === 1, `count=${await welcomeCount()}`)
ok('初始文档为空', (await editorText()).trim() === '')

console.log('=== 2. 工具栏「新建」后必须能直接输入 ===')
await page.locator('.tb__btn[title^="新建"]').click()
await page.waitForTimeout(500)
if (await page.locator('.cf__btn--primary').count()) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(500)
}
ok('新建后文档为空', (await editorText()).trim() === '')

const hit1 = await hitCenter()
const wp1 = await welcomeCount()
ok(
  '编辑区中心命中编辑器而非欢迎页',
  hit1.inEditor && !hit1.inWelcome,
  `hit=${hit1.cls || hit1.tag}`
)
ok(
  '欢迎页不存在或不再拦截点击',
  wp1 === 0 || !hit1.inWelcome,
  `count=${wp1} pointer-events=${hit1.wpPointer || '-'}`
)

const err1 = await clickContentAndType('新建后直接输入')
ok('点击 .cm-content 未被拦截', !err1, err1)
const focus1 = await page.evaluate(() => ({
  isContent: document.activeElement?.classList?.contains('cm-content') || false,
  cls: document.activeElement?.className || ''
}))
ok('焦点落在 cm-content', focus1.isContent, focus1.cls)
const text1 = await editorText()
ok('输入进入新文档', /新建后直接输入/.test(text1), JSON.stringify(text1.slice(0, 40)))

console.log('=== 3. Ctrl+N 新建后同样能直接输入 ===')
await page.goto(BASE + '?text=' + encodeURIComponent('# 已有文档\n\n这里是一些内容。'))
await page.waitForSelector('.tzmd')
await page.waitForTimeout(800)
ok('初始文档非空', /已有文档/.test(await editorText()))
// 先真的敲几个字，确保 dirty 状态和真实使用一致。
const preErr = await clickContentAndType('继续输入。')
ok('已有文档可直接输入', !preErr && /继续输入/.test(await editorText()), preErr)

await page.keyboard.press('Control+N')
await page.waitForTimeout(500)
const confirmVisible = await page.locator('.cf__btn--primary').count()
ok('弹出「放弃未保存的修改」确认', confirmVisible === 1, `count=${confirmVisible}`)
if (confirmVisible) {
  await page.locator('.cf__btn--primary').click()
  await page.waitForTimeout(600)
}
ok('Ctrl+N 后文档为空', (await editorText()).trim() === '')

const hit2 = await hitCenter()
const wp2 = await welcomeCount()
ok(
  'Ctrl+N 后编辑区中心命中编辑器',
  hit2.inEditor && !hit2.inWelcome,
  `hit=${hit2.cls || hit2.tag}`
)
ok(
  'Ctrl+N 后欢迎页不存在或不再拦截',
  wp2 === 0 || !hit2.inWelcome,
  `count=${wp2} pointer-events=${hit2.wpPointer || '-'}`
)

const err2 = await clickContentAndType('ctrlN新建后输入')
ok('点击 .cm-content 未被拦截', !err2, err2)
const text2 = await editorText()
ok('输入进入新文档', /ctrlN新建后输入/.test(text2), JSON.stringify(text2.slice(0, 40)))

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
