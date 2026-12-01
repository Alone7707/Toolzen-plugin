// 边界情况验收：空文档、超长单行、CRLF、无末尾换行、未闭合代码块、
// 装饰边界、特殊字符转义、超长列表、快速切换视图、无 api 降级。
// 只做观测与断言，不修改 src/ 下的实现。
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'

const BASE = 'http://127.0.0.1:8080/tools/harness/index.html'
const CHROME =
  process.env.CHROME_PATH ||
  'C:/Users/77073/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe'

const results = []
const browser = await chromium.launch({ executablePath: CHROME })
const page = await browser.newPage({ viewport: { width: 1398, height: 950 } })

/** 每个用例独立的错误集合。 */
let errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  const text = m.text()
  if (/favicon|Failed to load resource|development build/.test(text)) return
  if (m.type() === 'error') errors.push(`console.error: ${text}`)
})

// 记录 alert 调用，用于验证脚本没有被执行。
await page.addInitScript(() => {
  window.__alerts = []
  window.alert = (message) => {
    window.__alerts.push(String(message))
  }
})

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const statusText = async () =>
  (await page.locator('.sb').innerText()).replace(/\s+/g, ' ').trim()
const lineTexts = () =>
  page.evaluate(() => [...document.querySelectorAll('.cm-line')].map((line) => line.textContent))
const segButtons = () => page.locator('.tb__seg-btn')

/** 打开页面并等待挂载；waitLine 为 true 时等 .cm-line。 */
async function boot(query = '', { waitLine = false, settle = 600 } = {}) {
  errors = []
  await page.goto(`${BASE}${query}`, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForSelector('.tzmd', { timeout: 20000 })
  if (waitLine) await page.waitForSelector('.cm-line', { timeout: 20000 })
  await sleep(settle)
}

/** 记录一条结果并打印。 */
function record(index, name, pass, observations, detail = '') {
  results.push({ index, name, pass, observations, detail })
  console.log(`\n[${index}/10] ${name}`)
  console.log(`  ${pass ? 'PASS' : 'FAIL'}`)
  for (const [key, value] of Object.entries(observations)) {
    console.log(`  - ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`)
  }
  if (detail) console.log(`  ! ${detail}`)
}

const errorSummary = () => (errors.length ? errors.join(' | ') : '无')

// ---------------------------------------------------------------------------
// 1. 空文档
// ---------------------------------------------------------------------------
console.log('=== 1. 空文档 ===')
await boot('')
{
  const welcomeCount = await page.locator('.wp__title').count()
  const welcomeTitle = welcomeCount ? await page.locator('.wp__title').innerText() : '(无欢迎页)'
  const status = await statusText()
  const hasZeroWords = /(^|\s)0 字/.test(status)
  const hasZeroLines = /(^|\s)0 行/.test(status)
  const pass = welcomeCount === 1 && hasZeroWords && hasZeroLines && errors.length === 0
  record(1, '空文档', pass, {
    欢迎页: welcomeCount === 1 ? `出现（标题 "${welcomeTitle}"）` : '未出现',
    状态栏: status,
    '0 字 0 行': `${hasZeroWords} / ${hasZeroLines}`,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 2. 超长单行（5000 字符）
// ---------------------------------------------------------------------------
console.log('\n=== 2. 超长单行 ===')
{
  errors = []
  const big = 'a'.repeat(5000)
  const started = Date.now()
  await page.goto(`${BASE}?text=${encodeURIComponent(big)}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000
  })
  await page.waitForSelector('.cm-line', { timeout: 30000 })
  const loadMs = Date.now() - started
  await sleep(400)
  const lineCount = await page.locator('.cm-line').count()
  const firstLength = await page.evaluate(
    () => document.querySelector('.cm-line')?.textContent.length ?? -1
  )
  const metrics = await page.evaluate(() => {
    const content = document.querySelector('.cm-content')
    return {
      scrollHeight: content?.scrollHeight ?? -1,
      contentWidth: content?.scrollWidth ?? -1
    }
  })
  const pass = loadMs < 8000 && lineCount === 1 && firstLength === 5000 && errors.length === 0
  record(2, '超长单行 5000 字符', pass, {
    'load → .cm-line 耗时': `${loadMs} ms`,
    '.cm-line 数量': lineCount,
    '首行字符数': firstLength,
    'content 宽/高': `${metrics.contentWidth} / ${metrics.scrollHeight}`,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 3. CRLF 输入
// ---------------------------------------------------------------------------
console.log('\n=== 3. CRLF 输入 ===')
await boot(`?text=${encodeURIComponent('第一行\r\n第二行\r\n第三行')}`)
{
  const status = await statusText()
  const lines = await page.locator('.cm-line').count()
  const lineContents = await lineTexts()
  const statsLines = /(^|\s)3 行/.test(status)
  const eolCrlf = /CRLF/.test(status)
  // 补充诊断：走 enterAction/paste 路径（内部调用 loadDocument）时换行符如何显示。
  await boot(`?text=${encodeURIComponent('第一行\r\n第二行\r\n第三行')}&enter=text`)
  const pasteStatus = await statusText()
  const pasteEolCrlf = /CRLF/.test(pasteStatus)
  const pass = lines === 3 && statsLines && eolCrlf && errors.length === 0
  record(3, 'CRLF 输入', pass, {
    编辑器行数: lines,
    行内容: lineContents,
    状态栏: status,
    '状态栏统计 3 行': statsLines,
    '状态栏换行符 CRLF': eolCrlf,
    '对照（enter=text 路径）状态栏': pasteStatus,
    '对照路径 CRLF': pasteEolCrlf,
    pageerror: errorSummary()
  }, eolCrlf ? '' : '状态栏换行符显示 LF；enter=text 路径（同样经 loadDocument）显示 CRLF，说明仅 initialText 初始化路径没有推断换行符')
}

// ---------------------------------------------------------------------------
// 4. 只有一行且无末尾换行
// ---------------------------------------------------------------------------
console.log('\n=== 4. 无末尾换行 ===')
await boot('?text=abc', { waitLine: true })
{
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+End')
  await page.keyboard.type('XYZ')
  await sleep(250)
  const editedLines = await lineTexts()
  await page.locator('.tb__btn[title^="保存"]').click()
  await page.waitForFunction(
    () => (window.__api?.__mock?.writes || 0) > 0,
    null,
    { timeout: 5000 }
  ).catch(() => {})
  await sleep(400)
  const writes = await page.evaluate(() => window.__api?.__mock?.writes ?? -1)
  const saved = await page.evaluate(() => {
    const entries = Object.entries(window.__api?.__files || {})
    const hit = entries.find(([path]) => /saved\.md$/i.test(path))
    return hit ? { path: hit[0], text: hit[1] } : null
  })
  const pass =
    editedLines.length === 1 &&
    editedLines[0] === 'abcXYZ' &&
    writes === 1 &&
    saved?.text === 'abcXYZ' &&
    errors.length === 0
  record(4, '单行无末尾换行（abc）', pass, {
    '编辑后行内容': editedLines,
    '写入次数': writes,
    '保存文件': saved ? `${saved.path} = ${JSON.stringify(saved.text)}` : '未写入',
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 5. 未闭合代码块
// ---------------------------------------------------------------------------
console.log('\n=== 5. 未闭合代码块 ===')
await boot(`?text=${encodeURIComponent('```js\nconst a = 1')}`, { waitLine: true })
{
  const info = await page.evaluate(() => {
    const lines = [...document.querySelectorAll('.cm-line')]
    return {
      texts: lines.map((line) => line.textContent),
      classes: lines.map((line) => line.className)
    }
  })
  // 再输入一个字符，确认后续编辑不崩溃。
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+End')
  await page.keyboard.type('2')
  await sleep(300)
  const afterType = await lineTexts()
  const startOk = /cm-codeblock-start/.test(info.classes[0] || '')
  const middleOk = /cm-codeblock-middle/.test(info.classes[1] || '')
  const pass =
    info.texts.length === 2 &&
    info.texts[0].includes('```js') &&
    info.texts[1].includes('const a = 1') &&
    startOk &&
    middleOk &&
    afterType[1]?.includes('const a = 12') &&
    errors.length === 0
  record(5, '未闭合代码块', pass, {
    行数: info.texts.length,
    行内容: info.texts,
    行class: info.classes,
    'start/middle 装饰': `${startOk} / ${middleOk}`,
    '继续输入后': afterType,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 6. 装饰边界
// ---------------------------------------------------------------------------
console.log('\n=== 6. 装饰边界 ===')
{
  const rich = '*斜体*和**加粗**和`代码`和~~删除~~和==高亮=='
  await boot(`?text=${encodeURIComponent(rich)}`, { waitLine: true })
  const deco = await page.evaluate(() => {
    const q = (selector) => document.querySelectorAll(selector).length
    const line = document.querySelector('.cm-line')
    const kinds = ['cm-em', 'cm-strong', 'cm-inline-code', 'cm-strike', 'cm-highlight']
    let multiClass = 0
    line?.querySelectorAll('span').forEach((span) => {
      if (kinds.filter((name) => span.classList.contains(name)).length > 1) multiClass += 1
    })
    return {
      em: q('.cm-em'),
      strong: q('.cm-strong'),
      code: q('.cm-inline-code'),
      strike: q('.cm-strike'),
      highlight: q('.cm-highlight'),
      hideSyntax: q('.cm-hide-syntax'),
      nested: {
        strongInEm: q('.cm-em .cm-strong'),
        emInStrong: q('.cm-strong .cm-em'),
        strongInStrong: q('.cm-strong .cm-strong'),
        emInEm: q('.cm-em .cm-em'),
        strikeInStrike: q('.cm-strike .cm-strike'),
        highlightInHighlight: q('.cm-highlight .cm-highlight'),
        codeInOther: q('.cm-em .cm-inline-code, .cm-strong .cm-inline-code, .cm-strike .cm-inline-code, .cm-highlight .cm-inline-code')
      },
      multiClass,
      lineText: line?.textContent ?? null,
      spanCount: line?.querySelectorAll('span').length ?? -1
    }
  })
  const nestedTotal = Object.values(deco.nested).reduce((sum, value) => sum + value, 0)
  const pass =
    deco.em === 1 &&
    deco.strong === 1 &&
    deco.code === 1 &&
    deco.strike === 1 &&
    deco.highlight === 1 &&
    deco.hideSyntax === 10 &&
    nestedTotal === 0 &&
    deco.multiClass === 0 &&
    deco.lineText === rich &&
    errors.length === 0
  record(6, '装饰边界', pass, {
    'cm-em / cm-strong / cm-inline-code': `${deco.em} / ${deco.strong} / ${deco.code}`,
    'cm-strike / cm-highlight': `${deco.strike} / ${deco.highlight}`,
    'cm-hide-syntax 数量（期望 10）': deco.hideSyntax,
    '嵌套装饰总数（期望 0）': nestedTotal,
    嵌套明细: deco.nested,
    '一个 span 带多个装饰类的数量': deco.multiClass,
    'span 总数': deco.spanCount,
    '行文本是否与原文一致': deco.lineText === rich,
    行文本: deco.lineText,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 7. 特殊字符转义
// ---------------------------------------------------------------------------
console.log('\n=== 7. 特殊字符 ===')
{
  const tricky = 'XSS: <script>alert(1)</script> &amp; "引号"'
  await boot(`?text=${encodeURIComponent(tricky)}`, { waitLine: true })
  await segButtons().nth(3).click()
  await page.waitForSelector('.markdown-body', { timeout: 5000 })
  await sleep(400)
  const preview = await page.evaluate(() => {
    const body = document.querySelector('.markdown-body')
    return {
      text: body?.textContent ?? '',
      html: body?.innerHTML ?? '',
      scripts: body?.querySelectorAll('script').length ?? -1,
      alerts: window.__alerts || [],
      xss: window.__xss ?? null
    }
  })
  const literalScript = preview.text.includes('<script>alert(1)</script>')
  const literalQuote = preview.text.includes('"引号"')
  const ampShown = preview.text.includes('&amp;')
  const ampDecoded = preview.text.includes('&') && !preview.text.includes('&amp;')
  const pass =
    preview.scripts === 0 &&
    preview.alerts.length === 0 &&
    preview.xss === null &&
    literalScript &&
    literalQuote &&
    errors.length === 0
  record(7, '特殊字符转义', pass, {
    '预览 textContent': preview.text,
    '预览 HTML 片段': preview.html.slice(0, 240),
    'script 元素数（期望 0）': preview.scripts,
    'alert 调用次数': preview.alerts.length,
    'window.__xss': preview.xss,
    '字面 <script>alert(1)</script>': literalScript,
    '字面 "引号"': literalQuote,
    '&amp; 原样显示': ampShown,
    '&amp; 被解码为 &': ampDecoded,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 8. 超长列表（200 行）
// ---------------------------------------------------------------------------
console.log('\n=== 8. 超长列表 ===')
{
  const list = Array.from({ length: 200 }, (_, index) => `- 项目${index + 1}`).join('\n')
  await boot(`?text=${encodeURIComponent(list)}`, { waitLine: true })
  const switchStart = Date.now()
  await segButtons().nth(3).click()
  await page.waitForFunction(
    () => document.querySelectorAll('.markdown-body li').length >= 200,
    null,
    { timeout: 10000 }
  ).catch(() => {})
  const switchMs = Date.now() - switchStart
  const liCount = await page.locator('.markdown-body li').count()
  const liFirst = await page.locator('.markdown-body li').first().innerText().catch(() => '')
  const liLast = await page.locator('.markdown-body li').last().innerText().catch(() => '')
  const scroll = await page.evaluate(async () => {
    const container = document.querySelector('.tzmd__preview')
    if (!container) return { ms: -1, top: -1, height: -1 }
    const started = performance.now()
    container.scrollTop = container.scrollHeight
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )
    return {
      ms: Math.round((performance.now() - started) * 10) / 10,
      top: Math.round(container.scrollTop),
      height: container.scrollHeight
    }
  })
  const pass =
    liCount === 200 &&
    switchMs < 2000 &&
    liFirst === '项目1' &&
    liLast === '项目200' &&
    scroll.ms >= 0 &&
    scroll.ms < 500 &&
    errors.length === 0
  record(8, '超长列表 200 行', pass, {
    '切到预览耗时': `${switchMs} ms`,
    '预览 li 数量': liCount,
    '首项 / 末项': `${liFirst} / ${liLast}`,
    '滚动到底 + 两帧耗时': `${scroll.ms} ms`,
    '预览 scrollTop / scrollHeight': `${scroll.top} / ${scroll.height}`,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 9. 快速切换视图
// ---------------------------------------------------------------------------
console.log('\n=== 9. 快速切换视图 ===')
{
  await boot(`?text=${encodeURIComponent('# 快速切换\n\n正文 **加粗** 与 `代码`')}`, {
    waitLine: true
  })
  for (let round = 0; round < 3; round += 1) {
    for (let index = 0; index < 4; index += 1) {
      await segButtons().nth(index).click({ timeout: 3000 }).catch((error) => {
        errors.push(`click #${index}: ${error.message.split('\n')[0]}`)
      })
      await sleep(60)
    }
  }
  await sleep(600)
  const activeCount = await page.locator('.tb__seg-btn.is-on').count()
  const activeTitle = await page.locator('.tb__seg-btn.is-on').getAttribute('title').catch(() => null)
  const previewVisible = await page.locator('.tzmd__preview').isVisible().catch(() => false)
  const previewText = await page.locator('.markdown-body').innerText().catch(() => '')
  const status = await statusText()
  const pass =
    errors.length === 0 &&
    activeCount === 1 &&
    activeTitle === '预览' &&
    previewVisible &&
    /预览/.test(status)
  record(9, '快速切换视图（4 种各 3 次）', pass, {
    '激活按钮数': activeCount,
    '激活按钮': activeTitle,
    '预览可见': previewVisible,
    '预览文本首行': previewText.split('\n').filter(Boolean)[0] || '(空)',
    状态栏: status,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 10. 无 api 降级
// ---------------------------------------------------------------------------
console.log('\n=== 10. 无 api 降级 ===')
{
  await boot('?api=none')
  /** 等待并读取最新的 toast 文本。 */
  async function readToast() {
    try {
      await page.waitForSelector('.tzmd__toast', { timeout: 2000 })
      return (await page.locator('.tzmd__toast').innerText()).trim()
    } catch {
      return '(无提示)'
    }
  }

  await page.locator('.wp__action--primary').click()
  const newToast = await readToast()
  await sleep(2600)

  // 新建后欢迎页会收起（这是预期行为），所以「打开」走工具栏按钮。
  await page.locator('.tb__btn[title^="打开"]').click()
  const openToast = await readToast()
  await sleep(2600)

  await page.locator('.tb__btn[title^="保存"]').click()
  const saveToast = await readToast()

  const newOk = /已新建空白文档/.test(newToast)
  const openOk = /不支持文件对话框/.test(openToast)
  const saveOk = /不支持保存对话框/.test(saveToast)
  const pass = newOk && openOk && saveOk && errors.length === 0
  record(10, '无 api 降级', pass, {
    '新建提示': newToast,
    '打开提示': openToast,
    '保存提示': saveToast,
    三项均为提示: `${newOk} / ${openOk} / ${saveOk}`,
    pageerror: errorSummary()
  })
}

// ---------------------------------------------------------------------------
// 汇总
// ---------------------------------------------------------------------------
await browser.close()

const passed = results.filter((item) => item.pass).length
const failed = results.length - passed
console.log('\n' + '='.repeat(86))
console.log('汇总')
console.log('='.repeat(86))
console.log('| # | 项目 | 结果 | 关键观察 |')
console.log('|---|------|------|----------|')
for (const item of results) {
  const key = Object.entries(item.observations)
    .slice(0, 3)
    .map(([name, value]) => `${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`)
    .join('；')
    .replace(/\s+/g, ' ')
    .replace(/\|/g, '/')
  console.log(`| ${item.index} | ${item.name} | ${item.pass ? 'PASS' : 'FAIL'} | ${key} |`)
}
console.log(`\n总计: PASS ${passed}/${results.length}，FAIL ${failed}/${results.length}`)
for (const item of results.filter((entry) => !entry.pass)) {
  console.log(`FAIL 项: ${item.index}. ${item.name}`)
}

process.exitCode = failed ? 1 : 0
