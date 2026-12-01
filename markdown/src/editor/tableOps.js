/* 表格结构操作：插入/删除行列、修改列对齐。
 *
 * 定位依据是当前正在编辑的单元格（activeCell），而不是 CodeMirror 的选区：
 * 表格渲染成 widget 后，光标在 contenteditable 单元格里，编辑器选区并不跟着走。
 */

import { activeCell, isSeparatorRow, parseAlignments, parseRow } from './tableWidget.js'

/** 把一行单元格序列化回 Markdown。 */
function serialize(cells) {
  return `| ${cells.map((cell) => String(cell ?? '').trim()).join(' | ')} |`
}

/** 由对齐数组生成分隔行。 */
function alignRow(alignments) {
  return serialize(
    alignments.map((align) => {
      if (align === 'center') return ':---:'
      if (align === 'right') return '---:'
      if (align === 'left') return ':---'
      return '---'
    })
  )
}

/** 从表格首行起点定位整块。返回 { startLine, endLine, header, body, alignments, rowIndex }。 */
export function locateTable(doc, tableFrom, rowFrom) {
  if (!Number.isFinite(tableFrom) || tableFrom < 0 || tableFrom > doc.length) return null
  const startLine = doc.lineAt(tableFrom)
  if (!/^\s{0,3}\|.*\|\s*$/.test(startLine.text)) return null
  if (startLine.number + 1 > doc.lines) return null
  const separator = doc.line(startLine.number + 1)
  if (!isSeparatorRow(separator.text)) return null

  let endLine = startLine.number + 1
  while (endLine < doc.lines && /^\s{0,3}\|.*\|\s*$/.test(doc.line(endLine + 1).text)) {
    endLine += 1
  }

  const header = parseRow(startLine.text)
  const body = []
  for (let number = startLine.number + 2; number <= endLine; number += 1) {
    body.push(parseRow(doc.line(number).text))
  }
  const rowLine = Number.isFinite(rowFrom) ? doc.lineAt(Math.min(rowFrom, doc.length)).number : startLine.number

  return {
    startLine,
    endLine,
    header,
    body,
    alignments: parseAlignments(separator.text),
    // 0 = 表头，1 = 分隔行，2 起 = 数据行
    offset: rowLine - startLine.number
  }
}

/** 重建整张表的源码。 */
function rebuild(table) {
  const lines = [serialize(table.header), alignRow(table.alignments)]
  for (const row of table.body) lines.push(serialize(row))
  return lines.join('\n')
}

/** 规范化列数，保证每行列数一致。 */
function normalize(table) {
  const columns = table.header.length
  const fix = (row) => {
    const next = row.slice(0, columns)
    while (next.length < columns) next.push('')
    return next
  }
  table.header = fix(table.header)
  table.body = table.body.map(fix)
  const aligns = table.alignments.slice(0, columns)
  while (aligns.length < columns) aligns.push('left')
  table.alignments = aligns
  return table
}

/** 写回并保持光标在指定数据行。 */
function apply(view, table, nextOffset) {
  const from = table.startLine.from
  const to = table.endLine.to
  const text = rebuild(table)
  view.dispatch({ changes: { from, to, insert: text } })
  const doc = view.state.doc
  const lineNumber = Math.min(table.startLine.number + Math.max(nextOffset, 0), doc.lines)
  const line = doc.line(lineNumber)
  view.dispatch({ selection: { anchor: Math.min(line.from + 2, line.to) } })
}

/** 取当前表格上下文；不在表格里返回 null。 */
function context(view) {
  if (activeCell.tableFrom < 0) return null
  return locateTable(view.state.doc, activeCell.tableFrom, activeCell.from)
}

/** 插入空行。where 为 above / below。 */
export function insertRow(view, where) {
  const table = context(view)
  if (!table) return false
  normalize(table)
  // 表头与分隔行之间不能插数据行，统一落到数据区开头。
  const index = Math.max(0, table.offset - 2)
  const insertAt = where === 'above' ? index : index + 1
  table.body.splice(insertAt, 0, new Array(table.header.length).fill(''))
  apply(view, table, 2 + Math.min(insertAt, table.body.length - 1))
  return true
}

/** 删除当前数据行；表头行不可删。 */
export function deleteRow(view) {
  const table = context(view)
  if (!table) return false
  normalize(table)
  const index = table.offset - 2
  if (index < 0 || index >= table.body.length) return false
  table.body.splice(index, 1)
  // 至少留一行，否则表格结构不成立。
  if (!table.body.length) table.body.push(new Array(table.header.length).fill(''))
  apply(view, table, 2 + Math.min(index, table.body.length - 1))
  return true
}

/** 插入空列。where 为 left / right。 */
export function insertColumn(view, where) {
  const table = context(view)
  if (!table) return false
  normalize(table)
  const column = Math.max(0, activeCell.column)
  const index = where === 'left' ? column : column + 1
  table.header.splice(index, 0, '')
  table.body = table.body.map((row) => {
    const next = row.slice()
    next.splice(index, 0, '')
    return next
  })
  table.alignments.splice(index, 0, 'left')
  apply(view, table, Math.max(0, table.offset))
  return true
}

/** 删除当前列，至少保留一列。 */
export function deleteColumn(view) {
  const table = context(view)
  if (!table) return false
  normalize(table)
  if (table.header.length <= 1) return false
  const column = Math.max(0, activeCell.column)
  table.header.splice(column, 1)
  table.body = table.body.map((row) => {
    const next = row.slice()
    next.splice(column, 1)
    return next
  })
  table.alignments.splice(column, 1)
  apply(view, table, Math.max(0, table.offset))
  return true
}

/** 设置当前列对齐：left / center / right。 */
export function setColumnAlign(view, align) {
  const table = context(view)
  if (!table) return false
  normalize(table)
  const column = Math.min(Math.max(0, activeCell.column), table.header.length - 1)
  table.alignments[column] = align
  apply(view, table, Math.max(0, table.offset))
  return true
}
