<script setup>
import { computed } from 'vue'
import UiIcon from './UiIcon.vue'

// 填充式输入控件：输入框、下拉框与多行文本框共用一套外观。
const props = defineProps({
  /** 绑定值。 */
  modelValue: { type: [String, Number], default: '' },
  /** 占位文字。 */
  placeholder: { type: String, default: '' },
  /** 字段标签，显示在值上方。 */
  label: { type: String, default: '' },
  /** 原生 type。 */
  type: { type: String, default: 'text' },
  /** 是否多行。 */
  multiline: { type: Boolean, default: false },
  /** 多行行数。 */
  rows: { type: [Number, String], default: 2 },
  /** 下拉选项，传入后渲染为 select。 */
  options: { type: Array, default: null },
  /** 尺寸：lg 用于主要输入框。 */
  size: { type: String, default: 'md' },
  /** 是否禁用。 */
  disabled: { type: Boolean, default: false },
  /** 是否铺满宽度。 */
  block: { type: Boolean, default: true },
  /** 后缀附加文字。 */
  suffix: { type: String, default: '' },
  /** 输入框后是否显示清除按钮。 */
  clearable: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'change', 'enter'])

/** 是否渲染为下拉框。 */
const isSelect = computed(() => Array.isArray(props.options))

/** 输入事件统一回写字符串值。 */
function onInput(event) {
  emit('update:modelValue', event.target.value)
}

/** 选中事件。 */
function onChange(event) {
  emit('update:modelValue', event.target.value)
  emit('change', event.target.value)
}

/** 回车确认。 */
function onEnter() {
  emit('enter')
}

/** 清空输入。 */
function clear() {
  emit('update:modelValue', '')
  emit('change', '')
}
</script>

<template>
  <label
    class="tzr-field"
    :class="[`is-${size}`, { 'is-multiline': multiline, 'is-disabled': disabled, 'is-block': block, 'has-suffix': suffix }]"
  >
    <span v-if="label" class="tzr-field-label">{{ label }}</span>
    <textarea
      v-if="multiline"
      class="tzr-field-input"
      :rows="rows"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="onInput"
    />
    <select
      v-else-if="isSelect"
      class="tzr-field-input is-select"
      :value="modelValue"
      :disabled="disabled"
      @change="onChange"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <input
      v-else
      class="tzr-field-input"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="onInput"
      @keyup.enter="onEnter"
    >
    <button v-if="clearable && modelValue" class="tzr-field-clear" type="button" title="清空" @click.prevent="clear">
      <UiIcon name="close" :size="14" />
    </button>
    <span v-if="isSelect" class="tzr-field-caret"><UiIcon name="chevronDown" :size="18" /></span>
    <span v-if="suffix" class="tzr-field-suffix">{{ suffix }}</span>
  </label>
</template>

<style scoped>
.tzr-field {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  box-sizing: border-box;
  min-height: 46px;
  padding: 6px 14px;
  border: 1px solid transparent;
  border-bottom: 1px solid var(--tzr-line-strong);
  border-radius: 6px 6px 0 0;
  background: var(--tzr-fill);
  transition: background 0.16s ease, border-color 0.16s ease;
}

.tzr-field.is-block {
  width: 100%;
}

.tzr-field.is-lg {
  min-height: 54px;
  padding: 8px 16px;
}

.tzr-field:focus-within {
  background: var(--tzr-fill-focus);
  border-bottom-color: var(--tzr-accent);
}

.tzr-field.is-disabled {
  opacity: 0.55;
}

.tzr-field-label {
  color: var(--tzr-text-3);
  font-size: 12px;
  line-height: 1.2;
}

.tzr-field-input {
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--tzr-text);
  font-family: inherit;
  font-size: 15px;
  line-height: 1.5;
  resize: none;
}

.tzr-field.is-lg .tzr-field-input {
  font-size: 17px;
}

.tzr-field-input::placeholder {
  color: var(--tzr-text-3);
}

.tzr-field-input.is-select {
  appearance: none;
  padding-right: 22px;
  cursor: pointer;
}

.tzr-field-caret {
  position: absolute;
  right: 12px;
  top: 50%;
  display: flex;
  color: var(--tzr-text-2);
  transform: translateY(-50%);
  pointer-events: none;
}

.tzr-field-clear {
  position: absolute;
  right: 10px;
  top: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--tzr-line);
  color: var(--tzr-text-2);
  cursor: pointer;
  transform: translateY(-50%);
}

.tzr-field-suffix {
  position: absolute;
  right: 34px;
  top: 50%;
  color: var(--tzr-text-3);
  font-size: 13px;
  transform: translateY(-50%);
}
</style>
