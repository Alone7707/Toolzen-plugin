<script setup>
import { computed, ref } from 'vue'
import UiIcon from './UiIcon.vue'
import { diffName } from '../lib/files.js'
import { formatSize, formatDate } from '../lib/format.js'

// 文件列表：左侧原名称，中间箭头，右侧新名称（手动模式可直接编辑）。
const props = defineProps({
  /** 带目标名称与状态的列表行。 */
  rows: { type: Array, default: () => [] },
  /** 当前模式。 */
  mode: { type: String, default: 'find' },
  /** 是否选中。 */
  isSelected: { type: Function, required: true },
  /** 已选数量。 */
  selectedCount: { type: Number, default: 0 },
  /** 当前可见行是否全部选中（由外层按可见列表计算）。 */
  allSelected: { type: Boolean, default: false },
  /** 是否有文件写入能力（决定是否显示「定位」按钮）。 */
  canReveal: { type: Boolean, default: false },
  /** 是否浏览器预览（显示载入示例入口）。 */
  previewMode: { type: Boolean, default: false },
  /** 是否正在读取。 */
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['toggle', 'toggle-all', 'remove', 'set-manual', 'paste-lines', 'reveal', 'load-demo', 'read-clipboard'])

/** 单次渲染上限，超出部分提示。 */
const RENDER_LIMIT = 400
/** 手动编辑的粘贴锚点行。 */
const anchor = ref(0)

/** 实际渲染的行。 */
const visibleRows = computed(() => props.rows.slice(0, RENDER_LIMIT))

/** 状态文案与样式类。 */
const STATUS_TEXT = {
  ready: '就绪',
  same: '未变化',
  invalid: '名称无效',
  dup: '列表内重名',
  exists: '已存在同名',
  skipped: '已跳过'
}

/** 计算一行的差异片段。 */
function segments(row) {
  return diffName(row.entry.name, row.target)
}

/** 行的状态说明。 */
function statusText(row) {
  if (row.status === 'invalid' && row.issues?.length) return row.issues[0].message
  return STATUS_TEXT[row.status] || '就绪'
}

/** 手动编辑输入。 */
function onManualInput(row, event) {
  emit('set-manual', { entry: row.entry, value: event.target.value })
}

/** 手动编辑里粘贴多行时改为整列填充。 */
function onManualPaste(row, index, event) {
  const text = event.clipboardData?.getData('text/plain') || ''
  if (!/[\r\n]/.test(text)) return
  event.preventDefault()
  emit('paste-lines', { lines: text.replace(/\r/g, '').split('\n'), start: index })
}

/** 记录粘贴锚点。 */
function setAnchor(index) {
  anchor.value = index
}

/** 列表容器上的粘贴（未聚焦输入框时）。 */
function onListPaste(event) {
  if (props.mode !== 'manual') return
  const text = event.clipboardData?.getData('text/plain') || ''
  if (!text.trim()) return
  event.preventDefault()
  emit('paste-lines', { lines: text.replace(/\r/g, '').split('\n'), start: anchor.value })
}
</script>

<template>
  <div class="tzr-list" :class="{ 'is-manual': mode === 'manual' }" @paste="onListPaste">
    <div v-if="loading" class="tzr-list-state">正在读取文件信息…</div>

    <div v-else-if="!rows.length" class="tzr-list-state is-empty">
      <UiIcon name="doc" :size="52" class="tzr-empty-icon" />
      <p class="tzr-empty-text">没有识别到文件</p>
      <p class="tzr-empty-hint">
        复制文件后用快捷键呼出主窗体即可自动识别；也可以把文件（夹）拖到这里，或复制后在这里按 Ctrl+V，
        <br>
        粘贴一串绝对路径，或用左下角的按钮选择文件与文件夹
      </p>
      <div class="tzr-empty-actions">
        <button class="tzr-outline-btn" type="button" @click="emit('read-clipboard')">
          <UiIcon name="clipboard" :size="16" />
          <span>读取剪贴板</span>
        </button>
        <button v-if="previewMode" class="tzr-outline-btn" type="button" @click="emit('load-demo')">
          <UiIcon name="layers" :size="16" />
          <span>载入示例数据</span>
        </button>
      </div>
    </div>

    <template v-else>
      <div class="tzr-list-head">
        <label class="tzr-cell-check">
          <input type="checkbox" :checked="allSelected" @change="emit('toggle-all', !allSelected)">
        </label>
        <span class="tzr-cell-origin">原名称</span>
        <span class="tzr-cell-arrow" />
        <span class="tzr-cell-target">重命名后</span>
        <span class="tzr-cell-size">大小</span>
        <span class="tzr-cell-time">修改时间</span>
        <span class="tzr-cell-status">状态</span>
        <span class="tzr-cell-actions" />
      </div>
      <div class="tzr-list-body">
        <div
          v-for="(row, index) in visibleRows"
          :key="row.entry.key"
          class="tzr-row"
          :class="[`is-${row.status}`, { 'is-selected': isSelected(row.entry) }]"
          @click="setAnchor(index)"
        >
          <label class="tzr-cell-check" @click.stop>
            <input type="checkbox" :checked="isSelected(row.entry)" @change="emit('toggle', row.entry)">
          </label>
          <div class="tzr-cell-origin" :title="row.entry.path || row.entry.name">
            <span class="tzr-name">{{ row.entry.name }}</span>
            <span v-if="row.entry.path" class="tzr-dir">{{ row.entry.directory }}</span>
          </div>
          <span class="tzr-cell-arrow"><UiIcon name="arrowRight" :size="16" /></span>
          <div class="tzr-cell-target">
            <input
              v-if="mode === 'manual'"
              class="tzr-manual-input"
              :value="row.target"
              spellcheck="false"
              @click.stop
              @focus="setAnchor(index)"
              @input="onManualInput(row, $event)"
              @paste="onManualPaste(row, index, $event)"
            >
            <span v-else class="tzr-target-text">
              <span
                v-for="(segment, segmentIndex) in segments(row)"
                :key="segmentIndex"
                :class="{ 'is-changed': segment.changed }"
              >{{ segment.text }}</span>
            </span>
          </div>
          <span class="tzr-cell-size">{{ row.entry.isDirectory ? '—' : formatSize(row.entry.size) }}</span>
          <span class="tzr-cell-time">{{ formatDate(row.entry.modifiedAt, 'YYYY-MM-DD HH:mm') || '—' }}</span>
          <span class="tzr-cell-status">
            <span class="tzr-status" :class="`is-${row.status}`" :title="statusText(row)">{{ statusText(row) }}</span>
          </span>
          <span class="tzr-cell-actions">
            <button
              v-if="canReveal && row.entry.path"
              class="tzr-icon-btn"
              type="button"
              title="在文件夹中显示"
              @click.stop="emit('reveal', row.entry)"
            >
              <UiIcon name="reveal" :size="16" />
            </button>
            <button class="tzr-icon-btn" type="button" title="从列表移除" @click.stop="emit('remove', row.entry)">
              <UiIcon name="close" :size="16" />
            </button>
          </span>
        </div>
        <div v-if="rows.length > visibleRows.length" class="tzr-list-more">
          还有 {{ rows.length - visibleRows.length }} 项未显示，执行时会一并处理
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.tzr-list {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  outline: none;
}

.tzr-list-state {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--tzr-text-3);
}

.tzr-empty-icon {
  color: var(--tzr-line-strong);
}

.tzr-empty-text {
  margin: 0;
  color: var(--tzr-text-3);
  font-size: 17px;
}

.tzr-empty-hint {
  margin: 0;
  font-size: 13px;
  line-height: 1.8;
  text-align: center;
}

.tzr-empty-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.tzr-empty-actions:empty {
  display: none;
}

.tzr-list-head,
.tzr-row {
  display: grid;
  grid-template-columns: 38px minmax(0, 1.1fr) 30px minmax(0, 1.1fr) 84px 132px 108px 64px;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
}

/*
 * 真实客户端窗口只有 ~751px 宽（截图 2×）。此时 8 条轨道里固定的
 * 「大小 + 修改时间 + 状态 + 操作」会吃掉 456px，把两列文件名压到 ~100px。
 * 收起「修改时间」轨道（保留 0 宽轨道占位，网格不错位），文件名各翻一倍。
 */
@media (max-width: 980px) {
  .tzr-list-head,
  .tzr-row {
    grid-template-columns: 34px minmax(0, 1fr) 24px minmax(0, 1fr) 68px 0px 92px 56px;
    gap: 8px;
    padding: 0 12px;
  }

  .tzr-cell-time {
    overflow: hidden;
    visibility: hidden;
  }

  .tzr-cell-size {
    font-size: 11.5px;
  }
}

.tzr-list-head {
  height: 34px;
  border-bottom: 1px solid var(--tzr-line);
  color: var(--tzr-text-3);
  font-size: 12px;
}

.tzr-list-body {
  flex: 1 1 auto;
  overflow: auto;
}

.tzr-row {
  height: 44px;
  border-bottom: 1px solid var(--tzr-line-soft);
  color: var(--tzr-text);
  font-size: 14px;
}

.tzr-row:hover {
  background: var(--tzr-fill-row);
}

.tzr-row.is-selected {
  background: var(--tzr-row-selected);
}

.tzr-cell-check {
  display: flex;
  align-items: center;
}

.tzr-cell-check input {
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: var(--tzr-accent);
  cursor: pointer;
}

.tzr-cell-origin {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.tzr-name,
.tzr-target-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tzr-dir {
  overflow: hidden;
  color: var(--tzr-text-3);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tzr-cell-arrow {
  display: flex;
  justify-content: center;
  color: var(--tzr-text-3);
}

.tzr-cell-target {
  min-width: 0;
}

.tzr-target-text .is-changed {
  border-radius: 3px;
  background: var(--tzr-diff-bg);
  color: var(--tzr-diff-text);
  font-weight: 600;
}

.tzr-manual-input {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-bottom-color: var(--tzr-line-strong);
  border-radius: 4px 4px 0 0;
  outline: none;
  background: var(--tzr-fill);
  color: var(--tzr-text);
  font-family: inherit;
  font-size: 14px;
}

.tzr-manual-input:focus {
  border-bottom-color: var(--tzr-accent);
  background: var(--tzr-fill-focus);
}

.tzr-cell-size,
.tzr-cell-time {
  color: var(--tzr-text-2);
  font-size: 12px;
  white-space: nowrap;
}

.tzr-status {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--tzr-fill);
  color: var(--tzr-text-3);
  font-size: 11px;
}

.tzr-status.is-ready {
  background: var(--tzr-ok-soft);
  color: var(--tzr-ok);
}

.tzr-status.is-invalid {
  background: var(--tzr-danger-soft);
  color: var(--tzr-danger);
}

.tzr-status.is-dup,
.tzr-status.is-exists {
  background: var(--tzr-warn-soft);
  color: var(--tzr-warn);
}

.tzr-cell-actions {
  display: flex;
  gap: 2px;
  justify-content: flex-end;
}

.tzr-list-more {
  padding: 10px 18px;
  color: var(--tzr-text-3);
  font-size: 12px;
}
</style>
