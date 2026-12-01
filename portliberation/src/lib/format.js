const BYTE_UNITS = {
  b: 1,
  kb: 1024,
  kib: 1024,
  mb: 1024 ** 2,
  mib: 1024 ** 2,
  gb: 1024 ** 3,
  gib: 1024 ** 3,
  tb: 1024 ** 4,
  tib: 1024 ** 4
}

/** 转成有限数字，无法转换时返回 null。 */
export function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = typeof value === 'number' ? value : Number(String(value).replace(/%$/, '').trim())
  return Number.isFinite(number) ? number : null
}

/** 解析宿主可能返回的字节数，兼容 "18.3 MB" 这类文本。 */
export function parseBytes(value) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const match = String(value).trim().match(/^([\d.]+)\s*(b|kb|kib|mb|mib|gb|gib|tb|tib)?$/i)
  if (!match) return null
  const amount = Number(match[1])
  if (!Number.isFinite(amount)) return null
  return amount * (BYTE_UNITS[(match[2] || 'b').toLowerCase()] || 1)
}

/** 格式化内存占用。 */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`
}

/** 格式化 CPU 百分比。 */
export function formatPercent(value) {
  if (!Number.isFinite(value)) return '—'
  if (value > 0 && value < 0.05) return '<0.1%'
  return `${value.toFixed(value < 10 ? 1 : 0)}%`
}

/** 两位补零。 */
function pad(value) {
  return String(value).padStart(2, '0')
}

/** 格式化时分秒。 */
export function formatClock(timestamp) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return '—'
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 相对时间，超过一小时后改为具体时间。 */
export function formatRelative(timestamp, now = Date.now()) {
  const delta = Math.max(0, Math.floor((now - timestamp) / 1000))
  if (delta < 5) return '刚刚'
  if (delta < 60) return `${delta} 秒前`
  if (delta < 3600) return `${Math.floor(delta / 60)} 分钟前`
  return formatClock(timestamp)
}

/** 取路径最后一段，兼容 Windows 与 POSIX。 */
export function basename(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  const parts = text.split(/[\\/]+/).filter(Boolean)
  return parts[parts.length - 1] || text
}

/** 由进程名生成稳定的色相，用于头像配色。 */
export function hueFromText(value) {
  const text = String(value || '')
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0
  }
  return hash % 360
}

/** 截断过长文本，避免撑破界面或提示词。 */
export function truncate(value, limit) {
  const text = String(value || '')
  if (text.length <= limit) return text
  return `${text.slice(0, Math.max(0, limit - 1))}…`
}
