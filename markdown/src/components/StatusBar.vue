<script setup>
/* 状态栏：统计、光标位置、编码、保存状态、快捷操作。 */
import { computed } from 'vue'

defineOptions({ name: 'TzmdStatusBar' })

const props = defineProps({
  /** 统计信息。 */
  stats: { type: Object, default: () => ({ words: 0, characters: 0, lines: 0 }) },
  /** 光标所在行。 */
  line: { type: Number, default: 1 },
  /** 光标所在列。 */
  column: { type: Number, default: 1 },
  /** 文件编码。 */
  encoding: { type: String, default: 'utf-8' },
  /** 换行符。 */
  eol: { type: String, default: 'LF' },
  /** 是否有未保存修改。 */
  dirty: { type: Boolean, default: false },
  /** 保存路径。 */
  path: { type: String, default: '' },
  /** 关联的 Notion 页面标题；为空表示未关联。 */
  notionTitle: { type: String, default: '' },
  /** 当前视图模式。 */
  mode: { type: String, default: 'wysiwyg' },
  /** 主题是否为深色。 */
  dark: { type: Boolean, default: false }
})

const emit = defineEmits(['toggle-theme', 'toggle-focus', 'mode'])

/** 编码展示文案。 */
const encodingLabel = computed(() => {
  if (props.encoding === 'utf-8-bom') return 'UTF-8 BOM'
  return props.encoding.toUpperCase()
})

/** 保存状态文案。 */
const saveLabel = computed(() => {
  if (!props.dirty && props.notionTitle && !props.path) return '已同步到 Notion'
  if (props.dirty) return '未保存'
  if (props.path) return '已保存'
  return '草稿'
})

/** 视图模式文案。 */
const modeLabel = computed(() => {
  return { wysiwyg: '所见即所得', source: '源码', split: '分栏', preview: '预览' }[props.mode] || ''
})
</script>

<template>
  <footer class="sb">
    <div class="sb__group sb__group--stats">
      <span class="sb__item" title="字数（中文按字，西文按词）">{{ stats.words.toLocaleString() }} 字</span>
      <span class="sb__sep"></span>
      <span class="sb__item">{{ stats.lines.toLocaleString() }} 行</span>
      <span class="sb__sep"></span>
      <span class="sb__item" title="光标位置">行 {{ line }}，列 {{ column }}</span>
    </div>

    <div class="sb__spacer"></div>

    <div class="sb__group">
      <span class="sb__item sb__item--soft">{{ encodingLabel }}</span>
      <span class="sb__sep"></span>
      <span class="sb__item sb__item--soft">{{ eol }}</span>
      <span class="sb__sep"></span>
      <span class="sb__item sb__item--soft">{{ modeLabel }}</span>
      <span class="sb__sep"></span>
      <span class="sb__item" :class="dirty ? 'is-dirty' : 'is-saved'">
        <span class="sb__dot"></span>
        {{ saveLabel }}
      </span>
      <button
        class="sb__btn"
        type="button"
        :title="dark ? '切换到浅色' : '切换到深色'"
        @click="emit('toggle-theme')"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <template v-if="dark">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </template>
          <path v-else d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
        </svg>
      </button>
    </div>
  </footer>
</template>

<style scoped>
.sb {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 12px;
  background: var(--surface);
  border-top: 1px solid var(--sep);
  color: var(--text-3);
  font-size: 11px;
  flex: none;
  user-select: none;
}

.sb__group {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.sb__spacer {
  flex: 1;
}

.sb__item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.sb__item--soft {
  opacity: 0.75;
}

.sb__item.is-dirty {
  color: var(--warning);
}

.sb__item.is-saved {
  color: var(--success);
}

.sb__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.sb__sep {
  width: 1px;
  height: 10px;
  background: var(--sep);
}

.sb__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 20px;
  margin-left: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.sb__btn:hover {
  background: var(--hover);
  color: var(--text);
}

@media (max-width: 720px) {
  .sb__group--stats .sb__item:nth-of-type(1),
  .sb__group--stats .sb__sep:first-of-type {
    display: none;
  }
}
</style>
