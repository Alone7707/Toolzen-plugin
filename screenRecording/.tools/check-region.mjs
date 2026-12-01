/*
 * 区域模式专项验收：确认「覆盖层 + 轻量悬浮控制栏」的形态与参考图一致。
 *
 * 参考图（.refs/ref3.png）里区域模式**没有右侧配置栏**，
 * 声音/操作/开始录制全部收在选区下方的悬浮栏里。
 * 脚本同时断言悬浮栏不遮挡选区、尺寸实时更新、拖拽真的改变选区。
 *
 * 用法：node .tools/check-region.mjs
 */
import { launchChrome, createPage, sleep } from './browser-harness.mjs'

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

const chrome = await launchChrome(10110)
try {
  const page = await createPage(chrome.port, {
    width: 751, height: 559,
    api: 'mock', stripSources: true, defaultMode: 'region',
    fresh: true, maxFrames: 40, settle: 2500
  })

  const d = await page.evaluate(`
    const box = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    }
    const handles = [...document.querySelectorAll('.handle')]
    return {
      hasSettingsPanel: Boolean(document.querySelector('.settings-panel')),
      contentWidth: box('.sr-content') ? box('.sr-content').w : null,
      viewportWidth: innerWidth,
      handleCount: handles.length,
      handleColors: handles.map(el => getComputedStyle(el).backgroundColor),
      sizeLabel: ((document.querySelector('.size') || {}).textContent || '').trim(),
      floatBar: box('.float-bar'),
      selection: box('.selection'),
      stage: box('.stage'),
      docScrollH: document.documentElement.scrollHeight,
      docScrollW: document.documentElement.scrollWidth
    }
  `)
  console.log('区域模式：', JSON.stringify(d))

  check('区域模式不再出现右侧配置栏', d.hasSettingsPanel === false)
  check('内容区铺满整宽（无被配置栏挤压）', d.contentWidth === d.viewportWidth, `${d.contentWidth} / ${d.viewportWidth}`)
  check('选区有 8 个控制点', d.handleCount === 8, `实际 ${d.handleCount}`)
  check('控制点都是白色', d.handleColors.every((c) => c === 'rgb(255, 255, 255)'), d.handleColors[0])
  check('顶部显示实时像素尺寸', /^\d+ x \d+$/.test(d.sizeLabel), d.sizeLabel)
  check('悬浮控制栏存在', Boolean(d.floatBar))
  check('悬浮栏在选区下方', Boolean(d.floatBar && d.selection && d.floatBar.y >= d.selection.y + d.selection.h),
    d.floatBar && d.selection ? `选区底 ${d.selection.y + d.selection.h} / 悬浮栏顶 ${d.floatBar.y}` : '缺少元素')
  check('悬浮栏宽度贴合选区', Boolean(d.floatBar && d.selection && Math.abs(d.floatBar.w - d.selection.w) <= 2),
    d.floatBar && d.selection ? `${d.floatBar.w} vs ${d.selection.w}` : '缺少元素')
  check('无溢出', d.docScrollH <= 559 && d.docScrollW <= 751, `${d.docScrollW}×${d.docScrollH}`)

  // ---- 拖拽右下角控制点，尺寸必须真的变化 ----
  const before = d.sizeLabel
  const dragResult = await page.evaluate(`
    const handle = document.querySelector('.handle.h-se')
    if (!handle) return { ok: false, reason: '找不到右下角控制点' }
    const r = handle.getBoundingClientRect()
    const startX = Math.round(r.x + r.width / 2)
    const startY = Math.round(r.y + r.height / 2)
    const opts = (x, y) => ({ bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true })
    handle.dispatchEvent(new PointerEvent('pointerdown', opts(startX, startY)))
    window.dispatchEvent(new PointerEvent('pointermove', opts(startX - 90, startY - 60)))
    window.dispatchEvent(new PointerEvent('pointerup', opts(startX - 90, startY - 60)))
    await new Promise(r => setTimeout(r, 300))
    return { ok: true, size: ((document.querySelector('.size') || {}).textContent || '').trim() }
  `, 15000)
  console.log('拖拽结果：', JSON.stringify(dragResult))
  check('拖拽控制点会改变选区尺寸', dragResult.ok && dragResult.size !== before, `${before} → ${dragResult.size}`)

  await page.close()
} finally {
  chrome.kill()
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
