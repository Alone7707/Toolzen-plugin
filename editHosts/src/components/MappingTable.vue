<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import UiIcon from './UiIcon.vue'
import { parseHosts } from '../lib/parse.js'

defineOptions({ name: 'HostsMappingTable' })

const props = defineProps({
  /** hosts 原文。 */
  text: { type: String, default: '' },
  /** 只读时不可编辑。 */
  readonly: { type: Boolean, default: false }
})

const emit = defineEmits(['edit', 'update', 'remove', 'add'])

const query = ref('')
/** 右键菜单：{ x, y, row } 或 null。 */
const menu = ref(null)
/** 右键选中的行。 */
const menuRow = ref(null)

/** 解析后的全部条目。 */
const parsed = computed(() => parseHosts(props.text))

/** 按 IP 或主机名过滤；空格分隔多个词时按「全部命中」处理。 */
const rows = computed(() => {
  const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return parsed.value.mappings
  return parsed.value.mappings.filter((row) => {
    const haystack = `${row.address} ${row.hosts.join(' ')} ${row.comment}`.toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
})

/** 按 IP 分组，让一台机器绑定的多个域名聚合显示；lines 记录该组覆盖的原始行号。 */
const groupedRows = computed(() => {
  const map = new Map()
  for (const row of rows.value) {
    const key = `${row.address}\u0000${row.comment}`
    const hit = map.get(key)
    if (hit) {
      hit.hosts.push(...row.hosts)
      hit.lines.push(row.line)
    } else {
      map.set(key, {
        address: row.address,
        kind: row.kind,
        comment: row.comment,
        hosts: row.hosts.slice(),
        lines: [row.line]
      })
    }
  }
  return [...map.values()]
})

/** 搜索是否命中为空。 */
const noResults = computed(() => Boolean(query.value.trim()) && groupedRows.value.length === 0)

/** 右键菜单是否打开。 */
const menuOpen = computed(() => Boolean(menu.value))

/** 在行上打开右键菜单，限制在窗口内。 */
function openMenu(event, row) {
  if (props.readonly) return
  event.preventDefault()
  menuRow.value = row
  const width = 150
  const height = 78
  menu.value = {
    x: Math.min(event.clientX, window.innerWidth - width - 8),
    y: Math.min(event.clientY, window.innerHeight - height - 8)
  }
}

/** 关闭菜单。 */
function closeMenu() {
  menu.value = null
  menuRow.value = null
}

/** 菜单里的编辑。 */
function editRow() {
  const row = menuRow.value
  closeMenu()
  if (row) emit('update', row)
}

/** 菜单里的删除。 */
function removeRow() {
  const row = menuRow.value
  closeMenu()
  if (row) emit('remove', row)
}

/** 键盘操作：聚焦行后按 Enter 编辑、Delete 删除。 */
function handleRowKey(event, row) {
  if (props.readonly) return
  if (event.key === 'Enter') emit('update', row)
  if (event.key === 'Delete' || event.key === 'Backspace') emit('remove', row)
}

onMounted(() => {
  window.addEventListener('click', closeMenu)
  window.addEventListener('scroll', closeMenu, true)
  window.addEventListener('resize', closeMenu)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', closeMenu)
  window.removeEventListener('scroll', closeMenu, true)
  window.removeEventListener('resize', closeMenu)
})
</script>

<template>
  <div class="mapping">
    <div class="mapping__toolbar">
      <label class="mapping__search">
        <UiIcon name="search" :size="14" />
        <input
          v-model="query"
          type="search"
          placeholder="筛选 IP 或主机名"
          spellcheck="false"
          aria-label="筛选 IP 或主机名"
        />
        <button
          v-if="query"
          type="button"
          class="mapping__clear"
          aria-label="清除筛选"
          @click="query = ''"
        >
          <UiIcon name="close" :size="12" />
        </button>
      </label>
      <span class="mapping__count">
        {{ query ? `${groupedRows.length} / ${parsed.mappings.length}` : parsed.mappings.length }} 条映射
      </span>
      <button v-if="!readonly" type="button" class="mapping__add" @click="emit('add')">
        <UiIcon name="plus" :size="13" />
        新增映射
      </button>
    </div>

    <div class="mapping__scroll">
      <table v-if="groupedRows.length" class="mapping__table">
        <thead>
          <tr>
            <th scope="col" class="mapping__th mapping__th--ip">IP 地址</th>
            <th scope="col" class="mapping__th">主机名</th>
            <th scope="col" class="mapping__th mapping__th--note">备注</th>
            <th v-if="!readonly" scope="col" class="mapping__th mapping__th--ops" aria-label="操作" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in groupedRows"
            :key="`${row.address}-${row.comment}`"
            class="mapping__row"
            :class="{ 'is-editable': !readonly }"
            :tabindex="readonly ? undefined : 0"
            @contextmenu="openMenu($event, row)"
            @keydown="handleRowKey($event, row)"
          >
            <td class="mapping__td mapping__td--ip">
              <span class="mapping__ipwrap">
                <span class="mapping__ip">{{ row.address }}</span>
                <span class="mapping__kind">{{ row.kind }}</span>
              </span>
            </td>
            <td class="mapping__td">
              <span v-for="host in row.hosts" :key="host" class="mapping__host">{{ host }}</span>
            </td>
            <td class="mapping__td mapping__td--note">
              <span v-if="row.comment" class="mapping__note">{{ row.comment }}</span>
              <span v-else class="mapping__dash">—</span>
            </td>
            <td v-if="!readonly" class="mapping__td mapping__td--ops">
              <button
                type="button"
                class="mapping__op"
                aria-label="编辑该映射"
                title="编辑"
                @click.stop="emit('update', row)"
              >
                <UiIcon name="edit" :size="13" />
              </button>
              <button
                type="button"
                class="mapping__op mapping__op--danger"
                aria-label="删除该映射"
                title="删除"
                @click.stop="emit('remove', row)"
              >
                <UiIcon name="trash" :size="13" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else-if="noResults" class="mapping__empty">
        <UiIcon name="search" :size="20" />
        <p class="mapping__empty-title">没有匹配「{{ query }}」的映射</p>
        <button type="button" class="mapping__empty-action" @click="query = ''">清除筛选</button>
      </div>

      <div v-else class="mapping__empty">
        <UiIcon name="table" :size="20" />
        <p class="mapping__empty-title">{{ readonly ? '系统 hosts 里还没有 IP 映射' : '还没有 IP 映射' }}</p>
        <p class="mapping__empty-body">
          {{
            readonly
              ? '这个文件目前只有注释。切换到分组后编辑，即可写入你自己的映射。'
              : '每行一条，格式为「IP 地址 主机名」，例如 127.0.0.1 dev.example.com'
          }}
        </p>
        <button v-if="!readonly" type="button" class="mapping__empty-action" @click="emit('add')">开始添加</button>
      </div>

      <div
        v-if="menuOpen"
        class="mapping__menu"
        role="menu"
        :style="{ left: `${menu.x}px`, top: `${menu.y}px` }"
        @click.stop
      >
        <button type="button" class="mapping__menu-item" role="menuitem" @click="editRow">
          <UiIcon name="edit" :size="13" />
          编辑
        </button>
        <button type="button" class="mapping__menu-item mapping__menu-item--danger" role="menuitem" @click="removeRow">
          <UiIcon name="trash" :size="13" />
          删除
        </button>
      </div>

      <div v-if="parsed.invalid.length" class="mapping__invalid">
        <div class="mapping__invalid-head">
          <UiIcon name="warning" :size="14" />
          <span>{{ parsed.invalid.length }} 行无法识别，写入系统后不会生效</span>
        </div>
        <ul class="mapping__invalid-list">
          <li v-for="row in parsed.invalid" :key="row.line">
            <span class="mapping__invalid-line">第 {{ row.line }} 行</span>
            <span class="mapping__invalid-reason">{{ row.reason }}</span>
            <code>{{ row.raw.trim() }}</code>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mapping {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  height: 100%;
}

.mapping__toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-bottom: 1px solid var(--sep-soft);
}

.mapping__search {
  display: flex;
  align-items: center;
  gap: 6px;
  width: min(280px, 55%);
  min-height: 28px;
  padding: 0 8px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--field);
  color: var(--text-3);
}

.mapping__search:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.mapping__search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 12px;
}

.mapping__search input::placeholder {
  color: var(--text-3);
}

.mapping__search input::-webkit-search-cancel-button {
  display: none;
}

.mapping__clear {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--pressed);
  color: var(--text-2);
  cursor: pointer;
}

.mapping__count {
  margin-left: auto;
  color: var(--text-2);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.mapping__add {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  min-height: 26px;
  padding: 3px 10px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}

.mapping__add:hover {
  background: var(--surface-2);
}

/* 行操作：默认低调，悬停或聚焦时显现。 */
.mapping__th--ops {
  width: 64px;
}

/* 去掉纵向内边距，让 24px 的操作按钮不把行高撑得比只读视图更高。 */
.mapping__td.mapping__td--ops {
  padding-top: 0;
  padding-bottom: 0;
  text-align: right;
  white-space: nowrap;
}

.mapping__op {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.12s ease;
}

.mapping__row:hover .mapping__op,
.mapping__op:focus-visible {
  opacity: 1;
}

.mapping__op:hover {
  background: var(--pressed);
  color: var(--text);
}

.mapping__op--danger:hover {
  color: var(--danger);
}

.mapping__row.is-editable {
  cursor: default;
}

.mapping__row:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

/* 右键菜单固定在窗口坐标上。 */
.mapping__menu {
  position: fixed;
  z-index: 60;
  display: grid;
  min-width: 132px;
  padding: 4px;
  border: 1px solid var(--sep-soft);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
}

.mapping__menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 28px;
  padding: 4px 9px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}

.mapping__menu-item:hover {
  background: var(--hover);
}

.mapping__menu-item--danger {
  color: var(--danger);
}

.mapping__menu-item--danger:hover {
  background: var(--danger-soft);
}

.mapping__scroll {
  min-height: 0;
  padding: 4px 16px 24px;
  overflow-y: auto;
}

.mapping__table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.mapping__th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 9px 10px;
  border-bottom: 1px solid var(--sep);
  background: var(--surface);
  color: var(--text-2);
  font-size: 11px;
  font-weight: 600;
  text-align: left;
}

.mapping__th--ip {
  width: 34%;
}

.mapping__th--note {
  width: 26%;
}

.mapping__row:hover {
  background: var(--hover);
}

.mapping__td {
  padding: 9px 10px;
  border-bottom: 1px solid var(--sep-soft);
  vertical-align: middle;
  word-break: break-word;
}

/* 必须是 table-cell，改成 flex 会让这一格脱离行高，导致底边错位。 */
.mapping__td--ip {
  display: table-cell;
  white-space: nowrap;
}

.mapping__ipwrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  vertical-align: middle;
}

.mapping__ip {
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}

.mapping__kind {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-sunken);
  color: var(--text-3);
  font-size: 10px;
  font-weight: 600;
}

.mapping__host {
  display: inline-block;
  margin: 0 10px 0 0;
  color: var(--code-host);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 12.5px;
}

.mapping__note {
  display: block;
  color: var(--text-2);
  font-size: 12px;
}

.mapping__dash {
  color: var(--text-3);
  font-size: 12px;
}

.mapping__empty {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 64px 24px;
  color: var(--text-3);
  text-align: center;
}

.mapping__empty-title {
  margin: 4px 0 0;
  color: var(--text-2);
  font-size: 13px;
  font-weight: 600;
}

.mapping__empty-body {
  max-width: 360px;
  margin: 0;
  color: var(--text-3);
  font-size: 12px;
  line-height: 1.6;
}

.mapping__empty-action {
  margin-top: 8px;
  padding: 5px 12px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--accent);
  font-size: 12px;
  cursor: pointer;
}

.mapping__empty-action:hover {
  background: var(--surface-2);
}

.mapping__invalid {
  margin-top: 20px;
  padding: 10px 12px;
  border: 1px solid var(--sep-soft);
  border-radius: var(--radius);
  background: var(--orange-soft);
}

.mapping__invalid-head {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--orange);
  font-size: 12px;
  font-weight: 600;
}

.mapping__invalid-list {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.mapping__invalid-list li {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 3px 0;
  font-size: 11px;
}

.mapping__invalid-line {
  flex: none;
  color: var(--text-2);
  font-variant-numeric: tabular-nums;
}

.mapping__invalid-reason {
  flex: none;
  color: var(--orange);
}

.mapping__invalid-list code {
  overflow: hidden;
  color: var(--text-2);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .mapping__toolbar {
    padding: 6px 10px;
  }

  .mapping__search {
    width: 100%;
  }

  .mapping__count {
    display: none;
  }

  .mapping__scroll {
    padding: 4px 10px 20px;
  }

  .mapping__th--note,
  .mapping__td--note {
    display: none;
  }

  .mapping__th--ip {
    width: 42%;
  }
}
</style>
