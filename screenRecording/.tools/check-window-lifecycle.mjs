/*
 * 录制期窗口生命周期验收：「收起窗口，但别重置我；结束后才解除」。
 *
 * ── 需求（来自文档 window.html 的 hideMainWindowKeepAlive）────────────────
 *   · 开始录屏时**收起主窗口**（窗口本身不该被录进去、也不该挡着用户操作）；
 *   · 收起后**不要**按会话重置时间（默认 30s）把插件页卸掉 —— 否则录制会在
 *     30 秒后被静默中断；
 *   · **结束录制才解除**这个持有，并把窗口显示回来。
 *
 * ── 为什么必须验「成对」──────────────────────────────────────────────
 * 宿主主窗口设了 `skipTaskbar: true`，收起后**任务栏里没有图标**：
 *   · 只收起不显示 → 用户再也找不回窗口（等于把窗口弄丢）；
 *   · 只 hold 不释放 → 宿主从此不再重置这个插件页。
 * 两者都不会报错，只能靠断言钉住。
 *
 * 用法：node .tools/check-window-lifecycle.mjs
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
check('使用宿主的一体化接口 hideMainWindowKeepAlive', js.includes('hideMainWindowKeepAlive'))
check('结束后会把窗口显示回来（showMainWindow）', js.includes('showMainWindow'))
check('收窗口前先注册全局 F10（唯一结束手段）', js.includes('registerGlobalStop'))
check('注册失败时降级为收缩窗口而非收起（setExpendHeight）', js.includes('setExpendHeight'))
check('插件退出也会释放持有', js.includes('releaseSessionHold'))

/** 跑一个「开始录制 → 结束」的完整流程，取窗口调用序列。 */
async function runLifecycle(port, opts = {}) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', defaultMode: 'fullscreen',
      fresh: true, maxFrames: 40, settle: 2500, ...opts
    })

    // ---- 开始录制（全屏模式有倒计时，等它走完）----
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
        holdCalls: api.__mock.holdCalls.slice()
      }
    `, 40000)
    console.log('  开始录制后：', JSON.stringify(started))

    // ---- 结束录制（F10 走窗口内 keydown）----
    const stopped = await page.evaluate(`
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }))
      await new Promise(r => setTimeout(r, 3500))
      const api = window.__api
      return {
        stage: document.querySelector('.sr-root')?.dataset.stage || '',
        windowCalls: api.__mock.windowCalls.slice(),
        holdCalls: api.__mock.holdCalls.slice()
      }
    `, 30000)
    console.log('  结束录制后：', JSON.stringify(stopped))

    await page.close()
    return { started, stopped }
  } finally {
    chrome.kill()
  }
}

console.log('\n=== B. 完整生命周期：收起 → 保持 → 结束才解除 ===')
const { started, stopped } = await runLifecycle(10650, { exposeScreenCapture: true, exposeSources: false })

check('录制确实开始了', started.ok === true && started.stage === 'recording', `stage=${started.stage}`)
check('开始录制时收起了窗口',
  started.windowCalls.some((c) => c.startsWith('hide')),
  JSON.stringify(started.windowCalls))
check('收起时同时申请了会话持有（不被 30s 重置卸载）',
  started.holdCalls.includes(true),
  JSON.stringify(started.holdCalls))
check('录制期间窗口保持收起（没有中途 show 回来）',
  !started.windowCalls.includes('show'),
  JSON.stringify(started.windowCalls))

check('结束后释放了会话持有',
  stopped.holdCalls.includes(false),
  JSON.stringify(stopped.holdCalls))
check('结束后把窗口显示回来了（否则任务栏里找不回）',
  stopped.windowCalls.includes('show'),
  JSON.stringify(stopped.windowCalls))
check('「收起」与「显示」成对出现',
  stopped.windowCalls.filter((c) => c.startsWith('hide')).length
    === stopped.windowCalls.filter((c) => c === 'show').length,
  JSON.stringify(stopped.windowCalls))
check('结束后回到结果页或待录制（没有卡在录制中）',
  stopped.stage === 'result' || stopped.stage === 'idle',
  `stage=${stopped.stage}`)

console.log('\n=== C. 降级：宿主没有一体化接口时仍要成对 ===')
const legacy = await runLifecycle(10651, { exposeScreenCapture: false, exposeSources: false })
check('无 screen:capture 时也能收起窗口',
  legacy.started.windowCalls.some((c) => c.startsWith('hide')),
  JSON.stringify(legacy.started.windowCalls))
check('无 screen:capture 时仍保持会话（该接口不需要权限）',
  legacy.started.holdCalls.includes(true),
  JSON.stringify(legacy.started.holdCalls))
check('无 screen:capture 时结束也会显示窗口',
  legacy.stopped.windowCalls.includes('show'),
  JSON.stringify(legacy.stopped.windowCalls))

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
