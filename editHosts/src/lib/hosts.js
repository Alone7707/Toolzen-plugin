/** 系统 hosts 文件的路径探测、读取、编码与写入。 */

export const WIN_HOSTS_PATH = 'C:\\Windows\\System32\\drivers\\etc\\hosts'
export const UNIX_HOSTS_PATH = '/etc/hosts'

/** 读取宿主平台标识；浏览器预览时按 UA 推断。 */
export function detectPlatform(api) {
  if (typeof api?.getPlatform === 'function') {
    try {
      const platform = api.getPlatform()
      if (platform) return platform
    } catch {
      // 宿主方法不可用时退回 UA 判断。
    }
  }
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
  if (/Windows/i.test(ua)) return 'win32'
  if (/Mac OS X|Macintosh/i.test(ua)) return 'darwin'
  return 'linux'
}

/** 当前平台的默认 hosts 路径。 */
export function defaultHostsPath(api) {
  return detectPlatform(api) === 'win32' ? WIN_HOSTS_PATH : UNIX_HOSTS_PATH
}

/** 平台展示名。 */
export function platformLabel(api) {
  const platform = detectPlatform(api)
  if (platform === 'win32') return 'Windows'
  if (platform === 'darwin') return 'macOS'
  return 'Linux'
}

/** 当前平台默认路径的展示形式。 */
export function platformDefaultPathLabel(api) {
  return detectPlatform(api) === 'win32' ? WIN_HOSTS_PATH : UNIX_HOSTS_PATH
}

/**
 * Unix 系统写入 hosts 需要的提权提示。
 * 客户端只以当前用户身份写文件，/etc/hosts 属主是 root，普通用户会被拒绝。
 */
export function unixElevationHint(api) {
  const platform = detectPlatform(api)
  if (platform === 'win32') return ''
  if (platform === 'darwin') {
    return 'macOS 的 /etc/hosts 归 root 所有。若写入被拒绝，可在终端执行：sudo chown $USER /etc/hosts，之后本插件即可直接写入。'
  }
  return 'Linux 的 /etc/hosts 归 root 所有。若写入被拒绝，可在终端执行：sudo chown $USER /etc/hosts，之后本插件即可直接写入。'
}

/** 取路径的父目录。 */
export function hostsDirectory(path) {
  const value = String(path || '')
  const index = Math.max(value.lastIndexOf('\\'), value.lastIndexOf('/'))
  if (index <= 0) return value
  return value.slice(0, index)
}

/** 把路径登记进宿主本会话的授权集合。 */
export async function ensureGranted(api, path) {
  if (typeof api?.file?.grant !== 'function') return { ok: true, skipped: true }
  try {
    const result = await api.file.grant([path])
    const rejected = Array.isArray(result?.rejected)
      ? result.rejected.find((item) => samePath(item?.path, path))
      : null
    if (rejected) return { ok: false, reason: rejected.reason || 'invalid' }
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: 'failed', message: String(error?.message || error) }
  }
}

/** Windows 路径比较忽略大小写与分隔符差异。 */
function samePath(a, b) {
  const normalize = (value) => String(value || '').replace(/\//g, '\\').toLowerCase()
  return normalize(a) === normalize(b)
}

/** 识别文本换行符：以出现次数更多的为准。 */
export function detectNewline(text) {
  const crlf = (text.match(/\r\n/g) || []).length
  const lf = (text.match(/\n/g) || []).length - crlf
  return crlf > lf ? '\r\n' : '\n'
}

/** 解码文件字节：优先 UTF-8，出现替换字符时尝试 GBK。 */
export function decodeBytes(bytes) {
  let encoding = 'utf-8'
  let text
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    encoding = 'utf-8-bom'
    text = new TextDecoder('utf-8').decode(bytes.subarray(3))
  } else {
    text = new TextDecoder('utf-8', { fatal: false }).decode(bytes)
    if (text.includes('\uFFFD')) {
      try {
        const gbk = new TextDecoder('gbk', { fatal: false }).decode(bytes)
        if (!gbk.includes('\uFFFD')) {
          text = gbk
          encoding = 'gbk'
        }
      } catch {
        // 运行环境不支持 GBK 时保留 UTF-8 结果。
      }
    }
  }
  return { text, encoding, newline: detectNewline(text) }
}

/** 把宿主返回的二进制统一成 Uint8Array。 */
function toBytes(data) {
  if (data instanceof Uint8Array) return data
  if (data instanceof ArrayBuffer) return new Uint8Array(data)
  if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
  return new Uint8Array(0)
}

/** 读取 hosts 的原始字节。读取前必须先把路径登记进授权集合。 */
export async function readHostsRaw(api, path) {
  if (typeof api?.file?.read !== 'function') {
    return { ok: false, code: 'NOT_SUPPORTED', message: '当前客户端不支持读取文件内容，请升级 ToolZen 客户端' }
  }
  const grant = await ensureGranted(api, path)
  if (!grant.ok) {
    return { ok: false, code: 'not-granted', message: '无法获得 hosts 文件的读取授权', reason: grant.reason }
  }
  let result
  try {
    result = await api.file.read({ path })
  } catch (error) {
    return { ok: false, code: 'failed', message: String(error?.message || error) }
  }
  if (!result?.ok) {
    const code = /权限|permission/i.test(String(result?.message || '')) ? 'NOT_SUPPORTED' : result?.code || 'failed'
    return { ok: false, code, message: result?.message || '' }
  }
  const bytes = toBytes(result.data)
  return { ok: true, bytes, size: bytes.byteLength }
}

/** 读取 hosts 并解码为文本。 */
export async function readHosts(api, path) {
  const raw = await readHostsRaw(api, path)
  if (!raw.ok) return raw
  return { ok: true, bytes: raw.bytes, size: raw.size, ...decodeBytes(raw.bytes) }
}

/** 把二进制内容写入 hosts 文件。 */
export async function writeHostsBytes(api, path, bytes) {
  if (typeof api?.file?.write !== 'function') {
    return { ok: false, code: 'NOT_SUPPORTED', message: '当前客户端不支持写入文件，请升级 ToolZen 客户端' }
  }
  const grant = await ensureGranted(api, path)
  if (!grant.ok) {
    return { ok: false, code: 'not-granted', message: '无法获得 hosts 文件的写入授权', reason: grant.reason }
  }
  // 复制成独立 ArrayBuffer，避免把带偏移的视图直接交给宿主。
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  try {
    const result = await api.file.write({ path, data: buffer, mimeType: 'text/plain' })
    if (!result?.ok) {
      return { ok: false, code: result?.code || 'failed', message: result?.message || '' }
    }
    return { ok: true, path: result.path || path, bytes: bytes.byteLength }
  } catch (error) {
    return { ok: false, code: 'failed', message: String(error?.message || error) }
  }
}

const READ_ERROR_TEXT = {
  NOT_SUPPORTED: ['当前客户端不支持读取文件', '请升级到支持文件能力的 ToolZen 客户端。'],
  'not-granted': ['无法读取 hosts 文件', '宿主没有授予该路径的读取权限，请确认客户端版本后重试。'],
  ENOENT: ['hosts 文件不存在', '请检查文件路径是否正确，可在设置中修改 hosts 文件路径。'],
  EACCES: ['没有读取权限', '当前用户无权读取该文件，请检查文件属性与安全权限。'],
  EISDIR: ['路径指向的是文件夹', '请检查 hosts 文件路径是否配置正确。'],
  failed: ['读取 hosts 文件失败', '系统拒绝了这次读取，请稍后重试。']
}

/** 把读取错误转成界面可直接展示的标题与说明。 */
export function describeReadError(result, path) {
  const [title, fallback] = READ_ERROR_TEXT[result?.code] || READ_ERROR_TEXT.failed
  return {
    title,
    message: result?.message || fallback,
    detail: path,
    helpIndex: result?.code === 'EACCES' || result?.code === 'not-granted' ? 1 : 0
  }
}

/** 把写入错误转成界面提示。api 用于区分平台给不同建议。 */
export function describeWriteError(result, path, api) {
  if (result?.code === 'NOT_SUPPORTED') {
    return { title: '当前客户端不支持写入文件', message: '请升级到支持文件能力的 ToolZen 客户端。', helpIndex: 0 }
  }
  if (result?.code === 'not-granted') {
    return { title: '宿主拒绝了写入授权', message: 'hosts 文件不在本会话的授权集合里，请重试或检查客户端版本。', helpIndex: 0 }
  }
  if (result?.code === 'EFBIG') {
    return { title: '内容过大', message: 'hosts 内容超过单次写入上限。', helpIndex: 0 }
  }
  const raw = String(result?.message || '')
  if (/EACCES|EPERM|permission|denied|拒绝|只读/i.test(raw)) {
    const hint = unixElevationHint(api)
    return {
      title: 'hosts 文件不可写',
      message: hint || '系统拒绝了写入。请取消 hosts 文件的只读属性，或为当前用户添加写入权限。',
      detail: path,
      helpIndex: hint ? 1 : 0
    }
  }
  return { title: '写入 hosts 失败', message: raw || '系统拒绝了这次写入，请稍后重试。', detail: path, helpIndex: 0 }
}
