<script setup>
/*
 * 全屏模式的左侧预览区：整屏缩略图 + 红色高亮边框，表示「将录制整个屏幕」。
 * 有实时流时直接播放（所见即所得），没有时展示显示器信息占位。
 */
import { computed, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'ScreenPreview' })

const props = defineProps({
  /** 实时预览流，可能为 null。 */
  stream: { type: Object, default: null },
  /** 主显示器信息。 */
  display: { type: Object, default: null },
  /** 是否正在录制。 */
  recording: { type: Boolean, default: false }
})

const videoRef = ref(null)

/** 显示器分辨率文案。 */
const resolution = computed(() => {
  const size = props.display?.workAreaSize || props.display?.bounds
  if (!size) return ''
  return `${Math.round(size.width)} × ${Math.round(size.height)}`
})

/** 缩放倍率文案。 */
const scaleText = computed(() => {
  const factor = Number(props.display?.scaleFactor)
  return factor ? `${factor}×` : ''
})

/** 把流挂到 video 上；流被清空时一并清掉，避免黑帧残留。 */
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
 * 同时监听「流」与「video 元素」。
 *
 * 只监听 props.stream 是不够的：video 带 v-if，而 immediate 那次回调发生在
 * 组件挂载**之前**，此时 videoRef 还是 null，会直接 return —— 如果流在
 * 挂载那一刻就已经有值（例如结束录制后重新取流、组件被重新创建），
 * 回调不会再触发，video 永远拿不到 srcObject，画面就是一片空白。
 * 把 videoRef 也放进依赖里，元素一出现就补挂一次。
 * flush: 'post' 保证回调跑在 DOM 更新之后。
 */
watch([() => props.stream, videoRef], ([stream]) => attachStream(stream), {
  immediate: true,
  flush: 'post'
})
</script>

<template>
  <div class="preview" :class="{ 'is-recording': recording }">
    <div class="frame">
      <video v-if="stream" ref="videoRef" class="video" muted playsinline autoplay />
      <div v-else class="placeholder">
        <UiIcon name="monitor" class="ph-icon" />
        <p class="ph-title">整个屏幕</p>
        <p v-if="resolution" class="ph-meta">
          {{ resolution }}<span v-if="scaleText"> · {{ scaleText }}</span>
        </p>
        <p v-else class="ph-meta">将录制主显示器全部内容</p>
      </div>

      <span v-if="recording" class="badge">
        <span class="dot" />
        录制中
      </span>
    </div>
    <p class="caption">
      <UiIcon name="info" class="cap-icon" />
      <span>红色边框内为录制范围</span>
    </p>
  </div>
</template>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
  min-width: 0;
  min-height: 0;
}

/* 红色高亮边框：直观表达「整个屏幕都会被录进去」。 */
.frame {
  position: relative;
  flex: 1;
  min-height: 0;
  border: 2px solid var(--sr-danger);
  border-radius: 8px;
  background: var(--sr-stage);
  overflow: hidden;
}

.preview.is-recording .frame {
  animation: rec-pulse 1.9s ease-in-out infinite;
}

@keyframes rec-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.28); }
  50% { box-shadow: 0 0 0 5px rgba(229, 57, 53, 0); }
}

.video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #10131a;
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 100%;
  color: var(--sr-text-muted);
  /* 细网格底纹，暗示这是一块屏幕 */
  background-image:
    linear-gradient(var(--sr-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);
  background-size: 22px 22px;
}

.ph-icon {
  font-size: 34px;
  color: var(--sr-border-strong);
}

.ph-title {
  margin: 4px 0 0;
  color: var(--sr-text);
  font-size: 13.5px;
  font-weight: 600;
}

.ph-meta {
  margin: 0;
  font-size: 12px;
}

.badge {
  position: absolute;
  top: 9px;
  left: 9px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 20px;
  background: rgba(16, 19, 26, 0.72);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  backdrop-filter: blur(3px);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--sr-danger);
  animation: blink 1.2s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}

.caption {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 11.5px;
}

.cap-icon {
  font-size: 12px;
}
</style>
