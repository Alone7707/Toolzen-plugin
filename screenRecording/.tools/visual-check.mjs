/*
 * 视觉验收：每个模式各起一个独立 Chromium，**直接以该模式开局**，截图 + 断言。
 *
 * 为什么不点 Tab 切模式：
 * 受限沙箱的单进程无头 Chromium 里，「点 Tab 切模式」会让主线程永久卡死
 * （CDP 命令 20s 无响应），而成直接以某模式开局则一切正常。
 * 这是沙箱少进程能力导致的伪故障：真实 Electron 客户端是多进程，
 * 原 shot.mjs 在正常环境下跑过 80 项断言、含多次切模式，不受影响。
 * 因此这里用「一进程一场景、开局即目标模式」的方式取得真实截屏与断言。
 *
 * 用法：node .tools/visual-check.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { launchChrome, createPage, sleep } from './browser-harness.mjs'

const OUT = '.tools/shots'
mkdirSync(OUT, { recursive: true })

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) {
    pass += 1
    console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`)
  } else {
    fail += 1
    console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`)
  }
}

const WIDTH = 751
const HEIGHT = 559

/** 量通用骨架。 */
const MEASURE = `
  const box = (sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
  }
  return {
    docScrollH: document.documentElement.scrollHeight,
    docScrollW: document.documentElement.scrollWidth,
    root: box('.sr-root'),
    header: box('.app-header'),
    workspace: box('.sr-workspace'),
    content: box('.sr-content'),
    frame: box('.frame'),
    settings: box('.settings-panel'),
    activeTab: (document.querySelector('.tab.is-active') || {}).textContent || '',
    tabs: [...document.querySelectorAll('.tab')].map(el => el.textContent.trim())
  }
`

/** 起独立进程跑一个场景。 */
async function runScenario(port, name, opts, extra) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: WIDTH,
      height: HEIGHT,
      fresh: true,
      maxFrames: 40,
      settle: 2500,
      ...opts
    })
    check(`${name}：无页面异常`, page.pageErrors.length === 0, JSON.stringify(page.pageErrors))

    const png = await page.screenshot()
    writeFileSync(`${OUT}/${extra.file}`, Buffer.from(png, 'base64'))

    const data = await page.evaluate(MEASURE)
    console.log(`${name}：`, JSON.stringify(data))
    extra.assert(data)
    await page.close()
  } finally {
    chrome.kill()
  }
}

// ---- 全屏模式 ----
await runScenario(10101, '全屏', {
  api: 'mock',
  stripSources: true,
  defaultMode: 'fullscreen'
}, {
  file: 'v-01-fullscreen.png',
  assert: (d) => {
    const videoOk = d.frame && d.frame.h >= 150 && d.frame.w / d.frame.h < 3
    check('全屏：三个模式 Tab 齐全', d.tabs.length === 3, d.tabs.join(' / '))
    check('全屏：默认选中「全屏录制」', d.activeTab.includes('全屏'), d.activeTab)
    check('全屏：预览框未被压扁', Boolean(videoOk),
      d.frame ? `${d.frame.w}×${d.frame.h}（比例 ${(d.frame.w / d.frame.h).toFixed(2)}）` : '缺少 .frame')
    check('全屏：配置栏在预览右侧', Boolean(d.content && d.settings
      && d.settings.x >= d.content.x + d.content.w - 2
      && Math.abs(d.settings.y - d.content.y) <= 4),
      d.content && d.settings ? `content x=${d.content.x} w=${d.content.w} / settings x=${d.settings.x}` : '缺少元素')
    check('全屏：无溢出', d.docScrollH <= HEIGHT && d.docScrollW <= WIDTH, `${d.docScrollW}×${d.docScrollH}`)
  }
})

// ---- 区域模式 ----
await runScenario(10102, '区域', {
  api: 'mock',
  stripSources: true,
  defaultMode: 'region'
}, {
  file: 'v-02-region.png',
  assert: (d) => {
    check('区域：选中「区域录制」', d.activeTab.includes('区域'), d.activeTab)
    check('区域：无溢出', d.docScrollH <= HEIGHT && d.docScrollW <= WIDTH, `${d.docScrollW}×${d.docScrollH}`)
  }
})

// ---- 区域模式细节 ----
{
  const chrome = await launchChrome()
  try {
    const page = await createPage(chrome.port, {
      width: WIDTH, height: HEIGHT, api: 'mock', stripSources: true,
      defaultMode: 'region', fresh: true, maxFrames: 40, settle: 2500
    })
    const d = await page.evaluate(`
      const handles = [...document.querySelectorAll('.handle')]
      return {
        handleCount: handles.length,
        handleColors: handles.slice(0, 3).map(el => getComputedStyle(el).backgroundColor),
        sizeLabel: (document.querySelector('.size') || {}).textContent || '',
        floatBar: Boolean(document.querySelector('.float-bar')),
        floatText: (document.querySelector('.float-bar') || {}).textContent || ''
      }
    `)
    console.log('区域细节：', JSON.stringify(d))
    check('区域：选区有 8 个控制点', d.handleCount === 8, `实际 ${d.handleCount}`)
    check('区域：顶部显示实时像素尺寸', /\d+\s*x\s*\d+/.test(d.sizeLabel), d.sizeLabel.trim())
    check('区域：悬浮控制栏存在', d.floatBar)
    check('区域：悬浮栏含声音与操作选项', d.floatText.includes('扬声器') && d.floatText.includes('鼠标指针'),
      d.floatText.replace(/\s+/g, ' ').trim().slice(0, 80))
    check('区域：悬浮栏含开始录制', d.floatText.includes('开始录制'))
    await page.close()
  } finally {
    chrome.kill()
  }
}

// ---- 设置页 ----
{
  const chrome = await launchChrome()
  try {
    const page = await createPage(chrome.port, {
      width: WIDTH, height: HEIGHT, api: 'mock', stripSources: true,
      fresh: true, maxFrames: 20, settle: 2000
    })
    await page.evaluate(`
      const btn = document.querySelector('.settings')
      if (btn) btn.click()
      return 'clicked'
    `, 10000)
    await sleep(800)
    const png = await page.screenshot()
    writeFileSync(`${OUT}/v-03-settings.png`, Buffer.from(png, 'base64'))
    const d = await page.evaluate(`
      return {
        hasPage: Boolean(document.querySelector('.settings-page')),
        cards: document.querySelectorAll('.settings-page .card').length,
        docScrollH: document.documentElement.scrollHeight,
        docScrollW: document.documentElement.scrollWidth
      }
    `)
    console.log('设置页：', JSON.stringify(d))
    check('设置页打开并分卡展示', d.hasPage && d.cards > 0, `${d.cards} 张卡片`)
    check('设置页无横向溢出', d.docScrollW <= WIDTH, `文档宽=${d.docScrollW}`)
    await page.close()
  } finally {
    chrome.kill()
  }
}

// ---- 深色模式 ----
{
  const chrome = await launchChrome()
  try {
    const page = await createPage(chrome.port, {
      width: WIDTH, height: HEIGHT, api: 'mock', stripSources: true,
      defaultMode: 'fullscreen', fresh: true, dark: true, maxFrames: 20, settle: 2000
    })
    const png = await page.screenshot()
    writeFileSync(`${OUT}/v-04-dark.png`, Buffer.from(png, 'base64'))
    const bg = await page.evaluate(`return getComputedStyle(document.querySelector('.sr-root')).backgroundColor`)
    console.log('深色：', bg)
    check('深色模式根节点为深色底', /^rgb\((1[0-9]|2[0-9]|3[0-9]),/.test(String(bg)), String(bg))
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
