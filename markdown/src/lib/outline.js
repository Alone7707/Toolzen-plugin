/* 大纲：从 Markdown 源码提取标题，忽略代码块内的伪标题。 */

/** 解析标题列表。返回 [{ level, text, line, from }]，line 从 0 开始。 */
export function parseOutline(source) {
  const lines = String(source || '').split('\n')
  const outline = []
  let fence = null
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line)
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence.char && fenceMatch[1].length >= fence.length) {
        fence = null
      }
      continue
    }
    if (fenceMatch) {
      fence = { char: fenceMatch[1][0], length: fenceMatch[1].length }
      continue
    }
    const heading = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      const text = heading[2].replace(/\s+#+\s*$/, '').trim()
      if (!text) continue
      outline.push({
        level: heading[1].length,
        text,
        line: index,
        from: lines.slice(0, index).reduce((sum, item) => sum + item.length + 1, 0)
      })
    }
  }
  return outline
}

/** 根据光标所在行，找到最近的上一个标题索引。 */
export function activeOutlineIndex(items, line) {
  let active = -1
  for (let index = 0; index < items.length; index += 1) {
    if (items[index].line <= line) active = index
    else break
  }
  return active
}

/** 从 Markdown 中取第一个一级标题作为标题，回退到第一个标题。 */
export function documentTitle(source, fallback = '未命名') {
  const items = parseOutline(source)
  if (!items.length) return fallback
  const first = items.find((item) => item.level === 1) || items[0]
  return first.text.slice(0, 80) || fallback
}

/**
 * 改写文档标题：有 H1 就替换那一行的文字，没有 H1 就在文档开头插入一行。
 *
 * 只认一级标题。文档里只有二级及以下标题时不把它们提升为 H1，
 * 那样会改掉用户已有的层级结构；而是在开头新增一行 H1。
 *
 * @param {string} source Markdown 源码
 * @param {string} title 新标题
 * @returns {{text: string, from: number, to: number, inserted: boolean}}
 *   返回新源码与改动区间，便于编辑器把光标放到标题末尾。
 */
export function applyDocumentTitle(source, title) {
  const text = String(source ?? '')
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim()
  const target = parseOutline(text).find((item) => item.level === 1)

  if (!target) {
    // 没有 H1：插到最前面，和已有内容之间空一行。
    const body = text.replace(/^\n+/, '')
    const line = `# ${clean}`
    const insert = body ? `${line}\n\n` : `${line}\n`
    return { text: insert + body, from: 0, to: line.length, inserted: true }
  }

  const lineStart = target.from
  const lineEnd = text.indexOf('\n', lineStart)
  const end = lineEnd === -1 ? text.length : lineEnd
  const line = text.slice(lineStart, end)
  // 保留行尾的收尾 #（如 "# 标题 ##"）。
  const trailing = /\s+#+\s*$/.exec(line)
  const suffix = trailing ? trailing[0] : ''
  const nextLine = `# ${clean}${suffix}`
  return {
    text: text.slice(0, lineStart) + nextLine + text.slice(end),
    from: lineStart,
    to: lineStart + nextLine.length,
    inserted: false
  }
}
