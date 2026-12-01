/*
 * 第 ④ 条后半段的验收：「窗口 / 区域模式开始录制时界面没被隐藏」。
 *
 * 用户截图里那个窗口有 win 风格的 − □ × 和标题「屏幕录制」，内容区一片空白，
 * 底部一行「录像控制器已浮在桌面最上层…」—— 那是宿主把插件页放进
 * **独立窗口**（`api.getWindowType() === 'detach'`，用户双击插件顶栏即分离）后的样子。
 *
 * 根因：插件原先只调 `hideMainWindowKeepAlive()`，它按定义只收**主窗体**。
 * 独立窗口是另一个 BrowserWindow，于是插件自己的界面纹丝不动地留在屏幕上 ——
 * 用户看到的就是「开始录制后冒出一个带标题栏的空白窗口」。
 *
 * 修法：按当前窗口类型分派 —— 独立窗口用 minimizePluginWindow 收起，
 * 录完用 enterPluginWindow（宿主内部 restore + show）恢复。
 *
 * 这个自检必须在 windowType='detach' 下跑，主窗体那一套断言看不见这个缺陷。
 *
 * 用法：node .tools/check-self-window-hide.mjs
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
check('按窗口类型分派收起（hideSelfWindow）', js.includes('hideSelfWindow'))
check('认得出独立插件窗口（detach）', js.includes('minimizePluginWindow'))
check('录完能恢复独立窗口（enterPluginWindow）', js.includes('enterPluginWindow'))
check('恢复了插件编码（恢复时按 code 定位窗口）', js.includes('getPluginInfo'))

/** 跑一遍「开始录制 → 结束」，取两种窗口类型下的窗口调用。 */
async function run(windowType, port, opts = {}) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2500,
      exposeScreenCapture: true, exposeSources: false,
      windowType,
      ...opts
    })

    const started = await page.evaluate(`
      const start = document.querySelector('.actions .start') || document.querySelector('.float-start')
      if (!start) return { ok: false, reason: '没找到开始按钮' }
      start.click()
      await new Promise(r => setTimeout(r, 7000))
      const api = window.__api
      return {
        ok: true,
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        windowCalls: api.__mock.windowCalls.slice(),
        holdCalls: api.__mock.holdCalls.slice(),
        selfWindowCalls: api.__mock.selfWindowCalls.slice()
      }
    `, 40000)
    console.log(`  [${windowType}] 开始录制后：`, JSON.stringify(started))

    const stopped = await page.evaluate(`
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      await new Promise(r => setTimeout(r, 4000))
      const api = window.__api
      return {
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        windowCalls: api.__mock.windowCalls.slice(),
        holdCalls: api.__mock.holdCalls.slice(),
        selfWindowCalls: api.__mock.selfWindowCalls.slice()
      }
    `, 40000)
    console.log(`  [${windowType}] 结束录制后：`, JSON.stringify(stopped))

    await page.close()
    return { started, stopped }
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 独立窗口（用户截图里那种）：必须收起自己、录完再回来 ===')
{
  const { started, stopped } = await run('detach', 10720)

  check('录制确实开始了', started.ok === true && started.stage === 'recording', `stage=${started.stage}`)
  check('独立窗口模式下收起了**自己所在的窗口**（minimizePluginWindow）',
    started.selfWindowCalls.includes('minimize-self'),
    JSON.stringify(started.selfWindowCalls))
  check('独立窗口模式下没有误调「收主窗体」',
    !started.windowCalls.some((c) => c.startsWith('hide')),
    JSON.stringify(started.windowCalls))
  check('收起时同时申请了会话持有（不被 30s 重置卸载）',
    started.holdCalls.includes(true), JSON.stringify(started.holdCalls))

  check('结束后恢复了独立窗口（enterPluginWindow）',
    stopped.selfWindowCalls.some((c) => c && c.type === 'restore-self'),
    JSON.stringify(stopped.selfWindowCalls))
  check('恢复时带上了本插件编码（否则定位不到窗口）',
    stopped.selfWindowCalls.some((c) => c && c.type === 'restore-self' && c.pluginCode === 'screen_recorder'),
    JSON.stringify(stopped.selfWindowCalls))
  check('结束后释放了会话持有', stopped.holdCalls.includes(false), JSON.stringify(stopped.holdCalls))
  check('结束后回到结果页或待录制',
    stopped.stage === 'result' || stopped.stage === 'idle', `stage=${stopped.stage}`)
  check('「收起」与「恢复」成对出现',
    stopped.selfWindowCalls.filter((c) => c === 'minimize-self').length
      === stopped.selfWindowCalls.filter((c) => c && c.type === 'restore-self').length,
    JSON.stringify(stopped.selfWindowCalls))
}

console.log('\n=== C. 主窗体：仍然走原来的 hideMainWindowKeepAlive（不能回归）===')
{
  const { started, stopped } = await run('main', 10721)

  check('主窗体模式下收起了主窗口',
    started.windowCalls.some((c) => c.startsWith('hide')),
    JSON.stringify(started.windowCalls))
  check('主窗体模式下没有误调「最小化独立窗口」',
    started.selfWindowCalls.length === 0, JSON.stringify(started.selfWindowCalls))
  check('主窗体模式下结束会显示窗口回来',
    stopped.windowCalls.includes('show'), JSON.stringify(stopped.windowCalls))
  check('主窗体模式下「收起」与「显示」成对',
    stopped.windowCalls.filter((c) => c.startsWith('hide')).length
      === stopped.windowCalls.filter((c) => c === 'show').length,
    JSON.stringify(stopped.windowCalls))
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
