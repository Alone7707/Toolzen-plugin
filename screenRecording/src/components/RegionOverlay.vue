<script setup>
/*
 * 区域录制的选区界面。
 *
 * 真实桌面级悬浮覆盖层需要宿主提供 transparent + alwaysOnTop + setIgnoreMouseEvents 的窗口，
 * 当前插件 API 没有这类能力，所以这里做成「插件内选区台」：用整屏实时画面当画布，
 * 用户直接在画面上拖拽出录制范围，8 个控制点可微调，顶部实时显示像素尺寸，
 * 底部悬浮控制栏紧贴选区，交互与参考图一致。
 * 录出来的画面是真正裁剪过的选区（见 lib/compositor.js）。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'
import UiCheck from './UiCheck.vue'
import { opsForMode } from '../lib/prefs.js'

defineOptions({ name: 'RegionOverlay' })

const props = defineProps({
  /** 整屏实时预览流。 */
  stream: { type: Object, default: null },
  /** 屏幕（或视频）像素尺寸。 */
  sourceSize: { type: Object, default: () => ({ width: 0, height: 0 }) },
  /** 当前偏好。 */
  prefs: { type: Object, required: true },
  /** 是否正在准备录制。 */
  busy: { type: Boolean, default: false }
})

const emit = defineEmits(['update:region', 'update:audio', 'update:ops', 'start', 'reset'])

const videoRef = ref(null)
const stageRef = ref(null)
// 选区用画面显示坐标表示（相对 stage 的 CSS 像素）。
const box = reactive({ x: 0, y: 0, width: 0, height: 0 })
// 拖拽状态：type 为 'move' 或八个控制点之一。
const drag = ref(null)
const stageSize = reactive({ width: 0, height: 0 })

/** 当前模式的操作录制项（区域模式与全屏一致）。 */
const ops = computed(() => opsForMode('region'))
const OP_META = {
  pointer: { label: '鼠标指针', icon: 'pointer' },
  click: { label: '点击', icon: 'click' },
  key: { label: '按键', icon: 'keyboard' }
}

/**
 * 视频画面在 stage 里的实际显示矩形。
 * video 用 object-fit: contain，所以左右或上下会有留白，坐标换算必须扣掉。
 */
const videoRect = computed(() => {
  const vw = props.sourceSize.width || 0
  const vh = props.sourceSize.height || 0
  const sw = stageSize.width
  const sh = stageSize.height
  if (!vw || !vh || !sw || !sh) return { x: 0, y: 0, width: sw, height: sh, scale: 1 }
  const scale = Math.min(sw / vw, sh / vh)
  const width = vw * scale
  const height = vh * scale
  return { x: (sw - width) / 2, y: (sh - height) / 2, width, height, scale }
})

/** 选区换算成视频像素坐标，交给录制层做真实裁剪。 */
const regionPixels = computed(() => {
  const rect = videoRect.value
  if (!rect.scale) return { x: 0, y: 0, width: 0, height: 0 }
  return {
    x: Math.round((box.x - rect.x) / rect.scale),
    y: Math.round((box.y - rect.y) / rect.scale),
    width: Math.round(box.width / rect.scale),
    height: Math.round(box.height / rect.scale)
  }
})

/** 尺寸徽标显示选区在源画面里的真实像素数。 */
const sizeLabel = computed(() => {
  const px = regionPixels.value
  return `${Math.max(0, px.width)} x ${Math.max(0, px.height)}`
})

/** 把选区夹回画面范围内，并保证最小尺寸。 */
function clampBox() {
  const rect = videoRect.value
  const min = 24
  box.width = Math.max(min, Math.min(box.width, rect.width))
  box.height = Math.max(min, Math.min(box.height, rect.height))
  box.x = Math.max(rect.x, Math.min(box.x, rect.x + rect.width - box.width))
  box.y = Math.max(rect.y, Math.min(box.y, rect.y + rect.height - box.height))
}

/** 初始化一个居中的默认选区（约画面的 60%）。 */
function resetBox() {
  const rect = videoRect.value
  if (!rect.width || !rect.height) return
  box.width = Math.round(rect.width * 0.6)
  box.height = Math.round(rect.height * 0.6)
  box.x = Math.round(rect.x + (rect.width - box.width) / 2)
  box.y = Math.round(rect.y + (rect.height - box.height) / 2)
  emit('update:region', regionPixels.value)
}

/** 量取 stage 当前尺寸。 */
function measure() {
  const el = stageRef.value
  if (!el) return
  stageSize.width = el.clientWidth
  stageSize.height = el.clientHeight
}

let observer = null
onMounted(() => {
  measure()
  resetBox()
  if (typeof ResizeObserver === 'function' && stageRef.value) {
    observer = new ResizeObserver(() => {
      const previous = { ...regionPixels.value }
      const hadBox = box.width > 0
      measure()
      if (!hadBox) {
        resetBox()
      } else {
        // 尺寸变化后按比例还原选区，避免窗口缩放时选区跳到画外。
        const rect = videoRect.value
        box.x = rect.x + previous.x * rect.scale
        box.y = rect.y + previous.y * rect.scale
        box.width = previous.width * rect.scale
        box.height = previous.height * rect.scale
        clampBox()
      }
    })
    observer.observe(stageRef.value)
  }
})
onBeforeUnmount(() => {
  if (observer) observer.disconnect()
  detach()
})

// 选区变化时向外同步真实像素坐标。
watch(() => ({ ...box }), () => emit('update:region', regionPixels.value), { deep: true })

/*
 * 源画面尺寸是异步拿到的：首帧挂载时还是 0，此时 videoRect 退化成整块 stage，
 * 算出来的默认选区没有意义。等真实尺寸到位后重新量一次并重置选区。
 */
watch(
  () => [props.sourceSize.width, props.sourceSize.height],
  ([width, height], [prevW, prevH]) => {
    if (!width || !height) return
    if (prevW || prevH) return
    measure()
    resetBox()
  }
)

/** 把流挂到 video 上。 */
function attachStream(stream) {
  const video = videoRef.value
  if (!video) return
  video.srcObject = stream || null
  if (stream) {
    const result = video.play()
    if (result && typeof result.catch === 'function') result.catch(() => {})
  }
}

/*
 * 同时监听「流」与「video 元素」，理由同 ScreenPreview：
 * video 带 v-if，immediate 那次回调发生在挂载之前（videoRef 还是 null），
 * 若流在挂载时已有值，回调不会再触发，video 就永远拿不到 srcObject。
 * flush: 'post' 保证回调跑在 DOM 更新之后。
 */
watch([() => props.stream, videoRef], ([stream]) => attachStream(stream), {
  immediate: true,
  flush: 'post'
})

/** 开始拖拽：type 为 'move' 或控制点方位。 */
function startDrag(event, type) {
  if (props.busy) return
  event.preventDefault()
  const point = pointerInStage(event)
  drag.value = {
    type,
    startX: point.x,
    startY: point.y,
    origin: { ...box }
  }
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', detach)
}

/** 指针在 stage 坐标系里的位置。 */
function pointerInStage(event) {
  const el = stageRef.value
  if (!el) return { x: 0, y: 0 }
  const rect = el.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

/** 拖拽中：按控制点方位调整各边。 */
function onDragMove(event) {
  const state = drag.value
  if (!state) return
  const point = pointerInStage(event)
  const dx = point.x - state.startX
  const dy = point.y - state.startY
  const origin = state.origin
  const rect = videoRect.value

  if (state.type === 'move') {
    box.x = origin.x + dx
    box.y = origin.y + dy
  } else {
    let left = origin.x
    let top = origin.y
    let right = origin.x + origin.width
    let bottom = origin.y + origin.height
    if (state.type.includes('w')) left = origin.x + dx
    if (state.type.includes('e')) right = origin.x + origin.width + dx
    if (state.type.includes('n')) top = origin.y + dy
    if (state.type.includes('s')) bottom = origin.y + origin.height + dy
    // 先夹到画面内，再保证不出现负宽高。
    left = Math.max(rect.x, Math.min(left, rect.x + rect.width))
    right = Math.max(rect.x, Math.min(right, rect.x + rect.width))
    top = Math.max(rect.y, Math.min(top, rect.y + rect.height))
    bottom = Math.max(rect.y, Math.min(bottom, rect.y + rect.height))
    const min = 24
    if (right - left >= min) {
      box.x = left
      box.width = right - left
    }
    if (bottom - top >= min) {
      box.y = top
      box.height = bottom - top
    }
  }
  clampBox()
}

/** 结束拖拽。 */
function detach() {
  drag.value = null
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', detach)
}

/** 在空白处按下并拖拽：直接拉出一个新选区。 */
function startDraw(event) {
  if (props.busy) return
  if (event.target !== stageRef.value && !event.target.classList.contains('video')) return
  const point = pointerInStage(event)
  drag.value = { type: 'draw', startX: point.x, startY: point.y, origin: { ...box } }
  box.x = point.x
  box.y = point.y
  box.width = 1
  box.height = 1
  window.addEventListener('pointermove', onDrawMove)
  window.addEventListener('pointerup', () => {
    window.removeEventListener('pointermove', onDrawMove)
    drag.value = null
    if (box.width < 24 || box.height < 24) resetBox()
    else clampBox()
  })
}

/** 拉新选区。 */
function onDrawMove(event) {
  const state = drag.value
  if (!state || state.type !== 'draw') return
  const point = pointerInStage(event)
  const rect = videoRect.value
  const x0 = Math.max(rect.x, Math.min(state.startX, point.x))
  const y0 = Math.max(rect.y, Math.min(state.startY, point.y))
  const x1 = Math.min(rect.x + rect.width, Math.max(state.startX, point.x))
  const y1 = Math.min(rect.y + rect.height, Math.max(state.startY, point.y))
  box.x = x0
  box.y = y0
  box.width = Math.max(1, x1 - x0)
  box.height = Math.max(1, y1 - y0)
}

/** 控制点定义：四角 + 四边中点。 */
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
</script>

<template>
  <div class="region">
    <div ref="stageRef" class="stage" @pointerdown="startDraw">
      <video v-if="stream" ref="videoRef" class="video" muted playsinline autoplay />
      <div v-else class="stage-empty">
        <UiIcon name="region" class="empty-icon" />
        <p class="empty-title">正在准备屏幕画面…</p>
        <p class="empty-desc">画面就绪后在此拖拽选择要录制的区域</p>
      </div>

      <!-- 选区之外压暗，突出录制范围 -->
      <div v-if="box.width > 0" class="shade" :style="{
        left: `${box.x}px`,
        top: `${box.y}px`,
        width: `${box.width}px`,
        height: `${box.height}px`
      }">
        <!-- 顶部实时尺寸 -->
        <span class="size">{{ sizeLabel }}</span>

        <div class="selection" @pointerdown.stop="startDrag($event, 'move')">
          <span
            v-for="handle in HANDLES"
            :key="handle"
            class="handle"
            :class="`h-${handle}`"
            @pointerdown.stop="startDrag($event, handle)"
          />
        </div>
      </div>

      <!-- 悬浮控制栏：紧贴选区底部 -->
      <div v-if="box.width > 0" class="float-bar" :style="{ left: `${box.x}px`, top: `${box.y + box.height + 8}px`, width: `${box.width}px` }">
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

          <button type="button" class="float-start" :disabled="busy" @click="emit('start')">
            <UiIcon name="play" class="float-start-icon" />
            <span>{{ busy ? '准备中…' : '开始录制' }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="foot">
      <p class="hint">
        <UiIcon name="info" class="hint-icon" />
        <span>拖拽移动选区，拉动 8 个白色控制点调整大小</span>
      </p>
      <button type="button" class="reset" @click="resetBox(); emit('reset')">重置选区</button>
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

.stage {
  position: relative;
  flex: 1;
  min-height: 0;
  border: 1px solid var(--sr-border);
  border-radius: 8px;
  background: var(--sr-stage);
  overflow: hidden;
  cursor: crosshair;
  touch-action: none;
}

.video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #10131a;
  pointer-events: none;
}

.stage-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 100%;
  color: var(--sr-text-muted);
}

.empty-icon {
  font-size: 32px;
  color: var(--sr-border-strong);
}

.empty-title {
  margin: 5px 0 0;
  color: var(--sr-text);
  font-size: 13px;
  font-weight: 600;
}

.empty-desc {
  margin: 0;
  font-size: 12px;
}

/* 选区边框：白色虚线 + 四角控制点，与参考图一致 */
.shade {
  position: absolute;
  box-shadow: 0 0 0 9999px rgba(9, 12, 18, 0.5);
  border: 1px dashed rgba(255, 255, 255, 0.95);
  cursor: move;
}

.size {
  position: absolute;
  top: -27px;
  left: 50%;
  transform: translateX(-50%);
  padding: 3px 9px;
  border-radius: 5px;
  background: rgba(16, 19, 26, 0.86);
  color: #ffffff;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  pointer-events: none;
}

.selection {
  position: absolute;
  inset: 0;
}

.handle {
  position: absolute;
  width: 9px;
  height: 9px;
  border: 1.5px solid var(--sr-danger);
  border-radius: 2px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
}

.h-nw { left: -5px; top: -5px; cursor: nwse-resize; }
.h-n  { left: 50%; top: -5px; margin-left: -4.5px; cursor: ns-resize; }
.h-ne { right: -5px; top: -5px; cursor: nesw-resize; }
.h-e  { right: -5px; top: 50%; margin-top: -4.5px; cursor: ew-resize; }
.h-se { right: -5px; bottom: -5px; cursor: nwse-resize; }
.h-s  { left: 50%; bottom: -5px; margin-left: -4.5px; cursor: ns-resize; }
.h-sw { left: -5px; bottom: -5px; cursor: nesw-resize; }
.h-w  { left: -5px; top: 50%; margin-top: -4.5px; cursor: ew-resize; }

/* 悬浮控制栏 */
.float-bar {
  position: absolute;
  z-index: 3;
  max-width: calc(100% - 16px);
}

.float-inner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid var(--sr-border);
  border-radius: 9px;
  background: var(--sr-surface-raised);
  box-shadow: 0 6px 20px rgba(16, 24, 40, 0.18);
}

.float-group {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.float-label {
  color: var(--sr-text-muted);
  font-size: 11.5px;
  white-space: nowrap;
}

.divider {
  width: 1px;
  height: 18px;
  flex: none;
  background: var(--sr-border);
}

.float-start {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  margin-left: auto;
  padding: 0 13px;
  border: 0;
  border-radius: 7px;
  background: var(--sr-danger);
  color: #ffffff;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.float-start:hover:not(:disabled) {
  background: var(--sr-danger-hover);
}

.float-start:disabled {
  cursor: not-allowed;
  background: var(--sr-border-strong);
}

.float-start-icon {
  font-size: 12px;
}

.foot {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.hint {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 11.5px;
}

.hint-icon {
  font-size: 12px;
}

.reset {
  margin-left: auto;
  padding: 4px 10px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 6px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
}

.reset:hover {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

/* 窄窗：悬浮栏改为纵向堆叠，避免溢出选区 */
@media (max-width: 760px) {
  .float-inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 7px;
  }

  .divider {
    display: none;
  }

  .float-start {
    margin-left: 0;
    width: 100%;
    justify-content: center;
  }
}
</style>
