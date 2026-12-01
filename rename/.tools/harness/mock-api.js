// 模拟宿主：在内存里实现 HOST-FILE-API.md 约定，用于端到端自检。

const ROOT = 'C:\\示例\\下载'
// 模拟目录。

const state = {
  granted: new Set([ROOT.toLowerCase()]),
  files: [
    { name: '【官网】2023年度产品设计规范 V2.0（最终版）.pdf', size: 4831000, modifiedAt: 1705564800000 },
    { name: 'IMG_20240118_093012.jpg', size: 2451000, modifiedAt: 1705543200000 },
    { name: '会议纪要-2024-03-05.docx', size: 38100, modifiedAt: 1709596800000 },
    { name: '项目源码备份 (1).zip', size: 15872000, modifiedAt: 1709251200000 },
    { name: '屏幕截图 2024-02-11 155501.png', size: 892000, modifiedAt: 1707638400000 },
    { name: '第03集 产品介绍.mp4', size: 268435000, modifiedAt: 1707120000000 },
    { name: '广告投放数据_2023.xlsx', size: 156000, modifiedAt: 1704067200000 },
    { name: 'Screenshot_2024-01-05_at_10.32.44.png', size: 654000, modifiedAt: 1704412800000 }
  ],
  toasts: [],
  copied: ''
}

/** 拆分主名与扩展名。 */
function split(name) {
  const dot = name.lastIndexOf('.')
  if (dot <= 0) return { stem: name, extension: '' }
  return { stem: name, extension: name.slice(dot) }
}

/**
 * 复刻**旧版客户端**（引入文件能力之前）暴露给插件的能力：
 * 只有文本剪贴板 + 文件对话框，没有 `api.file.*`、没有 `readClipboardFiles`、没有 `getPathForFile`。
 * 用来验证「宿主不支持文件能力」时插件是否优雅降级（复制脚本 + 提示）。
 */
export function createLegacyHostApi() {
  const toasts = []
  return {
    pluginCode: 'bulk_rename',
    toasts,
    toast: (message) => toasts.push(message),
    copyText: async () => true,
    // 真实宿主实现：clipboard.readText()。复制文件时系统剪贴板没有文本格式 → 空串。
    readClipboardText: async () => '',
    readClipboardImage: async () => null,
    showOpenDialog: async () => [],
    showSaveDialog: async () => null,
    setSubtitle: () => {},
    getWindowType: () => 'main',
    setExpendHeight: () => {},
    onThemeChange: () => () => {},
    onPluginEnter: () => () => {},
    db: { get: async () => null, set: async () => true }
  }
}

/** 组装宿主返回的条目。 */
function entryOf(file) {
  const parts = split(file.name)
  return {
    path: `${ROOT}\\${file.name}`,
    directory: ROOT,
    name: file.name,
    stem: parts.stem,
    extension: parts.extension,
    isDirectory: false,
    size: file.size,
    modifiedAt: file.modifiedAt,
    createdAt: file.modifiedAt - 86400000,
    hidden: false
  }
}

/** 创建模拟 api。`clipboardFiles` 模拟宿主是否已开放「剪贴板文件」能力。 */
export function createMockApi({ clipboardFiles = false } = {}) {
  // 假定用户复制了这三个文件（剪贴板里只有路径，没有内容）。
  const clipboardPaths = [
    `${ROOT}\\【官网】2023年度产品设计规范 V2.0（最终版）.pdf`,
    `${ROOT}\\IMG_20240118_093012.jpg`,
    `${ROOT}\\会议纪要-2024-03-05.docx`
  ]

  // 宿主维护的「本会话已授权路径集合」：只登记用户交出来的路径（剪贴板 / 对话框）
  // 以及插件显式 grant 过的路径。rename 只受理集合内的源路径，其余逐项 not-granted。
  const granted = new Set([...clipboardPaths, ROOT].map((path) => path.toLowerCase()))
  const grantKey = (path) => String(path || '').toLowerCase()

  const file = {
    // 官方信封：{ ok, entries, errors, truncated }
    scan: async (paths, options = {}) => {
      console.log('[mock] scan', paths, options)
      const asked = (paths || []).map((path) => path.toLowerCase())
      const errors = []
      // 点到目录就给整个目录；点到具体文件就只给这些文件；不存在的路径进 errors。
      const list = []
      for (const path of paths || []) {
        const lower = path.toLowerCase()
        if (lower === ROOT.toLowerCase()) {
          list.push(...state.files)
          continue
        }
        const hit = state.files.find((item) => `${ROOT}\\${item.name}`.toLowerCase() === lower)
        if (hit) list.push(hit)
        else errors.push({ path, code: 'ENOENT', message: '文件不存在' })
      }
      return { ok: true, entries: list.map(entryOf), errors, truncated: false }
    },
    exists: async (paths) => {
      const names = new Set(state.files.map((item) => item.name.toLowerCase()))
      return { ok: true, exists: paths.map((path) => names.has(path.split('\\').pop().toLowerCase())) }
    },
    // 官方契约：{ ok, granted, rejected: [{ path, reason }] }
    grant: async (paths) => {
      const accepted = []
      const rejected = []
      for (const path of paths || []) {
        if (/^[a-zA-Z]:[\\/]/.test(path) || /^\\\\/.test(path)) {
          accepted.push(path)
          granted.add(grantKey(path))
        } else {
          rejected.push({ path, reason: 'invalid' })
        }
      }
      console.log('[mock] grant', accepted.length, 'granted,', rejected.length, 'rejected')
      return { ok: rejected.length === 0, granted: accepted, rejected }
    },
    reveal: async (path) => {
      console.log('[mock] reveal', path)
      return true
    },
    // 官方契约：{ ok, dryRun, results, succeeded, failed, items, applied }
    rename: async ({ items, dryRun = false, onConflict = 'error' }) => {
      console.log('[mock] rename', dryRun ? '(dryRun)' : '', items.length)
      const results = []
      const diagnostics = []
      const applied = []
      let succeeded = 0
      for (const item of items) {
        const from = item.from.split('\\').pop()
        const to = item.to.split('\\').pop()
        // 授权集合之外的源路径不会被改动，只计入 not-granted。
        if (!granted.has(grantKey(item.from))) {
          results.push({ from: item.from, to: item.to, ok: false, code: 'ENOT_ALLOWED', message: '源路径未授权' })
          diagnostics.push({ from: item.from, to: item.to, status: 'failed', reason: 'not-granted' })
          continue
        }
        const index = state.files.findIndex((entry) => entry.name === from)
        if (index < 0) {
          results.push({ from: item.from, to: item.to, ok: false, code: 'ENOENT', message: '源文件不存在' })
          diagnostics.push({ from: item.from, to: item.to, status: 'failed', reason: 'missing' })
          continue
        }
        // 目录里已经有同名文件：按冲突策略处理。
        const occupied = state.files.some((entry, i) => i !== index && entry.name === to)
        if (occupied && onConflict !== 'overwrite') {
          results.push({ from: item.from, to: item.to, ok: false, code: 'EEXIST', message: '目标已存在' })
          diagnostics.push({
            from: item.from,
            to: item.to,
            status: onConflict === 'skip' ? 'skipped' : 'failed',
            reason: 'target-exists'
          })
          continue
        }
        if (!dryRun) {
          state.files[index] = { ...state.files[index], name: to }
          // 改名后原路径作废，新路径重新登记（真实宿主也应如此）。
          granted.delete(grantKey(item.from))
          granted.add(grantKey(item.to))
        }
        succeeded += 1
        applied.push({ from: item.from, to: item.to })
        results.push({ from: item.from, to: item.to, ok: true })
        diagnostics.push({ from: item.from, to: item.to, status: dryRun ? 'planned' : 'applied' })
      }
      return {
        ok: succeeded === items.length,
        dryRun,
        results,
        succeeded,
        failed: items.length - succeeded,
        items: diagnostics,
        // dryRun 时 applied 为空数组。
        applied: dryRun ? [] : applied,
        code: results.find((item) => !item.ok)?.code
      }
    }
  }

  return {
    pluginCode: 'bulk_rename',
    file,
    // 宿主提供「剪贴板文件」能力后：返回此刻剪贴板里的文件路径。
    readClipboardFiles: async () => (clipboardFiles ? clipboardPaths : []),
    // 拖放 / 粘贴的 File 反查绝对路径。
    getPathForFile: (file) => (file && file.name ? `${ROOT}\\${file.name}` : ''),
    shellOpenExternal: async (url) => {
      console.log('[mock] shellOpenExternal', url)
      return true
    },
    toast: (message) => {
      state.toasts.push(message)
      console.log('[mock] toast', message)
    },
    copyText: async (text) => {
      state.copied = text
      console.log('[mock] copyText', text.split('\r\n').length, 'lines')
      return true
    },
    readClipboardText: async () => '这是剪贴板里的第一行\n第二行\n第三行',
    showOpenDialog: async () => [ROOT],
    showSaveDialog: async () => 'C:\\示例\\重命名脚本.ps1',
    shellBeep: async () => true,
    showNotification: async () => true,
    hideMainWindow: () => {},
    showMainWindow: async () => true,
    outPlugin: () => {},
    detachWindow: async () => true,
    setExpendHeight: async () => 780,
    isDetachedWindow: () => false,
    isWindowActive: async () => true,
    registerShortcut: async () => true,
    unregisterShortcut: async () => true,
    redirect: () => {},
    getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
    onPluginEnter: () => () => {},
    onPluginOut: () => () => {},
    onPluginDetach: () => () => {},
    onThemeChange: () => () => {},
    onWindowShow: () => () => {},
    onWindowHide: () => () => {},
    db: {
      get: () => null,
      put: () => true,
      remove: () => true
    },
    dbStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    isDarkColors: () => false,
    setSubtitle: () => {},
    setDetachPayload: () => {},
    getPluginInfo: () => ({ code: 'bulk_rename', name: '批量重命名', version: '1.0.0', type: 'local' }),
    getPluginConfig: () => ({}),
    getWindowType: () => 'main',
    getAppName: async () => 'ToolZen',
    getAppVersion: async () => '0.0.26',
    getPlatform: () => 'win32',
    isDev: () => true,
    isMacOS: () => false,
    isWindows: () => true,
    isLinux: () => false,
    __mock: state
  }
}
