<script setup>
/* 大纲侧栏：标题树、当前段落高亮、统计信息。 */
import { computed } from 'vue'
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdOutlinePanel' })

const props = defineProps({
  /** 标题列表。 */
  items: { type: Array, default: () => [] },
  /** 当前活动标题索引。 */
  activeIndex: { type: Number, default: -1 },
  /** 文档统计。 */
  stats: { type: Object, default: () => ({ words: 0, characters: 0 }) },
  /** 是否有未保存修改。 */
  dirty: { type: Boolean, default: false },
  /** 当前文件路径。 */
  path: { type: String, default: '' }
})

const emit = defineEmits(['jump', 'close'])

/** 没有标题时的引用块风格提示。 */
const empty = computed(() => props.items.length === 0)

/** 标题缩进：每级 12px，限制最大缩进避免深层标题挤成一列。 */
function indent(item) {
  return { paddingLeft: `${8 + Math.min(item.level - 1, 5) * 12}px` }
}

/** 点击标题跳转。 */
function jump(item) {
  emit('jump', item)
}
</script>

<template>
  <aside class="ol">
    <div class="ol__head">
      <span class="ol__title">大纲</span>
      <span class="ol__count">{{ items.length }}</span>
      <button class="ol__close" type="button" title="收起侧栏" @click="emit('close')">
        <Icon name="close" :size="14" />
      </button>
    </div>

    <div class="ol__scroll">
      <div v-if="empty" class="ol__empty">
        <p>这篇文章还没有标题。</p>
        <p class="ol__empty-hint">输入 <code># 标题</code> 或按 <kbd>Ctrl+Alt+1</kbd> 创建。</p>
      </div>
      <button
        v-for="item in items"
        :key="`${item.line}-${item.text}`"
        class="ol__item"
        :class="{
          'is-active': item.index === activeIndex,
          [`is-h${item.level}`]: true
        }"
        :style="indent(item)"
        type="button"
        :title="item.text"
        @click="jump(item)"
      >
        <span class="ol__text">{{ item.text }}</span>
      </button>
    </div>

    <div class="ol__foot">
      <div class="ol__stat">
        <span class="ol__stat-value">{{ stats.words.toLocaleString() }}</span>
        <span class="ol__stat-label">字</span>
      </div>
      <div class="ol__stat">
        <span class="ol__stat-value">{{ stats.characters.toLocaleString() }}</span>
        <span class="ol__stat-label">字符</span>
      </div>
      <div class="ol__save" :class="{ 'is-dirty': dirty }">
        <span class="ol__save-dot"></span>
        <span class="ol__save-text">{{ dirty ? '未保存' : path ? '已保存' : '草稿' }}</span>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.ol {
  display: flex;
  flex-direction: column;
  width: 232px;
  flex: none;
  background: var(--surface-2);
  border-right: 1px solid var(--sep);
  overflow: hidden;
}

.ol__head {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 8px 0 14px;
  border-bottom: 1px solid var(--sep-soft);
  flex: none;
}

.ol__title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-2);
}

.ol__count {
  min-width: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--surface-sunken);
  color: var(--text-3);
  font-size: 10.5px;
  line-height: 17px;
  text-align: center;
}

.ol__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-left: auto;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.ol__close:hover {
  background: var(--hover);
  color: var(--text);
}

.ol__scroll {
  flex: 1;
  min-height: 0;
  padding: 6px 6px 12px;
  overflow-y: auto;
}

.ol__empty {
  padding: 18px 12px;
  color: var(--text-3);
  font-size: 12px;
  line-height: 1.7;
}

.ol__empty p {
  margin: 0 0 8px;
}

.ol__empty-hint code,
.ol__empty-hint kbd {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--surface-sunken);
  font-family: var(--mono);
  font-size: 11px;
}

.ol__item {
  position: relative;
  display: block;
  width: 100%;
  padding: 5px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
}

.ol__item:hover {
  background: var(--hover);
  color: var(--text);
}

.ol__item.is-active {
  background: var(--accent-soft);
  color: var(--accent);
}

.ol__item.is-h1 {
  font-weight: 650;
  color: var(--text);
}

.ol__item.is-h1.is-active {
  color: var(--accent);
}

.ol__item.is-h3,
.ol__item.is-h4,
.ol__item.is-h5,
.ol__item.is-h6 {
  font-size: 12px;
  color: var(--text-3);
}

.ol__text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ol__foot {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 40px;
  padding: 0 14px;
  border-top: 1px solid var(--sep-soft);
  flex: none;
}

.ol__stat {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.ol__stat-value {
  color: var(--text-2);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.ol__stat-label {
  color: var(--text-3);
  font-size: 10.5px;
}

.ol__save {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  color: var(--text-3);
  font-size: 10.5px;
}

.ol__save-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--success);
}

.ol__save.is-dirty .ol__save-dot {
  background: var(--warning);
}

.ol__save.is-dirty .ol__save-text {
  color: var(--warning);
}
</style>
