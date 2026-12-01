// 把 icon.png 按客户端真实显示尺寸渲染出来核对（启动器磁贴 42×42、详情页 60×60）。
// 用法：node .tools/preview-icon.mjs [图标路径] [输出目录]
import { chromium } from 'file:///C:/Users/77073/AppData/Local/npm-cache/_npx/86170c4cd1c5da32/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const iconPath = resolve(process.argv[2] || 'icon.png')
const outDir = process.argv[3] || '.tools/shots'
const dataUrl = `data:image/png;base64,${readFileSync(iconPath).toString('base64')}`

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Users\\77073\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe'
})
const page = await browser.newPage({ viewport: { width: 560, height: 220 }, deviceScaleFactor: 3 })

// 三种显示方式：磁贴（cover）、详情页、深色背景
await page.setContent(`
  <body style="margin:0;background:#f5f6f8;font:13px system-ui;display:flex;gap:28px;align-items:center;padding:24px">
    <div style="text-align:center">
      <img src="${dataUrl}" style="width:42px;height:42px;object-fit:cover;border-radius:10px;display:block;margin:0 auto">
      <div style="margin-top:8px;color:#666">启动器 42×42</div>
    </div>
    <div style="text-align:center">
      <img src="${dataUrl}" style="width:60px;height:60px;object-fit:cover;border-radius:14px;display:block;margin:0 auto">
      <div style="margin-top:8px;color:#666">详情页 60×60</div>
    </div>
    <div style="text-align:center;background:#1f2430;padding:12px 16px;border-radius:12px">
      <img src="${dataUrl}" style="width:42px;height:42px;object-fit:cover;border-radius:10px;display:block;margin:0 auto">
      <div style="margin-top:8px;color:#9aa4b2">深色背景 42×42</div>
    </div>
    <div style="text-align:center">
      <img src="${dataUrl}" style="width:96px;height:96px;object-fit:cover;border-radius:20px;display:block;margin:0 auto">
      <div style="margin-top:8px;color:#666">放大 96×96</div>
    </div>
  </body>
`)
await page.screenshot({ path: `${outDir}/icon-preview.png` })
console.log(`shot ${outDir}/icon-preview.png`)
await browser.close()
