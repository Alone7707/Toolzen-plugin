<script setup>
import SegChip from './SegChip.vue'
import SequenceCard from './SequenceCard.vue'
import UiField from './UiField.vue'

// 自动编号模式：前面字符 + 编号 + 后面字符；也可选择保留原文件名，只把编号插到首尾。
defineProps({
  /** 自动编号规则对象。 */
  model: { type: Object, required: true },
  /** 首个文件的预览结果。 */
  sample: { type: String, default: '' }
})
</script>

<template>
  <div class="tzr-mode">
    <div class="tzr-number-row">
      <UiField v-model="model.prefix" size="lg" placeholder="序号前面字符" clearable />
      <SequenceCard :model="model.sequence" floating />
      <UiField v-model="model.suffix" size="lg" placeholder="序号后面字符" clearable />
    </div>
    <div class="tzr-mode-footer">
      <div class="tzr-inline-group">
        <label class="tzr-check"><input v-model="model.keepOriginal" type="checkbox"> 保留原文件名</label>
        <template v-if="model.keepOriginal">
          <span class="tzr-inline-label">编号位置</span>
          <SegChip
            v-for="option in [{ value: 'start', label: '开头' }, { value: 'end', label: '末尾' }]"
            :key="option.value"
            :label="option.label"
            tone="pink"
            :active="model.originalPosition === option.value"
            @click="model.originalPosition = option.value"
          />
        </template>
      </div>
      <span v-if="sample" class="tzr-sample">示例：{{ sample }}</span>
    </div>
  </div>
</template>

<style scoped>
.tzr-mode {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 18px 12px;
}

/*
 * 主行：前面字符 / 编号卡片 / 后面字符。
 * 卡片是固定的两列设置块，两侧输入各占剩余空间；窄窗口下整体换行，
 * 避免卡片被压扁成一条。
 */
.tzr-number-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px 16px;
}

.tzr-number-row :deep(.tzr-field) {
  flex: 1 1 120px;
  min-width: 0;
}

.tzr-number-row :deep(.tzr-seq-card) {
  flex: none;
}

.tzr-mode-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 20px;
}

.tzr-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--tzr-text-2);
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}

.tzr-check input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--tzr-accent);
  cursor: pointer;
}
</style>
