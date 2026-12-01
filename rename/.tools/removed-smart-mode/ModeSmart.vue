<script setup>
import { computed, ref } from 'vue'
import SegChip from './SegChip.vue'
import UiField from './UiField.vue'
import { CASE_MODES, SMART_OPS, SMART_PRESETS, SPACE_MODES } from '../lib/rules.js'

// 智能重命名模式：按组勾选清理动作，或一键套用预设。
const props = defineProps({
  /** 智能重命名规则对象。 */
  model: { type: Object, required: true },
  /** 首个文件的预览结果。 */
  sample: { type: String, default: '' }
})

/** 当前叠加的预设（用于高亮）。 */
const activePreset = ref('')

/** 按分组整理动作定义。 */
const groups = computed(() => {
  const order = ['清理', '空格与标点', '大小写', '数字与日期', '归纳']
  return order
    .map((title) => ({ title, ops: SMART_OPS.filter((op) => op.group === title) }))
    .filter((group) => group.ops.length)
})

/** 切换一个动作。 */
function toggle(id) {
  props.model.on[id] = !props.model.on[id]
  activePreset.value = ''
}

/** 套用预设。 */
function applyPreset(preset) {
  for (const op of SMART_OPS) props.model.on[op.id] = Boolean(preset.on?.[op.id])
  props.model.spaceTo = preset.spaceTo || 'space'
  props.model.caseMode = preset.caseMode || 'keep'
  if (preset.truncateLength) props.model.truncateLength = preset.truncateLength
  activePreset.value = preset.id
}

/** 重置为默认勾选。 */
function reset() {
  props.model.on = {
    removeUrl: true,
    removeContact: true,
    removeAdBracket: true,
    removeBracket: false,
    removeEmoji: true,
    removeTimestamp: true,
    fullToHalf: true,
    trim: true,
    collapseSpace: true,
    chinesePunct: true,
    removeLeadingIndex: true,
    chineseNumber: true,
    normalizeDate: false,
    collapseRepeat: false,
    toSimplified: false,
    removeSymbols: false,
    truncate: false
  }
  props.model.spaceTo = 'underscore'
  props.model.caseMode = 'keep'
  activePreset.value = ''
}
</script>

<template>
  <div class="tzr-mode">
    <div class="tzr-preset-row">
      <span class="tzr-inline-label">预设</span>
      <SegChip
        v-for="preset in SMART_PRESETS"
        :key="preset.id"
        :label="preset.label"
        tone="plain"
        :active="activePreset === preset.id"
        @click="applyPreset(preset)"
      />
      <button class="tzr-text-btn" type="button" @click="reset">恢复默认</button>
    </div>

    <div class="tzr-group-list">
      <div v-for="group in groups" :key="group.title" class="tzr-group">
        <span class="tzr-group-title">{{ group.title }}</span>
        <div class="tzr-chip-row">
          <SegChip
            v-for="op in group.ops"
            :key="op.id"
            :label="op.label"
            :title="op.hint"
            tone="plain"
            :active="model.on[op.id]"
            @click="toggle(op.id)"
          />
        </div>
      </div>
    </div>

    <div class="tzr-mode-footer">
      <div class="tzr-inline-group">
        <span class="tzr-inline-label">空格替换为</span>
        <UiField v-model="model.spaceTo" :options="SPACE_MODES" :block="false" />
        <span class="tzr-inline-label">大小写</span>
        <UiField v-model="model.caseMode" :options="CASE_MODES" :block="false" />
        <template v-if="model.on.truncate">
          <span class="tzr-inline-label">截断到</span>
          <UiField v-model="model.truncateLength" type="number" :block="false" placeholder="60" />
          <span class="tzr-inline-label">个字符</span>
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
  gap: 14px;
  padding: 18px 24px;
}

.tzr-preset-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.tzr-group-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tzr-group {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.tzr-group-title {
  flex: none;
  width: 84px;
  padding-top: 9px;
  color: var(--tzr-text-3);
  font-size: 13px;
  text-align: right;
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
  padding-top: 4px;
  border-top: 1px solid var(--tzr-line);
}
</style>
