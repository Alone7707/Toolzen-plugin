<script setup>
/*
 * 勾选框：选中态为橙色实心方块 + 白色对勾，未选中为描边空方块。
 * 用 button 承载以获得原生键盘可达性，避免自绘 checkbox 丢失焦点行为。
 */
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'UiCheck' })

const props = defineProps({
  /** 是否选中。 */
  modelValue: { type: Boolean, default: false },
  /** 显示文案。 */
  label: { type: String, default: '' },
  /** 文案左侧的图标名。 */
  icon: { type: String, default: '' },
  /** 是否禁用。 */
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])

/** 切换选中态。 */
function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    type="button"
    class="ui-check"
    :class="{ 'is-on': modelValue, 'is-disabled': disabled }"
    role="checkbox"
    :aria-checked="modelValue ? 'true' : 'false'"
    :disabled="disabled"
    @click="toggle"
  >
    <span class="box">
      <UiIcon v-if="modelValue" name="check" :stroke="3.4" class="tick" />
    </span>
    <UiIcon v-if="icon" :name="icon" class="glyph" />
    <span v-if="label" class="text">{{ label }}</span>
  </button>
</template>

<style scoped>
.ui-check {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--sr-text);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.ui-check.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  flex: none;
  border: 1.5px solid var(--sr-border-strong);
  border-radius: 4px;
  background: var(--sr-surface);
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.ui-check.is-on .box {
  border-color: var(--sr-accent);
  background: var(--sr-accent);
}

.tick {
  font-size: 10px;
  color: #ffffff;
}

.glyph {
  font-size: 15px;
  color: var(--sr-text-muted);
  transition: color 0.15s ease;
}

.ui-check.is-on .glyph {
  color: var(--sr-accent);
}

.text {
  white-space: nowrap;
}

.ui-check:hover:not(.is-disabled) .box {
  border-color: var(--sr-accent);
}

.ui-check:focus-visible {
  outline: 2px solid var(--sr-accent);
  outline-offset: 3px;
  border-radius: 5px;
}
</style>
