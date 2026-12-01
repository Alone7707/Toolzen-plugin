/*
 * 默认状态核对：全新进入插件时，各模式的初始勾选/选中状态是否与需求一致。
 * 需求：声音默认未勾选；操作录制默认全选（窗口模式仅鼠标指针）；倒计时默认 3 秒；画质默认高清。
 *
 * 用法：node .tools/check-defaults.mjs
 *
 * 实现说明：**每个模式各起一个独立 Chromium，并以该模式直接开局**。
 * 受限沙箱的单进程无头下「点 Tab 切模式」会让主线程永久卡死，
 * 因此不能用「挂一个页面再逐个点 Tab」的老写法（原实现就是这么挂掉的）。
 */
import { launchChrome, createPage, sleep } from './browser-harness.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'

const OUT = '.tools/shots'
mkdirSync(OUT, { recursive: true })

const results = []
/** 断言。 */
function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`)
}

/** 读右侧配置栏的分组勾选状态。 */
const READ_PANEL = `
  const groups = [...document.querySelectorAll('.settings-panel .group')]
  const pick = (title) => {
    const g = groups.find(x => (x.querySelector('.group-title') || {}).textContent?.trim() === title)
    if (!g) return null
    return [...g.querySelectorAll('.ui-check')].map(c => ({
      label: (c.querySelector('.text') || {}).textContent?.trim() || '',
      on: c.classList.contains('is-on')
    }))
  }
  return {
    audio: pick('声音录制'),
    ops: pick('操作录制'),
    countdown: (document.querySelector('.settings-panel .chip.is-on') || {}).textContent?.trim() || '',
    quality: [...document.querySelectorAll('.settings-panel .chip.is-on')].map(c => c.textContent.trim()),
    activeTab: (document.querySelector('.tab.is-active') || {}).textContent?.trim() || '',
    hasSettingsPanel: Boolean(document.querySelector('.settings-panel'))
  }
`

/** 读区域模式悬浮栏的勾选状态。 */
const READ_FLOAT = `
  const bar = document.querySelector('.float-bar')
  const activeTab = (document.querySelector('.tab.is-active') || {}).textContent?.trim() || ''
  if (!bar) return { audio: null, ops: null, activeTab, hasFloatBar: false }
  const groups = [...bar.querySelectorAll('.float-group')]
  const read = (g) => (g ? [...g.querySelectorAll('.ui-check')].map(c => ({
    label: (c.querySelector('.text') || {}).textContent?.trim() || '',
    on: c.classList.contains('is-on')
  })) : null)
  return {
    audio: read(groups[0]),
    ops: read(groups[1]),
    activeTab,
    hasFloatBar: true,
    hasSettingsPanel: Boolean(document.querySelector('.settings-panel'))
  }
`

/** 跑一个模式场景。 */
async function scenario(port, label, opts, reader, shotName) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: 751,
      height: 559,
      api: 'mock',
      stripSources: true,
      fresh: true,
      maxFrames: 20,
      settle: 2200,
      ...opts
    })
    const data = await page.evaluate(reader, 15000)
    if (shotName) {
      const png = await page.screenshot()
      writeFileSync(`${OUT}/${shotName}.png`, Buffer.from(png, 'base64'))
    }
    await page.close()
    return data
  } finally {
    chrome.kill()
  }
}

/** 把勾选项列表渲染成可读文本。 */
const fmt = (list) => (list || []).map((x) => `${x.label}=${x.on ? '开' : '关'}`).join(', ')

// ---- 全屏模式 ----
const full = await scenario(10130, '全屏', { defaultMode: 'fullscreen' }, READ_PANEL, '17-default-fullscreen')
check('全屏·选中的是「全屏录制」Tab', full.activeTab.includes('全屏录制'), full.activeTab)
check('全屏·有右侧配置栏', full.hasSettingsPanel)
check('全屏·声音默认都未勾选',
  full.audio && full.audio.length === 2 && full.audio.every((a) => !a.on), fmt(full.audio))
check('全屏·操作录制默认全选',
  full.ops && full.ops.length === 3 && full.ops.every((o) => o.on), fmt(full.ops))
check('全屏·倒计时默认 3 秒', full.countdown.includes('3'), full.countdown)
check('全屏·画质默认高清', full.quality.includes('高清'), full.quality.join(','))

// ---- 窗口模式 ----
const win = await scenario(10131, '窗口', { defaultMode: 'window' }, READ_PANEL, '18-default-window')
check('窗口·选中的是「窗口录制」Tab', win.activeTab.includes('窗口录制'), win.activeTab)
check('窗口·声音默认都未勾选', win.audio && win.audio.every((a) => !a.on), fmt(win.audio))
check('窗口·操作录制只有鼠标指针且默认勾选',
  win.ops && win.ops.length === 1 && win.ops[0].label === '鼠标指针' && win.ops[0].on, fmt(win.ops))

// ---- 区域模式 ----
const region = await scenario(10132, '区域', { defaultMode: 'region' }, READ_FLOAT, '19-default-region')
check('区域·选中的是「区域录制」Tab', region.activeTab.includes('区域录制'), region.activeTab)
check('区域·使用悬浮控制栏', region.hasFloatBar === true)
check('区域·不出现右侧配置栏', region.hasSettingsPanel === false)
check('区域·悬浮栏声音默认都未勾选',
  region.audio && region.audio.every((a) => !a.on), fmt(region.audio))
check('区域·悬浮栏操作录制默认全选',
  region.ops && region.ops.length === 3 && region.ops.every((o) => o.on), fmt(region.ops))

const failed = results.filter((r) => !r.ok)
console.log(`\n===== 共 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length} =====`)
process.exit(failed.length ? 1 : 0)
