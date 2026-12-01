<script setup>
/*
 * 全屏模式的「录哪一块屏幕」选择器。
 *
 * 需求：全屏录制是**单个显示器**的全屏，不是把所有显示器拼成一张超宽画面。
 * 因此必须能挑屏幕。这里用一条紧凑的胶囊行承载，选中项橙色高亮，
 * 与右侧配置栏、区域悬浮栏的选中语言保持一致。
 *
 * 只在屏幕多于一块时渲染：单屏时它只是噪音（直接录那块屏即可），
 * 这个判断放在 App.vue，组件本身不关心。
 */
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'ScreenPicker' })

defineProps({
  /** 屏幕列表，每项形如 { id, label, thumbnail, isPrimary }。 */
  screens: { type: Array, default: () => [] },
  /** 当前选中的屏幕 id。 */
  selectedId: { type: String, default: '' },
  /** 是否禁用交互（准备录制中）。 */
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['select'])
</script>

<template>
  <div class="sr-screen-picker" role="radiogroup" aria-label="选择要录制的屏幕">
    <span class="picker-label">录制屏幕</span>

    <div class="picker-list">
      <button
        v-for="screen in screens"
        :key="screen.id"
        type="button"
        class="screen-chip"
        :class="{ 'is-on': screen.id === selectedId }"
        role="radio"
        :aria-checked="screen.id === selectedId ? 'true' : 'false'"
        :disabled="disabled"
        :title="screen.label"
        @click="emit('select', screen.id)"
      >
        <span class="thumb">
          <img v-if="screen.thumbnail" :src="screen.thumbnail" alt="" class="thumb-img" />
          <UiIcon v-else name="monitor" class="thumb-icon" />
        </span>
        <span class="screen-name">{{ screen.label }}</span>
        <span v-if="screen.isPrimary" class="primary-badge">主</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.sr-screen-picker {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: none;
  min-width: 0;
}

.picker-label {
  flex: none;
  color: var(--sr-text-muted);
  font-size: 12px;
}

.picker-list {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}

.screen-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 9px 0 6px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 7px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.screen-chip:hover:not(.is-on):not(:disabled) {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

/* 选中态与其它选择器一致：橙色描边 + 浅橙底 + 深色字。 */
.screen-chip.is-on {
  border-color: var(--sr-accent);
  background: var(--sr-selected);
  color: var(--sr-text);
  font-weight: 600;
}

.screen-chip:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex: none;
  border-radius: 4px;
  background: var(--sr-hover);
  overflow: hidden;
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-icon {
  font-size: 13px;
  color: var(--sr-text-muted);
}

.screen-chip.is-on .thumb-icon {
  color: var(--sr-accent);
}

.primary-badge {
  padding: 0 4px;
  border-radius: 4px;
  background: var(--sr-accent);
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
  line-height: 14px;
}
</style>
