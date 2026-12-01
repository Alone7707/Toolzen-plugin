<script setup>
/* 工具栏：文件操作 + 行内格式 + 块级格式 + 视图切换 + 更多菜单。 */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdToolbar' })

const props = defineProps({
  /** 文档标题。 */
  title: { type: String, default: '未命名' },
  /** 是否有未保存修改。 */
  dirty: { type: Boolean, default: false },
  /** 当前保存路径。 */
  path: { type: String, default: '' },
  /** 视图模式：wysiwyg / source / preview / split。 */
  mode: { type: String, default: 'wysiwyg' },
  /** 侧栏是否展开。 */
  sidebar: { type: Boolean, default: true },
  /** 是否专注模式。 */
  focus: { type: Boolean, default: false },
  /** 是否可撤销。 */
  canUndo: { type: Boolean, default: false },
  /** 是否可重做。 */
  canRedo: { type: Boolean, default: false },
  /** 当前文档是否关联了 Notion 页面。 */
  notionActive: { type: Boolean, default: false }
})

const emit = defineEmits([
  'new',
  'open',
  'save',
  'save-as',
  'export-html',
  'copy',
  'format',
  'heading',
  'mode',
  'toggle-sidebar',
  'toggle-focus',
  'undo',
  'redo',
  'find',
  'settings',
  'notion',
  'rename'
])

/** 更多菜单是否打开。 */
const menuOpen = ref(false)
/** 标题级联子菜单是否打开。 */
const headingOpen = ref(false)

/** 视图切换项。 */
const MODES = [
  { value: 'wysiwyg', icon: 'eye', label: '所见即所得' },
  { value: 'source', icon: 'codeMode', label: '源码' },
  { value: 'split', icon: 'split', label: '分栏' },
  { value: 'preview', icon: 'filePlus', label: '预览' }
]

/** 文件相关菜单项。 */
const FILE_ACTIONS = [
  { key: 'new', icon: 'filePlus', label: '新建', hint: 'Ctrl+N' },
  { key: 'open', icon: 'folder', label: '打开…', hint: 'Ctrl+O' },
  { key: 'save', icon: 'save', label: '保存', hint: 'Ctrl+S' },
  { key: 'save-as', icon: 'download', label: '另存为…', hint: 'Ctrl+Shift+S' },
  { key: 'sep' },
  { key: 'export-html', icon: 'external', label: '导出 HTML' },
  { key: 'copy', icon: 'copy', label: '复制为 Markdown' }
]

/** 行内格式按钮。 */
const INLINE_ACTIONS = [
  { key: 'bold', icon: 'bold', label: '加粗 (Ctrl+B)' },
  { key: 'italic', icon: 'italic', label: '斜体 (Ctrl+I)' },
  { key: 'strike', icon: 'strike', label: '删除线 (Ctrl+Shift+X)' },
  { key: 'code', icon: 'code', label: '行内代码 (Ctrl+E)' },
  { key: 'link', icon: 'link', label: '链接 (Ctrl+K)' },
  { key: 'image', icon: 'image', label: '图片 (Ctrl+Shift+I)' }
]

/** 块级格式按钮。 */
const BLOCK_ACTIONS = [
  { key: 'quote', icon: 'quote', label: '引用 (Ctrl+Shift+Q)' },
  { key: 'bulletList', icon: 'bulletList', label: '无序列表 (Ctrl+Shift+8)' },
  { key: 'orderedList', icon: 'orderedList', label: '有序列表 (Ctrl+Shift+7)' },
  { key: 'task', icon: 'task', label: '任务列表 (Ctrl+Shift+9)' },
  { key: 'table', icon: 'table', label: '表格 (Ctrl+Alt+T)' },
  { key: 'hr', icon: 'hr', label: '分隔线 (Ctrl+Alt+H)' }
]

/** 标题级别。 */
const HEADINGS = [1, 2, 3, 4, 5, 6]

/** 当前模式名称。 */
const modeLabel = computed(() => MODES.find((item) => item.value === props.mode)?.label || '')
/** 标题提示：未保存时带星号，并显示路径。 */
const titleHint = computed(() => props.path || '尚未保存到文件')

/** 关闭菜单。 */
function closeMenus() {
  menuOpen.value = false
  headingOpen.value = false
}

/** 点击外部关闭。 */
function onDocumentPointerDown(event) {
  if (!event.target.closest?.('.tb__menu-wrap')) closeMenus()
}

/** 打开更多菜单时挂监听。 */
function toggleMenu() {
  menuOpen.value = !menuOpen.value
  headingOpen.value = false
}

document.addEventListener('pointerdown', onDocumentPointerDown)
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown))

/** 触发格式命令。 */
function format(key) {
  emit('format', key)
}

/** 触发文件动作。 */
function runFile(key) {
  closeMenus()
  emit(key)
}

/** 设置标题。 */
function setHeading(level) {
  closeMenus()
  emit('heading', level)
}

/** 是否正在编辑文档标题。 */
const renaming = ref(false)
/** 标题输入框的临时值。 */
const draftTitle = ref('')
/** 标题输入框引用。 */
const titleInput = ref(null)

/** 进入标题编辑：点标题文字触发，带出当前标题。 */
async function startRename() {
  if (renaming.value) return
  closeMenus()
  draftTitle.value = props.title
  renaming.value = true
  await nextTick()
  titleInput.value?.focus()
  titleInput.value?.select()
}

/** 提交标题；内容没变或为空时按取消处理。 */
function commitRename() {
  if (!renaming.value) return
  const next = draftTitle.value.replace(/\s+/g, ' ').trim()
  renaming.value = false
  if (!next || next === props.title) return
  emit('rename', next)
}

/** 取消标题编辑，恢复原值。 */
function cancelRename() {
  renaming.value = false
  draftTitle.value = ''
}

/** Esc 取消，Enter 提交；输入法组合期间不处理。 */
function onTitleKeydown(event) {
  if (event.isComposing) return
  if (event.key === 'Enter') {
    event.preventDefault()
    commitRename()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    cancelRename()
  }
}
</script>

<template>
  <header class="tb">
    <div class="tb__group tb__group--file">
      <button class="tb__btn" type="button" title="新建 (Ctrl+N)" @click="emit('new')">
        <Icon name="filePlus" />
      </button>
      <button class="tb__btn" type="button" title="打开 (Ctrl+O)" @click="emit('open')">
        <Icon name="folder" />
      </button>
      <button class="tb__btn" type="button" title="保存 (Ctrl+S)" @click="emit('save')">
        <Icon name="save" />
      </button>
      <span v-if="dirty" class="tb__dot" title="有未保存的修改"></span>
    </div>

    <div class="tb__divider"></div>

    <div class="tb__group">
      <button
        class="tb__btn"
        type="button"
        title="撤销 (Ctrl+Z)"
        :disabled="!canUndo"
        @click="emit('undo')"
      >
        <Icon name="undo" />
      </button>
      <button
        class="tb__btn"
        type="button"
        title="重做 (Ctrl+Shift+Z)"
        :disabled="!canRedo"
        @click="emit('redo')"
      >
        <Icon name="redo" />
      </button>
    </div>

    <div class="tb__divider"></div>

    <div class="tb__group">
      <div class="tb__menu-wrap">
        <button
          class="tb__btn tb__btn--wide"
          type="button"
          title="标题级别"
          @click.stop="headingOpen = !headingOpen"
        >
          <Icon name="heading" />
          <Icon name="chevron" :size="11" />
        </button>
        <div v-if="headingOpen" class="tb__menu tb__menu--small">
          <button
            v-for="level in HEADINGS"
            :key="level"
            class="tb__menu-item"
            type="button"
            @click="setHeading(level)"
          >
            <span class="tb__menu-rank">H{{ level }}</span>
            <span class="tb__menu-label">标题 {{ level }}</span>
            <span class="tb__menu-hint">Ctrl+Alt+{{ level }}</span>
          </button>
          <div class="tb__menu-sep"></div>
          <button class="tb__menu-item" type="button" @click="setHeading(0)">
            <span class="tb__menu-rank">¶</span>
            <span class="tb__menu-label">正文</span>
            <span class="tb__menu-hint">Ctrl+Alt+0</span>
          </button>
        </div>
      </div>
      <button
        v-for="item in INLINE_ACTIONS"
        :key="item.key"
        class="tb__btn"
        type="button"
        :title="item.label"
        @click="format(item.key)"
      >
        <Icon :name="item.icon" />
      </button>
    </div>

    <div class="tb__divider"></div>

    <div class="tb__group">
      <button
        v-for="item in BLOCK_ACTIONS"
        :key="item.key"
        class="tb__btn"
        type="button"
        :title="item.label"
        @click="format(item.key)"
      >
        <Icon :name="item.icon" />
      </button>
    </div>

    <div class="tb__spacer"></div>

    <div class="tb__group tb__group--view">
      <button
        class="tb__btn"
        type="button"
        title="Notion"
        :class="{ 'is-on': notionActive }"
        @click="emit('notion')"
      >
        <Icon name="notion" />
      </button>
      <button
        class="tb__btn"
        type="button"
        title="查找 / 替换 (Ctrl+F)"
        @click="emit('find')"
      >
        <Icon name="search" />
      </button>
      <button
        class="tb__btn"
        :class="{ 'is-on': sidebar }"
        type="button"
        title="大纲侧栏"
        @click="emit('toggle-sidebar')"
      >
        <Icon name="sidebar" />
      </button>
      <button
        class="tb__btn"
        :class="{ 'is-on': focus }"
        type="button"
        title="专注模式"
        @click="emit('toggle-focus')"
      >
        <Icon name="focus" />
      </button>
      <div class="tb__seg">
        <button
          v-for="item in MODES"
          :key="item.value"
          class="tb__seg-btn"
          :class="{ 'is-on': mode === item.value }"
          type="button"
          :title="item.label"
          @click="emit('mode', item.value)"
        >
          <Icon :name="item.icon" :size="15" />
        </button>
      </div>
      <div class="tb__menu-wrap">
        <button class="tb__btn" type="button" title="更多" @click.stop="toggleMenu">
          <Icon name="more" />
        </button>
        <div v-if="menuOpen" class="tb__menu">
          <template v-for="item in FILE_ACTIONS" :key="item.key || 'sep'">
            <div v-if="item.key === 'sep'" class="tb__menu-sep"></div>
            <button v-else class="tb__menu-item" type="button" @click="runFile(item.key)">
              <Icon :name="item.icon" :size="15" />
              <span class="tb__menu-label">{{ item.label }}</span>
              <span v-if="item.hint" class="tb__menu-hint">{{ item.hint }}</span>
            </button>
          </template>
          <div class="tb__menu-sep"></div>
          <button class="tb__menu-item" type="button" @click="runFile('settings')">
            <Icon name="settings" :size="15" />
            <span class="tb__menu-label">偏好设置</span>
          </button>
        </div>
      </div>
    </div>

    <div class="tb__title" :title="renaming ? '回车确认，Esc 取消' : `${titleHint}（点击可改标题）`">
      <input
        v-if="renaming"
        ref="titleInput"
        v-model="draftTitle"
        class="tb__name-input"
        type="text"
        aria-label="文档标题"
        spellcheck="false"
        @keydown="onTitleKeydown"
        @blur="commitRename"
      />
      <button
        v-else
        class="tb__name tb__name--editable"
        type="button"
        title="点击修改标题"
        @click="startRename"
      >
        {{ title }}
      </button>
      <span v-if="dirty" class="tb__star" title="未保存">•</span>
      <span class="tb__mode">{{ modeLabel }}</span>
    </div>
  </header>
</template>

<style scoped>
.tb {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 46px;
  padding: 0 10px;
  background: var(--surface);
  border-bottom: 1px solid var(--sep);
  flex: none;
  user-select: none;
}

.tb__group {
  display: flex;
  align-items: center;
  gap: 1px;
}

.tb__group--file {
  gap: 3px;
  padding-right: 2px;
}

.tb__spacer {
  flex: 1;
  min-width: 8px;
}

.tb__divider {
  width: 1px;
  height: 18px;
  margin: 0 6px;
  background: var(--sep);
  flex: none;
}

.tb__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 30px;
  height: 30px;
  padding: 0 5px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}

.tb__btn:hover:not(:disabled) {
  background: var(--hover);
  color: var(--text);
}

.tb__btn:active:not(:disabled) {
  background: var(--pressed);
}

.tb__btn:disabled {
  opacity: 0.38;
  cursor: default;
}

.tb__btn.is-on {
  background: var(--accent-soft);
  color: var(--accent);
}

.tb__btn--wide {
  min-width: 36px;
}

.tb__dot {
  width: 6px;
  height: 6px;
  margin-left: -2px;
  border-radius: 50%;
  background: var(--warning);
  flex: none;
}

.tb__seg {
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 0 6px;
  padding: 2px;
  background: var(--surface-sunken);
  border-radius: 8px;
}

.tb__seg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}

.tb__seg-btn:hover {
  color: var(--text);
}

.tb__seg-btn.is-on {
  background: var(--surface);
  color: var(--accent);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

.tb__menu-wrap {
  position: relative;
}

.tb__menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 40;
  min-width: 210px;
  padding: 5px;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-radius: var(--radius);
  box-shadow: var(--shadow-pop);
}

.tb__menu--small {
  left: 0;
  right: auto;
  min-width: 190px;
}

.tb__menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 9px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.tb__menu-item:hover {
  background: var(--hover);
}

.tb__menu-label {
  flex: 1;
}

.tb__menu-hint {
  color: var(--text-3);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.tb__menu-rank {
  width: 24px;
  color: var(--text-3);
  font-family: var(--mono);
  font-size: 11px;
}

.tb__menu-sep {
  height: 1px;
  margin: 4px 6px;
  background: var(--sep);
}

.tb__title {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  max-width: 260px;
  margin-left: 6px;
  padding-left: 10px;
  border-left: 1px solid var(--sep);
}

.tb__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-2);
  font-size: 12.5px;
}

/* 可点击的标题：保持文字外观，悬停时给出可编辑的暗示。 */
.tb__name--editable {
  max-width: 260px;
  padding: 2px 5px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  font-family: inherit;
  line-height: 1.4;
  text-align: left;
  cursor: text;
}

.tb__name--editable:hover {
  border-color: var(--sep);
  background: var(--hover);
  color: var(--text);
}

.tb__name--editable:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

/* 编辑态输入框：宽度跟随内容区域，保持工具栏高度不变。 */
.tb__name-input {
  width: 220px;
  max-width: 40vw;
  height: 24px;
  padding: 0 6px;
  border: 1px solid var(--accent);
  border-radius: 5px;
  background: var(--field);
  color: var(--text);
  font-family: inherit;
  font-size: 12.5px;
  outline: none;
  box-shadow: 0 0 0 3px var(--focus);
}

.tb__star {
  color: var(--warning);
  font-weight: 700;
}

.tb__mode {
  flex: none;
  color: var(--text-3);
  font-size: 11.5px;
}

/* 窄窗口：收起格式按钮，只留文件与视图切换。 */
@media (max-width: 1080px) {
  .tb__title {
    display: none;
  }
}

@media (max-width: 900px) {
  .tb__group:nth-of-type(4),
  .tb__group:nth-of-type(5) {
    display: none;
  }
}
</style>
