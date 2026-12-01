<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { describeHost, isDevPort } from '../lib/ports.js'
import { formatBytes, formatPercent, hueFromText } from '../lib/format.js'

const props = defineProps({
  /** 待释放的记录。 */
  entry: { type: Object, required: true },
  /** 同端口的其他监听记录，用于提示会一并消失的服务。 */
  siblings: { type: Array, default: () => [] },
  /** 正在执行释放。 */
  busy: { type: Boolean, default: false },
  /** 最近一次失败信息。 */
  error: { type: String, default: '' }
})

const emit = defineEmits(['cancel', 'confirm'])

const panel = ref(null)

/** 是否为受保护进程，需要额外确认。 */
const isProtected = computed(() => Boolean(props.entry.protected || props.entry.pid === 0))

/** 同进程占用的其他端口，结束进程后会一起释放。 */
const affected = computed(() => {
  const pid = props.entry.pid
  if (pid === null) return []
  return props.siblings.filter((item) => item.pid === pid && item.key !== props.entry.key)
})

/** 进程头像色相。 */
const hue = computed(() => hueFromText(props.entry.processName))

/** 展示用的端口标题。 */
const portTitle = computed(() => props.entry.port ?? '未知')

onMounted(async () => {
  await nextTick()
  panel.value?.focus()
})
</script>

<template>
  <div class="release-mask" role="presentation" @mousedown.self="!busy && emit('cancel')" @keydown.esc="!busy && emit('cancel')">
    <section
      ref="panel"
      class="release-panel"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="release-title"
      tabindex="-1"
    >
      <header class="release-head">
        <div class="release-avatar" :style="{ '--hue': hue }" aria-hidden="true">
          {{ (entry.processName || '?').slice(0, 1).toUpperCase() }}
        </div>
        <div class="release-heading">
          <h2 id="release-title">释放端口 {{ portTitle }}</h2>
          <p>{{ entry.protocol }} · {{ describeHost(entry.host) }}</p>
        </div>
      </header>

      <dl class="release-grid">
        <div>
          <dt>进程</dt>
          <dd :title="entry.processName">{{ entry.processName }}</dd>
        </div>
        <div>
          <dt>PID</dt>
          <dd>{{ entry.pid ?? '—' }}</dd>
        </div>
        <div>
          <dt>CPU</dt>
          <dd>{{ formatPercent(entry.cpu) }}</dd>
        </div>
        <div>
          <dt>内存</dt>
          <dd>{{ formatBytes(entry.memory) }}</dd>
        </div>
      </dl>

      <p v-if="entry.command" class="release-path" :title="entry.command">{{ entry.command }}</p>

      <p v-if="isProtected" class="release-warning release-warning--strong">
        这是系统进程或受保护进程，结束它可能导致系统功能异常，插件不允许释放，请在系统服务中处理。
      </p>
      <p v-else class="release-warning">
        结束进程会让它正在处理的所有连接立即中断，未保存的数据可能丢失。请确认该进程可以重启。
      </p>

      <p v-if="affected.length" class="release-affected">
        该进程还占用了
        <strong>{{ affected.map((item) => `${item.port}/${item.protocol}`).join('、') }}</strong>
        ，一并释放。
      </p>

      <p v-if="isDevPort(entry.port)" class="release-hint">
        {{ entry.port }} 是常见开发端口，若是你的本地开发服务，下次启动前可以换一个端口。
      </p>

      <p v-if="error" class="release-error" role="alert">{{ error }}</p>

      <div class="release-actions">
        <button type="button" class="btn btn-ghost" :disabled="busy" @click="emit('cancel')">
          {{ isProtected ? '知道了' : '取消' }}
        </button>
        <button
          v-if="!isProtected"
          type="button"
          class="btn btn-danger"
          :disabled="busy"
          @click="emit('confirm', { force: true })"
        >
          <span v-if="busy" class="spinner" aria-hidden="true" />
          {{ busy ? '正在结束…' : '结束进程并释放' }}
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.release-mask {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(12, 14, 17, 0.52);
  backdrop-filter: blur(3px);
}

.release-panel {
  width: min(440px, 100%);
  padding: 22px 22px 18px;
  border: 1px solid #e6e8eb;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 24px 64px rgba(16, 24, 40, 0.24);
  outline: none;
}

.release-head {
  display: flex;
  gap: 12px;
  align-items: center;
}

.release-avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  color: hsl(var(--hue) 52% 32%);
  background: hsl(var(--hue) 76% 93%);
  font-size: 17px;
  font-weight: 700;
}

.release-heading {
  min-width: 0;
}

.release-heading h2 {
  margin: 0;
  color: #101828;
  font-size: 16px;
  font-weight: 650;
}

.release-heading p {
  margin: 3px 0 0;
  color: #667085;
  font-size: 12px;
}

.release-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 16px 0 0;
  padding: 12px;
  border-radius: 11px;
  background: #f7f8fa;
}

.release-grid div {
  min-width: 0;
}

.release-grid dt {
  color: #98a2b3;
  font-size: 11px;
}

.release-grid dd {
  overflow: hidden;
  margin: 3px 0 0;
  color: #1d2939;
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.release-path {
  overflow: hidden;
  margin: 10px 0 0;
  padding: 7px 9px;
  border-radius: 7px;
  color: #475467;
  background: #f9fafb;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.release-warning,
.release-affected,
.release-hint {
  margin: 12px 0 0;
  color: #475467;
  font-size: 12px;
  line-height: 1.65;
}

.release-warning--strong {
  padding: 8px 10px;
  border: 1px solid #fedf89;
  border-radius: 8px;
  color: #93370d;
  background: #fffaeb;
}

.release-affected strong {
  color: #b42318;
}

.release-hint {
  color: #667085;
}

.release-error {
  margin: 12px 0 0;
  padding: 8px 10px;
  border: 1px solid #fecdca;
  border-radius: 8px;
  color: #b42318;
  background: #fef3f2;
  font-size: 12px;
  line-height: 1.6;
}

.release-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 15px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 550;
  cursor: pointer;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.btn-ghost {
  color: #475467;
  border-color: #e4e7ec;
  background: #ffffff;
}

.btn-ghost:not(:disabled):hover {
  background: #f9fafb;
}

.btn-danger {
  color: #ffffff;
  background: #d92d20;
}

.btn-danger:not(:disabled):hover {
  background: #b42318;
}

.spinner {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
