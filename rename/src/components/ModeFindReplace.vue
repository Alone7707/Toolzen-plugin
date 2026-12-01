<script setup>
import { computed, ref } from 'vue'
import UiField from './UiField.vue'
import UiIcon from './UiIcon.vue'
import { isValidRegex, regexMatchesEmpty } from '../lib/rules.js'

// 查找替换模式：主规则 + 若干追加规则，可选是否作用于扩展名。
const props = defineProps({
  /** 查找替换规则对象（来自 App 的响应式状态）。 */
  model: { type: Object, required: true },
  /** 历史查找词。 */
  history: { type: Array, default: () => [] }
})

/** 主规则。 */
const primary = computed(() => props.model.rules[0])

/** 追加规则。 */
const extraRules = computed(() => props.model.rules.slice(1))

/** 打开历史下拉。 */
const historyOpen = ref(false)

/** 无法编译或匹配空串的规则提示。 */
const ruleWarnings = computed(() => props.model.rules
  .map((rule, index) => {
    if (rule.enabled === false || !rule.find || !rule.regex) return null
    if (!isValidRegex(rule.find)) return { index, text: `第 ${index + 1} 条规则的正则无法编译` }
    if (regexMatchesEmpty(rule.find)) return { index, text: `第 ${index + 1} 条规则可以匹配空串，替换结果会插入字符` }
    return null
  })
  .filter(Boolean))

/** 新增一条替换规则。 */
function addRule() {
  props.model.rules.push({
    id: `rule-${Date.now()}`,
    find: '',
    replace: '',
    regex: false,
    caseSensitive: false,
    enabled: true
  })
}

/** 删除一条追加规则。 */
function removeRule(rule) {
  const index = props.model.rules.indexOf(rule)
  if (index > 0) props.model.rules.splice(index, 1)
}

/** 套用历史查找词。 */
function useHistory(word) {
  primary.value.find = word
  historyOpen.value = false
}
</script>

<template>
  <div class="tzr-mode">
    <div class="tzr-find-row">
      <div class="tzr-find-wrap">
        <UiField v-model="primary.find" size="lg" placeholder="查找" clearable />
        <button
          v-if="history.length"
          class="tzr-find-history"
          type="button"
          title="最近使用"
          @click="historyOpen = !historyOpen"
        >
          <UiIcon name="chevronDown" :size="16" :width="2.2" />
        </button>
        <div v-if="historyOpen && history.length" class="tzr-history-pop">
          <button v-for="word in history" :key="word" type="button" class="tzr-history-item" @click="useHistory(word)">
            {{ word }}
          </button>
        </div>
      </div>
      <div class="tzr-find-arrow"><UiIcon name="arrowRight" :size="26" :width="1.9" /></div>
      <UiField v-model="primary.replace" size="lg" placeholder="替换成" clearable />
    </div>

    <div v-if="extraRules.length" class="tzr-rule-list">
      <div v-for="(rule, index) in extraRules" :key="rule.id" class="tzr-rule-row">
        <span class="tzr-rule-index">{{ index + 2 }}</span>
        <UiField v-model="rule.find" placeholder="查找" clearable />
        <div class="tzr-rule-arrow"><UiIcon name="arrowRight" :size="18" /></div>
        <UiField v-model="rule.replace" placeholder="替换成" clearable />
        <label class="tzr-check" title="把查找内容当作正则表达式">
          <input v-model="rule.regex" type="checkbox"> 正则
        </label>
        <label class="tzr-check" title="区分大小写">
          <input v-model="rule.caseSensitive" type="checkbox"> 区分大小写
        </label>
        <button class="tzr-icon-btn" type="button" title="删除该规则" @click="removeRule(rule)">
          <UiIcon name="trash" :size="17" />
        </button>
      </div>
    </div>

    <div v-if="ruleWarnings.length" class="tzr-hint is-warn">
      <UiIcon name="warning" :size="15" />
      <span>{{ ruleWarnings.map((item) => item.text).join('；') }}</span>
    </div>

    <div class="tzr-mode-footer">
      <label class="tzr-check"><input v-model="model.includeExtension" type="checkbox"> 替换文件扩展名</label>
      <button class="tzr-outline-btn" type="button" @click="addRule">
        <UiIcon name="plus" :size="16" :width="2" />
        <span>添加替换规则</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.tzr-mode {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px 24px 18px;
}

.tzr-find-row {
  display: flex;
  align-items: center;
  gap: 22px;
}

.tzr-find-wrap {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
}

.tzr-find-row > :deep(.tzr-field) {
  flex: 1 1 0;
  min-width: 0;
}

.tzr-find-history {
  position: absolute;
  right: 14px;
  top: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--tzr-text-2);
  color: #fff;
  cursor: pointer;
  transform: translateY(-50%);
}

.tzr-find-arrow {
  flex: none;
  color: var(--tzr-text-3);
}

.tzr-rule-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tzr-rule-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tzr-rule-index {
  flex: none;
  width: 18px;
  color: var(--tzr-text-3);
  font-size: 12px;
  text-align: right;
}

.tzr-rule-arrow {
  flex: none;
  color: var(--tzr-text-3);
}

.tzr-rule-row :deep(.tzr-field) {
  flex: 1 1 0;
  min-width: 0;
}

.tzr-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--tzr-text-2);
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}

.tzr-check input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--tzr-accent);
  cursor: pointer;
}

.tzr-mode-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 2px;
}

.tzr-history-pop {
  position: absolute;
  z-index: 6;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  max-height: 220px;
  overflow: auto;
  padding: 6px;
  border: 1px solid var(--tzr-line);
  border-radius: 8px;
  background: var(--tzr-panel);
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.14);
}

.tzr-history-item {
  display: block;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--tzr-text);
  font-family: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}

.tzr-history-item:hover {
  background: var(--tzr-fill);
}
</style>
