<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import UiField from './UiField.vue'
import UiIcon from './UiIcon.vue'
import { SORT_OPTIONS } from '../lib/files.js'

// 底部工具条：导入、过滤、排序、选择状态与执行入口。
const props = defineProps({
  /** 过滤条件对象（直接改属性）。 */
  filter: { type: Object, required: true },
  /** 是否展开过滤栏。 */
  filterOpen: { type: Boolean, default: false },
  /** 排序字段。 */
  sortKey: { type: String, default: 'name' },
  /** 排序方向。 */
  sortDir: { type: String, default: 'asc' },
  /** 已选条目数。 */
  selectedCount: { type: Number, default: 0 },
  /** 列表条目总数。 */
  totalCount: { type: Number, default: 0 },
  /** 会被改名的条目数。 */
  changedCount: { type: Number, default: 0 },
  /** 存在问题的条目数。 */
  problemCount: { type: Number, default: 0 },
  /** 是否存在可撤销的批次。 */
  hasUndo: { type: Boolean, default: false },
  /** 宿主是否提供文件写入能力。 */
  hasFileApi: { type: Boolean, default: false },
  /** 是否正在执行。 */
  executing: { type: Boolean, default: false },
  /** 是否全部勾选。 */
  allSelected: { type: Boolean, default: false }
})

const emit = defineEmits(['add-files', 'add-folder', 'toggle-filter', 'set-sort', 'execute', 'undo', 'toggle-all'])

/** 排序菜单是否展开。 */
const menuOpen = ref(false)

/** 当前排序文案。 */
const sortLabel = computed(() => {
  const option = SORT_OPTIONS.find((item) => item.value === props.sortKey)
  const name = option ? option.label : '按名称'
  return `${name}${props.sortDir === 'desc' ? '降序' : '升序'}`
})

/** 主按钮文案。 */
const primaryLabel = computed(() => {
  if (!props.hasFileApi) return '复制重命名脚本'
  return props.changedCount > 0 ? `执行重命名（${props.changedCount}）` : '执行重命名'
})

/** 主按钮是否可用：有可执行项，或有问题项可以走「自动去重」。 */
const canExecute = computed(() => props.totalCount > 0 && (props.changedCount > 0 || props.problemCount > 0) && !props.executing)

/** 选择排序方式：点同一项切换方向。 */
function chooseSort(key) {
  if (key === props.sortKey) emit('set-sort', { key, dir: props.sortDir === 'asc' ? 'desc' : 'asc' })
  else emit('set-sort', { key, dir: 'asc' })
  menuOpen.value = false
}

/** 点击菜单外面收起排序菜单。 */
function onDocumentPointerDown(event) {
  if (!menuOpen.value) return
  if (event.target?.closest?.('.tzr-sort')) return
  menuOpen.value = false
}

/** Esc 收起排序菜单。 */
function onKeydown(event) {
  if (event.key === 'Escape') menuOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="tzr-bar-wrap">
    <div v-if="filterOpen" class="tzr-filter-bar">
      <span class="tzr-inline-label">名称包含</span>
      <UiField v-model="filter.keyword" :block="false" placeholder="关键字" clearable />
      <span class="tzr-inline-label">扩展名</span>
      <UiField v-model="filter.extension" :block="false" placeholder="如 jpg" clearable />
      <label class="tzr-check"><input v-model="filter.onlySelected" type="checkbox"> 只看勾选项</label>
      <span class="tzr-spacer" />
      <span class="tzr-hint">过滤只影响显示与编号顺序，执行时按显示顺序处理勾选项</span>
    </div>

    <footer class="tzr-bar">
      <button class="tzr-bar-btn" type="button" title="导入文件夹" @click="emit('add-folder')">
        <UiIcon name="folderIn" :size="21" />
      </button>
      <span class="tzr-bar-divider" />
      <button class="tzr-bar-btn" type="button" title="添加文件" @click="emit('add-files')">
        <UiIcon name="fileAdd" :size="21" />
      </button>
      <span class="tzr-bar-divider" />
      <button
        class="tzr-bar-btn"
        type="button"
        title="过滤与筛选"
        :class="{ 'is-active': filterOpen }"
        @click="emit('toggle-filter')"
      >
        <UiIcon name="filter" :size="21" />
      </button>
      <span class="tzr-bar-divider" />

      <div class="tzr-sort">
        <button class="tzr-sort-chip" type="button" @click="menuOpen = !menuOpen">
          <UiIcon name="sort" :size="18" />
          <span>排序 · {{ sortLabel }}</span>
        </button>
        <div v-if="menuOpen" class="tzr-sort-menu">
          <button
            v-for="option in SORT_OPTIONS"
            :key="option.value"
            type="button"
            class="tzr-sort-item"
            :class="{ 'is-active': option.value === sortKey }"
            @click="chooseSort(option.value)"
          >
            <span>{{ option.label }}</span>
            <UiIcon v-if="option.value === sortKey" :name="sortDir === 'asc' ? 'arrowUp' : 'arrowDown'" :size="14" />
          </button>
          <div class="tzr-sort-sep" />
          <button type="button" class="tzr-sort-item" @click="emit('set-sort', { key: sortKey, dir: sortDir === 'asc' ? 'desc' : 'asc' }); menuOpen = false">
            <span>切换为{{ sortDir === 'asc' ? '降序' : '升序' }}</span>
          </button>
        </div>
      </div>

      <button class="tzr-text-btn" type="button" @click="emit('toggle-all')">
        {{ allSelected ? '取消全选' : '全选' }}
      </button>
      <span class="tzr-bar-count">已选 {{ selectedCount }} 个文件</span>
      <span v-if="problemCount" class="tzr-bar-problem">其中 {{ problemCount }} 项有问题</span>
      <span class="tzr-spacer" />
      <button v-if="hasUndo" class="tzr-outline-btn" type="button" @click="emit('undo')">
        <UiIcon name="undo" :size="16" />
        <span>撤销上次重命名</span>
      </button>
      <button
        class="tzr-primary-btn"
        type="button"
        :disabled="!canExecute"
        @click="emit('execute')"
      >
        <UiIcon :name="hasFileApi ? 'play' : 'clipboard'" :size="17" />
        <span>{{ executing ? '执行中…' : primaryLabel }}</span>
      </button>
    </footer>
  </div>
</template>

<style scoped>
.tzr-bar-wrap {
  flex: none;
  border-top: 1px solid var(--tzr-line);
  background: var(--tzr-panel);
}

.tzr-filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px;
  border-bottom: 1px solid var(--tzr-line-soft);
  background: var(--tzr-fill-soft);
}

.tzr-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 62px;
  padding: 0 18px;
}

.tzr-bar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--tzr-text-2);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.tzr-bar-btn:hover,
.tzr-bar-btn.is-active {
  background: var(--tzr-fill);
  color: var(--tzr-text);
}

.tzr-bar-divider {
  width: 1px;
  height: 22px;
  background: var(--tzr-line);
}

.tzr-sort {
  position: relative;
}

.tzr-sort-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  border: 1px dashed var(--tzr-line-strong);
  border-radius: 8px;
  background: transparent;
  color: var(--tzr-text);
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
}

.tzr-sort-chip:hover {
  background: var(--tzr-fill);
}

.tzr-sort-menu {
  position: absolute;
  z-index: 8;
  bottom: calc(100% + 8px);
  left: 0;
  min-width: 190px;
  padding: 6px;
  border: 1px solid var(--tzr-line);
  border-radius: 10px;
  background: var(--tzr-panel);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);
}

.tzr-sort-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--tzr-text);
  font-family: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.tzr-sort-item:hover {
  background: var(--tzr-fill);
}

.tzr-sort-item.is-active {
  color: var(--tzr-accent);
  font-weight: 600;
}

.tzr-sort-sep {
  height: 1px;
  margin: 4px 6px;
  background: var(--tzr-line-soft);
}

.tzr-bar-count {
  color: var(--tzr-text-2);
  font-size: 14px;
}

.tzr-bar-problem {
  color: var(--tzr-warn);
  font-size: 12px;
}

.tzr-spacer {
  flex: 1 1 auto;
}

.tzr-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--tzr-text-2);
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}

.tzr-check input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--tzr-accent);
  cursor: pointer;
}
</style>
