/*
 * 端到端：把插件真录的 MP4 **写到磁盘**，用 ffprobe 读它的**真实编解码器**。
 *
 * ── 为什么必须做到这一步 ──────────────────────────────────────────────
 * check-mp4-format.mjs 验的是「容器是 MP4」（头部含 ftyp），那还不够：
 * 实测发现过一种假通过 —— 只写 `codecs=avc1.640028`（不写音频编码）时，
 * Chromium 会把 **Opus 塞进 MP4 壳**，容器仍是 ftyp、扩展名仍是 .mp4，
 * 但 ffprobe 读出来音频是 opus。
 *
 * 那种文件在 Windows 播放器 / 剪辑软件 / 手机上照样放不了 ——
 * 也就是「看着像 MP4，实际没解决问题」。所以必须用 ffprobe 看真实编解码器：
 *
 *   期望：video = h264，audio = aac
 *   反例：audio = opus（= MP4 壳装 WebM 芯）
 *
 * 用法：node .tools/check-mp4-codecs.mjs
 *   ffprobe 不在 PATH 时可用 FFPROBE_PATH 指定；找不到就跳过（不假装通过）。
 */
import { spawn, execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 找 ffprobe。 */
function findFfprobe() {
  if (process.env.FFPROBE_PATH && existsSync(process.env.FFPROBE_PATH)) return process.env.FFPROBE_PATH
  const candidates = [
    'ffprobe',
    join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'ffprobe.exe')
  ]
  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ['-version'], { stdio: 'ignore' })
      return candidate
    } catch { /* 试下一个 */ }
  }
  return null
}

const ffprobe = findFfprobe()
if (!ffprobe) {
  console.log('跳过：找不到 ffprobe（用 FFPROBE_PATH 指定）')
  console.log('说明：这一套要读真实编解码器，没有 ffprobe 就验不了，不假装通过。')
  process.exit(0)
}
console.log('ffprobe：', ffprobe)

/** 读一个 mp4 的流信息。 */
function probe(file) {
  const out = execFileSync(ffprobe, [
    '-v', 'error',
    '-show_entries', 'stream=codec_type,codec_name,profile',
    '-show_entries', 'format=format_name,duration',
    '-of', 'json',
    file
  ], { encoding: 'utf8' })
  return JSON.parse(out)
}

mkdirSync('.tools/recordings', { recursive: true })

/** 录一段并把 Blob 落盘。withAudio 决定要不要先勾上「扬声器」。 */
const RECORD_AND_SAVE = (withAudio) => `
  /*
   * 先勾「扬声器」——**声音默认是关的**，不勾就取不到音轨，
   * 那样这条用例根本验不到音频编码器（踩过：第一版就是这么假通过的）。
   */
  if (${withAudio}) {
    const speaker = [...document.querySelectorAll('.ui-check')]
      .find(el => el.textContent.includes('扬声器'))
    if (!speaker) return { stage: 'idle', error: '没找到扬声器勾选框' }
    if (!speaker.classList.contains('is-on')) speaker.click()
    await new Promise(r => setTimeout(r, 500))
  }
  document.querySelector('.actions .start').click()
  await new Promise(r => setTimeout(r, 8000))
  const stage = document.querySelector('.sr-root')?.dataset.stage || ''
  if (stage !== 'recording') return { stage, error: '没进入录制态' }
  await new Promise(r => setTimeout(r, 1500))
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
  await new Promise(r => setTimeout(r, 7000))
  const video = document.querySelector('.result video')
  if (!video || !video.src) return { stage: 'result', error: '结果页没有可播放的 video' }
  const blob = await (await fetch(video.src)).blob()
  const buf = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  const CHUNK = 8192
  for (let i = 0; i < buf.length; i += CHUNK) {
    binary += String.fromCharCode.apply(null, buf.subarray(i, i + CHUNK))
  }
  return {
    stage: 'result',
    bytes: blob.size,
    declaredType: blob.type,
    base64: btoa(binary),
    formatText: [...document.querySelectorAll('.result .stat')].map(s => s.textContent.trim()).join(' | ')
  }
`

console.log('\n=== A. 带音轨录制：真实编解码器必须是 h264 + aac ===')
{
  const chrome = await launchChrome(10810)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 120, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      // 带音轨 —— 这正是「Opus 装进 MP4」陷阱的触发条件
      speakerAudio: true
    })
    const r = await page.evaluate(RECORD_AND_SAVE(true), 60000)
    check('录制完成并拿到数据', r.stage === 'result' && r.bytes > 0, r.error || `${r.bytes} 字节`)

    if (r.base64) {
      const file = join('.tools/recordings', 'mp4-with-audio.mp4')
      writeFileSync(file, Buffer.from(r.base64, 'base64'))
      console.log('  已落盘：', file, `(${r.bytes} 字节)`)
      console.log('  结果页格式：', r.formatText)
      console.log('  Blob 声明的 type：', r.declaredType)

      const info = probe(file)
      const video = (info.streams || []).find((s) => s.codec_type === 'video')
      const audio = (info.streams || []).find((s) => s.codec_type === 'audio')
      console.log('  ffprobe：', JSON.stringify({
        format: info.format?.format_name,
        duration: info.format?.duration,
        video: video && `${video.codec_name}${video.profile ? '/' + video.profile : ''}`,
        audio: audio && `${audio.codec_name}${audio.profile ? '/' + audio.profile : ''}`
      }))

      check('**容器是 MP4**（mov,mp4,m4a…）',
        /mp4|mov/i.test(info.format?.format_name || ''), info.format?.format_name || '')
      check('**视频编码是 H.264**（不是 vp9）',
        video?.codec_name === 'h264', video?.codec_name || '(无视频流)')
      check('**音频编码是 AAC**（不是 opus —— 那才是「MP4 壳装 WebM 芯」）',
        audio?.codec_name === 'aac', audio?.codec_name || '(无音频流)')
      check('时长有限且接近录制长度（MP4 不需要补时长）', (() => {
        const d = Number(info.format?.duration)
        return Number.isFinite(d) && d > 1 && d < 12
      })(), info.format?.duration)
      check('结果页显示 MP4', /MP4/i.test(r.formatText), r.formatText)
    }
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 无音轨录制：仍应是 MP4 + H.264，且不该多出音轨 ===')
{
  const chrome = await launchChrome(10811)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 120, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      speakerAudio: false
    })
    const r = await page.evaluate(RECORD_AND_SAVE(false), 60000)
    check('录制完成并拿到数据', r.stage === 'result' && r.bytes > 0, r.error || `${r.bytes} 字节`)

    if (r.base64) {
      const file = join('.tools/recordings', 'mp4-no-audio.mp4')
      writeFileSync(file, Buffer.from(r.base64, 'base64'))
      const info = probe(file)
      const video = (info.streams || []).find((s) => s.codec_type === 'video')
      const audio = (info.streams || []).find((s) => s.codec_type === 'audio')
      console.log('  ffprobe：', JSON.stringify({
        format: info.format?.format_name,
        video: video?.codec_name,
        audio: audio?.codec_name || '(无)'
      }))
      check('容器是 MP4', /mp4|mov/i.test(info.format?.format_name || ''), info.format?.format_name || '')
      check('视频编码是 H.264', video?.codec_name === 'h264', video?.codec_name || '')
      // mimeType 里声明了 mp4a.40.2，但流上没有音轨 —— 不该凭空多出一条空音轨。
      check('没有凭空多出音轨', !audio, audio?.codec_name || '(无)')
    }
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
