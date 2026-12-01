/*
 * 设置页形态确认：截图 + 结构断言。
 *
 * 为什么单独跑一次：用户要求去掉「宿主能力」板块，而**去掉之后页面会变矮**——
 * 设置页是可滚动的，少了一整块之后要确认它没变成「上方留白 / 下方空一大截」
 * 那种去掉之后的次生问题。所以这里既断言结构，也存一张图给人看。
 *
 * 用法：node .tools/check-settings-shape.mjs
 */
import { launchChrome, createPage } from './browser-harness.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

mkdirSync('.tools/shots', { recursive: true })

const chrome = await launchChrome(10740)
try {
  const page = await createPage(chrome.port, {
    width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
    fresh: true, maxFrames: 20, settle: 2200, exposeScreenCapture: true, exposeSources: false
  })

  const shape = await page.evaluate(`
    const gear = document.querySelector('.settings')
    if (!gear) return { ok: false, reason: '没找到设置入口' }
    gear.click()
    await new Promise(r => setTimeout(r, 800))
    const page = document.querySelector('.settings-page')
    if (!page) return { ok: false, reason: '设置页没打开' }
    const body = page.querySelector('.page-body')
    const cards = [...page.querySelectorAll('.card')]
    return {
      ok: true,
      titles: cards.map(c => c.querySelector('.card-title')?.textContent.trim() || ''),
      cardCount: cards.length,
      // 正文是否可滚动 / 是否溢出（去掉一块之后最可能出现的问题）
      bodyScrollHeight: body.scrollHeight,
      bodyClientHeight: body.clientHeight,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      // 有没有残留的能力矩阵元素
      capRows: page.querySelectorAll('.cap').length,
      mentionsHostBoard: page.textContent.includes('宿主能力'),
      // 快捷键那块要还在（它是被保留的三块之一）
      hasShortcut: page.textContent.includes('F10')
    }
  `)
  console.log('设置页结构：', JSON.stringify(shape))

  check('设置页能打开', shape.ok === true, shape.reason || '')
  check('只剩三块：录制默认值 / 保存位置 / 快捷键',
    shape.cardCount === 3 && shape.titles.join(',') === '录制默认值,保存位置,快捷键',
    shape.titles.join(' / '))
  check('没有任何能力矩阵残留元素', shape.capRows === 0)
  check('页面上不再出现「宿主能力」字样', shape.mentionsHostBoard === false)
  check('保留了 F10 快捷键说明', shape.hasShortcut === true)
  check('设置页没有横向溢出', shape.overflowX <= 0, `溢出 ${shape.overflowX}px`)

  // 存一张图，便于人工看一眼「去掉之后」的样子。
  const shot = await page.evaluate(`
    return { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight }
  `)
  // screenshot() 返回的是 base64 字符串，不是 Buffer。
  const png = await page.screenshot()
  writeFileSync('.tools/shots/settings-no-host-board.png', Buffer.from(png, 'base64'))
  console.log(`已存图 .tools/shots/settings-no-host-board.png（${shot.w}x${shot.h}）`)

  await page.close()
} finally {
  chrome.kill()
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
