<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { describeHost, isDevPort } from '../lib/ports.js'
import { dirname, getFileIcon, openPath } from '../lib/bridge.js'
import { formatBytes, formatClock, formatPercent, formatRelative, hueFromText } from '../lib/format.js'

const props = defineProps({
  /** 要展示的记录。 */
  entry: { type: Object, required: true },
  /** 同一进程的其他监听记录。 */
  processEntries: { type: Array, default: () => [] },
  /** 宿主 API。 */
  api: { type: Object, default: null },
  /** 是否支持结束进程。 */
  canKill: { type: Boolean, default: false }
})

const emit = defineEmits(['release', 'close'])

const icon = ref('')
const iconLoading = ref(false)
const revealState = ref('')
let revealTimer = null

/** 进程头像色相。 */
const hue = computed(() => hueFromText(props.entry.processName))

/** 是否可完整展开命令行。 */
const hasCommand = computed(() => Boolean(props.entry.command))

/** 可定位的目录。 */
const commandDir = computed(() => dirname(props.entry.command))

/** 加载可执行文件图标。 */
async function loadIcon() {
  if (icon.value || iconLoading.value || !props.entry.command) return
  iconLoading.value = true
  try {
    icon.value = await getFileIcon(props.api, props.entry.command, 48)
  } finally {
    iconLoading.value = false
  }
}

/**
 * 打开程序所在目录。
 * 这里只传目录：shellOpenPath 对可执行文件会直接启动它，不能拿程序路径去「定位」。
 */
async function reveal() {
  const directory = commandDir.value
  if (!directory) return
  revealState.value = 'opening'
  const ok = await openPath(props.api, directory)
  revealState.value = ok ? 'done' : 'failed'
  if (revealTimer) clearTimeout(revealTimer)
  revealTimer = setTimeout(() => {
    revealState.value = ''
  }, 2400)
}

/** 允许释放。 */
const canRelease = computed(() => {
  return props.canKill && !props.entry.protected && Number.isInteger(props.entry.pid) && props.entry.pid > 0
})

onBeforeUnmount(() => {
  if (revealTimer) clearTimeout(revealTimer)
})
</script>

<template>
  <aside class="drawer" role="dialog" aria-modal="false" aria-label="端口详情">
    <header class="drawer-head">
      <span class="drawer-avatar" :style="{ '--hue': hue }" aria-hidden="true">
        <img v-if="icon" :src="icon" alt="" @load="icon = icon" />
        <template v-else>{{ (entry.processName || '?').slice(0, 1).toUpperCase() }}</template>
      </span>
      <div class="drawer-title">
        <h2 :title="entry.processName">{{ entry.processName }}</h2>
        <p>PID {{ entry.pid ?? '未知' }}</p>
      </div>
      <button type="button" class="drawer-close" aria-label="关闭详情" @click="emit('close')">×</button>
    </header>

    <div class="drawer-body">
      <dl class="facts">
        <div><dt>端口</dt><dd class="mono">{{ entry.port }}</dd></div>
        <div><dt>协议</dt><dd>{{ entry.protocol }}</dd></div>
        <div><dt>监听地址</dt><dd class="mono" :title="entry.host">{{ entry.host }}</dd></div>
        <div><dt>访问范围</dt><dd :class="{ warning: entry.wildcard }">{{ describeHost(entry.host) }}</dd></div>
        <div><dt>CPU</dt><dd>{{ formatPercent(entry.cpu) }}</dd></div>
        <div><dt>内存</dt><dd>{{ formatBytes(entry.memory) }}</dd></div>
        <div><dt>启动时间</dt><dd>{{ entry.startedAt ? `${formatClock(entry.startedAt)} · ${formatRelative(entry.startedAt)}` : '—' }}</dd></div>
        <div><dt>状态</dt><dd>{{ entry.status || (entry.protected ? '系统进程' : '运行中') }}</dd></div>
      </dl>

      <section class="block">
        <h3>程序路径</h3>
        <p v-if="hasCommand" class="command">{{ entry.command }}</p>
        <p v-else class="muted">宿主没有返回可执行文件路径。</p>
        <div v-if="hasCommand" class="block-actions">
          <button type="button" class="link-btn" @click="loadIcon">
            {{ iconLoading ? '读取图标…' : icon ? '已读取图标' : '读取文件图标' }}
          </button>
          <button v-if="commandDir" type="button" class="link-btn" @click="reveal">
            {{ revealState === 'opening' ? '正在打开…' : revealState === 'failed' ? '打开失败' : revealState === 'done' ? '已打开' : '打开所在目录' }}
          </button>
        </div>
      </section>

      <section v-if="processEntries.length" class="block">
        <h3>该进程的其他监听</h3>
        <ul class="sibling-list">
          <li v-for="item in processEntries" :key="item.key">
            <span class="mono">{{ item.port }}/{{ item.protocol }}</span>
            <span class="sibling-host" :title="item.host">{{ item.host }}</span>
            <span v-if="isDevPort(item.port)" class="sibling-tag">开发端口</span>
          </li>
        </ul>
      </section>

      <p v-if="entry.protected" class="notice notice-warning">
        系统进程受保护，释放可能导致系统异常，插件不允许直接结束。
      </p>
      <p v-else-if="!canKill" class="notice">
        当前宿主未开放结束进程能力，只能查看端口信息。
      </p>
    </div>

    <footer class="drawer-actions">
      <button type="button" class="btn btn-ghost" @click="emit('close')">关闭</button>
      <button
        type="button"
        class="btn btn-danger"
        :disabled="!canRelease"
        @click="emit('release', entry)"
      >
        释放该端口
      </button>
    </footer>
  </aside>
</template>

<style scoped>
.drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  width: min(380px, 92vw);
  border-left: 1px solid #e9ebee;
  background: #ffffff;
  box-shadow: -12px 0 36px rgba(16, 24, 40, 0.12);
  animation: slide-in 0.18s ease-out;
}

@keyframes slide-in {
  from { transform: translateX(16px); opacity: 0.4; }
  to { transform: translateX(0); opacity: 1; }
}

.drawer-head {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 16px 16px 14px;
  border-bottom: 1px solid #f0f1f3;
}

.drawer-avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: 11px;
  color: hsl(var(--hue) 52% 32%);
  background: hsl(var(--hue) 76% 93%);
  font-size: 15px;
  font-weight: 650;
}

.drawer-avatar img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.drawer-title {
  flex: 1;
  min-width: 0;
}

.drawer-title h2 {
  overflow: hidden;
  margin: 0;
  color: #101828;
  font-size: 14px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-title p {
  margin: 2px 0 0;
  color: #98a2b3;
  font-size: 11.5px;
}

.drawer-close {
  flex: none;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  color: #98a2b3;
  background: transparent;
  font-size: 19px;
  line-height: 1;
  cursor: pointer;
}

.drawer-close:hover {
  color: #475467;
  background: #f4f5f7;
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 14px 16px 16px;
}

.facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 14px;
  margin: 0;
}

.facts dt {
  color: #98a2b3;
  font-size: 11px;
}

.facts dd {
  margin: 2px 0 0;
  overflow: hidden;
  color: #344054;
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.facts dd.warning {
  color: #b54708;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11.5px !important;
}

.block {
  margin-top: 18px;
}

.block h3 {
  margin: 0 0 7px;
  color: #1d2939;
  font-size: 12px;
  font-weight: 600;
}

.command {
  margin: 0;
  padding: 8px 10px;
  border-radius: 8px;
  color: #475467;
  background: #f8f9fa;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  line-height: 1.6;
  word-break: break-all;
}

.muted {
  margin: 0;
  color: #98a2b3;
  font-size: 12px;
}

.block-actions {
  display: flex;
  gap: 12px;
  margin-top: 7px;
}

.link-btn {
  padding: 0;
  border: 0;
  color: #175cd3;
  background: transparent;
  font-size: 11.5px;
  cursor: pointer;
}

.link-btn:hover {
  text-decoration: underline;
}

.sibling-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.sibling-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 9px;
  border-radius: 7px;
  background: #f9fafb;
  font-size: 11.5px;
}

.sibling-list li + li {
  margin-top: 5px;
}

.sibling-host {
  flex: 1;
  overflow: hidden;
  color: #667085;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sibling-tag {
  color: #175cd3;
  font-size: 10px;
}

.notice {
  margin: 18px 0 0;
  padding: 9px 11px;
  border-radius: 8px;
  color: #667085;
  background: #f8f9fa;
  font-size: 11.5px;
  line-height: 1.65;
}

.notice-warning {
  color: #93370d;
  background: #fffaeb;
}

.drawer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px 14px;
  border-top: 1px solid #f0f1f3;
}

.btn {
  min-height: 32px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 550;
  cursor: pointer;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.btn-ghost {
  color: #475467;
  border-color: #e4e7ec;
  background: #ffffff;
}

.btn-ghost:hover {
  background: #f9fafb;
}

.btn-danger {
  color: #ffffff;
  background: #d92d20;
}

.btn-danger:not(:disabled):hover {
  background: #b42318;
}
</style>
