<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { DEFAULT_BASE_URL, DEFAULT_MODEL } from './translate.js'

const props = defineProps({
  /** 当前生效的设置，作为编辑初值。 */
  settings: { type: Object, required: true }
})
const emit = defineEmits(['save', 'close'])

// 编辑副本：关闭面板前不改动实际设置，取消即丢弃。
const draft = reactive({ ...props.settings })
// API Key 默认掩码显示，避免截图或投屏时泄露。
const showKey = ref(false)

watch(() => props.settings, (value) => Object.assign(draft, value))

const temperatureText = computed(() => Number(draft.temperature || 0).toFixed(1))

/** 提交编辑结果。 */
function handleSave() {
  emit('save', { ...draft })
}

/** 把各项恢复成内置默认值，仍由用户点保存后才生效。 */
function resetDefaults() {
  Object.assign(draft, {
    baseUrl: DEFAULT_BASE_URL,
    model: DEFAULT_MODEL,
    temperature: 0.3,
    stream: true,
    customPrompt: ''
  })
}
</script>

<template>
  <div class="at-settings" @click.self="emit('close')">
    <div class="at-settings__panel">
      <header class="at-settings__head">
        <h2>翻译设置</h2>
        <button class="at-settings__close" type="button" @click="emit('close')">✕</button>
      </header>

      <div class="at-settings__body">
        <div class="at-field">
          <span class="at-field__label">智谱 API Key</span>
          <div class="at-field__key">
            <input
              v-model.trim="draft.apiKey"
              :type="showKey ? 'text' : 'password'"
              placeholder="xxxxxxxxxxxx.xxxxxxxxxxxxxxxx"
              spellcheck="false"
              autocomplete="off"
            />
            <button type="button" @click="showKey = !showKey">{{ showKey ? '隐藏' : '显示' }}</button>
          </div>
          <small>只保存在本机插件存储里，不会上传到任何第三方。可在 open.bigmodel.cn 的「API Keys」页申请。</small>
        </div>

        <div class="at-field at-field--row">
          <label class="at-field__half">
            <span class="at-field__label">模型</span>
            <input v-model.trim="draft.model" spellcheck="false" placeholder="glm-4.7-flash" />
          </label>
          <label class="at-field__half">
            <span class="at-field__label">接口地址</span>
            <input v-model.trim="draft.baseUrl" spellcheck="false" placeholder="https://open.bigmodel.cn/api/paas/v4/chat/completions" />
          </label>
        </div>

        <div class="at-field at-field--row">
          <label class="at-field__half">
            <span class="at-field__label">温度 <em>{{ temperatureText }}</em></span>
            <input v-model.number="draft.temperature" type="range" min="0" max="1" step="0.1" />
          </label>
          <label class="at-field__half at-field__half--switch">
            <span class="at-field__label">流式输出</span>
            <button
              class="at-switch"
              :class="{ 'is-on': draft.stream }"
              type="button"
              role="switch"
              :aria-checked="draft.stream"
              @click="draft.stream = !draft.stream"
            >
              <span class="at-switch__dot" />
              <span class="at-switch__text">{{ draft.stream ? '逐字返回' : '等待完整结果' }}</span>
            </button>
          </label>
        </div>

        <label class="at-field">
          <span class="at-field__label">自定义系统提示词</span>
          <textarea
            v-model="draft.customPrompt"
            rows="4"
            spellcheck="false"
            placeholder="留空则使用内置提示词。可用 {target} 代表目标语言，例如：把下面的内容翻译成{target}，只输出译文。"
          />
          <small>温度越高译文越灵活，越低越稳定；翻译场景建议 0.2 ~ 0.4。</small>
        </label>
      </div>

      <footer class="at-settings__foot">
        <button type="button" @click="resetDefaults">恢复默认</button>
        <div class="at-settings__actions">
          <button type="button" @click="emit('close')">取消</button>
          <button class="is-primary" type="button" @click="handleSave">保存</button>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.at-settings {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(20, 19, 17, 0.42);
  backdrop-filter: blur(2px);
}

.at-settings__panel {
  display: flex;
  flex-direction: column;
  width: min(560px, 100%);
  max-height: 100%;
  overflow: hidden;
  color: var(--at-fg);
  background: var(--at-panel);
  border: 1px solid var(--at-border);
  border-radius: 12px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
}

.at-settings__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--at-border);
}

.at-settings__head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.at-settings__close {
  width: 26px;
  height: 26px;
  color: var(--at-muted);
  font-size: 13px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
}

.at-settings__close:hover {
  color: var(--at-fg);
  border-color: var(--at-border);
}

.at-settings__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  padding: 16px;
  overflow-y: auto;
}

.at-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.at-field--row {
  flex-direction: row;
  gap: 12px;
}

.at-field__half {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.at-field__label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--at-muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.at-field__label em {
  color: var(--at-accent);
  font-style: normal;
  font-family: Consolas, "Cascadia Mono", monospace;
  font-size: 11px;
  letter-spacing: 0;
}

.at-field small {
  color: var(--at-muted);
  font-size: 11px;
  line-height: 1.5;
}

.at-field input[type="text"],
.at-field input[type="password"],
.at-field input:not([type]),
.at-field textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 8px 10px;
  color: var(--at-fg);
  font-family: inherit;
  font-size: 12px;
  background: var(--at-input);
  border: 1px solid var(--at-border);
  border-radius: 7px;
  outline: none;
}

.at-field input:focus,
.at-field textarea:focus {
  border-color: var(--at-accent);
}

.at-field textarea {
  resize: vertical;
  line-height: 1.6;
}

.at-field__key {
  display: flex;
  gap: 8px;
}

.at-field__key input {
  flex: 1;
  min-width: 0;
  font-family: Consolas, "Cascadia Mono", monospace;
}

.at-field__key button {
  flex: none;
  padding: 0 12px;
  color: var(--at-muted);
  font-size: 12px;
  background: var(--at-input);
  border: 1px solid var(--at-border);
  border-radius: 7px;
  cursor: pointer;
}

.at-field__key button:hover {
  color: var(--at-fg);
}

.at-switch {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 6px;
  color: var(--at-muted);
  font-size: 12px;
  background: var(--at-input);
  border: 1px solid var(--at-border);
  border-radius: 7px;
  cursor: pointer;
}

.at-switch__dot {
  width: 26px;
  height: 16px;
  background: var(--at-border);
  border-radius: 999px;
  transition: background 0.16s ease;
  position: relative;
}

.at-switch__dot::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  background: var(--at-panel);
  border-radius: 50%;
  transition: transform 0.16s ease;
}

.at-switch.is-on {
  color: var(--at-accent);
  border-color: var(--at-accent);
}

.at-switch.is-on .at-switch__dot {
  background: var(--at-accent);
}

.at-switch.is-on .at-switch__dot::after {
  transform: translateX(10px);
}

.at-settings__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid var(--at-border);
}

.at-settings__actions {
  display: flex;
  gap: 8px;
}

.at-settings__foot button {
  padding: 7px 14px;
  color: var(--at-fg);
  font-size: 12px;
  background: var(--at-input);
  border: 1px solid var(--at-border);
  border-radius: 7px;
  cursor: pointer;
}

.at-settings__foot button:hover {
  border-color: var(--at-accent);
}

.at-settings__foot button.is-primary {
  color: #fff;
  background: var(--at-accent);
  border-color: var(--at-accent);
}

.at-settings__foot button.is-primary:hover {
  filter: brightness(1.08);
}
</style>
