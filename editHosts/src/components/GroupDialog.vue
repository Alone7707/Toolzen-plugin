<script setup>
import { nextTick, onMounted, ref } from 'vue'

defineOptions({ name: 'HostsGroupDialog' })

const props = defineProps({
  /** 弹层标题。 */
  title: { type: String, default: '新建分组' },
  /** 初始名称。 */
  value: { type: String, default: '' },
  /** 确认按钮文案。 */
  confirmText: { type: String, default: '创建' }
})

const emit = defineEmits(['confirm', 'close'])

const inputRef = ref(null)
const name = ref(props.value)
const error = ref('')

onMounted(async () => {
  await nextTick()
  inputRef.value?.focus()
  inputRef.value?.select()
})

/** 校验并提交名称。 */
function submit() {
  const value = name.value.trim()
  if (!value) {
    error.value = '请输入分组名称'
    return
  }
  if (value.length > 30) {
    error.value = '分组名称最多 30 个字符'
    return
  }
  emit('confirm', value)
}
</script>

<template>
  <div class="dialog" role="dialog" aria-modal="true" :aria-label="title" @keydown.esc="emit('close')">
    <div class="dialog__mask" @click="emit('close')" />
    <form class="dialog__panel" @submit.prevent="submit">
      <h2 class="dialog__title">{{ title }}</h2>
      <label class="dialog__field">
        <span class="dialog__label">分组名称</span>
        <input
          ref="inputRef"
          v-model="name"
          type="text"
          maxlength="30"
          placeholder="例如：预发布环境"
          @input="error = ''"
        />
      </label>
      <p v-if="error" class="dialog__error" role="alert">{{ error }}</p>
      <footer class="dialog__foot">
        <button type="button" class="dialog__ghost" @click="emit('close')">取消</button>
        <button type="submit" class="dialog__primary">{{ confirmText }}</button>
      </footer>
    </form>
  </div>
</template>

<style scoped>
.dialog {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 24px;
}

.dialog__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
}

.dialog__panel {
  position: relative;
  width: min(360px, 100%);
  padding: 20px 20px 16px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
}

.dialog__title {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 600;
}

.dialog__field {
  display: grid;
  gap: 6px;
}

.dialog__label {
  color: var(--text-2);
  font-size: 12px;
}

.dialog__field input {
  width: 100%;
  min-height: 30px;
  padding: 5px 9px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--field);
  color: var(--text);
  font-size: 12.5px;
  outline: none;
}

.dialog__field input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.dialog__error {
  margin: 8px 0 0;
  color: var(--danger);
  font-size: 12px;
}

.dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.dialog__ghost,
.dialog__primary {
  min-height: 28px;
  padding: 4px 16px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  cursor: pointer;
}

.dialog__ghost {
  border: 1px solid var(--sep);
  background: var(--surface);
  color: var(--text);
}

.dialog__ghost:hover {
  background: var(--surface-2);
}

.dialog__primary {
  border: 0;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
}

.dialog__primary:hover {
  filter: brightness(1.08);
}
</style>
