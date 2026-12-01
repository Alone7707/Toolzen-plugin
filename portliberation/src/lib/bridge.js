import { normalizeEntries } from './ports.js'

/** 宿主端口能力调用超时时间。 */
const CALL_TIMEOUT_MS = 15000

/** 端口 API 的错误类型，保留宿主返回的错误码。 */
export class PortApiError extends Error {
  constructor(message, code = 'failed') {
    super(message)
    this.name = 'PortApiError'
    this.code = code
  }
}

/** 宿主返回的常见错误码翻译。 */
const ERROR_TEXT = {
  unsupported: '当前宿主版本不支持该端口能力',
  'not-supported': '当前宿主版本不支持该端口能力',
  denied: '权限不足，宿主拒绝执行',
  'permission-denied': '权限不足，宿主拒绝执行',
  elevated: '需要管理员权限才能执行',
  'elevated-required': '需要管理员权限才能执行，请以管理员身份运行 ToolZen',
  'not-found': '进程不存在或已经退出',
  notfound: '进程不存在或已经退出',
  protected: '这是受保护的系统进程，不能结束',
  invalid: '请求参数无效',
  timeout: '宿主响应超时，请稍后重试',
  failed: '操作失败'
}

/** 把错误码翻译成可读提示。 */
export function describeError(error) {
  if (!error) return '操作失败'
  if (error.code && ERROR_TEXT[error.code]) {
    const base = ERROR_TEXT[error.code]
    if (error.message && !base.includes(error.message)) return `${base}（${error.message}）`
    return base
  }
  return error.message || String(error)
}

/** 给宿主调用加超时，避免界面一直转圈。 */
function withTimeout(promise, label, timeoutMs = CALL_TIMEOUT_MS) {
  let timer = null
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new PortApiError(`${label}超时，宿主 ${Math.round(timeoutMs / 1000)} 秒内没有响应`, 'timeout'))
    }, timeoutMs)
  })
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => {
    if (timer) clearTimeout(timer)
  })
}

/** 读取宿主是否声明了某能力。 */
export function hasCapability(api, name) {
  if (!api || typeof api.hasCapability !== 'function') return false
  try {
    return Boolean(api.hasCapability(name))
  } catch {
    return false
  }
}

/** 找到宿主提供的端口方法，兼容几种命名位置。 */
function resolvePortMethods(api) {
  if (!api) return { list: null, kill: null }
  const list = pickFunction(api, ['ports.list', 'listPorts', 'system.listPorts'])
  const kill = pickFunction(api, ['ports.kill', 'killProcess', 'system.killProcess'])
  return { list, kill }
}

/** 按路径取函数，保留调用时的 this，缺失时返回 null。 */
function pickFunction(api, paths) {
  for (const path of paths) {
    const parts = path.split('.')
    let owner = null
    let current = api
    for (const part of parts) {
      if (current === null || current === undefined) break
      owner = current
      current = current[part]
    }
    if (typeof current === 'function') return current.bind(owner)
  }
  return null
}

/** 查询宿主具备的端口能力范围。 */
export function getPortSupport(api) {
  const { list, kill } = resolvePortMethods(api)
  return {
    list: Boolean(list),
    kill: Boolean(kill),
    declaredList: hasCapability(api, 'ports:list'),
    declaredKill: hasCapability(api, 'ports:kill')
  }
}

/** 列出本机监听端口。 */
export async function listPorts(api) {
  const { list } = resolvePortMethods(api)
  if (!list) {
    throw new PortApiError(
      '宿主尚未开放端口枚举能力。插件需要 api.ports.list()，详见 README 的能力清单。',
      'unsupported'
    )
  }

  let result
  try {
    result = await withTimeout(list(), '读取端口列表')
  } catch (error) {
    if (error instanceof PortApiError) throw error
    throw new PortApiError(describeError(error), error?.code || 'failed')
  }

  if (result && result.ok === false) {
    throw new PortApiError(result.message || describeError(result), result.code || 'failed')
  }

  const records = Array.isArray(result)
    ? result
    : result?.ports || result?.entries || result?.data || result?.list || null

  if (!Array.isArray(records)) {
    throw new PortApiError('宿主返回的端口数据格式不正确，需要数组或 { ok, ports } 结构', 'invalid')
  }

  return normalizeEntries(records)
}

/** 结束指定进程，返回宿主结果说明。 */
export async function killPortProcess(api, entry, options = {}) {
  const { kill } = resolvePortMethods(api)
  if (!kill) {
    throw new PortApiError(
      '宿主尚未开放结束进程能力。插件需要 api.ports.kill()，详见 README 的能力清单。',
      'unsupported'
    )
  }
  if (!entry || !Number.isInteger(entry.pid) || entry.pid <= 0) {
    throw new PortApiError('没有可结束的进程号', 'invalid')
  }

  const request = {
    pid: entry.pid,
    port: entry.port,
    protocol: entry.protocol,
    force: Boolean(options.force),
    confirmed: true
  }

  let result
  try {
    result = await withTimeout(kill(request), '结束进程')
  } catch (error) {
    if (error instanceof PortApiError) throw error
    throw new PortApiError(describeError(error), error?.code || 'failed')
  }

  if (result === false) {
    throw new PortApiError('宿主未能结束该进程，可能是权限不足或进程已退出', 'failed')
  }
  if (result && typeof result === 'object' && result.ok === false) {
    throw new PortApiError(result.message || describeError(result), result.code || 'failed')
  }

  return {
    ok: true,
    message: (result && typeof result === 'object' && result.message) || '进程已结束，端口已释放',
    code: (result && typeof result === 'object' && result.code) || 'ok'
  }
}

/** 读取平台标识并做兜底判断。 */
export function getPlatform(api) {
  if (api && typeof api.getPlatform === 'function') {
    try {
      return String(api.getPlatform() || '')
    } catch {
      return ''
    }
  }
  if (typeof navigator !== 'undefined' && /Win/i.test(navigator.userAgent)) return 'win32'
  if (typeof navigator !== 'undefined' && /Mac/i.test(navigator.userAgent)) return 'darwin'
  return 'linux'
}

/** 当前宿主是否支持 AI 对话。 */
export function isAiAvailable(api) {
  if (!api || typeof api.ai !== 'function') return false
  if (typeof api.hasCapability === 'function' && !hasCapability(api, 'ai:chat')) return false
  return true
}

/** 发起流式 AI 请求，返回可中止的调用对象。 */
export function createAiRequest(api, messages, onDelta) {
  if (!isAiAvailable(api)) {
    throw new PortApiError('宿主未开放 AI 能力（ai:chat），无法进行智能分析', 'unsupported')
  }
  let deltaCount = 0
  const call = api.ai(
    { messages, stream: true, reasoningEffort: 'low' },
    (chunk) => {
      const delta = String(chunk?.delta || '')
      if (!delta) return
      deltaCount += delta.length
      onDelta(delta)
    }
  )
  return {
    promise: call,
    abort: () => {
      try {
        call?.abort?.()
      } catch {
        // 宿主实现可能没有 abort，忽略即可。
      }
    },
    get length() {
      return deltaCount
    }
  }
}

/** 主题监听，返回取消函数。 */
export function watchTheme(api, onChange) {
  if (!api || typeof api.onThemeChange !== 'function') return () => {}
  const off = api.onThemeChange((theme) => onChange(theme === 'dark'))
  return typeof off === 'function' ? off : () => {}
}

/** 读取当前是否深色主题。 */
export function isDark(api) {
  if (!api || typeof api.isDarkColors !== 'function') return false
  try {
    return Boolean(api.isDarkColors())
  } catch {
    return false
  }
}

/** 设置窗口高度，仅主窗口生效。 */
export async function setWindowHeight(api, height, minimumHeight) {
  if (!api || typeof api.setExpendHeight !== 'function') return
  try {
    const type = typeof api.getWindowType === 'function' ? api.getWindowType() : 'main'
    if (type !== 'main') return
    await api.setExpendHeight(height, { minimumHeight, animate: false })
  } catch {
    // 高度设置失败不影响功能。
  }
}

/** 设置副标题。 */
export function setSubtitle(api, text) {
  if (!api || typeof api.setSubtitle !== 'function') return
  try {
    api.setSubtitle(text)
  } catch {
    // 副标题失败不影响功能。
  }
}

/** 复制文本，优先使用宿主能力。 */
export async function copyText(api, text) {
  if (api && typeof api.copyText === 'function') {
    try {
      const ok = await api.copyText(String(text))
      if (ok !== false) return true
    } catch {
      // 继续尝试浏览器剪贴板。
    }
  }
  try {
    await navigator.clipboard.writeText(String(text))
    return true
  } catch {
    return false
  }
}

/** 用系统默认程序打开路径，例如在文件管理器中定位可执行文件。 */
export async function openPath(api, path) {
  if (!api || typeof api.shellOpenPath !== 'function' || !path) return false
  try {
    return Boolean(await api.shellOpenPath(path))
  } catch {
    return false
  }
}

/** 读取文件图标，失败返回空串。 */
export async function getFileIcon(api, path, size = 32) {
  if (!api || typeof api.getFileIcon !== 'function' || !path) return ''
  try {
    return String((await api.getFileIcon(path, size)) || '')
  } catch {
    return ''
  }
}

/** 取路径所在目录，兼容两种分隔符。 */
export function dirname(path) {
  const text = String(path || '')
  const index = Math.max(text.lastIndexOf('\\'), text.lastIndexOf('/'))
  return index > 0 ? text.slice(0, index) : ''
}

/** 安全读取插件持久化配置。 */
export function readPreferences(api) {
  if (!api || !api.db || typeof api.db.get !== 'function') return null
  try {
    const value = api.db.get('preferences')
    return value && typeof value === 'object' ? value : null
  } catch {
    return null
  }
}

/** 安全写入插件持久化配置。 */
export function writePreferences(api, value) {
  if (!api || !api.db || typeof api.db.put !== 'function') return
  try {
    api.db.put('preferences', value)
  } catch {
    // 存储失败不影响使用。
  }
}

/** 演示数据，仅在宿主缺少端口能力时用于预览界面。 */
export function createDemoEntries() {
  const now = Date.now()
  const rows = [
    { pid: 4, name: 'System', port: 445, protocol: 'TCP', host: '0.0.0.0', cpu: 0, mem: 188 * 1024, start: 3 * 864e5, command: 'C:\\Windows\\System32\\ntoskrnl.exe', protected: true },
    { pid: 1164, name: 'svchost.exe', port: 135, protocol: 'TCP', host: '0.0.0.0', cpu: 0.1, mem: 18.6 * 1024 ** 2, start: 3 * 864e5, command: 'C:\\Windows\\System32\\svchost.exe -k RPCSS', protected: true },
    { pid: 20984, name: 'node.exe', port: 5173, protocol: 'TCP', host: '0.0.0.0', cpu: 1.8, mem: 246.4 * 1024 ** 2, start: 42 * 60e3, command: 'C:\\Program Files\\nodejs\\node.exe D:\\work\\toolzen\\node_modules\\vite\\bin\\vite.js' },
    { pid: 20984, name: 'node.exe', port: 9229, protocol: 'TCP', host: '127.0.0.1', cpu: 1.8, mem: 246.4 * 1024 ** 2, start: 42 * 60e3, command: 'C:\\Program Files\\nodejs\\node.exe --inspect D:\\work\\toolzen\\dev-server.js' },
    { pid: 10232, name: 'node.exe', port: 3000, protocol: 'TCP', host: '127.0.0.1', cpu: 0.4, mem: 88.1 * 1024 ** 2, start: 2 * 3600e3, command: 'C:\\Program Files\\nodejs\\node.exe D:\\work\\api\\server.js' },
    { pid: 15208, name: 'Code.exe', port: 8080, protocol: 'TCP', host: '127.0.0.1', cpu: 4.6, mem: 512.7 * 1024 ** 2, start: 5 * 3600e3, command: 'C:\\Users\\dev\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe' },
    { pid: 7712, name: 'redis-server.exe', port: 6379, protocol: 'TCP', host: '0.0.0.0', cpu: 0.2, mem: 12.3 * 1024 ** 2, start: 26 * 3600e3, command: 'D:\\tools\\redis\\redis-server.exe redis.windows.conf' },
    { pid: 8736, name: 'mysqld.exe', port: 3306, protocol: 'TCP', host: '0.0.0.0', cpu: 0.7, mem: 386.2 * 1024 ** 2, start: 2 * 864e5, command: 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqld.exe' },
    { pid: 11440, name: 'postgres.exe', port: 5432, protocol: 'TCP', host: '127.0.0.1', cpu: 0.3, mem: 42.8 * 1024 ** 2, start: 3 * 864e5, command: 'C:\\Program Files\\PostgreSQL\\16\\bin\\postgres.exe' },
    { pid: 18804, name: 'javaw.exe', port: 8081, protocol: 'TCP', host: '0.0.0.0', cpu: 2.1, mem: 712.5 * 1024 ** 2, start: 8 * 3600e3, command: 'C:\\Program Files\\Java\\jdk-21\\bin\\javaw.exe -jar D:\\work\\gateway.jar' },
    { pid: 23112, name: 'python.exe', port: 8000, protocol: 'TCP', host: '0.0.0.0', cpu: 0.9, mem: 61.4 * 1024 ** 2, start: 15 * 60e3, command: 'C:\\Python312\\python.exe -m http.server 8000' },
    { pid: 16560, name: 'Docker Desktop.exe', port: 2375, protocol: 'TCP', host: '127.0.0.1', cpu: 0.5, mem: 154.2 * 1024 ** 2, start: 4 * 3600e3, command: 'C:\\Program Files\\Docker\\Docker\\Docker Desktop.exe' },
    { pid: 3160, name: 'chrome.exe', port: 5353, protocol: 'UDP', host: '0.0.0.0', cpu: 0.1, mem: 92.6 * 1024 ** 2, start: 6 * 3600e3, command: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' },
    { pid: 688, name: 'sshd.exe', port: 22, protocol: 'TCP', host: '0.0.0.0', cpu: 0, mem: 8.4 * 1024 ** 2, start: 9 * 864e5, command: 'C:\\Windows\\System32\\OpenSSH\\sshd.exe' },
    { pid: 12876, name: 'nginx.exe', port: 80, protocol: 'TCP', host: '0.0.0.0', cpu: 0.2, mem: 7.9 * 1024 ** 2, start: 9 * 864e5, command: 'D:\\tools\\nginx\\nginx.exe' },
    { pid: 24300, name: 'WeChat.exe', port: 49664, protocol: 'TCP', host: '127.0.0.1', cpu: 0.4, mem: 246.1 * 1024 ** 2, start: 7 * 3600e3, command: 'C:\\Program Files\\Tencent\\WeChat\\WeChat.exe' },
    { pid: 4800, name: 'explorer.exe', port: 5040, protocol: 'TCP', host: '127.0.0.1', cpu: 0.3, mem: 118.3 * 1024 ** 2, start: 3 * 864e5, command: 'C:\\Windows\\explorer.exe' },
    { pid: 16324, name: 'mDNSResponder.exe', port: 5353, protocol: 'UDP', host: '::', cpu: 0, mem: 5.2 * 1024 ** 2, start: 9 * 864e5, command: 'C:\\Windows\\System32\\mDNSResponder.exe' }
  ]
  return normalizeEntries(rows.map((row) => ({
    pid: row.pid,
    name: row.name,
    port: row.port,
    protocol: row.protocol,
    host: row.host,
    cpu: row.cpu,
    memoryBytes: row.mem,
    startedAt: now - row.start,
    command: row.command,
    protected: row.protected
  })))
}
