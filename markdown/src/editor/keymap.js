/* 基础编辑快捷键：只保留 Markdown 写作真正需要的键位，
 * 不引入 @codemirror/commands 的完整 defaultKeymap，节省包体。
 */

import { EditorSelection } from '@codemirror/state'

/** 删除选区或一个字符。 */
function deleteSelection(view) {
  const { state } = view
  const range = state.selection.main
  if (!range.empty) {
    view.dispatch({ changes: { from: range.from, to: range.to } })
    return true
  }
  if (range.from === 0) return false
  view.dispatch({ changes: { from: range.from - 1, to: range.from } })
  return true
}

/** 删除到行首（Mac 的 Cmd+Backspace）。 */
function deleteToLineStart(view) {
  const { state } = view
  const range = state.selection.main
  const line = state.doc.lineAt(range.head)
  if (range.empty) {
    if (line.from === range.head) return false
    view.dispatch({ changes: { from: line.from, to: range.head } })
    return true
  }
  view.dispatch({ changes: { from: range.from, to: range.to } })
  return true
}

/** 删除到行尾。 */
function deleteToLineEnd(view) {
  const { state } = view
  const range = state.selection.main
  const line = state.doc.lineAt(range.head)
  if (range.empty) {
    if (line.to === range.head) return false
    view.dispatch({ changes: { from: range.head, to: line.to } })
    return true
  }
  view.dispatch({ changes: { from: range.from, to: range.to } })
  return true
}

/** 上下移动光标一行，尽量保持列位置。 */
function moveLine(view, direction) {
  const { state } = view
  const range = state.selection.main
  const line = state.doc.lineAt(range.head)
  const column = range.head - line.from
  const targetNumber = line.number + direction
  if (targetNumber < 1 || targetNumber > state.doc.lines) return false
  const target = state.doc.line(targetNumber)
  const position = Math.min(target.from + column, target.to)
  view.dispatch({ selection: EditorSelection.cursor(position), scrollIntoView: true })
  return true
}

/** 行首 / 行尾。 */
function moveLineStart(view) {
  const { state } = view
  const range = state.selection.main
  const line = state.doc.lineAt(range.head)
  view.dispatch({ selection: EditorSelection.cursor(line.from) })
  return true
}

/** 移到行尾。 */
function moveLineEnd(view) {
  const { state } = view
  const range = state.selection.main
  const line = state.doc.lineAt(range.head)
  view.dispatch({ selection: EditorSelection.cursor(line.to) })
  return true
}

/** 全选。 */
function selectAll(view) {
  view.dispatch({ selection: EditorSelection.range(0, view.state.doc.length) })
  return true
}

/** 文档开头 / 结尾。 */
function moveDocStart(view) {
  view.dispatch({ selection: EditorSelection.cursor(0), scrollIntoView: true })
  return true
}

/** 移到文档结尾。 */
function moveDocEnd(view) {
  const end = view.state.doc.length
  view.dispatch({ selection: EditorSelection.cursor(end), scrollIntoView: true })
  return true
}

/** 插入换行并在必要时维持缩进。 */
function insertNewline(view) {
  const { state } = view
  const range = state.selection.main
  const line = state.doc.lineAt(range.head)
  const indent = /^[ \t]*/.exec(line.text)?.[0] || ''
  // 光标位于行尾且有缩进时，把缩进带进下一行。
  const insert = range.head === line.to && indent ? `\n${indent}` : '\n'
  view.dispatch({
    changes: { from: range.from, to: range.to, insert },
    selection: { anchor: range.from + insert.length }
  })
  return true
}

/** 删除前一个字符（Backspace）。 */
function backspace(view) {
  return deleteSelection(view)
}

/** 删除后一个字符（Delete）。 */
function deleteForward(view) {
  const { state } = view
  const range = state.selection.main
  if (!range.empty) {
    view.dispatch({ changes: { from: range.from, to: range.to } })
    return true
  }
  if (range.from >= state.doc.length) return false
  view.dispatch({ changes: { from: range.from, to: range.from + 1 } })
  return true
}

/** 编辑器默认键位。 */
export const baseKeymap = [
  { key: 'ArrowDown', run: (view) => moveLine(view, 1) },
  { key: 'ArrowUp', run: (view) => moveLine(view, -1) },
  { key: 'Home', run: moveLineStart },
  { key: 'End', run: moveLineEnd },
  { key: 'Mod-Home', run: moveDocStart },
  { key: 'Mod-End', run: moveDocEnd },
  { key: 'Mod-a', run: selectAll },
  // Enter 不在这里绑定：列表续行优先，未命中时交给 CodeMirror 默认输入。
  { key: 'Backspace', run: backspace },
  { key: 'Delete', run: deleteForward },
  { key: 'Mod-Backspace', run: deleteToLineStart },
  { key: 'Mod-Delete', run: deleteToLineEnd }
]
