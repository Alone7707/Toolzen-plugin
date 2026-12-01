/* 查找高亮：用 Decoration 标出全部命中与当前命中，不依赖 @codemirror/search。 */

import { Decoration, EditorView, ViewPlugin } from '@codemirror/view'
import { StateEffect, StateField } from '@codemirror/state'

/** 全量命中装饰。 */
const allMatch = Decoration.mark({ class: 'cm-searchMatch' })
/** 当前命中装饰。 */
const currentMatch = Decoration.mark({ class: 'cm-searchMatch cm-searchMatch-selected' })

/** 设置查找状态：query 为空表示清除。 */
export const setSearchEffect = StateEffect.define()

/** 查找状态字段。 */
export const searchState = StateField.define({
  create() {
    return { query: '', caseSensitive: false, regex: false, current: 0, count: 0 }
  },
  update(value, transaction) {
    for (const effect of transaction.effects) {
      if (effect.is(setSearchEffect)) {
        const next = effect.value
        const count = countMatches(transaction.state.doc.toString(), next)
        return { ...next, count }
      }
    }
    return value
  }
})

/** 构建正则，非法表达式返回 null。 */
export function buildPattern({ query, caseSensitive, regex }) {
  if (!query) return null
  try {
    const source = regex ? query : escapeRegExp(query)
    return new RegExp(source, caseSensitive ? 'g' : 'gi')
  } catch {
    return null
  }
}

/** 转义正则元字符。 */
export function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 统计命中数。 */
export function countMatches(text, options) {
  if (!options?.query) return 0
  const pattern = buildPattern(options)
  if (!pattern) return 0
  let count = 0
  try {
    for (const _ of text.matchAll(pattern)) {
      count += 1
      if (count > 5000) break
    }
  } catch {
    return 0
  }
  return count
}

/** 列出全部命中区间。 */
export function findMatches(text, options) {
  if (!options?.query) return []
  const pattern = buildPattern(options)
  if (!pattern) return []
  const matches = []
  try {
    for (const match of text.matchAll(pattern)) {
      if (!match[0].length) break
      matches.push({ from: match.index, to: match.index + match[0].length })
      if (matches.length >= 5000) break
    }
  } catch {
    return []
  }
  return matches
}

/** 查找高亮插件。 */
export const searchHighlighter = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = this.build(view)
      this.options = view.state.field(searchState, false)
    }

    update(update) {
      const options = update.state.field(searchState, false)
      const optionsChanged = options !== this.options
      this.options = options
      if (update.docChanged || update.selectionSet || optionsChanged || update.viewportChanged) {
        this.decorations = this.build(update.view)
      }
    }

    build(view) {
      const options = view.state.field(searchState, false)
      if (!options?.query) return Decoration.none
      const { state } = view
      const { from: visibleFrom, to: visibleTo } = view.visibleRanges.length
        ? { from: view.visibleRanges[0].from, to: view.visibleRanges[view.visibleRanges.length - 1].to }
        : { from: 0, to: state.doc.length }
      const matches = findMatches(state.doc.toString(), options)
      const ranges = []
      for (let index = 0; index < matches.length; index += 1) {
        const item = matches[index]
        if (item.to < visibleFrom || item.from > visibleTo) continue
        ranges.push((index === options.current ? currentMatch : allMatch).range(item.from, item.to))
      }
      return Decoration.set(ranges, true)
    }
  },
  { decorations: (plugin) => plugin.decorations }
)
