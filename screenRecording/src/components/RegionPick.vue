<script setup>
/*
 * 区域录制的**桌面级框选**界面。
 *
 * 与 RegionOverlay.vue 的区别（也是它存在的理由）：
 *   · RegionOverlay 把整屏画面**投射进插件窗口**，让用户在窗口里拖选区；
 *   · 本组件不投射画面，而是调 `api.overlay.selectRegion()` 让宿主在**真实桌面上**
 *     盖一层透明覆盖层，用户直接对着自己的屏幕拖。
 *
 * 用户明确要的是后者，所以宿主一旦开放 overlay 就用它，前者只作为降级保留。
 * 框选返回的是 DIP 屏幕坐标，换算成采集流像素的活儿交给 lib/region.js。
 *
 * 框选完成后（hasRect）本组件会**换成预览形态**：红框里实时播放该区域的画面
 * （RegionPreview，复用录制的裁剪代码），同时 App 会**自动展开右侧配置面板**。
 * 未框选时才是引导形态（告诉用户去真实桌面上拖）。
 */
import { computed } from 'vue'
import UiIcon from './UiIcon.vue'
import UiCheck from './UiCheck.vue'
import RegionPreview from './RegionPreview.vue'
import { opsForMode } from '../lib/prefs.js'

defineOptions({ name: 'RegionPick' })

const props = defineProps({
  /** 框选结果（DIP 屏幕坐标）；未框选时为 null。 */
  rect: { type: Object, default: null },
  /** 选区所在的显示器（用于显示是第几块屏）。 */
  display: { type: Object, default: null },
  /** 该显示器在 getAllDisplays 里的序号（0 起），仅用于「屏幕 N」文案。 */
  displayIndex: { type: Number, default: 0 },
  /** 选区在采集流里的像素矩形（录制真正裁剪用的范围）。 */
  pixel: { type: Object, default: null },
  /** 目标屏幕的实时流：框选完成后用它渲染红框内的预览。 */
  stream: { type: Object, default: null },
  /** 当前偏好。 */
  prefs: { type: Object, required: true },
  /** 是否正在准备录制。 */
  busy: { type: Boolean, default: false },
  /** 是否正在框选中。 */
  picking: { type: Boolean, default: false },
  /** 是否正在录制。 */
  recording: { type: Boolean, default: false },
  /**
   * 是否显示底部悬浮控制栏。
   * 框选完成后右侧配置面板会自动出现（用户要求），两者都摆一份勾选项既冗余又挤占预览，
   * 所以面板出现时由 App 把这里关掉。
   */
  showFloatBar: { type: Boolean, default: true }
})

const emit = defineEmits(['pick', 'clear', 'update:audio', 'update:ops', 'start'])

/** 区域模式的操作录制项。 */
const ops = computed(() => opsForMode('region'))
const OP_META = {
  pointer: { label: '鼠标指针', icon: 'pointer' },
  click: { label: '点击', icon: 'click' },
  key: { label: '按键', icon: 'keyboard' }
}

/** 是否已经有可用选区。 */
const hasRect = computed(() => Boolean(props.rect && props.rect.width > 1 && props.rect.height > 1))

/** 尺寸文案：优先用真实像素（就是录出来的分辨率）。 */
const sizeText = computed(() => {
  if (!hasRect.value) return ''
  const px = props.pixel
  if (px && px.width > 0 && px.height > 0) return `${px.width} × ${px.height}`
  return `${Math.round(props.rect.width)} × ${Math.round(props.rect.height)}`
})

/** 位置文案，帮助确认框在了哪块屏的哪个位置。 */
const posText = computed(() => {
  if (!hasRect.value) return ''
  const r = props.rect
  return `屏幕坐标 ${Math.round(r.x)}, ${Math.round(r.y)}`
})

/** 主按钮文案随状态变。 */
const pickLabel = computed(() => {
  if (props.picking) return '正在框选…'
  return hasRect.value ? '重新框选' : '在屏幕上框选'
})
</script>

<template>
  <div class="region">
    <!-- 框选主区：不投射画面，引导用户去真实桌面拖 -->
    <div class="pick-stage" :class="{ 'has-rect': hasRect, picking }">
      <div v-if="!hasRect" class="pick-empty">
        <UiIcon name="region" class="pick-icon" />
        <p class="pick-title">{{ picking ? '请在弹出的覆盖层上拖拽' : '在真实屏幕上框选要录制的区域' }}</p>
        <p class="pick-desc">
          {{ picking ? '拖动鼠标画出范围，按 Esc 取消' : '点击下方按钮后，桌面上会盖一层半透明遮罩，直接对着屏幕拖出范围' }}
        </p>
      </div>

      <div v-else class="pick-done">
        <UiIcon name="check" class="pick-done-icon" />
        <p class="pick-title">已框选 {{ sizeText }}</p>
        <p class="pick-desc">{{ posText }}<span v-if="display"> · 屏幕 {{ displayIndex + 1 }}</span></p>
      </div>
    </div>

    <!--
      框选完成后：红框内预览该区域的实时画面。
      刻意和上面的引导区**并存**（引导区收成一条结果回执），
      这样「已框选 640 × 400」这个确认信息不会因为出画而消失。
    -->
    <RegionPreview
      v-if="hasRect"
      class="pick-live"
      :stream="stream"
      :region="pixel"
      :recording="recording"
    />

    <div class="pick-actions">
      <button type="button" class="pick-btn" :disabled="busy || picking" @click="emit('pick')">
        <UiIcon name="region" class="pick-btn-icon" />
        <span>{{ pickLabel }}</span>
      </button>
      <button v-if="hasRect" type="button" class="pick-clear" :disabled="busy || picking" @click="emit('clear')">
        清除
      </button>
      <p class="pick-hint">
        <UiIcon name="info" class="pick-hint-icon" />
        <span>遮罩覆盖全部显示器，跨屏也能一次画完；录制时取选区主要所在的那块屏幕</span>
      </p>
    </div>

    <!-- 悬浮控制栏：与全屏模式一致的配置入口（右侧面板出现时让位） -->
    <div v-if="showFloatBar" class="float-bar">
      <div class="float-inner">
        <div class="float-group">
          <span class="float-label">声音录制</span>
          <UiCheck
            :model-value="prefs.audio.speaker"
            label="扬声器"
            icon="speaker"
            :disabled="busy"
            @update:model-value="emit('update:audio', { ...prefs.audio, speaker: !prefs.audio.speaker })"
          />
          <UiCheck
            :model-value="prefs.audio.microphone"
            label="麦克风"
            icon="mic"
            :disabled="busy"
            @update:model-value="emit('update:audio', { ...prefs.audio, microphone: !prefs.audio.microphone })"
          />
        </div>

        <span class="divider" />

        <div class="float-group">
          <span class="float-label">操作录制</span>
          <UiCheck
            v-for="key in ops"
            :key="key"
            :model-value="prefs.ops[key]"
            :label="OP_META[key].label"
            :icon="OP_META[key].icon"
            :disabled="busy"
            @update:model-value="emit('update:ops', { ...prefs.ops, [key]: !prefs.ops[key] })"
          />
        </div>

        <button type="button" class="float-start" :disabled="busy || !hasRect || picking" @click="emit('start')">
          <UiIcon name="play" class="float-start-icon" />
          <span>{{ busy ? '准备中…' : '开始录制' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.region {
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
  min-width: 0;
  min-height: 0;
}

/* 框选引导区：不显示画面，只做指引与结果回执 */
.pick-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 0;
  border: 1px dashed var(--sr-border-strong);
  border-radius: 8px;
  background: var(--sr-stage);
  /* 细网格底纹，暗示这是一块屏幕 */
  background-image:
    linear-gradient(var(--sr-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);
  background-size: 22px 22px;
}

.pick-stage.has-rect {
  border-style: solid;
  border-color: var(--sr-accent);
  /*
   * 框选完成后这一块收成「结果回执条」：不再抢高度，把空间让给下面的实时预览。
   * flex:none 是关键——否则它仍按 flex:1 撑开，预览会被压成一条。
   */
  flex: none;
}

/* 结果回执条：横向一行，紧凑 */
.pick-stage.has-rect .pick-done {
  flex-direction: row;
  gap: 7px;
  padding: 7px 11px;
  text-align: left;
}

.pick-stage.has-rect .pick-done-icon {
  font-size: 15px;
}

.pick-stage.has-rect .pick-title {
  margin: 0;
  font-size: 12.5px;
}

.pick-stage.has-rect .pick-desc {
  margin: 0;
  font-size: 11.5px;
}

/* 红框内的实时预览：吃掉剩余高度 */
.pick-live {
  flex: 1 1 auto;
  min-height: 0;
}

.pick-stage.picking {
  border-color: var(--sr-accent);
  animation: pick-pulse 1.6s ease-in-out infinite;
}

@keyframes pick-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(229, 143, 84, 0.3); }
  50% { box-shadow: 0 0 0 6px rgba(229, 143, 84, 0); }
}

.pick-empty,
.pick-done {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 18px;
  text-align: center;
}

.pick-icon {
  font-size: 34px;
  color: var(--sr-border-strong);
}

.pick-done-icon {
  font-size: 32px;
  color: var(--sr-accent);
}

.pick-title {
  margin: 5px 0 0;
  color: var(--sr-text);
  font-size: 13.5px;
  font-weight: 600;
}

.pick-desc {
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 12px;
  line-height: 1.6;
  max-width: 460px;
}

.pick-actions {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: none;
  flex-wrap: wrap;
}

.pick-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 18px;
  border: none;
  border-radius: 7px;
  background: var(--sr-accent);
  color: #ffffff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.pick-btn:hover:not(:disabled) {
  background: var(--sr-accent-hover);
}

.pick-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.pick-btn-icon {
  font-size: 15px;
}

.pick-clear {
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 7px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}

.pick-clear:hover:not(:disabled) {
  border-color: var(--sr-danger);
  color: var(--sr-danger);
}

.pick-clear:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.pick-hint {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 11.5px;
  line-height: 1.5;
}

.pick-hint-icon {
  flex: none;
  font-size: 12px;
}

/* 悬浮控制栏 */
.float-bar {
  flex: none;
  border: 1px solid var(--sr-border);
  border-radius: 8px;
  background: var(--sr-surface-raised);
}

.float-inner {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 10px 14px;
}

.float-group {
  display: flex;
  align-items: center;
  gap: 11px;
  flex-wrap: wrap;
}

.float-label {
  color: var(--sr-text-muted);
  font-size: 12px;
  white-space: nowrap;
}

.divider {
  width: 1px;
  height: 20px;
  flex: none;
  background: var(--sr-border);
}

.float-start {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  margin-left: auto;
  padding: 0 18px;
  border: none;
  border-radius: 7px;
  background: var(--sr-danger);
  color: #ffffff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.float-start:hover:not(:disabled) {
  background: var(--sr-danger-hover);
}

.float-start:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.float-start-icon {
  font-size: 14px;
}
</style>
