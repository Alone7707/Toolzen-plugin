/*
 * 保存目标解析单测：三平台的视频目录、降级链、路径拼接。
 *
 * 这一套直接回答用户的问题「linux 和 mac 有没有类似的目录」——
 * 把三平台的取值与降级行为都钉住，而不是靠注释承诺。
 *
 * 用法：node .tools/check-save-target.mjs
 */
import {
  PLATFORM_VIDEO_DIRS,
  SAVE_DIR_SOURCES,
  buildSavePath,
  describeSaveOutcome,
  dirNameOf,
  joinPath,
  platformVideoDir,
  resolveSaveDir,
  separatorFor
} from '../src/lib/saveTarget.js'
import { defaultPrefs, isAbsolutePath, normalizePrefs } from '../src/lib/prefs.js'

let pass = 0
let fail = 0
/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

console.log('=== A. 三平台各自的视频目录（回答「mac / linux 有没有」）===')
// Windows
const win = platformVideoDir('win32')
check('Windows 的目录名是 Videos', win.names[0] === 'Videos', win.names.join('/'))
check('Windows 的展示名是「视频」', win.label === '视频', win.label)
// macOS —— 关键：是 Movies 不是 Videos
const mac = platformVideoDir('darwin')
check('**macOS 的目录名是 Movies（不是 Videos）**', mac.names[0] === 'Movies', mac.names.join('/'))
check('macOS 的展示名是「影片」', mac.label === '影片', mac.label)
check('macOS 也接受 Videos 作为回退名（老系统/自定义）', mac.names.includes('Videos'), mac.names.join('/'))
// Linux
const linux = platformVideoDir('linux')
check('Linux 的目录名是 Videos（XDG 惯例）', linux.names[0] === 'Videos', linux.names.join('/'))
check('Linux 的展示名是「视频」', linux.label === '视频', linux.label)
check('Linux 也接受中文「视频」（部分本地化 XDG 配置）', linux.names.includes('视频'), linux.names.join('/'))
// 平台标识的多种写法都要认
check('darwin 与 mac 都判成 macOS', platformVideoDir('mac').names[0] === 'Movies' && platformVideoDir('MacIntel').names[0] === 'Movies')
check('win32 与 Win32 都判成 Windows', platformVideoDir('Win32').names[0] === 'Videos')
check('未知平台落到 default 且不抛', platformVideoDir('freebsd').names[0] === 'Videos')
check('空平台落到 default 且不抛', platformVideoDir('').names[0] === 'Videos')

console.log('\n=== B. 三平台都有视频目录（结论性断言）===')
check('三平台都有定义（不存在「某个平台没有视频目录」）',
  ['win32', 'darwin', 'linux'].every((key) => Boolean(PLATFORM_VIDEO_DIRS[key])),
  Object.keys(PLATFORM_VIDEO_DIRS).join('/'))
check('每个平台的候选名都非空',
  ['win32', 'darwin', 'linux'].every((key) => PLATFORM_VIDEO_DIRS[key].names.length > 0))

console.log('\n=== C. 降级链：宿主目录 → 用户目录 → 无 ===')
const fromHost = resolveSaveDir({ hostVideoDir: 'C:\\Users\\me\\Videos', configuredDir: 'D:\\mine', platform: 'win32' })
check('① 宿主给了标准目录时优先用它', fromHost.dir === 'C:\\Users\\me\\Videos' && fromHost.source === SAVE_DIR_SOURCES.host,
  `${fromHost.source} ${fromHost.dir}`)
const fromConfig = resolveSaveDir({ hostVideoDir: '', configuredDir: 'D:\\mine', platform: 'win32' })
check('② 宿主没给时用用户配置的目录', fromConfig.dir === 'D:\\mine' && fromConfig.source === SAVE_DIR_SOURCES.configured,
  `${fromConfig.source} ${fromConfig.dir}`)
const none = resolveSaveDir({ hostVideoDir: '', configuredDir: '', platform: 'linux' })
check('③ 都没有时 dir 为空（调用方据此退回保存对话框，不静默丢文件）',
  none.dir === '' && none.source === SAVE_DIR_SOURCES.none, none.source)
check('③ 即使没有目录，也带回该平台的子目录名与展示名',
  none.subfolder === '录屏' && none.label === '视频', `${none.subfolder}/${none.label}`)
check('空白字符串视为没给（不是「给了一个空目录」）',
  resolveSaveDir({ hostVideoDir: '   ', configuredDir: '', platform: 'win32' }).dir === '')
check('macOS 下没有目录时展示名是「影片」',
  resolveSaveDir({ platform: 'darwin' }).label === '影片')

console.log('\n=== D. 路径拼接（三平台分隔符）===')
check('Windows 路径用反斜杠拼接',
  joinPath('C:\\Users\\me\\Videos', '录屏') === 'C:\\Users\\me\\Videos\\录屏',
  joinPath('C:\\Users\\me\\Videos', '录屏'))
check('POSIX 路径用正斜杠拼接',
  joinPath('/home/me/Videos', '录屏') === '/home/me/Videos/录屏',
  joinPath('/home/me/Videos', '录屏'))
check('基目录末尾的分隔符不会重复',
  joinPath('/home/me/Videos/', '录屏') === '/home/me/Videos/录屏',
  joinPath('/home/me/Videos/', '录屏'))
check('Windows 基目录末尾反斜杠不会重复',
  joinPath('C:\\Videos\\', 'x') === 'C:\\Videos\\x', joinPath('C:\\Videos\\', 'x'))
check('macOS 的 ~/Movies 形态正常拼接',
  joinPath('/Users/me/Movies', '录屏') === '/Users/me/Movies/录屏')
check('空基目录时只返回名字（不产生前导分隔符）', joinPath('', 'a.webm') === 'a.webm', joinPath('', 'a.webm'))
check('分隔符判定按路径形态而不是运行平台',
  separatorFor('C:\\x') === '\\' && separatorFor('/x') === '/')

console.log('\n=== E. 完整落盘路径：视频目录下的「录屏」子目录 ===')
check('Windows 完整路径',
  buildSavePath('C:\\Users\\me\\Videos', '录屏-全屏-20260101-120000.webm', '录屏')
    === 'C:\\Users\\me\\Videos\\录屏\\录屏-全屏-20260101-120000.webm',
  buildSavePath('C:\\Users\\me\\Videos', '录屏-全屏-20260101-120000.webm', '录屏'))
check('macOS 完整路径（Movies）',
  buildSavePath('/Users/me/Movies', 'a.webm', '录屏') === '/Users/me/Movies/录屏/a.webm')
check('Linux 完整路径',
  buildSavePath('/home/me/Videos', 'a.webm', '录屏') === '/home/me/Videos/录屏/a.webm')
check('没有子目录时直接落在基目录下',
  buildSavePath('/home/me/Videos', 'a.webm', '') === '/home/me/Videos/a.webm')
check('没有目录时返回空串（调用方据此不走自动保存）',
  buildSavePath('', 'a.webm', '录屏') === '')
check('没有文件名时返回空串', buildSavePath('/home/me/Videos', '', '录屏') === '')

console.log('\n=== F. 目录部分提取（跨平台）===')
check('Windows 路径取父目录', dirNameOf('C:\\a\\b\\c.webm') === 'C:\\a\\b', dirNameOf('C:\\a\\b\\c.webm'))
check('POSIX 路径取父目录', dirNameOf('/a/b/c.webm') === '/a/b', dirNameOf('/a/b/c.webm'))
check('没有分隔符时返回空串', dirNameOf('c.webm') === '')

console.log('\n=== G. 保存结果文案：自动 vs 手动必须说不同的话 ===')
const autoOk = describeSaveOutcome({ ok: true, path: '/home/me/Videos/录屏/a.webm' }, { auto: true })
check('自动保存成功要明确告诉用户文件在哪',
  autoOk.tone === 'ok' && autoOk.text.includes('/home/me/Videos/录屏/a.webm'), autoOk.text)
const manualOk = describeSaveOutcome({ ok: true, path: '/home/me/a.webm' }, { auto: false })
check('手动保存成功说「已保存」即可', manualOk.text.startsWith('已保存'), manualOk.text)
const failed = describeSaveOutcome({ ok: false, message: '磁盘已满' }, { auto: true })
check('失败时带上原因', failed.tone === 'error' && failed.text.includes('磁盘已满'), failed.text)
check('失败但没有 message 时不显示空括号',
  !describeSaveOutcome({ ok: false }, { auto: true }).text.includes('（）'),
  describeSaveOutcome({ ok: false }, { auto: true }).text)
check('自动保存成功但没有路径时也能给出合理文案',
  describeSaveOutcome({ ok: true }, { auto: true }).text === '已自动保存')

console.log('\n=== H. 偏好：新增字段的默认值与校验 ===')
const base = defaultPrefs()
check('自动保存默认**开**', base.autoSave === true, String(base.autoSave))
check('保存目录默认为空（表示「还没选过」）', base.saveDir === '', JSON.stringify(base.saveDir))
check('normalizePrefs 保留合法的绝对路径',
  normalizePrefs({ saveDir: 'D:\\videos' }).saveDir === 'D:\\videos',
  normalizePrefs({ saveDir: 'D:\\videos' }).saveDir)
check('normalizePrefs 接受 POSIX 绝对路径',
  normalizePrefs({ saveDir: '/home/me/Videos' }).saveDir === '/home/me/Videos')
check('**normalizePrefs 丢弃相对路径**（含义随工作目录变化，存下来没意义）',
  normalizePrefs({ saveDir: 'relative/dir' }).saveDir === '',
  JSON.stringify(normalizePrefs({ saveDir: 'relative/dir' }).saveDir))
check('normalizePrefs 把非字符串目录丢弃',
  normalizePrefs({ saveDir: 123 }).saveDir === '')
check('autoSave 显式 false 会被保留',
  normalizePrefs({ autoSave: false }).autoSave === false)
check('autoSave 未给时用默认值 true',
  normalizePrefs({}).autoSave === true)

console.log('\n=== I. 绝对路径判定（三平台形态）===')
check('Windows 盘符 + 反斜杠', isAbsolutePath('C:\\Users\\me') === true)
check('Windows 盘符 + 正斜杠（Electron 也接受）', isAbsolutePath('C:/Users/me') === true)
check('Windows UNC 路径', isAbsolutePath('\\\\server\\share') === true)
check('POSIX 绝对路径', isAbsolutePath('/home/me') === true)
check('相对路径不是绝对路径', isAbsolutePath('Videos/录屏') === false)
check('盘符相对路径（C:foo）不是绝对路径', isAbsolutePath('C:foo') === false)
check('空串不是绝对路径', isAbsolutePath('') === false)
check('~/ 开头不算绝对路径（插件没法展开它）', isAbsolutePath('~/Videos') === false)

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
