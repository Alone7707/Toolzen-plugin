// 宿主能力封装：文件对话框、拖放路径反查、宿主文件 API（可选）与剪贴板。

/** 宿主未提供文件写入能力时的返回，界面据此降级。 */
const NOT_SUPPORTED = 'NOT_SUPPORTED'

/** 读取宿主注入的桥接对象（拖放反查路径需要）。 */
function hostBridge() {
  return typeof window === 'undefined' ? null : window.toolzen || null
}

/**
 * 创建插件运行环境封装。
 * `api` 在浏览器预览、宿主加载失败时可能为 null，所有方法都做了空值兜底。
 */
export function createBridge(api) {
  const fileApi = api && api.file ? api.file : null
  // 宿主文件能力：scan 负责读取，rename 负责写入，二者可以分别探测。
  const hasScanApi = Boolean(fileApi && typeof fileApi.scan === 'function')
  const hasRenameApi = Boolean(fileApi && typeof fileApi.rename === 'function')
  const hasFileApi = hasScanApi && hasRenameApi
  const hasExistsApi = Boolean(fileApi && typeof fileApi.exists === 'function')
  const hasClipboardFilesApi = Boolean(api && typeof api.readClipboardFiles === 'function')
  const isBrowserPreview = !api

  /** 显示宿主 Toast。 */
  function toast(message, duration = 2600) {
    if (api && typeof api.toast === 'function') {
      api.toast(String(message), duration)
      return
    }
    if (typeof console !== 'undefined') console.info(`[批量重命名] ${message}`)
  }

  /** 弹文件选择对话框。 */
  async function pickFiles() {
    if (!api || typeof api.showOpenDialog !== 'function') return []
    try {
      const result = await api.showOpenDialog({
        title: '选择要重命名的文件',
        buttonLabel: '添加',
        properties: ['openFile', 'multiSelections']
      })
      return Array.isArray(result) ? result : []
    } catch {
      return []
    }
  }

  /** 弹文件夹选择对话框。 */
  async function pickFolders() {
    if (!api || typeof api.showOpenDialog !== 'function') return []
    try {
      const result = await api.showOpenDialog({
        title: '选择要重命名的文件夹',
        buttonLabel: '添加',
        properties: ['openDirectory', 'multiSelections']
      })
      return Array.isArray(result) ? result : []
    } catch {
      return []
    }
  }

  /**
   * 把拖放 / 粘贴得到的 File 列表反查成本地绝对路径。
   * 优先用官方的 `api.getPathForFile`（Electron 32 已移除 `File.path`），
   * 再退回宿主内部桥 `window.toolzen.getDroppedPath`。
   */
  function resolveDroppedPaths(files) {
    const bridge = hostBridge()
    const paths = []
    for (const file of files || []) {
      let resolved = ''
      try {
        if (api && typeof api.getPathForFile === 'function') resolved = String(api.getPathForFile(file) || '')
        else if (bridge && typeof bridge.getDroppedPath === 'function') resolved = String(bridge.getDroppedPath(file) || '')
        else if (file && typeof file.path === 'string') resolved = file.path
      } catch {
        resolved = ''
      }
      if (resolved) paths.push(resolved)
    }
    return paths
  }

  /**
   * 登记拖放/粘贴得到的路径，供宿主授权写入（需要 file:write）。
   * 宿主只自动登记剪贴板文件、对话框选中的路径和粘贴进搜索框的文件，
   * 拖进插件自己拖放区的文件必须由插件显式登记。
   */
  async function grantPaths(paths) {
    if (!hasFileApi || typeof fileApi.grant !== 'function' || !paths.length) return { ok: true, rejected: [] }
    try {
      const result = await fileApi.grant(paths)
      return {
        ok: result ? result.ok !== false : true,
        granted: Array.isArray(result?.granted) ? result.granted : [],
        rejected: Array.isArray(result?.rejected) ? result.rejected : []
      }
    } catch {
      return { ok: false, rejected: [] }
    }
  }

  /** 读取条目元数据。返回官方信封 { ok, entries, errors, truncated, code }。 */
  async function scanPaths(paths, options = {}) {
    if (!hasScanApi || !paths.length) return { ok: false, code: NOT_SUPPORTED, entries: [], errors: [] }
    try {
      const result = await fileApi.scan(paths, options)
      if (!result || result.ok === false) return { ok: false, code: result?.code || 'INTERNAL', entries: [], errors: result?.errors || [] }
      return {
        ok: true,
        entries: Array.isArray(result.entries) ? result.entries : [],
        errors: Array.isArray(result.errors) ? result.errors : [],
        truncated: Boolean(result.truncated)
      }
    } catch (error) {
      return { ok: false, code: 'INTERNAL', message: error?.message, entries: [], errors: [] }
    }
  }

  /**
   * 查询磁盘上已存在的路径。
   * 未声明 file:read 时宿主返回等长的全 false 数组，那不代表「都不存在」，
   * 所以只在 ok 为真时采信，否则返回 null（冲突检测退化为未知）。
   */
  async function existingPaths(paths) {
    if (!hasExistsApi || !paths.length) return null
    try {
      const result = await fileApi.exists(paths)
      if (!result || result.ok === false || !Array.isArray(result.exists)) return null
      return result.exists
    } catch {
      return null
    }
  }

  /** 执行批量重命名；dryRun 用于落盘前预检。 */
  async function renameBatch(items, options = {}) {
    if (!hasRenameApi) return { ok: false, code: NOT_SUPPORTED, results: [], items: [], succeeded: 0, failed: items.length, applied: [] }
    try {
      /*
       * 每次改名之前，把这次真正要动的源路径登记一遍。
       *
       * 授权集合只认「用户交出来的路径」，而本插件要改的源路径有两类不是直接交出来的：
       * 1) 选中的是文件夹，展开后要改子文件 → 子路径是插件派生出来的；
       * 2) 撤销时源路径是「上次改完的新名字」 → 更是插件自己拼出来的。
       * 官方文档明确要求这类路径先 grant 再改，重复登记是无害的空操作。
       */
      const sources = [...new Set(items.map((item) => item?.from).filter((value) => typeof value === 'string' && value))]
      const granted = await grantPaths(sources)
      const result = await fileApi.rename({ items, continueOnError: true, ...options })
      if (!result) {
        return { ok: false, code: 'INTERNAL', results: [], items: [], succeeded: 0, failed: items.length, applied: [], rejected: granted.rejected }
      }
      return {
        ok: result.ok !== false,
        code: result.code,
        dryRun: Boolean(result.dryRun),
        results: Array.isArray(result.results) ? result.results : [],
        items: Array.isArray(result.items) ? result.items : [],
        succeeded: Number(result.succeeded) || 0,
        failed: Number(result.failed) || 0,
        applied: Array.isArray(result.applied) ? result.applied : [],
        rejected: granted.rejected
      }
    } catch (error) {
      return { ok: false, code: 'INTERNAL', message: error?.message, results: [], items: [], succeeded: 0, failed: items.length, applied: [] }
    }
  }

  /** 在系统文件管理器中定位文件。 */
  async function reveal(path) {
    if (!fileApi || typeof fileApi.reveal !== 'function') return false
    try {
      return Boolean(await fileApi.reveal(path))
    } catch {
      return false
    }
  }

  /** 写入剪贴板。 */
  async function copyText(text) {
    if (!api || typeof api.copyText !== 'function') return false
    try {
      return Boolean(await api.copyText(String(text)))
    } catch {
      return false
    }
  }

  /** 读取剪贴板文本。 */
  async function readClipboard() {
    if (!api || typeof api.readClipboardText !== 'function') return ''
    try {
      return String((await api.readClipboardText()) || '')
    } catch {
      return ''
    }
  }

  /**
   * 读取剪贴板里「复制的文件」路径列表。
   * 官方接口是 `api.readClipboardFiles()`（需要 clipboard:read）；旧版本宿主没有，
   * 这里保留了若干历史命名作为兜底，任意一个可用即可生效。
   *
   * 注意：Windows 上官方实现要问一次 PowerShell（约 0.5 秒，宿主内部缓存 1 秒），
   * 不要在循环或定时器里调用——一个用户动作调一次。
   */
  async function readClipboardFiles() {
    const bridge = hostBridge()
    const sources = [
      [api, api && api.readClipboardFiles],
      // 历史/内部命名兜底。
      [api && api.file, api && api.file && (api.file.fromClipboard || api.file.readClipboard)],
      [bridge, bridge && (bridge.readClipboardFiles || bridge.getClipboardFiles)]
    ]
    for (const [owner, fn] of sources) {
      if (typeof fn !== 'function') continue
      try {
        const result = await fn.call(owner)
        const list = Array.isArray(result) ? result : Array.isArray(result?.files) ? result.files : Array.isArray(result?.paths) ? result.paths : []
        const paths = list.map((item) => (typeof item === 'string' ? item : item?.path)).filter((item) => typeof item === 'string' && item.trim())
        if (paths.length) return paths
      } catch {
        // 探测失败就继续试下一个。
      }
    }
    return []
  }

  /** 用系统浏览器打开外链。 */
  async function openExternal(url) {
    if (!api || typeof api.shellOpenExternal !== 'function') return false
    try {
      return Boolean(await api.shellOpenExternal(String(url)))
    } catch {
      return false
    }
  }

  /** 在浏览器里读剪贴板（宿主 api 缺失时的兜底，需要用户手势）。 */
  async function readWebClipboard() {
    if (api) return ''
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) return ''
      return String((await navigator.clipboard.readText()) || '')
    } catch {
      return ''
    }
  }

  return {
    isBrowserPreview,
    hasFileApi,
    hasScanApi,
    hasRenameApi,
    hasExistsApi,
    hasClipboardFilesApi,
    getPathForFile: (file) => {
      try {
        return api && typeof api.getPathForFile === 'function' ? String(api.getPathForFile(file) || '') : ''
      } catch {
        return ''
      }
    },
    toast,
    pickFiles,
    pickFolders,
    resolveDroppedPaths,
    grantPaths,
    scanPaths,
    existingPaths,
    renameBatch,
    reveal,
    copyText,
    readClipboard,
    readClipboardFiles,
    readWebClipboard,
    openExternal
  }
}

export { NOT_SUPPORTED }
