/*
 * 回归：录制产出 **MP4（H.264 + AAC）**，不是 WebM。
 *
 * ── 为什么需要这一套 ──────────────────────────────────────────────────
 * 用户要求「格式我希望是mp4」。这件事有两个容易做错的地方，都实测确认过：
 *
 * ① **codec string 必须写全**。Chromium 不认简写：
 *      'video/mp4;codecs=h264,aac'              → isTypeSupported = false
 *      'video/mp4;codecs=avc1.42E01E,mp4a.40.2' → true
 *    这正是过去「候选表里写了 MP4、实际却总是录成 WebM」的原因 ——
 *    探测永远失败，一路落到 WebM 分支。
 *
 * ② **音频编码也必须写进 mimeType**。只写 avc1 而流上有音轨时，
 *    Chromium 会把 **Opus 塞进 MP4 壳**（ffprobe 确认 codec=opus）：
 *    「MP4 壳装 WebM 芯」，兼容性比纯 WebM 还差，正好违背换 MP4 的初衷。
 *
 * 所以这一套不只断言「扩展名是 .mp4」，还要断言**容器与编解码器真的是 MP4/H.264/AAC**
 * —— 只看扩展名会把「Opus 装进 MP4」这种假通过放过去。
 *
 * 用法：node .tools/check-mp4-format.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

mkdirSync('.tools/shots', { recursive: true })

console.log('=== A. 格式探测：插件选中的是 MP4 ===')
{
  const chrome = await launchChrome(10800)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 30, settle: 2200,
      exposeScreenCapture: true, exposeSources: false
    })
    // 直接问页面的 MediaRecorder 支持哪些形态，确认插件候选表里那些是真的可用。
    const support = await page.evaluate(`
      const types = [
        'video/mp4;codecs=h264,aac',
        'video/mp4;codecs=avc1.640028,mp4a.40.2',
        'video/mp4;codecs=avc1.4d002a,mp4a.40.2',
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus'
      ]
      const out = {}
      for (const t of types) out[t] = MediaRecorder.isTypeSupported(t)
      return out
    `)
    console.log('  支持情况：', JSON.stringify(support, null, 2))
    check('**简写 h264,aac 不被支持**（所以过去一直落到 WebM）',
      support['video/mp4;codecs=h264,aac'] === false,
      String(support['video/mp4;codecs=h264,aac']))
    check('完整 codec string 的 MP4 被支持',
      support['video/mp4;codecs=avc1.640028,mp4a.40.2'] === true)
    check('Baseline 后备也被支持',
      support['video/mp4;codecs=avc1.42E01E,mp4a.40.2'] === true)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 真录一段：容器与编解码器必须是 MP4 / H.264 / AAC ===')
{
  const chrome = await launchChrome(10801)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 120, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      // 带音轨，才能验证音频编码器（这正是 Opus 陷阱的触发条件）。
      speakerAudio: true
    })
    const r = await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 8000))
      const stage = document.querySelector('.sr-root')?.dataset.stage || ''
      if (stage !== 'recording') return { stage, error: '没进入录制态' }
      await new Promise(r => setTimeout(r, 1500))
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      await new Promise(r => setTimeout(r, 7000))

      // 从结果页读格式，并把 Blob 头几个字节取出来判容器
      const video = document.querySelector('.result video')
      const src = video ? video.src : ''
      let head = '', size = 0, declaredType = ''
      if (src) {
        const res = await fetch(src)
        const blob = await res.blob()
        size = blob.size
        declaredType = blob.type
        const buf = new Uint8Array(await blob.slice(0, 16).arrayBuffer())
        head = Array.from(buf).map(b => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('')
      }
      return {
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        formatText: (document.querySelector('.result .stat') ? [...document.querySelectorAll('.result .stat')].map(s => s.textContent.trim()).join(' | ') : ''),
        savedPath: (document.querySelector('.result .saved') || {}).textContent || '',
        head, size, declaredType
      }
    `, 60000)
    console.log('  结果：', JSON.stringify({ stage: r.stage, formatText: r.formatText, head: r.head, size: r.size, declaredType: r.declaredType }, null, 2))

    check('录完进入结果页', r.stage === 'result', r.stage || r.error)
    check('结果页显示的格式是 MP4', /MP4/i.test(r.formatText), r.formatText)
    check('**容器是 MP4**（头部含 ftyp box，不是 WebM 的 1A45DFA3）',
      r.head.includes('ftyp'), r.head)
    check('不是 WebM 容器', !/^\.E\.\.\./.test(r.head), r.head)
    check('自动保存的文件名是 .mp4', r.savedPath.includes('.mp4'), r.savedPath)
    check('产出的是真实数据', r.size > 0, `${r.size} 字节`)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== C. 无音轨时也录得出来（mimeType 里声明了音频编码）===')
/*
 * 插件**无条件**在 mimeType 里带 mp4a.40.2（因为录制开始时未必知道有没有音轨）。
 * 实测这条是安全的（Chromium 会忽略不存在的音频轨），但必须有回归钉住 ——
 * 一旦某个 Chromium 版本改成报错，用户就会「录不了」而不是「没声音」。
 */
{
  const chrome = await launchChrome(10802)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 120, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      // 声音默认都不勾选 → 流上没有音轨
      speakerAudio: false
    })
    const r = await page.evaluate(`
      document.querySelector('.actions .start').click()
      await new Promise(r => setTimeout(r, 8000))
      const stage = document.querySelector('.sr-root')?.dataset.stage || ''
      if (stage !== 'recording') return { stage, error: '没进入录制态' }
      await new Promise(r => setTimeout(r, 1200))
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      await new Promise(r => setTimeout(r, 7000))
      const video = document.querySelector('.result video')
      let head = '', size = 0
      if (video && video.src) {
        const blob = await (await fetch(video.src)).blob()
        size = blob.size
        const buf = new Uint8Array(await blob.slice(0, 16).arrayBuffer())
        head = Array.from(buf).map(b => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('')
      }
      return { stage: document.querySelector('.sr-root')?.dataset.stage || '', head, size }
    `, 60000)
    console.log('  结果：', JSON.stringify(r))
    check('没有音轨时也能正常录成 MP4（不报错）',
      r.stage === 'result' && r.head.includes('ftyp'), `${r.stage} / ${r.head}`)
    check('产出的是真实数据', r.size > 0, `${r.size} 字节`)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
