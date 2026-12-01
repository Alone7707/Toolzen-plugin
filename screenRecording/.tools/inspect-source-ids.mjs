/*
 * 找出宿主如何构造「屏幕源」对象（id / display_id 格式），
 * 以确认插件能否用 getAllDisplays 的信息自己拼出可用 sourceId。
 * 用法：node .tools/inspect-source-ids.mjs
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

const main = buf.subarray(
  dataStart + files.find((f) => f.path === '/out/main/index.js').offset
).toString('utf8')

// 抓取所有出现 getSources 的上下文，并打印其中「构造 source 对象」的部分
const marks = []
let i = -1
while ((i = main.indexOf('getSources', i + 1)) !== -1) marks.push(i)
console.log(`getSources 出现 ${marks.length} 次\n`)

for (const [n, idx] of marks.entries()) {
  console.log(`\n========== #${n + 1} @${idx} ==========`)
  console.log(main.slice(Math.max(0, idx - 700), idx + 700))
}
