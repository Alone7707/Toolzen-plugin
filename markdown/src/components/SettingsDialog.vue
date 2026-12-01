<script setup>
/* 偏好设置：视图、排版、保存行为。所有项即时生效并持久化。 */
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdSettingsDialog' })

const props = defineProps({
  /** 设置对象。 */
  settings: { type: Object, required: true }
})

const emit = defineEmits(['update', 'close'])

/** 修改单项设置。 */
function set(key, value) {
  emit('update', { ...props.settings, [key]: value })
}

/** 数值类设置。 */
const WIDTHS = [
  { value: 680, label: '窄' },
  { value: 780, label: '标准' },
  { value: 920, label: '宽' }
]

/** 字号档位。 */
const FONT_SIZES = [
  { value: 15, label: '小' },
  { value: 16.5, label: '标准' },
  { value: 18, label: '大' }
]
</script>

<template>
  <div class="dlg" role="dialog" aria-modal="true" @mousedown.self="emit('close')">
    <div class="dlg__panel">
      <header class="dlg__head">
        <h2 class="dlg__title">偏好设置</h2>
        <button class="dlg__close" type="button" title="关闭" @click="emit('close')">
          <Icon name="close" :size="15" />
        </button>
      </header>

      <div class="dlg__body">
        <section class="dlg__section">
          <h3 class="dlg__label">排版</h3>
          <div class="dlg__row">
            <span class="dlg__row-label">正文字号</span>
            <div class="dlg__seg">
              <button
                v-for="item in FONT_SIZES"
                :key="item.value"
                class="dlg__seg-btn"
                :class="{ 'is-on': settings.fontSize === item.value }"
                type="button"
                @click="set('fontSize', item.value)"
              >
                {{ item.label }}
              </button>
            </div>
          </div>
          <div class="dlg__row">
            <span class="dlg__row-label">行宽</span>
            <div class="dlg__seg">
              <button
                v-for="item in WIDTHS"
                :key="item.value"
                class="dlg__seg-btn"
                :class="{ 'is-on': settings.contentWidth === item.value }"
                type="button"
                @click="set('contentWidth', item.value)"
              >
                {{ item.label }}
              </button>
            </div>
          </div>
        </section>

        <section class="dlg__section">
          <h3 class="dlg__label">行为</h3>
          <label class="dlg__check">
            <input
              type="checkbox"
              :checked="settings.autoDraft"
              @change="set('autoDraft', $event.target.checked)"
            />
            <span>
              <strong>自动保存草稿</strong>
              <small>停止输入 3 秒后写入宿主存储，意外退出可恢复。</small>
            </span>
          </label>
          <label class="dlg__check">
            <input
              type="checkbox"
              :checked="settings.focusMode"
              @change="set('focusMode', $event.target.checked)"
            />
            <span>
              <strong>专注模式</strong>
              <small>隐藏大纲与格式栏，编辑区居中。</small>
            </span>
          </label>
          <label class="dlg__check">
            <input
              type="checkbox"
              :checked="settings.showLineMarker"
              @change="set('showLineMarker', $event.target.checked)"
            />
            <span>
              <strong>当前行显示语法标记</strong>
              <small>关闭后，加粗、链接等标记始终隐藏，需要切换源码模式修改。</small>
            </span>
          </label>
        </section>

        <section class="dlg__section dlg__section--hint">
          <p class="dlg__hint">
            主题跟随客户端明暗设置。文件读写使用宿主授权，
            打开过的文件在本次会话内可直接保存。
          </p>
        </section>
      </div>

      <footer class="dlg__foot">
        <button class="dlg__btn" type="button" @click="emit('close')">完成</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.dlg {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 17, 21, 0.34);
  backdrop-filter: blur(2px);
}

.dlg__panel {
  display: flex;
  flex-direction: column;
  width: min(460px, 100%);
  max-height: 86vh;
  background: var(--surface);
  border: 1px solid var(--sep);
  border-radius: 14px;
  box-shadow: var(--shadow-pop);
  overflow: hidden;
}

.dlg__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--sep-soft);
}

.dlg__title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
}

.dlg__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.dlg__close:hover {
  background: var(--hover);
  color: var(--text);
}

.dlg__body {
  padding: 4px 18px 16px;
  overflow-y: auto;
}

.dlg__section {
  padding: 14px 0;
  border-bottom: 1px solid var(--sep-soft);
}

.dlg__section--hint {
  border-bottom: none;
  padding-bottom: 0;
}

.dlg__label {
  margin: 0 0 10px;
  color: var(--text-3);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.dlg__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 5px 0;
}

.dlg__row-label {
  color: var(--text-2);
  font-size: 13px;
}

.dlg__seg {
  display: flex;
  gap: 2px;
  padding: 2px;
  background: var(--surface-sunken);
  border-radius: 7px;
}

.dlg__seg-btn {
  min-width: 46px;
  height: 24px;
  padding: 0 9px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-2);
  font-size: 12px;
  cursor: pointer;
}

.dlg__seg-btn.is-on {
  background: var(--surface);
  color: var(--accent);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

.dlg__check {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 0;
  cursor: pointer;
}

.dlg__check input {
  margin: 3px 0 0;
  accent-color: var(--accent);
}

.dlg__check span {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dlg__check strong {
  font-size: 13px;
  font-weight: 550;
}

.dlg__check small {
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.6;
}

.dlg__hint {
  margin: 0;
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.75;
}

.dlg__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--sep-soft);
}

.dlg__btn {
  height: 30px;
  padding: 0 16px;
  border: 1px solid var(--sep);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text);
  font-size: 12.5px;
  cursor: pointer;
}

.dlg__btn:hover {
  background: var(--hover);
}
</style>
