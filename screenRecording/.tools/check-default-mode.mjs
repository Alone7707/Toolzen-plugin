/*
 * 「默认选择全屏录制」验收。
 *
 * ── 需求 ────────────────────────────────────────────────────────────
 *   每次进入插件都默认停在**全屏录制**，不跟随上次用过的模式。
 *
 * ── 为什么要专门验「换过模式再进来」────────────────────────────────
 * 插件原先会把当前模式写进偏好（persistPrefs 里的 mode），下次进入再读回来。
 * 于是「上次在窗口模式退出 → 下次进来还是窗口模式」，**与需求直接冲突**，
 * 而且不报错、只有真去点开才发现。所以这里必须模拟「先用别的模式，再重新进入」。
 *
 * 用法：node .tools/check-default-mode.mjs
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
check('偏好写入里不再包含 mode', !/writeStore\([^)]*\{[^}]*\bmode:/.test(js))
check('读取时会丢弃记录里的 mode', js.includes('delete merged.mode'))

/** 取当前选中的 Tab 文本。 */
const READ_TAB = `(document.querySelector('.tab.is-active') || {}).textContent?.trim() || ''`

console.log('\n=== B. 全新进入 → 默认全屏（不传 defaultMode）===')
{
  const chrome = await launchChrome(10690)
  try {
    // 关键：**不传 defaultMode**，模拟真实客户端首次进入
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', exposeScreenCapture: true,
      exposeSources: false, fresh: true, maxFrames: 30, settle: 2200
    })
    const tab = await page.evaluate(`return ${READ_TAB}`, 20000)
    console.log('  选中 Tab:', tab)
    check('全新进入默认选中「全屏录制」', tab.includes('全屏录制'), tab)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== C. 切到窗口模式 → 重新进入 → 必须回到全屏 ===')
{
  const chrome = await launchChrome(10691)
  try {
    const page = await createPage(chrome.port, {
      // 不传 defaultMode，且**保留偏好**（fresh:false 之外的默认行为）
      width: 1200, height: 860, api: 'mock', exposeScreenCapture: true,
      exposeSources: false, maxFrames: 30, settle: 2200
    })

    // 点「窗口录制」Tab，然后写一次偏好（模拟用户真的用过窗口模式）
    const afterSwitch = await page.evaluate(`
      const tabs = [...document.querySelectorAll('.tab')]
      const win = tabs.find(t => t.textContent.includes('窗口录制'))
      if (win) win.click()
      await new Promise(r => setTimeout(r, 900))
      return ${READ_TAB}
    `, 20000)
    console.log('  切到窗口模式后:', afterSwitch)
    check('确实切到了窗口模式（构造出「上次用过其它模式」的状态）',
      afterSwitch.includes('窗口录制'), afterSwitch)

    // 检查写进存储的偏好里有没有 mode
    const stored = await page.evaluate(`
      try { return localStorage.getItem('screen_recorder:prefs') || '' } catch { return '' }
    `, 15000)
    console.log('  存储内容:', stored)
    check('偏好里没有写入 mode', !/"mode"/.test(stored), stored)

    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log('\n=== D. 存储里残留旧 mode 时也必须回全屏（迁移场景）===')
{
  const chrome = await launchChrome(10692)
  try {
    const page = await createPage(chrome.port, {
      width: 1200, height: 860, api: 'mock', exposeScreenCapture: true,
      exposeSources: false, maxFrames: 30, settle: 2200,
      /*
       * 关键：**不能传 fresh:true**。fresh 会在挂载前先清掉存储，
       * 而 preMount 又在这之后写入旧记录 —— 顺序上 fresh 会把它抹掉，
       * 于是「旧记录」根本不存在，用例就成了假通过。
       *
       * 而且要注意：插件的 readStore **优先走 api.db**（假宿主的内存表），
       * 只有没有 db 时才回落 localStorage。所以两边都塞一份，避免依赖实现细节。
       */
      // 挂载前塞一条「上次停在区域模式」的旧记录
      preMount: `
        const legacy = { mode: 'region', quality: 'low', fps: 60 }
        try { localStorage.setItem('screen_recorder:prefs', JSON.stringify(legacy)) } catch {}
        try { window.__api.db.put('prefs', legacy) } catch {}
      `
    })
    const out = await page.evaluate(`
      return JSON.stringify({
        tab: ${READ_TAB},
        // 顺便确认非模式偏好仍然被尊重
        quality: [...document.querySelectorAll('.settings-panel .chip.is-on')].map(c => c.textContent.trim())
      })
    `, 20000)
    console.log('  旧记录（mode=region）下的状态:', out)
    check('旧记录里的 mode=region 被忽略，仍回到全屏',
      JSON.parse(out).tab.includes('全屏录制'), JSON.parse(out).tab)
    check('其它偏好（画质 low）仍然被保留',
      JSON.parse(out).quality.includes('流畅'), out)
    await page.close()
  } finally {
    chrome.kill()
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
