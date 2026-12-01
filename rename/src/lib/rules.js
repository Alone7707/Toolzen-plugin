// 五种重命名模式的规则引擎。全部为纯函数：输入条目与规则，输出新文件名。

import { formatNumber, formatDate, supportsPadding, toSequenceNumber } from './format.js'
import { splitName, joinPath } from './files.js'

export { supportsPadding }

/** 转义正则元字符。 */
function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 校验用户输入的正则是否可用。 */
export function isValidRegex(pattern) {
  if (!pattern) return true
  try {
    new RegExp(pattern)
    return true
  } catch {
    return false
  }
}

/** 判断正则是否可能匹配空串（会造成插入型替换）。 */
export function regexMatchesEmpty(pattern) {
  try {
    return new RegExp(pattern).test('')
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// 查找替换
// ---------------------------------------------------------------------------

/** 按规则列表依次对文件名做查找替换。 */
export function applyFindReplace(name, options = {}) {
  const includeExtension = Boolean(options.includeExtension)
  const parts = splitName(name)
  let target = includeExtension ? String(name) : parts.stem
  for (const rule of options.rules || []) {
    if (rule.enabled === false) continue
    const find = String(rule.find ?? '')
    if (!find) continue
    const replacement = String(rule.replace ?? '')
    try {
      if (rule.regex) {
        target = target.replace(new RegExp(find, rule.caseSensitive ? 'g' : 'gi'), replacement)
      } else if (rule.caseSensitive) {
        target = target.split(find).join(replacement)
      } else {
        target = target.replace(new RegExp(escapeRegExp(find), 'gi'), () => replacement)
      }
    } catch {
      // 非法正则跳过，界面单独提示。
    }
  }
  const result = includeExtension ? target : target + parts.extension
  return { name: result, changed: result !== name }
}

// ---------------------------------------------------------------------------
// 插入内容
// ---------------------------------------------------------------------------

/** 「文件信息」可插入的字段。 */
export const INFO_FIELDS = [
  { value: 'name', label: '原文件名' },
  { value: 'extension', label: '扩展名' },
  { value: 'index', label: '序号' },
  { value: 'size', label: '文件大小' },
  { value: 'modified', label: '修改时间' },
  { value: 'created', label: '创建时间' },
  { value: 'folder', label: '所在文件夹' },
  { value: 'parent', label: '上级文件夹' },
  { value: 'path', label: '完整路径' },
  { value: 'length', label: '名称长度' }
]

/** 插入位置选项。 */
export const POSITIONS = [
  { value: 'start', label: '开头' },
  { value: 'index', label: '指定位置' },
  { value: 'end', label: '末尾' }
]

/** 按字段取值。 */
function infoValue(entry, field, index, options) {
  const parts = splitName(entry.name)
  switch (field) {
    case 'name':
      return parts.stem
    case 'extension':
      return options.keepExtensionDot ? parts.extension : parts.extension.replace(/^\./, '')
    case 'index':
      return formatNumber(index + 1, { type: 'arabic', pad: options.indexPad || 0 })
    case 'size':
      return String(entry.size)
    case 'modified':
      return formatDate(entry.modifiedAt, options.dateFormat)
    case 'created':
      return formatDate(entry.createdAt, options.dateFormat)
    case 'folder': {
      const segments = String(entry.directory).split(/[\\/]/).filter(Boolean)
      return segments[segments.length - 1] || ''
    }
    case 'parent': {
      const segments = String(entry.directory).split(/[\\/]/).filter(Boolean)
      return segments[segments.length - 2] || ''
    }
    case 'path':
      return entry.directory
    case 'length':
      return String(entry.name.length)
    default:
      return ''
  }
}

/** 组装要插入的内容文本。 */
export function buildInsertContent(entry, index, options = {}) {
  const type = options.contentType || 'text'
  if (type === 'text') {
    const text = String(options.text ?? '').replace(/[\r\n]+/g, ' ')
    return text || null
  }
  if (type === 'sequence') {
    const sequence = options.sequence || {}
    // 用 toSequenceNumber 而不是 `Number(x) || 1`：后者对 Infinity 失效
    //（Infinity 是 truthy，`|| 1` 不生效），会把 Infinity 一路送到 formatNumber。
    return formatNumber(toSequenceNumber(sequence.start, 1) + index * toSequenceNumber(sequence.step, 1), sequence)
  }
  const fields = Array.isArray(options.infoFields) ? options.infoFields : []
  const values = fields.map((field) => infoValue(entry, field, index, options)).filter((value) => value !== '')
  if (!values.length) return null
  const separator = options.infoSeparator ?? '_'
  return values.join(separator)
}

/** 把内容按位置插入主名。 */
export function applyInsert(entry, index, options = {}) {
  const content = buildInsertContent(entry, index, options)
  if (content === null) return { name: entry.name, changed: false, empty: true }
  const parts = splitName(entry.name)
  let target
  if (options.position === 'start') target = content + parts.stem
  else if (options.position === 'index') {
    const position = Math.max(0, Math.min(Number(options.positionIndex) || 0, parts.stem.length))
    target = parts.stem.slice(0, position) + content + parts.stem.slice(position)
  } else target = parts.stem + content
  const name = target + parts.extension
  return { name, changed: name !== entry.name }
}

// ---------------------------------------------------------------------------
// 自动编号
// ---------------------------------------------------------------------------

/** 按编号规则生成新名称；关闭「保留原文件名」时名称完全由前后字符与序号组成。 */
export function applyAutoNumber(entry, index, options = {}) {
  const parts = splitName(entry.name)
  const sequence = options.sequence || {}
  // 同上：`Number(x) || 1` 挡不住 Infinity，必须用有限性判断。
  const start = toSequenceNumber(sequence.start, 1)
  const step = toSequenceNumber(sequence.step, 1)
  const number = formatNumber(start + index * step, sequence)
  const body = `${options.prefix ?? ''}${number}${options.suffix ?? ''}`
  if (!options.keepOriginal) {
    const name = body + parts.extension
    return { name, changed: name !== entry.name }
  }
  const name = options.originalPosition === 'start' ? body + entry.name : parts.stem + body + parts.extension
  return { name, changed: name !== entry.name }
}

// ---------------------------------------------------------------------------
// 统一入口
// ---------------------------------------------------------------------------

/** 按当前模式计算条目的目标文件名。 */
export function computeTargetName(entry, index, mode, rules) {
  switch (mode) {
    case 'find':
      return applyFindReplace(entry.name, rules.find).name
    case 'insert':
      return applyInsert(entry, index, rules.insert).name
    case 'number':
      return applyAutoNumber(entry, index, rules.number).name
    case 'manual': {
      const value = rules.manual?.map?.[entry.key]
      return typeof value === 'string' && value !== '' ? value : entry.name
    }
    default:
      return entry.name
  }
}

/** 默认规则集合，同时作为「恢复默认」的基准。 */
export function createDefaultRules() {
  return {
    find: {
      includeExtension: false,
      rules: [{ id: 'rule-1', find: '', replace: '', regex: false, caseSensitive: false, enabled: true }]
    },
    insert: {
      contentType: 'text',
      position: 'end',
      positionIndex: 0,
      text: '',
      infoFields: [],
      infoSeparator: '_',
      keepExtensionDot: false,
      dateFormat: 'YYYY-MM-DD',
      indexPad: 0,
      sequence: { start: 1, step: 1, type: 'arabic', pad: 0, padChar: '0' }
    },
    number: {
      prefix: '',
      suffix: '',
      keepOriginal: false,
      originalPosition: 'end',
      sequence: { start: 1, step: 1, type: 'arabic', pad: 3, padChar: '0' }
    },
    manual: { map: {} }
  }
}

/** 组合最终目标路径。 */
export function targetPathOf(entry, targetName) {
  return joinPath(entry.directory, targetName)
}
