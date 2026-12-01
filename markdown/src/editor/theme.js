/* CodeMirror 主题与编辑器基础样式：与全局 token 共用变量，明暗切换只需换根节点 class。 */

import { EditorView } from '@codemirror/view'

/** 编辑器基础外观：透明背景、文档内边距、排版基线。 */
export const editorBaseTheme = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'transparent',
    color: 'var(--text)',
    fontSize: '16.5px'
  },
  '&.cm-focused': { outline: 'none' },
  // 注意：不能在 .cm-scroller 上用 padding 做底部留白。
  // 它是 flex 容器，padding 属于滚动区内部，会抵消 .cm-content 的拉伸高度，
  // 结果就是正文下方的空白落在滚动容器上、点击无法聚焦到编辑器。
  // 留白改由 .cm-content 的 padding-bottom 提供，那片区域就是可编辑区。
  '.cm-scroller': {
    fontFamily: 'var(--serif)',
    lineHeight: '1.75',
    overflow: 'auto',
    paddingTop: 'var(--doc-pad-y)',
    // 不要在这里加 contain。它把布局隔离在滚动容器内部，
    // 而 CodeMirror 是虚拟滚动（滚动时动态增删行），浏览器据此算不准重绘范围，
    // 会出现「内容在、但绘制不出来」的白屏，点一下才恢复。
    // 滚动条出现/消失不改变内容宽度，减少一次重排。
    scrollbarGutter: 'stable'
  },
  '.cm-content': {
    padding: '0',
    caretColor: 'var(--accent)',
    width: 'min(100%, var(--doc-width))',
    margin: '0 auto',
    paddingLeft: 'var(--doc-pad-x)',
    paddingRight: 'var(--doc-pad-x)',
    // 不要覆盖 align-self / min-height。
    // CodeMirror 的虚拟滚动用 .cm-content 的 getBoundingClientRect() 当坐标系：
    // 一旦把它 stretch 成视口高度，滚远了 rect 就整个落在视口外，
    // 内部算出 inView=false 后停止渲染行，表现为大片空白、点一下才恢复。
    // 基础样式的 align-items:flex-start + min-height:100% 才是正确状态。
    boxSizing: 'border-box',
    // 底部呼吸空间，同时也是可点击的编辑区。
    paddingBottom: '38vh'
  },
  '.cm-line': {
    padding: '0',
    lineHeight: 'inherit'
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftWidth: '2px',
    borderLeftColor: 'var(--accent)'
  },
  // 只用原生选区：高亮范围跟随文字本身，不会铺满整行。
  '.cm-content ::selection': {
    backgroundColor: 'var(--selection)'
  },
  '.cm-content::selection': {
    backgroundColor: 'var(--selection)'
  },
  '.cm-selectionMatch': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
    borderRadius: '2px'
  },
  '.cm-searchMatch': {
    backgroundColor: 'color-mix(in srgb, var(--warning) 26%, transparent)',
    borderRadius: '2px'
  },
  '.cm-searchMatch.cm-searchMatch-selected': {
    backgroundColor: 'color-mix(in srgb, var(--warning) 48%, transparent)'
  },
  '.cm-activeLine': { backgroundColor: 'transparent' },
  '.cm-gutters': {
    display: 'none'
  },
  '.cm-placeholder': {
    color: 'var(--text-3)',
    fontStyle: 'normal'
  },
  '.cm-fat-cursor': {
    background: 'var(--accent)'
  },
  '.cm-panels': {
    backgroundColor: 'var(--surface)',
    color: 'var(--text)'
  },
  '.cm-tooltip': {
    backgroundColor: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--sep)',
    borderRadius: 'var(--radius-sm)',
    boxShadow: 'var(--shadow-pop)'
  },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'var(--accent-soft)',
    color: 'var(--text)'
  },
  '.cm-diagnostic': {
    fontFamily: 'var(--sans)',
    fontSize: '12.5px'
  }
})

/** 语法高亮的语义标签配色，统一走 CSS 变量。 */
export const highlightStyleMap = {
  // 结构标记：标题井号、列表符号、引用尖角在失焦时隐藏，所以颜色只影响聚焦态。
  punctuation: { color: 'var(--text-3)' },
  // 标题按级别递减字号，见 markdown.css。
  heading: { fontWeight: '650', color: 'var(--text)' },
  // 强调与加粗。
  strong: { fontWeight: '700', color: 'var(--text)' },
  emphasis: { fontStyle: 'italic' },
  strikethrough: { textDecoration: 'line-through', color: 'var(--text-2)' },
  // 行内代码。
  monospace: {
    fontFamily: 'var(--mono)',
    fontSize: '0.9em',
    background: 'var(--surface-sunken)',
    borderRadius: '4px'
  },
  // 链接与 URL。
  link: { color: 'var(--accent)' },
  url: { color: 'var(--accent)' },
  // 引用。
  quote: { color: 'var(--text-2)' },
  // 代码块。
  content: { color: 'var(--text)' },
  // 注释。
  comment: { color: 'var(--text-3)', fontStyle: 'italic' }
}
