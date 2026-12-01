<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { analyzePorts, describeAnalysisError } from '../lib/analysis.js'
import { copyText } from '../lib/bridge.js'

const props = defineProps({
  /** 宿主 API。 */
  api: { type: Object, default: null },
  /** 参与分析的条目。 */
  entries: { type: Array, default: () => [] },
  /** 当前搜索关键词，一并交给模型。 */
  keyword: { type: String, default: '' },
  /** 本地规则命中的问题。 */
  findings: { type: Array, default: () => [] },
  /** 是否支持 AI。 */
  available: { type: Boolean, default: true }
})

const emit = defineEmits(['close'])

const answer = ref('')
const status = ref('idle')
const errorText = ref('')
const copied = ref(false)
const output = ref(null)
let request = null
let copyTimer = null

/** 是否正在分析。 */
const running = computed(() => status.value === 'running')

/** 是否已拿到结果。 */
const done = computed(() => status.value === 'done' && Boolean(answer.value.trim()))

/** 按端口分组的问题摘要，避免把同一风险重复列多次。 */
const riskRows = computed(() => {
  return props.findings.map((finding) => ({
    ...finding,
    portText: [...new Set(finding.ports)].sort((a, b) => a - b).join('、')
  }))
})

/** 开始分析，等价于用户点击「重新分析」。 */
async function start() {
  if (running.value) return
  answer.value = ''
  errorText.value = ''
  copied.value = false
  status.value = 'running'

  if (!props.available) {
    status.value = 'error'
    errorText.value = '宿主未开放 AI 能力（ai:chat），当前只能查看下方本地规则分析。'
    return
  }

  request = analyzePorts(props.api, props.entries, {
    keyword: props.keyword,
    onDelta: (delta) => {
      answer.value += delta
      scrollToBottom()
    }
  })

  try {
    const result = await request.promise
    answer.value = result.content || answer.value
    status.value = 'done'
  } catch (error) {
    if (error?.name === 'AbortError' || error?.code === 'AbortError') {
      status.value = answer.value ? 'done' : 'idle'
      return
    }
    status.value = 'error'
    errorText.value = describeAnalysisError(error)
  } finally {
    request = null
  }
}

/** 停止分析。 */
function stop() {
  request?.abort()
}

/** 复制分析结果。 */
async function copyAnswer() {
  if (!answer.value) return
  const ok = await copyText(props.api, answer.value)
  copied.value = ok
  if (!ok) return
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 1600)
}

/** 滚动到底部，流式输出时保持可见。 */
function scrollToBottom() {
  nextTick(() => {
    const element = output.value
    if (element) element.scrollTop = element.scrollHeight
  })
}

/** 处理键盘事件：Esc 关闭。 */
function onKeydown(event) {
  if (event.key === 'Escape') {
    stop()
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  start()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (copyTimer) clearTimeout(copyTimer)
  request?.abort()
})
</script>

<template>
  <div class="ai-mask" role="presentation" @mousedown.self="emit('close')">
    <section class="ai-panel" role="dialog" aria-modal="true" aria-labelledby="ai-title">
      <header class="ai-head">
        <div class="ai-title">
          <span class="ai-mark" aria-hidden="true">AI</span>
          <div>
            <h2 id="ai-title">端口智能分析</h2>
            <p>基于当前 {{ entries.length }} 条监听记录给出风险与处理建议</p>
          </div>
        </div>
        <button type="button" class="ai-close" aria-label="关闭" @click="emit('close')">×</button>
      </header>

      <div class="ai-body">
        <section v-if="riskRows.length" class="risk-block">
          <h3>本地规则命中</h3>
          <ul>
            <li v-for="row in riskRows" :key="row.id" :class="`level-${row.level}`">
              <span class="risk-dot" aria-hidden="true" />
              <div>
                <strong>{{ row.title }}</strong>
                <span class="risk-ports">{{ row.portText }}</span>
                <p>{{ row.detail }}</p>
              </div>
            </li>
          </ul>
        </section>

        <section class="answer-block">
          <h3>
            AI 建议
            <span v-if="running" class="typing"><i /><i /><i /></span>
          </h3>
          <div v-if="status === 'error'" class="ai-error" role="alert">{{ errorText }}</div>
          <div v-else-if="!answer && running" class="ai-loading">
            正在整理端口列表并请求模型…
          </div>
          <div v-else-if="!answer" class="ai-empty">还没有分析结果。</div>
          <div v-else ref="output" class="ai-answer">{{ answer }}</div>
        </section>

        <p class="ai-disclaimer">分析由 AI 生成，结束进程前请自行确认目标进程可以安全重启。</p>
      </div>

      <footer class="ai-actions">
        <button v-if="running" type="button" class="btn btn-ghost" @click="stop">停止</button>
        <button v-else type="button" class="btn btn-ghost" @click="start">重新分析</button>
        <button type="button" class="btn btn-ghost" :disabled="!answer" @click="copyAnswer">
          {{ copied ? '已复制' : '复制结果' }}
        </button>
        <button type="button" class="btn btn-primary" @click="emit('close')">
          {{ done ? '完成' : '关闭' }}
        </button>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.ai-mask {
  position: fixed;
  inset: 0;
  z-index: 55;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(12, 14, 17, 0.5);
  backdrop-filter: blur(3px);
}

.ai-panel {
  display: flex;
  flex-direction: column;
  width: min(620px, 100%);
  max-height: min(640px, calc(100vh - 48px));
  overflow: hidden;
  border: 1px solid #e6e8eb;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 24px 64px rgba(16, 24, 40, 0.24);
}

.ai-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid #f0f1f3;
}

.ai-title {
  display: flex;
  gap: 11px;
  align-items: center;
}

.ai-mark {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #ffffff;
  background: linear-gradient(140deg, #2f6bff, #7a4dff);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.ai-title h2 {
  margin: 0;
  color: #101828;
  font-size: 15px;
  font-weight: 650;
}

.ai-title p {
  margin: 3px 0 0;
  color: #667085;
  font-size: 12px;
}

.ai-close {
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  color: #98a2b3;
  background: transparent;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.ai-close:hover {
  color: #475467;
  background: #f4f5f7;
}

.ai-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 16px 20px;
}

.ai-body h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
  color: #1d2939;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.risk-block ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.risk-block li {
  display: flex;
  gap: 9px;
  padding: 9px 11px;
  border: 1px solid #eef0f2;
  border-radius: 9px;
  background: #fafbfc;
}

.risk-block li + li {
  margin-top: 7px;
}

.risk-dot {
  flex: none;
  width: 7px;
  height: 7px;
  margin-top: 5px;
  border-radius: 50%;
  background: #98a2b3;
}

.level-high .risk-dot {
  background: #d92d20;
}

.level-medium .risk-dot {
  background: #f79009;
}

.level-low .risk-dot {
  background: #667085;
}

.risk-block li div {
  min-width: 0;
}

.risk-block strong {
  color: #1d2939;
  font-size: 12.5px;
  font-weight: 600;
}

.risk-ports {
  margin-left: 7px;
  color: #b42318;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
}

.risk-block p {
  margin: 3px 0 0;
  color: #667085;
  font-size: 12px;
  line-height: 1.6;
}

.answer-block {
  margin-top: 18px;
}

.ai-answer {
  max-height: 300px;
  overflow: auto;
  padding: 12px 14px;
  border: 1px solid #eef0f2;
  border-radius: 10px;
  color: #344054;
  background: #f9fafb;
  font-size: 12.5px;
  line-height: 1.75;
  white-space: pre-wrap;
  word-break: break-word;
}

.ai-loading,
.ai-empty {
  padding: 16px;
  border: 1px dashed #e4e7ec;
  border-radius: 10px;
  color: #98a2b3;
  font-size: 12px;
  text-align: center;
}

.ai-error {
  padding: 10px 12px;
  border: 1px solid #fecdca;
  border-radius: 9px;
  color: #b42318;
  background: #fef3f2;
  font-size: 12px;
  line-height: 1.6;
}

.typing {
  display: inline-flex;
  gap: 3px;
  align-items: center;
}

.typing i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #667085;
  animation: blink 1s infinite ease-in-out;
}

.typing i:nth-child(2) {
  animation-delay: 0.15s;
}

.typing i:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes blink {
  0%, 80%, 100% { opacity: 0.25; }
  40% { opacity: 1; }
}

.ai-disclaimer {
  margin: 14px 0 0;
  color: #98a2b3;
  font-size: 11px;
  line-height: 1.6;
}

.ai-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px 16px;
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

.btn-ghost:not(:disabled):hover {
  background: #f9fafb;
}

.btn-primary {
  color: #ffffff;
  background: #1d4ed8;
}

.btn-primary:hover {
  background: #1e40af;
}
</style>
