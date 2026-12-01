<script setup>
/*
 * 窗口模式的预览区：显示**选中窗口的实时画面**。
 *
 * 为什么需要它：窗口列表只给标题和图标，用户无法确认「选中的到底是哪个窗口」——
 * 同名窗口（多个「设置」、多个终端）尤其容易选错。预览让「选中哪个」变成所见即所得。
 *
 * 与 ScreenPreview 的区别：那个是整屏预览（红框表示「整个屏幕都会被录」），
 * 这里是**单个窗口**的画面，且窗口会变尺寸，所以额外显示实时分辨率。
 */
import { computed, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'WindowPreview' })

const props = defineProps({
  /** 选中窗口的实时流（未选中时为 null）。 */
  stream: { type: Object, default: null },
  /** 选中窗口的信息（name / appIcon / thumbnail）。 */
  source: { type: Object, default: null },
  /** 是否正在录制。 */
  recording: { type: Boolean, default: false },
  /** 宿主是否具备窗口枚举能力。 */
  available: { type: Boolean, default: true }
})

const videoRef = ref(null)
/** 流的真实像素尺寸，窗口大小会变，所以要跟着更新。 */
const videoSize = ref({ width: 0, height: 0 })

/** 分辨率文案；拿不到流尺寸时退回宿主给的缩略图尺寸。 */
const resolution = computed(() => {
  const size = videoSize.value
  if (size.width && size.height) return `${size.width} × ${size.height}`
  return ''
})

/** 把流挂到 video；流清空时一并清掉，避免黑帧残留。 */
function attachStream(stream) {
  const video = videoRef.value
  if (!video) return
  video.srcObject = stream || null
  if (stream) {
    const result = video.play()
    if (result && typeof result.catch === 'function') result.catch(() => {})
  }
}

/** 读取流尺寸（窗口缩放后分辨率会变，每次元数据更新都重取）。 */
function syncSize() {
  const video = videoRef.value
  if (!video) return
  videoSize.value = { width: video.videoWidth || 0, height: video.videoHeight || 0 }
}

/*
 * 同时监听「流」与「video 元素」。
 *
 * 只监听 props.stream 不够：video 带 v-if，而 immediate 那次回调发生在组件挂载
 * **之前**（videoRef 还是 null 就 return），此后回调不再触发，画面永远空白。
 * 把 videoRef 也放进依赖，元素一出现就补挂一次。
 */
watch([() => props.stream, videoRef], ([stream]) => {
  attachStream(stream)
  syncSize()
}, { immediate: true, flush: 'post' })
</script>

<template>
  <div class="win-preview" :class="{ 'is-recording': recording, 'is-empty': !stream }">
    <div class="frame">
      <video
        v-if="stream"
        ref="videoRef"
        class="video"
        muted
        playsinline
        autoplay
        @loadedmetadata="syncSize"
        @resize="syncSize"
      />

      <!-- 未选中窗口：引导去左边挑一个 -->
      <div v-else-if="available" class="placeholder">
        <UiIcon name="window" class="ph-icon" />
        <p class="ph-title">选择一个窗口以预览</p>
        <p class="ph-desc">在左侧列表里点选要录制的窗口，这里会显示它的实时画面</p>
      </div>

      <!-- 宿主不支持窗口枚举：如实说明，不假装能选 -->
      <div v-else class="placeholder">
        <UiIcon name="alert" class="ph-icon ph-icon-warn" />
        <p class="ph-title">无法预览窗口</p>
        <p class="ph-desc">
          当前宿主没有开放窗口枚举能力，拿不到窗口画面。可改用「全屏录制」。
        </p>
      </div>

      <span v-if="recording" class="badge">
        <span class="dot" />
        录制中
      </span>
    </div>

    <p class="caption">
      <UiIcon name="info" class="cap-icon" />
      <span class="cap-name" :title="source?.name || ''">
        {{ source ? source.name : '未选择窗口' }}
      </span>
      <span v-if="resolution" class="cap-res">{{ resolution }}</span>
    </p>
  </div>
</template>

<style scoped>
.win-preview {
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

/* 红色边框：与全屏模式一致的语言，表示「这块画面会被录进去」 */
.frame {
  position: relative;
  flex: 1;
  min-height: 0;
  border: 2px solid var(--sr-danger);
  border-radius: 8px;
  background: var(--sr-stage);
  overflow: hidden;
}

/* 未出画时用虚线，避免「红色实框」暗示已经在录 */
.win-preview.is-empty .frame {
  border-style: dashed;
  border-color: var(--sr-border-strong);
}

.win-preview.is-recording .frame {
  animation: win-rec-pulse 1.9s ease-in-out infinite;
}

@keyframes win-rec-pulse {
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
  padding: 16px;
  text-align: center;
  color: var(--sr-text-muted);
  background-image:
    linear-gradient(var(--sr-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);
  background-size: 22px 22px;
}

.ph-icon {
  font-size: 32px;
  color: var(--sr-border-strong);
}

.ph-icon-warn {
  color: var(--sr-warn-text);
}

.ph-title {
  margin: 5px 0 0;
  color: var(--sr-text);
  font-size: 13px;
  font-weight: 600;
}

.ph-desc {
  margin: 0;
  max-width: 300px;
  font-size: 11.5px;
  line-height: 1.6;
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
  animation: win-blink 1.2s ease-in-out infinite;
}

@keyframes win-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}

.caption {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  margin: 0;
  min-width: 0;
  color: var(--sr-text-muted);
  font-size: 11.5px;
}

.cap-icon {
  flex: none;
  font-size: 12px;
}

/* 窗口标题可能很长：截断，但不挤掉右侧分辨率 */
.cap-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cap-res {
  flex: none;
  margin-left: auto;
  color: var(--sr-text);
  font-weight: 600;
}
</style>
