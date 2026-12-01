/*
 * 截图：区域框选完成后的「自动面板 + 红框内预览」形态。
 * 用法：node .tools/shot-region-live.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { launchChrome, createPage } from './browser-harness.mjs'

mkdirSync('.tools/shots', { recursive: true })

const chrome = await launchChrome(10750)
try {
  const page = await createPage(chrome.port, {
    width: 860, height: 580, api: 'mock', exposeScreenCapture: true,
    exposeSources: false, regionRect: { x: 0, y: 0, width: 640, height: 400 },
    defaultMode: 'region', fresh: true, maxFrames: 60, settle: 3000
  })
  await page.evaluate(`
    document.querySelector('.pick-btn').click()
    await new Promise(r => setTimeout(r, 4500))
  `, 40000)
  const png = await page.screenshot()
  writeFileSync('.tools/shots/25-region-live.png', Buffer.from(png, 'base64'))
  console.log('已保存 .tools/shots/25-region-live.png')
  await page.close()
} finally {
  chrome.kill()
}
