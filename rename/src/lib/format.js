// 序号、日期与容量格式化工具。

const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
// 中文小写数字。
const CN_UPPER_DIGITS = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
// 中文大写数字。
const CN_UNITS = ['', '十', '百', '千']
// 节内单位。
const CN_UPPER_UNITS = ['', '拾', '佰', '仟']
// 节内大写单位。
const CN_SECTIONS = ['', '万', '亿', '万亿']
// 节权位。
const ROMAN_TABLE = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
]
// 罗马数字查表。
const CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟㊱㊲㊳㊴㊵㊶㊷㊸㊹㊺㊻㊼㊽㊾㊿'
// 带圈数字（1-50）。

/** 序号类型选项，供界面下拉使用。 */
export const NUMBER_TYPES = [
  { value: 'arabic', label: '阿拉伯数字', sample: '1 2 3' },
  { value: 'arabicFull', label: '全角数字', sample: '１ ２ ３' },
  { value: 'chinese', label: '中文数字', sample: '一 二 三' },
  { value: 'chineseUpper', label: '中文大写', sample: '壹 贰 叁' },
  { value: 'roman', label: '罗马数字', sample: 'I II III' },
  { value: 'romanLower', label: '罗马小写', sample: 'i ii iii' },
  { value: 'alphaUpper', label: '大写字母', sample: 'A B C' },
  { value: 'alphaLower', label: '小写字母', sample: 'a b c' },
  { value: 'circled', label: '带圈数字', sample: '① ② ③' }
]

/** 日期格式预设，供「文件信息」内容类型使用。 */
export const DATE_FORMATS = [
  'YYYY-MM-DD',
  'YYYYMMDD',
  'YYYY.MM.DD',
  'YYYY年MM月DD日',
  'MM-DD',
  'YYYY-MM-DD_HH-mm-ss',
  'YYYYMMDD-HHmmss',
  'HH-mm-ss'
]

/**
 * 序号取值的上界与循环兜底。
 *
 * 这三个常量是线上事故的产物：`bulk_rename` 的「步长」填进能解析为 Infinity 的值
 *（例如 `1e999`）后，序号类型选「中文数字」或「字母」，渲染到第二行时
 * `while (rest > 0)` 永远退不出来——渲染主线程被占死，表现为 CPU 单核跑满、
 * 内存涨到 7 GB、界面卡在「插件加载中」，连调试协议都连不上。
 *
 * 根因是 `Number(x) || 1` 这种兜底挡不住 Infinity（Infinity 是 truthy，
 * `|| 1` 不生效）。所以这里做三道防线：
 *   1. 入口收敛 normalizeSequenceValue（所有格式化都从 formatNumber 过）
 *   2. 转换函数对非有限值短路返回
 *   3. 循环加计数上界（万一还有别的路径漏进来）
 */
const SEQUENCE_VALUE_LIMIT = 1e15
// 四位一节，1e15 只需 4 节；给到 8 节足够，超出说明有异常值漏进来了。
const MAX_SEQUENCE_SECTIONS = 8
// 字母序号到 1e15 约 11 位；给到 32 位足够。
const MAX_SEQUENCE_CHARS = 32

/**
 * 把序号取值收敛成可安全参与格式化的数。
 *
 * 非有限值（Infinity / -Infinity / NaN）一律回落到 1：它们没有任何合理的展示形式，
 * 而放进下面的转换函数就是死循环。
 */
function normalizeSequenceValue(value) {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric)) return 1
  if (numeric > SEQUENCE_VALUE_LIMIT) return SEQUENCE_VALUE_LIMIT
  if (numeric < -SEQUENCE_VALUE_LIMIT) return -SEQUENCE_VALUE_LIMIT
  return numeric
}

/**
 * 把输入框 / 配置里的序号设置解析成有限数，非有限值回落到 fallback。
 *
 * 供 rules.js、App.vue、SequenceCard.vue 共用，替代原来各处写的
 * `Number(x) || 1`——那行代码对 Infinity 是失效的，正是事故入口。
 *
 * 语义与原写法**逐值对齐**，避免修 bug 时顺手改了行为：
 *   - 空串 / null / 0 / NaN / 非数字文本 → 回落（原 `|| 1` 也是这个结果）
 *   - ±Infinity → 回落（原写法漏掉的就是这一类）
 *   - 其余有限数（含负数）→ 原样返回
 */
export function toSequenceNumber(value, fallback = 1) {
  const numeric = Number(value)
  // `!numeric` 同时覆盖 0 与 NaN：0 在序号设置里等同于「没填」，
  // 这与原来 `Number(x) || 1` 的行为一致，不能借修 bug 之机改掉。
  if (!numeric) return fallback
  if (!Number.isFinite(numeric)) return fallback
  return numeric
}

/** 把整数转成中文数字，支持到万亿级。 */
function toChineseNumber(value, upper) {
  const digits = upper ? CN_UPPER_DIGITS : CN_DIGITS
  const units = upper ? CN_UPPER_UNITS : CN_UNITS
  if (value === 0) return digits[0]
  if (value < 0) return `负${toChineseNumber(-value, upper)}`
  // 非有限值原样返回：Infinity % 10000 是 NaN、Math.floor(Infinity / 10000) 还是 Infinity，
  // 循环条件恒真，sections 会无限增长。
  if (!Number.isFinite(value)) return String(value)
  const sections = []
  // 从低位到高位按四位一节拆分。
  let rest = value
  while (rest > 0 && sections.length < MAX_SEQUENCE_SECTIONS) {
    sections.push(rest % 10000)
    rest = Math.floor(rest / 10000)
  }
  let output = ''
  for (let index = sections.length - 1; index >= 0; index -= 1) {
    const section = sections[index]
    if (!section) {
      // 整节为零时补一个零，避免「一亿零五」被写成「一亿五」。
      if (output && !output.endsWith(digits[0])) output += digits[0]
      continue
    }
    let text = ''
    let zeroPending = false
    for (let position = 3; position >= 0; position -= 1) {
      const digit = Math.floor(section / 10 ** position) % 10
      if (!digit) {
        if (text) zeroPending = true
        continue
      }
      if (zeroPending) {
        text += digits[0]
        zeroPending = false
      }
      text += digits[digit] + units[position]
    }
    output += text + CN_SECTIONS[index]
  }
  // 「一十」口语化为「十」。
  return output.replace(/^一十/, '十')
}

/** 把整数转成罗马数字。 */
function toRomanNumber(value, lower) {
  if (value <= 0 || value > 3999) return String(value)
  let rest = value
  let output = ''
  for (const [weight, symbol] of ROMAN_TABLE) {
    while (rest >= weight) {
      output += symbol
      rest -= weight
    }
  }
  return lower ? output.toLowerCase() : output
}

/** 把 1 起的序号转成电子表格式字母（a..z, aa..）。 */
function toAlphaNumber(value, upper) {
  // 与 toChineseNumber 同一个坑：Math.max(1, Math.floor(Infinity)) 还是 Infinity，
  // 循环里 (Infinity - 1) % 26 是 NaN、Math.floor((Infinity-1)/26) 还是 Infinity，
  // 于是每轮往字符串前面拼一个字符，永不结束。
  if (!Number.isFinite(value)) return String(value)
  let rest = Math.max(1, Math.floor(value))
  let output = ''
  while (rest > 0 && output.length < MAX_SEQUENCE_CHARS) {
    const remainder = (rest - 1) % 26
    output = String.fromCharCode(97 + remainder) + output
    rest = Math.floor((rest - 1) / 26)
  }
  return upper ? output.toUpperCase() : output
}

/** 按类型与补位宽度格式化序号。 */
export function formatNumber(value, options = {}) {
  const type = options.type || 'arabic'
  // 补位宽度同样要收敛：Math.floor(Infinity) 还是 Infinity，
  // 交给 padStart 会抛 RangeError: Invalid string length。
  // 上限 64 位足够——真实文件名塞不下更多前导零。
  const rawWidth = Math.floor(Number(options.pad) || 0)
  const width = Number.isFinite(rawWidth) ? Math.min(Math.max(0, rawWidth), 64) : 0
  const padChar = options.padChar || '0'
  // 统一入口收敛：这里挡一道，下游各转换函数就不必各自担心 Infinity。
  // 仍然在转换函数里保留了兜底——纵深防御，避免将来有人绕过 formatNumber 直接调用。
  const safeValue = normalizeSequenceValue(value)
  switch (type) {
    case 'arabicFull':
      return String(safeValue)
        .padStart(width, padChar)
        .replace(/[0-9]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 65248))
    case 'chinese':
      return toChineseNumber(safeValue, false)
    case 'chineseUpper':
      return toChineseNumber(safeValue, true)
    case 'roman':
      return toRomanNumber(safeValue, false)
    case 'romanLower':
      return toRomanNumber(safeValue, true)
    case 'alphaUpper':
      return toAlphaNumber(safeValue, true)
    case 'alphaLower':
      return toAlphaNumber(safeValue, false)
    case 'circled':
      return safeValue >= 1 && safeValue <= CIRCLED.length ? CIRCLED[safeValue - 1] : `(${safeValue})`
    default:
      return String(safeValue).padStart(width, padChar)
  }
}

/** 该序号类型是否支持固定位数补零。 */
export function supportsPadding(type) {
  return type === 'arabic' || type === 'arabicFull'
}

/** 按模式串格式化时间戳。 */
export function formatDate(input, pattern = 'YYYY-MM-DD') {
  const date = input instanceof Date ? input : new Date(Number(input) || 0)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (value, length = 2) => String(value).padStart(length, '0')
  const tokens = {
    YYYY: String(date.getFullYear()),
    YY: pad(date.getFullYear() % 100),
    MM: pad(date.getMonth() + 1),
    M: String(date.getMonth() + 1),
    DD: pad(date.getDate()),
    D: String(date.getDate()),
    HH: pad(date.getHours()),
    H: String(date.getHours()),
    mm: pad(date.getMinutes()),
    m: String(date.getMinutes()),
    ss: pad(date.getSeconds()),
    s: String(date.getSeconds()),
    SSS: pad(date.getMilliseconds(), 3)
  }
  // 先替换长 token，避免 MM 被 M 抢先匹配。
  return String(pattern).replace(/YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s|SSS/g, (token) => tokens[token] ?? token)
}

/** 把字节数格式化成易读文本。 */
export function formatSize(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value < 0) return '—'
  if (value < 1024) return `${value} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let size = value / 1024
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024
    index += 1
  }
  return `${size < 10 ? size.toFixed(1) : Math.round(size)} ${units[index]}`
}
