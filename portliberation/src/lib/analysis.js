import { buildAnalysisRows, localFindings } from './ports.js'
import { createAiRequest, describeError, isAiAvailable } from './bridge.js'
import { formatBytes, formatPercent, truncate } from './format.js'

/** 系统提示：约束模型给出可执行的端口排查建议。 */
const SYSTEM_PROMPT = `你是桌面端口排查助手，运行在 ToolZen 的「端口释放大师」插件中。
用户会给你一份本机正在监听的端口列表（JSON）。请：
1. 先用一到两句话概括整体情况。
2. 按风险从高到低列出值得注意的条目，说明端口、进程、监听范围与风险原因。
3. 给出可以执行的处理建议，例如释放端口、改成只监听 127.0.0.1、改用其他端口。
4. 不要编造列表里不存在的进程、端口或文件路径。
5. 使用简体中文，条目式输出，总长度控制在 350 字以内。
如果列表为空或没有明显风险，直接说明「当前端口没有发现明显风险」。`

/** 把一条记录压缩成提示词里的短行。 */
function describeRow(row) {
  const parts = [`端口 ${row.port}/${row.protocol}`]
  if (row.process) parts.push(`进程 ${row.process}`)
  if (row.pid !== null && row.pid !== undefined) parts.push(`PID ${row.pid}`)
  parts.push(`监听 ${row.address}`)
  if (row.cpu !== null && row.cpu !== undefined) parts.push(`CPU ${formatPercent(row.cpu)}`)
  if (row.memory !== null && row.memory !== undefined) parts.push(`内存 ${formatBytes(row.memory)}`)
  if (row.devPort) parts.push('常见开发端口')
  if (row.exposed) parts.push('对所有网卡开放')
  if (row.command) parts.push(`路径 ${truncate(row.command, 120)}`)
  return parts.join(' · ')
}

/** 生成用户消息：本地规则结论 + 精简后的端口列表。 */
export function buildAnalysisPrompt(entries, context = {}) {
  const findings = localFindings(entries)
  const rows = buildAnalysisRows(entries)
  const lines = []

  lines.push(`当前共 ${entries.length} 条监听记录，关键词${context.keyword ? `「${context.keyword}」` : '未设置'}。`)
  if (findings.length) {
    lines.push('本地规则命中的风险：')
    for (const finding of findings) {
      lines.push(`- [${finding.level}] ${finding.title}：${finding.detail}（端口 ${finding.ports.join('、')}）`)
    }
  } else {
    lines.push('本地规则未命中风险。')
  }
  lines.push('端口列表：')
  for (const row of rows) lines.push(`- ${describeRow(row)}`)
  if (entries.length > rows.length) lines.push(`（列表过长，仅提供前 ${rows.length} 条）`)
  return lines.join('\n')
}

/**
 * 发起一次端口分析。
 * @param {object} api 宿主 API。
 * @param {Array} entries 参与分析的条目。
 * @param {{keyword?: string, onDelta?: (delta: string) => void}} context 上下文与流式回调。
 * @returns {{ promise: Promise<{content: string, request: object}>, abort: () => void }}
 */
export function analyzePorts(api, entries, context = {}) {
  if (!isAiAvailable(api)) {
    const error = new Error('宿主未开放 AI 能力（ai:chat），无法进行智能分析')
    error.code = 'unsupported'
    return {
      promise: Promise.reject(error),
      abort: () => {}
    }
  }

  const prompt = buildAnalysisPrompt(entries, { keyword: context.keyword })
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: truncate(prompt, 24000) }
  ]

  const request = createAiRequest(api, messages, context.onDelta || (() => {}))
  return {
    promise: request.promise.then((result) => ({
      content: String(result?.content || '').trim(),
      model: result?.model || '',
      rounds: result?.rounds || 0,
      request
    })),
    abort: request.abort
  }
}

/** 把单条记录解释成一句自然语言，供详情抽屉使用。 */
export function describeEntry(entry) {
  if (!entry) return ''
  const scope = entry.wildcard ? '对局域网开放' : '仅本机或指定地址可访问'
  return `${entry.processName}（PID ${entry.pid ?? '未知'}）正在监听 ${entry.host} 的 ${entry.port} 端口（${entry.protocol}），${scope}。`
}

/** 统一整理分析失败提示。 */
export function describeAnalysisError(error) {
  if (!error) return '分析失败'
  if (error.code === 'AbortError' || error.name === 'AbortError') return '分析已取消'
  if (error.code === 'unsupported') return error.message
  return describeError(error)
}
