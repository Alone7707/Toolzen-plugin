/*
 * 保存目标解析：三平台的「系统视频目录」叫什么、插件能拿到什么、拿不到时退到哪。
 *
 * ── 先回答「三平台都有视频目录吗」────────────────────────────────────
 * **都有**，但名字和取值方式不同（Electron 统一用 app.getPath('videos') 暴露）：
 *
 *   Windows  %USERPROFILE%\Videos        「视频」
 *   macOS    ~/Movies                    「影片」（不是 Videos！）
 *   Linux    XDG_VIDEOS_DIR（~/.config/user-dirs.dirs 里配）「视频」
 *
 * Linux 是唯一不可靠的一个：XDG_VIDEOS_DIR 可能**没配**、或配了但目录不存在
 * （最小化安装、容器、纯 WM 环境常见）。所以降级链必须存在，不能假设它一定有。
 *
 * ── 插件侧的硬约束（决定了整个方案的形态）────────────────────────────
 * 插件**自己算不出**这些路径：渲染层拿不到 `app.getPath`，宿主也没暴露任何
 * 「标准目录」接口（实测 preload 里 getPath/videos 出现 0 次）。而且插件跑在
 * 渲染进程里，拿不到用户名与主目录。
 *
 * 所以「自动保存到系统视频目录」分成两段：
 *   ① 目录从哪来 —— 宿主给出（待开放，见 HOST-API-STANDARD-PATHS.md），
 *      或用户在设置里选一次并记住；
 *   ② 怎么写得进去 —— 宿主 file.write 只认「本次会话授权过的路径」，
 *      但 file.grant **不要求用户交互**，所以插件可以自己把记住的目录重新授权。
 *      这一条是本方案能成立的关键（见 grantPath）。
 *
 * 本模块只做纯计算（无副作用），便于单测覆盖三平台。
 */

/**
 * 各平台的视频目录名与展示名。
 *
 * `dirNames` 是**候选目录名**：宿主给的是绝对路径时按路径用，插件需要在某个
 * 已知基目录下自建时用这里的名字。macOS 是 Movies 而不是 Videos —— 这是最容易
 * 写错的一处。
 */
export const PLATFORM_VIDEO_DIRS = {
  win32: { names: ['Videos'], label: '视频', folder: '录屏' },
  darwin: { names: ['Movies', 'Videos'], label: '影片', folder: '录屏' },
  linux: { names: ['Videos', '视频'], label: '视频', folder: '录屏' },
  default: { names: ['Videos'], label: '视频', folder: '录屏' }
}

/** 取某平台的视频目录信息。 */
export function platformVideoDir(platform) {
  const key = String(platform || '').toLowerCase()
  if (key.startsWith('win')) return PLATFORM_VIDEO_DIRS.win32
  if (key.startsWith('mac') || key === 'darwin') return PLATFORM_VIDEO_DIRS.darwin
  if (key.startsWith('linux')) return PLATFORM_VIDEO_DIRS.linux
  return PLATFORM_VIDEO_DIRS.default
}

/** 目录分隔符：按路径本身的形态判断，而不是按当前平台（便于跨平台单测）。 */
export function separatorFor(path) {
  const value = String(path || '')
  // Windows 形态：盘符开头，或含反斜杠。
  if (/^[a-zA-Z]:/.test(value) || value.includes('\\')) return '\\'
  return '/'
}

/** 拼接路径，自动处理分隔符与重复的分隔符。 */
export function joinPath(base, name) {
  const left = String(base || '').replace(/[\\/]+$/, '')
  const right = String(name || '').replace(/^[\\/]+/, '')
  if (!left) return right
  if (!right) return left
  return left + separatorFor(left) + right
}

/**
 * 保存目录的来源，用于界面如实说明「存到哪、为什么是这里」。
 * 顺序即优先级。
 */
export const SAVE_DIR_SOURCES = {
  host: 'host',       // 宿主给的标准视频目录（最理想）
  configured: 'configured', // 用户在设置里选过并记住的目录
  none: 'none'        // 都没有 → 只能走保存对话框
}

/**
 * 解析出「自动保存该写到哪个目录」。
 *
 * @param {Object} options
 * @param {string} options.hostVideoDir 宿主给的标准视频目录绝对路径（拿不到就是空）
 * @param {string} options.configuredDir 用户配置/记住的目录绝对路径
 * @returns {{dir:string, source:string, subfolder:string, label:string}}
 *   dir 为空表示没有可用目录，调用方应退回保存对话框。
 */
export function resolveSaveDir(options = {}) {
  const hostVideoDir = String(options.hostVideoDir || '').trim()
  const configuredDir = String(options.configuredDir || '').trim()
  const platform = options.platform
  const info = platformVideoDir(platform)

  if (hostVideoDir) {
    return { dir: hostVideoDir, source: SAVE_DIR_SOURCES.host, subfolder: info.folder, label: info.label }
  }
  if (configuredDir) {
    return { dir: configuredDir, source: SAVE_DIR_SOURCES.configured, subfolder: info.folder, label: info.label }
  }
  return { dir: '', source: SAVE_DIR_SOURCES.none, subfolder: info.folder, label: info.label }
}

/**
 * 自动保存的最终落盘路径。
 *
 * 为什么在视频目录下再套一层子目录：用户的主视频目录往往还有别的软件在写，
 * 录屏文件混进去很难找。单独一个「录屏」子目录既好找，也让「清空录屏」这种
 * 操作有明确边界。
 *
 * 注意宿主 file.write 对**已授权目录的子路径**是放行的（授权检查会逐级向上找），
 * 所以授权视频目录一次就够，子目录不必单独授权；父目录不存在时宿主会补建。
 */
export function buildSavePath(dir, fileName, subfolder) {
  const base = String(dir || '').trim()
  if (!base) return ''
  const name = String(fileName || '').trim()
  if (!name) return ''
  const folder = String(subfolder || '').trim()
  return folder ? joinPath(joinPath(base, folder), name) : joinPath(base, name)
}

/**
 * 文件名的目录部分（跨平台）。
 * 用于「保存失败时判断是不是目录不可写」这类诊断。
 */
export function dirNameOf(path) {
  const value = String(path || '')
  const index = Math.max(value.lastIndexOf('\\'), value.lastIndexOf('/'))
  if (index <= 0) return ''
  return value.slice(0, index)
}

/**
 * 把一个保存结果翻译成界面文案。
 *
 * 单独抽出来是因为「自动保存成功」与「手动保存成功」要说不同的话：
 * 前者用户没参与，必须明确告诉他文件去了哪；后者是他自己选的，说明已保存即可。
 */
export function describeSaveOutcome(outcome, options = {}) {
  const auto = options.auto === true
  if (!outcome || outcome.ok !== true) {
    return { tone: 'error', text: `保存失败${outcome && outcome.message ? `：${outcome.message}` : ''}` }
  }
  const path = String(outcome.path || '').trim()
  if (auto) {
    return {
      tone: 'ok',
      text: path ? `已自动保存到：${path}` : '已自动保存'
    }
  }
  return { tone: 'ok', text: path ? `已保存：${path}` : '录像已保存' }
}
