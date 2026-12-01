/*
 * 回归：结束录制后**自动保存到系统视频目录**。
 *
 * 需求是「结束录制自动保存到系统视频目录」，这一套钉住四件事：
 *   ① 录完自动落盘，且落在 <视频目录>/录屏/ 下（用户不用再点保存）；
 *   ② 自动保存前**先授权目标目录** —— 真实宿主的写入护栏只认会话内授权过的
 *      路径，漏了这一步会静默失败成「保存失败」；
 *   ③ 宿主没给标准目录时退回用户配置的目录；两者都没有时**如实说明**、
 *      绝不静默丢文件；
 *   ④ 三平台的目录名取对（macOS 是 Movies，不是 Videos）。
 *
 * 用法：node .tools/check-auto-save.mjs
 */
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 录一小段再停，返回落盘与界面状态。 */
const RECORD_AND_STOP = `
  document.querySelector('.actions .start').click()
  await new Promise(r => setTimeout(r, 8000))
  const stage = document.querySelector('.sr-root')?.dataset.stage || ''
  if (stage !== 'recording') return { stage, error: '没进入录制态' }
  await new Promise(r => setTimeout(r, 1200))
  // 录制态下主窗口里已经没有 .stop（控制器浮到桌面上了），走 F10 常驻监听。
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
  // 等封装 + 自动保存。
  await new Promise(r => setTimeout(r, 7000))
  const mock = window.__api.__mock
  return {
    stage: document.querySelector('.sr-root')?.dataset.stage || '',
    savedFiles: mock.savedFiles.map(f => ({ path: f.path, name: f.name, bytes: f.bytes })),
    grantedPaths: [...mock.grantedPaths],
    toasts: mock.toasts.slice(),
    // 结果页上的文案（成功路径 / 失败提示）。
    resultText: (document.querySelector('.result .meta')?.innerText || '').replace(/\\s+/g, ' ').trim(),
    resultHtml: (document.querySelector('.result .saved, .result .unsaved')?.textContent || '').trim()
  }
`

console.log('=== A. Windows：宿主给了视频目录 → 自动落到 Videos\\录屏\\ ===')
{
  const chrome = await launchChrome(10780)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32',
      standardPaths: { videos: 'C:\\Users\\示例\\Videos' }
    })
    const r = await page.evaluate(RECORD_AND_STOP, 60000)
    console.log('  状态：', JSON.stringify({ stage: r.stage, saved: r.savedFiles, granted: r.grantedPaths }, null, 2))

    check('录完进入结果页', r.stage === 'result', r.stage || r.error)
    check('**自动保存真的写盘了**（用户没点任何按钮）', r.savedFiles.length === 1,
      `${r.savedFiles.length} 个文件`)
    if (r.savedFiles.length) {
      const f = r.savedFiles[0]
      check('落在系统视频目录下的「录屏」子目录',
        f.path.startsWith('C:\\Users\\示例\\Videos\\录屏\\'), f.path)
      // 扩展名跟着录制器实际采用的格式走：现在是 MP4（首选格式）。
      check('文件名带模式与时间戳', /录屏-全屏-\d{8}-\d{6}\.mp4$/.test(f.path), f.name)
      check('写入的是真实数据（字节数 > 0）', f.bytes > 0, `${f.bytes} 字节`)
    }
    check('**自动保存前先授权了目标目录**（漏了会被宿主拒写）',
      r.grantedPaths.some((p) => p.includes('Videos')), JSON.stringify(r.grantedPaths))
    check('结果页显示已保存且带完整路径',
      r.resultHtml.includes('已写入指定位置') && r.resultHtml.includes('录屏'),
      r.resultHtml.slice(0, 90))
    check('弹出 toast 告知保存位置',
      r.toasts.some((t) => t.includes('已自动保存')), JSON.stringify(r.toasts))

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 宿主没给标准目录 → 退回用户配置的目录 ===')
{
  const chrome = await launchChrome(10781)
  try {
    /*
     * 预置「用户已选过目录」的偏好。
     *
     * 两个坑：
     *   · **不能传 fresh:true** —— 它会在挂载前清掉存储，把 preMount 写进去的抹掉；
     *   · 插件的 readStore **优先走 api.db**，只有没有 db 时才回落 localStorage，
     *     所以两边都塞一份，不依赖实现细节。
     */
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32',
      // 宿主没开放「标准目录」能力。
      standardPaths: null,
      preMount: `
        const saved = { saveDir: 'D:\\\\我的录像', autoSave: true }
        try { localStorage.setItem('screen_recorder:prefs', JSON.stringify(saved)) } catch {}
        try { window.__api.db.put('prefs', saved) } catch {}
      `
    })
    // 先确认偏好真的读进去了（否则后面的失败会被误判成产品缺陷）。
    const seeded = await page.evaluate(`
      const mock = window.__api.__mock
      return { stored: mock.store.get('prefs') || null }
    `)
    console.log('  预置偏好：', JSON.stringify(seeded))

    const r = await page.evaluate(RECORD_AND_STOP, 60000)
    console.log('  落盘：', JSON.stringify(r.savedFiles))
    check('宿主没给目录时，用用户配置的目录落盘',
      r.savedFiles.length === 1 && r.savedFiles[0].path.startsWith('D:\\我的录像'),
      JSON.stringify(r.savedFiles.map((f) => f.path)))

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== C. 两个目录都没有 → 如实提示，不静默丢文件 ===')
{
  const chrome = await launchChrome(10782)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32',
      standardPaths: null
    })
    const r = await page.evaluate(RECORD_AND_STOP, 60000)
    console.log('  结果页文案：', r.resultHtml)

    check('没有可用目录时不写盘（不瞎猜路径）', r.savedFiles.length === 0,
      JSON.stringify(r.savedFiles))
    check('结果页**明确说明没保存、录像还在内存里**（不能静默丢）',
      r.resultHtml.includes('未找到系统视频目录') || r.resultHtml.includes('还在内存里'),
      r.resultHtml)
    check('手动「保存录像」按钮仍然可用（给用户退路）',
      r.resultText.includes('保存录像') || r.resultText.includes('另存为'), r.resultText)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== D. macOS：目录名必须是 Movies（不是 Videos）===')
{
  const chrome = await launchChrome(10783)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'darwin',
      standardPaths: { videos: '/Users/示例/Movies' }
    })
    const r = await page.evaluate(RECORD_AND_STOP, 60000)
    console.log('  落盘：', JSON.stringify(r.savedFiles))
    check('macOS 落到 Movies 下（用 POSIX 分隔符）',
      r.savedFiles.length === 1 && r.savedFiles[0].path.startsWith('/Users/示例/Movies/录屏/'),
      JSON.stringify(r.savedFiles.map((f) => f.path)))

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== E. 自动保存失败时：如实报错并保留手动退路 ===')
{
  const chrome = await launchChrome(10784)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 90, settle: 2200,
      exposeScreenCapture: true, exposeSources: false,
      platform: 'win32',
      standardPaths: { videos: 'C:\\Users\\示例\\Videos' },
      /*
       * 模拟「授权失败」。必须在**建 mock 时**就带上：
       * bridge 在创建那一刻就把 api.file.grant 抓进了闭包，
       * 挂载后再 delete 已经晚了（踩过：那样测出来的还是成功路径）。
       */
      grantFails: true
    })
    const r = await page.evaluate(RECORD_AND_STOP, 60000)
    console.log('  结果页文案：', r.resultHtml)
    check('授权不了时不假装保存成功', r.savedFiles.length === 0, JSON.stringify(r.savedFiles))
    check('结果页如实说明自动保存失败、录像还在内存里',
      r.resultHtml.includes('自动保存失败') || r.resultHtml.includes('还在内存里'),
      r.resultHtml)
    check('失败时仍然保留手动「保存录像」入口',
      r.resultText.includes('保存录像') || r.resultText.includes('另存为'), r.resultText)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
