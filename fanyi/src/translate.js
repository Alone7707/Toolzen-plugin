/**
 * GLM 对话补全调用层。
 * 网络请求一律走宿主注入的 fetch 实现（api.network.fetch），由主进程代发以绕开渲染进程的同源限制。
 */

/** 智谱开放平台对话补全接口地址。 */
export const DEFAULT_BASE_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
/** 默认模型编码。 */
export const DEFAULT_MODEL = 'glm-4.7-flash'
/** 插件设置在宿主 db 中的键名。 */
export const SETTINGS_KEY = 'translate-settings'
/**
 * 命中限流或服务端错误时的最大重试次数。
 * 免费模型 glm-4.7-flash 在高峰期会返回 429「访问量过大」，实测稍等即可恢复，所以重试给得比较宽。
 */
const MAX_RETRIES = 3
/** 重试基础等待时间，按尝试次数指数增长（1s、2s、4s）。 */
const RETRY_BASE_DELAY_MS = 1000
/**
 * 单次请求的输出 token 上限。
 * 中日韩字符译成英文时字符数与 token 数之比接近 1:2，取 32768 留足余量，
 * 避免接近 8000 字上限的长文被截断；它只是上限，短文本不会因此变慢。
 */
const MAX_OUTPUT_TOKENS = 32768

/** 值得重试的网络错误码：超时通常是瞬时抖动，域名解析失败属于配置问题。 */
const RETRYABLE_NETWORK_CODES = new Set(['ETIMEDOUT'])

/**
 * 构造带重试标记的请求错误。
 * retryable 只在「响应头尚未读到」的阶段为真，避免流式输出到一半重试导致译文重复拼接。
 */
function createRequestError(message, { status = 0, code = '', retryable = false } = {}) {
  const error = new Error(message)
  error.status = status
  error.code = code
  error.retryable = retryable
  return error
}

/** 构造用户主动取消的错误。 */
export function createAbortError() {
  const error = new Error('已取消本次翻译')
  error.name = 'AbortError'
  return error
}

/** 判断错误是否来自用户取消。 */
export function isAbortError(error) {
  return error?.name === 'AbortError' || error?.code === 'ABORT_ERR'
}

/** 默认系统提示词，约束模型只输出译文并保留原文格式。 */
function defaultSystemPrompt({ targetPrompt, sourcePrompt }) {
  const sourceLine = sourcePrompt
    ? `源语言是${sourcePrompt}，请以此为准确认。`
    : '源语言由你自行判断。'
  return [
    `你是一个专业翻译引擎，把用户提供的文本翻译成${targetPrompt}。${sourceLine}`,
    '',
    '规则：',
    '1. 只输出译文本身，不要输出解释、说明、标题、引号或任何前后缀。',
    '2. 完整保留原文的段落划分、换行、缩进、列表符号与 Markdown 标记。',
    '3. 代码块、行内代码、变量名、函数名、文件路径、URL、邮箱地址保持原样不翻译。',
    '4. 占位符（如 {name}、%s、%d、{{var}}、<tag>）保持原样不翻译。',
    '5. 数字、单位、专有名词与产品名保持准确，技术术语使用业界通用译法。',
    '6. 如果原文已经是目标语言，原样返回原文。',
    '7. 忠实于原文的语气与含义，不要增删内容。'
  ].join('\n')
}

/**
 * 生成系统提示词。
 * 自定义提示词里可以用 {target} 占位目标语言名，便于用户改写语气和领域风格。
 */
export function buildSystemPrompt({ targetPrompt, sourcePrompt, customPrompt }) {
  const custom = String(customPrompt ?? '').trim()
  if (custom) return custom.replace(/\{target\}/g, targetPrompt)
  return defaultSystemPrompt({ targetPrompt, sourcePrompt })
}

/** 按原文长度估算输出上限，避免长文被截断、短文浪费配额。 */
export function estimateMaxTokens(text) {
  const length = String(text ?? '').length
  return Math.min(MAX_OUTPUT_TOKENS, Math.max(512, length * 2 + 512))
}

/** 从错误响应体里取出可读信息。 */
async function readErrorDetail(response) {
  try {
    const raw = await response.text()
    if (!raw) return ''
    try {
      const parsed = JSON.parse(raw)
      return String(parsed?.error?.message ?? parsed?.message ?? '').slice(0, 300)
    } catch {
      return raw.slice(0, 300)
    }
  } catch {
    return ''
  }
}

/** 把 HTTP 状态码映射成面向用户的提示，并判断是否值得重试。 */
function describeHttpError(status, detail) {
  if (status === 401 || status === 403) {
    return createRequestError(detail ? `API Key 无效或无权访问该模型：${detail}` : 'API Key 无效或无权访问该模型', { status })
  }
  if (status === 404) {
    return createRequestError(detail ? `接口地址或模型不存在：${detail}` : '接口地址或模型不存在', { status })
  }
  if (status === 429) {
    return createRequestError(detail ? `触发限流：${detail}` : '触发限流，请稍后重试', { status, retryable: true })
  }
  if (status >= 500) {
    return createRequestError(detail ? `模型服务暂时不可用（HTTP ${status}）：${detail}` : `模型服务暂时不可用（HTTP ${status}）`, { status, retryable: true })
  }
  return createRequestError(detail ? `请求失败（HTTP ${status}）：${detail}` : `请求失败（HTTP ${status}）`, { status })
}

/** 把宿主抛出的网络异常转成可读提示。 */
function describeNetworkError(error) {
  const known = {
    ENOTFOUND: '无法解析接口域名，请检查网络或接口地址',
    ETIMEDOUT: '连接接口超时，请检查网络或代理',
    ECONNREFUSED: '接口拒绝连接，请检查接口地址',
    EFBIG: '响应内容超过宿主限制',
    EINVALID_HEADER: '请求头非法，请求未发出',
    NOT_SUPPORTED: '当前环境不支持网络请求，请在 ToolZen 客户端内使用'
  }
  return known[error?.code] ?? (error?.message || '网络请求失败')
}

/** 可被 signal 中断的延时。 */
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(createAbortError())
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

/** 解析非流式响应体。 */
function parseJsonBody(data) {
  const choice = data?.choices?.[0]
  return {
    text: String(choice?.message?.content ?? ''),
    usage: data?.usage ?? null,
    finishReason: String(choice?.finish_reason ?? '')
  }
}

/**
 * 逐块读取 SSE 流。
 * 字节块可能切在半行、甚至半个多字节字符上，所以用 { stream: true } 解码并保留残缺行，
 * 且 reasoning_content 一律丢弃——译文里不该混入思考内容。
 */
async function readStreamBody(response, onDelta) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let text = ''
  let usage = null
  let finishReason = ''

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith(':')) continue
        if (!trimmed.startsWith('data:')) continue

        const payload = trimmed.slice(5).trim()
        if (!payload || payload === '[DONE]') continue

        let chunk
        try {
          chunk = JSON.parse(payload)
        } catch {
          continue
        }

        if (chunk.error) {
          throw createRequestError(String(chunk.error.message ?? '流式响应返回错误'), { code: String(chunk.error.code ?? '') })
        }

        const choice = chunk.choices?.[0]
        const piece = choice?.delta?.content
        if (piece) {
          text += piece
          onDelta?.(piece, text)
        }
        if (choice?.finish_reason) finishReason = String(choice.finish_reason)
        if (chunk.usage) usage = chunk.usage
      }
    }
  } finally {
    // 无论正常结束还是中途抛错，都要释放读取锁，否则宿主侧流不会关闭。
    try {
      await reader.cancel()
    } catch {
      /* 已关闭的流再次取消会抛错，忽略即可 */
    }
  }

  return { text, usage, finishReason }
}

/** 发出一次请求，不做重试。 */
async function requestOnce(options) {
  const {
    fetchImpl,
    apiKey,
    baseUrl,
    model,
    systemPrompt,
    text,
    temperature,
    stream,
    onDelta,
    signal
  } = options

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text }
    ],
    // 翻译是确定性任务，深度思考只会拖慢首字并且可能把推理过程混进正文。
    thinking: { type: 'disabled' },
    stream: Boolean(stream),
    temperature,
    max_tokens: estimateMaxTokens(text)
  }

  let response
  try {
    response = await fetchImpl(baseUrl, {
      method: 'POST',
      headers: [
        ['Content-Type', 'application/json'],
        ['Authorization', `Bearer ${apiKey}`]
      ],
      body: JSON.stringify(body),
      signal
    })
  } catch (error) {
    if (isAbortError(error)) throw createAbortError()
    throw createRequestError(describeNetworkError(error), {
      code: String(error?.code ?? ''),
      retryable: RETRYABLE_NETWORK_CODES.has(error?.code)
    })
  }

  if (!response.ok) {
    throw describeHttpError(response.status, await readErrorDetail(response))
  }

  if (!stream || !response.body) {
    let data
    try {
      data = await response.json()
    } catch {
      throw createRequestError('响应不是合法 JSON，请确认接口地址是否正确')
    }
    return parseJsonBody(data)
  }

  return readStreamBody(response, onDelta)
}

/**
 * 翻译入口：在响应头阶段失败时按指数退避重试，读取流的过程中失败则直接上报，
 * 否则重试会把已经渲染出去的半截译文再拼一遍。
 */
export async function translate(options) {
  let lastError = null

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    if (options.signal?.aborted) throw createAbortError()
    try {
      return await requestOnce(options)
    } catch (error) {
      lastError = error
      const canRetry = error?.retryable === true && !isAbortError(error) && attempt < MAX_RETRIES
      if (!canRetry) throw error
      options.onRetry?.({ attempt: attempt + 1, total: MAX_RETRIES, error })
      await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt, options.signal)
    }
  }

  throw lastError ?? createRequestError('翻译失败')
}
