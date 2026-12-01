/*
 * 关键取证：
 *   1. 宿主主进程用 desktopCapturer.getSources 时，屏幕源的 id 长什么样
 *      （决定插件能否**自己拼出** sourceId 来实现「只录指定屏幕」）；
 *   2. 渲染层交给插件的 api 对象上，到底有没有任何采集相关方法。
 *
 * 用法：node .tools/inspect-capture-detail.mjs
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

/** 读条目文本。 */
function readEntry(entry) {
  return buf.subarray(dataStart + entry.offset, dataStart + entry.offset + entry.size).toString('utf8')
}

// ---- 1. 主进程里屏幕源的用法 ----
const main = readEntry(files.find((f) => f.path === '/out/main/index.js'))
console.log('=== 主进程：screen 源相关片段 ===')
const idx = main.indexOf('screenPickCapturePrimed')
if (idx >= 0) {
  console.log(main.slice(Math.max(0, idx - 2200), idx + 900))
}

console.log('\n\n=== 主进程：是否安装 setDisplayMediaRequestHandler ===')
for (const n of ['setDisplayMediaRequestHandler', 'getDisplayMedia', 'chromeMediaSource', 'displayMediaRequestHandler']) {
  console.log(`  ${n}: ${main.includes(n) ? '★ 出现' : '未出现'}`)
}

// ---- 2. 渲染层插件 api 的完整方法列表 ----
const renderer = readEntry(files.find((f) => f.path.startsWith('/out/renderer/assets/') && f.path.endsWith('.js')))
console.log('\n\n=== 渲染层：插件 api 里出现的采集相关关键字 ===')
for (const n of ['desktopCapturer', 'getSources', 'getDisplayMediaStream', 'capture', 'MediaStream', 'getUserMedia']) {
  console.log(`  ${n}: ${renderer.includes(n) ? '★ 出现' : '未出现'}`)
}

// 找插件 api 对象的定义范围：从 screenColorPick 往前后各扩一些，列出同级键名
const anchor = renderer.indexOf('screenColorPick')
if (anchor >= 0) {
  const start = Math.max(0, anchor - 4000)
  const chunk = renderer.slice(start, anchor + 600)
  const keys = [...chunk.matchAll(/(\w+)\s*:\s*(?:async\s*)?\(/g)].map((m) => m[1])
  console.log('\n=== 该 api 对象附近出现的键名（去重）===')
  console.log([...new Set(keys)].join(', '))
}
