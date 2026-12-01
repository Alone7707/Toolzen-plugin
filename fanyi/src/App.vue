<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  LANGUAGES,
  SOURCE_LANGUAGES,
  isValidLanguage,
  isValidSourceLanguage,
  resolveLanguage,
  resolveSourceLanguage
} from './languages.js'
import {
  DEFAULT_BASE_URL,
  DEFAULT_MODEL,
  SETTINGS_KEY,
  buildSystemPrompt,
  isAbortError,
  translate
} from './translate.js'
import SettingsPanel from './SettingsPanel.vue'

defineOptions({ name: 'ToolZenAiTranslate' })

const props = defineProps({
  /** Manifest 默认配置与用户覆盖值合并后的结果。 */
  config: { type: Object, default: () => ({}) },
  /** 打开插件时带入的文本。 */
  initialText: { type: String, default: '' },
  /** 本次进入插件的动作。 */
  enterAction: { type: Object, default: null },
  /** 宿主公开的插件 API。 */
  api: { type: Object, default: null }
})

const sourceText = ref('')
const targetText = ref('')
const sourceLang = ref('auto')
const targetLang = ref('zh')
// idle | loading | streaming | done | error
const status = ref('idle')
const errorText = ref('')
const retryHint = ref('')
const usage = ref(null)
const elapsedMs = ref(0)
const copied = ref(false)
const showSettings = ref(false)
const isDark = ref(false)
const settings = ref(createDefaultSettings())
const targetRef = ref(null)

// 事件与定时器清理函数，卸载时统一调用。
const cleanupCallbacks = []
// 最近一次已处理的进入文本，用于去重宿主挂载时重复触发的进入回调。
let lastHandledText = ''
// 当前请求的中止控制器。
let controller = null
// 流式滚动节流标记。
let scrollScheduled = false
// 复制提示的复位定时器。
let copyTimer = null

const isBusy = computed(() => status.value === 'loading' || status.value === 'streaming')

const statusText = computed(() => {
  if (status.value === 'loading') return '正在连接模型…'
  if (status.value === 'streaming') return '正在翻译…'
  if (status.value === 'error') return '翻译失败'
  if (status.value === 'done') {
    const parts = ['完成']
    if (elapsedMs.value) parts.push(`${(elapsedMs.value / 1000).toFixed(1)}s`)
    const total = usage.value?.total_tokens
    if (total) parts.push(`${total} tokens`)
    return parts.join(' · ')
  }
  return '待翻译'
})

/** 内置默认设置，作为存储缺失或字段缺项时的兜底。 */
function createDefaultSettings() {
  return {
    apiKey: '',
    baseUrl: DEFAULT_BASE_URL,
    model: DEFAULT_MODEL,
    temperature: 0.3,
    stream: true,
    customPrompt: '',
    targetLang: 'zh',
    sourceLang: 'auto'
  }
}

/** 合并来源优先级：内置默认值 < Manifest config < 用户上次保存的设置。 */
function readStoredSettings() {
  const merged = createDefaultSettings()
  const config = props.config ?? {}

  if (isValidLanguage(config.targetLang)) merged.targetLang = config.targetLang
  if (typeof config.model === 'string' && config.model) merged.model = config.model
  if (typeof config.stream === 'boolean') merged.stream = config.stream
  if (typeof config.temperature === 'number') merged.temperature = config.temperature

  const stored = props.api?.db?.get?.(SETTINGS_KEY)
  if (stored && typeof stored === 'object') Object.assign(merged, stored)

  // 存储里的语言编码可能来自旧版本，落盘前先纠正。
  if (!isValidLanguage(merged.targetLang)) merged.targetLang = 'zh'
  if (!isValidSourceLanguage(merged.sourceLang)) merged.sourceLang = 'auto'
  return merged
}

/** 把设置写入宿主存储，失败不影响本次翻译。 */
function persistSettings() {
  try {
    props.api?.db?.put?.(SETTINGS_KEY, { ...settings.value })
  } catch (error) {
    console.warn('[AI 翻译] 设置保存失败', error)
  }
}

/** 取宿主注入的 fetch；旧宿主缺少 network 时返回 null 由调用方提示。 */
function resolveFetch() {
  const network = props.api?.network
  return typeof network?.fetch === 'function' ? network.fetch.bind(network) : null
}

/** 流式输出时让译文区跟随到底部，用户手动上滑后不再打断。 */
function scheduleScrollToBottom() {
  if (scrollScheduled) return
  scrollScheduled = true
  requestAnimationFrame(() => {
    scrollScheduled = false
    const element = targetRef.value
    if (!element) return
    if (element.scrollHeight - element.scrollTop - element.clientHeight < 80) {
      element.scrollTop = element.scrollHeight
    }
  })
}

/** 中止正在进行的请求。 */
function stopTranslate() {
  if (!controller) return
  controller.abort()
  controller = null
}

/** 翻译主流程。 */
async function runTranslate(input) {
  const text = String(input ?? '').trim()
  if (!text) {
    errorText.value = '没有可翻译的内容'
    status.value = 'error'
    return
  }

  if (!settings.value.apiKey) {
    errorText.value = '尚未配置 API Key'
    status.value = 'error'
    showSettings.value = true
    return
  }

  const fetchImpl = resolveFetch()
  if (!fetchImpl) {
    errorText.value = '当前宿主未提供网络能力，请确认已声明 network:fetch 权限'
    status.value = 'error'
    return
  }

  stopTranslate()

  const current = new AbortController()
  controller = current
  const startedAt = Date.now()
  const target = resolveLanguage(targetLang.value)
  const source = resolveSourceLanguage(sourceLang.value)

  targetText.value = ''
  errorText.value = ''
  retryHint.value = ''
  usage.value = null
  elapsedMs.value = 0
  status.value = 'loading'

  try {
    const result = await translate({
      fetchImpl,
      apiKey: settings.value.apiKey,
      baseUrl: settings.value.baseUrl || DEFAULT_BASE_URL,
      model: settings.value.model || DEFAULT_MODEL,
      systemPrompt: buildSystemPrompt({
        targetPrompt: target.prompt,
        sourcePrompt: source.prompt,
        customPrompt: settings.value.customPrompt
      }),
      text,
      temperature: Number(settings.value.temperature ?? 0.3),
      stream: settings.value.stream !== false,
      onDelta: (_piece, full) => {
        status.value = 'streaming'
        targetText.value = full
        scheduleScrollToBottom()
      },
      onRetry: ({ attempt, total, error }) => {
        retryHint.value = `第 ${attempt}/${total} 次重试：${error?.message ?? '请求失败'}`
        status.value = 'loading'
      },
      signal: current.signal
    })

    targetText.value = result.text
    usage.value = result.usage
    status.value = targetText.value ? 'done' : 'error'
    if (!targetText.value) errorText.value = '模型没有返回内容，请重试'
    else if (result.finishReason === 'length') errorText.value = '译文可能因长度上限被截断，建议分段翻译'
    scheduleScrollToBottom()
  } catch (error) {
    if (isAbortError(error)) {
      // 主动停止时保留已生成的部分译文，按完成态展示。
      status.value = targetText.value ? 'done' : 'idle'
      return
    }
    status.value = 'error'
    errorText.value = error?.message || '翻译失败'
  } finally {
    elapsedMs.value = Date.now() - startedAt
    retryHint.value = ''
    if (controller === current) controller = null
  }
}

/** 用当前原文重新翻译。 */
function retranslate() {
  return runTranslate(sourceText.value)
}

/** 复制译文到系统剪贴板。 */
async function copyTarget() {
  if (!targetText.value) return
  try {
    await props.api?.copyText?.(targetText.value)
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1400)
  } catch (error) {
    errorText.value = `复制失败：${error?.message ?? '未知错误'}`
  }
}

/** 把剪贴板文本读进原文框。 */
async function pasteFromClipboard() {
  try {
    const text = await props.api?.readClipboardText?.()
    if (!text) {
      errorText.value = '剪贴板里没有文本'
      return
    }
    sourceText.value = text
    errorText.value = ''
  } catch (error) {
    errorText.value = `读取剪贴板失败：${error?.message ?? '未知错误'}`
  }
}

/** 交换翻译方向，并把当前译文作为下一轮的原文。 */
function swapLanguages() {
  const nextSource = targetLang.value
  const nextTarget = sourceLang.value === 'auto'
    ? (targetLang.value === 'zh' ? 'en' : 'zh')
    : sourceLang.value
  sourceLang.value = nextSource
  targetLang.value = nextTarget

  if (targetText.value) {
    sourceText.value = targetText.value
    targetText.value = ''
    retranslate()
  }
}

/** 处理进入插件动作；图片与文件动作不参与翻译。 */
function handleEnter(action) {
  if (!action || action.type === 'img' || action.type === 'file') return
  const text = String(action.payload ?? '').trim()
  if (!text || text === lastHandledText) return
  lastHandledText = text
  sourceText.value = text
  retranslate()
}

/** 保存设置面板的改动。 */
function handleSaveSettings(next) {
  settings.value = { ...settings.value, ...next }
  persistSettings()
  showSettings.value = false
  retranslate()
}

/** 快捷键：Ctrl/Cmd+Enter 翻译，Esc 关面板 / 停止 / 退出插件。 */
function handleKeydown(event) {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    retranslate()
    return
  }
  if (event.key !== 'Escape') return
  if (showSettings.value) {
    showSettings.value = false
    return
  }
  if (isBusy.value) {
    stopTranslate()
    return
  }
  props.api?.outPlugin?.()
}

watch(targetLang, (value) => {
  settings.value.targetLang = value
  persistSettings()
  if (targetText.value) retranslate()
})

watch(sourceLang, (value) => {
  settings.value.sourceLang = value
  persistSettings()
})

onMounted(() => {
  isDark.value = Boolean(props.api?.isDarkColors?.())

  settings.value = readStoredSettings()
  sourceLang.value = settings.value.sourceLang
  targetLang.value = settings.value.targetLang

  // 进入文本可能来自 initialText prop，也可能只在 enterAction 里。
  const initial = String(props.initialText ?? '').trim()
  const action = props.api?.getEnterAction?.() ?? props.enterAction
  const payload = action && action.type !== 'img' && action.type !== 'file'
    ? String(action.payload ?? '').trim()
    : ''
  const text = initial || payload

  if (text) {
    lastHandledText = text
    sourceText.value = text
    retranslate()
  }

  const api = props.api
  if (api) {
    if (typeof api.onPluginEnter === 'function') cleanupCallbacks.push(api.onPluginEnter(handleEnter))
    if (typeof api.onThemeChange === 'function') {
      cleanupCallbacks.push(api.onThemeChange((theme) => {
        isDark.value = theme === 'dark'
      }))
    }
    if (typeof api.onPluginOut === 'function') cleanupCallbacks.push(api.onPluginOut(stopTranslate))
    api.setSubtitle?.(settings.value.model || DEFAULT_MODEL)
  }
})

onBeforeUnmount(() => {
  cleanupCallbacks.splice(0).forEach((cleanup) => {
    if (typeof cleanup === 'function') cleanup()
  })
  if (copyTimer) clearTimeout(copyTimer)
  stopTranslate()
  props.api?.setDetachPayload?.(null)
})
</script>

<template>
  <div class="at" :class="{ 'at--dark': isDark }" tabindex="-1" @keydown="handleKeydown">
    <header class="at__bar">
      <div class="at__langs">
        <select v-model="sourceLang" class="at__select" title="源语言">
          <option v-for="item in SOURCE_LANGUAGES" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
        <button class="at__swap" type="button" title="交换翻译方向" @click="swapLanguages">⇄</button>
        <select v-model="targetLang" class="at__select" title="目标语言">
          <option v-for="item in LANGUAGES" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
      </div>

      <div class="at__meta">
        <span class="at__model">{{ settings.model || DEFAULT_MODEL }}</span>
        <button class="at__icon" type="button" title="设置" @click="showSettings = true">⚙</button>
      </div>
    </header>

    <div class="at__panes">
      <section class="at__pane">
        <div class="at__pane-head">
          <span>原文</span>
          <span class="at__tools">
            <button type="button" @click="pasteFromClipboard">粘贴</button>
            <em>{{ sourceText.length }}</em>
          </span>
        </div>
        <textarea
          v-model="sourceText"
          class="at__input"
          placeholder="输入或粘贴要翻译的内容，Ctrl + Enter 立即翻译"
          spellcheck="false"
        />
      </section>

      <section class="at__pane">
        <div class="at__pane-head">
          <span>译文</span>
          <span class="at__tools">
            <em>{{ targetText.length }}</em>
          </span>
        </div>
        <div ref="targetRef" class="at__output" :class="{ 'is-empty': !targetText }">
          <template v-if="targetText">{{ targetText }}<span v-if="status === 'streaming'" class="at__caret" /></template>
          <span v-else-if="isBusy" class="at__placeholder">正在翻译…</span>
          <span v-else class="at__placeholder">译文会逐字出现在这里</span>
        </div>
      </section>
    </div>

    <footer class="at__foot">
      <div class="at__status">
        <span class="at__dot" :class="`is-${status}`" />
        <span>{{ statusText }}</span>
        <span v-if="retryHint" class="at__note">{{ retryHint }}</span>
        <span v-else-if="errorText" class="at__note is-error">{{ errorText }}</span>
      </div>

      <div class="at__actions">
        <button v-if="isBusy" type="button" @click="stopTranslate">停止</button>
        <button v-else type="button" @click="retranslate">重新翻译</button>
        <button class="is-primary" type="button" :disabled="!targetText" @click="copyTarget">
          {{ copied ? '已复制' : '复制译文' }}
        </button>
      </div>
    </footer>

    <SettingsPanel
      v-if="showSettings"
      :settings="settings"
      @save="handleSaveSettings"
      @close="showSettings = false"
    />
  </div>
</template>

<style scoped>
.at {
  --at-bg: #f3f2ef;
  --at-panel: #ffffff;
  --at-input: #faf9f7;
  --at-border: #e1dedb;
  --at-fg: #1b1a17;
  --at-muted: #746f66;
  --at-accent: #0e7c69;
  --at-accent-soft: rgba(14, 124, 105, 0.12);
  --at-danger: #b42318;

  box-sizing: border-box;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 12px 14px 12px;
  /* 设置面板用 absolute 覆盖本组件，这里必须建立定位上下文，否则会铺满整个宿主窗口。 */
  position: relative;
  color: var(--at-fg);
  background: var(--at-bg);
  font-family: "Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  font-size: 13px;
  outline: none;
}

.at--dark {
  --at-bg: #191817;
  --at-panel: #232220;
  --at-input: #1e1d1b;
  --at-border: #3a3731;
  --at-fg: #eae7e0;
  --at-muted: #9a958b;
  --at-accent: #3ec9a9;
  --at-accent-soft: rgba(62, 201, 169, 0.14);
  --at-danger: #f97066;
}

.at__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.at__langs {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.at__select {
  max-width: 132px;
  padding: 5px 8px;
  color: var(--at-fg);
  font-family: inherit;
  font-size: 12px;
  background: var(--at-panel);
  border: 1px solid var(--at-border);
  border-radius: 6px;
  outline: none;
  cursor: pointer;
}

.at__select:focus {
  border-color: var(--at-accent);
}

.at__swap {
  flex: none;
  width: 24px;
  height: 24px;
  color: var(--at-muted);
  font-size: 13px;
  line-height: 1;
  background: transparent;
  border: 1px solid var(--at-border);
  border-radius: 6px;
  cursor: pointer;
}

.at__swap:hover {
  color: var(--at-accent);
  border-color: var(--at-accent);
}

.at__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.at__model {
  overflow: hidden;
  max-width: 160px;
  color: var(--at-muted);
  font-family: Consolas, "Cascadia Mono", monospace;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.at__icon {
  flex: none;
  width: 26px;
  height: 26px;
  color: var(--at-muted);
  font-size: 13px;
  background: transparent;
  border: 1px solid var(--at-border);
  border-radius: 6px;
  cursor: pointer;
}

.at__icon:hover {
  color: var(--at-accent);
  border-color: var(--at-accent);
}

.at__panes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  min-height: 0;
}

.at__pane {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  overflow: hidden;
  background: var(--at-panel);
  border: 1px solid var(--at-border);
  border-radius: 10px;
}

.at__pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  color: var(--at-muted);
  font-family: Consolas, "Cascadia Mono", monospace;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--at-border);
}

.at__tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.at__tools em {
  color: var(--at-muted);
  font-style: normal;
  letter-spacing: 0;
}

.at__tools button {
  padding: 2px 7px;
  color: var(--at-muted);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 0;
  background: transparent;
  border: 1px solid var(--at-border);
  border-radius: 5px;
  cursor: pointer;
}

.at__tools button:hover {
  color: var(--at-accent);
  border-color: var(--at-accent);
}

.at__input,
.at__output {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 10px 12px;
  color: var(--at-fg);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.75;
  background: transparent;
  border: 0;
  outline: none;
}

.at__input {
  resize: none;
}

.at__output {
  overflow-y: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
}

.at__placeholder {
  color: var(--at-muted);
  font-size: 12px;
}

.at__caret {
  display: inline-block;
  width: 2px;
  height: 14px;
  margin-left: 2px;
  vertical-align: -2px;
  background: var(--at-accent);
  animation: at-blink 1s steps(2, start) infinite;
}

@keyframes at-blink {
  to { visibility: hidden; }
}

.at__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 26px;
}

.at__status {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--at-muted);
  font-size: 11px;
}

.at__dot {
  flex: none;
  width: 7px;
  height: 7px;
  background: var(--at-border);
  border-radius: 50%;
}

.at__dot.is-loading,
.at__dot.is-streaming {
  background: var(--at-accent);
  animation: at-pulse 1.1s ease-in-out infinite;
}

.at__dot.is-done { background: var(--at-accent); }
.at__dot.is-error { background: var(--at-danger); }

@keyframes at-pulse {
  50% { opacity: 0.25; }
}

.at__note {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.at__note.is-error {
  color: var(--at-danger);
}

.at__actions {
  display: flex;
  flex: none;
  gap: 8px;
}

.at__actions button {
  padding: 6px 14px;
  color: var(--at-fg);
  font-family: inherit;
  font-size: 12px;
  background: var(--at-panel);
  border: 1px solid var(--at-border);
  border-radius: 7px;
  cursor: pointer;
}

.at__actions button:hover:not(:disabled) {
  border-color: var(--at-accent);
}

.at__actions button.is-primary {
  color: #fff;
  background: var(--at-accent);
  border-color: var(--at-accent);
}

.at__actions button.is-primary:hover:not(:disabled) {
  filter: brightness(1.08);
}

.at__actions button:disabled {
  color: var(--at-muted);
  cursor: default;
  opacity: 0.55;
}

@media (max-width: 620px) {
  .at__panes {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
  }

  .at__model {
    display: none;
  }
}
</style>
