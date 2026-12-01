/* 编辑命令：加粗、斜体、链接、标题、列表、引用、代码块、表格、任务框等。
 * 所有命令只改选区或当前行，保持光标位置可预测。
 */

import { EditorSelection } from '@codemirror/state'

/** 常用工具：取当前行。 */
function currentLine(state) {
  return state.doc.lineAt(state.selection.main.head)
}

/** 对每一行执行 transform。 */
function mapLines(state, transform) {
  const lines = new Set()
  for (const range of state.selection.ranges) {
    const start = state.doc.lineAt(range.from).number
    const end = state.doc.lineAt(range.to).number
    for (let number = start; number <= end; number += 1) lines.add(number)
  }
  const changes = []
  for (const number of lines) {
    const line = state.doc.line(number)
    const next = transform(line.text, number)
    if (next !== null && next !== line.text) {
      changes.push({ from: line.from, to: line.to, insert: next })
    }
  }
  return changes
}

/** 应用一批按整行替换的变更，并尽量保持光标列位置。 */
function applyLineChanges(view, changes) {
  if (!changes.length) return false
  const head = view.state.selection.main.head
  const headLine = view.state.doc.lineAt(head)
  const column = head - headLine.from
  view.dispatch({
    changes,
    selection: EditorSelection.cursor(Math.min(headLine.from + column, view.state.doc.length))
  })
  return true
}

/** 切换行首标记，例如 "# "、"### "、"> "、"- "。 */
function togglePrefix(view, prefixFor) {
  const { state } = view
  const changes = mapLines(state, (text, number) => {
    const next = prefixFor(text, number)
    if (next === null) return null
    // prefixFor 直接返回整行目标文本，这里只负责应用。
    return next
  })
  return applyLineChanges(view, changes)
}

/** 加粗。选中文本时包裹；光标在选择区内时取消包裹。 */
export function toggleBold(view) {
  return toggleWrap(view, '**')
}

/** 斜体。 */
export function toggleItalic(view) {
  return toggleWrap(view, '*')
}

/** 删除线。 */
export function toggleStrike(view) {
  return toggleWrap(view, '~~')
}

/** 行内代码。 */
export function toggleInlineCode(view) {
  return toggleWrap(view, '`')
}

/** 高亮。 */
export function toggleHighlight(view) {
  return toggleWrap(view, '==')
}

/** 通用包裹：**、*、~~、`、==。 */
function toggleWrap(view, token) {
  const { state } = view
  const range = state.selection.main
  if (range.empty) {
    // 没有选区时插入成对标记并把光标放中间。
    const insert = token + token
    view.dispatch({
      changes: { from: range.from, insert },
      selection: { anchor: range.from + token.length }
    })
    return true
  }

  const from = range.from
  const to = range.to
  const text = state.doc.sliceString(from, to)
  const before = state.doc.sliceString(Math.max(0, from - token.length), from)
  const after = state.doc.sliceString(to, Math.min(state.doc.length, to + token.length))

  // 选区已含标记：去掉。
  if (text.startsWith(token) && text.endsWith(token) && text.length >= token.length * 2) {
    const inner = text.slice(token.length, text.length - token.length)
    view.dispatch({
      changes: { from, to, insert: inner },
      selection: { anchor: from, head: from + inner.length }
    })
    return true
  }
  // 选区外侧已有标记：一并删除。
  if (before === token && after === token) {
    view.dispatch({
      changes: [
        { from: from - token.length, to: from },
        { from: to, to: to + token.length }
      ],
      selection: { anchor: from - token.length, head: to - token.length }
    })
    return true
  }
  // 普通包裹：用 to 替换整段选区，否则会变成「插入」而重复原文。
  view.dispatch({
    changes: { from, to, insert: token + text + token },
    selection: { anchor: from + token.length, head: from + token.length + text.length }
  })
  return true
}

/** 设置标题级别；level 为 0 时清除标题。 */
export function setHeading(view, level) {
  return togglePrefix(view, (text) => {
    const stripped = text.replace(/^\s{0,3}#{1,6}\s+/, '')
    if (!level) return stripped
    return `${'#'.repeat(level)} ${stripped}`
  })
}

/** 无序列表。 */
export function toggleBulletList(view) {
  const changes = mapLines(view.state, (text) => {
    if (/^\s*[-*+]\s+/.test(text)) return text.replace(/^(\s*)[-*+]\s+/, '$1')
    return text.replace(/^(\s*)/, '$1- ')
  })
  return applyLineChanges(view, changes)
}

/** 有序列表。 */
export function toggleOrderedList(view) {
  const changes = mapLines(view.state, (text) => {
    if (/^\s*\d{1,9}[.)]\s+/.test(text)) return text.replace(/^(\s*)\d{1,9}[.)]\s+/, '$1')
    return text.replace(/^(\s*)/, (whole, indent) => `${indent}1. `)
  })
  return applyLineChanges(view, changes)
}

/** 引用。 */
export function toggleQuote(view) {
  const changes = mapLines(view.state, (text) => {
    if (/^\s*>\s?/.test(text)) return text.replace(/^(\s*)>\s?/, '$1')
    return text.replace(/^(\s*)/, '$1> ')
  })
  return applyLineChanges(view, changes)
}

/** 任务列表。 */
export function toggleTaskList(view) {
  const changes = mapLines(view.state, (text) => {
    if (/^\s*[-*+]\s+\[[ xX]\]\s+/.test(text)) {
      return text.replace(/^(\s*)[-*+]\s+\[[ xX]\]\s+/, '$1')
    }
    if (/^\s*[-*+]\s+/.test(text)) {
      return text.replace(/^(\s*)([-*+])\s+/, '$1$2 [ ] ')
    }
    return text.replace(/^(\s*)/, '$1- [ ] ')
  })
  return applyLineChanges(view, changes)
}

/** 插入或包裹代码块。 */
export function insertCodeBlock(view) {
  const { state } = view
  const range = state.selection.main
  if (range.empty) {
    const line = currentLine(state)
    const insert = '```\n\n```'
    view.dispatch({
      changes: { from: line.to, insert: `\n${insert}` },
      selection: { anchor: line.to + 4 }
    })
    return true
  }
  const text = state.doc.sliceString(range.from, range.to)
  if (text.includes('\n')) {
    view.dispatch({
      changes: { from: range.from, to: range.to, insert: `\`\`\`\n${text}\n\`\`\`` },
      selection: { anchor: range.from + 4, head: range.from + 4 + text.length }
    })
  } else {
    view.dispatch({
      changes: { from: range.from, to: range.to, insert: `\`${text}\`` },
      selection: { anchor: range.from + 1, head: range.from + 1 + text.length }
    })
  }
  return true
}

/** 插入链接。选中文本作为链接文字。 */
export function insertLink(view) {
  const { state } = view
  const range = state.selection.main
  const text = state.doc.sliceString(range.from, range.to)
  const insert = `[${text}](url)`
  view.dispatch({
    changes: { from: range.from, to: range.to, insert },
    selection: { anchor: range.from + text.length + 3, head: range.from + text.length + 6 }
  })
  return true
}

/** 插入图片。 */
export function insertImage(view) {
  const { state } = view
  const range = state.selection.main
  const text = state.doc.sliceString(range.from, range.to)
  const insert = `![${text || '图片描述'}](图片地址)`
  const anchor = range.from + 2
  view.dispatch({
    changes: { from: range.from, to: range.to, insert },
    selection: { anchor }
  })
  return true
}

/** 插入表格模板。 */
export function insertTable(view) {
  const { state } = view
  const line = currentLine(state)
  const table = '\n| 列 1 | 列 2 | 列 3 |\n| --- | --- | --- |\n|  |  |  |'
  view.dispatch({
    changes: { from: line.to, insert: table },
    selection: { anchor: line.to + table.length }
  })
  return true
}

/** 插入分隔线。 */
export function insertHr(view) {
  const { state } = view
  const line = currentLine(state)
  view.dispatch({
    changes: { from: line.to, insert: '\n\n---\n' },
    selection: { anchor: line.to + 6 }
  })
  return true
}

/** 插入引用块。 */
export function insertQuoteBlock(view) {
  const { state } = view
  const line = currentLine(state)
  view.dispatch({
    changes: { from: line.to, insert: '\n> ' },
    selection: { anchor: line.to + 3 }
  })
  return true
}

/** 列表续行：在列表项末尾回车时自动补下一个标记；空项回车退出列表。
 * 返回 true 表示已处理。
 */
export function continueListOnEnter(view) {
  const { state } = view
  const range = state.selection.main
  if (!range.empty) return false
  const line = currentLine(state)
  const head = range.head
  // 只处理光标在行尾的情况。
  if (head !== line.to) return false

  const text = line.text
  // 任务项。
  const task = /^(\s*)([-*+])\s+\[([ xX])\]\s+(.*)$/.exec(text)
  if (task) {
    if (!task[4].trim()) {
      view.dispatch({
        changes: { from: line.from, to: line.to, insert: task[1] },
        selection: { anchor: line.from + task[1].length }
      })
      return true
    }
    const insert = `\n${task[1]}${task[2]} [ ] `
    view.dispatch({ changes: { from: head, insert }, selection: { anchor: head + insert.length } })
    return true
  }
  // 无序列表。
  const bullet = /^(\s*)([-*+])\s+(.*)$/.exec(text)
  if (bullet) {
    if (!bullet[3].trim()) {
      view.dispatch({
        changes: { from: line.from, to: line.to, insert: bullet[1] },
        selection: { anchor: line.from + bullet[1].length }
      })
      return true
    }
    const insert = `\n${bullet[1]}${bullet[2]} `
    view.dispatch({ changes: { from: head, insert }, selection: { anchor: head + insert.length } })
    return true
  }
  // 有序列表。
  const ordered = /^(\s*)(\d{1,9})([.)])\s+(.*)$/.exec(text)
  if (ordered) {
    if (!ordered[4].trim()) {
      view.dispatch({
        changes: { from: line.from, to: line.to, insert: ordered[1] },
        selection: { anchor: line.from + ordered[1].length }
      })
      return true
    }
    const next = String(Number(ordered[2]) + 1)
    const insert = `\n${ordered[1]}${next}${ordered[3]} `
    view.dispatch({ changes: { from: head, insert }, selection: { anchor: head + insert.length } })
    return true
  }
  // 引用续行。
  const quote = /^(\s*>\s?)(.*)$/.exec(text)
  if (quote) {
    if (!quote[2].trim()) {
      view.dispatch({
        changes: { from: line.from, to: line.to, insert: '' },
        selection: { anchor: line.from }
      })
      return true
    }
    const insert = `\n${quote[1]}`
    view.dispatch({ changes: { from: head, insert }, selection: { anchor: head + insert.length } })
    return true
  }
  return false
}

/** 缩进或反缩进当前行（Tab / Shift-Tab）。 */
export function indentLines(view, outdent) {
  const changes = mapLines(view.state, (text) => {
    if (outdent) return text.replace(/^( {1,4}|\t)/, '')
    return `  ${text}`
  })
  return applyLineChanges(view, changes)
}

