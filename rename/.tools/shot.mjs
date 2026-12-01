// 用 Playwright 渲染插件并截图，逐屏自检界面与交互。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { mkdir } from 'node:fs/promises'

const BASE = process.argv[2] || 'http://127.0.0.1:4601/.tools/harness/index.html'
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
  else if (message.type() === 'warning') errors.push(`warn: ${text}`)
})

/** 截图。 */
async function shot(name) {
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log(`shot ${name}`)
}

/** 点模式。 */
async function tab(label) {
  await page.locator('.tzr-mode-chip', { hasText: label }).first().click()
  await page.waitForTimeout(200)
}

/** 头部记着这次的识别来源（界面里不再单独占一行，靠 data 属性与 title 提示）。 */
async function sourceOf() {
  const head = page.locator('.tzr-head')
  return `${await head.getAttribute('data-source')} ${await head.getAttribute('data-count')} 个`
}

/** 打开页面并等待插件挂载完成。 */
async function boot(query = '') {
  await page.goto(`${BASE}${query}`)
  await page.waitForSelector('.tzr-head', { timeout: 20000 })
  await page.waitForTimeout(300)
}

/** 当前 toast 文案（没有则空串）。 */
async function toastText() {
  return (await page.locator('.tzr-toast').innerText().catch(() => '')) || ''
}

// ---- 1. 无宿主 api：空状态（降级为复制脚本）----
await boot()
await shot('01-empty-no-api')
// 头部只留「重新识别」：诊断/能力面板已按需求从插件界面移除。
const headButtons = await page.locator('.tzr-head-tools .tzr-text-btn').allInnerTexts()
console.log(`头部工具按钮断言: ${headButtons.length} 个（${headButtons.map((t) => t.replace(/\n/g, '') || '仅图标').join('/')}）`)

// ---- 3. 模拟宿主：导入文件夹 ----
await boot('?api=mock')
await page.locator('.tzr-bar-btn').first().click()
await page.waitForTimeout(700)
await shot('03-list-find')

// ---- 4. 查找替换出效果 ----
await page.locator('.tzr-find-wrap input').fill('2024')
await page.locator('.tzr-find-row input').nth(1).fill('2025')
await page.waitForTimeout(200)
await shot('04-find-replaced')
await page.getByRole('button', { name: /添加替换规则/ }).click()
await page.waitForTimeout(150)
await shot('05-find-multi-rule')

// ---- 5. 插入内容 ----
await tab('插入内容')
await page.locator('.tzr-insert-body textarea').fill('项目归档')
await page.waitForTimeout(200)
await shot('06-insert-text')
await page.getByRole('button', { name: '文件信息', exact: true }).click()
await page.waitForTimeout(150)
await shot('07-insert-info')

// ---- 6. 自动编号 ----
await tab('自动编号')
await page.locator('.tzr-number-row .tzr-field input').first().fill('IMG_')
await page.waitForTimeout(250)
await shot('08-number')
// 规则面板高度回归：编号卡片曾按 5 行竖排，把面板撑到 344px，列表只剩 2 行可见。
const numberPanel = await page.evaluate(() => {
  const card = document.querySelector('.tzr-seq-card')
  const row = document.querySelector('.tzr-number-row')
  const fields = [...card.querySelectorAll('.tzr-field')].map((field) => {
    const input = field.querySelector('.tzr-field-input')
    const suffix = field.querySelector('.tzr-field-suffix')
    return {
      label: field.querySelector('.tzr-field-label')?.textContent,
      clipped: input.scrollWidth - input.clientWidth,
      // 绝对定位的后缀压在输入框上（数字被「不足补 0」盖住）曾经真实发生过。
      overlap: suffix ? input.getBoundingClientRect().right > suffix.getBoundingClientRect().left + 1 : false
    }
  })
  const kids = [...row.children].map((item) => item.getBoundingClientRect())
  return {
    cardH: Math.round(card.getBoundingClientRect().height),
    panelH: Math.round(document.querySelector('.tzr-mode').getBoundingClientRect().height),
    // 三块高度不同（大输入框 54px、卡片 126px），用垂直区间是否重叠判断是不是同一行。
    sameRow: Math.max(...kids.map((box) => box.top)) < Math.min(...kids.map((box) => box.bottom)),
    fields
  }
})
const badFields = numberPanel.fields.filter((field) => field.clipped > 1 || field.overlap)
console.log(
  `自动编号面板断言: 规则面板 ${numberPanel.panelH}px（编号卡片 ${numberPanel.cardH}px，三块同一行 ${numberPanel.sameRow ? '是' : '否'}）；` +
    `${numberPanel.fields.length} 个字段裁剪/压字问题 ${badFields.length} 个` +
    (badFields.length ? `：${badFields.map((f) => `${f.label}(裁${f.clipped}/压${f.overlap})`).join(' ')}` : '')
)
if (numberPanel.panelH > 220) console.log(`!! 自动编号面板过高（${numberPanel.panelH}px > 220px，断言不通过）`)
if (badFields.length) console.log('!! 编号卡片存在字段裁剪或后缀压字（断言不通过）')

// ---- 7. 手动编辑 ----
await tab('手动编辑')
await page.waitForTimeout(200)
await shot('09-manual')

// ---- 8. 冲突与执行确认 ----
const inputs = page.locator('.tzr-manual-input')
await inputs.nth(0).fill('same-name.jpg')
await inputs.nth(1).fill('same-name.jpg')
await inputs.nth(2).fill('改名成功.txt')
await page.waitForTimeout(250)
await shot('10-manual-conflict')
await page.getByRole('button', { name: /执行重命名/ }).click()
await page.waitForTimeout(500)
await shot('11-confirm-sheet')
await page.getByRole('button', { name: '跳过问题项执行' }).click()
await page.waitForTimeout(700)
await shot('12-after-execute')
await page.getByRole('button', { name: /撤销上次重命名/ }).click()
await page.waitForTimeout(700)
await shot('13-after-undo')
const undoToast = await toastText()
console.log(`撤销断言: toast「${undoToast}」`)

// ---- 9. 排序菜单、过滤、深色 ----
await page.locator('.tzr-sort-chip').click()
await page.waitForTimeout(200)
await shot('14-sort-menu')
await page.keyboard.press('Escape')
await page.waitForTimeout(200)
await page.locator('.tzr-bar-btn').nth(2).click()
await page.locator('.tzr-filter-bar input').first().fill('截图')
await page.waitForTimeout(250)
await shot('15-filter-bar')
console.log(
  `filter 断言: 可见行 ${await page.locator('.tzr-row').count()}，` +
    `表头勾选 ${await page.locator('.tzr-list-head input[type=checkbox]').first().isChecked()}，` +
    `按钮「${await page.locator('footer.tzr-bar .tzr-text-btn').first().innerText()}」`
)
await page.evaluate(() => document.querySelector('.tzr').classList.add('tzr-dark'))
await page.waitForTimeout(200)
await shot('16-dark')

// ---- 10. 剪贴板里复制的文件（官方快捷识别链路）----
await boot('?api=mock&clip=1')
await page.waitForTimeout(900)
await shot('17-clipboard-files')
console.log(`剪贴板文件断言: 来源「${await sourceOf()}」，列表 ${await page.locator('.tzr-row').count()} 行`)

// ---- 11. 只有路径文本时（复制为路径 / regex 指令命中）----
const paths = 'C:\\示例\\下载\\IMG_20240118_093012.jpg\nC:\\示例\\下载\\会议纪要-2024-03-05.docx'
await boot(`?api=mock&text=${encodeURIComponent(paths)}`)
await page.waitForTimeout(700)
await shot('18-clipboard-text')
console.log(`路径文本断言: 来源「${await sourceOf()}」，列表 ${await page.locator('.tzr-row').count()} 行`)

// ---- 12. 把文件直接粘贴进插件窗口（走 api.getPathForFile）----
await boot('?api=mock')
await page.evaluate(() => {
  const transfer = new DataTransfer()
  transfer.items.add(new File(['x'], '会议纪要-2024-03-05.docx', { type: 'application/msword' }))
  document.querySelector('.tzr').dispatchEvent(new ClipboardEvent('paste', { clipboardData: transfer, bubbles: true, cancelable: true }))
})
await page.waitForTimeout(700)
await shot('19-paste-files')
console.log(`粘贴文件断言: 来源「${await sourceOf()}」，列表 ${await page.locator('.tzr-row').count()} 行`)

// ---- 13. 旧版客户端（没有文件能力）：静默降级为空状态 ----
await boot('?api=legacy')
await page.waitForTimeout(500)
await shot('20-legacy-empty')
console.log(
  `旧客户端断言: 列表 ${await page.locator('.tzr-row').count()} 行；` +
    `主按钮「${(await page.locator('.tzr-primary-btn').innerText()).trim()}」`
)

// ---- 14. 新宿主（按官方文档实现）：剪贴板文件识别 ----
await boot('?api=mock&clip=1')
await page.waitForTimeout(700)
await shot('21-mock-clipboard')
console.log(`新宿主断言: 来源「${await sourceOf()}」，列表 ${await page.locator('.tzr-row').count()} 行`)

// ---- 15. 新宿主但剪贴板里没有文件：接口可用 ≠ 剪贴板有文件 ----
await boot('?api=mock')
await page.waitForTimeout(700)
await shot('22-mock-empty-clipboard')
console.log(`空剪贴板断言: 列表 ${await page.locator('.tzr-row').count()} 行，显示空状态引导`)

// ---- 16. 真实客户端窗口尺寸（截图为 2×，即约 751×517 CSS px）----
/** 头部布局快照：高度、各模式胶囊/工具按钮是否在同一行、横向溢出。 */
const headSnapshot = () =>
  page.evaluate(() => {
    const head = document.querySelector('.tzr-head')
    const chips = [...document.querySelectorAll('.tzr-mode-chip')]
    const tools = [...document.querySelectorAll('.tzr-head-tools .tzr-text-btn')]
    const items = [...chips, ...tools]
    const tops = items.map((item) => Math.round(item.getBoundingClientRect().top))
    const bottoms = items.map((item) => Math.round(item.getBoundingClientRect().bottom))
    return {
      h: Math.round(head.getBoundingClientRect().height),
      chipTops: [...new Set(chips.map((item) => Math.round(item.getBoundingClientRect().top)))],
      // 胶囊 32px、工具按钮略矮，用「垂直区间是否重叠」判断是不是同一行。
      oneRow: Math.max(...tops) < Math.min(...bottoms),
      chipBoxes: chips.map((item) => `${item.innerText.replace(/\n/g, '|')}(${Math.round(item.getBoundingClientRect().width)}×${Math.round(item.getBoundingClientRect().height)})`),
      toolLabels: tools.map((item) => item.innerText.replace(/\n/g, '') || '（仅图标）'),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      rootOverflowY: document.querySelector('.tzr').scrollHeight - document.querySelector('.tzr').clientHeight
    }
  })

const wide = await headSnapshot()
console.log(
  `宽窗头部: 高 ${wide.h}px；单行 ${wide.oneRow ? '是' : '否'}；模式胶囊 ${wide.chipBoxes.join(' ')}；` +
    `工具按钮 ${wide.toolLabels.join('/')}；横向溢出 ${wide.overflowX}px`
)

await page.setViewportSize({ width: 751, height: 517 })
await boot('?api=mock&clip=1')
await page.waitForTimeout(800)
await shot('25-narrow-list')
const narrow = await headSnapshot()
console.log(
  `窄窗头部: 高 ${narrow.h}px；单行 ${narrow.oneRow ? '是' : '否'}；模式胶囊 ${narrow.chipBoxes.join(' ')}；` +
    `工具按钮 ${narrow.toolLabels.join('/')}；横向溢出 ${narrow.overflowX}px；纵向溢出 ${narrow.rootOverflowY}px`
)
const narrowColumns = await page.evaluate(() => {
  const head = document.querySelector('.tzr-list-head')
  const name = document.querySelector('.tzr-cell-origin')
  return {
    template: getComputedStyle(head).gridTemplateColumns,
    nameW: Math.round(name.getBoundingClientRect().width),
    timeVisible: getComputedStyle(document.querySelector('.tzr-cell-time')).visibility
  }
})
console.log(`窄窗列表列: 原名称列 ${narrowColumns.nameW}px；修改时间 ${narrowColumns.timeVisible}；轨道 ${narrowColumns.template}`)
await page.locator('.tzr-mode-chip', { hasText: '手动编辑' }).first().click()
await page.waitForTimeout(300)
await shot('26-narrow-manual')
// 窄窗下打开确认弹层（把两行改成同名制造冲突，弹层才会出现）：
// 验证卡片不超窗、底部按钮可见、正文可滚动。
await page.locator('.tzr-manual-input').nth(0).fill('窄窗弹层测试.jpg')
await page.locator('.tzr-manual-input').nth(1).fill('窄窗弹层测试.jpg')
await page.waitForTimeout(250)
await page.getByRole('button', { name: /执行重命名/ }).click()
await page.waitForTimeout(500)
await shot('27-narrow-sheet')
const narrowSheet = await page.locator('.tzr-sheet').evaluate((sheet) => {
  const body = sheet.querySelector('.tzr-sheet-body')
  const foot = sheet.querySelector('.tzr-sheet-foot')
  const box = sheet.getBoundingClientRect()
  return {
    fitsViewport: box.height <= window.innerHeight && box.top >= 0,
    footVisible: foot.getBoundingClientRect().bottom <= box.bottom + 1,
    scrollable: body.scrollHeight > body.clientHeight
  }
})
console.log(
  `窄窗弹层: 卡片不超出窗口 ${narrowSheet.fitsViewport ? '是' : '否'}；底部按钮可见 ${narrowSheet.footVisible ? '是' : '否'}；正文需滚动 ${narrowSheet.scrollable ? '是' : '否'}`
)
await page.getByRole('button', { name: '取消' }).click().catch(() => {})
await page.waitForTimeout(200)

// ---- 17. 剪贴板文件 → 改名 → 撤销（授权集合回归：撤销的源路径是新名字）----
await page.setViewportSize({ width: 1398, height: 950 })
await boot('?api=mock&clip=1')
await page.waitForTimeout(900)
await tab('手动编辑')
await page.locator('.tzr-manual-input').first().fill('撤销回归-001.jpg')
await page.waitForTimeout(250)
await shot('28-undo-setup')
await page.getByRole('button', { name: /执行重命名/ }).click()
await page.waitForTimeout(700)
const renameToast = await toastText()
console.log(`剪贴板改名断言: toast「${renameToast}」`)
await page.getByRole('button', { name: /撤销上次重命名/ }).click()
await page.waitForTimeout(700)
await shot('29-undo-restored')
const restoreToast = await toastText()
const firstRow = await page.locator('.tzr-row').first().innerText().catch(() => '')
console.log(`剪贴板撤销断言: toast「${restoreToast}」；列表首行「${firstRow.replace(/\n/g, ' / ')}」`)
if (/未授权|not-granted/.test(restoreToast)) console.log('!! 撤销仍然被授权集合拒绝（断言不通过）')

console.log('\n--- console 输出 ---')
for (const line of errors) console.log(line)
console.log(errors.length ? `共 ${errors.length} 条异常` : '无异常')

await browser.close()
