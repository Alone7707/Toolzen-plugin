<script setup>
import { computed } from 'vue'
import UiField from './UiField.vue'
import { NUMBER_TYPES, formatNumber, supportsPadding, toSequenceNumber } from '../lib/format.js'

// 编号设置卡片：开始序号、序号类型、固定位数、步长。自动编号与插入内容共用。
const props = defineProps({
  /** 编号配置对象。 */
  model: { type: Object, required: true },
  /** 是否使用浮起卡片外观。 */
  floating: { type: Boolean, default: false }
})

/** 前三个序号的示例文本。 */
const sample = computed(() => {
  // toSequenceNumber 而非 `Number(x) || 1`：后者对 Infinity 失效，
  // 而「效果」这一行本身就会走 formatNumber —— 填个 1e999 进来，
  // 预览先卡死，根本轮不到用户点执行。
  const start = toSequenceNumber(props.model.start, 1)
  const step = toSequenceNumber(props.model.step, 1)
  return [0, 1, 2].map((offset) => formatNumber(start + offset * step, props.model)).join('、')
})
</script>

<template>
  <div class="tzr-seq-card" :class="{ 'is-floating': floating }">
    <UiField v-model="model.start" label="开始序号" type="number" placeholder="1" />
    <UiField v-model="model.type" label="序号类型" :options="NUMBER_TYPES" />
    <UiField
      v-model="model.pad"
      label="固定位数"
      type="number"
      placeholder="0"
      :disabled="!supportsPadding(model.type)"
      suffix="不足补 0"
    />
    <UiField v-model="model.step" label="步长" type="number" placeholder="1" />
    <div class="tzr-seq-sample">效果：{{ sample }}</div>
  </div>
</template>

<style scoped>
.tzr-seq-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

/*
 * 浮起卡片（自动编号 / 插入内容的序号）：四个字段两列排布，效果行压到同一行内，
 * 高度从 267px 降到约 130px —— 这是「别占太大位置」的量化目标。
 */
.tzr-seq-card.is-floating {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 10px;
  width: min(340px, 100%);
  padding: 10px 12px;
  border: 1px solid var(--tzr-line);
  border-radius: 10px;
  background: var(--tzr-panel);
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
}

/* 字段本身压矮一档：标签 + 输入挤在同一行，省掉每行约 16px。 */
.tzr-seq-card.is-floating :deep(.tzr-field) {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  min-height: 34px;
  padding: 0 10px;
}

.tzr-seq-card.is-floating :deep(.tzr-field-label) {
  flex: none;
  font-size: 12px;
}

/*
 * 输入框改成弹性项、宽度自适应：标签与后缀都排在同一行里，
 * 不再让绝对定位的「不足补 0」压在数字上面。
 */
.tzr-seq-card.is-floating :deep(.tzr-field-input) {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
  font-size: 14px;
  text-align: right;
}

.tzr-seq-card.is-floating :deep(.tzr-field-suffix) {
  position: static;
  flex: none;
  font-size: 11px;
  white-space: nowrap;
  transform: none;
}

/* 效果行跨两列，做成卡片底部的一条说明。 */
.tzr-seq-card.is-floating .tzr-seq-sample {
  grid-column: 1 / -1;
  padding-top: 2px;
  border-top: 1px dashed var(--tzr-line);
}

.tzr-seq-sample {
  color: var(--tzr-text-3);
  font-size: 12px;
  line-height: 1.4;
}
</style>
