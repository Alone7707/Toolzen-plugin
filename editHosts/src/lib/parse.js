/** hosts 文本解析：把每行拆成 IP、主机名与注释，供映射表与统计使用。 */

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/

/** 判断第一个字段是不是合法 IP。 */
export function ipKind(token) {
  const value = String(token || '').trim()
  if (!value) return null
  if (!value.includes(':')) {
    const match = value.match(IPV4)
    if (!match) return null
    const valid = match.slice(1).every((part) => Number(part) <= 255)
    return valid ? 'IPv4' : null
  }
  // 宽松的 IPv6 判断：只允许十六进制、冒号与点（内嵌 IPv4）。
  if (/^[0-9a-fA-F:.]+$/.test(value) && (value.match(/:/g) || []).length >= 2) return 'IPv6'
  return null
}

/**
 * 解析单行。
 * 返回 { type: 'blank' | 'comment' | 'mapping' | 'invalid', ... }。
 */
export function parseLine(line) {
  const raw = String(line ?? '')
  const trimmed = raw.trim()
  if (!trimmed) return { type: 'blank', raw }
  if (trimmed.startsWith('#')) return { type: 'comment', raw, comment: trimmed }
  // 行内注释：只认前面带空白的 #，避免把 host#name 误拆。
  const hashMatch = raw.match(/\s#(.*)$/)
  const comment = hashMatch ? hashMatch[1].trim() : ''
  const body = hashMatch ? raw.slice(0, hashMatch.index) : raw
  const tokens = body.trim().split(/\s+/).filter(Boolean)
  if (!tokens.length) return { type: 'blank', raw }
  const kind = ipKind(tokens[0])
  if (!kind) {
    return { type: 'invalid', raw, address: tokens[0], comment, reason: '第一列不是合法 IP 地址' }
  }
  const hosts = tokens.slice(1)
  if (!hosts.length) {
    return { type: 'invalid', raw, address: tokens[0], comment, reason: '缺少主机名' }
  }
  return { type: 'mapping', raw, address: tokens[0], kind, hosts, comment }
}

/** 解析整段文本。lines 保留原始行，便于源文件视图回写。 */
export function parseHosts(text) {
  const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n')
  const entries = lines.map((line, index) => ({ line: index + 1, ...parseLine(line) }))
  const mappings = entries.filter((entry) => entry.type === 'mapping')
  const invalid = entries.filter((entry) => entry.type === 'invalid')
  const comments = entries.filter((entry) => entry.type === 'comment')
  return {
    lines,
    entries,
    mappings,
    invalid,
    stats: {
      lines: lines.length,
      mappings: mappings.length,
      comments: comments.length,
      invalid: invalid.length,
      hosts: new Set(mappings.flatMap((entry) => entry.hosts)).size
    }
  }
}

/** 规范化文本，用于判断分组内容与系统文件是否一致。 */
export function normalizeText(text) {
  return String(text ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n+$/, '')
    .trim()
}

/** 在分组里找出与系统 hosts 内容一致的那一个，返回分组 ID 或空串。 */
export function findMatchingGroup(systemText, groups) {
  const target = normalizeText(systemText)
  if (!target) return ''
  const hit = (groups || []).find((group) => normalizeText((group.entries || []).join('\n')) === target)
  return hit ? hit.id : ''
}
