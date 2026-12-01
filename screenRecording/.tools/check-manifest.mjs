/*
 * 按官方 manifest 字段参考离线校验清单：
 * 必填字段、长度限制、code 格式、权限白名单、category 取值、指令条数、
 * 图标是包内相对路径且确实打进 dist、配置项数量与类型。
 *
 * 用法：node .tools/check-manifest.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve('.')
const results = []
/** 记录一条断言。 */
function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`)
}

/** 读取并解析 JSON。 */
function readJson(path) {
  return JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'))
}

const manifest = readJson('manifest.json')
const distManifest = existsSync(resolve(ROOT, 'dist/manifest.json')) ? readJson('dist/manifest.json') : null

// ---- 必填字段 --------------------------------------------------------------
for (const field of ['code', 'name', 'version', 'description', 'author']) {
  check(`必填字段 ${field} 存在`, typeof manifest[field] === 'string' && manifest[field].length > 0)
}

// ---- code 格式：2–50 位、小写字母开头、snake_case --------------------------
check('code 匹配 /^[a-z][a-z0-9_]{1,49}$/',
  /^[a-z][a-z0-9_]{1,49}$/.test(manifest.code), manifest.code)

// ---- 版本号三段式 ----------------------------------------------------------
check('version 是三段式版本号', /^\d+\.\d+\.\d+$/.test(manifest.version), manifest.version)

// ---- 长度限制 --------------------------------------------------------------
check('name 不超过 50 字符', manifest.name.length <= 50, `${manifest.name.length}`)
check('description 不超过 500 字符', manifest.description.length <= 500, `${manifest.description.length}`)
check('author 不超过 50 字符', manifest.author.length <= 50, `${manifest.author.length}`)

// ---- runtime / entry -------------------------------------------------------
check('runtime 为 vue', manifest.runtime === 'vue', manifest.runtime)
check('entry 是 .js/.mjs 且不含 ..', /\.(js|mjs)$/.test(manifest.entry) && !manifest.entry.includes('..'), manifest.entry)

// ---- category 白名单 -------------------------------------------------------
const CATEGORIES = ['开发工具', '效率办公', '媒体处理', '系统工具']
check('category 在白名单内', CATEGORIES.includes(manifest.category), manifest.category)

// ---- permissions 白名单 ----------------------------------------------------
const PERMISSIONS = ['clipboard:read', 'clipboard:write', 'network:fetch', 'file:dialog', 'file:read', 'file:write', 'screen:capture']
const permissions = manifest.permissions || []
check('permissions 全部在白名单内',
  permissions.every((p) => PERMISSIONS.includes(p)), permissions.join(', '))

// ---- 权限与实现是否一致 ----------------------------------------------------
const sources = ['src/App.vue', 'src/lib/bridge.js', 'src/lib/recorder.js', 'src/lib/compositor.js', 'src/lib/prefs.js', 'src/lib/screens.js', 'src/lib/region.js', 'src/lib/saveTarget.js']
  .filter((f) => existsSync(resolve(ROOT, f)))
  .map((f) => readFileSync(resolve(ROOT, f), 'utf8'))
  .join('\n')

/** 源码里是否调用了某个 api 方法。 */
const usesApi = (name) => new RegExp(`\\.${name}\\s*\\(`).test(sources)
/**
 * 源码里是否**引用**了某个 api 方法（不一定是直接调用）。
 *
 * 为什么需要第二种探测：file.write / file.grant 是通过 pickMethod 的
 * `[api.file, api.file && api.file.write]` 取出来再 `fn.call(...)` 调的，
 * 所以源码里根本没有 `.write(` 这种形态。只按「调用」判定会漏掉它们 ——
 * 那正是「自动保存需要 file:write」这条断言第一版失效的原因。
 */
const usesApiRef = (name) => new RegExp(`(?:api|bridge)\\.file\\.${name}\\b|\\.${name}\\s*\\(`).test(sources)

check('用了 showSaveDialog → 声明 file:dialog',
  !usesApi('showSaveDialog') || permissions.includes('file:dialog'))
check('用了 file.reveal → 声明 file:read',
  !/file\.reveal\s*\(/.test(sources) || permissions.includes('file:read'))
check('用了 copyText → 声明 clipboard:write',
  !usesApi('copyText') || permissions.includes('clipboard:write'))
/*
 * file:write 是**自动保存**的命脉：宿主的 file.write / file.grant 都要求声明它，
 * 没声明时渲染层的权限门直接回 not-granted —— 而且这个失败在假宿主里看不出来，
 * 只有真宿主才会拒。所以这里必须**双向**断言，不能只断言「没用到就别声明」。
 */
check('用了 file.write（自动保存落盘）→ 声明 file:write',
  !usesApiRef('write') || permissions.includes('file:write'))
check('用了 file.grant（自动保存前补授权）→ 声明 file:write',
  !usesApiRef('grant') || permissions.includes('file:write'))
check('没用到 rename / write / grant 就不该声明 file:write',
  usesApiRef('rename') || usesApiRef('write') || usesApiRef('grant') || !permissions.includes('file:write'))
/*
 * 屏幕采集是一整块能力：只要用到枚举 / 取流 / 区域选区 / 会话保持中的任意一项，
 * 就必须声明 screen:capture —— 否则宿主会回空数组、取流直接抛错。
 */
const usesScreenCapture = ['getSources', 'getStream', 'selectRegion', 'holdSessionReset', 'getMediaAccessStatus']
  .some((name) => usesApi(name))
check('用到屏幕采集能力 → 声明 screen:capture',
  !usesScreenCapture || permissions.includes('screen:capture'))

// ---- keywords / tags -------------------------------------------------------
const keywords = manifest.keywords || []
check('keywords 不超过 10 项', keywords.length <= 10, `${keywords.length}`)
check('keywords 每项不超过 30 字符', keywords.every((k) => k.length <= 30))
const tags = manifest.tags || []
check('tags 不超过 10 项', tags.length <= 10, `${tags.length}`)
check('tags 每项不超过 30 字符', tags.every((t) => t.length <= 30))

// ---- features --------------------------------------------------------------
const features = manifest.features || []
check('features 不超过 12 项', features.length <= 12, `${features.length}`)
check('features 非空', features.length > 0)
for (const [index, feature] of features.entries()) {
  check(`features[${index}].name 长度 1–30`, feature.name && feature.name.length >= 1 && feature.name.length <= 30, feature.name)
  check(`features[${index}].description 不超过 100`,
    !feature.description || feature.description.length <= 100)
  check(`features[${index}].code 合法`,
    !feature.code || /^[A-Za-z][A-Za-z0-9_-]{0,29}$/.test(feature.code), feature.code)
  const cmds = feature.cmds || []
  check(`features[${index}].cmds 不超过 12 条`, cmds.length <= 12, `${cmds.length}`)
  for (const cmd of cmds) {
    if (typeof cmd === 'string') {
      check(`features[${index}] 字符串指令「${cmd}」不超过 30 字符`, cmd.length <= 30, `${cmd.length}`)
    } else if (cmd.type === 'regex') {
      check(`features[${index}] 正则可编译`, (() => {
        try {
          new RegExp(cmd.match, cmd.flags || '')
          return true
        } catch {
          return false
        }
      })(), cmd.match)
      check(`features[${index}] 正则不超过 300 字符`, cmd.match.length <= 300)
    }
  }
}

// ---- clipboardRules --------------------------------------------------------
const rules = manifest.clipboardRules || []
check('clipboardRules 不超过 8 条', rules.length <= 8, `${rules.length}`)
for (const [index, rule] of rules.entries()) {
  check(`clipboardRules[${index}].name 不超过 30`, !rule.name || rule.name.length <= 30)
  if (rule.matchType === 'regex') {
    check(`clipboardRules[${index}] 正则可编译`, (() => {
      try {
        new RegExp(rule.regex, rule.regexFlags || 'i')
        return true
      } catch {
        return false
      }
    })())
  }
}

// ---- config ----------------------------------------------------------------
const config = manifest.config || {}
const configKeys = Object.keys(config)
check('config 不超过 20 个键', configKeys.length <= 20, `${configKeys.length}`)
check('config 值只能是 string/number/boolean',
  configKeys.every((k) => ['string', 'number', 'boolean'].includes(typeof config[k])))

// ---- changelog -------------------------------------------------------------
const changelog = manifest.changelog || []
check('changelog 不超过 30 条', changelog.length <= 30, `${changelog.length}`)
check('changelog 首条版本与 manifest.version 一致',
  !changelog.length || changelog[0].version === manifest.version,
  `${changelog[0]?.version} vs ${manifest.version}`)
/*
 * notes 有 500 字符上限（宿主/插件市场对更新说明的长度约束）。
 *
 * 这条断言是**补上的**：原先自检里没有它，于是 1.9.0 那条写到 1078 字符、
 * 1.8.0 写到 652 字符都没被拦住 —— 而我每次都靠「自检全绿」判断清单没问题。
 * 教训：字段有外部约束时，必须把它变成断言，否则约束只存在于记忆里。
 */
for (const [index, entry] of changelog.entries()) {
  const notes = String(entry.notes || '')
  check(`changelog[${index}]（${entry.version}）notes 不超过 500 字符`,
    notes.length <= 500, `${notes.length} 字符`)
}

// ---- 图标 ------------------------------------------------------------------
const icon = manifest.icon
if (icon && /\.(png|jpg|jpeg|webp|gif|svg|ico)$/i.test(icon)) {
  check('icon 是包内相对路径（不以 / 开头、无 ..、非 http）',
    !icon.startsWith('/') && !icon.includes('..') && !/^https?:/i.test(icon), icon)
  check('icon 源文件存在', existsSync(resolve(ROOT, icon)), icon)
  check('icon 已打进 dist', existsSync(resolve(ROOT, 'dist', icon)), `dist/${icon}`)
  // 校验正方形：客户端按 42×42 object-fit: cover 显示，非正方形会被裁切。
  if (existsSync(resolve(ROOT, icon))) {
    const buffer = readFileSync(resolve(ROOT, icon))
    const width = buffer.readUInt32BE(16)
    const height = buffer.readUInt32BE(20)
    check('icon 是正方形', width === height, `${width}x${height}`)
  }
} else {
  check('icon 是字符/emoji（不超过 8 字符）', typeof icon === 'string' && icon.length <= 8, String(icon))
}

// ---- dist 产物 -------------------------------------------------------------
if (distManifest) {
  check('dist/manifest.json 与源清单一致',
    JSON.stringify(distManifest) === JSON.stringify(manifest))
  check('dist/index.js 存在', existsSync(resolve(ROOT, 'dist/index.js')))
  check('dist/README.md 存在', existsSync(resolve(ROOT, 'dist/README.md')))
} else {
  check('dist/manifest.json 存在（先跑一次构建）', false, '未找到 dist/manifest.json')
}

// ---- 汇总 ------------------------------------------------------------------
const failed = results.filter((r) => !r.ok)
console.log(`\n===== 共 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length} =====`)
for (const item of failed) console.log(`  FAIL  ${item.label}  — ${item.detail}`)
process.exit(failed.length ? 1 : 0)
