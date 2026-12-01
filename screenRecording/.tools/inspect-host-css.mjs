/*
 * 宿主样式冲突全量扫描：列出宿主样式表里所有会命中「插件结构 class」的规则，
 * 不限 display —— padding / margin / position / width 一样能把骨架搞坏。
 *
 * 背景（本次真凶）：
 *   宿主  .app-shell.light .workspace { display:grid; grid-template-rows:82px 1fr }  ← 优先级 (0,3,0)
 *   插件  .sr-root .workspace        { display:flex; flex-direction:row }            ← 优先级 (0,2,0)
 *   宿主更高 → 插件的 workspace 变成 grid 两行，预览被压进 82px 那行、配置栏掉到下面。
 *
 * 用法：node .tools/inspect-host-css.mjs
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const ASAR = 'C:/Users/77073/AppData/Local/Programs/ToolZen/resources/app.asar'
const buf = readFileSync(ASAR)
const headerSize = buf.readUInt32LE(12)
const headerText = buf.toString('utf8', 16, 16 + headerSize)
const header = JSON.parse(headerText.slice(headerText.indexOf('{')))
const dataStart = 16 + headerSize

const files = []
/** 遍历 asar 头部收集文件。 */
function walk(node, path) {
  if (node.files) {
    for (const [key, value] of Object.entries(node.files)) walk(value, `${path}/${key}`)
    return
  }
  files.push({ path, size: node.size, offset: Number(node.offset) })
}
walk(header, '')

/** 粗略算选择器优先级 [id, class/attr/pseudo, type]。 */
function specificity(selector) {
  const ids = (selector.match(/#[\w-]+/g) || []).length
  const classes = (selector.match(/\.[\w-]+/g) || []).length
    + (selector.match(/\[[^\]]+\]/g) || []).length
    + (selector.match(/:(?!:)/g) || []).length
  const types = (selector.match(/(^|[\s>+~])([a-z][\w-]*)/gi) || []).length
  return [ids, classes, types]
}

/** 把样式表拆成 {selector, body}。 */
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

/*
 * 插件骨架用到的结构 class。
 * 这些名字都太通用（workspace / content / actions …），宿主极可能有同名规则，
 * 所以必须逐个核对优先级。
 */
const STRUCT = [
  'workspace', 'content', 'settings-panel', 'preview', 'frame', 'stage',
  'actions', 'scroll', 'app-header', 'window-list', 'region', 'result',
  'tabs', 'tab', 'capture-video', 'sr-root', 'float-bar', 'meta'
]

// 插件骨架里这些 class 写在 (0,2,0) 的选择器下（.sr-root .xxx）
const PLUGIN_SPEC = [0, 2, 0]

/** 比较优先级 a 是否 >= b。 */
const gte = (a, b) => (a[0] !== b[0] ? a[0] > b[0] : (a[1] !== b[1] ? a[1] > b[1] : a[2] >= b[2]))

// 会实质性破坏骨架的属性
const LAYOUT_PROPS = [
  'display', 'position', 'grid', 'grid-template', 'grid-template-rows', 'grid-template-columns',
  'flex', 'flex-direction', 'flex-wrap', 'width', 'height', 'min-width', 'min-height',
  'max-width', 'max-height', 'overflow', 'overflow-y', 'padding', 'margin'
]

const outDir = join(tmpdir(), 'toolzen-hostcss')
mkdirSync(outDir, { recursive: true })

let conflicts = 0

for (const file of files.filter((f) => f.path.endsWith('.css'))) {
  const css = buf.subarray(dataStart + file.offset, dataStart + file.offset + file.size).toString('utf8')
  writeFileSync(join(outDir, file.path.replace(/\//g, '_')), css)
  const rules = splitRules(css)

  for (const name of STRUCT) {
    const hits = rules.filter((r) => new RegExp(`\\.${name}(?![\\w-])`).test(r.selector))
    if (!hits.length) continue

    // 只关心「优先级 >= 插件骨架」且「带布局属性」的规则
    const dangerous = []
    for (const h of hits) {
      const spec = specificity(h.selector)
      if (!gte(spec, PLUGIN_SPEC)) continue
      const props = LAYOUT_PROPS.filter((p) => new RegExp(`(^|[;\\s])${p}\\s*:`, 'i').test(h.body))
      if (!props.length) continue
      dangerous.push({ selector: h.selector, spec, props, body: h.body, important: /!important/.test(h.body) })
    }
    if (!dangerous.length) continue

    conflicts += dangerous.length
    console.log(`\n### .${name} —— 宿主有 ${dangerous.length} 条「优先级 ≥ 插件骨架且带布局属性」的规则`)
    for (const d of dangerous.slice(0, 10)) {
      console.log(`  [${d.spec.join(',')}]${d.important ? ' !important' : ''} ${d.selector}`)
      console.log(`      影响属性：${d.props.join(', ')}`)
      const disp = /display\s*:\s*([^;]+)/.exec(d.body)
      const grid = /grid-template-rows\s*:\s*([^;]+)/.exec(d.body)
      if (disp) console.log(`      display: ${disp[1].trim()}`)
      if (grid) console.log(`      grid-template-rows: ${grid[1].trim()}`)
    }
  }
}

console.log(`\n===== 与插件骨架冲突的宿主规则共 ${conflicts} 条 =====`)
console.log('插件骨架选择器优先级：(0,2,0)（形如 .sr-root .workspace）')
console.log('凡是宿主 >= (0,2,0) 且带布局属性的同名规则，都会盖掉插件骨架。')
