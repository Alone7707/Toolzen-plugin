// 回归：启动器搜索词不能被当成正文写进文档。
//
// 曾经的问题：用户在启动器里敲 mar，字符串指令命中 cmds 里的 markdown，
// 宿主以 type='text' 进入插件并带上 payload='mar'。applyEnterAction 把所有
// text 载荷都当正文载入，于是新建的空白文档里就多了三个字「mar」。
//
// 关键词本身（markdown）与它的任意前缀（m / ma / mar / markdow）都算口令；
// 真正的正文（一段 Markdown、一个路径）不受影响，必须照常载入。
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

/** 打开页面并取正文与状态栏。 */
async function boot(query) {
  await page.goto(BASE + query)
  await page.waitForSelector('.tzmd')
  await page.waitForTimeout(700)
  return page.evaluate(() => {
    // 占位提示也渲染在 .cm-line 里，必须排除，否则空文档会被读成占位文案。
    const lines = [...document.querySelectorAll('.cm-line')]
      .filter((line) => !line.querySelector('.cm-placeholder'))
      .map((line) => line.textContent)
    const status = document.querySelector('.sb')?.innerText.replace(/\s+/g, ' ').trim() || ''
    const title = document.querySelector('.tb__title')?.innerText.trim() || ''
    const welcome = Boolean(document.querySelector('.wp__title'))
    // 状态栏字数是最可靠的“文档是否为空”判据。
    const words = Number((/^\s*(\d+)\s*字/.exec(status) || [])[1] ?? -1)
    return { text: lines.join('\n'), status, title, welcome, words }
  })
}

/** 走 initialText 路径（不带 enterAction）。 */
const viaInitial = (word) => boot('?text=' + encodeURIComponent(word) + '&enter=open')
/** 走 enterAction 路径（宿主字符串指令命中）。 */
const viaEnter = (word) => boot('?text=' + encodeURIComponent(word) + '&enter=text')

console.log('=== 1. 关键词前缀不能变成正文（enterAction 路径） ===')
for (const word of ['m', 'ma', 'mar', 'mark', 'markdown']) {
  const state = await viaEnter(word)
  ok(`"${word}" 不写入文档`, state.words === 0 && state.text.trim() === '', JSON.stringify(`${state.words} 字 / ${state.text.slice(0, 30)}`))
  ok(`"${word}" 保留欢迎页`, state.welcome, state.welcome ? '' : '欢迎页被吞掉')
}

console.log('=== 2. 关键词前缀不能变成正文（initialText 路径） ===')
for (const word of ['mar', 'markdown']) {
  const state = await viaInitial(word)
  ok(`"${word}" 不写入文档`, state.words === 0 && state.text.trim() === '', JSON.stringify(`${state.words} 字 / ${state.text.slice(0, 30)}`))
}

console.log('=== 3. 中文关键词同样不算正文 ===')
{
  const state = await viaEnter('编辑器')
  ok('"编辑器" 不写入文档', state.words === 0 && state.text.trim() === '', JSON.stringify(`${state.words} 字 / ${state.text.slice(0, 30)}`))
}

console.log('=== 4. 真正的正文照常载入 ===')
{
  const doc = '# 标题\n\n这是一段正文，**加粗**。'
  const state = await viaEnter(doc)
  ok('Markdown 正文正常载入', state.text.includes('# 标题') && state.text.includes('加粗'), JSON.stringify(state.text.slice(0, 40)))
  ok('正文不触发欢迎页', !state.welcome, state.welcome ? '欢迎页仍在' : '')
}
{
  const state = await viaInitial('# 另一份文档\n\n正文两行。')
  ok('initialText 正文正常载入', state.text.includes('另一份文档'), JSON.stringify(state.text.slice(0, 40)))
}

console.log('=== 5. 与关键词无关的短文本不当成口令 ===')
{
  // "note" 不是任何关键词，即使很短也该保留。
  const state = await viaEnter('note')
  ok('"note" 正常写入文档', state.text.trim() === 'note', JSON.stringify(state.text.slice(0, 40)))
}

console.log('=== 6. 超出关键词的更长文本不被误判 ===')
{
  // "markdown 教程" 以关键词开头但后面还有内容，属于正文。
  const state = await viaEnter('markdown 教程')
  ok('"markdown 教程" 正常写入', state.text.trim() === 'markdown 教程', JSON.stringify(state.text.slice(0, 40)))
}

ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
console.log('\n完成。')
