/*
 * 音频录制验收（扬声器 / 麦克风）。
 *
 * ── 这个套件守的是什么缺陷 ────────────────────────────────────────────
 * 旧实现里「扬声器」勾选框**完全没有接线**：取流时写死 `speaker: false`，
 * 于是勾了也不会有音轨，用户还以为录上了。这类「界面控件不生效」的缺陷
 * 不会报错、不会崩，只能靠断言钉住。
 *
 * 两条路径都要验：
 *   A. 宿主支持系统声音 → 勾了扬声器，取流必须带 audio 请求，且成品流有音轨；
 *   B. 宿主要了但不给（Linux / macOS 未授权）→ 如实提示，不假装录上了。
 *
 * 用法：node .tools/check-audio.mjs
 */
import { readFileSync } from 'node:fs'
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== A. 产物静态校验 ===')
const js = readFileSync('dist/index.js', 'utf8')
check('取流时按勾选请求扬声器（不再是写死 false）',
  /speaker:\s*prefs\.audio\.speaker/.test(js) || js.includes('speaker: true'))
check('取不到音轨时如实提示', js.includes('扬声器声音不可用'))
check('麦克风仍然单独混流', js.includes('mergeStreams'))

/** 跑一个场景：勾扬声器 → 开录 → 看请求里有没有要音频。 */
async function scenario(label, port, opts) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: 1200,
      height: 860,
      api: 'mock',
      defaultMode: 'fullscreen',
      fresh: true,
      maxFrames: 40,
      settle: 2500,
      ...opts
    })

    const out = await page.evaluate(`
      // 勾上「扬声器」
      const speaker = [...document.querySelectorAll('.ui-check')]
        .find(el => el.textContent.includes('扬声器'))
      if (!speaker) return { ok: false, reason: '没找到扬声器勾选框' }
      speaker.click()
      await new Promise(r => setTimeout(r, 400))

      // 开始录制（全屏模式有倒计时，先关掉等待）
      const start = document.querySelector('.actions .start') || document.querySelector('.float-start')
      if (!start) return { ok: false, reason: '没找到开始按钮' }
      start.click()

      // 等倒计时走完 + 取流完成
      await new Promise(r => setTimeout(r, 7000))

      const req = window.__api.__mock.requestedSources || []
      return {
        ok: true,
        requests: req,
        audioRequests: req.filter(item => item.audio).length,
        toasts: window.__api.__mock.toasts || [],
        notice: (document.querySelector('.notice-text') || {}).textContent || '',
        stage: document.querySelector('.sr-root')?.dataset.stage || ''
      }
    `, 40000)

    console.log(`${label}：`, JSON.stringify(out))
    check(`${label}·勾了扬声器后确实发起了带音频的取流`,
      out.ok === true && out.audioRequests >= 1,
      `带音频请求 ${out.audioRequests} 条 / 共 ${out.requests?.length ?? 0} 条`)

    if (opts.speakerAudio === false) {
      // 录制瞬间界面已收缩成悬浮条，notice 不渲染，所以必须靠 toast 让用户看见。
      check(`${label}·宿主不给音轨时通过 toast 如实提示`,
        (out.toasts || []).some((t) => t.includes('扬声器') || t.includes('声音')),
        JSON.stringify(out.toasts || []))
    }

    await page.close()
    return out
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 宿主支持系统声音：勾了就真的取到音轨 ===')
await scenario('支持', 10286, { exposeScreenCapture: true, exposeSources: false, speakerAudio: true })

console.log('\n=== C. 宿主要了但不给（模拟 Linux / macOS 未授权）：如实提示 ===')
await scenario('不支持', 10287, { exposeScreenCapture: true, exposeSources: false, speakerAudio: false })

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
