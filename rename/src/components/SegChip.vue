<script setup>
// 分段选择按钮：内容类型、位置、智能规则开关等共用。
defineProps({
  /** 显示文字。 */
  label: { type: String, default: '' },
  /** 是否选中。 */
  active: { type: Boolean, default: false },
  /** 选中配色：blue 用于内容类，pink 用于位置类，plain 用于普通开关。 */
  tone: { type: String, default: 'blue' },
  /** 是否禁用。 */
  disabled: { type: Boolean, default: false },
  /** 提示文字。 */
  title: { type: String, default: '' }
})

const emit = defineEmits(['click'])
</script>

<template>
  <button
    class="tzr-chip"
    :class="[`is-${tone}`, { 'is-active': active, 'is-disabled': disabled }]"
    type="button"
    :title="title"
    :disabled="disabled"
    @click="emit('click')"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<style scoped>
.tzr-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  border: 1px solid var(--tzr-line-chip);
  border-radius: 999px;
  background: var(--tzr-chip-bg);
  color: var(--tzr-text-2);
  font-family: inherit;
  font-size: 14px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.tzr-chip:hover:not(.is-disabled) {
  border-color: var(--tzr-line-strong);
  color: var(--tzr-text);
}

.tzr-chip.is-active.is-blue {
  border-color: transparent;
  background: var(--tzr-accent-soft);
  color: var(--tzr-accent);
  font-weight: 600;
}

.tzr-chip.is-active.is-pink {
  border-color: transparent;
  background: var(--tzr-pink-soft);
  color: var(--tzr-pink);
  font-weight: 600;
}

.tzr-chip.is-active.is-plain {
  border-color: var(--tzr-accent);
  background: var(--tzr-accent-soft);
  color: var(--tzr-accent);
}

.tzr-chip.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
