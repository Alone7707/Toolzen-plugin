<script setup>
/* 右键菜单。设计依据：
 * - context-menus.md › Best practices：条目要少而相关，用分隔线分组，
 *   最多约三组；不可用项优先隐藏，但 Cut / Copy / Paste 例外，可以置灰。
 * - context-menus.md › Content：不要标题，条目用动词短语。
 * - menus.md › Labels：动作型标签用动词，需要补充信息时加省略号。
 * - menus.md › Organization：重要项在前，同组图标要么全有要么全无。
 * - menus.md › Submenus：子菜单只用一层，且不超过约五项。
 * - context-menus.md › Best practices：快捷键显示在主菜单，不在右键菜单里重复。
 */

import { computed, onBeforeUnmount, onMounted, ref, nextTick, watch } from 'vue'
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdContextMenu' })

const props = defineProps({
  /** 菜单是否可见。 */
  visible: { type: Boolean, default: false },
  /** 视口坐标。 */
  x: { type: Number, default: 0 },
  /** 视口坐标。 */
  y: { type: Number, default: 0 },
  /** 上下文信息。 */
  context: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['close', 'action'])

/** 菜单根节点。 */
const root = ref(null)
/** 当前展开的子菜单。 */
const openSub = ref('')
/** 子菜单在左侧弹出（右侧空间不足时）。 */
const flipSub = ref(false)
/** 实际渲染位置，避免超出视口。 */
const pos = ref({ x: 0, y: 0 })

/** 行内格式：图标即标签，悬停时显示文字。 */
const INLINE = [
  { key: 'bold', icon: 'bold', label: '加粗' },
  { key: 'italic', icon: 'italic', label: '斜体' },
  { key: 'code', icon: 'code', label: '行内代码' },
  { key: 'link', icon: 'link', label: '插入链接' },
  { key: 'quote', icon: 'quote', label: '引用' },
  { key: 'orderedList', icon: 'orderedList', label: '有序列表' },
  { key: 'bulletList', icon: 'bulletList', label: '无序列表' },
  { key: 'task', icon: 'task', label: '任务列表' }
]

/** 段落子菜单。按 menus.md，子菜单控制在五项左右。 */
const PARAGRAPH = [
  { key: 'heading-1', label: '一级标题' },
  { key: 'heading-2', label: '二级标题' },
  { key: 'heading-3', label: '三级标题' },
  { key: 'heading-0', label: '正文' },
  { key: 'sep' },
  { key: 'codeblock', label: '代码块' },
  { key: 'hr', label: '分隔线' }
]

/** 表格子菜单。行列操作只在表格内出现。 */
const TABLE = [
  { key: 'table', label: '插入表格', always: true },
  { key: 'sep', inside: true },
  { key: 'table-row-above', label: '在上方插入行', inside: true },
  { key: 'table-row-below', label: '在下方插入行', inside: true },
  { key: 'table-col-left', label: '在左侧插入列', inside: true },
  { key: 'table-col-right', label: '在右侧插入列', inside: true },
  { key: 'sep', inside: true },
  { key: 'table-row-delete', label: '删除当前行', inside: true, destructive: true },
  { key: 'table-col-delete', label: '删除当前列', inside: true, destructive: true },
  { key: 'sep', inside: true },
  { key: 'table-align-left', label: '列左对齐', inside: true },
  { key: 'table-align-center', label: '列居中对齐', inside: true },
  { key: 'table-align-right', label: '列右对齐', inside: true }
]

/** 插入子菜单。 */
const INSERT = [
  { key: 'image', label: '图片' },
  { key: 'table', label: '表格' },
  { key: 'hr', label: '分隔线' },
  { key: 'sep' },
  { key: 'paste-plain', label: '粘贴为纯文本' }
]

/** 是否在表格内。 */
const inTable = computed(() => Boolean(props.context?.inTable))
/** 是否有选中内容。 */
const hasSelection = computed(() => Boolean(props.context?.hasSelection))
/** 是否可粘贴。 */
const canPaste = computed(() => props.context?.canPaste !== false)
/** 是否只读（预览模式）。 */
const readonly = computed(() => Boolean(props.context?.readonly))

/** 按上下文过滤表格子菜单：表格外只保留「插入表格」。 */
const tableItems = computed(() => {
  if (inTable.value) return TABLE
  return TABLE.filter((item) => item.always || item.key === 'sep').slice(0, 1)
})

/** 计算位置，保证完整落在视口内。 */
function place() {
  const margin = 8
  const width = root.value?.offsetWidth || 208
  const height = root.value?.offsetHeight || 300
  const maxX = window.innerWidth - width - margin
  const maxY = window.innerHeight - height - margin
  pos.value = {
    x: Math.max(margin, Math.min(props.x, maxX)),
    y: Math.max(margin, Math.min(props.y, maxY))
  }
  flipSub.value = pos.value.x + width + 180 > window.innerWidth
}

/**
 * 每次打开都要重新定位。
 * 组件常驻挂载，onMounted 只跑一次；只靠它会让菜单固定在上次的位置。
 */
watch(
  () => [props.visible, props.x, props.y],
  ([visible]) => {
    if (!visible) {
      openSub.value = ''
      return
    }
    pos.value = { x: props.x, y: props.y }
    nextTick(place)
  },
  { immediate: true, flush: 'post' }
)

/** 触发动作。 */
function run(key) {
  if (key === 'sep') return
  emit('action', key)
  emit('close')
}

/** 悬停切换子菜单；鼠标移到普通条目时收起。 */
function hover(key, hasChildren) {
  openSub.value = hasChildren ? key : ''
}

/** 当前容器内可聚焦的菜单项。 */
function menuItems() {
  return [...(root.value?.querySelectorAll('[role="menuitem"]:not(:disabled)') || [])]
}

/** 键盘：Esc 关闭、上下键移动焦点、左右键进出子菜单、Enter 执行。 */
function onKeydown(event) {
  if (!props.visible) return
  if (event.key === 'Escape') {
    event.preventDefault()
    if (openSub.value) openSub.value = ''
    else emit('close')
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const items = menuItems()
    if (!items.length) return
    event.preventDefault()
    const index = items.indexOf(document.activeElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    const next = index < 0 ? (step > 0 ? 0 : items.length - 1) : (index + step + items.length) % items.length
    items[next].focus()
    return
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    const wrapper = document.activeElement?.closest?.('.ctx__sub-wrap')
    if (!wrapper) return
    event.preventDefault()
    const key = wrapper.querySelector('.ctx__row')?.textContent?.trim()
    const map = { 段落: 'paragraph', 表格: 'table', 插入: 'insert' }
    openSub.value = event.key === 'ArrowRight' ? map[key] || '' : ''
  }
}

/** 点击外部关闭。 */
function onPointerDown(event) {
  if (!root.value?.contains(event.target)) emit('close')
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeydown, true)
  window.addEventListener('blur', place)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKeydown, true)
  window.removeEventListener('blur', place)
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
})
</script>

<template>
  <div
    v-if="visible"
    ref="root"
    class="ctx"
    :style="{ left: `${pos.x}px`, top: `${pos.y}px` }"
    role="menu"
    aria-label="编辑菜单"
  >
    <!-- 第一组：剪贴板。Cut / Copy / Paste 依 context-menus.md 允许置灰而非隐藏。 -->
    <div class="ctx__group ctx__group--icons">
      <button class="ctx__icon" type="button" role="menuitem" title="剪切" :disabled="!hasSelection || readonly" @click="run('cut')">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <circle cx="6" cy="18" r="2.4" /><circle cx="18" cy="18" r="2.4" />
          <path d="M7.7 16.3 18 4M16.3 16.3 6 4" />
        </svg>
      </button>
      <button class="ctx__icon" type="button" role="menuitem" title="复制" :disabled="!hasSelection" @click="run('copy')">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
          <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
          <path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
        </svg>
      </button>
      <button class="ctx__icon" type="button" role="menuitem" title="粘贴" :disabled="!canPaste || readonly" @click="run('paste')">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
          <rect x="5" y="5" width="14" height="16" rx="2" />
          <path d="M9 3.5h6v3H9z" />
        </svg>
      </button>
      <button class="ctx__icon" type="button" role="menuitem" title="删除" :disabled="readonly" @click="run('delete')">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4.5 7h15M10 4h4M6.5 7l.9 12.5h9.2L17.5 7" />
        </svg>
      </button>
    </div>

    <button class="ctx__row" type="button" role="menuitem" @click="run('copy-as')">
      <span class="ctx__label">复制为 Markdown</span>
    </button>

    <div class="ctx__sep"></div>

    <!-- 第二组：行内格式。图标按钮，悬停给出文字说明。 -->
    <div class="ctx__group ctx__group--format">
      <button
        v-for="item in INLINE"
        :key="item.key"
        class="ctx__format"
        type="button"
        role="menuitem"
        :title="item.label"
        :aria-label="item.label"
        :disabled="readonly"
        @click="run(item.key)"
      >
        <Icon :name="item.icon" :size="15" />
      </button>
    </div>

    <div class="ctx__sep"></div>

    <!-- 第三组：结构。子菜单只一层。 -->
    <div class="ctx__sub-wrap" @mouseenter="hover('paragraph', true)">
      <button class="ctx__row" :class="{ 'is-open': openSub === 'paragraph' }" type="button" :disabled="readonly" @click="openSub = openSub === 'paragraph' ? '' : 'paragraph'">
        <span class="ctx__label">段落</span>
        <Icon name="chevron" :size="11" class="ctx__chevron" />
      </button>
      <div v-if="openSub === 'paragraph'" class="ctx__sub" :class="{ 'is-flip': flipSub }" role="menu">
        <template v-for="(item, index) in PARAGRAPH" :key="item.key || `psep-${index}`">
          <div v-if="item.key === 'sep'" class="ctx__sep"></div>
          <button v-else class="ctx__row" type="button" role="menuitem" @click="run(item.key)">
            <span class="ctx__label">{{ item.label }}</span>
          </button>
        </template>
      </div>
    </div>

    <div class="ctx__sub-wrap" @mouseenter="hover('table', true)">
      <button class="ctx__row" :class="{ 'is-open': openSub === 'table' }" type="button" @click="openSub = openSub === 'table' ? '' : 'table'">
        <span class="ctx__label">表格</span>
        <Icon name="chevron" :size="11" class="ctx__chevron" />
      </button>
      <div v-if="openSub === 'table'" class="ctx__sub" :class="{ 'is-flip': flipSub }" role="menu">
        <template v-for="(item, index) in tableItems" :key="item.key || `tsep-${index}`">
          <div v-if="item.key === 'sep'" class="ctx__sep"></div>
          <button
            v-else
            class="ctx__row"
            :class="{ 'is-destructive': item.destructive }"
            type="button"
            :disabled="readonly && item.key !== 'table'"
            @click="run(item.key)"
          >
            <span class="ctx__label">{{ item.label }}</span>
          </button>
        </template>
      </div>
    </div>

    <div class="ctx__sub-wrap" @mouseenter="hover('insert', true)">
      <button class="ctx__row" :class="{ 'is-open': openSub === 'insert' }" type="button" :disabled="readonly" @click="openSub = openSub === 'insert' ? '' : 'insert'">
        <span class="ctx__label">插入</span>
        <Icon name="chevron" :size="11" class="ctx__chevron" />
      </button>
      <div v-if="openSub === 'insert'" class="ctx__sub" :class="{ 'is-flip': flipSub }" role="menu">
        <template v-for="(item, index) in INSERT" :key="item.key || `isep-${index}`">
          <div v-if="item.key === 'sep'" class="ctx__sep"></div>
          <button v-else class="ctx__row" type="button" role="menuitem" @click="run(item.key)">
            <span class="ctx__label">{{ item.label }}</span>
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* macOS 右键菜单的尺寸基线：条目 22–24px 高、左右内边距 8px、
 * 整块内边距 4px、圆角 6px。字号 12.5px 高于 macOS 的 13pt 正文下限换算值，
 * 次级文字改用可读的 --text-2（白底 6.05:1）。 */
.ctx {
  position: fixed;
  z-index: 200;
  width: 196px;
  padding: 4px;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-radius: 7px;
  box-shadow: var(--shadow-pop);
  font-size: 12.5px;
  line-height: 1.35;
  color: var(--text);
  user-select: none;
}

.ctx__group {
  display: grid;
  gap: 2px;
}

.ctx__group--icons {
  grid-template-columns: repeat(4, 1fr);
  padding: 1px 1px 2px;
}

.ctx__group--format {
  grid-template-columns: repeat(4, 1fr);
  padding: 1px 1px 2px;
}

/* 图标按钮：28px 见方，符合桌面端最小点击区（20pt），低于默认 28pt 但不小。 */
.ctx__icon,
.ctx__format {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 26px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
  transition: background-color 90ms ease, color 90ms ease;
}

.ctx__icon:hover:not(:disabled),
.ctx__format:hover:not(:disabled) {
  background: var(--hover);
  color: var(--text);
}

.ctx__icon:active:not(:disabled),
.ctx__format:active:not(:disabled) {
  background: var(--pressed);
}

.ctx__icon:disabled,
.ctx__format:disabled {
  opacity: 0.32;
  cursor: default;
}

/* 键盘可达：焦点环用 accent，不外扩影响布局。 */
.ctx__icon:focus-visible,
.ctx__format:focus-visible,
.ctx__row:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.ctx__row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 24px;
  padding: 0 8px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}

.ctx__row:hover:not(:disabled),
.ctx__row.is-open {
  background: var(--accent-soft);
  color: var(--text);
}

.ctx__row:active:not(:disabled) {
  background: var(--pressed);
}

.ctx__row:disabled {
  opacity: 0.36;
  cursor: default;
}

.ctx__row.is-destructive {
  color: var(--danger);
}

.ctx__label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ctx__chevron {
  color: var(--text-3);
  transform: rotate(0deg);
}

/* 分隔线：比条目更淡，起分组作用而不抢视线。 */
.ctx__sep {
  height: 1px;
  margin: 3px 4px;
  background: var(--sep-soft);
}

.ctx__sub-wrap {
  position: relative;
}

/* 子菜单紧贴父项右侧，间距 2px，视觉上连成一体。 */
.ctx__sub {
  position: absolute;
  top: -5px;
  left: calc(100% + 2px);
  min-width: 148px;
  padding: 4px;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-radius: 7px;
  box-shadow: var(--shadow-pop);
}

.ctx__sub.is-flip {
  left: auto;
  right: calc(100% + 2px);
}
</style>
