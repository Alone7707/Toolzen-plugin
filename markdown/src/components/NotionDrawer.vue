<script setup>
/* Notion 左侧悬停抽屉：账户切换 + 页面浏览。
 *
 * 组件只负责界面与交互，不发网络请求：
 * - 账户列表、当前账户、页面数据都由父组件传入；
 * - 打开页面、新建、管理账户、翻页通过事件交给父组件。
 *
 * 事件契约：
 * - toggle         展开/收起，参数 true / false
 * - switch-account 账户 id
 * - open-page      NotionPageRef
 * - create-page    新建页面
 * - manage        打开账户管理
 * - load-more      请求下一页
 * - refresh        重新拉取当前账户的页面列表
 *
 * 挂载位置：组件用 position: absolute 覆盖在容器左侧，父级需要提供
 * position: relative 的定位上下文，例如放进 .tzmd__editor-wrap 内，
 * 这样把手正好落在编辑器左侧边缘且不改变 .tzmd__body 的布局。
 */

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdNotionDrawer' })

const props = defineProps({
  /** 是否显示把手；未连接任何账户时为 false。 */
  visible: { type: Boolean, default: false },
  /** NotionAccount 列表。 */
  accounts: { type: Array, default: () => [] },
  /** 当前激活账户 id。 */
  activeAccountId: { type: String, default: '' },
  /** 当前账户下的页面，NotionPageRef 列表。 */
  pages: { type: Array, default: () => [] },
  /** 是否正在加载。 */
  loading: { type: Boolean, default: false },
  /** 错误文案，空串表示无错误。 */
  error: { type: String, default: '' },
  /** 是否还有更多页可加载。 */
  hasMore: { type: Boolean, default: false }
})

const emit = defineEmits([
  'toggle',
  'switch-account',
  'open-page',
  'create-page',
  'manage',
  'load-more',
  'refresh'
])

/** 鼠标移出后的收起延迟，避免从把手移到面板时误关。 */
const CLOSE_DELAY = 300

/** 抽屉是否展开。 */
const open = ref(false)
/** 根节点，用于判断焦点是否还在抽屉内。 */
const rootRef = ref(null)
/** 列表容器，用于切换账户后回到顶部。 */
const listRef = ref(null)
/** 当前时间戳，供相对时间按分钟刷新。 */
const now = ref(Date.now())
/** 收起计时器。 */
let closeTimer = 0
/** 相对时间刷新计时器。 */
let clockTimer = 0
/** 翻页是否已就绪，避免滚动到底部时连续触发 load-more。 */
let loadMoreArmed = true

/** 当前账户；找不到时退回第一个，避免界面上没有可显示的名称。 */
const activeAccount = computed(
  () => props.accounts.find((item) => item?.id === props.activeAccountId) || props.accounts[0] || null
)
/** 单账户时显示的名称。 */
const activeAccountLabel = computed(
  () => activeAccount.value?.label || activeAccount.value?.botName || '未连接账户'
)
/** 首次加载且没有缓存数据时才显示骨架，翻页时保留已有列表。 */
const showSkeleton = computed(() => props.loading && props.pages.length === 0)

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

/** 页面相对时间。 */
function timeOf(page) {
  return relativeTime(page?.editedAt)
}

/** 悬停提示用的完整时间。 */
function absoluteTime(page) {
  const stamp = Date.parse(String(page?.editedAt || ''))
  if (!stamp || Number.isNaN(stamp)) return ''
  return new Date(stamp).toLocaleString('zh-CN', { hour12: false })
}

/** 分段按钮文案：优先账户名，取不到时用序号。 */
function segmentLabel(account, index) {
  const text = String(account?.label || account?.botName || '').trim()
  return text || `账户 ${index + 1}`
}

/** 清除收起计时器。 */
function clearCloseTimer() {
  if (!closeTimer) return
  window.clearTimeout(closeTimer)
  closeTimer = 0
}

/** 切换展开状态，并同步通知父组件。 */
function setOpen(next) {
  const value = Boolean(next)
  if (open.value === value) return
  open.value = value
  clearCloseTimer()
  if (value) {
    loadMoreArmed = true
    now.value = Date.now()
  }
  emit('toggle', value)
}

/** 把手点击或键盘 Enter / Space（button 原生行为）切换。 */
function toggle() {
  setOpen(!open.value)
}

/** 鼠标移入把手或面板：取消收起并展开。 */
function onEnter() {
  clearCloseTimer()
  if (!open.value) setOpen(true)
}

/** 鼠标移出：延迟收起，焦点仍在抽屉内时先不关。 */
function scheduleClose() {
  clearCloseTimer()
  closeTimer = window.setTimeout(() => {
    closeTimer = 0
    if (rootRef.value?.contains(document.activeElement)) return
    setOpen(false)
  }, CLOSE_DELAY)
}

/** 鼠标移出把手或面板。 */
function onLeave() {
  if (!open.value) return
  scheduleClose()
}

/** 焦点进入抽屉：取消待执行的收起。 */
function onFocusIn() {
  clearCloseTimer()
}

/** 焦点离开抽屉：按同样的延迟收起，避免键盘操作被鼠标打断。 */
function onFocusOut(event) {
  if (!open.value) return
  if (rootRef.value?.contains(event.relatedTarget)) return
  scheduleClose()
}

/** 切换账户：只上报 id，由父组件重新加载页面。 */
function switchAccount(account) {
  if (!account?.id || account.id === props.activeAccountId) return
  emit('switch-account', account.id)
}

/** 打开页面。 */
function openPage(page) {
  emit('open-page', page)
}

/** 列表滚动到底部附近时请求下一页。 */
function onListScroll() {
  if (!props.hasMore || props.loading) return
  const el = listRef.value
  if (!el) return
  const remain = el.scrollHeight - el.scrollTop - el.clientHeight
  if (remain > 48) {
    loadMoreArmed = true
    return
  }
  if (!loadMoreArmed) return
  loadMoreArmed = false
  emit('load-more')
}

/** 重新拉取页面列表：由父组件发起请求，这里只上报意图。 */
function refresh() {
  if (props.loading) return
  loadMoreArmed = true
  emit('refresh')
}

/** Esc 收起抽屉；输入法组合期间不处理。 */
function onKeydown(event) {
  if (!props.visible || !open.value) return
  if (event.isComposing || event.key !== 'Escape') return
  event.preventDefault()
  setOpen(false)
}

/** 切换账户后把列表回到顶部，避免残留上一个账户的滚动位置。 */
watch(
  () => props.activeAccountId,
  () => {
    loadMoreArmed = true
    nextTick(() => {
      if (listRef.value) listRef.value.scrollTop = 0
    })
  }
)

/** 不可见时静默复位，父组件已经负责外层显隐，这里不再发 toggle。 */
watch(
  () => props.visible,
  (visible) => {
    if (visible) return
    clearCloseTimer()
    open.value = false
    loadMoreArmed = true
  }
)

/** 供父组件在打开页面后主动收起。 */
function close() {
  setOpen(false)
}

defineExpose({ close })

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  clockTimer = window.setInterval(() => {
    now.value = Date.now()
  }, 60 * 1000)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  clearCloseTimer()
  if (clockTimer) window.clearInterval(clockTimer)
  clockTimer = 0
})
</script>

<template>
  <div
    v-if="visible"
    ref="rootRef"
    class="nd"
    :class="{ 'is-open': open }"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <!-- 左侧把手：贴边小舌。外层按钮是矩形命中区（整块可触发），
         圆角与配色由内层 .nd__tab 绘制，避免圆角把角落的悬停区域裁掉。
         常驻显示 Notion 图标 + 箭头，让「这里能点」一眼可见。 -->
    <button
      class="nd__handle"
      type="button"
      aria-controls="nd-panel"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-label="open ? '收起 Notion 页面' : '展开 Notion 页面'"
      :title="open ? '收起 Notion 页面' : '展开 Notion 页面'"
      @mouseenter="onEnter"
      @mouseleave="onLeave"
      @click="toggle"
    >
      <span class="nd__tab" aria-hidden="true">
        <Icon name="notion" :size="13" class="nd__tab-logo" />
        <Icon name="chevron" :size="11" class="nd__tab-arrow" />
      </span>
    </button>

    <Transition name="nd-slide">
      <aside
        v-if="open"
        id="nd-panel"
        class="nd__panel"
        role="complementary"
        aria-label="Notion 页面"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
      >
        <header class="nd__head">
          <div class="nd__head-row">
            <span class="nd__head-title">Notion</span>
            <span class="nd__account" :title="activeAccountLabel">{{ activeAccountLabel }}</span>
            <!-- 不用 disabled：按钮一旦禁用就不再接收指针事件，抽屉会误判鼠标移出而自动收起。 -->
            <button
              class="nd__refresh"
              :class="{ 'is-busy': loading }"
              type="button"
              :aria-disabled="loading ? 'true' : 'false'"
              title="重新拉取页面列表"
              aria-label="重新拉取页面列表"
              @click="refresh"
            >
              <Icon name="refresh" :size="12" />
            </button>
          </div>

          <!-- 多个账户时用首字分段切换；只有一个账户时只显示名称。 -->
          <div v-if="accounts.length > 1" class="nd__seg" role="group" aria-label="切换账户">
            <button
              v-for="(account, index) in accounts"
              :key="account.id"
              class="nd__seg-btn"
              :class="{ 'is-active': account.id === activeAccountId }"
              type="button"
              :title="account.label || account.botName || `账户 ${index + 1}`"
              :aria-label="`切换到 ${account.label || account.botName || `账户 ${index + 1}`}`"
              :aria-pressed="account.id === activeAccountId ? 'true' : 'false'"
              @click="switchAccount(account)"
            >
              {{ segmentLabel(account, index) }}
            </button>
          </div>

          <!-- 错误提示条：浅红底、单行起。 -->
          <div v-if="error" class="nd__error" role="alert">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3 2.8 20h18.4z" />
              <path d="M12 9v5M12 17.5h.01" />
            </svg>
            <span>{{ error }}</span>
          </div>
        </header>

        <div ref="listRef" class="nd__list" :aria-busy="loading ? 'true' : 'false'" @scroll.passive="onListScroll">
          <div v-if="showSkeleton" class="nd__skeleton">
            <span class="nd__sr">正在加载…</span>
            <div v-for="n in 4" :key="n" class="nd__sk-row" aria-hidden="true">
              <span class="nd__sk-icon"></span>
              <span class="nd__sk-lines">
                <span class="nd__sk-line"></span>
                <span class="nd__sk-line nd__sk-line--short"></span>
              </span>
            </div>
          </div>

          <template v-else>
            <div v-if="pages.length" class="nd__list-head">
              <span>全部页面</span>
              <span class="nd__count">{{ pages.length }}{{ hasMore ? '+' : '' }}</span>
            </div>

            <ul v-if="pages.length" class="nd__items">
              <li
                v-for="(page, index) in pages"
                :key="page.id || page.url || index"
                class="nd__item"
              >
                <button class="nd__page" type="button" :title="titleOf(page)" @click="openPage(page)">
                  <span v-if="page.icon" class="nd__icon" aria-hidden="true">{{ page.icon }}</span>
                  <span v-else class="nd__icon nd__icon--blank" aria-hidden="true"></span>
                  <span class="nd__page-text">
                    <span class="nd__page-title">{{ titleOf(page) }}</span>
                    <span v-if="timeOf(page)" class="nd__page-meta" :title="absoluteTime(page)">
                      {{ timeOf(page) }}
                    </span>
                  </span>
                </button>
              </li>
            </ul>

            <p v-else class="nd__empty">这个账户下还没有页面，检查是否在 Notion 里共享给了集成</p>

            <div v-if="hasMore" class="nd__more">
              <span v-if="loading" class="nd__more-loading">正在加载…</span>
              <button v-else class="nd__more-btn" type="button" @click="emit('load-more')">
                加载更多
              </button>
            </div>
          </template>
        </div>

        <footer class="nd__foot">
          <button class="nd__btn" type="button" @click="emit('manage')">管理账户</button>
          <button class="nd__btn nd__btn--primary" type="button" @click="emit('create-page')">
            <Icon name="plus" :size="13" />
            新建页面
          </button>
        </footer>
      </aside>
    </Transition>
  </div>
</template>

<style scoped>
/* 根节点是常驻占位条，排在 .tzmd__body 最左侧：
 * 它只负责给把手留出位置并让大纲/编辑区右移，展开的面板相对它绝对定位、向右浮出。
 * 宽度与 .nd__handle 保持一致，避免把手盖住正文。
 */
.nd {
  position: relative;
  flex: 0 0 24px;
  width: 24px;
  align-self: stretch;
  background: transparent;
  z-index: 32;
}

/* 把手：竖直居中的贴边小舌，整块都是触发区。
 * 外层 button 保持矩形，内层 .nd__tab 负责左侧直角、右侧圆角的视觉。
 * 常驻态就要有足够对比度：16px 白底 + 灰箭头在浅色面板上几乎看不见。
 */

.nd__handle {
  position: absolute;
  top: 50%;
  left: 0;
  z-index: 2;
  width: 24px;
  height: 84px;
  padding: 0;
  border: none;
  background: transparent;
  transform: translateY(-50%);
  cursor: pointer;
}

.nd__tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 100%;
  height: 100%;
  border: 1px solid var(--accent-line);
  border-left: none;
  border-radius: 0 9px 9px 0;
  background: var(--accent-soft);
  color: var(--accent);
  box-shadow: 1px 0 6px rgba(15, 17, 21, 0.07);
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease,
    box-shadow 120ms ease;
}

/* 图标与箭头始终可见，悬停时整体加深而不是靠变色才被发现。 */
.nd__tab-logo {
  opacity: 0.9;
}

.nd__tab-arrow {
  opacity: 0.75;
  transition: transform 160ms ease;
}

.nd__handle:hover .nd__tab,
.nd__handle:focus-visible .nd__tab,
.nd.is-open .nd__tab {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--surface);
  box-shadow: 1px 0 10px rgba(15, 17, 21, 0.14);
}

/* 展开后把手贴到面板右边缘：既不被面板盖住，又成为明确的「收起」按钮。
 * 不能直接隐藏——隐藏后指针离开把手会触发 scheduleClose，
 * 面板刚展开就被自己关掉。 */
.nd.is-open .nd__handle {
  left: 260px;
  z-index: 3;
}

/* 展开态贴着面板，右圆角改成对称圆角更自然。 */
.nd.is-open .nd__tab {
  border-radius: 9px;
  border-left: 1px solid var(--accent);
  box-shadow: 2px 0 10px rgba(15, 17, 21, 0.14);
}

.nd__handle:hover .nd__tab-logo,
.nd__handle:hover .nd__tab-arrow,
.nd.is-open .nd__tab-logo,
.nd.is-open .nd__tab-arrow {
  opacity: 1;
}

.nd__handle:focus-visible {
  outline: none;
}

.nd__handle:focus-visible .nd__tab {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

/* 展开后箭头反向，提示「收起」。只转箭头，Notion 图标保持正向。 */
.nd.is-open .nd__tab-arrow {
  transform: rotate(180deg);
}

/* 抽屉面板：绝对定位浮在编辑区上，260px 宽。 */

.nd__panel {
  position: absolute;
  top: 12px;
  bottom: 12px;
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: 260px;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-left: none;
  border-radius: 0 12px 12px 0;
  box-shadow: var(--shadow-pop);
  overflow: hidden;
}

.nd__head {
  flex: none;
  padding: 12px 12px 10px;
  border-bottom: 1px solid var(--sep-soft);
}

.nd__head-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nd__head-title {
  flex: none;
  color: var(--text);
  font-size: 12px;
  font-weight: 650;
  letter-spacing: 0.02em;
}

.nd__account {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--text-3);
  font-size: 11px;
  text-align: right;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 刷新按钮：图标式，加载中旋转并禁用。 */

.nd__refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex: none;
  padding: 0;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  transition: background-color 90ms ease, color 90ms ease;
}

.nd__refresh:hover {
  background: var(--hover);
  color: var(--text);
}

.nd__refresh.is-busy {
  cursor: default;
  opacity: 0.55;
}

.nd__refresh.is-busy :deep(svg) {
  animation: nd-spin 800ms linear infinite;
}

@keyframes nd-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 账户分段控件 */

.nd__seg {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.nd__seg-btn {
  max-width: 100%;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--sep);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text-2);
  font-size: 11px;
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 90ms ease, border-color 90ms ease, color 90ms ease;
}

.nd__seg-btn:hover {
  background: var(--hover);
  color: var(--text);
}

.nd__seg-btn.is-active {
  border-color: var(--accent-line);
  background: var(--accent-soft);
  color: var(--accent);
}

/* 错误条 */

.nd__error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 11px;
  line-height: 1.5;
}

.nd__error svg {
  flex: none;
  margin-top: 1px;
}

/* 列表 */

.nd__list {
  flex: 1;
  min-height: 0;
  padding: 6px 6px 8px;
  overflow-y: auto;
}

.nd__list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 6px 6px;
  color: var(--text-3);
  font-size: 10.5px;
  letter-spacing: 0.05em;
}

.nd__count {
  font-variant-numeric: tabular-nums;
}

.nd__items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.nd__item {
  border-radius: 7px;
}

.nd__item:hover {
  background: var(--hover);
}

.nd__page {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-width: 0;
  padding: 6px;
  border: none;
  border-radius: 7px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.nd__page-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.nd__page-title {
  overflow: hidden;
  color: var(--text);
  font-size: 12px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nd__page-meta {
  color: var(--text-3);
  font-size: 10px;
}

.nd__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 6px;
  background: var(--surface-sunken);
  font-size: 14px;
  line-height: 1;
}

.nd__icon--blank {
  background: var(--surface-2);
  border: 1px solid var(--sep-soft);
}

.nd__empty {
  margin: 0;
  padding: 30px 14px;
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.7;
  text-align: center;
}

/* 骨架：与 NotionDialog 保持同一套视觉。 */

.nd__skeleton {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0;
}

.nd__sk-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px;
}

.nd__sk-icon {
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 6px;
  background: var(--surface-sunken);
}

.nd__sk-lines {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
}

.nd__sk-line {
  height: 10px;
  border-radius: 4px;
  background: var(--surface-sunken);
}

.nd__sk-line--short {
  width: 32%;
  height: 8px;
}

.nd__sr {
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

/* 翻页 */

.nd__more {
  padding: 6px 4px 2px;
  text-align: center;
}

.nd__more-btn {
  width: 100%;
  height: 26px;
  border: 1px solid var(--sep);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.nd__more-btn:hover {
  background: var(--hover);
  color: var(--text);
}

.nd__more-loading {
  color: var(--text-3);
  font-size: 11px;
}

/* 底部操作 */

.nd__foot {
  display: flex;
  flex: none;
  gap: 6px;
  padding: 10px 12px;
  border-top: 1px solid var(--sep-soft);
}

.nd__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--sep);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text-2);
  font-size: 11.5px;
  white-space: nowrap;
  cursor: pointer;
}

.nd__btn:hover {
  background: var(--hover);
  color: var(--text);
}

.nd__btn--primary {
  flex: 1;
  border-color: transparent;
  background: var(--accent);
  color: var(--surface);
  font-weight: 550;
}

.nd__btn--primary:hover {
  background: var(--accent);
  color: var(--surface);
  filter: brightness(1.06);
}

/* 键盘焦点统一用 accent，内缩避免影响布局。 */
.nd__seg-btn:focus-visible,
.nd__page:focus-visible,
.nd__more-btn:focus-visible,
.nd__refresh:focus-visible,
.nd__btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

/* 160ms ease 滑入滑出。 */
.nd-slide-enter-active,
.nd-slide-leave-active {
  transition: transform 160ms ease, opacity 160ms ease;
}

.nd-slide-enter-from,
.nd-slide-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}
</style>
