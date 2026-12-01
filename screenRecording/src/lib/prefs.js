/*
 * 录制偏好：默认值、按模式裁剪、读写持久化。
 * 三种模式共享同一份偏好，但每个模式只暴露与自己相关的项。
 */

/** 全屏与区域模式支持的操作录制项。 */
const FULL_OPS = ['pointer', 'click', 'key']
/** 窗口模式只保留鼠标指针。 */
const WINDOW_OPS = ['pointer']

/** 各模式的默认偏好。 */
export function defaultPrefs() {
  return {
    mode: 'fullscreen',
    countdown: 3,
    // 声音默认都不勾选。
    audio: { speaker: false, microphone: false },
    // 操作默认全选。
    ops: { pointer: true, click: true, key: true },
    fps: 30,
    quality: 'high',
    rememberPath: true,
    /*
     * 结束录制后自动保存。
     *
     * 默认**开**：录屏这类工具的心智是「录完就该有文件」，让用户每次再点一次
     * 「保存录像」是多余的。而且结果页仍然保留手动「另存为」，没有把退路堵死。
     */
    autoSave: true,
    /**
     * 自动保存的目标目录（用户在设置里选的绝对路径）。
     *
     * 空串表示「还没选过」——那时优先用宿主给的系统视频目录；宿主也没给
     * （见 bridge.hasStandardPaths）就退回保存对话框，不会静默丢文件。
     */
    saveDir: ''
  }
}

/** 某模式下实际生效的操作录制项。 */
export function opsForMode(mode) {
  return mode === 'window' ? WINDOW_OPS : FULL_OPS
}

/**
 * 某模式是否显示倒计时设置。
 *
 * 三种模式**都有**倒计时：用户明确要求「窗口录制和区域录制也要加倒计时」。
 * 早先只有全屏模式有，理由是「窗口/区域已经明确录制目标，不必再等」——
 * 但实际用起来，倒计时是给用户留出「切到目标窗口 / 把鼠标移到起始位置」的时间，
 * 窗口与区域模式反而更需要它。
 */
export function modeHasCountdown() {
  return true
}

/** 倒计时可选秒数。 */
export const COUNTDOWN_OPTIONS = [3, 4, 5, 6, 7, 8, 9]

/** 画质档位与对应的视频码率。 */
export const QUALITY_OPTIONS = [
  { value: 'low', label: '流畅', bitrate: 2_500_000 },
  { value: 'medium', label: '标准', bitrate: 5_000_000 },
  { value: 'high', label: '高清', bitrate: 8_000_000 }
]

/** 把外部读到的值合并进默认偏好，保证字段完整且类型正确。 */
export function normalizePrefs(raw) {
  const base = defaultPrefs()
  if (!raw || typeof raw !== 'object') return base
  const countdown = Number(raw.countdown)
  const fps = Number(raw.fps)
  return {
    mode: ['fullscreen', 'window', 'region'].includes(raw.mode) ? raw.mode : base.mode,
    countdown: COUNTDOWN_OPTIONS.includes(countdown) ? countdown : base.countdown,
    audio: {
      speaker: Boolean(raw.audio && raw.audio.speaker),
      microphone: Boolean(raw.audio && raw.audio.microphone)
    },
    ops: {
      pointer: raw.ops && typeof raw.ops.pointer === 'boolean' ? raw.ops.pointer : base.ops.pointer,
      click: raw.ops && typeof raw.ops.click === 'boolean' ? raw.ops.click : base.ops.click,
      key: raw.ops && typeof raw.ops.key === 'boolean' ? raw.ops.key : base.ops.key
    },
    fps: [24, 30, 60].includes(fps) ? fps : base.fps,
    quality: QUALITY_OPTIONS.some((item) => item.value === raw.quality) ? raw.quality : base.quality,
    rememberPath: raw.rememberPath === undefined ? base.rememberPath : Boolean(raw.rememberPath),
    autoSave: raw.autoSave === undefined ? base.autoSave : Boolean(raw.autoSave),
    // 目录只收绝对路径：相对路径的含义随进程工作目录变化，存下来没有意义。
    saveDir: typeof raw.saveDir === 'string' && isAbsolutePath(raw.saveDir) ? raw.saveDir.trim() : base.saveDir
  }
}

/**
 * 是否是绝对路径（三平台）。
 *
 * 只做形态判断，不碰文件系统 —— 插件跑在渲染层，没有 fs。
 *   Windows  C:\dir  /  \\server\share  /  C:/dir
 *   POSIX    /dir
 */
export function isAbsolutePath(value) {
  const path = String(value || '').trim()
  if (!path) return false
  if (path.startsWith('/')) return true
  if (/^[a-zA-Z]:[\\/]/.test(path)) return true
  if (path.startsWith('\\\\')) return true
  return false
}

/** 取画质对应的视频码率。 */
export function bitrateFor(quality) {
  const found = QUALITY_OPTIONS.find((item) => item.value === quality)
  return found ? found.bitrate : 8_000_000
}
