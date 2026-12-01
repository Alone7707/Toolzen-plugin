// 清单自检：按 docs/manifest.md 的字段限制离线校验 manifest.json。
import { readFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'

const manifest = JSON.parse(await readFile('manifest.json', 'utf8'))
const dist = JSON.parse(await readFile('dist/manifest.json', 'utf8'))

let failed = 0
let passed = 0

/** 断言。 */
function ok(condition, label, detail = '') {
  if (condition) {
    passed += 1
    return
  }
  failed += 1
  console.log(`✗ ${label}${detail ? `  → ${detail}` : ''}`)
}

/** 字符串长度检查。 */
function len(value) {
  return typeof value === 'string' ? [...value].length : -1
}

/** 读 PNG 尺寸（只解析 IHDR，够用且不引依赖）。 */
function readIconSize(path) {
  try {
    const buffer = readFileSync(path)
    if (buffer.length < 24 || buffer.readUInt32BE(0) !== 0x89504e47) return null
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
  } catch {
    return null
  }
}

const CATEGORIES = ['开发工具', '效率办公', '媒体处理', '系统工具']
const PERMISSIONS = ['clipboard:read', 'clipboard:write', 'network:fetch', 'file:dialog', 'file:read', 'file:write']
const MATCH_TYPES = ['json', 'regex', 'url', 'timestamp', 'color', 'image', 'file']
// 文件能力相关：插件实际用到的接口 → 必须声明的权限
const FILE_API_PERMISSIONS = {
  readClipboardFiles: 'clipboard:read',
  'file.scan': 'file:read',
  'file.exists': 'file:read',
  'file.reveal': 'file:read',
  'file.grant': 'file:write',
  'file.rename': 'file:write'
}

// ---- 必填与基础字段 ----
ok(/^[a-z][a-z0-9_]{1,49}$/.test(manifest.code), 'code 是合法 snake_case', manifest.code)
ok(len(manifest.name) >= 1 && len(manifest.name) <= 50, 'name 长度 1–50')
ok(/^\d+\.\d+\.\d+$/.test(manifest.version), 'version 三段式', manifest.version)
ok(len(manifest.description) >= 1 && len(manifest.description) <= 500, 'description 长度 1–500')
ok(len(manifest.author) >= 1 && len(manifest.author) <= 50, 'author 长度 1–50')
ok(manifest.runtime === 'vue', 'runtime 只能是 vue')
ok(CATEGORIES.includes(manifest.category), 'category 在允许的分类里', manifest.category)
ok(/\.(js|mjs)$/.test(manifest.entry) && !manifest.entry.includes('..'), 'entry 是包内 js 路径')
ok(existsSync(`dist/${manifest.entry}`), 'entry 文件确实存在于 dist', manifest.entry)
// icon 支持三种写法：字符/emoji（≤8 字符）、包内相对图片路径、http(s) 外链。
// 声明包内路径时必须真的打进 dist，否则客户端会退回默认图标 ◆。
const ICON_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico']
const iconIsImagePath = ICON_EXTENSIONS.some((ext) => manifest.icon.toLowerCase().endsWith(ext))
if (iconIsImagePath) {
  ok(!manifest.icon.includes('..') && !manifest.icon.startsWith('/'), 'icon 是包内相对路径', manifest.icon)
  ok(len(manifest.icon) <= 300, 'icon 路径 ≤300 字符')
  ok(existsSync(`dist/${manifest.icon}`), 'icon 图片确实存在于 dist', manifest.icon)
  // 正方形才不会被 object-fit: cover 裁掉内容。
  const iconSize = readIconSize(`dist/${manifest.icon}`)
  ok(iconSize && iconSize.width === iconSize.height, 'icon 是正方形', iconSize ? `${iconSize.width}×${iconSize.height}` : '无法读取')
} else if (/^https?:\/\//.test(manifest.icon)) {
  ok(len(manifest.icon) <= 300, 'icon 外链 ≤300 字符')
} else {
  ok(!/\//.test(manifest.icon) && len(manifest.icon) <= 8, 'icon 是字符/emoji 且 ≤8 字符', manifest.icon)
}

// ---- 关键词与权限 ----
ok(manifest.keywords.length <= 10 && manifest.keywords.every((item) => len(item) <= 30), 'keywords ≤10 项且每项 ≤30 字符')
ok(manifest.tags.length <= 10 && manifest.tags.every((item) => len(item) <= 30), 'tags ≤10 项且每项 ≤30 字符')
ok(manifest.permissions.every((item) => PERMISSIONS.includes(item)), 'permissions 全部在白名单内', manifest.permissions.join(','))
// 插件用到的文件能力必须声明对应权限，声明与实际行为要一致。
const declared = new Set(manifest.permissions)
for (const [api, permission] of Object.entries(FILE_API_PERMISSIONS)) {
  ok(declared.has(permission), `用到 ${api} 就声明了 ${permission}`)
}
ok(declared.has('file:read') && declared.has('file:write'), '文件读写权限都已声明')
// 文件识别声明：matchType: "file" 或 cmds: [{ type: "file" }] 至少要有一个。
const hasFileRule = manifest.clipboardRules.some((rule) => rule.matchType === 'file')
const hasFileCmd = manifest.features.some((feature) => (feature.cmds || []).some((cmd) => typeof cmd === 'object' && cmd.type === 'file'))
ok(hasFileRule || hasFileCmd, '声明了剪贴板文件识别（matchType: "file" 或 file 指令）', `matchType=${hasFileRule} cmds=${hasFileCmd}`)
// matchType 为 file 的规则不需要 regex。
for (const rule of manifest.clipboardRules.filter((item) => item.matchType === 'file')) {
  ok(!rule.regex, 'file 类型的规则不写 regex')
}

// ---- features / cmds ----
ok(manifest.features.length <= 12, 'features ≤12 项')
for (const feature of manifest.features) {
  ok(len(feature.name) >= 1 && len(feature.name) <= 30, `feature(${feature.code}) name 1–30`)
  ok(!feature.description || len(feature.description) <= 100, `feature(${feature.code}) description ≤100`)
  ok(!feature.code || /^[a-zA-Z][a-zA-Z0-9_-]{0,29}$/.test(feature.code), `feature(${feature.code}) code 合法`)
  ok((feature.cmds || []).length <= 12, `feature(${feature.code}) cmds ≤12 条`)
  for (const cmd of feature.cmds || []) {
    if (typeof cmd === 'string') {
      ok(len(cmd) <= 30, `cmds 字符串 ≤30 字符`, cmd)
      continue
    }
    ok(['regex', 'over', 'img', 'file'].includes(cmd.type), `cmds 对象类型合法`, cmd.type)
    if (cmd.type === 'regex') {
      ok(len(cmd.match) <= 300, 'cmds 正则 ≤300 字符', `${len(cmd.match)} 字符`)
      ok(canCompile(cmd.match, cmd.flags), 'cmds 正则可编译')
    }
  }
}

// ---- clipboardRules ----
ok(manifest.clipboardRules.length <= 8, 'clipboardRules ≤8 条')
for (const rule of manifest.clipboardRules) {
  ok(!rule.name || len(rule.name) <= 30, 'clipboardRule name ≤30')
  ok(!rule.pattern || len(rule.pattern) <= 200, 'clipboardRule pattern ≤200')
  ok(!rule.example || len(rule.example) <= 200, 'clipboardRule example ≤200')
  ok(!rule.action || len(rule.action) <= 200, 'clipboardRule action ≤200')
  ok(MATCH_TYPES.includes(rule.matchType), 'clipboardRule matchType 在允许的类型里', rule.matchType)
  if (rule.matchType === 'regex') {
    ok(Boolean(rule.regex), 'regex 类型必须给 regex')
    ok(len(rule.regex) <= 300, 'clipboardRule regex ≤300 字符', `${len(rule.regex)} 字符`)
    ok(canCompile(rule.regex, rule.regexFlags), 'clipboardRule 正则可编译')
  }
}

// ---- config / changelog ----
ok(Object.keys(manifest.config).length <= 20, 'config ≤20 个键')
ok(Object.values(manifest.config).every((value) => ['string', 'number', 'boolean'].includes(typeof value)), 'config 值只能是字符串/数字/布尔')
ok(manifest.changelog.length <= 30, 'changelog ≤30 条')
ok(manifest.changelog.every((item) => /^\d+\.\d+\.\d+$/.test(item.version) && typeof item.notes === 'string'), 'changelog 每条有版本号与说明')
ok(manifest.changelog[0].version === manifest.version, 'changelog 首条就是当前版本')
ok(JSON.stringify(dist) === JSON.stringify(manifest), 'dist/manifest.json 与源清单一致')

// ---- 正则行为 ----
const rules = [
  ...manifest.clipboardRules.filter((rule) => rule.matchType === 'regex'),
  ...manifest.features.flatMap((feature) => (feature.cmds || []).filter((cmd) => typeof cmd === 'object' && cmd.type === 'regex'))
]
for (const rule of rules) {
  const regex = new RegExp(rule.regex || rule.match, rule.regexFlags || rule.flags || 'i')
  const samples = [
    ['C:\\Users\\me\\Pictures\\IMG_0001.jpg', true],
    ['D:\\下载\\a.pdf\nD:\\下载\\b.pdf\nD:\\下载\\c.mp4', true],
    ['\\\\NAS\\share\\照片\\a.png', true],
    ['/home/me/photos/a.png\n/tmp/b.png', true],
    ['https://toolzen.top', false],
    ['随便一段普通文本', false],
    ['{"a":1}', false],
    ['#ff0000', false],
    ['batch rename', false],
    ['C:\\Users\\me\\a.txt\nnot a path', false]
  ]
  for (const [sample, expected] of samples) {
    ok(regex.test(sample) === expected, `正则行为：${expected ? '应匹配' : '应拒绝'} ${JSON.stringify(sample.slice(0, 40))}`)
  }
  // 回溯耗时：长度 20000 的对抗输入必须秒回。
  const adversarial = `${'C:\\a\\'.repeat(3000)}x`
  const started = Date.now()
  regex.test(adversarial)
  const cost = Date.now() - started
  ok(cost < 200, '正则在超长输入下不卡（<200ms）', `${cost}ms`)
}

/** 正则是否可编译。 */
function canCompile(pattern, flags) {
  try {
    new RegExp(pattern, flags || '')
    return true
  } catch {
    return false
  }
}

console.log(`\n清单校验：通过 ${passed} 项，失败 ${failed} 项`)
process.exit(failed ? 1 : 0)
