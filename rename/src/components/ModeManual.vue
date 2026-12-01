<script setup>
import { ref } from 'vue'
import UiField from './UiField.vue'
import UiIcon from './UiIcon.vue'

// 手动编辑模式：下方的文件列表变为可编辑名称，支持整列粘贴与模板重排。
defineProps({
  /** 手动编辑规则对象。 */
  model: { type: Object, required: true },
  /** 当前列表条目数。 */
  entryCount: { type: Number, default: 0 },
  /** 首个文件的预览结果。 */
  sample: { type: String, default: '' }
})

const emit = defineEmits(['apply-template', 'fill-sequence', 'clear', 'read-clipboard'])

/** 可用模板。 */
const TEMPLATES = [
  { value: '{name}_{index}', label: '原名 + 序号' },
  { value: '{index}_{name}', label: '序号 + 原名' },
  { value: '{name}_{date}', label: '原名 + 修改日期' },
  { value: '{index}', label: '仅序号' },
  { value: 'custom', label: '自定义模板…' }
]

/** 当前选中模板。 */
const template = ref('{name}_{index}')
/** 自定义模板内容。 */
const customTemplate = ref('{name}_{index}')

/** 套用模板。 */
function apply() {
  const pattern = template.value === 'custom' ? customTemplate.value : template.value
  if (!pattern.trim()) return
  emit('apply-template', pattern)
}
</script>

<template>
  <div class="tzr-mode is-manual">
    <div class="tzr-manual-bar">
      <span class="tzr-manual-count">可编辑 {{ entryCount }} 个名称</span>
      <span class="tzr-spacer" />
      <button class="tzr-text-btn" type="button" @click="emit('read-clipboard')">从剪贴板粘贴</button>
      <button class="tzr-text-btn" type="button" @click="emit('fill-sequence')">序号填充</button>
      <div class="tzr-template">
        <UiField v-model="template" :options="TEMPLATES" :block="false" />
        <UiField
          v-if="template === 'custom'"
          v-model="customTemplate"
          :block="false"
          placeholder="{name}_{index}"
        />
        <button class="tzr-outline-btn is-small" type="button" @click="apply">
          <UiIcon name="layers" :size="15" />
          <span>套用模板</span>
        </button>
      </div>
      <button class="tzr-text-btn is-danger" type="button" @click="emit('clear')">清空手动修改</button>
    </div>
    <p v-if="sample" class="tzr-sample is-right">示例：{{ sample }}</p>
  </div>
</template>

<style scoped>
.tzr-mode.is-manual {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 24px 14px;
}

.tzr-manual-tip {
  margin: 0;
  color: var(--tzr-text-3);
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
}

.tzr-manual-bar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tzr-manual-count {
  color: var(--tzr-text-3);
  font-size: 12px;
}

.tzr-spacer {
  flex: 1 1 auto;
}

.tzr-template {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
