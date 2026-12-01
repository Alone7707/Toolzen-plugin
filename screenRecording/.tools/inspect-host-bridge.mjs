/*
 * 列出宿主 preload 真正暴露给插件的能力（IPC 通道），
 * 用来确认「插件能不能枚举屏幕」。
 * 用法：node .tools/inspect-host-bridge.mjs
 */
import { readFileSync } from 'node:fs'

const ASAR = 'C:/Users/77073/AppData/Local/Programs/ToolZen/resources/app.asar'
const buf = readFileSync(ASAR)
const headerSize = buf.readUInt32LE(12)
const headerText = buf.toString('utf8', 16, 16 + headerSize)
const header = JSON.parse(headerText.slice(headerText.indexOf('{')))
const dataStart = 16 + headerSize

const files = []
/** 遍历 asar。 */
function walk(node, path) {
  if (node.files) {
    for (const [key, value] of Object.entries(node.files)) walk(value, `${path}/${key}`)
    return
  }
  files.push({ path, size: node.size, offset: Number(node.offset) })
}
walk(header, '')

/** 读出条目文本。 */
function readEntry(entry) {
  return buf.subarray(dataStart + entry.offset, dataStart + entry.offset + entry.size).toString('utf8')
}

const preload = files.find((f) => f.path === '/out/preload/index.js')
const text = readEntry(preload)

const channels = [...new Set([...text.matchAll(/invoke\("([^"]+)"/g)].map((m) => m[1]))].sort()
console.log(`preload 暴露的 IPC 通道（${channels.length} 个）：`)
for (const c of channels) console.log(`  ${c}`)

console.log('\n=== 与「采集 / 屏幕」相关的通道 ===')
for (const c of channels) {
  if (/screen|capture|display|desktop|record/i.test(c)) console.log(`  ★ ${c}`)
}

console.log('\n=== 是否暴露 getSources / 采集流 ===')
for (const needle of ['getSources', 'desktopCapturer', 'getDisplayMedia', 'captureStream', 'setDisplayMediaRequestHandler']) {
  console.log(`  ${needle}: ${text.includes(needle) ? '出现' : '未出现'}`)
}

// 再看渲染层给插件 api 对象挂了什么
const renderer = files.find((f) => f.path.startsWith('/out/renderer/assets/') && f.path.endsWith('.js'))
const rtext = readEntry(renderer)
console.log('\n=== 渲染层插件 api 里 screen 相关方法 ===')
const m = rtext.match(/screenColorPick[\s\S]{0,400}/)
if (m) console.log(m[0].replace(/\s+/g, ' ').slice(0, 400))
