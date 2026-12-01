<script setup>
/*
 * 录制中的悬浮控制条 —— 用户要求「点开始录制就弹出一个浮在顶层的控制器，停止才消失」。
 *
 * 两种宿主形态共用这一份实现，样式只写一遍：
 *   · `floating = true`  宿主开放了置顶悬浮窗（api.floatWindow）→ 这条就是那个窗的全部内容，
 *                        它浮在桌面最上层、可拖动，主窗口已经收起；
 *   · `floating = false` 宿主没开放 → 退回「插件窗口内收缩成一条」的降级形态，
 *                        功能完全一致，只是盖不住别的应用。
 *
 * 视觉走 Apple 那一套「材质 + 层次」：它是一层浮在任意桌面内容之上的功能层，
 * 所以用深色半透明材质（backdrop-filter）而不是实心色块 —— 实心块会在浅色桌面上
 * 变成一个突兀的补丁，半透明材质则始终读作「浮在上面的一层」。
 * 深色而非浅色：它背后可能是白底文档，浅色材质叠上去会直接糊掉（同一层不该再叠浅色）。
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import UiIcon from './UiIcon.vue'
import { formatDuration, formatSize } from '../lib/recorder.js'

defineOptions({ name: 'RecordingBar' })

const props = defineProps({
  /** 已录制毫秒数。 */
  elapsed: { type: Number, default: 0 },
  /** 当前模式。 */
  mode: { type: String, default: 'fullscreen' },
  /** 是否正在收尾保存。 */
  saving: { type: Boolean, default: false },
  /** 保存进度文案。 */
  savingText: { type: String, default: '' },
  /** 当前录到的容量（字节）。 */
  size: { type: Number, default: 0 },
  /** 是否渲染为置顶悬浮窗的形态。 */
  floating: { type: Boolean, default: false },
  /** 是否允许按住拖动（只有置顶悬浮窗能拖）。 */
  draggable: { type: Boolean, default: false },
  /** 与主窗口的信令是否仍然连通；断了要如实说，而不是假装还在录。 */
  connected: { type: Boolean, default: true }
})

const emit = defineEmits(['stop', 'dragstart', 'dragmove', 'dragend'])

/** 模式名称。 */
const modeLabel = computed(() => ({
  fullscreen: '全屏录制',
  window: '窗口录制',
  region: '区域录制'
}[props.mode] || '录制'))

/** 计时文案。 */
const clock = computed(() => formatDuration(props.elapsed))
/** 容量文案；没拿到容量时不占位。 */
const sizeText = computed(() => (props.size > 0 ? formatSize(props.size) : ''))

// ---- 拖动（只在置顶悬浮窗里启用）--------------------------------------------
/*
 * 拖动位移交给宿主主进程按屏幕坐标算：渲染层只负责「按下了 / 在拖 / 抬手了」三个信令。
 * 这样窗口跟手且不会被我们自己算的坐标带偏（多屏 + 混合 DPI 下渲染层算不准全局坐标）。
 * 拖动面用 pointer 事件而不是 -webkit-app-region: drag —— 后者在 Windows 上会把整片区域
 * 变成系统原生标题栏，按钮上的 mousedown 直接收不到。
 */
const dragging = ref(false)
let activePointer = null

/** 按下：只认左键 / 主指针，并且不能落在按钮上。 */
function onPointerDown(event) {
  if (!props.draggable || activePointer !== null) return
  if (event.button !== 0 || !event.isPrimary) return
  if (event.target?.closest?.('button, a, input, [role="button"]')) return
  try {
    event.currentTarget.setPointerCapture(event.pointerId)
  } catch {
    return
  }
  activePointer = event.pointerId
  dragging.value = true
  emit('dragstart')
}

function onPointerMove(event) {
  if (activePointer !== event.pointerId) return
  emit('dragmove')
}

function onPointerUp(event) {
  if (activePointer !== event.pointerId) return
  activePointer = null
  dragging.value = false
  emit('dragend')
}

// 组件被卸载（录制结束、窗口关闭）时必须把宿主的拖动会话收干净，否则主进程那边
// 会一直以为自己还在拖，之后任何鼠标移动都在挪一个已经不存在的窗口。
onBeforeUnmount(() => {
  if (activePointer !== null) {
    activePointer = null
    dragging.value = false
    emit('dragend')
  }
})
</script>

<template>
  <div
    class="rec-bar"
    :class="{ 'is-saving': saving, 'is-floating': floating, 'is-dragging': dragging, 'is-disconnected': !connected }"
    :role="floating ? 'toolbar' : 'status'"
    :aria-label="`${modeLabel}进行中，已录制 ${clock}`"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @lostpointercapture="onPointerUp"
  >
    <!-- 录制指示：红点 + 一圈扩散的环。纯 CSS，不依赖 JS 时钟。 -->
    <span class="pulse" aria-hidden="true">
      <span class="ring" />
      <span class="core" />
    </span>

    <span class="clock">{{ clock }}</span>
    <span v-if="sizeText" class="size">{{ sizeText }}</span>

    <span class="sep" aria-hidden="true" />

    <span class="mode">{{ modeLabel }}</span>

    <span v-if="!connected" class="offline">与录制窗口失联</span>
    <span v-else class="hint">按 F10 结束</span>

    <button
      type="button"
      class="stop"
      :disabled="saving"
      :aria-label="saving ? (savingText || '保存中') : '结束录制'"
      @click="emit('stop')"
    >
      <UiIcon name="stop" class="stop-icon" />
      <span class="stop-text">{{ saving ? (savingText || '保存中…') : '结束' }}</span>
    </button>
  </div>
</template>

<style scoped>
/*
 * 缓动曲线与 Apple 一致：出场用强 ease-out（起步快、收尾稳），
 * 内置的 ease-out 太弱，在 200ms 这个量级上看不出「利落」。
 */
.rec-bar {
  --rec-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --rec-surface: rgba(28, 30, 34, 0.74);
  --rec-text: rgba(255, 255, 255, 0.96);
  --rec-text-soft: rgba(255, 255, 255, 0.62);
  --rec-danger: #ff453a;
  --rec-danger-hover: #ff5c52;

  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
  height: 52px;
  padding: 0 12px 0 14px;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  /*
   * 材质：半透明 + 强模糊 + 提饱和。下面那层亮边是「光打在材质上」的那条高光，
   * 没有它，深色半透明块会读成一块脏斑而不是一层玻璃。
   */
  background: var(--rec-surface);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  backdrop-filter: blur(28px) saturate(180%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 10px 30px rgba(0, 0, 0, 0.36),
    0 2px 8px rgba(0, 0, 0, 0.24);
  color: var(--rec-text);
  /* 拖动面：拖动中不要划选文字。 */
  user-select: none;
}

/* 置顶形态：整条就是窗口内容，撑满窗口宽度；可拖动时给出抓得住的指针。 */
.rec-bar.is-floating {
  width: 100%;
  cursor: grab;
}

.rec-bar.is-floating.is-dragging {
  cursor: grabbing;
}

/* 与主窗口失联：材质偏灰，让「这条已经不是可信状态」一眼可见。 */
.rec-bar.is-disconnected {
  --rec-surface: rgba(46, 40, 40, 0.78);
}

/* 录制脉冲指示 */
.pulse {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex: none;
}

.core {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--rec-danger);
  box-shadow: 0 0 10px rgba(255, 69, 58, 0.55);
}

.ring {
  position: absolute;
  inset: 0;
  border: 2px solid var(--rec-danger);
  border-radius: 50%;
  opacity: 0.5;
  animation: pulse 1.7s cubic-bezier(0.23, 1, 0.32, 1) infinite;
}

@keyframes pulse {
  0% { transform: scale(0.45); opacity: 0.65; }
  100% { transform: scale(1.15); opacity: 0; }
}

/*
 * 计时：等宽数字（tabular-nums），否则秒数跳动时整条控制条会左右抖。
 * 小字号配一点点正字距，是 Apple 那套「字距随字号走」的写法。
 */
.clock {
  color: var(--rec-text);
  font-size: 17px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.size {
  color: var(--rec-text-soft);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.03em;
}

/* 分隔线：半透明白，压得很低，只用来分组，不抢注意力。 */
.sep {
  width: 1px;
  height: 18px;
  flex: none;
  background: rgba(255, 255, 255, 0.14);
}

.mode {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: var(--rec-text);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

/*
 * 半透明材质上的文字不用平灰：提高对比 + 略加字重 + 一点点字距，
 * 背景内容滚过时才始终读得清（这是 Apple 说的 vibrancy）。
 */
.hint,
.offline {
  margin-left: auto;
  color: var(--rec-text-soft);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.offline {
  color: #ffc9a3;
}

.stop {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 34px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: var(--rec-danger);
  color: #ffffff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
  cursor: pointer;
  /* 只动 transform / background-color：都在合成层上，不会触发布局。 */
  transition: transform 140ms var(--rec-ease-out), background-color 140ms ease;
}

/* 按下反馈走 pointerdown 那一刻（不是 click），这是「跟手」的底线。 */
.stop:active:not(:disabled) {
  transform: scale(0.96);
}

/* 悬停反馈只在真有指针的设备上给：触摸设备会在点按时误触发 hover。 */
@media (hover: hover) and (pointer: fine) {
  .stop:hover:not(:disabled) {
    background: var(--rec-danger-hover);
  }
}

.stop:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.85);
  outline-offset: 2px;
}

.stop:disabled {
  cursor: progress;
  background: rgba(255, 255, 255, 0.22);
}

.stop-icon {
  font-size: 12px;
}

/* 保存中：脉冲停掉，避免「还在录」的错觉。 */
.is-saving .ring {
  animation: none;
  opacity: 0;
}

.is-saving .core {
  animation: saving-blink 1.1s ease-in-out infinite;
}

@keyframes saving-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

/* 窄窗降级形态：省掉非必要信息，优先保住计时与结束按钮。 */
@media (max-width: 700px) {
  .rec-bar {
    gap: 8px;
    padding: 0 10px 0 12px;
  }

  .size,
  .sep,
  .hint {
    display: none;
  }

  .stop {
    padding: 0 12px;
  }
}

/*
 * 减弱动效：保留「录制中」的状态表达（红点、计时、配色），
 * 但去掉位移与扩散这类前庭刺激强的运动，换成静态或纯透明度变化。
 */
@media (prefers-reduced-motion: reduce) {
  .ring {
    animation: none;
    opacity: 0.35;
    transform: none;
  }

  .is-saving .core {
    animation: none;
  }

  .stop {
    transition: background-color 140ms ease;
  }

  .stop:active:not(:disabled) {
    transform: none;
  }
}

/*
 * 减弱透明：把材质做成实心（backdrop-filter 在低视力场景下反而降低可读性）。
 */
@media (prefers-reduced-transparency: reduce) {
  .rec-bar {
    --rec-surface: #1c1e22;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

/* 提高对比：材质做实心 + 明确的描边，文字提到纯白。 */
@media (prefers-contrast: more) {
  .rec-bar {
    --rec-surface: #101114;
    --rec-text: #ffffff;
    --rec-text-soft: rgba(255, 255, 255, 0.85);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    border-color: rgba(255, 255, 255, 0.55);
  }
}
</style>
