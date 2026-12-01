<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { ipKind } from '../lib/parse.js'

defineOptions({ name: 'HostsMappingDialog' })

const props = defineProps({
  /** 编辑时传入的原始行，新增时为 null。 */
  row: { type: Object, default: null }
})

const emit = defineEmits(['save', 'close'])

const addressRef = ref(null)
const address = ref(props.row?.address || '')
const hostText = ref((props.row?.hosts || []).join(' '))
const comment = ref(props.row?.comment || '')
const error = ref('')

/** 编辑与新增用不同标题。 */
const title = computed(() => (props.row ? '编辑映射' : '新增映射'))

onMounted(async () => {
  await nextTick()
  addressRef.value?.focus()
  addressRef.value?.select()
})

/** 主机名支持空格、逗号、分号分隔。 */
function splitHosts(value) {
  return String(value).split(/[\s,;，；]+/).map((item) => item.trim()).filter(Boolean)
}

/** 校验并提交。 */
function submit() {
  const ip = address.value.trim()
  if (!ip) {
    error.value = '请填写 IP 地址'
    return
  }
  if (!ipKind(ip)) {
    error.value = 'IP 地址格式不正确，例如 127.0.0.1'
    return
  }
  const hosts = splitHosts(hostText.value)
  if (!hosts.length) {
    error.value = '请至少填写一个主机名'
    return
  }
  if (hosts.some((host) => host.includes('#'))) {
    error.value = '主机名里不能包含 # 号'
    return
  }
  const note = comment.value.trim().replace(/#/g, '').trim()
  emit('save', { address: ip, hosts, comment: note })
}
</script>

<template>
  <div class="hsx-mapdialog" role="dialog" aria-modal="true" :aria-label="title" @keydown.esc="emit('close')">
    <div class="hsx-mapdialog__mask" @click="emit('close')" />
    <form class="hsx-mapdialog__panel" @submit.prevent="submit">
      <h2 class="hsx-mapdialog__title">{{ title }}</h2>

      <label class="hsx-mapdialog__field">
        <span class="hsx-mapdialog__label">IP 地址</span>
        <input
          ref="addressRef"
          v-model="address"
          type="text"
          spellcheck="false"
          placeholder="127.0.0.1"
          @input="error = ''"
        />
      </label>

      <label class="hsx-mapdialog__field">
        <span class="hsx-mapdialog__label">主机名</span>
        <input
          v-model="hostText"
          type="text"
          spellcheck="false"
          placeholder="dev.example.com api.dev.example.com"
          @input="error = ''"
        />
        <span class="hsx-mapdialog__hint">多个主机名用空格分隔，可写在同一行</span>
      </label>

      <label class="hsx-mapdialog__field">
        <span class="hsx-mapdialog__label">备注（可选）</span>
        <input
          v-model="comment"
          type="text"
          placeholder="本地接口"
          @input="error = ''"
        />
      </label>

      <p v-if="error" class="hsx-mapdialog__error" role="alert">{{ error }}</p>

      <footer class="hsx-mapdialog__foot">
        <button type="button" class="hsx-mapdialog__ghost" @click="emit('close')">取消</button>
        <button type="submit" class="hsx-mapdialog__primary">{{ row ? '保存' : '添加' }}</button>
      </footer>
    </form>
  </div>
</template>

<style scoped>
.hsx-mapdialog {
  position: absolute;
  inset: 0;
  z-index: 42;
  display: grid;
  place-items: center;
  padding: 24px;
}

.hsx-mapdialog__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
}

.hsx-mapdialog__panel {
  position: relative;
  box-sizing: border-box;
  width: min(440px, 100%);
  padding: 20px 20px 16px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
}

.hsx-mapdialog__title {
  margin: 0 0 16px;
  font-size: 15px;
  font-weight: 600;
}

.hsx-mapdialog__field {
  display: grid;
  gap: 6px;
}

.hsx-mapdialog__field + .hsx-mapdialog__field {
  margin-top: 14px;
}

.hsx-mapdialog__label {
  color: var(--text-2);
  font-size: 12px;
}

.hsx-mapdialog__field input {
  box-sizing: border-box;
  width: 100%;
  min-height: 30px;
  padding: 5px 9px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--field);
  color: var(--text);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 12.5px;
  outline: none;
}

.hsx-mapdialog__field input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.hsx-mapdialog__hint {
  color: var(--text-3);
  font-size: 11.5px;
}

.hsx-mapdialog__error {
  margin: 10px 0 0;
  color: var(--danger);
  font-size: 12px;
}

.hsx-mapdialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
}

.hsx-mapdialog__ghost,
.hsx-mapdialog__primary {
  min-height: 28px;
  padding: 4px 16px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  cursor: pointer;
}

.hsx-mapdialog__ghost {
  border: 1px solid var(--sep);
  background: var(--surface);
  color: var(--text);
}

.hsx-mapdialog__ghost:hover {
  background: var(--surface-2);
}

.hsx-mapdialog__primary {
  border: 0;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
}

.hsx-mapdialog__primary:hover {
  filter: brightness(1.08);
}
</style>
