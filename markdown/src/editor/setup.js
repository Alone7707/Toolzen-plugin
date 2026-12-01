/* CodeMirror 编辑器配置：最小扩展集 + Markdown 专用快捷键。
 * 不引入 lang-markdown / commands / search / autocomplete，
 * 装饰、历史、查找均由本目录自实现，控制包体在宿主 512KB 限制内。
 */

import { EditorState } from '@codemirror/state'
import {
  EditorView,
  dropCursor,
  highlightActiveLine,
  keymap,
  placeholder as placeholderExt
} from '@codemirror/view'
import {
  continueListOnEnter,
  indentLines,
  insertCodeBlock,
  insertHr,
  insertImage,
  insertLink,
  insertTable,
  setHeading,
  toggleBold,
  toggleBulletList,
  toggleHighlight,
  toggleInlineCode,
  toggleItalic,
  toggleOrderedList,
  toggleQuote,
  toggleStrike,
  toggleTaskList
} from './commands.js'
import { historyWatcher } from './history.js'
import { baseKeymap } from './keymap.js'
import { editorBaseTheme } from './theme.js'

/** 快捷键：与 Typora 保持一致。 */
export const markdownKeymap = [
  { key: 'Mod-b', run: toggleBold },
  { key: 'Mod-i', run: toggleItalic },
  { key: 'Mod-Shift-x', run: toggleStrike },
  { key: 'Mod-e', run: toggleInlineCode },
  { key: 'Mod-Shift-h', run: toggleHighlight },
  { key: 'Mod-k', run: insertLink },
  { key: 'Mod-Shift-i', run: insertImage },
  { key: 'Mod-Alt-1', run: (view) => setHeading(view, 1) },
  { key: 'Mod-Alt-2', run: (view) => setHeading(view, 2) },
  { key: 'Mod-Alt-3', run: (view) => setHeading(view, 3) },
  { key: 'Mod-Alt-4', run: (view) => setHeading(view, 4) },
  { key: 'Mod-Alt-5', run: (view) => setHeading(view, 5) },
  { key: 'Mod-Alt-6', run: (view) => setHeading(view, 6) },
  { key: 'Mod-Alt-0', run: (view) => setHeading(view, 0) },
  { key: 'Mod-Shift-8', run: toggleBulletList },
  { key: 'Mod-Shift-7', run: toggleOrderedList },
  { key: 'Mod-Shift-9', run: toggleTaskList },
  { key: 'Mod-Shift-q', run: toggleQuote },
  { key: 'Mod-Shift-k', run: insertCodeBlock },
  { key: 'Mod-Alt-t', run: insertTable },
  { key: 'Mod-Alt-h', run: insertHr },
  { key: 'Enter', run: continueListOnEnter },
  { key: 'Tab', run: (view) => indentLines(view, false) },
  { key: 'Shift-Tab', run: (view) => indentLines(view, true) }
]

/** 编辑器基础样式：排版变量挂在外层，主题由 .tzmd 控制。 */
export const editorTheme = [
  editorBaseTheme,
  EditorView.contentAttributes.of({ spellcheck: 'false', autocorrect: 'off' })
]

/**
 * 创建编辑器状态。
 * extraExtensions 用于注入可重配的 Compartment（装饰、只读），
 * onUpdate 供外层监听选区与文档变化。
 */
export function createEditorState({
  doc,
  onChange,
  onSave,
  onBlur,
  onUpdate,
  onUndoRedo,
  historyRecorder,
  onUndo,
  onRedo,
  placeholder = '开始书写…',
  extraExtensions = []
}) {
  return EditorState.create({
    doc,
    extensions: [
      historyRecorder ? historyWatcher(historyRecorder, onUndoRedo) : [],
      // 不用 drawSelection：它把跨行选区画成整行宽的高亮块，
      // 与 Typora 只高亮文字本身的效果不符，这里交给浏览器原生选区。
      dropCursor(),
      highlightActiveLine(),
      editorTheme,
      keymap.of([
        // 数组靠前的优先。Markdown 命令放在基础键位之前，
        // 这样 Enter 会先走列表续行，而不是被基础换行吃掉。
        ...markdownKeymap,
        ...baseKeymap,
        // 撤销与重做在 domEventHandlers 里处理，见下方 keydown。
        {
          key: 'Mod-s',
          preventDefault: true,
          run: () => {
            if (onSave) onSave()
            return true
          }
        }
      ]),
      EditorView.lineWrapping,
      placeholderExt(placeholder),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && onChange) onChange(update.state.doc.toString())
        if (onUpdate) onUpdate(update)
      }),
      EditorView.domEventHandlers({
        blur: () => {
          if (onBlur) onBlur()
        },
        keydown: (event) => {
          // 撤销/重做走原生事件：CodeMirror 的 keymap 对 Shift+z 产生的
          // 大写 Z 与 Mod-z 的匹配不稳定，这里直接按修饰键判断。
          if (!(event.ctrlKey || event.metaKey) || event.altKey) return false
          const key = event.key.toLowerCase()
          if (key !== 'z' && key !== 'y') return false
          event.preventDefault()
          if (key === 'y' || event.shiftKey) {
            if (onRedo) onRedo()
          } else if (onUndo) {
            onUndo()
          }
          return true
        }
      }),
      ...extraExtensions
    ]
  })
}

/** 创建 EditorView。 */
export function createEditorView({ parent, state }) {
  return new EditorView({ state, parent })
}
