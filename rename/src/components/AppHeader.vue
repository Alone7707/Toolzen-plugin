<script setup>
import { computed } from 'vue'
import UiIcon from './UiIcon.vue'

// 顶部：插件标题、进入来源、模式切换。
const props = defineProps({
  /** 当前模式。 */
  mode: { type: String, default: 'find' },
  /** 模式列表。 */
  modes: { type: Array, default: () => [] },
  /** 来源描述对象 { kind, label, detail }。 */
  source: { type: Object, default: null },
  /** 列表里的文件数。 */
  count: { type: Number, default: 0 },
  /** 是否正在读取。 */
  busy: { type: Boolean, default: false }
})

const emit = defineEmits(['set-mode', 'refresh-source'])

/** 来源说明：只做悬停提示，不占一整行。 */
const sourceHint = computed(() => {
  const label = props.source?.label || '还没有文件'
  const count = props.count ? ` · ${props.count} 个` : ''
  return `当前来源：${label}${count}`
})
</script>

<template>
  <header class="tzr-head" :data-source="source?.label || ''" :data-count="count">
    <span class="tzr-brand">
      <UiIcon name="tag" :size="18" />
      <b>批量重命名</b>
    </span>

    <nav class="tzr-modes">
      <button
        v-for="item in modes"
        :key="item.value"
        class="tzr-mode-chip"
        :class="{ 'is-active': mode === item.value }"
        type="button"
        @click="emit('set-mode', item.value)"
      >
        <UiIcon :name="item.icon" :size="16" />
        <span>{{ item.label }}</span>
      </button>
    </nav>

    <div class="tzr-head-tools">
      <button class="tzr-text-btn" type="button" :title="`${sourceHint}；点这里重新识别`" :disabled="busy" @click="emit('refresh-source')">
        <UiIcon name="refresh" :size="16" />
        <span class="tzr-tool-label">{{ busy ? '读取中…' : '重新识别' }}</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.tzr-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* 真实客户端窗口只有 ~751px 宽：放不下时右侧一组整体换行，绝不挤压模式胶囊。 */
  flex-wrap: wrap;
  gap: 6px 16px;
  flex: none;
  padding: 8px 14px 6px;
}

.tzr-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex: none;
  color: var(--tzr-text);
  font-size: 15px;
}

.tzr-brand b {
  font-weight: 600;
  letter-spacing: 0.2px;
}

.tzr-modes {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
  padding: 3px;
  border-radius: 10px;
  background: var(--tzr-fill-soft);
}

.tzr-mode-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  /* 关键：不参与收缩、不换行，否则窗口一窄就变成一字一行。 */
  flex: none;
  white-space: nowrap;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--tzr-text-2);
  font-family: inherit;
  font-size: 13.5px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.tzr-mode-chip:hover {
  color: var(--tzr-text);
}

.tzr-mode-chip.is-active {
  background: var(--tzr-panel);
  color: var(--tzr-accent);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
}

.tzr-head-tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  margin-left: auto;
}

/*
 * 窄窗口（真实客户端约 751px）：三个工具按钮只留图标，靠 title 悬停说明来源与用途，
 * 这样头部永远只有一行，不再把来源与诊断挤到第二行。
 */
@media (max-width: 1100px) {
  .tzr-tool-label {
    display: none;
  }

  .tzr-text-btn {
    padding: 0 6px;
  }

  .tzr-mode-chip {
    padding: 0 10px;
    font-size: 13px;
  }
}

@media (max-width: 700px) {
  .tzr-mode-chip {
    gap: 4px;
    padding: 0 8px;
    font-size: 12.5px;
  }

  .tzr-brand b {
    font-size: 14px;
  }
}

.tzr-text-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.tzr-text-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
</style>
