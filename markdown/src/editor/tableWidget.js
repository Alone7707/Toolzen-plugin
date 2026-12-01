/* 表格：始终渲染成表格，光标直接落在单元格里编辑（Typora 行为）。
 *
 * 结构上每行是一个 widget：CodeMirror 对跨多行的 block replace 做位置测量时
 * 会抛 coordsAt 异常，单行替换没有这个问题；多行堆叠后视觉上是一张完整表格。
 *
 * 编辑同步的关键：widget 的 eq() 只比较「结构」，不比较内容。这样用户输入后
 * 源码变化触发的重建会复用同一份 DOM，contenteditable 的焦点和光标得以保留；
 * 真正的内容同步交给 updateDOM()，它跳过正在编辑的单元格。
 */

import { WidgetType } from '@codemirror/view'

/**
 * 最近一次获得焦点的单元格信息。
 * 表格渲染成 widget 后可编辑，但 CodeMirror 并不知道光标在哪个单元格，
 * 于是行列操作（右键菜单）需要这份记录来定位。
 */
export const activeCell = {
  /** 该行源码起点。 */
  from: -1,
  /** 列号，从 0 开始。 */
  column: -1,
  /** 表格首行起点，供结构操作定位整张表。 */
  tableFrom: -1
}

/** 单元格文本 → DOM 文本：恢复被转义过的竖线。 */
function displayCell(text) {
  return (text || '').replace(/\\\|/g, '|')
}

/** 单元格文本 → Markdown：转义竖线，换行压成空格（表格单元格不支持多行）。 */
function sourceCell(text) {
  return (text || '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 解析一行表格，返回单元格文本数组；去掉首尾竖线。 */
export function parseRow(text) {
  let body = text.trim()
  if (body.startsWith('|')) body = body.slice(1)
  if (body.endsWith('|')) body = body.slice(0, -1)
  return body.split('|').map((cell) => displayCell(cell.trim()))
}

/** 是否为对齐分隔行。 */
export function isSeparatorRow(text) {
  return /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(text) && text.includes('-')
}

/** 从分隔行解析每列对齐：left / center / right。 */
export function parseAlignments(separatorText) {
  return parseRow(separatorText).map((cell) => {
    const left = cell.startsWith(':')
    const right = cell.endsWith(':')
    if (left && right) return 'center'
    if (right) return 'right'
    return 'left'
  })
}

/** 把一行单元格序列化回 Markdown。 */
function serializeRow(cells) {
  return `| ${cells.map(sourceCell).join(' | ')} |`
}

/** 表格行 widget，单元格可直接编辑。 */
export class TableRowWidget extends WidgetType {
  /**
   * @param {object} options
   * @param {Array<string>} options.cells 单元格文本；分隔行为空数组
   * @param {Array<string>} options.alignments 每列对齐
   * @param {number} options.columnCount 列数
   * @param {boolean} options.isSeparator 是否为分隔行
   * @param {string} options.className 行 class
   * @param {number} options.from 该行源码起点
   * @param {number} options.to 该行源码终点
   */
  constructor({ cells, alignments, columnCount, isSeparator, className, from, to, tableFrom }) {
    super()
    this.cells = cells
    this.alignments = alignments
    this.columnCount = columnCount
    this.isSeparator = isSeparator
    this.className = className
    this.from = from
    this.to = to
    this.tableFrom = tableFrom
  }

  /**
   * 只比较结构：内容变化（用户输入）时复用 DOM，
   * 否则每次按键都会重建 DOM，contenteditable 的焦点会丢。
   */
  eq(other) {
    return (
      other.className === this.className &&
      other.columnCount === this.columnCount &&
      other.isSeparator === this.isSeparator
    )
  }

  toDOM(view) {
    const row = document.createElement('div')
    row.className = this.className
    row.style.display = 'grid'
    row.style.gridTemplateColumns = `repeat(${this.columnCount}, minmax(0, 1fr))`
    this.syncPosition(row)

    if (this.isSeparator) {
      // 分隔行只用于标记表格结构，视觉上是一条边线，不可编辑。
      row.classList.add('cm-tr-sep')
      return row
    }

    for (let index = 0; index < this.columnCount; index += 1) {
      const cell = document.createElement('div')
      cell.className = 'cm-td'
      cell.contentEditable = 'true'
      cell.spellcheck = false
      cell.textContent = this.cells[index] || ''
      cell.style.textAlign = this.alignments[index] || 'left'
      cell.dataset.col = String(index)
      cell.addEventListener('focus', () => {
        activeCell.from = Number(row.dataset.from)
        activeCell.column = index
        activeCell.tableFrom = Number(row.dataset.tableFrom)
      })
      cell.addEventListener('input', () => this.commit(view, row))
      cell.addEventListener('keydown', (event) => this.onKeyDown(event, view, cell))
      // 单元格内换行统一压成空格，避免破坏表格语法。
      cell.addEventListener('paste', (event) => {
        event.preventDefault()
        const text = event.clipboardData?.getData('text') || ''
        document.execCommand('insertText', false, text.replace(/\r?\n/g, ' '))
      })
      row.appendChild(cell)
    }
    return row
  }

  /** 复用 DOM 时同步位置与内容。 */
  updateDOM(dom, view) {
    this.syncPosition(dom)
    if (this.isSeparator) return
    const active = document.activeElement
    const cells = dom.querySelectorAll('.cm-td')
    for (let index = 0; index < cells.length; index += 1) {
      const cell = cells[index]
      // 正在编辑的单元格不覆盖，否则会把光标顶走。
      if (cell === active || cell.contains(active)) continue
      const next = this.cells[index] || ''
      if (cell.textContent !== next) cell.textContent = next
    }
  }

  /** 把最新的源码位置写到 DOM 上，事件回调从这里读取。 */
  syncPosition(row) {
    row.dataset.from = String(this.from)
    row.dataset.to = String(this.to)
    row.dataset.tableFrom = String(this.tableFrom ?? this.from)
  }

  /** 把行内单元格内容写回源码。 */
  commit(view, row) {
    const from = Number(row.dataset.from)
    if (!Number.isFinite(from) || from > view.state.doc.length) return
    const cells = []
    for (let index = 0; index < this.columnCount; index += 1) {
      const cell = row.querySelector(`.cm-td[data-col="${index}"]`)
      cells.push((cell?.textContent || '').replace(/\s+/g, ' ').trim())
    }
    const text = serializeRow(cells)
    // 不能直接用缓存的 to：上一次提交已经改变了文档长度，
    // 按 from 所在行的当前行尾重新定位，避免吞掉相邻行。
    const line = view.state.doc.lineAt(Math.min(from, view.state.doc.length))
    if (line.from !== from) return
    if (line.text === text) return
    view.dispatch({ changes: { from, to: line.to, insert: text } })
  }

  /** Tab 在单元格间移动，Shift+Tab 反向；Enter 换成插入换行字符。 */
  onKeyDown(event, view, cell) {
    if (event.key === 'Tab') {
      event.preventDefault()
      const allCells = [...view.contentDOM.querySelectorAll('.cm-td')]
      const index = allCells.indexOf(cell)
      const next = allCells[event.shiftKey ? index - 1 : index + 1]
      if (next) next.focus()
      return
    }
    if (event.key === 'Enter') {
      // 单元格内不放真正的换行符，避免破坏表格；交给浏览器插入软换行后由 commit 压平。
      event.preventDefault()
      document.execCommand('insertText', false, ' ')
    }
  }

  /** 表格行要自己接管鼠标与键盘事件。 */
  ignoreEvent() {
    return true
  }
}

/**
 * 从 startLine 开始收集一个完整表格。
 * 返回 { lineCount, rows, alignments }；不是表格时返回 null。
 */
export function collectTable(doc, startLine) {
  const first = doc.line(startLine)
  if (!/^\s{0,3}\|.*\|\s*$/.test(first.text)) return null
  if (startLine + 1 > doc.lines) return null
  const second = doc.line(startLine + 1)
  if (!isSeparatorRow(second.text)) return null

  const alignments = parseAlignments(second.text)
  const rows = [parseRow(first.text)]
  let lineNumber = startLine + 2
  let lineCount = 2
  while (lineNumber <= doc.lines) {
    const line = doc.line(lineNumber)
    if (!/^\s{0,3}\|.*\|\s*$/.test(line.text) || isSeparatorRow(line.text)) break
    rows.push(parseRow(line.text))
    lineCount += 1
    lineNumber += 1
  }
  return { lineCount, rows, alignments }
}
