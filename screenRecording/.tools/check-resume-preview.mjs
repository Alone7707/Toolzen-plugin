/*
 * 回归：结束录制后点「重新录制」，预览必须**重新出画**。
 *
 * 故障现象（用户反馈）：
 *   录完一段 → 结果页 → 点「重新录制」→ 预览区只剩「整个屏幕」占位，画面没了。
 * 原因：handleStop() 里 stopCapture() 会 releasePreviewStream() 把采集流释放掉，
 *       而 handleDiscard() 只把 stage 切回 idle，没有重新取流。
 *
 * 本脚本真跑一遍「录制 → 结束 → 重新录制」，断言预览 video 重新拿到画面。
 * 用法：node .tools/check-resume-preview.mjs
 */
import { launchChrome, createPage, sleep } from './browser-harness.mjs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

const chrome = await launchChrome(10140)
try {
  const page = await createPage(chrome.port, {
    width: 751,
    height: 559,
    api: 'mock',
    stripSources: true,
    fresh: true,
    // 有限帧：单进程无头下无限 rAF 会占满主线程让 CDP 超时。
    // 给足帧数，保证倒计时 + 录制期间画面一直在动。
    maxFrames: 600,
    settle: 2500
  })

  /** 读当前阶段。 */
  const stage = () => page.evaluate('return document.querySelector(".sr-root").dataset.stage', 10000)
  /** 读预览 video 的尺寸。 */
  const previewSize = () => page.evaluate(`
    const v = document.querySelector('.frame video')
    return v ? (v.videoWidth + 'x' + v.videoHeight) : '无 video'
  `, 10000)

  // ---- 1. 初始预览出画 ----
  const before = await previewSize()
  console.log('初始预览：', before, '阶段：', await stage())
  check('初始预览已出画', /^\d+x\d+$/.test(before) && !before.startsWith('0x'), before)

  // ---- 2. 开始录制 ----
  await page.evaluate(`
    const btn = document.querySelector('.settings-panel .start')
    if (!btn) return 'no-button'
    btn.click()
    return 'clicked'
  `, 10000)
  await sleep(600)
  const afterClick = await stage()
  console.log('点开始后阶段：', afterClick)
  check('点开始录制后进入倒计时或录制中', ['countdown', 'recording'].includes(afterClick), afterClick)

  // 等倒计时走完进入录制中
  const gotRecording = await page.waitFor('document.querySelector(".sr-root").dataset.stage === "recording"', 20000)
  check('倒计时结束后进入录制中', gotRecording, await stage())

  // 录一小段
  await sleep(1200)

  // ---- 3. 按 F10 结束录制 ----
  await page.evaluate(`
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
    return 'f10'
  `, 10000)
  const gotResult = await page.waitFor('document.querySelector(".sr-root").dataset.stage === "result"', 20000)
  check('按 F10 后进入结果页', gotResult, await stage())

  if (!gotResult) {
    console.log('未能进入结果页，后续断言跳过（录制链路在本环境不可用）')
  } else {
    // 结果页里预览流已被释放，这是正常的
    const onResult = await page.evaluate(`
      return {
        hasResult: Boolean(document.querySelector('.result')),
        resultVideo: Boolean(document.querySelector('.result video'))
      }
    `, 10000)
    console.log('结果页：', JSON.stringify(onResult))
    check('结果页渲染出录像', onResult.hasResult)

    // ---- 4. 点「重新录制」 ----
    const clicked = await page.evaluate(`
      const buttons = [...document.querySelectorAll('.result button')]
      const btn = buttons.find(b => b.textContent.includes('重新录制'))
      if (!btn) return 'no-discard-button'
      btn.click()
      return 'clicked'
    `, 10000)
    check('找到并点击了「重新录制」', clicked === 'clicked', clicked)

    const backToIdle = await page.waitFor('document.querySelector(".sr-root").dataset.stage === "idle"', 15000)
    check('回到待录制状态', backToIdle, await stage())

    // ---- 5. 关键：预览必须重新出画 ----
    // 取流是异步的，给它一点时间
    const restored = await page.waitFor(`
      (() => {
        const v = document.querySelector('.frame video')
        return v && v.videoWidth > 0
      })()
    `, 20000)
    const after = await previewSize()
    check('「重新录制」后预览重新出画', restored, after)
    check('预览不再是占位态（存在 video 元素）', after !== '无 video', after)

    const placeholder = await page.evaluate(`
      return Boolean(document.querySelector('.frame .placeholder'))
    `, 10000)
    check('预览区不再显示「整个屏幕」占位', placeholder === false, `placeholder=${placeholder}`)
  }

  await page.close()
} finally {
  chrome.kill()
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
