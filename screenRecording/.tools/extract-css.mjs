/*
 * 从 dist/index.js 里抽出被内联的 CSS，检查骨架规则是否真的进了产物。
 * 用法：node .tools/extract-css.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'

const js = readFileSync('dist/index.js', 'utf8')
const marker = 'pluginStyle.textContent = '
const i = js.indexOf(marker)
if (i < 0) throw new Error('没找到 CSS 注入点')
const start = i + marker.length

let end = start + 1
let esc = false
for (; end < js.length; end++) {
  const c = js[end]
  if (esc) { esc = false; continue }
  if (c === '\\') { esc = true; continue }
  if (c === '"') break
}
const css = JSON.parse(js.slice(start, end + 1))
writeFileSync('.tools/extracted.css', css)
console.log('CSS 长度', css.length)

/** 打印匹配的规则。 */
function show(title, re) {
  console.log(`\n=== ${title} ===`)
  let m
  let n = 0
  while ((m = re.exec(css))) { console.log(JSON.stringify(m[0])); n += 1 }
  if (!n) console.log('(无)')
}

show('.workspace 相关', /[^{}]*\.workspace[^{}]*\{[^}]*\}/g)
show('.sr-root 相关（截断 240）', /\.sr-root[^{]*\{[^}]*\}/g)
show('.frame 相关', /[^{}]*\.frame[^{}]*\{[^}]*\}/g)
show('.settings-panel 相关', /[^{}]*\.settings-panel[^{}]*\{[^}]*\}/g)
show('.window-list 相关', /[^{}]*\.window-list[^{}]*\{[^}]*\}/g)
show('.region .stage / .result .stage', /[^{}]*\.(region|result)\s+\.stage[^{}]*\{[^}]*\}/g)
show('媒体查询', /@media[^{]*\{[\s\S]{0,400}?\n\}/g)
