/*
 * 用「宿主真实冲突规则」复现客户端故障，并验证修复。
 *
 * 之前只模拟了 scoped 失效，方向错了。真凶是宿主样式表里
 *   .app-shell.light .workspace { display:grid; grid-template-rows:82px 1fr }  ← (0,3,0)
 * 压过了插件的 .sr-root .workspace { display:flex; flex-direction:row }        ← (0,2,0)
 *
 * 本脚本把宿主那几条规则**原样注入**页面，再看插件骨架是否还成立。
 * 用法：node .tools/check-host-collision.mjs
 */
import { launchChrome, createPage } from './browser-harness.mjs'

const WIDTH = 1398
const HEIGHT = 950

/*
 * 从宿主 app.asar 里抄出来的真实规则（只保留与 .workspace 相关的部分）。
 * 这些是「未修复时」必然盖掉插件骨架的那几条。
 */
const HOST_RULES = `
  .app-shell { display: flex; flex-direction: column; height: 100vh; }
  .workspace {
    display: grid;
    grid-template-rows: 86px 1fr;
    min-width: 0;
    background: #0d1114;
  }
  .app-shell.light .workspace {
    grid-template-rows: 82px 1fr;
    background: #f7f6f3;
  }
  .app-shell.light .workspace {
    display: grid;
    grid-template-rows: 76px 1fr;
    width: 100%;
    height: 100%;
    min-width: 0;
    overflow: hidden;
  }
  .app-shell .workspace.plugin-active { grid-template-rows: auto minmax(0, 1fr); }
  .workspace.personal-center-active { position: relative; grid-template-rows: minmax(0, 1fr); }
`

const MEASURE = `
  const box = (sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      x: Math.round(r.x), y: Math.round(r.y),
      w: Math.round(r.width), h: Math.round(r.height),
      display: cs.display, dir: cs.flexDirection, rows: cs.gridTemplateRows
    }
  }
  return {
    docScrollH: document.documentElement.scrollHeight,
    docScrollW: document.documentElement.scrollWidth,
    // 插件已把工作区改名为 .sr-workspace，宿主只认得 .workspace，因此互不干扰。
    workspace: box('.sr-workspace'),
    /*
     * 只统计**插件内部**是否还有通用名 workspace。
     * 不能查整页：本脚本为了复刻真实挂载环境，自己就注入了一个宿主用的
     * 同名外壳，全页计数会把它算进来（第一版就是这么误报的）。
     */
    strayWorkspace: document.querySelectorAll('.sr-root .workspace').length,
    content: box('.sr-content'),
    frame: box('.frame'),
    settings: box('.settings-panel')
  }
`

/** 跑一次：withHostCss 决定是否注入宿主冲突规则。 */
async function run(port, withHostCss) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(port, {
      width: WIDTH,
      height: HEIGHT,
      api: 'mock',
      stripSources: true,
      fresh: true,
      maxFrames: 30,
      settle: 2200
    })

    if (withHostCss) {
      // 把宿主页面的外壳结构 + 样式注入，复刻真实挂载环境
      await page.evaluate(`
        document.body.classList.add('app-shell-wrap')
        const shell = document.createElement('div')
        shell.className = 'app-shell light'
        const ws = document.createElement('div')
        ws.className = 'workspace plugin-active'
        const style = document.createElement('style')
        style.textContent = ${JSON.stringify(HOST_RULES)}
        document.head.appendChild(style)
        // 把 #app 塞进宿主的 .workspace 里，与真实挂载一致
        document.body.appendChild(shell)
        shell.appendChild(ws)
        ws.appendChild(document.getElementById('app'))
        return 'host-shell-injected'
      `)
      // 视口尺寸变化后重新量一次，让布局稳定
      await new Promise((r) => setTimeout(r, 600))
    }

    const data = await page.evaluate(MEASURE, 15000)
    await page.close()
    return data
  } finally {
    chrome.kill()
  }
}

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 骨架是否成立。 */
function evaluateSkeleton(tag, d) {
  const wsOk = d.workspace && d.workspace.display === 'flex' && d.workspace.dir === 'row'
  const sideBySide = Boolean(d.content && d.settings
    && d.settings.x >= d.content.x + d.content.w - 2
    && Math.abs(d.settings.y - d.content.y) <= 4)
  const frameOk = Boolean(d.frame && d.frame.h >= 150 && d.frame.w / Math.max(1, d.frame.h) < 3)

  console.log(`${tag}：`, JSON.stringify(d))
  check(`${tag}：workspace 是横向 flex`, wsOk,
    d.workspace ? `display=${d.workspace.display} dir=${d.workspace.dir} rows=${d.workspace.rows}` : '缺少 .sr-workspace')
  check(`${tag}：插件不再使用通用名 .workspace`, d.strayWorkspace === 0, `页面上 .workspace 元素数=${d.strayWorkspace}`)
  check(`${tag}：配置栏在预览右侧`, sideBySide,
    d.content && d.settings ? `content x=${d.content.x} w=${d.content.w} / settings x=${d.settings.x} y=${d.settings.y}` : '缺少元素')
  check(`${tag}：预览未被压扁`, frameOk,
    d.frame ? `${d.frame.w}×${d.frame.h}` : '缺少 .frame')
  check(`${tag}：无纵向溢出`, d.docScrollH <= HEIGHT, `文档高=${d.docScrollH} 视口=${HEIGHT}`)
}

console.log('=== 无宿主样式（对照）===')
evaluateSkeleton('对照', await run(10120, false))

console.log('\n=== 注入宿主真实的 .workspace 冲突规则 ===')
evaluateSkeleton('冲突', await run(10121, true))

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
