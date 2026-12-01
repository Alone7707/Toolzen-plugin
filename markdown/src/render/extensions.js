/* markdown-it 扩展：高亮 ==text== 与任务列表复选框。
 * 自己实现，避免为两个小语法再引入插件依赖。
 */

/** 行内高亮规则：==text== → <mark>text</mark>。 */
function highlightRule(state, silent) {
  const start = state.pos
  if (state.src.charCodeAt(start) !== 0x3d /* = */) return false
  if (state.src.charCodeAt(start + 1) !== 0x3d) return false
  const end = state.src.indexOf('==', start + 2)
  if (end < 0) return false
  const content = state.src.slice(start + 2, end)
  if (!content || content.includes('\n')) return false
  if (!silent) {
    const token = state.push('mark_open', 'mark', 1)
    token.markup = '=='
    const text = state.push('text', '', 0)
    text.content = content
    const close = state.push('mark_close', 'mark', -1)
    close.markup = '=='
  }
  state.pos = end + 2
  return true
}

/** 在列表项里识别任务框 [ ] / [x]，替换为 checkbox。 */
function taskListRule(state, startLine, endLine, silent) {
  const start = state.bMarks[startLine] + state.tShift[startLine]
  const max = state.eMarks[startLine]
  if (start + 2 >= max) return false
  // 必须以列表标记开头。
  const marker = state.src.charCodeAt(start)
  if (marker !== 0x2d /* - */ && marker !== 0x2a /* * */ && marker !== 0x2b /* + */) return false
  let pos = start + 1
  if (state.src.charCodeAt(pos) !== 0x20) return false
  pos += 1
  if (state.src.charCodeAt(pos) !== 0x5b /* [ */) return false
  const checked = state.src[pos + 1]
  if (checked !== 0x20 && checked !== 0x78 && checked !== 0x58) return false
  if (state.src.charCodeAt(pos + 2) !== 0x5d /* ] */) return false
  if (state.src.charCodeAt(pos + 3) !== 0x20) return false
  if (silent) return true

  // 交给内联 token 处理 checkbox，其余内容按普通段落渲染。
  state.push('task_item_open', 'li', 1).attrs = [['class', 'task-list-item']]
  const token = state.push('html_inline', '', 0)
  const isChecked = checked === 0x78 || checked === 0x58
  token.content = `<input type="checkbox" class="task-checkbox"${isChecked ? ' checked' : ''} disabled>`
  state.line = startLine + 1
  state.push('task_item_close', 'li', -1)
  return true
}

/** 简化版：直接在渲染后处理任务项文本，更稳妥。 */
export function applyExtensions(md) {
  md.inline.ruler.before('emphasis', 'mark', highlightRule)

  // 任务框：向前找到所属的 list_item_open，注入 checkbox 并去掉 [ ] 前缀。
  md.core.ruler.after('inline', 'task_list', (state) => {
    const tokens = state.tokens
    /** 行内 token → 所属列表项 token 的栈。 */
    const openItems = []
    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index]
      if (token.type === 'list_item_open') openItems.push(token)
      else if (token.type === 'list_item_close') openItems.pop()
      if (token.type !== 'inline') continue
      const match = /^\[([ xX])\]\s+/.exec(token.content)
      if (!match) continue
      const parent = openItems[openItems.length - 1]
      if (!parent) continue
      const checked = match[1].toLowerCase() === 'x'
      token.content = token.content.slice(match[0].length)
      if (token.children?.length) {
        const first = token.children[0]
        if (first.type === 'text') {
          first.content = first.content.replace(/^\[([ xX])\]\s+/, '')
        }
      }
      parent.attrJoin('class', 'task-list-item')
      parent.meta = { ...(parent.meta || {}), task: checked ? 'checked' : 'unchecked' }
      const checkbox = new state.Token('html_inline', '', 0)
      checkbox.content = `<input type="checkbox" class="task-checkbox"${checked ? ' checked' : ''} disabled>`
      token.children.unshift(checkbox)
    }
    return true
  })

  // 渲染 list_item_open 时带上任务状态 class。
  md.renderer.rules.list_item_open = (tokens, index, options, env, self) => {
    const token = tokens[index]
    const task = token.meta?.task
    if (task) token.attrJoin('class', task === 'checked' ? 'is-checked' : 'is-unchecked')
    return self.renderToken(tokens, index, options)
  }
}
