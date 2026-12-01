<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import PortTable from './components/PortTable.vue'
import ReleaseDialog from './components/ReleaseDialog.vue'
import AiDialog from './components/AiDialog.vue'
import DetailDrawer from './components/DetailDrawer.vue'
import {
  createDemoEntries,
  describeError,
  getPlatform,
  getPortSupport,
  isAiAvailable,
  isDark,
  killPortProcess,
  listPorts,
  readPreferences,
  setSubtitle,
  setWindowHeight,
  watchTheme,
  writePreferences
} from './lib/bridge.js'
import {
  filterEntries,
  localFindings,
  pageNumbers,
  paginate,
  sortEntries,
  summarize
} from './lib/ports.js'
import { formatClock } from './lib/format.js'

defineOptions({ name: 'PortLiberation' })

const props = defineProps({
  /** Manifest 配置副本。 */
  config: { type: Object, default: () => ({}) },
  /** 打开插件时由宿主传入的文本。 */
  initialText: { type: String, default: '' },
  /** 当前进入动作。 */
  enterAction: { type: Object, default: null },
  /** 宿主公开插件 API。 */
  api: { type: Object, default: null }
})

const searchInput = ref(null)
const theme = ref('light')
const support = ref({ list: false, kill: false })
const aiAvailable = ref(false)
const platform = ref('')

const state = reactive({
  entries: [],
  loading: false,
  refreshing: false,
  error: '',
  keyword: '',
  protocol: 'all',
  exposure: 'all',
  sortKey: 'port',
  sortDirection: 'asc',
  page: 1,
  pageSize: 10,
  lastUpdated: 0,
  autoRefresh: true,
  demo: false,
  toast: '',
  releaseTarget: null,
  releaseBusy: false,
  releaseError: '',
  killingPid: null,
  detailKey: '',
  aiOpen: false
})

let removeTheme = () => {}
let refreshTimer = null
let toastTimer = null
let alive = true

/** 当前筛选后的记录。 */
const filteredEntries = computed(() => {
  let list = filterEntries(state.entries, state.keyword)
  if (state.protocol !== 'all') {
    list = list.filter((entry) => entry.protocol === state.protocol)
  }
  if (state.exposure === 'exposed') {
    list = list.filter((entry) => entry.wildcard)
  } else if (state.exposure === 'local') {
    list = list.filter((entry) => !entry.wildcard)
  } else if (state.exposure === 'dev') {
    list = list.filter((entry) => [3000, 3001, 4200, 5173, 5174, 5500, 7000, 8000, 8080, 8081, 8888, 9000, 9229].includes(entry.port))
  }
  return sortEntries(list, state.sortKey, state.sortDirection)
})

/** 当前页。 */
const view = computed(() => paginate(filteredEntries.value, state.page, state.pageSize))

/** 概览统计。 */
const stats = computed(() => summarize(state.entries))

/** 全部记录的本地规则问题，用于顶部提示。 */
const findings = computed(() => localFindings(state.entries))

/** 当前筛选结果的本地问题，用于 AI 分析。 */
const filteredFindings = computed(() => localFindings(filteredEntries.value))

/** 分页按钮。 */
const pagination = computed(() => pageNumbers(view.value.page, view.value.totalPages))

/** 正在释放的详情，供弹窗展示。 */
const releaseEntry = computed(() => state.releaseTarget)

/** 同进程的监听记录。 */
const releaseSiblings = computed(() => {
  const target = state.releaseTarget
  if (!target) return []
  return state.entries.filter((entry) => entry.pid === target.pid)
})

/** 当前详情记录。 */
const detailEntry = computed(() => {
  return state.entries.find((entry) => entry.key === state.detailKey) || null
})

/** 详情记录所在进程的全部监听。 */
const detailSiblings = computed(() => {
  if (!detailEntry.value) return []
  return state.entries.filter((entry) => entry.pid === detailEntry.value.pid && entry.key !== detailEntry.value.key)
})

/** 空状态类型。 */
const emptyKind = computed(() => {
  if (state.demo) return 'unsupported'
  if (state.keyword || state.protocol !== 'all' || state.exposure !== 'all') return 'no-result'
  return 'empty'
})

/** 空状态提示。 */
const emptyText = computed(() => {
  if (state.error) return state.error
  if (state.demo) return '宿主未提供 api.ports.list()，当前显示演示数据，功能与真实数据一致。'
  if (state.loading) return '正在读取系统监听端口…'
  if (emptyKind.value === 'no-result') return '调整关键词或筛选条件后重试。'
  return '点击右上角刷新重新扫描。'
})

/** 页脚摘要。 */
const footerSummary = computed(() => {
  if (!view.value.total) return '共 0 条'
  return `第 ${view.value.rangeStart}–${view.value.rangeEnd} 条，共 ${view.value.total} 条`
})

/** 上次刷新文案。 */
const updatedText = computed(() => {
  if (!state.lastUpdated) return '尚未刷新'
  return `更新于 ${formatClock(state.lastUpdated)}`
})

/** 当前排序下拉值。 */
const sortValue = computed({
  get: () => `${state.sortKey}-${state.sortDirection}`,
  set: (value) => {
    const [key, direction] = String(value).split('-')
    state.sortKey = key
    state.sortDirection = direction
  }
})

/** 展示一条提示。 */
function showToast(message) {
  state.toast = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    state.toast = ''
  }, 2600)
  if (props.api && typeof props.api.toast === 'function') {
    try {
      props.api.toast(message, 2400)
    } catch {
      // 忽略宿主提示失败。
    }
  }
}

/** 读取端口列表。 */
async function refresh(options = {}) {
  if (state.loading || state.refreshing) return
  const silent = Boolean(options.silent)
  if (silent) state.refreshing = true
  else state.loading = true
  state.error = ''

  support.value = getPortSupport(props.api)
  if (!support.value.list) {
    if (alive) {
      if (!state.entries.length) state.entries = createDemoEntries()
      state.demo = true
      state.lastUpdated = Date.now()
      state.loading = false
      state.refreshing = false
    }
    return
  }

  try {
    const entries = await listPorts(props.api)
    if (!alive) return
    state.entries = entries
    state.demo = false
    state.lastUpdated = Date.now()
    const totalPages = Math.max(1, Math.ceil(filterEntries(entries, state.keyword).length / state.pageSize))
    if (state.page > totalPages) state.page = totalPages
  } catch (error) {
    if (!alive) return
    state.error = describeError(error)
    if (!state.entries.length) state.entries = createDemoEntries()
    state.demo = true
    state.lastUpdated = Date.now()
    showToast(state.error)
  } finally {
    if (alive) {
      state.loading = false
      state.refreshing = false
    }
  }
}

/** 开始释放流程。 */
function requestRelease(entry) {
  state.releaseTarget = entry
  state.releaseError = ''
}

/** 关闭释放弹窗。 */
function cancelRelease() {
  if (state.releaseBusy) return
  state.releaseTarget = null
  state.releaseError = ''
}

/** 确认结束进程。 */
async function confirmRelease() {
  const target = state.releaseTarget
  if (!target || state.releaseBusy) return

  state.releaseBusy = true
  state.releaseError = ''
  state.killingPid = target.pid

  try {
    const result = await killPortProcess(props.api, target, { force: true })
    if (!alive) return
    state.releaseTarget = null
    state.detailKey = ''
    showToast(result.message || `已结束 ${target.processName}，端口 ${target.port} 已释放`)
    await refresh({ silent: true })
  } catch (error) {
    if (!alive) return
    state.releaseError = describeError(error)
  } finally {
    if (alive) {
      state.releaseBusy = false
      state.killingPid = null
    }
  }
}

/** 打开详情。 */
function openDetail(entry) {
  state.detailKey = entry.key
}

/** 关闭详情。 */
function closeDetail() {
  state.detailKey = ''
}

/** 切换排序。 */
function handleSort({ key, direction }) {
  state.sortKey = key
  state.sortDirection = direction
}

/** 跳到指定页。 */
function goPage(page) {
  const target = Math.min(Math.max(1, page), view.value.totalPages)
  if (target === state.page) return
  state.page = target
}

/** 切换自动刷新。 */
function toggleAutoRefresh() {
  state.autoRefresh = !state.autoRefresh
}

/** 清空搜索。 */
function clearSearch() {
  state.keyword = ''
  searchInput.value?.focus()
}

/** 键盘快捷键：/ 聚焦搜索，Esc 关闭详情。 */
function onKeydown(event) {
  const tag = event.target?.tagName
  const editing = tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable
  if (event.key === '/' && !editing) {
    event.preventDefault()
    searchInput.value?.focus()
    return
  }
  if (event.key === 'Escape' && state.detailKey) closeDetail()
}

/** 应用主题。 */
function applyTheme() {
  theme.value = isDark(props.api) ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme.value
}

/** 定时刷新。 */
function scheduleRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
  if (!state.autoRefresh || state.demo || !support.value.list) return
  const interval = Number(props.config?.refreshInterval) || 8000
  refreshTimer = setInterval(() => {
    if (document.visibilityState === 'hidden') return
    if (state.loading || state.refreshing || state.releaseBusy) return
    refresh({ silent: true })
  }, Math.max(3000, interval))
}

/** 允许持久化的排序字段。 */
const SORT_KEYS = new Set(['port', 'process', 'protocol', 'pid', 'cpu', 'memory'])

/** 读取持久化偏好。 */
function restorePreferences() {
  const saved = readPreferences(props.api)
  if (!saved) return
  if ([10, 20, 50].includes(saved.pageSize)) state.pageSize = saved.pageSize
  if (typeof saved.autoRefresh === 'boolean') state.autoRefresh = saved.autoRefresh
  if (SORT_KEYS.has(saved.sortKey)) state.sortKey = saved.sortKey
  if (saved.sortDirection === 'desc' || saved.sortDirection === 'asc') state.sortDirection = saved.sortDirection
}

/** 保存偏好。 */
function persistPreferences() {
  writePreferences(props.api, {
    pageSize: state.pageSize,
    autoRefresh: state.autoRefresh,
    sortKey: state.sortKey,
    sortDirection: state.sortDirection
  })
}

watch(() => [state.keyword, state.protocol, state.exposure, state.pageSize], () => {
  state.page = 1
})

watch(() => filteredEntries.value.length, (total, previous) => {
  if (previous !== undefined && total < previous && state.page > view.value.totalPages) {
    state.page = view.value.totalPages
  }
})

watch(() => state.releaseTarget, (value) => {
  if (!value) state.releaseError = ''
})

watch(() => [state.pageSize, state.autoRefresh, state.sortKey, state.sortDirection], persistPreferences)
watch(() => state.autoRefresh, scheduleRefresh)
watch(() => state.demo, scheduleRefresh)

onMounted(() => {
  platform.value = getPlatform(props.api)
  support.value = getPortSupport(props.api)
  aiAvailable.value = isAiAvailable(props.api)
  applyTheme()
  removeTheme = watchTheme(props.api, () => applyTheme())

  restorePreferences()
  setSubtitle(props.api, '查看并释放被占用的端口')
  setWindowHeight(props.api, 780, 520)
  window.addEventListener('keydown', onKeydown)

  refresh().then(() => {
    scheduleRefresh()
    if (state.demo && !support.value.list) {
      showToast('宿主未开放端口能力，当前显示演示数据')
    }
  })
})

onBeforeUnmount(() => {
  alive = false
  removeTheme()
  window.removeEventListener('keydown', onKeydown)
  if (refreshTimer) clearInterval(refreshTimer)
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<template>
  <main class="pl-root" :data-theme="theme">
    <header class="pl-header">
      <div class="brand">
        <div class="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="24" height="24" fill="none">
            <path d="M11 5v5M21 5v5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            <path d="M7.5 10h17v6.5a8.5 8.5 0 0 1-17 0V10Z" fill="currentColor" opacity=".92" />
            <path d="M16 25v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </div>
        <div class="brand-text">
          <h1>端口释放大师</h1>
          <p>扫描本机监听端口，定位占用进程，一键释放</p>
        </div>
      </div>

      <div class="header-actions">
        <button
          v-if="aiAvailable"
          type="button"
          class="action-btn ai-btn"
          title="让 AI 分析当前端口占用与风险"
          @click="state.aiOpen = true"
        >
          <span class="ai-spark" aria-hidden="true">✦</span>
          AI 分析
        </button>
        <button
          type="button"
          class="action-btn"
          :disabled="state.loading || state.refreshing"
          :title="support.list ? '重新扫描系统端口' : '宿主缺少端口能力'"
          @click="refresh()"
        >
          <svg
            class="refresh-icon"
            :class="{ spinning: state.loading || state.refreshing }"
            viewBox="0 0 20 20"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            aria-hidden="true"
          >
            <path d="M16 10a6 6 0 1 1-1.8-4.3" stroke-linecap="round" />
            <path d="M16 3v4h-4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ state.loading ? '扫描中' : '刷新' }}
        </button>
      </div>
    </header>

    <section class="stats" aria-label="端口概览">
      <div class="stat">
        <span class="stat-label">监听记录</span>
        <strong>{{ stats.total }}</strong>
      </div>
      <div class="stat">
        <span class="stat-label">端口</span>
        <strong>{{ stats.ports }}</strong>
      </div>
      <div class="stat">
        <span class="stat-label">进程</span>
        <strong>{{ stats.processes }}</strong>
      </div>
      <div class="stat">
        <span class="stat-label">TCP / UDP</span>
        <strong>{{ stats.tcp }} <em>/</em> {{ stats.udp }}</strong>
      </div>
      <div class="stat stat-risk" :class="{ warned: stats.highRiskCount > 0 }">
        <span class="stat-label">对外暴露</span>
        <strong>{{ stats.publicCount }}</strong>
        <span v-if="stats.highRiskCount" class="stat-badge">{{ stats.highRiskCount }} 条有风险</span>
      </div>
    </section>

    <div v-if="state.demo || state.error || findings.length" class="notice-bar" :class="{ danger: state.error }">
      <span class="notice-icon" aria-hidden="true">{{ state.error ? '!' : 'ⓘ' }}</span>
      <p v-if="state.error">
        {{ state.error }}<template v-if="state.demo"> · 当前展示演示数据，可先体验界面。</template>
      </p>
      <p v-else-if="state.demo">
        当前宿主未开放端口枚举能力，正在展示演示数据。开放后插件会自动切换到真实端口。
      </p>
      <p v-else>
        检测到 {{ findings.length }} 项值得关注的端口配置，可点击「AI 分析」查看详细建议。
      </p>
      <button v-if="state.error" type="button" class="notice-action" @click="refresh()">重试</button>
    </div>

    <section class="toolbar">
      <div class="search" :class="{ filled: state.keyword }">
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" />
          <path d="m13.5 13.5 3 3" stroke-linecap="round" />
        </svg>
        <input
          ref="searchInput"
          v-model.trim="state.keyword"
          type="search"
          placeholder="搜索进程名、端口、PID、地址…（按 / 聚焦）"
          aria-label="搜索端口记录"
          @keydown.esc="clearSearch"
        />
        <button v-if="state.keyword" type="button" class="clear-search" aria-label="清空搜索" @click="clearSearch">×</button>
      </div>

      <div class="filter-group" role="group" aria-label="协议筛选">
        <button type="button" :class="{ active: state.protocol === 'all' }" @click="state.protocol = 'all'">全部</button>
        <button type="button" :class="{ active: state.protocol === 'TCP' }" @click="state.protocol = 'TCP'">TCP</button>
        <button type="button" :class="{ active: state.protocol === 'UDP' }" @click="state.protocol = 'UDP'">UDP</button>
      </div>

      <div class="filter-group" role="group" aria-label="监听范围筛选">
        <button type="button" :class="{ active: state.exposure === 'all' }" @click="state.exposure = 'all'">全部范围</button>
        <button type="button" :class="{ active: state.exposure === 'exposed' }" @click="state.exposure = 'exposed'">对外暴露</button>
        <button type="button" :class="{ active: state.exposure === 'local' }" @click="state.exposure = 'local'">仅本机</button>
        <button type="button" :class="{ active: state.exposure === 'dev' }" @click="state.exposure = 'dev'">开发端口</button>
      </div>

      <label class="sort-select">
        <span>排序</span>
        <select v-model="sortValue" aria-label="排序方式">
          <option value="port-asc">端口升序</option>
          <option value="port-desc">端口降序</option>
          <option value="cpu-desc">CPU 降序</option>
          <option value="memory-desc">内存降序</option>
          <option value="process-asc">进程名</option>
          <option value="pid-asc">PID</option>
        </select>
      </label>

      <button
        type="button"
        class="auto-refresh"
        :class="{ active: state.autoRefresh }"
        :title="state.autoRefresh ? '每 8 秒自动刷新，点击关闭' : '点击开启自动刷新'"
        @click="toggleAutoRefresh"
      >
        <span class="switch" aria-hidden="true"><i /></span>
        自动刷新
      </button>
    </section>

    <section class="table-card">
      <PortTable
        :entries="view.items"
        :sort-key="state.sortKey"
        :sort-direction="state.sortDirection"
        :killing-pid="state.killingPid"
        :can-kill="support.kill"
        :empty-kind="emptyKind"
        :empty-text="emptyText"
        @sort="handleSort"
        @release="requestRelease"
        @inspect="openDetail"
      />

      <footer class="table-foot">
        <span class="foot-summary">{{ footerSummary }}</span>
        <span class="foot-updated">{{ updatedText }}</span>

        <div class="pager">
          <button type="button" class="pager-btn" :disabled="view.page <= 1" aria-label="上一页" @click="goPage(view.page - 1)">‹</button>
          <template v-for="item in pagination" :key="item">
            <span v-if="typeof item === 'string'" class="pager-gap">…</span>
            <button
              v-else
              type="button"
              class="pager-btn"
              :class="{ current: item === view.page }"
              :aria-current="item === view.page ? 'page' : undefined"
              @click="goPage(item)"
            >
              {{ item }}
            </button>
          </template>
          <button type="button" class="pager-btn" :disabled="view.page >= view.totalPages" aria-label="下一页" @click="goPage(view.page + 1)">›</button>
        </div>

        <label class="page-size">
          <select v-model.number="state.pageSize" aria-label="每页条数">
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
        </label>
      </footer>
    </section>

    <p v-if="state.demo" class="footer-hint">
      演示数据仅用于预览界面，不会读写任何真实进程。
      <span v-if="platform"> · {{ platform }}</span>
    </p>
    <p v-else-if="!support.kill" class="footer-hint">
      当前宿主未开放结束进程能力，列表仅供查看。插件所需的接口契约见 README。
    </p>
    <p v-else class="footer-hint">
      双击任意一行查看进程详情；结束进程前请确认它可以安全重启。
      <span v-if="platform"> · {{ platform }}</span>
    </p>

    <DetailDrawer
      v-if="detailEntry"
      :entry="detailEntry"
      :process-entries="detailSiblings"
      :api="props.api"
      :can-kill="support.kill"
      @release="requestRelease"
      @close="closeDetail"
    />

    <ReleaseDialog
      v-if="releaseEntry"
      :entry="releaseEntry"
      :siblings="releaseSiblings"
      :busy="state.releaseBusy"
      :error="state.releaseError"
      @cancel="cancelRelease"
      @confirm="confirmRelease"
    />

    <AiDialog
      v-if="state.aiOpen"
      :api="props.api"
      :entries="filteredEntries"
      :keyword="state.keyword"
      :findings="filteredFindings"
      :available="aiAvailable"
      @close="state.aiOpen = false"
    />

    <Transition name="toast">
      <div v-if="state.toast" class="toast" role="status">{{ state.toast }}</div>
    </Transition>
  </main>
</template>

<style scoped>
.pl-root {
  --bg: #ffffff;
  --bg-subtle: #f8f9fa;
  --bg-hover: #f4f5f7;
  --border: #e9ebee;
  --border-subtle: #f0f1f3;
  --text: #101828;
  --text-secondary: #475467;
  --text-muted: #98a2b3;
  --accent: #1d4ed8;
  --accent-soft: #eff4ff;
  --danger: #d92d20;
  --warning: #b54708;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  padding: 0 18px 10px;
  color: var(--text);
  background: var(--bg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.pl-root[data-theme='dark'] {
  --bg: #16181c;
  --bg-subtle: #1d2025;
  --bg-hover: #23262c;
  --border: #2c3037;
  --border-subtle: #24272d;
  --text: #e7e9ec;
  --text-secondary: #aeb4bd;
  --text-muted: #7b828c;
  --accent: #7aa2ff;
  --accent-soft: #1d2738;
  --danger: #ff7a70;
  --warning: #f5b064;
}

.pl-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 2px 10px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.brand-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: #ffffff;
  background: linear-gradient(140deg, #ff8a3d, #f4650f);
  box-shadow: 0 6px 16px rgba(244, 101, 15, 0.22);
}

.brand-text {
  min-width: 0;
}

.brand-text h1 {
  margin: 0;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.brand-text p {
  margin: 3px 0 0;
  overflow: hidden;
  color: var(--text-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  flex: none;
  gap: 8px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  background: var(--bg);
  font-size: 12.5px;
  font-weight: 550;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}

.action-btn:not(:disabled):hover {
  border-color: #d0d5dd;
  background: var(--bg-subtle);
}

.action-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.ai-btn {
  color: #ffffff;
  border-color: transparent;
  background: linear-gradient(120deg, #2f6bff, #7a4dff);
}

.ai-btn:hover {
  border-color: transparent !important;
  background: linear-gradient(120deg, #2559e0, #6a3ef0) !important;
}

.ai-spark {
  font-size: 12px;
}

.refresh-icon.spinning {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 10px;
}

.stat {
  position: relative;
  padding: 8px 12px;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  background: var(--bg-subtle);
}

.stat-label {
  display: block;
  color: var(--text-muted);
  font-size: 11px;
}

.stat strong {
  display: block;
  margin-top: 3px;
  color: var(--text);
  font-size: 18px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
}

.stat strong em {
  color: var(--text-muted);
  font-size: 13px;
  font-style: normal;
  font-weight: 500;
}

.stat-risk.warned strong {
  color: var(--warning);
}

.stat-badge {
  position: absolute;
  top: 9px;
  right: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  color: var(--warning);
  background: #fff4e5;
  font-size: 10px;
}

[data-theme='dark'] .stat-badge {
  background: #33281b;
}

.notice-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 7px 11px;
  border: 1px solid #fedf89;
  border-radius: 9px;
  color: #93370d;
  background: #fffaeb;
  font-size: 12px;
  line-height: 1.55;
}

[data-theme='dark'] .notice-bar {
  color: #f5c177;
  border-color: #4a3a20;
  background: #2a2418;
}

.notice-bar.danger {
  color: #b42318;
  border-color: #fecdca;
  background: #fef3f2;
}

[data-theme='dark'] .notice-bar.danger {
  color: #ff9b92;
  border-color: #4d2725;
  background: #2a1b1a;
}

.notice-bar p {
  flex: 1;
  margin: 0;
}

.notice-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  color: #ffffff;
  background: #f79009;
  font-size: 10px;
  font-weight: 700;
}

.notice-bar.danger .notice-icon {
  background: #d92d20;
}

.notice-action {
  flex: none;
  padding: 2px 9px;
  border: 1px solid currentColor;
  border-radius: 6px;
  color: inherit;
  background: transparent;
  font-size: 11.5px;
  cursor: pointer;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.search {
  display: flex;
  flex: 1 1 220px;
  align-items: center;
  gap: 7px;
  min-width: 180px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-muted);
  background: var(--bg);
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
}

.search:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.1);
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  color: var(--text);
  background: transparent;
  font-size: 12.5px;
}

.search input::placeholder {
  color: var(--text-muted);
}

.search input::-webkit-search-cancel-button {
  display: none;
}

.clear-search {
  flex: none;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--text-muted);
  background: var(--bg-hover);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
}

.filter-group {
  display: flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  background: var(--bg-subtle);
}

.filter-group button {
  height: 26px;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  color: var(--text-muted);
  background: transparent;
  font-size: 11.5px;
  cursor: pointer;
  white-space: nowrap;
}

.filter-group button:hover {
  color: var(--text-secondary);
}

.filter-group button.active {
  color: var(--text);
  background: var(--bg);
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.08);
  font-weight: 550;
}

[data-theme='dark'] .filter-group button.active {
  background: #30343b;
}

.sort-select {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 11.5px;
}

.sort-select select,
.page-size select {
  height: 30px;
  padding: 0 6px;
  border: 1px solid var(--border);
  border-radius: 7px;
  outline: 0;
  color: var(--text-secondary);
  background: var(--bg);
  font-size: 11.5px;
  cursor: pointer;
}

.auto-refresh {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  color: var(--text-muted);
  background: transparent;
  font-size: 11.5px;
  cursor: pointer;
}

.auto-refresh.active {
  color: var(--text-secondary);
}

.switch {
  position: relative;
  display: inline-block;
  width: 26px;
  height: 15px;
  border-radius: 999px;
  background: #d0d5dd;
  transition: background-color 0.15s ease;
}

.switch i {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.15s ease;
}

.auto-refresh.active .switch {
  background: #17b26a;
}

.auto-refresh.active .switch i {
  transform: translateX(11px);
}

.table-card {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 220px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
}

.table-card :deep(.table-wrap) {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.table-card :deep(.port-table) {
  flex: none;
}

.table-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-subtle);
}

.foot-summary {
  color: var(--text-secondary);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.foot-updated {
  color: var(--text-muted);
  font-size: 11px;
}

.pager {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}

.pager-btn {
  min-width: 24px;
  height: 24px;
  padding: 0 5px;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--text-secondary);
  background: transparent;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.pager-btn:not(:disabled):hover {
  background: var(--bg-hover);
}

.pager-btn:disabled {
  color: var(--text-muted);
  cursor: not-allowed;
  opacity: 0.5;
}

.pager-btn.current {
  color: #ffffff;
  background: var(--accent);
  font-weight: 600;
}

.pager-gap {
  padding: 0 3px;
  color: var(--text-muted);
  font-size: 11px;
}

.page-size {
  margin-left: 4px;
}

.footer-hint {
  margin: 8px 2px 0;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.5;
}

.toast {
  position: fixed;
  bottom: 22px;
  left: 50%;
  z-index: 80;
  max-width: min(560px, calc(100vw - 48px));
  padding: 9px 16px;
  border-radius: 9px;
  color: #ffffff;
  background: rgba(23, 25, 29, 0.92);
  box-shadow: 0 10px 30px rgba(16, 24, 40, 0.24);
  font-size: 12.5px;
  line-height: 1.5;
  transform: translateX(-50%);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 6px);
}

@media (max-width: 860px) {
  .stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .stat-risk {
    grid-column: span 2;
  }

  .foot-updated {
    display: none;
  }
}

@media (max-width: 640px) {
  .pl-root {
    padding: 0 10px 10px;
  }

  .pl-header {
    align-items: flex-start;
  }

  .brand-text p {
    display: none;
  }

  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-risk {
    grid-column: span 2;
  }

  .filter-group:nth-of-type(2) {
    order: 3;
  }

  .sort-select {
    margin-left: auto;
  }

  .table-foot {
    flex-wrap: wrap;
  }

  .pager {
    order: 3;
    width: 100%;
    justify-content: center;
    margin-left: 0;
  }
}
</style>
