<script setup>
/* 通用确认弹层：用于放弃未保存修改等不可逆操作。 */
defineOptions({ name: 'TzmdConfirmDialog' })

const props = defineProps({
  /** 标题。 */
  title: { type: String, default: '确认操作' },
  /** 正文说明。 */
  body: { type: String, default: '' },
  /** 确认按钮文案。 */
  confirmLabel: { type: String, default: '确定' },
  /** 取消按钮文案。 */
  cancelLabel: { type: String, default: '取消' },
  /** 是否危险操作。 */
  danger: { type: Boolean, default: false }
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <div class="cf" role="dialog" aria-modal="true" @mousedown.self="emit('cancel')">
    <div class="cf__panel">
      <h2 class="cf__title">{{ title }}</h2>
      <p v-if="body" class="cf__body">{{ body }}</p>
      <div class="cf__actions">
        <button class="cf__btn" type="button" @click="emit('cancel')">{{ cancelLabel }}</button>
        <button
          class="cf__btn cf__btn--primary"
          :class="{ 'is-danger': danger }"
          type="button"
          @click="emit('confirm')"
        >
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cf {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 17, 21, 0.34);
  backdrop-filter: blur(2px);
}

.cf__panel {
  width: min(380px, 100%);
  padding: 20px 20px 16px;
  border: 1px solid var(--sep);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
}

.cf__title {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 650;
}

.cf__body {
  margin: 0 0 18px;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.75;
}

.cf__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.cf__btn {
  height: 30px;
  padding: 0 15px;
  border: 1px solid var(--sep);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text);
  font-size: 12.5px;
  cursor: pointer;
}

.cf__btn:hover {
  background: var(--hover);
}

.cf__btn--primary {
  border-color: transparent;
  background: var(--accent);
  color: #fff;
}

.cf__btn--primary:hover {
  background: var(--accent);
  filter: brightness(1.06);
}

.cf__btn--primary.is-danger {
  background: var(--danger);
  color: #fff;
}
</style>
