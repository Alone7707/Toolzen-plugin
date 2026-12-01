/*
 * 截图：在**真实客户端尺寸**（860×580，宿主 mainWindowWidth 的默认值）下，
 * 看窗口模式的两栏预览是否还够用（列表 268 + 预览剩余 ≈ 283）。
 * 用法：node .tools/shot-real-size.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { launchChrome, createPage } from './browser-harness.mjs'

mkdirSync('.tools/shots', { recursive: true })

/** 在指定模式下截一张，并回报关键几何。 */
async function shot(port, label, opts, action, file) {
  const chrome = await launchChrome(port)
  try {
    const page = await createPage(chrome.port, {
      width: 860, height: 580, api: 'mock', exposeScreenCapture: true,
      exposeSources: false, fresh: true, maxFrames: 60, settle: 2800, ...opts
    })
    const info = await page.evaluate(`
      ${action}
      const box = (sel) => {
        const el = document.querySelector(sel)
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) }
      }
      return JSON.stringify({
        list: box('.sr-window-mode .window-list'),
        preview: box('.sr-window-preview'),
        panel: box('.settings-panel'),
        content: box('.sr-content'),
        root: box('.sr-root'),
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      })
    `, 40000)
    console.log(`${label}: ${info}`)
    const png = await page.screenshot()
    writeFileSync(`.tools/shots/${file}`, Buffer.from(png, 'base64'))
    await page.close()
  } finally {
    chrome.kill()
  }
}

await shot(10760, '窗口模式(860×580)', { defaultMode: 'window' },
  `document.querySelector('.sr-window-mode .window-list .item')?.click()
   await new Promise(r => setTimeout(r, 3500))`,
  '26-window-real.png')

await shot(10761, '区域模式(860×580)', {
  defaultMode: 'region', regionRect: { x: 0, y: 0, width: 640, height: 400 }
},
  `document.querySelector('.pick-btn')?.click()
   await new Promise(r => setTimeout(r, 4000))`,
  '27-region-real.png')

console.log('已保存 .tools/shots/26-window-real.png 与 27-region-real.png')
