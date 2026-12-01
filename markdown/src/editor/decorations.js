/* Typora 风格装饰：把 Markdown 源码渲染成接近最终样式的排版。
 *
 * 设计原则：
 * 1. 只做「看起来像」的排版，不替换文本内容，光标位置与编辑行为始终基于原文。
 * 2. 结构符号（#、>、**、反引号、链接地址）常驻文档，但由 CSS 隐藏；
 *    光标所在行（.cm-activeLine）自动恢复显示，随时可改。这样光标移动不需要重建装饰。
 * 3. 图片、任务框用 Widget 替换源码片段；光标进入该行时还原为源码。
 * 4. 只处理可视区内的行，长文档不会因装饰而卡顿。
 */

import { StateField } from '@codemirror/state'
import { Decoration, ViewPlugin } from '@codemirror/view'
import { BulletWidget, ImageWidget, TaskWidget } from './imgWidget.js'
import { collectTable, isSeparatorRow, TableRowWidget } from './tableWidget.js'

/** 缓存按 class 复用的标记装饰。 */
const markCache = new Map()

/** 取得区间装饰。 */
function mark(cls) {
  if (!markCache.has(cls)) markCache.set(cls, Decoration.mark({ class: cls }))
  return markCache.get(cls)
}

/** 围栏行的判定：开/闭围栏都用这个模式。 */
const FENCE_PATTERN = /^\s{0,3}(`{3,}|~{3,})\s*([^`\s]*)\s*$/

/* 行内解析用的正则。带 g 标志的正则复用时要先把 lastIndex 归零，
 * 这样避免每行都重新编译一遍。 */
const CODE_PATTERN = /(`+)([^`\n]*?)\1/g
const IMAGE_PATTERN = /!\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g
const LINK_PATTERN = /!?\[([^\]\n]+)\]\(([^)\n]+)\)/g
const STRIKE_PATTERN = /~~([^~\n]+)~~/g
const HIGHLIGHT_PATTERN = /==([^=\n]+)==/g
const STRONG_PATTERN = /\*\*([^*\n]+)\*\*|__([^_\n]+)__/g
const EM_PATTERN = /(^|[^*_`\w])([*_])([^*_`\n]+)\2(?!\2)/g

/** 复用一个全局正则时，把匹配起点重置到 0。 */
function resetPattern(pattern) {
  pattern.lastIndex = 0
  return pattern
}

/** 围栏状态的取值：不在代码块内。 */
const FENCE_NONE = 0
/** 围栏状态的取值：代码块起始行（``` 那一行）。 */
const FENCE_START = 1
/** 围栏状态的取值：代码块中间行。 */
const FENCE_MIDDLE = 2
/** 围栏状态的取值：代码块结束行。 */
const FENCE_END = 3

/**
 * 每一行所处的代码围栏状态。
 *
 * 之前每次滚动都要从文档第 1 行扫到可视区末尾来推导「这一行是不是在代码块里」，
 * 文档越长、滚得越深，单次滚动就要多扫几百上千行，表现为滚动白屏。
 *
 * 这里改成随文档增量维护：只有文档内容变化时才重算。
 * 滚动时直接按下标查表，代价是 O(1)。
 */
const fenceStateField = StateField.define({
  create(state) {
    return computeFenceStates(state.doc)
  },
  update(value, tr) {
    if (!tr.docChanged) return value
    // 增量映射的边界情况（围栏被拆开、跨行编辑）容易出错，
    // 这里整份重算；但它只在文档变化时发生，滚动不再触发。
    return computeFenceStates(tr.state.doc)
  }
})

/**
 * 计算每一行的围栏状态。
 * @param {Text} doc
 * @returns {Uint8Array} 下标 = 行号-1，值为 FENCE_* 常量
 */
function computeFenceStates(doc) {
  const total = doc.lines
  const states = new Uint8Array(total)
  let fence = null
  for (let number = 1; number <= total; number += 1) {
    const text = doc.line(number).text
    const match = FENCE_PATTERN.exec(text)
    if (fence) {
      if (match && match[1][0] === fence.char && match[1].length >= fence.length) {
        states[number - 1] = FENCE_END
        fence = null
      } else {
        states[number - 1] = FENCE_MIDDLE
      }
      continue
    }
    if (match) {
      fence = { char: match[1][0], length: match[1].length }
      states[number - 1] = FENCE_START
    }
  }
  return states
}


/** 取得某行是否为光标所在行；只用于图片与任务框这类必须还原源码的元素。 */
function activeLineNumber(state) {
  return state.doc.lineAt(state.selection.main.head).number
}

/**
 * 构建可视区装饰。
 * 代码围栏状态需要从文档开头推导，因此先扫到可视区结束，再只为可视区生成装饰。
 */
function buildDecorations(view) {
  const { state } = view
  const doc = state.doc
  const ranges = view.visibleRanges
  if (!ranges.length) return Decoration.none

  const activeLine = activeLineNumber(state)
  /** 所有装饰项，最后统一排序。 */
  const items = []

  /** 添加行装饰。 */
  const pushLine = (pos, cls) => {
    items.push(Decoration.line({ class: cls }).range(pos))
  }
  /** 添加区间装饰。 */
  const pushMark = (from, to, cls) => {
    if (from < to) items.push(mark(cls).range(from, to))
  }
  /** 添加源码标记：默认隐藏，活动行显示。 */
  const pushSyntax = (from, to) => {
    pushMark(from, to, 'cm-hide-syntax')
  }

  /** 当前循环行是否活动行；decorateInline 会读取它。 */
  let lineIsActive = false
  /** 已渲染表格的结束行号；在这之前跳过。 */
  let tableSkipUntil = 0


  const fenceStates = state.field(fenceStateField)
  const firstVisible = ranges[0]
  // 只为可视区生成装饰。围栏状态从 StateField 里按行号直接查，不再扫描文档前缀。
  const startLine = doc.lineAt(Math.max(0, firstVisible.from)).number
  const lastVisible = ranges[ranges.length - 1]
  const endLine = doc.lineAt(Math.min(doc.length, lastVisible.to)).number

  for (let number = startLine; number <= endLine; number += 1) {
    if (number <= tableSkipUntil) continue
    const line = doc.line(number)
    const text = line.text
    const lineFrom = line.from
    const isActive = number === activeLine
    lineIsActive = isActive

    // ---------- 围栏代码块 ----------
    const fenceState = fenceStates[number - 1] ?? FENCE_NONE
    if (fenceState === FENCE_END) {
      pushLine(lineFrom, 'cm-codeblock-line cm-codeblock-end')
      pushSyntax(lineFrom, line.to)
      continue
    }
    if (fenceState === FENCE_MIDDLE) {
      pushLine(lineFrom, 'cm-codeblock-line cm-codeblock-middle')
      continue
    }
    if (fenceState === FENCE_START) {
      pushLine(lineFrom, 'cm-codeblock-line cm-codeblock-start')
      // 语言名淡显，反引号在非活动行隐藏。
      const fenceMatch = FENCE_PATTERN.exec(text)
      if (fenceMatch) {
        const ticksEnd = lineFrom + fenceMatch[1].length
        pushSyntax(lineFrom, ticksEnd)
        if (fenceMatch[2]) pushMark(ticksEnd, line.to, 'cm-code-lang')
      }
      continue
    }

    // ---------- 空行 ----------
    if (!text.trim()) continue

    // ---------- 分隔线 ----------
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(text)) {
      pushLine(lineFrom, 'cm-hr-line')
      pushSyntax(lineFrom, line.to)
      continue
    }

    // ---------- 标题 ----------
    const heading = /^\s{0,3}(#{1,6})(\s+)/.exec(text)
    if (heading) {
      const level = heading[1].length
      pushLine(lineFrom, `cm-h${level}${level === 1 ? ' cm-h1-line' : ''}`)
      pushSyntax(lineFrom, lineFrom + heading[0].length)
      decorateInline(line, lineFrom + heading[0].length)
      continue
    }

    // ---------- 引用 ----------
    let contentStart = 0
    const quote = /^\s{0,3}((?:>\s?)+)/.exec(text)
    if (quote) {
      pushLine(lineFrom, 'cm-quote-line')
      contentStart = quote[0].length
      pushSyntax(lineFrom, lineFrom + quote[1].length)
    }

    // ---------- 列表 ----------
    const rest = text.slice(contentStart)
    const bullet = /^(\s*)([-*+])\s+/.exec(rest)
    const ordered = /^(\s*)(\d{1,9}[.)])\s+/.exec(rest)
    const listMatch = bullet || ordered
    if (listMatch) {
      pushLine(lineFrom, 'cm-list-line')
      const symbolFrom = lineFrom + contentStart + listMatch[1].length
      const symbolTo = symbolFrom + listMatch[2].length
      // 有序列表保留数字；无序列表在非活动行换成真正的圆点，活动行显示原始符号。
      if (ordered) {
        pushMark(symbolFrom, symbolTo, 'cm-list-number')
      } else if (!isActive) {
        items.push(Decoration.replace({ widget: new BulletWidget(listMatch[1].length) }).range(symbolFrom, symbolTo))
      } else {
        pushMark(symbolFrom, symbolTo, 'cm-list-bullet')
      }
      contentStart += listMatch[0].length

      const task = /^\[([ xX])\]\s+/.exec(text.slice(contentStart))
      if (task) {
        const taskFrom = lineFrom + contentStart
        const checked = task[1].toLowerCase() === 'x'
        if (!isActive) {
          items.push(
            Decoration.replace({ widget: new TaskWidget(checked, taskFrom) }).range(taskFrom, taskFrom + 3)
          )
          if (checked) pushLine(lineFrom, 'cm-task-done')
        } else {
          pushMark(taskFrom, taskFrom + 3, 'cm-md-mark')
        }
        contentStart += task[0].length
      }
    }

    // ---------- 表格 ----------
    if (/^\s{0,3}\|.*\|\s*$/.test(text)) {
      // 表格始终渲染成表格，编辑直接在单元格内完成。
      const table = collectTable(doc, number)
      if (table) {
        // 每行单独替换成一个表格行 widget：单行 replace 不跨行，
        // CodeMirror 的位置测量正常；多行堆叠后视觉上是一张完整表格。
        const columnCount = Math.max(table.alignments.length, 1)
        for (let offset = 0; offset < table.lineCount; offset += 1) {
          const rowLine = doc.line(number + offset)
          const isSeparator = offset === 1
          // widget 负责表格外观；行上只加一个标记 class，供 CSS 收起行高。
          const classes = ['cm-tr']
          if (offset === 0) classes.push('cm-tr-first', 'cm-tr-head')
          if (isSeparator) classes.push('cm-tr-sep')
          if (offset === table.lineCount - 1) classes.push('cm-tr-last')
          const cells = isSeparator ? [] : table.rows[offset === 0 ? 0 : offset - 1]
          items.push(Decoration.line({ class: 'cm-table-rendered' }).range(rowLine.from))
          items.push(
            Decoration.replace({
              widget: new TableRowWidget({
                cells,
                alignments: table.alignments,
                columnCount,
                isSeparator,
                className: classes.join(' '),
                from: rowLine.from,
                to: rowLine.to,
                // 整张表的首行位置，供右键菜单的行列操作定位。
                tableFrom: lineFrom
              })
            }).range(rowLine.from, rowLine.to)
          )
        }
        tableSkipUntil = number + table.lineCount - 1
        continue
      }
      const isSeparator = isSeparatorRow(text)
      if (isSeparator) {
        pushLine(lineFrom, 'cm-table-line cm-table-separator')
      } else {
        const nextLine = number < doc.lines ? doc.line(number + 1) : null
        const isHeader = nextLine && isSeparatorRow(nextLine.text)
        pushLine(lineFrom, `cm-table-line${isHeader ? ' cm-table-header' : ''}`)
        // 管道符弱化。
        for (let index = lineFrom; index < line.to; index += 1) {
          if (state.doc.sliceString(index, index + 1) === '|') {
            pushMark(index, index + 1, 'cm-table-pipe')
          }
        }
      }
      decorateInline(line, contentStart)
      continue
    }

    // ---------- 普通段落 ----------
    decorateInline(line, contentStart)
  }

  /** 行内元素：行内代码、强调、链接、图片、删除线、高亮。 */
  function decorateInline(line, offset) {
    // offset 是该行内的起始偏移；换算成绝对位置后统一使用。
    const from = line.from + offset
    const to = line.to
    if (from >= to) return
    const text = state.doc.sliceString(from, to)
    /** 已占用的区间，避免装饰重叠。 */
    const used = createRangeSet()
    /** 行内代码区间，同样用有序集合查重。 */
    const codeRanges = createRangeSet()

    /** 判断区间是否已被占用。 */
    const taken = (start, end) => used.overlaps(start, end)

    /** 添加区间装饰并记录占用。 */
    const add = (start, end, cls) => {
      const absoluteFrom = from + start
      const absoluteEnd = from + end
      if (absoluteFrom >= absoluteEnd || taken(absoluteFrom, absoluteEnd)) return
      used.add(absoluteFrom, absoluteEnd)
      pushMark(absoluteFrom, absoluteEnd, cls)
    }

    /** 添加源码标记（隐藏/活动行显示）。 */
    const addSyntax = (start, end) => {
      const absoluteFrom = from + start
      const absoluteEnd = from + end
      if (absoluteFrom >= absoluteEnd || taken(absoluteFrom, absoluteEnd)) return
      used.add(absoluteFrom, absoluteEnd)
      pushSyntax(absoluteFrom, absoluteEnd)
    }

    /** 行内代码区间。 */
    const codePattern = resetPattern(CODE_PATTERN)
    let match
    while ((match = codePattern.exec(text))) {
      const start = match.index
      const end = start + match[0].length
      const absoluteFrom = from + start
      const absoluteEnd = from + end
      codeRanges.add(start, end)
      used.add(absoluteFrom, absoluteEnd)
      if (match[1].length === 1) {
        // 只给内容加背景，反引号留在区间外单独隐藏；
        // 否则 mark 装饰嵌套会让隐藏样式作用到整段文字。
        pushMark(absoluteFrom + 1, absoluteEnd - 1, 'cm-inline-code')
        pushSyntax(absoluteFrom, absoluteFrom + 1)
        pushSyntax(absoluteEnd - 1, absoluteEnd)
      }
    }
    /** 判断是否与行内代码重叠。 */
    const inCode = (start, end) => codeRanges.overlaps(start, end)

    // 图片。
    const imagePattern = resetPattern(IMAGE_PATTERN)
    while ((match = imagePattern.exec(text))) {
      const start = match.index
      const end = start + match[0].length
      if (inCode(start, end)) continue
      if (lineIsActive) continue
      const absoluteFrom = from + start
      const absoluteEnd = from + end
      used.add(absoluteFrom, absoluteEnd)
      items.push(
        Decoration.replace({ widget: new ImageWidget(match[2], match[1]) }).range(absoluteFrom, absoluteEnd)
      )
    }

    // 链接：文字着色，括号与地址弱化。
    const linkPattern = resetPattern(LINK_PATTERN)
    while ((match = linkPattern.exec(text))) {
      const start = match.index
      const end = start + match[0].length
      if (inCode(start, end) || taken(from + start, from + end)) continue
      const labelStart = start + (match[0][0] === '!' ? 2 : 1)
      const labelEnd = labelStart + match[1].length
      add(labelStart, labelEnd, 'cm-link-text')
      addSyntax(start, labelStart)
      addSyntax(labelEnd, end)
    }

    // 删除线。
    const strikePattern = resetPattern(STRIKE_PATTERN)
    while ((match = strikePattern.exec(text))) {
      const start = match.index
      const end = start + match[0].length
      if (inCode(start, end)) continue
      add(start + 2, end - 2, 'cm-strike')
      addSyntax(start, start + 2)
      addSyntax(end - 2, end)
    }

    // 高亮。
    const highlightPattern = resetPattern(HIGHLIGHT_PATTERN)
    while ((match = highlightPattern.exec(text))) {
      const start = match.index
      const end = start + match[0].length
      if (inCode(start, end)) continue
      add(start + 2, end - 2, 'cm-highlight')
      addSyntax(start, start + 2)
      addSyntax(end - 2, end)
    }

    // 加粗。
    const strongPattern = resetPattern(STRONG_PATTERN)
    while ((match = strongPattern.exec(text))) {
      const start = match.index
      const end = start + match[0].length
      if (inCode(start, end)) continue
      add(start + 2, end - 2, 'cm-strong')
      addSyntax(start, start + 2)
      addSyntax(end - 2, end)
    }

    // 斜体：前后不能紧贴同类符号。
    const emPattern = resetPattern(EM_PATTERN)
    while ((match = emPattern.exec(text))) {
      const start = match.index + match[1].length
      const end = start + match[3].length + 2
      if (inCode(start, end)) continue
      add(start + 1, end - 1, 'cm-em')
      addSyntax(start, start + 1)
      addSyntax(end - 1, end)
    }
  }

  // 自己排序后告知 CodeMirror「已有序」，省掉它每次滚动再做一次全量排序。
  // 行装饰与行内装饰是交错产生的，必须显式排序才能传 false。
  // 比较规则要和 CodeMirror 内部一致：先 from，再 value.startSide（忽略 to），
  // 否则同一位置上的行装饰与区间装饰顺序会错乱。
  items.sort((a, b) => a.from - b.from || a.value.startSide - b.value.startSide)
  return Decoration.set(items, false)
}

/**
 * 行内装饰用到的区间集合。
 * 之前用 Array.some 线性查重，一行里格式标记多时退化成 O(n²)；
 * 这里按起点排序 + 二分查找，配合「插入有序」保持增量。
 */
function createRangeSet() {
  const items = []
  /** 找到第一个终点 > start 的位置。 */
  const lowerBound = (start) => {
    let lo = 0
    let hi = items.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (items[mid].to <= start) lo = mid + 1
      else hi = mid
    }
    return lo
  }
  return {
    /** 是否与已有区间重叠。 */
    overlaps(start, end) {
      let index = lowerBound(start)
      while (index < items.length && items[index].from < end) return true
      return false
    },
    /** 插入一个区间（调用方已确认不重叠）。 */
    add(from, to) {
      const index = lowerBound(from)
      items.splice(index, 0, { from, to })
    },
    /** 当前区间数量，供调试。 */
    get size() {
      return items.length
    }
  }
}

/** 装饰插件：文档、选区、可视区变化时重建。 */
const decorationPlugin = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = buildDecorations(view)
    }

    update(update) {
      // concurrency：滚动导致的 viewport 变化只重算可视区，不再扫文档前缀。
      if (
        update.docChanged ||
        update.selectionSet ||
        update.viewportChanged ||
        update.focusChanged
      ) {
        this.decorations = buildDecorations(update.view)
      }
    }
  },
  {
    decorations: (plugin) => plugin.decorations
  }
)

/**
 * 对外导出的是「字段 + 插件」的组合。
 * fenceStateField 必须和插件一起挂载：插件在 buildDecorations 里用 state.field() 读它，
 * 单独挂插件会直接抛异常。
 */
export const typoraDecorations = [fenceStateField, decorationPlugin]

