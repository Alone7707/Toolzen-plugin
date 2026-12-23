<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { describeHost, isDevPort } from '../lib/ports.js'
import { formatBytes, formatPercent, formatRelative, hueFromText } from '../lib/format.js'

const props = defineProps({
  /** 当前已加载的记录。 */
  entries: { type: Array, default: () => [] },
  /** 筛选后的总条数。 */
  total: { type: Number, default: 0 },
  /** 是否还有更多记录可加载。 */
  hasMore: { type: Boolean, default: false },
  /** 排序字段。 */
  sortKey: { type: String, default: 'port' },
  /** 排序方向。 */
  sortDirection: { type: String, default: 'asc' },
  /** 正在释放的进程号。 */
  killingPid: { type: Number, default: null },
  /** 是否支持结束进程。 */
  canKill: { type: Boolean, default: true },
  /** 空状态类型：empty | no-result | unsupported。 */
  emptyKind: { type: String, default: 'empty' },
  /** 空状态提示。 */
  emptyText: { type: String, default: '' }
})

const emit = defineEmits(['sort', 'release', 'inspect', 'load-more'])

/** 表头列。 */
const columns = [
  { key: 'process', label: '进程名', sortable: true, width: '24%' },
  { key: 'port', label: '端口', sortable: true, width: '8%' },
  { key: 'protocol', label: '协议', sortable: true, width: '7%' },
  { key: 'address', label: '地址', sortable: false, width: '20%' },
  { key: 'pid', label: 'PID', sortable: true, width: '8%' },
  { key: 'cpu', label: 'CPU', sortable: true, width: '7%' },
  { key: 'memory', label: '内存', sortable: true, width: '9%' },
  { key: 'started', label: '启动时间', sortable: false, width: '9%' },
  { key: 'actions', label: '操作', sortable: false, width: '8%' }
]

const wrapRef = ref(null)
// 滚动容器，用于判断是否接近底部。
let nearBottomBusy = false
// 一次触底只请求一批，等 DOM 更新后再放开。

/** 滚到接近底部时请求加载下一批；窗口很高、列表还没撑出滚动条时也会自动补。 */
function checkNearBottom() {
  if (!props.hasMore || nearBottomBusy) return
  const wrap = wrapRef.value
  if (!wrap) return
  const remaining = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight
  if (remaining > 120) return
  nearBottomBusy = true
  emit('load-more')
  nextTick(() => {
    nearBottomBusy = false
    if (props.hasMore) checkNearBottom()
  })
}

watch(() => props.entries.length, () => {
  nextTick(() => {
    nearBottomBusy = false
    checkNearBottom()
  })
})

onMounted(() => {
  nextTick(() => checkNearBottom())
})

onBeforeUnmount(() => {
  nearBottomBusy = false
})

/** 判断某列是否处于排序状态。 */
function sortState(key) {
  return props.sortKey === key ? props.sortDirection : ''
}

/** 点击表头切换排序。 */
function onSort(column) {
  if (!column.sortable) return
  const next = props.sortKey === column.key && props.sortDirection === 'asc' ? 'desc' : 'asc'
  emit('sort', { key: column.key, direction: next })
}

/** 记录是否可以被释放。 */
function canRelease(entry) {
  return props.canKill && !entry.protected && Number.isInteger(entry.pid) && entry.pid > 0
}

/** 记录是否正在释放。 */
function isKilling(entry) {
  return props.killingPid !== null && entry.pid === props.killingPid
}

/** 生成头像样式。 */
function avatarStyle(entry) {
  return { '--hue': hueFromText(entry.processName) }
}

/** 地址展示文本。 */
function addressLabel(entry) {
  return entry.wildcard ? describeHost(entry.host) : entry.host
}

/** 空状态标题。 */
const emptyTitle = computed(() => {
  if (props.emptyKind === 'unsupported') return '宿主缺少端口能力'
  if (props.emptyKind === 'no-result') return '没有匹配的端口'
  return '暂时没有监听记录'
})
</script>

<template>
  <div ref="wrapRef" class="table-wrap" @scroll.passive="checkNearBottom">
    <table class="port-table" role="grid">
      <colgroup>
        <col v-for="column in columns" :key="column.key" :style="{ width: column.width }" />
      </colgroup>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :class="[`col-${column.key}`, { sortable: column.sortable, active: sortState(column.key) }]"
            :aria-sort="sortState(column.key) === 'asc' ? 'ascending' : sortState(column.key) === 'desc' ? 'descending' : undefined"
            @click="onSort(column)"
          >
            <span class="th-inner">
              {{ column.label }}
              <span v-if="column.sortable" class="sort-mark" aria-hidden="true">
                {{ sortState(column.key) === 'asc' ? '↑' : sortState(column.key) === 'desc' ? '↓' : '↕' }}
              </span>
            </span>
          </th>
        </tr>
      </thead>
      <tbody v-if="entries.length">
        <tr
          v-for="entry in entries"
          :key="entry.key"
          :class="{ killing: isKilling(entry) }"
          @dblclick="emit('inspect', entry)"
        >
          <td class="col-process">
            <div class="process-cell">
              <span class="process-avatar" :style="avatarStyle(entry)" aria-hidden="true">
                {{ (entry.processName || '?').slice(0, 1).toUpperCase() }}
              </span>
              <span class="process-name" :title="entry.command || entry.processName">{{ entry.processName }}</span>
              <span v-if="entry.protected" class="tag tag-system">系统</span>
              <span v-else-if="isDevPort(entry.port)" class="tag tag-dev">开发</span>
            </div>
          </td>
          <td class="col-port">
            <span class="port-number">{{ entry.port }}</span>
          </td>
          <td class="col-protocol">
            <span class="protocol" :class="`protocol-${entry.protocol.toLowerCase()}`">{{ entry.protocol }}</span>
          </td>
          <td class="col-address">
            <span class="address" :class="{ exposed: entry.wildcard }" :title="entry.host">
              <i v-if="entry.wildcard" class="exposed-dot" aria-hidden="true" />
              {{ addressLabel(entry) }}
            </span>
          </td>
          <td class="col-pid">{{ entry.pid ?? '—' }}</td>
          <td class="col-cpu">{{ formatPercent(entry.cpu) }}</td>
          <td class="col-memory">{{ formatBytes(entry.memory) }}</td>
          <td class="col-started">{{ entry.startedAt ? formatRelative(entry.startedAt) : '—' }}</td>
          <td class="col-actions">
            <button
              type="button"
              class="release-btn"
              :disabled="!canRelease(entry) || isKilling(entry)"
              :title="entry.protected ? '受保护的系统进程，不能从插件释放' : canRelease(entry) ? '结束该进程并释放端口' : '当前宿主不支持结束进程'"
              @click.stop="emit('release', entry)"
            >
              <span v-if="isKilling(entry)" class="mini-spinner" aria-hidden="true" />
              {{ isKilling(entry) ? '释放中' : '释放' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="entries.length" class="load-status" :class="{ more: hasMore }" role="status">
      <span v-if="hasMore">继续向下滚动加载更多…</span>
      <span v-else>已显示全部 {{ total || entries.length }} 条</span>
    </div>

    <div v-if="!entries.length" class="empty-state">
      <div class="empty-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M4 8h16M4 16h16M8 4v16M16 4v16" stroke-linecap="round" />
        </svg>
      </div>
      <strong>{{ emptyTitle }}</strong>
      <p>{{ emptyText || (emptyKind === 'unsupported' ? '当前宿主未提供端口枚举接口，界面使用演示数据展示。' : '换个关键词，或刷新后再试一次。') }}</p>
    </div>
  </div>
</template>

<style scoped>
.table-wrap {
  position: relative;
  align-self: stretch;
  min-height: 0;
  overflow: auto;
  border-top: 1px solid #eef0f2;
}

.port-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 12.5px;
}

.port-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 8px 8px;
  color: #667085;
  background: #fbfbfc;
  font-size: 11.5px;
  font-weight: 550;
  text-align: left;
  white-space: nowrap;
  user-select: none;
}

.port-table thead th.sortable {
  cursor: pointer;
}

.port-table thead th.sortable:hover {
  color: #1d2939;
  background: #f4f5f7;
}

.port-table thead th.active {
  color: #1d4ed8;
}

.th-inner {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.sort-mark {
  color: #b6bcc5;
  font-size: 10px;
}

.port-table thead th.active .sort-mark {
  color: #1d4ed8;
}

.port-table tbody td {
  height: 40px;
  padding: 0 8px;
  border-top: 1px solid #f4f5f7;
  color: #344054;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.port-table tbody tr {
  transition: background-color 0.12s ease;
}

.port-table tbody tr:hover {
  background: #fafbfc;
}

.port-table tbody tr.killing {
  background: #fff8f7;
  opacity: 0.72;
}

.col-process {
  padding-left: 12px !important;
}

.col-port {
  font-variant-numeric: tabular-nums;
}

.col-pid,
.col-cpu,
.col-memory,
.col-started {
  color: #667085 !important;
  font-variant-numeric: tabular-nums;
}

.port-number {
  color: #1d2939;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.process-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.process-avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  color: hsl(var(--hue) 52% 32%);
  background: hsl(var(--hue) 76% 93%);
  font-size: 11px;
  font-weight: 650;
}

.process-name {
  overflow: hidden;
  color: #1d2939;
  font-weight: 550;
  text-overflow: ellipsis;
}

.tag {
  flex: none;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
}

.tag-system {
  color: #475467;
  background: #f2f4f7;
}

.tag-dev {
  color: #175cd3;
  background: #eff8ff;
}

.protocol {
  display: inline-block;
  min-width: 34px;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 10.5px;
  font-weight: 550;
  text-align: center;
}

.protocol-tcp {
  color: #175cd3;
  background: #eff8ff;
}

.protocol-udp {
  color: #7a5af8;
  background: #f4f3ff;
}

.address {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  overflow: hidden;
  color: #475467;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11.5px;
  text-overflow: ellipsis;
}

.address.exposed {
  color: #b54708;
}

.exposed-dot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #f79009;
}

.release-btn {
  min-width: 56px;
  height: 26px;
  padding: 0 9px;
  border: 1px solid #e4e7ec;
  border-radius: 6px;
  color: #475467;
  background: #ffffff;
  font-size: 11.5px;
  cursor: pointer;
}

.release-btn:not(:disabled):hover {
  color: #b42318;
  border-color: #fda29b;
  background: #fffbfa;
}

.release-btn:disabled {
  color: #b6bcc5;
  border-color: #f0f1f3;
  background: #fafbfc;
  cursor: not-allowed;
}

.mini-spinner {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 3px;
  border: 1.5px solid #e4e7ec;
  border-top-color: #d92d20;
  border-radius: 50%;
  vertical-align: -1px;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.load-status {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 8px 12px;
  border-top: 1px solid #f4f5f7;
  color: #98a2b3;
  background: #fbfbfc;
  font-size: 11.5px;
  line-height: 1.5;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 54px 24px;
  text-align: center;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin-bottom: 12px;
  border-radius: 13px;
  color: #98a2b3;
  background: #f4f5f7;
}

.empty-state strong {
  color: #344054;
  font-size: 13px;
  font-weight: 600;
}

.empty-state p {
  max-width: 360px;
  margin: 5px 0 0;
  color: #98a2b3;
  font-size: 12px;
  line-height: 1.65;
}
</style>
