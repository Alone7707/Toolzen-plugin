// 规则引擎断言：不依赖浏览器，直接跑 lib 层。
import {
  applyAutoNumber,
  applyFindReplace,
  applyInsert,
  createDefaultRules
} from '../src/lib/rules.js'
import {
  buildPowerShellScript,
  isAbsolutePathLine,
  naturalCompare,
  parsePathList,
  planRenameOrder,
  sortEntries,
  splitName,
  validateName
} from '../src/lib/files.js'
import { formatNumber, formatDate, formatSize } from '../src/lib/format.js'

let failed = 0
let passed = 0

/** 断言相等。 */
function is(actual, expected, label) {
  const left = JSON.stringify(actual)
  const right = JSON.stringify(expected)
  if (left === right) {
    passed += 1
    return
  }
  failed += 1
  console.log(`✗ ${label}\n   实际: ${left}\n   期望: ${right}`)
}

/** 断言为真。 */
function ok(value, label) {
  is(Boolean(value), true, label)
}

// ---- 查找替换 ----
const findRules = { includeExtension: false, rules: [{ find: '2024', replace: '2025', enabled: true }] }
is(applyFindReplace('IMG_20240118.jpg', findRules).name, 'IMG_20250118.jpg', '查找替换·字面量（不动扩展名）')
is(applyFindReplace('a2024.jpg', { includeExtension: true, rules: [{ find: '2024', replace: '2025', enabled: true }] }).name, 'a2025.jpg', '查找替换·作用于扩展名')
is(
  applyFindReplace('IMG_2024_2024.jpg', { includeExtension: false, rules: [{ find: '2024', replace: 'X', enabled: true }] }).name,
  'IMG_X_X.jpg',
  '查找替换·全部替换'
)
is(
  applyFindReplace('abcABC.jpg', { includeExtension: false, rules: [{ find: 'abc', replace: 'z', enabled: true, caseSensitive: true }] }).name,
  'zABC.jpg',
  '查找替换·区分大小写'
)
is(
  applyFindReplace('a1b2.jpg', { includeExtension: false, rules: [{ find: '(\\d)', replace: '#', regex: true, enabled: true }] }).name,
  'a#b#.jpg',
  '查找替换·正则'
)
is(applyFindReplace('x.jpg', { includeExtension: false, rules: [{ find: '(', replace: 'y', regex: true, enabled: true }] }).name, 'x.jpg', '查找替换·非法正则跳过')

// ---- 插入内容 ----
const entry = { name: '报告.docx', directory: 'C:\\a\\b', size: 2048, modifiedAt: 1709596800000, createdAt: 1709596800000 }
is(applyInsert(entry, 0, { contentType: 'text', text: '归档', position: 'start' }).name, '归档报告.docx', '插入·文本到开头')
is(applyInsert(entry, 0, { contentType: 'text', text: '归档', position: 'end' }).name, '报告归档.docx', '插入·文本到末尾')
is(applyInsert(entry, 0, { contentType: 'text', text: 'X', position: 'index', positionIndex: 1 }).name, '报X告.docx', '插入·指定位置')
is(applyInsert(entry, 2, { contentType: 'sequence', sequence: { start: 1, step: 1, type: 'arabic', pad: 3 } }).name, '报告003.docx', '插入·序号')
is(applyInsert(entry, 0, { contentType: 'fileInfo', infoFields: ['modified'], infoSeparator: '_', dateFormat: 'YYYYMMDD', position: 'end' }).name, '报告20240305.docx', '插入·文件信息')
is(applyInsert(entry, 0, { contentType: 'fileInfo', infoFields: ['folder', 'name'], infoSeparator: '-', position: 'start' }).name, 'b-报告报告.docx', '插入·多字段连接')
is(applyInsert(entry, 0, { contentType: 'fileInfo', infoFields: ['extension'], keepExtensionDot: true }).name, '报告.docx.docx', '插入·扩展名带点')
is(applyInsert(entry, 0, { contentType: 'fileInfo', infoFields: [] }).changed, false, '插入·未选字段不变')

// ---- 自动编号 ----
is(applyAutoNumber(entry, 0, { prefix: 'IMG_', suffix: '', sequence: { start: 1, type: 'arabic', pad: 3 } }).name, 'IMG_001.docx', '编号·补零')
is(applyAutoNumber(entry, 6, { prefix: '', suffix: '', sequence: { start: 1, type: 'chinese' } }).name, '七.docx', '编号·中文数字')
is(applyAutoNumber(entry, 3, { prefix: '', suffix: '', sequence: { start: 1, type: 'roman' } }).name, 'IV.docx', '编号·罗马数字')
is(applyAutoNumber(entry, 26, { prefix: '', suffix: '', sequence: { start: 1, type: 'alphaUpper' } }).name, 'AA.docx', '编号·字母进位')
is(applyAutoNumber(entry, 0, { prefix: '', suffix: '', sequence: { start: 1, type: 'circled' } }).name, '①.docx', '编号·带圈数字')
is(applyAutoNumber(entry, 1, { prefix: 'P', suffix: '-', keepOriginal: true, originalPosition: 'start', sequence: { start: 9, step: 2, type: 'arabic' } }).name, 'P11-报告.docx', '编号·保留原名与步长')
is(formatNumber(11, { type: 'chineseUpper' }), '壹拾壹', '编号·中文大写')

// ---- 路径文本识别 ----
is(parsePathList('C:\\a\\b.jpg'), ['C:\\a\\b.jpg'], '路径文本·单行')
is(parsePathList('C:\\a\\b.jpg\nC:\\a\\c.png'), ['C:\\a\\b.jpg', 'C:\\a\\c.png'], '路径文本·多行')
is(parsePathList('  "C:\\a\\b.jpg"  \r\nD:/x/y.png\r\n'), ['C:\\a\\b.jpg', 'D:/x/y.png'], '路径文本·引号与换行')
is(parsePathList('file:///C:/a/my%20file.txt'), ['C:/a/my file.txt'], '路径文本·file URL 解码')
is(parsePathList('C:\\a\\b.jpg\n' + 'c:\\A\\B.JPG'), ['C:\\a\\b.jpg'], '路径文本·忽略大小写去重')
is(parsePathList('https://toolzen.top\n随便一段文本\n{\"a\":1}'), [], '路径文本·非路径全部忽略')
is(parsePathList('C:\\a\\b.jpg\n这一行不是路径\n\\\\NAS\\share\\c.png').length, 2, '路径文本·混合内容只取路径行')
is(parsePathList('').length, 0, '路径文本·空输入')
is(isAbsolutePathLine('/home/me/a.png'), true, '路径判定·POSIX')
is(isAbsolutePathLine('a/b.png'), false, '路径判定·相对路径')

// ---- 校验与工具 ----
is(validateName('a?b.txt').length, 1, '校验·非法字符')
is(validateName('CON.txt')[0].code, 'reserved', '校验·保留名')
is(validateName('name.').length, 1, '校验·点结尾')
is(validateName('正常名称.txt').length, 0, '校验·合法')
is(splitName('.gitignore'), { stem: '.gitignore', extension: '' }, '拆分·隐藏文件')
is(splitName('a.tar.gz'), { stem: 'a.tar', extension: '.gz' }, '拆分·多段扩展名')
is(formatSize(1536), '1.5 KB', '格式化·容量')
is(formatDate(0, 'YYYY-MM-DD'), formatDate(0, 'YYYY-MM-DD'), '格式化·日期稳定')
is(naturalCompare('IMG_2.jpg', 'IMG_10.jpg') < 0, true, '排序·自然序')
is(sortEntries([{ name: 'b' }, { name: 'a' }], 'name', 'asc')[0].name, 'a', '排序·升序')

// ---- 循环改名 ----
const steps = planRenameOrder([
  { from: 'C:\\a\\1.txt', to: 'C:\\a\\2.txt' },
  { from: 'C:\\a\\2.txt', to: 'C:\\a\\1.txt' }
])
ok(steps.length === 4, '循环改名·两阶段解开')
is(steps[0].to.includes('toolzen-tmp'), true, '循环改名·先落到临时名')
const script = buildPowerShellScript([{ from: "C:\\a\\it's.txt", to: 'C:\\a\\ok.txt' }])
ok(script.includes("-LiteralPath 'C:\\a\\it''s.txt'"), '脚本·单引号转义')
ok(script.includes('-NewName \'ok.txt\''), '脚本·只改基名')

// ---- 默认规则可序列化 ----
const defaults = createDefaultRules()
ok(JSON.stringify(defaults).length > 100, '默认规则·可序列化')

console.log(`\n通过 ${passed} 项，失败 ${failed} 项`)
process.exit(failed ? 1 : 0)
