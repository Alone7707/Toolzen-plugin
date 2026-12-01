<script setup>
/*
 * 窗口模式的左侧列表：列出当前系统可录制的窗口。
 * 选中项背景高亮，行尾出现红色录像机图标表示已锁定为录制目标。
 *
 * 窗口枚举依赖宿主开放 desktopCapturer.getSources；宿主没开放时这里如实显示空状态，
 * 不会用假数据填充。
 */
import { computed, ref } from 'vue'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'WindowList' })

const props = defineProps({
  /** 可录制源列表。 */
  sources: { type: Array, default: () => [] },
  /** 当前选中的源 id。 */
  selectedId: { type: String, default: '' },
  /** 是否正在加载。 */
  loading: { type: Boolean, default: false },
  /** 宿主是否具备枚举能力。 */
  available: { type: Boolean, default: true },
  /** 加载失败的原因。 */
  error: { type: String, default: '' }
})

const emit = defineEmits(['select', 'refresh'])

const keyword = ref('')

/** 按关键字过滤后的列表。 */
const filtered = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  if (!text) return props.sources
  return props.sources.filter((item) => item.name.toLowerCase().includes(text))
})

/** 源的展示副标题。 */
function subtitleOf(source) {
  return source.kind === 'screen' ? '整个屏幕' : '应用窗口'
}
</script>

<template>
  <div class="window-list">
    <div class="head">
      <div class="search">
        <input
          v-model="keyword"
          type="search"
          class="search-input"
          placeholder="搜索窗口"
          spellcheck="false"
        />
      </div>
      <button type="button" class="refresh" title="重新扫描窗口" @click="emit('refresh')">
        <UiIcon name="refresh" class="refresh-icon" />
      </button>
    </div>

    <div class="body">
      <p v-if="loading" class="state">正在扫描可录制的窗口…</p>

      <div v-else-if="!available" class="state state-block">
        <UiIcon name="alert" class="state-icon" />
        <p class="state-title">无法枚举窗口</p>
        <p class="state-desc">
          当前宿主没有开放窗口枚举能力，插件拿不到窗口列表。可改用「全屏录制」，或请宿主开放
          <code>desktopCapturer.getSources</code>。
        </p>
      </div>

      <div v-else-if="error" class="state state-block">
        <UiIcon name="alert" class="state-icon" />
        <p class="state-title">扫描失败</p>
        <p class="state-desc">{{ error }}</p>
      </div>

      <div v-else-if="!filtered.length" class="state state-block">
        <UiIcon name="window" class="state-icon" />
        <p class="state-title">{{ sources.length ? '没有匹配的窗口' : '没有找到可录制的窗口' }}</p>
        <p class="state-desc">
          {{ sources.length ? '换个关键字试试。' : '打开需要录制的窗口后点右上角刷新。' }}
        </p>
      </div>

      <ul v-else class="items">
        <li v-for="source in filtered" :key="source.id">
          <button
            type="button"
            class="item"
            :class="{ 'is-selected': source.id === selectedId }"
            @click="emit('select', source.id)"
          >
            <span class="thumb">
              <img v-if="source.appIcon" :src="source.appIcon" alt="" class="app-icon" />
              <img v-else-if="source.thumbnail" :src="source.thumbnail" alt="" class="shot" />
              <UiIcon v-else name="window" class="fallback-icon" />
            </span>
            <span class="info">
              <span class="name" :title="source.name">{{ source.name }}</span>
              <span class="sub">{{ subtitleOf(source) }}</span>
            </span>
            <!-- 行尾红色录像机：标记当前锁定的录制目标 -->
            <UiIcon v-if="source.id === selectedId" name="camcorder" class="locked" />
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.window-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
  border: 1px solid var(--sr-border);
  border-radius: 8px;
  background: var(--sr-surface);
  overflow: hidden;
}

.head {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: none;
  padding: 8px 9px;
  border-bottom: 1px solid var(--sr-border);
}

.search {
  flex: 1;
  min-width: 0;
}

.search-input {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 6px;
  background: var(--sr-surface);
  color: var(--sr-text);
  font: inherit;
  font-size: 12.5px;
}

.search-input:focus {
  border-color: var(--sr-accent);
  outline: none;
}

.refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex: none;
  border: 1px solid var(--sr-border-strong);
  border-radius: 6px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.refresh:hover {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

.refresh-icon {
  font-size: 14px;
}

.body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.items {
  margin: 0;
  padding: 5px;
  list-style: none;
}

.item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--sr-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.item:hover {
  background: var(--sr-hover);
}

/* 选中行：浅色高亮底 */
.item.is-selected {
  background: var(--sr-selected);
}

.thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 26px;
  flex: none;
  border: 1px solid var(--sr-border);
  border-radius: 5px;
  background: var(--sr-stage);
  overflow: hidden;
}

.app-icon,
.shot {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.fallback-icon {
  font-size: 15px;
  color: var(--sr-text-muted);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 12.5px;
  line-height: 1.35;
  /* 长标题截断，避免撑破窄窗 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub {
  color: var(--sr-text-muted);
  font-size: 11px;
}

.locked {
  font-size: 16px;
  color: var(--sr-danger);
  flex: none;
}

.state {
  margin: 0;
  padding: 16px 14px;
  color: var(--sr-text-muted);
  font-size: 12.5px;
  text-align: center;
}

.state-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 26px 20px;
}

.state-icon {
  font-size: 26px;
  color: var(--sr-border-strong);
}

.state-title {
  margin: 4px 0 0;
  color: var(--sr-text);
  font-size: 13px;
  font-weight: 600;
}

.state-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
}

.state-desc code {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--sr-hover);
  font-family: Consolas, "Courier New", monospace;
  font-size: 11px;
}
</style>
