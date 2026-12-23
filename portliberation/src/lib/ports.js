import { parseBytes, toFiniteNumber } from './format.js'

/** 地址通配写法，这类监听通常对所有网卡开放。 */
const WILDCARD_HOSTS = new Set(['*', '0.0.0.0', '::', '[::]', ':::', 'any'])

/** 协议排序权重。 */
const PROTOCOL_ORDER = { TCP: 0, UDP: 1 }

/** 把各种写法的协议名归一化成 TCP / UDP。 */
export function normalizeProtocol(value) {
  const text = String(value || '').trim().toUpperCase()
  if (text.startsWith('UDP')) return 'UDP'
  if (text.startsWith('TCP')) return 'TCP'
  return text || 'TCP'
}

/** 判断监听地址是否为全量通配。 */
export function isWildcardHost(host) {
  return WILDCARD_HOSTS.has(String(host || '').trim().toLowerCase())
}

/** 规范化监听地址，去掉 IPv6 方括号。 */
function normalizeHost(host) {
  const text = String(host || '').trim()
  if (!text) return '*'
  if (text.startsWith('[') && text.endsWith(']')) return text.slice(1, -1)
  return text
}

/** 由记录中的原始端口字段拆出端口号。 */
function pickPort(record) {
  const direct = toFiniteNumber(record.port)
  if (direct !== null) return direct
  const local = String(record.localAddress || record.address || record.local || '')
  const match = local.match(/:(\d+)$/)
  return match ? Number(match[1]) : null
}

/** 由记录中拆出监听地址。 */
function pickHost(record) {
  if (record.address && record.port !== undefined) return normalizeHost(record.address)
  if (record.host) return normalizeHost(record.host)
  const local = String(record.localAddress || record.local || '')
  const match = local.match(/^(.*):\d+$/)
  if (match) return normalizeHost(match[1])
  return '*'
}

/** 修整进程名：旧版宿主用 lsof 解析时，非 ASCII 进程名可能被截断/转义成 `?\x89\x8b`。 */
function cleanProcessName(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  if (!/\\x[0-9a-fA-F]{2}/.test(text)) {
    return /[\uFFFD\u0000-\u001f]/.test(text) ? '' : text
  }
  // 整串只由可打印 ASCII 和 \xNN 转义组成时，尝试还原成 UTF-8；否则视为不可读的残片。
  if (!/^[\x20-\x7e]*(?:\\x[0-9a-fA-F]{2}[\x20-\x7e]*)*$/.test(text)) return ''
  const bytes = []
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '\\' && text[index + 1] === 'x') {
      bytes.push(parseInt(text.slice(index + 2, index + 4), 16))
      index += 3
    } else {
      bytes.push(text.charCodeAt(index))
    }
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)).trim()
  } catch {
    return ''
  }
}

/** 统一读取进程名。 */
function pickProcessName(record) {
  return cleanProcessName(record.name || record.processName || record.process || record.exe || record.command)
}

/** 读取 CPU 占用；默认按百分比解释，宿主明确给出比例时才换算。 */
function pickCpu(record) {
  const value = toFiniteNumber(record.cpu ?? record.cpuPercent ?? record.cpuUsage)
  if (value === null) return null
  const isRatio = record.cpuUnit === 'ratio' || record.cpuRatio === true
  return isRatio ? value * 100 : value
}

/** 读取内存占用，兼容字节数与可读文本。 */
function pickMemory(record) {
  const candidates = [record.memoryBytes, record.memBytes, record.memory, record.mem, record.memoryUsage, record.rss]
  for (const candidate of candidates) {
    const bytes = parseBytes(candidate)
    if (bytes !== null) return bytes
  }
  return null
}

/** 读取启动时间，兼容秒/毫秒时间戳与 ISO 文本。 */
function pickStartedAt(record) {
  const raw = record.startedAt ?? record.startTime ?? record.started
  if (raw === null || raw === undefined || raw === '') return null
  if (typeof raw === 'number' || /^\d+$/.test(String(raw))) {
    const numeric = Number(raw)
    if (!Number.isFinite(numeric)) return null
    return numeric < 1e12 ? numeric * 1000 : numeric
  }
  const parsed = Date.parse(String(raw))
  return Number.isNaN(parsed) ? null : parsed
}

/** 生成一条端口占用记录。 */
export function normalizeEntry(record, index) {
  const port = pickPort(record)
  const protocol = normalizeProtocol(record.protocol || record.proto || record.type)
  const pid = toFiniteNumber(record.pid ?? record.processId)
  const processName = pickProcessName(record)
  const host = pickHost(record)
  const key = [
    protocol,
    host,
    port ?? 'x',
    pid ?? 'x',
    processName || index
  ].join('|')

  return {
    key,
    port,
    protocol,
    host,
    wildcard: isWildcardHost(host),
    pid: pid !== null && pid >= 0 ? Math.round(pid) : null,
    processName: processName || (pid === 0 ? 'System Idle Process' : '未知进程'),
    command: String(record.command || record.cmd || record.path || record.executablePath || '').trim(),
    cpu: pickCpu(record),
    memory: pickMemory(record),
    startedAt: pickStartedAt(record),
    status: String(record.status || record.state || '').trim(),
    protected: Boolean(record.protected) || pid === 0
  }
}

/** 归一化并去重，同一协议/地址/端口/进程只保留一条。 */
export function normalizeEntries(records) {
  if (!Array.isArray(records)) return []
  const seen = new Set()
  const entries = []
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index]
    if (!record || typeof record !== 'object') continue
    const entry = normalizeEntry(record, index)
    if (entry.port === null) continue
    if (seen.has(entry.key)) continue
    seen.add(entry.key)
    entries.push(entry)
  }
  return entries
}

/** 扫描结果里的默认排序：端口升序，同端口 TCP 在前。 */
export function sortEntries(entries, sortKey, direction) {
  const factor = direction === 'desc' ? -1 : 1
  const compareText = (left, right) => String(left || '').localeCompare(String(right || ''), 'zh-Hans-CN')
  const compareNumber = (left, right) => {
    const a = Number.isFinite(left) ? left : Number.POSITIVE_INFINITY
    const b = Number.isFinite(right) ? right : Number.POSITIVE_INFINITY
    return a - b
  }

  return [...entries].sort((left, right) => {
    let result = 0
    switch (sortKey) {
      case 'process':
        result = compareText(left.processName, right.processName)
        break
      case 'protocol':
        result = (PROTOCOL_ORDER[left.protocol] ?? 9) - (PROTOCOL_ORDER[right.protocol] ?? 9)
        break
      case 'pid':
        result = compareNumber(left.pid, right.pid)
        break
      case 'cpu':
        result = compareNumber(left.cpu, right.cpu)
        break
      case 'memory':
        result = compareNumber(left.memory, right.memory)
        break
      case 'port':
      default:
        result = compareNumber(left.port, right.port)
        break
    }
    if (result === 0) result = (PROTOCOL_ORDER[left.protocol] ?? 9) - (PROTOCOL_ORDER[right.protocol] ?? 9)
    if (result === 0) result = compareNumber(left.port, right.port)
    if (result === 0) result = compareText(left.processName, right.processName)
    return result * factor
  })
}

/** 按关键词过滤：端口、PID、进程名、命令行、地址都参与匹配。 */
export function filterEntries(entries, keyword) {
  const query = String(keyword || '').trim().toLowerCase()
  if (!query) return entries
  return entries.filter((entry) => {
    return entry.port !== null && (
      String(entry.port).includes(query)
      || String(entry.pid ?? '').includes(query)
      || entry.processName.toLowerCase().includes(query)
      || entry.command.toLowerCase().includes(query)
      || entry.host.toLowerCase().includes(query)
      || entry.protocol.toLowerCase().includes(query)
    )
  })
}

/** 计算分页信息，非法输入回退到第一页。 */
export function paginate(entries, page, pageSize) {
  const size = Math.max(1, Math.floor(pageSize) || 10)
  const total = entries.length
  const totalPages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages)
  const start = (current - 1) * size
  return {
    items: entries.slice(start, start + size),
    page: current,
    pageSize: size,
    total,
    totalPages,
    rangeStart: total ? start + 1 : 0,
    rangeEnd: Math.min(start + size, total)
  }
}

/** 生成紧凑页码序列，过长时使用省略号。 */
export function pageNumbers(current, totalPages, maxButtons = 7) {
  if (totalPages <= maxButtons) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  const pages = new Set([1, totalPages, current])
  pages.add(current - 1)
  pages.add(current + 1)
  if (current <= 3) {
    pages.add(2)
    pages.add(3)
  }
  if (current >= totalPages - 2) {
    pages.add(totalPages - 1)
    pages.add(totalPages - 2)
  }
  const sorted = [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b)
  const result = []
  let previous = 0
  for (const page of sorted) {
    if (page - previous > 1) result.push(`gap-${page}`)
    result.push(page)
    previous = page
  }
  return result
}

/** 汇总概览指标。 */
export function summarize(entries) {
  const ports = new Set()
  const processes = new Set()
  const protocols = { TCP: 0, UDP: 0 }
  let publicCount = 0
  let highRiskCount = 0

  for (const entry of entries) {
    if (entry.port !== null) ports.add(entry.port)
    if (entry.pid !== null) processes.add(entry.pid)
    if (entry.protocol === 'UDP') protocols.UDP += 1
    else protocols.TCP += 1
    if (!entry.wildcard) continue
    publicCount += 1
    const riskyHost = entry.host === '0.0.0.0' || entry.host === '::' || entry.host === '*'
    if (riskyHost && !entry.protected) highRiskCount += 1
  }

  return {
    total: entries.length,
    ports: ports.size,
    processes: processes.size,
    tcp: protocols.TCP,
    udp: protocols.UDP,
    publicCount,
    highRiskCount
  }
}

/** 常见的开发端口，用于识别当前记录是否属于开发服务。 */
const DEV_PORTS = new Set([
  3000, 3001, 4200, 5173, 5174, 5500, 5555, 7000, 7070, 8000, 8001, 8080, 8081, 8088,
  8090, 8443, 8888, 9000, 9090, 9229, 30000, 50000
])

/** 标记开发端口。 */
export function isDevPort(port) {
  return DEV_PORTS.has(port)
}

/** 把监听地址翻译成易读说明。 */
export function describeHost(host) {
  const text = String(host || '')
  if (text === '*' || text === '0.0.0.0') return '全部 IPv4 网卡'
  if (text === '::' || text === '[::]') return '全部 IPv6 网卡'
  if (text === '127.0.0.1' || text === '::1' || text === 'localhost') return '仅本机'
  return text
}

/** 根据监听记录生成可在页面展示的本地风险提示。 */
export function localFindings(entries) {
  const findings = []
  const seen = new Set()
  const push = (id, level, title, detail, ports) => {
    if (seen.has(id)) return
    seen.add(id)
    findings.push({ id, level, title, detail, ports })
  }

  const publicEntries = entries.filter((entry) => entry.wildcard && entry.host !== '127.0.0.1' && entry.host !== '::1')
  const databasePorts = publicEntries.filter((entry) => [3306, 5432, 6379, 27017, 1433, 1521, 9200, 11211].includes(entry.port))
  if (databasePorts.length) {
    push(
      'database-exposed',
      'high',
      '数据库端口对全部网卡开放',
      'MySQL、PostgreSQL、Redis、MongoDB 等数据库端口不应直接暴露在所有网卡上，建议改为只监听 127.0.0.1 或加访问控制。',
      databasePorts.map((entry) => entry.port)
    )
  }

  const devPublic = publicEntries.filter((entry) => isDevPort(entry.port))
  if (devPublic.length) {
    push(
      'dev-exposed',
      'medium',
      '开发服务监听全部网卡',
      '本地开发服务器（Vite、Webpack、Node 等）默认应只绑定本机；对局域网开放后，同网段设备可以直接访问到你的调试接口。',
      devPublic.map((entry) => entry.port)
    )
  }

  const remoteShells = entries.filter((entry) => [22, 23, 3389, 5900].includes(entry.port) && entry.wildcard)
  if (remoteShells.length) {
    push(
      'remote-shell',
      'high',
      '远程管理端口对外开放',
      'SSH、Telnet、RDP、VNC 对外监听时容易被暴力破解或扫描，请确认确有需要并做好强密码/密钥与防火墙限制。',
      remoteShells.map((entry) => entry.port)
    )
  }

  const systemPorts = entries.filter((entry) => entry.port < 1024 && !entry.protected)
  if (systemPorts.length) {
    push(
      'system-port',
      'low',
      '普通进程占用了系统端口',
      '1024 以下的端口通常属于系统服务；如果不是你主动启动的服务，值得确认一下它的来源。',
      systemPorts.map((entry) => entry.port)
    )
  }

  const duplicated = new Map()
  for (const entry of entries) {
    const list = duplicated.get(entry.port) || []
    list.push(entry)
    duplicated.set(entry.port, list)
  }
  const shared = [...duplicated.entries()].filter(([, list]) => {
    return list.length > 1 && new Set(list.map((entry) => entry.protocol)).size > 1
  })
  if (shared.length) {
    push(
      'tcp-udp-shared',
      'low',
      '同一端口同时被 TCP 与 UDP 占用',
      '这通常是正常的双协议服务；如果某个应用启动时报端口占用，先确认是否真的需要两个协议同时监听。',
      shared.map(([port]) => port)
    )
  }

  return findings
}
