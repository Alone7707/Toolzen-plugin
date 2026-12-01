/*
 * 确认插件自有的唯一前缀 class（sr-* / ui-*）在宿主样式表里**没有**同名规则，
 * 为「把通用名换成 sr- 前缀」这个修法提供依据。
 * 用法：node .tools/check-unique-prefix.mjs
 */
import { readFileSync, existsSync } from 'node:fs'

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

let hostCss = ''
for (const f of files.filter((x) => x.path.endsWith('.css'))) {
  hostCss += buf.subarray(dataStart + f.offset, dataStart + f.offset + f.size).toString('utf8')
}

// 插件里实际用到的 sr-* / ui-* class
const pluginJs = readFileSync('dist/index.js', 'utf8')
const names = [...new Set((pluginJs.match(/\.(sr-[\w-]+|ui-[\w-]+)/g) || []).map((s) => s.slice(1)))]
names.sort()

console.log(`插件自有前缀 class 共 ${names.length} 个；检查宿主样式表是否占用：\n`)
let bad = 0
for (const name of names) {
  const hit = new RegExp(`\\.${name}(?![\\w-])`).test(hostCss)
  if (hit) { bad += 1; console.log(`  冲突  .${name}`) }
}
console.log(bad === 0
  ? `\n结论：${names.length} 个 sr-/ui- 前缀 class 在宿主样式表里全部未被占用 → 用它们做骨架选择器是安全的。`
  : `\n结论：有 ${bad} 个前缀 class 仍与宿主冲突，需要改名。`)
console.log('\n抽样：', names.slice(0, 12).join(', '))
