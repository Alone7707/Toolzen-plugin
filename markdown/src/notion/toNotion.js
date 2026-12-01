/* Markdown -> Notion blocks。
 *
 * 不使用 markdown-it 的 token：它输出的是 HTML token，反解成 Notion 块树很绕。
 * 这里按行做块级扫描，再对行内文本做一次小型递归解析；
 * 遇到不认识的语法一律降级为普通段落，不抛异常。
 */

import { isSeparatorRow, parseRow } from '../editor/tableWidget.js'

/** Notion rich_text 单个元素的文本上限。 */
const MAX_TEXT_LENGTH = 2000

/** Notion 代码块接受的语言名。 */
const NOTION_LANGUAGES = new Set([
  'abap', 'arduino', 'bash', 'basic', 'c', 'clojure', 'coffeescript', 'c++', 'c#',
  'css', 'dart', 'diff', 'docker', 'elixir', 'elm', 'erlang', 'flow', 'fortran',
  'f#', 'gherkin', 'glsl', 'go', 'graphql', 'groovy', 'haskell', 'html', 'java',
  'javascript', 'json', 'julia', 'kotlin', 'latex', 'less', 'lisp', 'livescript',
  'lua', 'makefile', 'markdown', 'markup', 'matlab', 'mermaid', 'nix', 'objective-c',
  'ocaml', 'pascal', 'perl', 'php', 'plain text', 'powershell', 'prolog', 'protobuf',
  'python', 'r', 'reason', 'ruby', 'rust', 'sass', 'scala', 'scheme', 'scss', 'shell',
  'sql', 'swift', 'typescript', 'vb.net', 'verilog', 'vhdl', 'visual basic',
  'webassembly', 'xml', 'yaml', 'java/c/c++/c#'
])

/** 常见简写到 Notion 语言名的映射；Notion 不认识的值会退化成 plain text。 */
const LANGUAGE_ALIASES = {
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  sh: 'shell',
  zsh: 'shell',
  console: 'shell',
  py: 'python',
  rb: 'ruby',
  rs: 'rust',
  yml: 'yaml',
  md: 'markdown',
  text: 'plain text',
  txt: 'plain text',
  plaintext: 'plain text',
  csharp: 'c#',
  objc: 'objective-c',
  golang: 'go',
  kt: 'kotlin',
  ps1: 'powershell',
  dockerfile: 'docker',
  htm: 'html',
  jsonc: 'json'
}

/** 表格单元格里被转义的竖线占位符。 */
const PIPE_PLACEHOLDER = '\u0000'

/** 行内解析规则，数组顺序即同一位置命中时的优先级。 */
const INLINE_RULES = [
  { type: 'image', pattern: /!\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g },
  { type: 'code', pattern: /`([^`\n]+)`/g },
  { type: 'link', pattern: /\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g },
  { type: 'bold', pattern: /\*\*([^*\n]+)\*\*/g },
  { type: 'strikethrough', pattern: /~~([^~\n]+)~~/g },
  { type: 'highlight', pattern: /==([^=\n]+)==/g },
  { type: 'italic', pattern: /\*([^*\n]+)\*/g }
]

/**
 * 组装 rich_text 元素的 annotations。
 * @param {object} flags 解析过程中累积的格式标记
 * @returns {object}
 */
function buildAnnotations(flags) {
  const annotations = {
    bold: Boolean(flags.bold),
    italic: Boolean(flags.italic),
    code: Boolean(flags.code),
    strikethrough: Boolean(flags.strikethrough)
  }
  // Notion 没有高亮，用黄色背景近似；读取时再还原成 ==text==。
  if (flags.color) annotations.color = flags.color
  return annotations
}

/**
 * 把文本切成不超过 2000 字符的片段。
 * 边界落在代理对中间时回退一位，避免拆坏 emoji。
 * @param {string} content
 * @returns {Array<string>}
 */
function splitText(content) {
  const chunks = []
  let start = 0
  while (content.length - start > MAX_TEXT_LENGTH) {
    let end = start + MAX_TEXT_LENGTH
    const code = content.charCodeAt(end - 1)
    if (code >= 0xd800 && code <= 0xdbff) end -= 1
    chunks.push(content.slice(start, end))
    start = end
  }
  if (start < content.length) chunks.push(content.slice(start))
  return chunks
}

/**
 * 追加一个纯文本片段，超长时拆成多个 rich_text 元素。
 * @param {Array<object>} result 输出的 rich_text 数组
 * @param {string} content 文本
 * @param {object} flags 格式标记
 * @param {string} link 链接地址，空串表示无链接
 */
function pushText(result, content, flags, link) {
  if (!content) return
  for (const chunk of splitText(content)) {
    const element = {
      type: 'text',
      text: { content: chunk },
      annotations: buildAnnotations(flags)
    }
    if (link) element.text.link = { url: link }
    result.push(element)
  }
}

/**
 * 在 source 的 from 之后寻找最先出现的行内标记。
 * 同一位置命中多条规则时，按 INLINE_RULES 的顺序取第一条。
 * @param {string} source
 * @param {number} from 起始偏移
 * @returns {?{rule: object, match: Array<string>, index: number}}
 */
function findInlineMatch(source, from) {
  let best = null
  for (const rule of INLINE_RULES) {
    rule.pattern.lastIndex = from
    const match = rule.pattern.exec(source)
    if (!match) continue
    if (!best || match.index < best.index) best = { rule, match, index: match.index }
  }
  return best
}

/**
 * 解析一段行内 Markdown，返回 rich_text 数组。
 * @param {string} source
 * @param {object} [flags] 从外层继承的格式
 * @param {string} [link] 从外层继承的链接
 * @returns {Array<object>}
 */
function parseInline(source, flags = {}, link = '') {
  const result = []
  if (typeof source !== 'string' || !source) return result
  let index = 0
  while (index < source.length) {
    const found = findInlineMatch(source, index)
    if (!found) {
      pushText(result, source.slice(index), flags, link)
      break
    }
    if (found.index > index) pushText(result, source.slice(index, found.index), flags, link)
    const { rule, match } = found
    if (rule.type === 'code') {
      // 行内代码是原子内容，内部不再解析格式。
      pushText(result, match[1], { ...flags, code: true }, link)
    } else if (rule.type === 'link') {
      const label = match[1] || match[2]
      const url = match[2]
      for (const element of parseInline(label, flags, url)) result.push(element)
    } else if (rule.type === 'image') {
      // 段落里的内联图片没有对应的 Notion 行内块，保留原始 Markdown 文本。
      pushText(result, match[0], flags, link)
    } else {
      const next = { ...flags }
      if (rule.type === 'bold') next.bold = true
      else if (rule.type === 'italic') next.italic = true
      else if (rule.type === 'strikethrough') next.strikethrough = true
      else if (rule.type === 'highlight') next.color = 'yellow_background'
      for (const element of parseInline(match[1], next, link)) result.push(element)
    }
    index = found.index + match[0].length
  }
  return result
}

/**
 * 构造一个带 rich_text 的文本块。
 * @param {string} type heading_1 / paragraph / quote 等
 * @param {Array<object>} richText
 * @returns {object}
 */
function textBlock(type, richText) {
  return { object: 'block', type, [type]: { rich_text: richText } }
}

/**
 * 规范化代码围栏后的语言名。
 * @param {string} raw
 * @returns {string}
 */
function normalizeLanguage(raw) {
  const name = (raw || '').trim().toLowerCase()
  if (!name) return 'plain text'
  if (LANGUAGE_ALIASES[name]) return LANGUAGE_ALIASES[name]
  if (NOTION_LANGUAGES.has(name)) return name
  // Notion 只接受白名单里的语言，未知值直接降级，避免整个请求被拒。
  return 'plain text'
}

/**
 * 把一行表格拆成单元格。
 * 先替换转义竖线再交给 parseRow，避免被拆到错误的位置。
 * @param {string} line
 * @returns {Array<string>}
 */
function splitCells(line) {
  const guarded = line.replace(/\\\|/g, PIPE_PLACEHOLDER)
  return parseRow(guarded).map((cell) => cell.split(PIPE_PLACEHOLDER).join('|'))
}

/**
 * 根据列表标记与内容构造列表项块。
 * @param {string} marker 原始标记，如 -、*、1.
 * @param {string} content 标记之后的内容
 * @returns {object}
 */
function createListItem(marker, content) {
  if (/^\d/.test(marker)) return textBlock('numbered_list_item', parseInline(content))
  const task = /^\[([ xX])\]\s*(.*)$/.exec(content)
  if (task) {
    return {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: parseInline(task[2]),
        checked: task[1].toLowerCase() === 'x'
      }
    }
  }
  return textBlock('bulleted_list_item', parseInline(content))
}

/**
 * 把解析出的表格行转成 Notion table 块（含 table_row children）。
 * @param {Array<Array<string>>} rows 第一行视为表头
 * @returns {object}
 */
function buildTable(rows) {
  const width = Math.max(1, ...rows.map((row) => row.length))
  const children = rows.map((row) => {
    const cells = []
    for (let column = 0; column < width; column += 1) {
      cells.push(parseInline(row[column] || ''))
    }
    return { object: 'block', type: 'table_row', table_row: { cells } }
  })
  // 子行挂在块级 children 上，这是 Notion 创建块时接受的结构。
  return {
    object: 'block',
    type: 'table',
    table: {
      table_width: width,
      has_column_header: true,
      has_row_header: false
    },
    children
  }
}

/**
 * 构造图片块，alt 存进 caption 以便反向还原。
 * @param {string} alt
 * @param {string} url
 * @returns {object}
 */
function buildImage(alt, url) {
  return {
    object: 'block',
    type: 'image',
    image: {
      type: 'external',
      external: { url },
      caption: alt ? parseInline(alt) : []
    }
  }
}

/**
 * Markdown 源文本 -> Notion block 数组。
 * @param {string} markdown
 * @returns {Array<object>}
 */
export function markdownToBlocks(markdown) {
  if (typeof markdown !== 'string' || !markdown.trim()) return []
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  /** 正在累积的段落行。 */
  const paragraph = []
  /** 段落首行的缩进。 */
  let paragraphIndent = 0
  /** 列表嵌套栈：{ indent, block }。 */
  let listStack = []
  /** 上一个有效行是否是空行；用于区分「懒续行」与列表项内的新块。 */
  let blankBefore = false
  let index = 0

  /**
   * 按缩进取父列表项：缩进不深于栈顶说明该层已结束。
   * @param {number} indent 当前行缩进
   * @returns {?object} 父块
   */
  const findParent = (indent) => {
    while (listStack.length && indent <= listStack[listStack.length - 1].indent) {
      listStack.pop()
    }
    return listStack[listStack.length - 1] || null
  }

  /**
   * 把块挂到缩进对应的父列表项；没有父项就放到顶层。
   * @param {object} block
   * @param {number} indent 该块的缩进
   */
  const appendBlock = (block, indent) => {
    const parent = findParent(indent)
    if (!parent) {
      blocks.push(block)
      return
    }
    // 子块挂在 block.children（Notion API 的创建格式），不是类型载荷里。
    if (!parent.block.children) parent.block.children = []
    parent.block.children.push(block)
  }

  /**
   * 把缓存的段落行落成一个 paragraph 块。
   * 缩进落在某个列表项内部时，作为该列表项的子段落。
   */
  const flushParagraph = () => {
    if (!paragraph.length) return
    const richText = parseInline(paragraph.join('\n'))
    paragraph.length = 0
    if (!richText.length) return
    const block = textBlock('paragraph', richText)
    if (paragraphIndent > 0 && listStack.length) appendBlock(block, paragraphIndent)
    else blocks.push(block)
  }

  while (index < lines.length) {
    const line = lines[index]

    // ---------- 空行 ----------
    if (!line.trim()) {
      flushParagraph()
      // 不立即清空列表栈：空行之后的缩进行仍属于列表项（loose list）。
      // 后续块按缩进判断归属，遇到顶层块时自然出栈。
      index += 1
      blankBefore = true
      continue
    }

    /** 当前行缩进列数，Tab 按 4 空格计。 */
    const lineIndent = (line.match(/^\s*/)[0] || '').replace(/\t/g, '    ').length

    // ---------- 围栏代码 ----------
    const fence = /^(\s{0,3})(`{3,}|~{3,})(.*)$/.exec(line)
    if (fence) {
      flushParagraph()
      const codeIndent = fence[1].length
      const marker = fence[2]
      const char = marker[0]
      const closePattern = new RegExp(`^\\s{0,3}${char}{${marker.length},}\\s*$`)
      const codeLines = []
      let cursor = index + 1
      while (cursor < lines.length && !closePattern.test(lines[cursor])) {
        // 按围栏自身缩进剥离前导空格，与 CommonMark 行为一致，
        // 这样「列表内的代码块」往返不会被逐层加深缩进。
        const raw = lines[cursor]
        let strip = 0
        while (strip < codeIndent && raw[strip] === ' ') strip += 1
        codeLines.push(raw.slice(strip))
        cursor += 1
      }
      // 有闭合行时跳过它；没有闭合行就把剩余内容全部当代码。
      if (cursor < lines.length) cursor += 1
      const info = fence[3].trim().split(/\s+/)[0]
      const richText = []
      pushText(richText, codeLines.join('\n'), {}, '')
      appendBlock(
        {
          object: 'block',
          type: 'code',
          code: { rich_text: richText, language: normalizeLanguage(info) }
        },
        lineIndent
      )
      index = cursor
      blankBefore = false
      continue
    }

    // ---------- 表格 ----------
    if (
      /^\s{0,3}\|/.test(line) &&
      index + 1 < lines.length &&
      isSeparatorRow(lines[index + 1])
    ) {
      flushParagraph()
      const rows = [splitCells(line)]
      let cursor = index + 2
      while (cursor < lines.length) {
        const next = lines[cursor]
        if (!next.trim() || !/^\s{0,3}\|/.test(next) || isSeparatorRow(next)) break
        rows.push(splitCells(next))
        cursor += 1
      }
      appendBlock(buildTable(rows), lineIndent)
      index = cursor
      blankBefore = false
      continue
    }

    // ---------- 标题（h4-h6 降级为 heading_3） ----------
    const heading = /^\s{0,3}(#{1,6})(?:\s+(.*))?$/.exec(line)
    if (heading) {
      flushParagraph()
      const level = Math.min(heading[1].length, 3)
      // 不剥离开头的收尾 #：它和正文末尾的 # 无法区分，
      // 剥掉会导致每次往返都少一个字符。保留为正文更安全。
      const text = (heading[2] || '').trim()
      const richText = parseInline(text)
      if (richText.length) appendBlock(textBlock(`heading_${level}`, richText), lineIndent)
      index += 1
      blankBefore = false
      continue
    }

    // ---------- 分隔线 ----------
    if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      flushParagraph()
      appendBlock({ object: 'block', type: 'divider', divider: {} }, lineIndent)
      index += 1
      blankBefore = false
      continue
    }

    // ---------- 独占一行的图片 ----------
    const image = /^\s*!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)\s*$/.exec(line)
    if (image) {
      flushParagraph()
      appendBlock(buildImage(image[1], image[2]), lineIndent)
      index += 1
      blankBefore = false
      continue
    }

    // ---------- 引用（连续多行合并成一个块） ----------
    if (/^\s{0,3}>/.test(line)) {
      flushParagraph()
      const quoteLines = []
      let cursor = index
      while (cursor < lines.length && /^\s{0,3}>/.test(lines[cursor])) {
        quoteLines.push(lines[cursor].replace(/^\s{0,3}>\s?/, ''))
        cursor += 1
      }
      const richText = parseInline(quoteLines.join('\n'))
      if (richText.length) appendBlock(textBlock('quote', richText), lineIndent)
      index = cursor
      blankBefore = false
      continue
    }

    // ---------- 列表项 ----------
    const item = /^(\s*)([-*+]|\d{1,9}[.)])(?:\s+(.*))?$/.exec(line)
    if (item) {
      flushParagraph()
      const indent = item[1].replace(/\t/g, '    ').length
      const block = createListItem(item[2], item[3] || '')
      // 缩进不深于栈顶就出栈；2 或 4 个空格都能被识别为子项。
      const parent = findParent(indent)
      if (parent) {
        if (!parent.block.children) parent.block.children = []
        parent.block.children.push(block)
      } else {
        blocks.push(block)
      }
      listStack.push({ indent, block })
      index += 1
      blankBefore = false
      continue
    }

    // ---------- 列表项的缩进续行 ----------
    // 紧跟在列表项后、缩进更深且不是新块的行，并入该列表项文本。
    // 空行之后的行按新块处理，避免把列表项内的代码 / 表格内容吞进文本。
    if (listStack.length && !blankBefore) {
      const owner = listStack[listStack.length - 1]
      if (lineIndent > owner.indent) {
        const data = owner.block[owner.block.type]
        for (const element of parseInline(`\n${line.trim()}`)) data.rich_text.push(element)
        index += 1
        continue
      }
    }

    // ---------- 普通段落 ----------
    if (!paragraph.length) paragraphIndent = lineIndent
    paragraph.push(line)
    // 段落之后再有缩进行也不是列表续行，出栈由 appendBlock 负责。
    index += 1
    blankBefore = false
  }

  flushParagraph()
  return blocks
}
