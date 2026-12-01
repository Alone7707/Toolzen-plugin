/*
 * 冲突全量核对：把插件产物里的**所有** class 抽出来，逐个到宿主样式表里找
 * 「会盖掉插件样式」的规则，给出确切的冲突清单。
 *
 * 判定：宿主规则优先级 >= 插件同一 class 的最高优先级，且设置了布局属性。
 *
 * 用法：node .tools/check-css-collisions.mjs
 */
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

// ---- 1. 抽出插件内联 CSS ----
const pluginJs = readFileSync('dist/index.js', 'utf8')
const marker = 'pluginStyle.textContent = '
const at = pluginJs.indexOf(marker)
if (at < 0) throw new Error('没找到插件 CSS 注入点')
let end = at + marker.length + 1
let esc = false
for (; end < pluginJs.length; end++) {
  const c = pluginJs[end]
  if (esc) { esc = false; continue }
  if (c === '\\') { esc = true; continue }
  if (c === '"') break
}
const pluginCss = JSON.parse(pluginJs.slice(at + marker.length, end + 1))

/** 粗略算选择器优先级 [id, class/attr/pseudo, type]。 */
function specificity(selector) {
  const ids = (selector.match(/#[\w-]+/g) || []).length
  const classes = (selector.match(/\.[\w-]+/g) || []).length
    + (selector.match(/\[[^\]]+\]/g) || []).length
    + (selector.match(/:(?!:)/g) || []).length
  const types = (selector.match(/(^|[\s>+~])([a-z][\w-]*)/gi) || []).length
  return [ids, classes, types]
}

/** 拆规则（忽略 @media 嵌套，够用）。 */
function splitRules(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const out = []
  const re = /([^{}]+)\{([^{}]*)\}/g
  let m
  while ((m = re.exec(clean))) {
    const body = m[2].trim()
    if (!body) continue
    for (const sel of m[1].split(',')) out.push({ selector: sel.trim(), body })
  }
  return out
}

const gte = (a, b) => (a[0] !== b[0] ? a[0] > b[0] : (a[1] !== b[1] ? a[1] > b[1] : a[2] >= b[2]))

const LAYOUT_PROPS = [
  'display', 'position', 'grid', 'grid-template', 'grid-template-rows', 'grid-template-columns',
  'flex', 'flex-direction', 'flex-wrap', 'width', 'height', 'min-width', 'min-height',
  'max-width', 'max-height', 'overflow', 'overflow-y', 'padding', 'margin', 'inset', 'z-index'
]

// ---- 2. 插件里每个 class 的最高优先级 ----
const pluginRules = splitRules(pluginCss)
const pluginClassSpec = new Map()
for (const r of pluginRules) {
  for (const cls of r.selector.match(/\.[\w-]+/g) || []) {
    const name = cls.slice(1)
    const spec = specificity(r.selector)
    const prev = pluginClassSpec.get(name)
    if (!prev || gte(spec, prev)) pluginClassSpec.set(name, spec)
  }
}
console.log(`插件 CSS：${pluginRules.length} 条规则，${pluginClassSpec.size} 个 class\n`)

// ---- 3. 宿主样式表 ----
const ASAR = 'C:/Users/77073/AppData/Local/Programs/ToolZen/resources/app.asar'
if (!existsSync(ASAR)) {
  console.log('未找到宿主 app.asar，跳过冲突核对')
  process.exit(0)
}
const buf = readFileSync(ASAR)
const headerSize = buf.readUInt32LE(12)
const headerText = buf.toString('utf8', 16, 16 + headerSize)
const header = JSON.parse(headerText.slice(headerText.indexOf('{')))
const dataStart = 16 + headerSize

const hostFiles = []
/** 遍历 asar。 */
function walk(node, path) {
  if (node.files) {
    for (const [key, value] of Object.entries(node.files)) walk(value, `${path}/${key}`)
    return
  }
  hostFiles.push({ path, size: node.size, offset: Number(node.offset) })
}
walk(header, '')

const outDir = join(tmpdir(), 'toolzen-hostcss')
mkdirSync(outDir, { recursive: true })

const hostRules = []
for (const file of hostFiles.filter((f) => f.path.endsWith('.css'))) {
  const css = buf.subarray(dataStart + file.offset, dataStart + file.offset + file.size).toString('utf8')
  writeFileSync(join(outDir, file.path.replace(/\//g, '_')), css)
  hostRules.push(...splitRules(css))
}
console.log(`宿主 CSS：${hostRules.length} 条规则\n`)

// ---- 4. 逐 class 找冲突 ----
const collisions = []
for (const [name, pluginSpec] of pluginClassSpec) {
  // 插件里已经带唯一前缀的（sr- / ui-）不必查
  if (name.startsWith('sr-') || name.startsWith('ui-')) continue
  const re = new RegExp(`\\.${name}(?![\\w-])`)
  const hits = hostRules.filter((r) => re.test(r.selector))
  if (!hits.length) continue

  const dangerous = []
  for (const h of hits) {
    const spec = specificity(h.selector)
    const important = /!important/.test(h.body)
    // 宿主更高优先级，或同优先级但靠 !important
    if (!gte(spec, pluginSpec) && !important) continue
    const props = LAYOUT_PROPS.filter((p) => new RegExp(`(^|[;\\s])${p}\\s*:`, 'i').test(h.body))
    if (!props.length && !important) continue
    dangerous.push({ selector: h.selector, spec, props, important, body: h.body })
  }
  if (dangerous.length) collisions.push({ name, pluginSpec, dangerous })
}

collisions.sort((a, b) => b.dangerous.length - a.dangerous.length)

console.log('===== 有冲突的 class =====')
for (const c of collisions) {
  console.log(`\n### .${c.name}（插件最高优先级 ${c.pluginSpec.join(',')}）—— ${c.dangerous.length} 条冲突`)
  for (const d of c.dangerous.slice(0, 6)) {
    const disp = /display\s*:\s*([^;]+)/.exec(d.body)
    console.log(`  [${d.spec.join(',')}]${d.important ? ' !important' : ''} ${d.selector}${disp ? ` → display:${disp[1].trim()}` : ''}`)
    console.log(`      布局属性：${d.props.slice(0, 8).join(', ')}`)
  }
}

console.log(`\n===== 汇总：${collisions.length} 个 class 与宿主冲突 =====`)
console.log(collisions.map((c) => `.${c.name}(${c.dangerous.length})`).join('  '))
