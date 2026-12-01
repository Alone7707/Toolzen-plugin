<script setup>
import SegChip from './SegChip.vue'
import SequenceCard from './SequenceCard.vue'
import UiField from './UiField.vue'
import { DATE_FORMATS } from '../lib/format.js'
import { INFO_FIELDS, POSITIONS } from '../lib/rules.js'

// 插入内容模式：内容可以是固定文本、序号或文件信息，插入到名称的开头、指定位置或末尾。
const props = defineProps({
  /** 插入规则对象。 */
  model: { type: Object, required: true },
  /** 编号配置（与自动编号共用）。 */
  sequence: { type: Object, required: true },
  /** 首个文件的预览结果。 */
  sample: { type: String, default: '' }
})

/** 内容类型选项。 */
const CONTENT_TYPES = [
  { value: 'text', label: '文本' },
  { value: 'sequence', label: '序号' },
  { value: 'fileInfo', label: '文件信息' }
]

/** 判断文件信息字段是否已选中。 */
function hasField(field) {
  return (props.model.infoFields || []).includes(field)
}

/** 切换文件信息字段。 */
function toggleField(field) {
  const fields = props.model.infoFields || []
  const index = fields.indexOf(field)
  if (index >= 0) fields.splice(index, 1)
  else fields.push(field)
}
</script>

<template>
  <div class="tzr-mode">
    <div class="tzr-insert-head">
      <span class="tzr-inline-label">内容：</span>
      <SegChip
        v-for="option in CONTENT_TYPES"
        :key="option.value"
        :label="option.label"
        tone="blue"
        :active="model.contentType === option.value"
        @click="model.contentType = option.value"
      />
      <span class="tzr-spacer" />
      <span class="tzr-inline-label">位置：</span>
      <SegChip
        v-for="option in POSITIONS"
        :key="option.value"
        :label="option.label"
        tone="pink"
        :active="model.position === option.value"
        @click="model.position = option.value"
      />
    </div>

    <div class="tzr-insert-body">
      <UiField v-if="model.contentType === 'text'" v-model="model.text" multiline :rows="1" size="lg" placeholder="固定文本" />
      <div v-else-if="model.contentType === 'sequence'" class="tzr-insert-sequence">
        <SequenceCard :model="sequence" floating />
        <p class="tzr-hint">序号会按列表当前顺序依次递增，设置与「自动编号」共用。</p>
      </div>
      <div v-else class="tzr-insert-info">
        <div class="tzr-chip-row">
          <SegChip
            v-for="field in INFO_FIELDS"
            :key="field.value"
            :label="field.label"
            tone="plain"
            :active="hasField(field.value)"
            @click="toggleField(field.value)"
          />
        </div>
        <p v-if="!(model.infoFields || []).length" class="tzr-hint">请选择要插入的信息字段，可多选</p>
        <div class="tzr-inline-group">
          <span class="tzr-inline-label">连接符</span>
          <UiField v-model="model.infoSeparator" :block="false" placeholder="—" />
          <span class="tzr-inline-label">日期格式</span>
          <UiField v-model="model.dateFormat" :options="DATE_FORMATS.map((item) => ({ value: item, label: item }))" :block="false" />
          <span class="tzr-inline-label">扩展名</span>
          <label class="tzr-check"><input v-model="model.keepExtensionDot" type="checkbox"> 带点</label>
        </div>
      </div>
    </div>

    <div class="tzr-mode-footer">
      <div class="tzr-inline-group">
        <template v-if="model.position === 'index'">
          <span class="tzr-inline-label">插到第</span>
          <UiField v-model="model.positionIndex" type="number" :block="false" placeholder="0" />
          <span class="tzr-inline-label">个字符之后</span>
        </template>
        <span v-else class="tzr-hint">插入完成后会自动清理名称首尾多余的分隔符。</span>
      </div>
      <span v-if="sample" class="tzr-sample">示例：{{ sample }}</span>
    </div>
  </div>
</template>

<style scoped>
.tzr-mode {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 24px 18px;
}

.tzr-insert-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tzr-spacer {
  flex: 1 1 auto;
}

.tzr-insert-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tzr-insert-sequence {
  display: flex;
  align-items: center;
  gap: 16px;
}

.tzr-insert-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tzr-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tzr-mode-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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
