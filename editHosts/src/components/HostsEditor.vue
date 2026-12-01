<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { parseLine } from '../lib/parse.js'

defineOptions({ name: 'HostsEditor' })

const props = defineProps({
  /** 只读展示的文本。 */
  text: { type: String, default: '' },
  /** 编辑模式下绑定的文本。 */
  modelValue: { type: String, default: '' },
  /** 是否处于编辑模式。 */
  editing: { type: Boolean, default: false },
  /** 文件加载中的占位状态。 */
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'edit', 'save', 'cancel'])

const textareaRef = ref(null)
const gutterRef = ref(null)

/** 展示用行列表。 */
const lines = computed(() => props.text.split('\n'))
/** 展示用行号：空内容也保留第 1 行。 */
const viewLineCount = computed(() => (props.text ? props.text.split('\n').length : 1))
/** 编辑用行号（末尾没有换行时也要算最后一行）。 */
const editLineCount = computed(() => {
  const value = String(props.modelValue)
  if (!value) return 1
  return value.split('\n').length
})
/** 编辑内容里无法识别的行号集合，用于行号栏标错。 */
const invalidLines = computed(() => {
  const set = new Set()
  String(props.modelValue)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .forEach((line, index) => {
      if (parseLine(line).type === 'invalid') set.add(index + 1)
    })
  return set
})

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** 把一行 hosts 内容转成带着色的 HTML。 */
function highlightLine(line) {
  const parsed = parseLine(line)
  const leading = (line.match(/^\s*/) || [''])[0]
  const rest = line.slice(leading.length)
  if (parsed.type === 'blank') return escapeHtml(line)
  if (parsed.type === 'comment') {
    return `${escapeHtml(leading)}<span class="tok-comment">${escapeHtml(rest)}</span>`
  }
  if (parsed.type === 'invalid') {
    return `${escapeHtml(leading)}<span class="tok-invalid">${escapeHtml(rest)}</span>`
  }
  const hashIndex = rest.indexOf('#')
  const body = hashIndex >= 0 ? rest.slice(0, hashIndex) : rest
  const comment = hashIndex >= 0 ? rest.slice(hashIndex) : ''
  const tokens = body.match(/\s+|\S+/g) || []
  let html = escapeHtml(leading)
  let addressSeen = false
  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      html += token
      continue
    }
    if (!addressSeen) {
      addressSeen = true
      html += `<span class="tok-address">${escapeHtml(token)}</span>`
    } else {
      html += `<span class="tok-host">${escapeHtml(token)}</span>`
    }
  }
  if (comment) html += `<span class="tok-comment">${escapeHtml(comment)}</span>`
  return html
}

/** 编辑区滚动时同步行号栏。 */
function syncGutter(event) {
  if (!gutterRef.value) return
  gutterRef.value.style.transform = `translateY(${-event.target.scrollTop}px)`
}

function handleInput(event) {
  emit('update:modelValue', event.target.value)
}

/** 编辑区按键：Tab 插入缩进，Ctrl/Cmd+S 保存，Esc 取消。 */
function handleKeydown(event) {
  if (event.key === 'Tab') {
    event.preventDefault()
    const element = event.target
    const start = element.selectionStart
    const end = element.selectionEnd
    const value = `${element.value.slice(0, start)}  ${element.value.slice(end)}`
    emit('update:modelValue', value)
    nextTick(() => {
      element.selectionStart = start + 2
      element.selectionEnd = start + 2
    })
    return
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    event.stopPropagation()
    emit('save')
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    emit('cancel')
  }
}

/** 进入编辑模式后聚焦。 */
watch(
  () => props.editing,
  async (editing) => {
    if (!editing) return
    await nextTick()
    textareaRef.value?.focus()
    textareaRef.value?.setSelectionRange(0, 0)
  }
)
</script>

<template>
  <div class="hsx-code" :class="{ 'is-editing': editing }">
    <div v-if="loading" class="hsx-code__state">
      <span class="hsx-code__spinner" aria-hidden="true" />
      正在读取 hosts 文件…
    </div>

    <div v-else-if="editing" class="hsx-code__pane">
      <div ref="gutterRef" class="hsx-gutter" aria-hidden="true">
        <div
          v-for="number in editLineCount"
          :key="number"
          class="hsx-gutter__line"
          :class="{ 'is-invalid': invalidLines.has(number) }"
        >
          {{ number }}
        </div>
      </div>
      <textarea
        ref="textareaRef"
        class="hsx-code__textarea"
        :value="modelValue"
        spellcheck="false"
        wrap="off"
        aria-label="hosts 内容编辑区"
        @input="handleInput"
        @scroll="syncGutter"
        @keydown="handleKeydown"
      />
    </div>

    <div v-else class="hsx-code__pane">
      <div class="hsx-gutter" aria-hidden="true">
        <div v-for="number in viewLineCount" :key="number" class="hsx-gutter__line">{{ number }}</div>
      </div>
      <pre class="hsx-code__code"><code><template v-if="text"><div v-for="(line, index) in lines" :key="index" class="hsx-line" v-html="highlightLine(line)" /></template><div v-else class="hsx-line"> </div></code></pre>
    </div>
  </div>
</template>

<style scoped>
.hsx-code {
  position: relative;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--surface);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", "Cascadia Code", Consolas, monospace;
  font-size: 12.5px;
  line-height: 22px;
}

/* 代码区撑满容器宽度，长行只在超宽时横向滚动。 */
.hsx-code__pane {
  display: flex;
  align-items: flex-start;
  width: 100%;
  height: 100%;
  min-width: 0;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--sep) transparent;
}

.hsx-code__state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 100%;
  color: var(--text-2);
  font-family: inherit;
  font-size: 13px;
}

.hsx-code__spinner {
  width: 13px;
  height: 13px;
  border: 1.5px solid var(--sep);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.hsx-gutter {
  position: sticky;
  left: 0;
  z-index: 1;
  flex: none;
  min-width: 52px;
  padding: 14px 12px 24px 16px;
  background: var(--surface);
  color: var(--text-3);
  font-size: 11.5px;
  text-align: right;
  user-select: none;
  font-variant-numeric: tabular-nums;
}

.hsx-gutter__line {
  height: 22px;
}

.hsx-gutter__line.is-invalid {
  color: var(--danger);
  font-weight: 700;
}

/* 至少占满剩余宽度，内容更宽时随内容伸展。 */
.hsx-code__code {
  flex: 1 0 auto;
  min-width: max-content;
  margin: 0;
  padding: 14px 28px 24px 0;
  font: inherit;
  line-height: inherit;
  white-space: pre;
  tab-size: 4;
}

.hsx-code__code code {
  font: inherit;
}

.hsx-line {
  min-height: 22px;
  white-space: pre;
}

/* 行号栏与正文之间的细分隔线，让代码区像一个整体。 */
.hsx-gutter::after {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 1px;
  background: var(--sep-soft);
}

:deep(.tok-comment) {
  color: var(--code-comment);
}

:deep(.tok-address) {
  color: var(--code-address);
}

:deep(.tok-host) {
  color: var(--code-host);
}

:deep(.tok-invalid) {
  color: var(--code-invalid);
  text-decoration: wavy underline;
  text-decoration-color: var(--code-invalid);
}

/* 编辑区与只读区共用同一套内边距与行高，切换时不跳动。 */
.hsx-code__textarea {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 14px 28px 24px 0;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  line-height: inherit;
  white-space: pre;
  overflow: auto;
  tab-size: 4;
  caret-color: var(--accent);
}

@media (max-width: 760px) {
  .hsx-gutter {
    min-width: 40px;
    padding-right: 8px;
  }

  .hsx-code__code,
  .hsx-code__textarea {
    padding-right: 14px;
  }
}
</style>
