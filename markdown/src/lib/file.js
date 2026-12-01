/* 文件读写：统一 UTF-8 编解码与宿主 file API 的错误映射。
 * 所有路径都必须是绝对路径；宿主按会话授权，对话框选中项会自动授权。
 */

/** 从路径里取文件名。 */
export function baseName(path) {
  if (!path) return ''
  const normalized = String(path).replace(/\\/g, '/')
  return normalized.slice(normalized.lastIndexOf('/') + 1)
}

/** 取目录部分，兼容 Windows 与 POSIX。 */
export function dirName(path) {
  if (!path) return ''
  const normalized = String(path).replace(/\\/g, '/')
  const index = normalized.lastIndexOf('/')
  return index <= 0 ? normalized : normalized.slice(0, index)
}

/** 取扩展名（小写，含点）。 */
export function extName(path) {
  const name = baseName(path)
  const index = name.lastIndexOf('.')
  return index > 0 ? name.slice(index).toLowerCase() : ''
}

/** 拼路径，保留原始分隔符风格。 */
export function joinPath(directory, name) {
  if (!directory) return name
  const separator = directory.includes('\\') ? '\\' : '/'
  const trimmed = directory.replace(/[\\/]+$/, '')
  return `${trimmed}${separator}${name}`
}

/** 是否是绝对路径。 */
export function isAbsolutePath(path) {
  return /^[a-zA-Z]:[\\/]/.test(path) || String(path).startsWith('/') || String(path).startsWith('\\\\')
}

/** 解码字节为文本：识别 UTF-8 BOM 与 UTF-16。 */
export function decodeBytes(buffer) {
  const bytes = new Uint8Array(buffer)
  // UTF-16 LE BOM。
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(bytes.subarray(2)), encoding: 'utf-16le' }
  }
  // UTF-16 BE BOM。
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(bytes.subarray(2)), encoding: 'utf-16be' }
  }
  // UTF-8 BOM。
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { text: new TextDecoder('utf-8').decode(bytes.subarray(3)), encoding: 'utf-8-bom' }
  }
  return { text: new TextDecoder('utf-8').decode(bytes), encoding: 'utf-8' }
}

/** 编码文本为字节，按原编码写回。 */
export function encodeText(text, encoding) {
  if (encoding === 'utf-16le') {
    const body = new TextEncoder().encode(text)
    // TextEncoder 只输出 UTF-8，UTF-16 需要手工处理 BMP 之外的代理对。
    const units = text.length
    const buffer = new ArrayBuffer(units * 2)
    const view = new DataView(buffer)
    for (let index = 0; index < units; index += 1) {
      view.setUint16(index * 2, text.charCodeAt(index), true)
    }
    return buffer
  }
  if (encoding === 'utf-16be') {
    const units = text.length
    const buffer = new ArrayBuffer(units * 2)
    const view = new DataView(buffer)
    for (let index = 0; index < units; index += 1) {
      view.setUint16(index * 2, text.charCodeAt(index), false)
    }
    return buffer
  }
  const bytes = new TextEncoder().encode(text)
  if (encoding === 'utf-8-bom') {
    const withBom = new Uint8Array(bytes.length + 3)
    withBom.set([0xef, 0xbb, 0xbf], 0)
    withBom.set(bytes, 3)
    return withBom.buffer
  }
  return bytes.buffer
}

/** 读取整个文件。返回 { ok, text, encoding, size, code, message }。 */
export async function readTextFile(api, path) {
  if (!api?.file?.read) return { ok: false, code: 'NOT_SUPPORTED', message: '宿主不支持读取文件' }
  const chunks = []
  let offset = 0
  let size = 0
  for (;;) {
    const chunk = await api.file.read({ path, offset, length: 8 * 1024 * 1024 })
    if (!chunk?.ok) {
      return { ok: false, code: chunk?.code || 'failed', message: chunk?.message || '读取失败' }
    }
    size = chunk.size ?? size
    const data = chunk.data
    if (data && data.byteLength) {
      chunks.push(new Uint8Array(data))
      offset += data.byteLength
    }
    if (chunk.eof) break
    // 防御：宿主返回空块且未声明 eof 时避免死循环。
    if (!data || !data.byteLength) break
  }
  const total = chunks.reduce((sum, item) => sum + item.byteLength, 0)
  const merged = new Uint8Array(total)
  let position = 0
  for (const chunk of chunks) {
    merged.set(chunk, position)
    position += chunk.byteLength
  }
  const { text, encoding } = decodeBytes(merged.buffer)
  return { ok: true, text, encoding, size: size || total }
}

/** 写入整个文件。返回 { ok, path, code, message }。 */
export async function writeTextFile(api, path, text, encoding = 'utf-8') {
  if (!api?.file?.write) return { ok: false, code: 'NOT_SUPPORTED', message: '宿主不支持写入文件' }
  const data = encodeText(text, encoding)
  const result = await api.file.write({ path, data, mimeType: 'text/markdown' })
  return {
    ok: Boolean(result?.ok),
    path: result?.path || path,
    code: result?.code,
    message: result?.message
  }
}

/** 确保路径在会话授权集合内。拖放得到的路径必须先登记。 */
export async function grantPaths(api, paths) {
  if (!api?.file?.grant) return { ok: false, granted: [], rejected: paths.map((path) => ({ path, reason: 'not-supported' })) }
  try {
    const result = await api.file.grant(paths)
    return result && typeof result === 'object'
      ? result
      : { ok: false, granted: [], rejected: paths.map((path) => ({ path, reason: 'invalid' })) }
  } catch {
    return { ok: false, granted: [], rejected: paths.map((path) => ({ path, reason: 'failed' })) }
  }
}

/** 把宿主错误码翻译成可读中文。 */
export function describeFileError(code, message) {
  const table = {
    'not-granted': '当前会话未获得该文件的读写授权',
    invalid: '路径无效，必须是绝对路径',
    ENOENT: '文件不存在',
    EISDIR: '目标是一个目录',
    EACCES: '没有访问权限',
    EPERM: '系统拒绝了该操作',
    EBUSY: '文件正被其他程序占用',
    EFBIG: '文件超过单次写入上限',
    NOT_SUPPORTED: '宿主版本不支持该操作',
    INTERNAL: '宿主内部错误',
    failed: '操作系统拒绝了写入'
  }
  return table[code] || message || '操作失败'
}
