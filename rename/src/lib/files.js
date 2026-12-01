// 文件条目模型、路径工具、排序与过滤。

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i
// Windows 保留设备名。
const INVALID_CHARS = /[\\/:*?"<>|\u0000-\u001f]/
// 文件名非法字符。
const WINDOWS_MAX_NAME = 255
// 单个文件名长度上限。

/** 拆分文件名为主名与扩展名；点开头的隐藏文件整体视为主名。 */
export function splitName(name) {
  const text = String(name ?? '')
  const dot = text.lastIndexOf('.')
  if (dot <= 0) return { stem: text, extension: '' }
  return { stem: text.slice(0, dot), extension: text.slice(dot) }
}

/** 取目录部分的路径文本。 */
export function dirnameOf(path) {
  const text = String(path ?? '')
  const index = Math.max(text.lastIndexOf('\\'), text.lastIndexOf('/'))
  return index <= 0 ? text.slice(0, index + 1) || '' : text.slice(0, index)
}

/** 取最后一段路径文本。 */
export function basenameOf(path) {
  const text = String(path ?? '')
  const index = Math.max(text.lastIndexOf('\\'), text.lastIndexOf('/'))
  return index < 0 ? text : text.slice(index + 1)
}

/** 拼接目录与文件名，保留原路径的分隔符风格。 */
export function joinPath(directory, name) {
  const dir = String(directory ?? '')
  if (!dir) return String(name ?? '')
  const separator = dir.includes('\\') ? '\\' : '/'
  return dir.endsWith(separator) ? `${dir}${name}` : `${dir}${separator}${name}`
}

/** 用于比较的路径键：统一分隔符并忽略大小写。 */
export function pathKeyOf(path) {
  return String(path ?? '').replace(/\//g, '\\').toLowerCase()
}

/** 单行文本是否像一条绝对路径（Windows 盘符 / UNC / POSIX）。 */
export function isAbsolutePathLine(line) {
  const text = String(line ?? '').trim()
  if (!text) return false
  if (/^[a-zA-Z]:[\\/]/.test(text)) return true
  if (/^\\\\[^\\/]/.test(text)) return true
  return /^\/(?!\/)/.test(text)
}

/** 把一行文本拆成若干候选路径片段。 */
function splitPathCandidates(line) {
  const text = line.trim()
  if (!text) return []
  // 「复制为路径」多选时可能是 "C:\a" "C:\b" 这种一行多个带引号的路径。
  const quoted = text.match(/"[^"]+"/g)
  if (quoted && quoted.length > 1) return quoted
  // text/uri-list 用 # 注释、CRLF 分隔；这里只处理单行内容。
  return [text]
}

/** 规范化一条路径文本：去引号、还原 file:// URL。 */
function normalizePathText(raw) {
  let line = String(raw ?? '').trim().replace(/^"|"$/g, '')
  if (/^file:\/\//i.test(line)) {
    try {
      line = decodeURIComponent(line.replace(/^file:\/\//i, '').replace(/^\/([a-zA-Z]:)/, '$1'))
    } catch {
      line = line.replace(/^file:\/\//i, '')
    }
  }
  return line.trim()
}

/** 从一段文本里提取绝对路径：支持「复制为路径」、拖出的路径文本、多行粘贴、uri-list。 */
export function parsePathList(text) {
  if (typeof text !== 'string' || !text.trim()) return []
  const seen = new Set()
  const paths = []
  for (const rawLine of text.replace(/\r/g, '').split('\n')) {
    // text/uri-list 的注释行。
    if (/^\s*#/.test(rawLine)) continue
    for (const candidate of splitPathCandidates(rawLine)) {
      const line = normalizePathText(candidate)
      if (!isAbsolutePathLine(line)) continue
      const key = pathKeyOf(line)
      if (seen.has(key)) continue
      seen.add(key)
      paths.push(line)
    }
  }
  return paths
}

/** 把宿主返回值归一化为内部条目结构。 */
export function normalizeEntry(raw, index = 0) {
  const path = String(raw?.path ?? '')
  const name = String(raw?.name || basenameOf(path) || '')
  const parts = splitName(name)
  // 有路径时用路径做稳定标识，改名后重新归一化依然能一一对应。
  const key = raw?.key || (path ? `p:${pathKeyOf(path)}` : `n:${index}:${name}`)
  return {
    key,
    path,
    hasPath: Boolean(path),
    directory: String(raw?.directory ?? dirnameOf(path)),
    name,
    stem: String(raw?.stem ?? parts.stem),
    extension: String(raw?.extension ?? parts.extension),
    isDirectory: Boolean(raw?.isDirectory),
    size: Number(raw?.size) || 0,
    modifiedAt: Number(raw?.modifiedAt) || 0,
    createdAt: Number(raw?.createdAt) || Number(raw?.modifiedAt) || 0,
    hidden: Boolean(raw?.hidden)
  }
}

/** 自然序比较，让 IMG_2 排在 IMG_10 前面。 */
export function naturalCompare(left, right) {
  const a = String(left ?? '')
  const b = String(right ?? '')
  const chunk = /(\d+)|(\D+)/g
  const leftParts = a.match(chunk) || []
  const rightParts = b.match(chunk) || []
  for (let index = 0; index < Math.max(leftParts.length, rightParts.length); index += 1) {
    const leftPart = leftParts[index]
    const rightPart = rightParts[index]
    if (leftPart === undefined) return -1
    if (rightPart === undefined) return 1
    const leftNumber = Number(leftPart)
    const rightNumber = Number(rightPart)
    if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber) && /^\d/.test(leftPart) && /^\d/.test(rightPart)) {
      if (leftNumber !== rightNumber) return leftNumber - rightNumber
      continue
    }
    const result = leftPart.localeCompare(rightPart, 'zh-Hans-CN', { sensitivity: 'base' })
    if (result) return result
  }
  return 0
}

/** 排序键定义，底部排序菜单与过滤栏共用。 */
export const SORT_OPTIONS = [
  { value: 'name', label: '按名称' },
  { value: 'path', label: '按完整路径' },
  { value: 'modified', label: '按修改时间' },
  { value: 'created', label: '按创建时间' },
  { value: 'size', label: '按文件大小' },
  { value: 'extension', label: '按扩展名' },
  { value: 'manual', label: '按自定义顺序' }
]

/** 按指定键与方向排序条目，返回新数组。 */
export function sortEntries(entries, key, direction = 'asc') {
  const sign = direction === 'desc' ? -1 : 1
  const sorted = [...entries]
  if (key === 'manual') return sorted
  sorted.sort((left, right) => {
    switch (key) {
      case 'path':
        return sign * naturalCompare(left.path, right.path)
      case 'modified':
        return sign * (left.modifiedAt - right.modifiedAt) || naturalCompare(left.name, right.name)
      case 'created':
        return sign * (left.createdAt - right.createdAt) || naturalCompare(left.name, right.name)
      case 'size':
        return sign * (left.size - right.size) || naturalCompare(left.name, right.name)
      case 'extension':
        return sign * naturalCompare(left.extension, right.extension) || naturalCompare(left.name, right.name)
      default:
        return sign * naturalCompare(left.name, right.name)
    }
  })
  return sorted
}

/** 按关键字与扩展名过滤条目。 */
export function filterEntries(entries, filter = {}) {
  const keyword = String(filter.keyword || '').trim().toLowerCase()
  const extension = String(filter.extension || '').trim().toLowerCase().replace(/^\./, '')
  return entries.filter((entry) => {
    if (filter.onlySelected && !filter.isSelected?.(entry)) return false
    if (extension && entry.extension.replace(/^\./, '').toLowerCase() !== extension) return false
    if (keyword && !entry.name.toLowerCase().includes(keyword)) return false
    return true
  })
}

/** 校验单个文件名，返回问题列表（空数组表示合法）。 */
export function validateName(name) {
  const text = String(name ?? '')
  const issues = []
  if (!text.trim()) issues.push({ code: 'empty', message: '名称为空' })
  if (INVALID_CHARS.test(text)) issues.push({ code: 'invalid-char', message: '包含 \\ / : * ? " < > | 等非法字符' })
  if (/[. ]$/.test(text)) issues.push({ code: 'trailing', message: '不能以点或空格结尾' })
  if (WINDOWS_RESERVED.test(text)) issues.push({ code: 'reserved', message: '与系统保留名冲突' })
  if (text.length > WINDOWS_MAX_NAME) issues.push({ code: 'too-long', message: `名称超过 ${WINDOWS_MAX_NAME} 个字符` })
  const parts = splitName(text)
  if (/^[. ]+$/.test(parts.stem)) issues.push({ code: 'invalid-char', message: '主名不能只有点或空格' })
  return issues
}

/** 计算两段名称的公共前后缀，用于在列表里高亮差异。 */
export function diffName(before, after) {
  const left = String(before ?? '')
  const right = String(after ?? '')
  if (left === right) return [{ text: right, changed: false }]
  let prefix = 0
  while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) prefix += 1
  let suffix = 0
  while (
    suffix < left.length - prefix &&
    suffix < right.length - prefix &&
    left[left.length - 1 - suffix] === right[right.length - 1 - suffix]
  ) suffix += 1
  const segments = []
  if (prefix) segments.push({ text: right.slice(0, prefix), changed: false })
  const middle = right.slice(prefix, right.length - suffix)
  if (middle) segments.push({ text: middle, changed: true })
  if (suffix) segments.push({ text: right.slice(right.length - suffix), changed: false })
  return segments.length ? segments : [{ text: right, changed: true }]
}

/** 把重命名计划重排成不会互相覆盖的执行顺序，循环用临时名解开。 */
export function planRenameOrder(items) {
  const byFrom = new Map(items.map((item) => [pathKeyOf(item.from), item]))
  const targets = new Set(items.map((item) => pathKeyOf(item.to)))
  const steps = []
  const done = new Set()
  // 目标未占用、或目标不在本批计划中的项可以直接改名。
  let progressed = true
  const pending = new Set(items.map((item) => pathKeyOf(item.from)))
  while (pending.size && progressed) {
    progressed = false
    for (const key of [...pending]) {
      const item = byFrom.get(key)
      if (!item) {
        pending.delete(key)
        continue
      }
      const occupies = targets.has(pathKeyOf(item.to)) && pending.has(pathKeyOf(item.to))
      if (occupies) continue
      steps.push({ from: item.from, to: item.to })
      pending.delete(key)
      done.add(key)
      progressed = true
    }
  }
  // 剩下的就是环，先统一挪到临时名再落位。
  const cycling = [...pending].map((key) => byFrom.get(key))
  const temporary = []
  cycling.forEach((item, index) => {
    const temp = `${item.from}.toolzen-tmp-${index + 1}`
    temporary.push(temp)
    steps.push({ from: item.from, to: temp })
  })
  cycling.forEach((item, index) => {
    steps.push({ from: temporary[index], to: item.to })
  })
  return steps
}

/** 生成 PowerShell 重命名脚本，供宿主未提供文件 API 时兜底。 */
export function buildPowerShellScript(items) {
  const steps = planRenameOrder(items)
  const lines = [
    '# ToolZen 批量重命名脚本（由插件生成，请先确认内容再执行）',
    "$ErrorActionPreference = 'Stop'",
    `# 共 ${steps.length} 步`
  ]
  for (const step of steps) {
    const quote = (value) => `'${String(value).replace(/'/g, "''")}'`
    lines.push(`Rename-Item -LiteralPath ${quote(step.from)} -NewName ${quote(basenameOf(step.to))}`)
  }
  return lines.join('\r\n')
}

/** 浏览器预览用的示例条目。 */
export const DEMO_ENTRIES = [
  { name: '【官网】2023年度产品设计规范 V2.0（最终版）.pdf', size: 4831000, modifiedAt: 1705564800000 },
  { name: 'IMG_20240118_093012.jpg', size: 2451000, modifiedAt: 1705543200000 },
  { name: '会议纪要-2024-03-05.docx', size: 38100, modifiedAt: 1709596800000 },
  { name: '项目源码备份 (1).zip', size: 15872000, modifiedAt: 1709251200000 },
  { name: '屏幕截图 2024-02-11 155501.png', size: 892000, modifiedAt: 1707638400000 },
  { name: '第03集 产品介绍.mp4', size: 268435000, modifiedAt: 1707120000000 },
  { name: '广告投放数据_2023.xlsx', size: 156000, modifiedAt: 1704067200000 },
  { name: 'Screenshot_2024-01-05_at_10.32.44.png', size: 654000, modifiedAt: 1704412800000 }
].map((item, index) => normalizeEntry({
  path: `C:\\示例\\下载\\${item.name}`,
  directory: 'C:\\示例\\下载',
  name: item.name,
  size: item.size,
  modifiedAt: item.modifiedAt,
  createdAt: item.modifiedAt - 86400000
}, index))
