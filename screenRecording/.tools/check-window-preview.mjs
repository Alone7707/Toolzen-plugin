/*
 * 窗口模式预览验收：选中窗口后**右侧要出实时画面**。
 *
 * ── 需求 ────────────────────────────────────────────────────────────
 * 窗口录制选中一个窗口时，右边要预览该窗口的画面（而不是只有左侧列表）。
 *
 * ── 守什么 ──────────────────────────────────────────────────────────
 *   · 未选中时右侧是引导态（不是空白/红框，避免暗示已经在录）；
 *   · 选中后右侧真的出画，且显示窗口标题与实时分辨率；
 *   · 列表宽度**固定**，不能被长标题撑开把预览挤没（同款布局坑）；
 *   · 宿主不支持窗口枚举时如实说明。
 *
 * 用法：node .tools/check-window-preview.mjs
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { launchChrome, createPage } from './browser-harness.mjs'

const OUT = '.tools/shots'
mkdirSync(OUT, { recursive: true })

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== A. 产物静态校验 ===')
const js = readFileSync('dist/index.js', 'utf8')
check('包含窗口预览组件', js.includes('win-preview'))
check('窗口模式是「列表 + 预览」两栏', js.includes('sr-window-mode'))
check('预览显示窗口标题与分辨率', js.includes('cap-res'))
check('列表宽度固定（不被长标题撑开）', js.includes('sr-window-mode .window-list'))

/** 量窗口模式的两栏几何 + 预览出画情况。 */
async function measure(port, opts, label) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      api: 'mock', defaultMode: 'window', fresh: true, maxFrames: 40, settle: 2600, ...opts
    })

    const before = await page.evaluate(`
      const preview = document.querySelector('.sr-window-preview')
      const list = document.querySelector('.sr-window-mode .window-list')
      return JSON.stringify({
        hasList: Boolean(list),
        hasPreview: Boolean(preview),
        placeholderTitle: (document.querySelector('.sr-window-preview .ph-title') || {}).textContent?.trim() || '',
        hasVideo: Boolean(document.querySelector('.sr-window-preview video')),
        listW: list ? Math.round(list.getBoundingClientRect().width) : 0
      })
    `, 20000)
    console.log(`  [${label}] 初始:`, before)

    // 点第一个窗口
    const after = await page.evaluate(`
      const item = document.querySelector('.sr-window-mode .window-list .item')
      if (!item) return JSON.stringify({ err: '没有可选窗口' })
      item.click()
      await new Promise(r => setTimeout(r, 3000))
      const v = document.querySelector('.sr-window-preview video')
      const list = document.querySelector('.sr-window-mode .window-list')
      const prev = document.querySelector('.sr-window-preview')
      const root = document.querySelector('.sr-root')
      return JSON.stringify({
        hasVideo: Boolean(v),
        videoSize: v ? (v.videoWidth + 'x' + v.videoHeight) : '',
        caption: (document.querySelector('.sr-window-preview .cap-name') || {}).textContent?.trim() || '',
        resolution: (document.querySelector('.sr-window-preview .cap-res') || {}).textContent?.trim() || '',
        listW: list ? Math.round(list.getBoundingClientRect().width) : 0,
        prevW: prev ? Math.round(prev.getBoundingClientRect().width) : 0,
        rootW: root ? Math.round(root.getBoundingClientRect().width) : 0,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      })
    `, 30000)
    console.log(`  [${label}] 选中后:`, after)

    if (label === 'wide') {
      const png = await page.screenshot()
      writeFileSync(`${OUT}/24-window-preview.png`, Buffer.from(png, 'base64'))
    }
    await page.close()
    return { before: JSON.parse(before), after: JSON.parse(after) }
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 宿主支持枚举：未选中 → 引导；选中 → 出画 ===')
const wide = await measure(10710, {
  width: 1200, height: 860, exposeScreenCapture: true, exposeSources: false
}, 'wide')

check('左列表与右预览同时存在', wide.before.hasList === true && wide.before.hasPreview === true)
check('未选中时右侧是引导态（不是视频）', wide.before.hasVideo === false)
check('引导文案提示去左侧选择', wide.before.placeholderTitle.includes('选择'), wide.before.placeholderTitle)
check('选中窗口后右侧真的出画',
  wide.after.hasVideo === true && /^\d+x\d+$/.test(wide.after.videoSize) && !wide.after.videoSize.startsWith('0x'),
  wide.after.videoSize)
check('显示了选中窗口的标题', (wide.after.caption || '').length > 0, wide.after.caption)
check('显示了实时分辨率', /^\d+ × \d+$/.test(wide.after.resolution || ''), wide.after.resolution)
check('预览拿到了可用宽度（没被列表挤没）', wide.after.prevW >= 300, `预览宽 ${wide.after.prevW}`)
check('列表宽度固定为 268', Math.abs(wide.after.listW - 268) <= 2, `实际 ${wide.after.listW}`)
check('两栏相加不超出内容区', wide.after.listW + wide.after.prevW <= wide.after.rootW, 
  `${wide.after.listW} + ${wide.after.prevW} vs ${wide.after.rootW}`)
check('无横向溢出', wide.after.overflow === false)

console.log('\n=== C. 窄窗（宿主最小宽度附近）仍要两栏可用 ===')
const narrow = await measure(10711, {
  width: 760, height: 620, exposeScreenCapture: true, exposeSources: false
}, 'narrow')
check('窄窗下依然出画', narrow.after.hasVideo === true)
check('窄窗下预览仍有可用宽度', narrow.after.prevW >= 180, `预览宽 ${narrow.after.prevW}`)
check('窄窗下无横向溢出', narrow.after.overflow === false)

console.log('\n=== D. 宿主不支持窗口枚举：如实说明 ===')
{
  const chrome = await launchChrome(10712)
  try {
    /*
     * 用 mock 但把「枚举」和「直接给流」两条通道都摘掉，
     * 而不是用 api:'legacy' —— legacy 的 getPluginConfig 返回 {}，
     * defaultMode 不生效，界面会停在全屏模式，根本进不了窗口模式，测不到想测的东西。
     */
    const page = await createPage(chrome.port, {
      width: 1100, height: 800, api: 'mock', defaultMode: 'window',
      exposeScreenCapture: false, exposeSources: false,
      stripSources: true, stripStreamApi: true,
      fresh: true, maxFrames: 30, settle: 2400
    })
    const out = await page.evaluate(`
      return JSON.stringify({
        hasPreview: Boolean(document.querySelector('.sr-window-preview')),
        title: (document.querySelector('.sr-window-preview .ph-title') || {}).textContent?.trim() || '',
        hasList: Boolean(document.querySelector('.sr-window-mode .window-list')),
        mode: (document.querySelector('.tab.is-active') || {}).textContent?.trim() || ''
      })
    `, 20000)
    console.log('  降级:', out)
    const parsed = JSON.parse(out)
    check('确实处在窗口模式（否则这条断言没意义）', parsed.mode.includes('窗口'), parsed.mode)
    check('不支持枚举时预览区仍在（不塌掉）', parsed.hasPreview === true)
    check('如实说明无法预览窗口', parsed.title.includes('无法预览'), parsed.title)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
