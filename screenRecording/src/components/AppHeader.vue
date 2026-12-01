<script setup>
/*
 * 顶部导航：三个模式 Tab + 右侧设置入口。
 * 选中态为白底 + 粗体 + 轻微投影，未选中为透明 + 灰字。
 */
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'AppHeader' })

const props = defineProps({
  /** 当前模式。 */
  mode: { type: String, required: true },
  /** 设置页是否打开。 */
  settingsOpen: { type: Boolean, default: false },
  /**
   * 是否禁用整个顶栏（Tab 与设置都点不动）。
   *
   * 结果页要用：录像已经录完，此刻切模式**不会**换掉界面（结果面板由 `stage` 决定），
   * 用户会看到「Tab 高亮了、界面还是结果页」这种自相矛盾的状态。
   * 所以结果页上直接禁用，而不是让它切了却没反应。
   */
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['update:mode', 'open-settings'])

/** 三个主模式。 */
const TABS = [
  { value: 'fullscreen', label: '全屏录制', icon: 'monitor' },
  { value: 'window', label: '窗口录制', icon: 'window' },
  { value: 'region', label: '区域录制', icon: 'region' }
]

/**
 * 点某个 Tab。
 *
 * **已经激活的那个再点一次不发事件**：重复发 `update:mode` 会走一遍
 * `handleModeChange`，而它内部会 `releasePreviewStream()` 再重新取流 ——
 * 用户只是点了一下当前 Tab，画面却黑一下重新加载，像卡了一下。
 * 唯一的例外是设置页开着时：那时点当前 Tab 的语义是「返回工作区」，
 * 必须把 `settingsOpen` 关掉，所以照样要发。
 */
function pickTab(value) {
  if (props.disabled) return
  if (value === props.mode && !props.settingsOpen) return
  emit('update:mode', value)
}

/** 打开设置页。 */
function openSettings() {
  if (props.disabled) return
  emit('open-settings')
}
</script>

<template>
  <header class="app-header" :class="{ 'is-locked': disabled }">
    <nav class="tabs" role="tablist" aria-label="录制模式">
      <button
        v-for="tab in TABS"
        :key="tab.value"
        type="button"
        class="tab"
        :class="{ 'is-active': mode === tab.value && !settingsOpen }"
        role="tab"
        :aria-selected="mode === tab.value && !settingsOpen ? 'true' : 'false'"
        :disabled="disabled"
        @click="pickTab(tab.value)"
      >
        <UiIcon :name="tab.icon" class="tab-icon" />
        <span class="tab-label">{{ tab.label }}</span>
      </button>
    </nav>

    <button
      type="button"
      class="settings"
      :class="{ 'is-active': settingsOpen }"
      :aria-pressed="settingsOpen ? 'true' : 'false'"
      :disabled="disabled"
      title="设置"
      @click="openSettings"
    >
      <UiIcon name="gear" class="settings-icon" />
      <span class="settings-label">设置</span>
    </button>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 46px;
  padding: 0 12px;
  border-bottom: 1px solid var(--sr-border);
  /* 栏底色比选中胶囊更暗，选中项的「高亮底色」才有对比。 */
  background: var(--sr-header);
  /*
   * 顶栏也要能被压窄。
   *
   * 宿主容器是 `display:grid`（隐式列按 max-content 定尺），此时 **grid item 的
   * min-width 默认是 auto**，会被内容的固有宽度顶住；顶栏里那排定宽的模式胶囊
   * 于是会把整条工作区推宽，把右侧配置栏挤出可视区。
   * `min-width:0` 解除这个下限，让顶栏能真正收缩。
   */
  min-width: 0;
}

.tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  /* 窄窗下三个模式胶囊永不换行，优先保留完整模式名。 */
  flex-wrap: nowrap;
  min-width: 0;
  /*
   * 胶囊不够放时**允许横向滚动**，而不是把父级顶宽。
   * 这样「永不换行」的视觉要求保住了，布局也不会溢出。
   */
  overflow-x: auto;
  scrollbar-width: none;
}

/* 顶栏的滚动条不该出现，滚动本身只作为应急出口 */
.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.tab:hover:not(.is-active) {
  background: var(--sr-hover);
  color: var(--sr-text);
}

/* 选中态：白底 + 粗体 + 投影，对应参考图里的高亮胶囊。 */
.tab.is-active {
  border-color: var(--sr-border);
  background: var(--sr-surface-raised);
  color: var(--sr-text);
  font-weight: 700;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.07);
}

.tab-icon {
  font-size: 15px;
}

/*
 * 锁定态（结果页）：整栏点不动，且**看得出来**点不动。
 *
 * 只加 disabled 而不改样式的话，按钮看着还是可点的样子，用户会反复点、以为卡了。
 * 这里把鼠标指针改回默认、整体降一点不透明度，并保留 hover 的视觉反馈关闭。
 */
.app-header.is-locked .tab,
.app-header.is-locked .settings {
  cursor: default;
  opacity: 0.55;
}

/* 锁定态下不再有 hover 反馈：它本来就点不动，给出反馈等于骗人。 */
.app-header.is-locked .tab:hover,
.app-header.is-locked .settings:hover {
  background: transparent;
  color: var(--sr-text-muted);
}

.app-header.is-locked .tab.is-active,
.app-header.is-locked .tab.is-active:hover {
  background: var(--sr-surface-raised);
  color: var(--sr-text);
}

.app-header.is-locked .settings:hover .settings-icon {
  transform: none;
}

.settings {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  margin-left: auto;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.settings:hover,
.settings.is-active {
  background: var(--sr-hover);
  color: var(--sr-text);
}

.settings-icon {
  font-size: 15px;
  transition: transform 0.3s ease;
}

.settings:hover .settings-icon {
  transform: rotate(35deg);
}

/* 窄窗下设置只留图标，避免挤压模式胶囊。 */
@media (max-width: 700px) {
  .settings-label {
    display: none;
  }

  .settings {
    padding: 0 8px;
  }

  .tab {
    padding: 0 9px;
    gap: 5px;
  }
}
</style>
