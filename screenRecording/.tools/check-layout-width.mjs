/*
 * 布局宽度不变量：**左侧不能把右侧配置栏挤出可视区**。
 *
 * ── 这条守的是客户端实测故障 ────────────────────────────────────────
 * 用户反馈：「左边区域的宽度没有固定，导致右边被挤出了容器」。
 *
 * 从客户端截图（1503×1118 物理 px，DPR 1.75 → 视口约 859 CSS px）反推：
 *   · 右侧配置栏左边界约在 620 CSS px（设计应为 859 − 268 = 591）；
 *   · 面板右边缘 620 + 268 = 888 > 859 → **越界约 29 CSS px**，被窗口右边缘切掉；
 *   · 「开始录制」按钮同样贴到窗口最右缘、点不全。
 * 即：**左栏比应得宽度多占了约 29px**。
 *
 * ── 本套件的能力边界（如实声明）────────────────────────────────────
 * 我在沙箱里用宿主的**真实 DOM 结构**（.plugin-page > .remote-plugin-page-host
 *   > .remote-plugin-host > .sr-root）+ **完整宿主 CSS（371KB）**反复尝试，
 * **没能复现出那 29px 的越界** —— 面板始终落在可视区内。
 * 因此这里只断言「我确实能验证的不变量」，不假装覆盖了客户端的真实成因：
 *   · 在宿主真实容器 + 真实超长窗口标题下，面板必须完整落在可视区内；
 *   · 左右两栏宽度之和必须等于容器宽度 + gap（不允许凭空多出宽度）；
 *   · 多档宽度（窄窗 / 客户端宽度 / 宽窗）下都成立。
 *
 * 客户端真实成因的定位靠 `src/lib/diagnose.js`（插件内会自行检测并在溢出时
 * 把每层的宽度/溢出/计算样式打进控制台）。
 *
 * 用法：node .tools/check-layout-width.mjs
 */
import { launchChrome, createPage } from './browser-harness.mjs'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 宿主真实容器规则（逐字抄自 app.asar 的 CSS）。 */
const HOST_RULE = '.remote-plugin-host{display:grid;min-height:0;min-width:0;height:100%;overflow:auto}'

/** 客户端截图里出现过的真实超长标题（全角标点、不可断行）。 */
const LONG_TITLES = [
  '现在全屏录制还是录制所有屏 — DeepSeek Harness 和另外 5 个页面 - 个人 - Microsoft Edge Beta',
  '● 清单写好了：HOST-API-TODO.md（已随包发布到 dist/）• Untitled-1 - Visual Studio Code'
]

/**
 * 把插件放进宿主真实容器，量右栏是否越界。
 * @param {number} port 调试端口起点
 * @param {number} width 视口宽（CSS px）
 * @param {number} height 视口高
 * @param {boolean} longTitles 是否套用真实超长标题
 */
async function measure(port, width, height, longTitles) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width, height, api: 'mock', exposeScreenCapture: true,
      defaultMode: 'window', fresh: true, maxFrames: 20, settle: 2400
    })
    const raw = await page.evaluate(`
      const st = document.createElement('style'); st.textContent = ${JSON.stringify(HOST_RULE)}
      document.head.appendChild(st)
      const srRoot = document.querySelector('.sr-root')
      const host = document.createElement('div'); host.id = 'host'; host.className = 'remote-plugin-host'
      document.body.appendChild(host); host.appendChild(srRoot)

      if (${Boolean(longTitles)}) {
        const titles = ${JSON.stringify(LONG_TITLES)}
        const names = [...document.querySelectorAll('.window-list .name')]
        names.forEach((n, i) => { if (titles[i]) n.textContent = titles[i] })
      }
      await new Promise(r => setTimeout(r, 600))

      const h = document.getElementById('host')
      const hr = h.getBoundingClientRect()
      const c = document.querySelector('.sr-content').getBoundingClientRect()
      const p = document.querySelector('.settings-panel').getBoundingClientRect()
      const start = document.querySelector('.actions .start')
      const sr = start ? start.getBoundingClientRect() : null
      return JSON.stringify({
        viewportW: window.innerWidth,
        hostW: Math.round(hr.width),
        contentW: Math.round(c.width),
        panelW: Math.round(p.width),
        panelRight: Math.round(p.right),
        overflowPx: Math.round(p.right - window.innerWidth),
        panelClipped: Math.round(p.right) > window.innerWidth + 1,
        startClipped: sr ? Math.round(sr.right) > window.innerWidth + 1 : null,
        hostScrollsX: h.scrollWidth > h.clientWidth + 1
      })
    `, 30000)
    await page.close()
    return JSON.parse(raw)
  } finally {
    chrome.kill()
  }
}

/** 一组共用断言。 */
function assertInvariants(label, m) {
  console.log(`  ${JSON.stringify(m)}`)
  check(`${label}·配置栏完整落在可视区内`, m.panelClipped === false, `overflowPx=${m.overflowPx}`)
  check(`${label}·开始录制按钮未被裁`, m.startClipped === false)
  check(`${label}·宿主容器无横向滚动`, m.hostScrollsX === false)
  // 左 + 右必须正好等于容器宽（允 2px 取整误差）：多出来就是「左侧没被约束」
  check(`${label}·左+右 = 容器宽（没有凭空多出的宽度）`,
    Math.abs((m.contentW + m.panelW) - m.hostW) <= 2,
    `${m.contentW} + ${m.panelW} = ${m.contentW + m.panelW} vs 容器 ${m.hostW}`)
}

console.log('=== A. 客户端实际宽度 859×639 + 真实超长标题 ===')
assertInvariants('859', await measure(10630, 859, 639, true))

console.log('\n=== B. 窄窗 520×600 ===')
assertInvariants('520', await measure(10631, 520, 600, true))

console.log('\n=== C. 宽窗 1200×700 ===')
assertInvariants('1200', await measure(10632, 1200, 700, true))

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
