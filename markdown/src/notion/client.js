/* Notion HTTP 封装：认证、版本头、限速重试与错误映射。
 * 请求统一交给宿主主进程代发（api.network.fetch），避免渲染进程被 CORS 拦截。
 */

import { ERROR_TEXT, NOTION_BASE, NOTION_ERROR, NOTION_VERSION } from './contract.js'

/** 429 限速时最多重试的次数。 */
const MAX_RETRIES = 3

/** 指数退避的基础等待时间：1s、2s、4s。 */
const RETRY_BASE_DELAY_MS = 1000

/** 单次重试的等待上限。 */
const RETRY_MAX_DELAY_MS = 4000

/** HTTP 状态码到契约错误码的映射，未列出的状态归入 UNKNOWN。 */
const HTTP_ERROR_CODES = {
  400: NOTION_ERROR.INVALID,
  401: NOTION_ERROR.UNAUTHORIZED,
  403: NOTION_ERROR.FORBIDDEN,
  404: NOTION_ERROR.NOT_FOUND,
  429: NOTION_ERROR.RATE_LIMITED
}

/** 构造带错误码的异常，message 统一取契约里的中文文案。 */
function createError(code, { status = 0, detail = null } = {}) {
  const error = new Error(ERROR_TEXT[code] || ERROR_TEXT.UNKNOWN)
  error.name = 'NotionError'
  error.code = code
  error.status = status
  error.detail = detail
  return error
}

/** 拼出完整地址，允许调用方直接传绝对地址。 */
function resolveUrl(path) {
  const text = String(path || '')
  if (/^https?:\/\//i.test(text)) return text
  return `${NOTION_BASE}${text.startsWith('/') ? '' : '/'}${text}`
}

/** 读取响应头，兼容 Headers 实例与普通对象。 */
function readHeader(response, name) {
  const headers = response?.headers
  if (!headers) return ''
  if (typeof headers.get === 'function') {
    const value = headers.get(name)
    return value == null ? '' : String(value)
  }
  const key = Object.keys(headers).find((item) => item.toLowerCase() === name.toLowerCase())
  return key ? String(headers[key] ?? '') : ''
}

/** 用 setTimeout 等待指定毫秒数。 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 解析 Retry-After，既支持秒数也支持 HTTP 日期。 */
function parseRetryAfter(value) {
  if (!value) return null
  const seconds = Number(value)
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000)
  const time = Date.parse(value)
  return Number.isFinite(time) ? Math.max(0, time - Date.now()) : null
}

/** 读取错误响应体，尽可能保留 Notion 的原始返回。 */
async function readErrorBody(response) {
  try {
    if (typeof response?.text !== 'function') return null
    const raw = await response.text()
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return raw.slice(0, 500)
    }
  } catch {
    return null
  }
}

/** 读取成功响应体；空响应或非 JSON 内容返回 null。 */
async function readJsonBody(response) {
  if (typeof response?.json !== 'function') return null
  try {
    return await response.json()
  } catch {
    return null
  }
}

/**
 * 创建 Notion 客户端。
 * getToken 在每次请求前调用，令牌变更后无需重建客户端。
 */
export function createNotionClient({ api, getToken } = {}) {
  const network = api?.network
  if (typeof network?.fetch !== 'function') throw createError(NOTION_ERROR.NO_NETWORK)
  // 绑定宿主 network 对象，避免部分实现依赖 this。
  const fetchImpl = network.fetch.bind(network)

  /** 发出单次请求，不做重试。 */
  async function requestOnce(path, { method = 'GET', body } = {}) {
    const rawToken = typeof getToken === 'function' ? await getToken() : getToken
    const token = String(rawToken ?? '').trim()
    if (!token) throw createError(NOTION_ERROR.NO_TOKEN)

    let response
    try {
      response = await fetchImpl(resolveUrl(path), {
        method,
        // 成对数组写法按顺序发送，同名头不会被覆盖，Notion 文档推荐。
        headers: [
          ['Authorization', `Bearer ${token}`],
          ['Notion-Version', NOTION_VERSION],
          ['Content-Type', 'application/json']
        ],
        body: body === undefined ? undefined : JSON.stringify(body)
      })
    } catch (error) {
      const networkCode = error?.code
      throw createError(networkCode ? NOTION_ERROR.NETWORK : NOTION_ERROR.UNKNOWN, {
        detail: { code: networkCode || '', message: error?.message || '' }
      })
    }

    const status = Number(response?.status) || 0
    const ok = response?.ok ?? (status >= 200 && status < 300)
    if (!ok) {
      const code = HTTP_ERROR_CODES[status] || NOTION_ERROR.UNKNOWN
      // 契约里 NOT_FOUND 的文案已包含「可能未共享给集成」，与 Notion 返回 404 的行为对应。
      const error = createError(code, { status, detail: await readErrorBody(response) })
      if (code === NOTION_ERROR.RATE_LIMITED) {
        const retryAfterMs = parseRetryAfter(readHeader(response, 'retry-after'))
        if (retryAfterMs !== null) error.retryAfterMs = retryAfterMs
      }
      throw error
    }

    if (status === 204) return null
    return readJsonBody(response)
  }

  /** 统一请求入口：429 时按 Retry-After 或指数退避自动重试。 */
  async function request(path, { method = 'GET', body, retry = true } = {}) {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await requestOnce(path, { method, body })
      } catch (error) {
        const canRetry = retry !== false && error?.code === NOTION_ERROR.RATE_LIMITED && attempt < MAX_RETRIES
        if (!canRetry) throw error
        // 服务端给了 Retry-After 就按它等，否则按 1s、2s、4s 指数退避；单次最长 4 秒，避免界面长时间无响应。
        const backoff = Math.min(RETRY_BASE_DELAY_MS * 2 ** attempt, RETRY_MAX_DELAY_MS)
        const delay = Math.min(Math.max(error.retryAfterMs ?? 0, backoff), RETRY_MAX_DELAY_MS)
        await sleep(delay)
      }
    }
  }

  return { request }
}
