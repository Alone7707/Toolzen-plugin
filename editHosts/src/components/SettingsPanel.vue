<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import UiIcon from './UiIcon.vue'
import { detectPlatform, platformDefaultPathLabel } from '../lib/hosts.js'

defineOptions({ name: 'HostsSettingsPanel' })

const props = defineProps({
  /** 当前 hosts 路径。 */
  hostsPath: { type: String, default: '' },
  /** 写入时是否在末尾补换行。 */
  appendBlankLine: { type: Boolean, default: true },
  /** 是否为默认路径。 */
  isDefaultPath: { type: Boolean, default: true },
  /** 宿主 API，用于判断平台。 */
  api: { type: Object, default: null }
})

/** 当前平台是否 Windows。 */
const isWindows = computed(() => detectPlatform(props.api) === 'win32')
/** 当前平台的默认路径。 */
const defaultPath = computed(() => platformDefaultPathLabel(props.api))

const emit = defineEmits(['save', 'close'])

const pathRef = ref(null)
const draftPath = ref(props.hostsPath)
const appendBlankLine = ref(props.appendBlankLine)
const error = ref('')

onMounted(async () => {
  await nextTick()
  pathRef.value?.focus()
})

/** 绝对路径判断：盘符、UNC 或 Unix 根路径。 */
function isAbsolute(path) {
  return /^[a-zA-Z]:[\\/]/.test(path) || /^\\\\/.test(path) || path.startsWith('/')
}

/** 校验并提交。 */
function submit() {
  const path = draftPath.value.trim()
  if (!path) {
    error.value = 'hosts 文件路径不能为空'
    return
  }
  if (!isAbsolute(path)) {
    error.value = `请输入绝对路径，例如 ${defaultPath.value}`
    return
  }
  emit('save', { hostsPath: path, appendBlankLine: appendBlankLine.value })
}
</script>

<template>
  <div class="settings" role="dialog" aria-modal="true" aria-labelledby="settings-title" @keydown.esc="emit('close')">
    <div class="settings__mask" @click="emit('close')" />
    <form class="settings__panel" @submit.prevent="submit">
      <header class="settings__head">
        <h2 id="settings-title" class="settings__title">设置</h2>
        <button type="button" class="settings__icon" aria-label="关闭" @click="emit('close')">
          <UiIcon name="close" :size="14" />
        </button>
      </header>

      <div class="settings__body">
        <label class="settings__field">
          <span class="settings__label">hosts 文件路径</span>
          <input
            ref="pathRef"
            v-model="draftPath"
            type="text"
            spellcheck="false"
            :placeholder="defaultPath"
            @input="error = ''"
          />
          <span class="settings__hint">
            {{ isDefaultPath ? '当前为系统默认路径' : '当前为自定义路径' }}。
            <button
              type="button"
              class="settings__inline"
              @click="draftPath = defaultPath"
            >
              恢复默认路径
            </button>
          </span>
        </label>

        <label class="settings__check">
          <input v-model="appendBlankLine" type="checkbox" />
          <span>
            写入时在文件末尾补一个换行
            <small>避免后续手工追加的内容与最后一行粘连</small>
          </span>
        </label>

        <p v-if="!isWindows" class="settings__note">
          {{ defaultPath }} 归 root 所有。若写入时提示权限不足，在终端执行一次
          <code>sudo chown $USER {{ defaultPath }}</code>
          后即可直接写入。
        </p>

        <p v-if="error" class="settings__error" role="alert">{{ error }}</p>
      </div>

      <footer class="settings__foot">
        <button type="button" class="settings__ghost" @click="emit('close')">取消</button>
        <button type="submit" class="settings__primary">保存</button>
      </footer>
    </form>
  </div>
</template>

<style scoped>
.settings {
  position: absolute;
  inset: 0;
  z-index: 35;
  display: grid;
  place-items: center;
  padding: 24px;
}

.settings__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
}

.settings__panel {
  position: relative;
  display: grid;
  width: min(480px, 100%);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
}

.settings__head {
  display: flex;
  align-items: center;
  padding: 16px 18px 8px;
}

.settings__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.settings__icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin-left: auto;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--pressed);
  color: var(--text-2);
  cursor: pointer;
}

.settings__icon:hover {
  color: var(--text);
}

.settings__body {
  display: grid;
  gap: 16px;
  padding: 4px 18px 8px;
}

.settings__field {
  display: grid;
  gap: 6px;
}

.settings__label {
  color: var(--text-2);
  font-size: 12px;
}

.settings__field input {
  width: 100%;
  min-height: 30px;
  padding: 5px 9px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--field);
  color: var(--text);
  font-family: "SF Mono", ui-monospace, Consolas, monospace;
  font-size: 12px;
  outline: none;
}

.settings__field input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--focus);
}

.settings__hint {
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.6;
}

.settings__inline {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 11.5px;
  cursor: pointer;
}

.settings__inline:hover {
  text-decoration: underline;
}

.settings__check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--text);
  font-size: 12.5px;
  line-height: 1.5;
  cursor: pointer;
}

.settings__check input {
  margin: 2px 0 0;
  accent-color: var(--accent);
}

.settings__check small {
  display: block;
  margin-top: 1px;
  color: var(--text-3);
  font-size: 11.5px;
}

.settings__note {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-sunken);
  color: var(--text-2);
  font-size: 11.5px;
  line-height: 1.7;
}

.settings__note code {
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--pressed);
  font-family: "SF Mono", ui-monospace, Consolas, monospace;
  font-size: 11px;
  word-break: break-all;
}

.settings__error {
  margin: 0;
  color: var(--danger);
  font-size: 12px;
}

.settings__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 18px 14px;
}

.settings__ghost,
.settings__primary {
  min-height: 28px;
  padding: 4px 16px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  cursor: pointer;
}

.settings__ghost {
  border: 1px solid var(--sep);
  background: var(--surface);
  color: var(--text);
}

.settings__ghost:hover {
  background: var(--surface-2);
}

.settings__primary {
  border: 0;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
}

.settings__primary:hover {
  filter: brightness(1.08);
}
</style>
