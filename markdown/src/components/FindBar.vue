<script setup>
/* 查找替换条：基于 CodeMirror 搜索扩展，支持区分大小写与正则。 */
import { nextTick, ref, watch } from 'vue'
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdFindBar' })

const props = defineProps({
  /** 是否显示替换输入。 */
  replaceVisible: { type: Boolean, default: false },
  /** 命中数量。 */
  matchCount: { type: Number, default: 0 },
  /** 当前命中序号，从 1 开始；0 表示未定位。 */
  matchIndex: { type: Number, default: 0 }
})

const emit = defineEmits([
  'search',
  'next',
  'prev',
  'replace',
  'replace-all',
  'close',
  'update:replaceVisible'
])

/** 查找输入框。 */
const searchInput = ref(null)
/** 查找词。 */
const query = ref('')
/** 替换词。 */
const replacement = ref('')
/** 区分大小写。 */
const caseSensitive = ref(false)
/** 正则模式。 */
const useRegex = ref(false)

/** 搜索选项变化时重新搜索。 */
watch([query, caseSensitive, useRegex], () => {
  emit('search', {
    query: query.value,
    caseSensitive: caseSensitive.value,
    regex: useRegex.value
  })
})

/** 聚焦并全选输入框。 */
function focusInput() {
  nextTick(() => {
    searchInput.value?.focus()
    searchInput.value?.select()
  })
}

/** Enter 找下一个，Shift+Enter 上一个。 */
function onSearchKeydown(event) {
  if (event.key === 'Enter') {
    event.preventDefault()
    event.shiftKey ? emit('prev') : emit('next')
  } else if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  }
}

/** 替换当前项。 */
function doReplace() {
  emit('replace', { query: query.value, replacement: replacement.value, caseSensitive: caseSensitive.value, regex: useRegex.value })
}

/** 全部替换。 */
function doReplaceAll() {
  emit('replace-all', { query: query.value, replacement: replacement.value, caseSensitive: caseSensitive.value, regex: useRegex.value })
}

/** 切换替换行显示。 */
function toggleReplace() {
  emit('update:replaceVisible', !props.replaceVisible)
}

defineExpose({ focusInput })
</script>

<template>
  <div class="fb">
    <div class="fb__row">
      <button
        class="fb__toggle"
        :class="{ 'is-on': replaceVisible }"
        type="button"
        title="显示替换"
        @click="toggleReplace"
      >
        <Icon name="chevron" :size="12" />
      </button>

      <div class="fb__field">
        <input
          ref="searchInput"
          v-model="query"
          class="fb__input"
          type="text"
          placeholder="查找"
          spellcheck="false"
          @keydown="onSearchKeydown"
        />
        <span class="fb__count">{{ query ? `${matchIndex}/${matchCount}` : '' }}</span>
        <button
          class="fb__opt"
          :class="{ 'is-on': caseSensitive }"
          type="button"
          title="区分大小写"
          @click="caseSensitive = !caseSensitive"
        >
          Aa
        </button>
        <button
          class="fb__opt fb__opt--mono"
          :class="{ 'is-on': useRegex }"
          type="button"
          title="正则表达式"
          @click="useRegex = !useRegex"
        >
          .*
        </button>
      </div>

      <button class="fb__btn" type="button" title="上一个 (Shift+Enter)" @click="emit('prev')">
        <Icon name="chevron" :size="13" class="fb__flip" />
      </button>
      <button class="fb__btn" type="button" title="下一个 (Enter)" @click="emit('next')">
        <Icon name="chevron" :size="13" />
      </button>
      <button class="fb__btn" type="button" title="关闭 (Esc)" @click="emit('close')">
        <Icon name="close" :size="13" />
      </button>
    </div>

    <div v-if="replaceVisible" class="fb__row fb__row--replace">
      <span class="fb__toggle-spacer"></span>
      <div class="fb__field">
        <input
          v-model="replacement"
          class="fb__input"
          type="text"
          placeholder="替换为"
          spellcheck="false"
          @keydown.enter.prevent="doReplace"
        />
      </div>
      <button class="fb__text-btn" type="button" @click="doReplace">替换</button>
      <button class="fb__text-btn" type="button" @click="doReplaceAll">全部替换</button>
    </div>
  </div>
</template>

<style scoped>
.fb {
  position: absolute;
  top: 10px;
  right: 22px;
  z-index: 30;
  width: min(460px, calc(100% - 44px));
  padding: 7px;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-radius: var(--radius);
  box-shadow: var(--shadow-pop);
  font-size: 12.5px;
}

.fb__row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.fb__row--replace {
  margin-top: 5px;
}

.fb__toggle,
.fb__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex: none;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.fb__toggle svg {
  transition: transform 140ms ease;
}

.fb__toggle.is-on svg {
  transform: rotate(90deg);
}

.fb__btn:hover,
.fb__toggle:hover {
  background: var(--hover);
  color: var(--text);
}

.fb__flip {
  transform: rotate(180deg);
}

.fb__toggle-spacer {
  width: 26px;
  flex: none;
}

.fb__field {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  min-width: 0;
  height: 28px;
  padding: 0 4px 0 8px;
  background: var(--field);
  border: 1px solid var(--sep);
  border-radius: 7px;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.fb__field:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.fb__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
  outline: none;
}

.fb__input::placeholder {
  color: var(--text-3);
}

.fb__count {
  flex: none;
  padding: 0 3px;
  color: var(--text-3);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.fb__opt {
  width: 22px;
  height: 20px;
  flex: none;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-3);
  font-size: 10.5px;
  cursor: pointer;
}

.fb__opt--mono {
  font-family: var(--mono);
}

.fb__opt.is-on {
  background: var(--accent-soft);
  color: var(--accent);
}

.fb__text-btn {
  flex: none;
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--sep);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text-2);
  font-size: 12px;
  cursor: pointer;
}

.fb__text-btn:hover {
  background: var(--hover);
  color: var(--text);
}
</style>
