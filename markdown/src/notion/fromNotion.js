/* Notion blocks -> Markdown。
 *
 * 目标是把后端块树尽可能还原成人能读、编辑器能继续处理的 Markdown。
 * 不认识的块类型一律降级为文本或递归其子块，任何情况下都不抛异常。
 */

/** 列表默认缩进宽度。 */
const DEFAULT_INDENT = 2

/**
 * 包装行内代码；内容里含反引号时加长定界符。
 * @param {string} text
 * @returns {string}
 */
function wrapCode(text) {
  if (!text) return ''
  const longest = (text.match(/`+/g) || []).reduce((max, run) => Math.max(max, run.length), 0)
  if (longest === 0) return `\`${text}\``
  const fence = '`'.repeat(longest + 1)
  return `${fence} ${text} ${fence}`
}

/**
 * 取出 rich_text 元素的格式标记。
 * @param {object} item
 * @returns {object}
 */
function annotationsOf(item) {
  const annotations = (item && item.annotations) || {}
  return {
    bold: Boolean(annotations.bold),
    italic: Boolean(annotations.italic),
    code: Boolean(annotations.code),
    strikethrough: Boolean(annotations.strikethrough),
    highlight: annotations.color === 'yellow_background'
  }
}

/**
 * 取元素的链接地址。
 * @param {object} item
 * @returns {string}
 */
function linkOf(item) {
  return item?.href || item?.text?.link?.url || ''
}

/**
 * 取元素的纯文本内容。
 * @param {object} item
 * @returns {string}
 */
function contentOf(item) {
  if (typeof item?.plain_text === 'string') return item.plain_text
  return item?.text?.content || ''
}

/**
 * 分组键：格式完全一致且相邻的元素合并成一组，标记只包一层。
 * 链接不参与分组，否则粗体中的链接会把粗体标记切断。
 * @param {object} item
 * @returns {string}
 */
function annotationKey(item) {
  const flags = annotationsOf(item)
  return `${flags.bold}|${flags.italic}|${flags.strikethrough}|${flags.highlight}`
}

/**
 * 渲染一个格式组，标记由外到内：bold、italic、strike、highlight、code、link。
 * @param {Array<object>} group
 * @returns {string}
 */
function renderGroup(group) {
  if (!group.length) return ''
  const flags = annotationsOf(group[0])
  let out = group.map((item) => {
    let text = contentOf(item)
    if (!text) return ''
    if (annotationsOf(item).code) text = wrapCode(text)
    const url = linkOf(item)
    if (url) text = `[${text}](${url})`
    return text
  }).join('')
  if (!out) return ''
  if (flags.highlight) out = `==${out}==`
  if (flags.strikethrough) out = `~~${out}~~`
  if (flags.italic) out = `*${out}*`
  if (flags.bold) out = `**${out}**`
  return out
}

/**
 * rich_text 数组 -> Markdown 行内文本。
 * @param {Array<object>} richText
 * @returns {string}
 */
function renderRichText(richText) {
  if (!Array.isArray(richText)) return ''
  const parts = []
  let group = []
  let key = ''
  const flush = () => {
    if (group.length) parts.push(renderGroup(group))
    group = []
  }
  for (const item of richText) {
    if (!item || typeof item !== 'object') continue
    // 行内公式没有对应的行内语法，直接输出表达式，并打断格式分组。
    if (item.type === 'equation') {
      flush()
      const expression = item.equation?.expression || ''
      if (expression) parts.push(expression)
      key = ''
      continue
    }
    const next = annotationKey(item)
    if (key && next !== key) flush()
    key = next
    group.push(item)
  }
  flush()
  return parts.join('')
}

/**
 * rich_text 数组 -> 纯文本。用于代码块等不应再套行内标记的位置。
 * @param {Array<object>} richText
 * @returns {string}
 */
function renderPlainText(richText) {
  if (!Array.isArray(richText)) return ''
  return richText
    .map((item) => (typeof item?.plain_text === 'string' ? item.plain_text : (item?.text?.content || '')))
    .join('')
}

/**
 * 块是否带子块。
 * @param {object} block
 * @returns {boolean}
 */
function hasChildren(block) {
  return Array.isArray(block.children) && block.children.length > 0
}

/**
 * 判断一个块是否有可见内容。
 * @param {object} block
 * @returns {boolean}
 */
function hasContent(block) {
  if (!block || typeof block !== 'object' || !block.type) return false
  if (block.archived || block.in_trash) return false
  const data = block[block.type]
  if (!data || typeof data !== 'object') return false
  if (typeof data.title === 'string' && data.title) return true
  if (typeof data.url === 'string' && data.url) return true
  // 媒体块的地址嵌在 external / file 里，没有 caption 时也要保留。
  if (typeof data.external?.url === 'string' && data.external.url) return true
  if (typeof data.file?.url === 'string' && data.file.url) return true
  if (typeof data.expression === 'string' && data.expression) return true
  if (Array.isArray(data.rich_text) && data.rich_text.length) return true
  if (Array.isArray(data.caption) && data.caption.length) return true
  if (hasChildren(block)) return true
  // 表格行挂在 table.children 里，也要算作有内容。
  if (block.type === 'table' && Array.isArray(data.children) && data.children.length) return true
  // 分隔线、空代码块等没有文本也应当保留。
  return block.type === 'divider' || block.type === 'code'
}

/**
 * 判断是否是 Notion 托管的临时签名链接。
 * 这类链接通常一小时后失效，回写时不能再把它当外链写回去，否则原图会被替换成坏链接。
 * @param {string} url
 * @returns {boolean}
 */
export function isExpiringMediaUrl(url) {
  const value = String(url || '')
  if (!value) return false
  return /X-Amz-(Expires|Signature|Credential)/i.test(value)
    || /prod-files-secure\.s3\./i.test(value)
    || /secure\.notion-static\.com/i.test(value)
}

/**
 * 生成缩进前缀。
 * @param {number} depth
 * @param {number} size
 * @returns {string}
 */
function prefix(depth, size) {
  return ' '.repeat(Math.max(0, depth) * size)
}

/**
 * 给多行文本整体加缩进。
 * @param {string} text
 * @param {number} depth
 * @param {number} size
 * @returns {string}
 */
function indentLines(text, depth, size) {
  const pad = prefix(depth, size)
  if (!pad) return text
  return text
    .split('\n')
    .map((line) => (line ? pad + line : line))
    .join('\n')
}

/**
 * 表格单元格转义：竖线会破坏列结构，换行压成空格。
 * @param {string} text
 * @returns {string}
 */
function escapeCell(text) {
  return (text || '').replace(/\n/g, ' ').replace(/\|/g, '\\|')
}

/**
 * 把子块拼到父块文本后面。
 * 列表子块紧贴父行，其他类型用空行分隔，语义更接近原块树。
 * @param {string} text
 * @param {Array<object>} children
 * @param {number} depth 父块的深度，子块深度为 depth + 1
 * @param {object} options
 * @returns {string}
 */
function appendChildren(text, children, depth, options) {
  if (!Array.isArray(children)) return text
  let out = text
  for (const child of children) {
    const rendered = renderBlock(child, depth + 1, options)
    if (!rendered || !rendered.text) continue
    out += rendered.list ? `\n${rendered.text}` : `\n\n${rendered.text}`
  }
  return out
}

/**
 * 渲染 table 块：首行当表头，补一行分隔线。
 * 表格行在请求体里放在 table.children，在响应里是 block.children，两处都读。
 * @param {object} data
 * @param {Array<object>} blockChildren
 * @param {number} depth
 * @param {number} size
 * @returns {?{text: string, list: boolean}}
 */
function renderTable(data, blockChildren, depth, size) {
  const source = Array.isArray(data.children) && data.children.length
    ? data.children
    : (Array.isArray(blockChildren) ? blockChildren : [])
  const rows = source
    .filter((row) => row && row.type === 'table_row' && row.table_row)
    .map((row) => (Array.isArray(row.table_row.cells) ? row.table_row.cells : []))
  if (!rows.length) return null
  const width = Math.max(1, ...rows.map((cells) => cells.length))
  const lines = rows.map((cells) => {
    const values = []
    for (let column = 0; column < width; column += 1) {
      values.push(escapeCell(renderRichText(cells[column] || [])))
    }
    return `| ${values.join(' | ')} |`
  })
  const separator = `| ${Array.from({ length: width }, () => '---').join(' | ')} |`
  lines.splice(1, 0, separator)
  return { text: indentLines(lines.join('\n'), depth, size), list: false }
}

/**
 * 渲染单个块。
 * @param {object} block
 * @param {number} depth 嵌套深度，0 为顶层
 * @param {object} options
 * @returns {?{text: string, list: boolean}}
 */
function renderBlock(block, depth, options) {
  if (!hasContent(block)) return null
  const size = Number(options.indentSize) > 0 ? Number(options.indentSize) : DEFAULT_INDENT
  const data = block[block.type] || {}
  const pad = prefix(depth, size)
  const richText = renderRichText(data.rich_text)
  const children = Array.isArray(block.children) ? block.children : []

  switch (block.type) {
    case 'heading_1':
    case 'heading_2':
    case 'heading_3': {
      const level = Number(block.type.slice(-1)) || 1
      // 可折叠标题（is_toggleable）的子块必须一起输出，否则保存时会当成「用户删除了」。
      const nested = appendChildren('', children, depth, options)
      return { text: pad + `${'#'.repeat(level)} ${richText}` + nested, list: false }
    }

    case 'paragraph': {
      const body = indentLines(richText, depth, size)
      const nested = appendChildren('', children, depth, options)
      if (!body) return nested.trim() ? { text: nested.replace(/^\n+/, ''), list: false } : null
      return { text: body + nested, list: false }
    }

    case 'bulleted_list_item':
      return {
        text: `${pad}- ${richText}${appendChildren('', children, depth, options)}`,
        list: true
      }

    case 'numbered_list_item':
      return {
        text: `${pad}1. ${richText}${appendChildren('', children, depth, options)}`,
        list: true
      }

    case 'to_do': {
      const checked = data.checked ? 'x' : ' '
      return {
        text: `${pad}- [${checked}] ${richText}${appendChildren('', children, depth, options)}`,
        list: true
      }
    }

    case 'quote': {
      const quote = (richText || '').split('\n').map((line) => `${pad}> ${line}`).join('\n')
      const nested = appendChildren('', children, depth, options)
      if (!quote.trim()) return nested.trim() ? { text: nested.replace(/^\n+/, ''), list: false } : null
      return { text: quote + nested, list: false }
    }

    case 'code': {
      const language = data.language && data.language !== 'plain text' ? data.language : ''
      // 代码块内容必须原样输出，不能再套行内标记。
      const body = renderPlainText(data.rich_text)
      const inner = body ? `${indentLines(body, depth, size)}\n` : ''
      const fence = `${pad}\`\`\`${language}`
      return { text: `${fence}\n${inner}${pad}\`\`\``, list: false }
    }

    case 'divider':
      return { text: `${pad}---`, list: false }

    case 'image': {
      const url = (data.external && data.external.url) || (data.file && data.file.url) || ''
      if (!url) return null
      const alt = renderRichText(data.caption).replace(/[\[\]\n]/g, ' ')
      return { text: `${pad}![${alt}](${url})`, list: false }
    }

    case 'table':
      return renderTable(data, children, depth, size)

    case 'table_row': {
      // 不在 table 块内的孤立行没有表头信息，降级为一行管道文本。
      const cells = (Array.isArray(data.cells) ? data.cells : []).map((cell) => escapeCell(renderRichText(cell)))
      return { text: `${pad}| ${cells.join(' | ')} |`, list: false }
    }

    case 'bookmark':
    case 'link_preview': {
      const url = data.url || ''
      if (!url) return null
      return { text: `${pad}[${url}](${url})`, list: false }
    }

    case 'embed':
    case 'video':
    case 'audio':
    case 'file':
    case 'pdf': {
      const url = data.url || (data.external && data.external.url) || (data.file && data.file.url) || ''
      if (!url) return null
      return { text: `${pad}[${url}](${url})`, list: false }
    }

    case 'equation': {
      const expression = data.expression || ''
      if (!expression) return null
      return { text: `${pad}${expression}`, list: false }
    }

    case 'synced_block':
    case 'column_list':
    case 'column':
    case 'toggle':
    case 'callout': {
      // 结构型 / 容器型块没有直接的 Markdown 对应。
      // 子块在语义上是兄弟节点而不是子项，摊平到当前层级，不加缩进。
      const body = appendChildren(richText, children, depth - 1, options)
      if (!body.trim()) return null
      return { text: body.replace(/^\n+/, ''), list: false }
    }

    case 'child_page':
      return { text: `${pad}${data.title || ''}`, list: false }

    case 'child_database':
      return { text: `${pad}${data.title || ''}`, list: false }

    case 'table_of_contents':
    case 'breadcrumb':
      return null

    default: {
      // 未知块类型：有子块就递归，有文本就输出纯文本。
      const fallback = appendChildren(richText, children, depth, options)
      if (!fallback.trim()) return null
      return { text: fallback, list: false }
    }
  }
}

/**
 * Notion block 数组 -> Markdown 字符串。
 * @param {Array<object>} blocks
 * @param {object} [options]
 * @param {number} [options.indentSize=2] 嵌套缩进空格数
 * @returns {string}
 */
export function blocksToMarkdown(blocks, options = {}) {
  if (!Array.isArray(blocks) || !blocks.length) return ''
  const size = Number(options.indentSize) > 0 ? Number(options.indentSize) : DEFAULT_INDENT
  const parts = []
  for (const block of blocks) {
    const rendered = renderBlock(block, 0, { ...options, indentSize: size })
    if (rendered && rendered.text) parts.push(rendered)
  }
  let out = ''
  let previousList = false
  for (const part of parts) {
    if (!out) {
      out = part.text
    } else if (previousList && part.list) {
      out += `\n${part.text}`
    } else {
      out += `\n\n${part.text}`
    }
    previousList = part.list
  }
  return out
}
