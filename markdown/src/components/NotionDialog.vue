<script setup>
/* Notion 弹层：账户管理 + 页面浏览。
 *
 * 组件只负责界面与交互，不发网络请求：
 * - 账户读写由父组件交给 src/notion/store.js；
 * - 搜索、打开、新建、删除页面由父组件交给 src/notion/pages.js。
 *
 * 事件契约：
 * - close           请求关闭弹层
 * - add-account     { token, label }，令牌已去除首尾空白
 * - remove-account  账户 id
 * - switch-account  账户 id
 * - search          { query }，停止输入 300ms 后触发
 * - open-page       NotionPageRef
 * - create-page     新建页面
 * - trash-page      NotionPageRef，移入 Notion 回收站
 * - delete-recent   NotionPageRef，仅从最近记录中移除
 * - refresh         重新拉取当前账户的页面列表
 */

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from './Icon.vue'
import { MAX_ACCOUNTS } from '../notion/contract.js'

defineOptions({ name: 'TzmdNotionDialog' })

const props = defineProps({
  /** 是否显示弹层。 */
  visible: { type: Boolean, default: false },
  /** 宿主 api，可能为 null。 */
  api: { type: Object, default: null },
  /** 已连接的账户列表（NotionAccount[]）。 */
  accounts: { type: Array, default: () => [] },
  /** 当前激活账户 id。 */
  activeAccountId: { type: String, default: '' },
  /** 当前账户的页面列表。 */
  pages: { type: Array, default: () => [] },
  /** 是否正在加载。 */
  loading: { type: Boolean, default: false },
  /** 错误文案，空串表示无错误。 */
  error: { type: String, default: '' },
  /** 当前账户最近打开的页面。 */
  recent: { type: Array, default: () => [] },
  /** 是否还有更多页面可加载。 */
  hasMore: { type: Boolean, default: false }
})

const emit = defineEmits([
  'close',
  'add-account',
  'remove-account',
  'switch-account',
  'search',
  'open-page',
  'create-page',
  'trash-page',
  'delete-recent',
  'load-more',
  'refresh'
])

/** 搜索防抖时长，单位毫秒。 */
const SEARCH_DELAY = 300

/** 令牌输入框。 */
const tokenInput = ref(null)
/** 搜索输入框。 */
const searchInput = ref(null)
/** 令牌草稿。 */
const token = ref('')
/** 账户名称草稿，留空时由父组件按 bot 名称兜底。 */
const label = ref('')
/** 是否明文显示令牌。 */
const showToken = ref(false)
/** 已连接时再点「添加账户」，临时回到连接表单。 */
const adding = ref(false)
/** 搜索词。 */
const query = ref('')
/** 是否在等待防抖结束，提前显示骨架。 */
const pending = ref(false)
/** 断开连接的二次确认。 */
const confirmDisconnect = ref(false)
/** 正在确认删除的页面 id。 */
const confirmDeleteId = ref('')
/** 当前时间戳，供相对时间按分钟刷新。 */
const now = ref(Date.now())
/** 搜索防抖计时器。 */
let searchTimer = 0
/** 相对时间刷新计时器。 */
let clockTimer = 0

/** 是否至少连接了一个账户。 */
const hasAccounts = computed(() => props.accounts.length > 0)
/** 是否显示已连接视图；点「添加账户」时临时回到连接表单。 */
const connected = computed(() => hasAccounts.value && !adding.value)
/** 当前账户；找不到时退回第一个。 */
const activeAccount = computed(
  () => props.accounts.find((item) => item.id === props.activeAccountId) || props.accounts[0] || null
)
/** 是否还能添加账户。 */
const canAdd = computed(() => props.accounts.length < MAX_ACCOUNTS)
/** 有输入时显示搜索结果，否则显示最近打开。 */
const searching = computed(() => query.value.trim().length > 0)
/** 当前列表数据。
 * 有搜索词时看搜索结果；搜索框为空时优先看最近，
 * 但没有最近记录就退回搜索结果 —— 刚连接时用户需要的是一次可选项列表，
 * 而不是一句「还没有打开过」。
 */
const items = computed(() => {
  if (searching.value) return props.pages
  if (props.recent.length) return props.recent
  return props.pages
})
/** 加载中或等待防抖。 */
const busy = computed(() => props.loading || pending.value)
/** 只在没有已有数据时显示骨架；刷新时保留当前列表，避免整块闪烁。 */
const showSkeleton = computed(() => busy.value && items.value.length === 0)
/** 空状态文案。 */
const emptyText = computed(() => {
  if (searching.value) return '没有找到页面'
  return props.pages.length ? '还没有打开过 Notion 页面' : '这个集成还看不到任何页面，先在 Notion 里把页面共享给它'
})
/** 删除确认文案：最近列表额外提供「移出最近」这个轻量选项。 */
const confirmText = computed(() =>
  searching.value
    ? '移入 Notion 回收站，可恢复'
    : '移入 Notion 回收站可恢复，也可以只移出最近列表'
)
/** 宿主是否具备网络请求能力。 */
const canNetwork = computed(() => Boolean(props.api?.network?.fetch))

/** 取页面标题，空标题给占位文案。 */
function titleOf(page) {
  return String(page?.title || '').trim() || '未命名页面'
}

/** 把时间戳或 ISO 字符串格式化为相对时间。 */
function relativeTime(value) {
  const stamp = typeof value === 'number' ? value : Date.parse(String(value || ''))
  if (!stamp || Number.isNaN(stamp)) return ''
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const diff = Math.max(0, now.value - stamp)
  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`
  if (diff < 30 * day) return `${Math.floor(diff / day)} 天前`
  return new Date(stamp).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  })
}

/** 页面的相对时间；最近记录只有 openedAt，搜索结果是 editedAt。 */
function timeOf(page) {
  return relativeTime(page?.editedAt || page?.openedAt)
}

/** 悬停提示用的完整时间。 */
function absoluteTime(page) {
  const value = page?.editedAt || page?.openedAt
  const stamp = typeof value === 'number' ? value : Date.parse(String(value || ''))
  if (!stamp || Number.isNaN(stamp)) return ''
  return new Date(stamp).toLocaleString('zh-CN', { hour12: false })
}

/** 提交新账户。 */
function submitToken() {
  const text = token.value.trim()
  if (!text) return
  emit('add-account', { token: text, label: label.value.trim() })
}

/** 令牌输入框回车等于点击「连接」；输入法组合期间不处理。 */
function onTokenKeydown(event) {
  if (event.isComposing) return
  if (event.key !== 'Enter') return
  event.preventDefault()
  submitToken()
}

/** 清空搜索并回到输入框。 */
function clearQuery() {
  query.value = ''
  nextTick(() => searchInput.value?.focus())
}

/** 打开页面。 */
function openPage(page) {
  emit('open-page', page)
}

/** 展开删除确认；同一时间只保留一个确认条。 */
function askDelete(page) {
  confirmDisconnect.value = false
  confirmDeleteId.value = page.id
}

/** 确认删除：移入 Notion 回收站（可恢复）。 */
function doDelete(page) {
  confirmDeleteId.value = ''
  emit('trash-page', page)
}

/** 只把页面从「最近打开」里移除，不碰 Notion 端。 */
function removeRecent(page) {
  confirmDeleteId.value = ''
  emit('delete-recent', page)
}

/** 展开断开确认。 */
function askDisconnect() {
  confirmDeleteId.value = ''
  confirmDisconnect.value = true
}

/** 确认断开当前账户。 */
function doDisconnect() {
  confirmDisconnect.value = false
  if (activeAccount.value) emit('remove-account', activeAccount.value.id)
}

/** 切换到另一个账户。 */
function switchAccount(accountId) {
  if (!accountId || accountId === props.activeAccountId) return
  confirmDisconnect.value = false
  confirmDeleteId.value = ''
  query.value = ''
  emit('switch-account', accountId)
}

/** 加载下一页。 */
function loadMore() {
  if (!props.hasMore || props.loading) return
  emit('load-more')
}

/** 重新拉取页面列表；搜索中时按当前关键词重查。 */
function refresh() {
  if (props.loading) return
  emit('refresh', { query: query.value })
}

/** 新建页面。 */
function createPage() {
  emit('create-page')
}

/** 重置临时状态，避免下次打开残留上次的输入与确认条。 */
function resetTransient() {
  window.clearTimeout(searchTimer)
  pending.value = false
  token.value = ''
  label.value = ''
  showToken.value = false
  confirmDisconnect.value = false
  confirmDeleteId.value = ''
  query.value = ''
}

/** 启动相对时间刷新，每分钟更新一次。 */
function startClock() {
  stopClock()
  now.value = Date.now()
  clockTimer = window.setInterval(() => {
    now.value = Date.now()
  }, 60 * 1000)
}

/** 停止相对时间刷新。 */
function stopClock() {
  if (!clockTimer) return
  window.clearInterval(clockTimer)
  clockTimer = 0
}

/** Esc：先收起内联确认，再关闭弹层。 */
function onKeydown(event) {
  if (!props.visible || event.isComposing || event.key !== 'Escape') return
  event.preventDefault()
  if (confirmDisconnect.value) {
    confirmDisconnect.value = false
    return
  }
  if (confirmDeleteId.value) {
    confirmDeleteId.value = ''
    return
  }
  emit('close')
}

/** 防抖搜索：输入变化 300ms 后触发，清空时不发请求。 */
watch(query, () => {
  window.clearTimeout(searchTimer)
  confirmDeleteId.value = ''
  const text = query.value.trim()
  if (!text) {
    pending.value = false
    return
  }
  pending.value = true
  searchTimer = window.setTimeout(() => {
    pending.value = false
    emit('search', { query: text })
  }, SEARCH_DELAY)
})

/** 打开时聚焦对应输入框并启动时钟，关闭时清理临时状态。 */
watch(
  () => props.visible,
  async (visible) => {
    if (!visible) {
      resetTransient()
      stopClock()
      return
    }
    await nextTick()
    if (props.connected) searchInput.value?.focus()
    else tokenInput.value?.focus()
    startClock()
  },
  { immediate: true }
)

/** 连接状态变化后切换焦点，并清掉令牌草稿。 */
watch(
  () => props.accounts.length,
  async (count, previous) => {
    if (!props.visible) return
    // 新账户添加成功后回到列表视图。
    if (count > (previous || 0)) adding.value = false
    if (count > 0) {
      if (previous === 0) {
        token.value = ''
        label.value = ''
        showToken.value = false
      }
      confirmDisconnect.value = false
      confirmDeleteId.value = ''
      await nextTick()
      searchInput.value?.focus()
      return
    }
    query.value = ''
    confirmDeleteId.value = ''
    await nextTick()
    tokenInput.value?.focus()
  }
)

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  window.clearTimeout(searchTimer)
  stopClock()
})
</script>

<template>
  <div
    v-if="visible"
    class="nt"
    role="dialog"
    aria-modal="true"
    aria-labelledby="nt-title"
    @mousedown.self="emit('close')"
  >
    <div class="nt__panel">
      <header class="nt__head">
        <h2 id="nt-title" class="nt__title">Notion</h2>
        <button class="nt__close" type="button" title="关闭" aria-label="关闭" @click="emit('close')">
          <Icon name="close" :size="15" />
        </button>
      </header>

      <div class="nt__body">
        <div v-if="error" class="nt__error" role="alert">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3 2.8 20h18.4z" />
            <path d="M12 9v5M12 17.5h.01" />
          </svg>
          <span>{{ error }}</span>
        </div>

        <!-- 账户切换：连接多个账户时用分段控件切换。 -->
        <div v-if="hasAccounts" class="nt__accounts" role="tablist" aria-label="Notion 账户">
          <button
            v-for="account in accounts"
            :key="account.id"
            class="nt__account"
            type="button"
            role="tab"
            :aria-selected="account.id === activeAccount?.id ? 'true' : 'false'"
            :data-account-id="account.id"
            :title="account.workspace ? `${account.label}（${account.workspace}）` : account.label"
            @click="switchAccount(account.id)"
          >
            <span class="nt__account-dot" aria-hidden="true"></span>
            <span class="nt__account-name">{{ account.label || account.botName || '未命名账户' }}</span>
          </button>
        </div>

        <!-- 未连接：只显示连接表单。 -->
        <section v-if="!connected" class="nt__pane">
          <p class="nt__lead">
            连接 Notion 需要一个 Internal Integration：复制它的令牌，再把要编辑的页面共享给这个集成。
          </p>

          <label class="nt__field-label" for="nt-token">集成令牌</label>
          <div class="nt__field">
            <input
              id="nt-token"
              ref="tokenInput"
              v-model="token"
              class="nt__input"
              :type="showToken ? 'text' : 'password'"
              aria-label="Notion 集成令牌"
              placeholder="secret_..."
              autocomplete="off"
              spellcheck="false"
              @keydown="onTokenKeydown"
            />
            <button
              class="nt__reveal"
              type="button"
              :aria-pressed="showToken"
              :title="showToken ? '隐藏令牌' : '显示令牌'"
              @click="showToken = !showToken"
            >
              {{ showToken ? '隐藏' : '显示' }}
            </button>
          </div>

          <label class="nt__field-label" for="nt-label">账户名称（可选）</label>
          <input
            id="nt-label"
            v-model="label"
            class="nt__input nt__input--alone"
            type="text"
            aria-label="账户名称"
            placeholder="例如：工作区 A"
            autocomplete="off"
            spellcheck="false"
            @keydown="onTokenKeydown"
          />

          <button class="nt__primary" type="button" :disabled="!token.trim()" @click="submitToken">
            连接
          </button>

          <p v-if="!canNetwork" class="nt__notice">
            当前宿主没有提供网络请求能力，令牌可以保存，但页面搜索可能失败。
          </p>

          <p class="nt__safe">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="5" y="10" width="14" height="10" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
            令牌只保存在本机，不会上传
          </p>

          <details class="nt__help">
            <summary>
              <Icon name="chevron" :size="11" class="nt__help-icon" />
              如何获取令牌
            </summary>
            <ol class="nt__steps">
              <li>打开 <code>notion.so/my-integrations</code>，创建一个 Internal Integration。</li>
              <li>在集成详情页复制 Internal Integration Secret。</li>
              <li>打开目标页面，在右上角 <code>...</code> 菜单里找到 Connections，添加该集成。</li>
            </ol>
            <p class="nt__help-note">没有共享给集成的页面不会出现在搜索结果里。</p>
          </details>
        </section>

        <!-- 已连接：状态、搜索、列表与新建。 -->
        <section v-else class="nt__pane">
          <div class="nt__status">
            <span class="nt__dot" aria-hidden="true"></span>
            <span class="nt__status-label">
              {{ activeAccount?.label || activeAccount?.botName || '已连接' }}
            </span>
            <span v-if="activeAccount?.workspace" class="nt__status-ws">{{ activeAccount.workspace }}</span>
            <button
              class="nt__refresh"
              :class="{ 'is-busy': loading }"
              type="button"
              :aria-disabled="loading ? 'true' : 'false'"
              title="重新拉取页面列表"
              aria-label="重新拉取页面列表"
              @click="refresh"
            >
              <Icon name="refresh" :size="13" />
            </button>
            <button v-if="!confirmDisconnect" class="nt__link" type="button" @click="askDisconnect">
              断开
            </button>
          </div>

          <div v-if="confirmDisconnect" class="nt__confirm">
            <span class="nt__confirm-text">
              断开「{{ activeAccount?.label || activeAccount?.botName || '该账户' }}」后需要重新填写令牌。
            </span>
            <span class="nt__confirm-actions">
              <button class="nt__small" type="button" @click="confirmDisconnect = false">取消</button>
              <button class="nt__small nt__small--danger" type="button" @click="doDisconnect">断开</button>
            </span>
          </div>

          <div class="nt__search">
            <Icon name="search" :size="14" class="nt__search-icon" />
            <input
              ref="searchInput"
              v-model="query"
              class="nt__search-input"
              type="text"
              aria-label="搜索 Notion 页面"
              placeholder="搜索页面…"
              autocomplete="off"
              spellcheck="false"
            />
            <button
              v-if="query"
              class="nt__search-clear"
              type="button"
              title="清空搜索"
              aria-label="清空搜索"
              @click="clearQuery"
            >
              <Icon name="close" :size="12" />
            </button>
          </div>

          <div class="nt__list" :aria-busy="busy ? 'true' : 'false'">
            <div v-if="showSkeleton" class="nt__skeleton">
              <span class="nt__sr">正在加载…</span>
              <div v-for="n in 3" :key="n" class="nt__sk-row" aria-hidden="true">
                <span class="nt__sk-icon"></span>
                <span class="nt__sk-lines">
                  <span class="nt__sk-line"></span>
                  <span class="nt__sk-line nt__sk-line--short"></span>
                </span>
              </div>
            </div>

            <template v-else>
              <div v-if="items.length" class="nt__list-head">
                <span>{{ searching ? '搜索结果' : '最近打开' }}</span>
                <span class="nt__count">{{ items.length }}</span>
              </div>

              <ul v-if="items.length" class="nt__items">
                <li
                  v-for="(page, index) in items"
                  :key="page.id || page.url || index"
                  class="nt__item"
                  :data-page-id="page.id"
                >
                  <div v-if="confirmDeleteId === page.id" class="nt__confirm nt__confirm--row">
                    <span class="nt__confirm-text">{{ confirmText }}</span>
                    <span class="nt__confirm-actions">
                      <button class="nt__small" type="button" @click="confirmDeleteId = ''">取消</button>
                      <button v-if="!searching" class="nt__small" type="button" @click="removeRecent(page)">
                        移出最近
                      </button>
                      <button class="nt__small nt__small--danger" type="button" @click="doDelete(page)">
                        移入回收站
                      </button>
                    </span>
                  </div>

                  <template v-else>
                    <button
                      class="nt__item-main"
                      type="button"
                      :title="titleOf(page)"
                      @click="openPage(page)"
                    >
                      <span v-if="page.icon" class="nt__icon" aria-hidden="true">{{ page.icon }}</span>
                      <span v-else class="nt__icon nt__icon--blank" aria-hidden="true"></span>
                      <span class="nt__item-text">
                        <span class="nt__item-title">{{ titleOf(page) }}</span>
                        <span v-if="timeOf(page)" class="nt__item-meta" :title="absoluteTime(page)">
                          {{ timeOf(page) }}
                        </span>
                      </span>
                    </button>

                    <button
                      class="nt__item-del"
                      type="button"
                      :data-trash-id="page.id"
                      :title="searching ? '移入回收站' : '从最近中移除'"
                      :aria-label="searching ? '移入回收站' : '从最近中移除'"
                      @click.stop="askDelete(page)"
                    >
                      <svg v-if="searching" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4.5 7h15M10 4h4M6.5 7l.9 12.5h9.2L17.5 7" />
                      </svg>
                      <Icon v-else name="close" :size="13" />
                    </button>
                  </template>
                </li>
              </ul>

              <p v-else class="nt__empty">{{ emptyText }}</p>

              <button
                v-if="hasMore && !searching"
                class="nt__more"
                type="button"
                :disabled="loading"
                @click="loadMore"
              >
                {{ loading ? '加载中…' : '加载更多' }}
              </button>
            </template>
          </div>
        </section>
      </div>

      <footer v-if="connected" class="nt__foot">
        <button class="nt__new" type="button" @click="createPage">
          <Icon name="plus" :size="14" />
          新建页面
        </button>
        <button
          class="nt__add"
          type="button"
          :disabled="!canAdd"
          :title="canAdd ? '再连接一个 Notion 集成' : `最多连接 ${MAX_ACCOUNTS} 个账户`"
          @click="adding = true"
        >
          <Icon name="plus" :size="13" />
          添加账户
        </button>
      </footer>
      <footer v-else-if="adding && hasAccounts" class="nt__foot">
        <button class="nt__add" type="button" @click="adding = false">返回账户列表</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.nt {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 17, 21, 0.34);
  backdrop-filter: blur(2px);
}

.nt__panel {
  display: flex;
  flex-direction: column;
  width: min(470px, 100%);
  max-height: 86vh;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-radius: 14px;
  box-shadow: var(--shadow-pop);
  overflow: hidden;
}

.nt__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--sep-soft);
}

.nt__title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
}

.nt__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.nt__close:hover {
  background: var(--hover);
  color: var(--text);
}

.nt__body {
  padding: 4px 18px 16px;
  overflow-y: auto;
}

.nt__pane {
  padding-top: 12px;
}

/* 账户切换 */

.nt__accounts {
  display: flex;
  gap: 2px;
  margin: 12px 0 0;
  padding: 2px;
  border-radius: 8px;
  background: var(--hover);
  overflow-x: auto;
}

.nt__account {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  height: 26px;
  padding: 0 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}

.nt__account:hover {
  color: var(--text);
}

.nt__account[aria-selected='true'] {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgba(15, 17, 21, 0.08);
}

.nt__account-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.45;
}

.nt__account[aria-selected='true'] .nt__account-dot {
  background: var(--accent, #2f6fed);
  opacity: 1;
}

.nt__account-name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nt__status-ws {
  color: var(--text-3);
  font-size: 11.5px;
}

.nt__input--alone {
  width: 100%;
  margin-bottom: 14px;
}

.nt__more {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 7px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  font-size: 12px;
  cursor: pointer;
}

.nt__more:hover:not(:disabled) {
  background: var(--hover);
  color: var(--text);
}

.nt__more:disabled {
  cursor: default;
  opacity: 0.6;
}

.nt__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex: none;
  height: 30px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--text-3);
  font-size: 12.5px;
  cursor: pointer;
}

.nt__add:hover:not(:disabled) {
  background: var(--hover);
  color: var(--text);
}

.nt__add:disabled {
  cursor: default;
  opacity: 0.45;
}

/* 连接表单 */

.nt__lead {
  margin: 0 0 14px;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.75;
}

.nt__field-label {
  display: block;
  margin-bottom: 6px;
  color: var(--text-3);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.nt__field {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 6px 0 10px;
  background: var(--field);
  border: 1px solid var(--sep);
  border-radius: 7px;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.nt__field:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.nt__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
  outline: none;
}

.nt__input::placeholder {
  color: var(--text-3);
}

.nt__reveal {
  flex: none;
  height: 24px;
  padding: 0 8px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  font-size: 11.5px;
  cursor: pointer;
}

.nt__reveal:hover {
  background: var(--hover);
  color: var(--text);
}

.nt__primary {
  width: 100%;
  height: 32px;
  margin-top: 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: var(--accent);
  color: var(--surface);
  font-size: 12.5px;
  font-weight: 550;
  cursor: pointer;
}

.nt__primary:hover:not(:disabled) {
  filter: brightness(1.06);
}

.nt__primary:disabled {
  opacity: 0.45;
  cursor: default;
}

.nt__notice {
  margin: 10px 0 0;
  color: var(--warning);
  font-size: 11.5px;
  line-height: 1.6;
}

.nt__safe {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 12px 0 0;
  color: var(--text-3);
  font-size: 11.5px;
}

.nt__safe svg {
  flex: none;
  color: var(--success);
}

.nt__help {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--sep-soft);
}

.nt__help summary {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-2);
  font-size: 12px;
  list-style: none;
  cursor: pointer;
}

.nt__help summary::-webkit-details-marker {
  display: none;
}

.nt__help-icon {
  color: var(--text-3);
  transition: transform 140ms ease;
}

.nt__help[open] .nt__help-icon {
  transform: rotate(90deg);
}

.nt__steps {
  margin: 10px 0 0;
  padding-left: 18px;
  color: var(--text-2);
  font-size: 11.5px;
  line-height: 1.8;
}

.nt__steps li + li {
  margin-top: 4px;
}

.nt__steps code {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--surface-sunken);
  color: var(--text);
  font-family: var(--mono);
  font-size: 10.5px;
}

.nt__help-note {
  margin: 8px 0 0;
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.6;
}

/* 已连接状态 */

.nt__status {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 0 10px;
}

.nt__dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--success);
  box-shadow: 0 0 0 3px var(--success-soft);
}

.nt__status-label {
  flex: 1;
  color: var(--text-2);
  font-size: 12px;
}

/* 刷新按钮：图标式，加载中旋转并禁用。 */

.nt__refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex: none;
  padding: 0;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  transition: background-color 90ms ease, color 90ms ease;
}

.nt__refresh:hover {
  background: var(--hover);
  color: var(--text);
}

.nt__refresh.is-busy {
  cursor: default;
  opacity: 0.55;
}

.nt__refresh.is-busy :deep(svg) {
  animation: nt-spin 800ms linear infinite;
}

@keyframes nt-spin {
  to {
    transform: rotate(360deg);
  }
}

.nt__link {
  height: 24px;
  padding: 0 8px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  font-size: 11.5px;
  cursor: pointer;
}

.nt__link:hover {
  background: var(--hover);
  color: var(--danger);
}

.nt__confirm {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 8px 10px;
  background: var(--surface-sunken);
  border-radius: 8px;
}

.nt__confirm--row {
  width: 100%;
  margin-bottom: 0;
}

.nt__confirm-text {
  flex: 1;
  min-width: 0;
  color: var(--text-2);
  font-size: 11.5px;
  line-height: 1.5;
}

.nt__confirm-actions {
  display: flex;
  flex: none;
  gap: 6px;
}

.nt__small {
  height: 24px;
  padding: 0 9px;
  border: 1px solid var(--sep);
  border-radius: 5px;
  background: var(--surface);
  color: var(--text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.nt__small:hover {
  background: var(--hover);
  color: var(--text);
}

.nt__small--danger {
  border-color: transparent;
  background: var(--danger);
  color: var(--surface);
}

.nt__small--danger:hover {
  background: var(--danger);
  color: var(--surface);
  filter: brightness(1.06);
}

.nt__search {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 6px 0 9px;
  background: var(--field);
  border: 1px solid var(--sep);
  border-radius: 7px;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.nt__search:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.nt__search-icon {
  flex: none;
  color: var(--text-3);
}

.nt__search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
  outline: none;
}

.nt__search-input::placeholder {
  color: var(--text-3);
}

.nt__search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex: none;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.nt__search-clear:hover {
  background: var(--hover);
  color: var(--text);
}

/* 列表 */

.nt__list {
  margin-top: 8px;
  min-height: 120px;
  max-height: min(340px, 42vh);
  overflow-y: auto;
}

.nt__list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px 6px;
  color: var(--text-3);
  font-size: 10.5px;
  letter-spacing: 0.05em;
}

.nt__count {
  font-variant-numeric: tabular-nums;
}

.nt__items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.nt__item {
  display: flex;
  align-items: center;
  border-radius: 8px;
}

.nt__item:hover {
  background: var(--hover);
}

.nt__item-main {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 7px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.nt__item-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.nt__item-title {
  overflow: hidden;
  color: var(--text);
  font-size: 12.5px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nt__item-meta {
  color: var(--text-3);
  font-size: 10.5px;
}

.nt__item-del {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  margin-right: 5px;
  flex: none;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  opacity: 0.55;
  cursor: pointer;
  transition: opacity 90ms ease, background-color 90ms ease, color 90ms ease;
}

.nt__item:hover .nt__item-del,
.nt__item-del:focus-visible {
  opacity: 1;
}

.nt__item-del:hover {
  background: var(--danger-soft);
  color: var(--danger);
}

.nt__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 7px;
  background: var(--surface-sunken);
  font-size: 15px;
  line-height: 1;
}

.nt__icon--blank {
  background: var(--surface-2);
  border: 1px solid var(--sep-soft);
}

.nt__empty {
  margin: 0;
  padding: 28px 12px;
  color: var(--text-3);
  font-size: 12px;
  line-height: 1.7;
  text-align: center;
}

/* 骨架：只占位，不做闪烁动画。 */

.nt__skeleton {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0;
}

.nt__sk-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
}

.nt__sk-icon {
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 7px;
  background: var(--surface-sunken);
}

.nt__sk-lines {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
}

.nt__sk-line {
  height: 10px;
  border-radius: 4px;
  background: var(--surface-sunken);
}

.nt__sk-line--short {
  width: 32%;
  height: 8px;
}

.nt__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.nt__error {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 10px 0 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 11.5px;
  line-height: 1.6;
}

.nt__error svg {
  flex: none;
  margin-top: 1px;
}

/* 底部新建 */

.nt__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--sep-soft);
}

.nt__new {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: 1;
  height: 30px;
  border: 1px solid var(--sep);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text-2);
  font-size: 12.5px;
  cursor: pointer;
}

.nt__new:hover {
  background: var(--hover);
  color: var(--text);
}

/* 键盘焦点统一用 accent，内缩避免影响布局。 */
.nt__close:focus-visible,
.nt__reveal:focus-visible,
.nt__primary:focus-visible,
.nt__link:focus-visible,
.nt__refresh:focus-visible,
.nt__small:focus-visible,
.nt__search-clear:focus-visible,
.nt__item-main:focus-visible,
.nt__item-del:focus-visible,
.nt__new:focus-visible,
.nt__help summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}
</style>
