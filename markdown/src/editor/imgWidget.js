/* 图片与任务框 Widget，单独成文件避免 decorations.js 过长。 */

import { Decoration, WidgetType } from '@codemirror/view'

/** 图片 Widget：把整段 Markdown 图片语法替换为实际图片。 */
export class ImageWidget extends WidgetType {
  constructor(url, alt) {
    super()
    this.url = url
    this.alt = alt
  }

  eq(other) {
    return other.url === this.url && other.alt === this.alt
  }

  toDOM(view) {
    const wrap = document.createElement('span')
    wrap.className = 'cm-image-widget'
    wrap.contentEditable = 'false'
    wrap.title = this.alt || this.url
    const img = document.createElement('img')
    img.src = this.url
    img.alt = this.alt
    img.loading = 'lazy'
    img.draggable = false
    img.addEventListener('error', () => {
      wrap.classList.add('is-broken')
      wrap.textContent = `图片无法加载：${this.alt || this.url}`
    })
    wrap.appendChild(img)
    // 点击图片把光标放到源码位置，方便修改。
    wrap.addEventListener('mousedown', (event) => {
      event.preventDefault()
      view.dispatch({ selection: { anchor: view.posAtDOM(wrap) } })
      view.focus()
    })
    return wrap
  }

  ignoreEvent() {
    return true
  }
}

/** 任务框 Widget：点击切换 [ ] / [x]。 */
export class TaskWidget extends WidgetType {
  constructor(checked, start) {
    super()
    this.checked = checked
    this.start = start
  }

  eq(other) {
    return other.checked === this.checked && other.start === this.start
  }

  toDOM(view) {
    const box = document.createElement('span')
    box.className = `cm-task-checkbox${this.checked ? ' is-checked' : ''}`
    box.setAttribute('role', 'checkbox')
    box.setAttribute('aria-checked', String(this.checked))
    box.title = this.checked ? '标记为未完成' : '标记为已完成'
    box.addEventListener('mousedown', (event) => {
      event.preventDefault()
      event.stopPropagation()
      const from = this.start
      view.dispatch({ changes: { from, to: from + 3, insert: this.checked ? '[ ]' : '[x]' } })
      view.focus()
    })
    return box
  }

  ignoreEvent(event) {
    return event.type !== 'mousedown'
  }
}

/** 无序列表圆点：按缩进层级显示不同符号，贴近 Typora 的列表外观。 */
export class BulletWidget extends WidgetType {
  constructor(level) {
    super()
    this.level = level
  }

  eq(other) {
    return other.level === this.level
  }

  toDOM() {
    const dot = document.createElement('span')
    dot.className = 'cm-list-dot'
    dot.textContent = this.level === 0 ? '•' : '◦'
    dot.setAttribute('aria-hidden', 'true')
    return dot
  }

  ignoreEvent() {
    return true
  }
}

/** 图片替换装饰。 */
export function imageReplacement(from, to, url, alt) {
  return Decoration.replace({ widget: new ImageWidget(url, alt) }).range(from, to)
}

/** 任务框替换装饰。 */
export function taskReplacement(from, checked) {
  return Decoration.replace({ widget: new TaskWidget(checked, from) }).range(from, from + 3)
}
