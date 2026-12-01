<script setup>
/*
 * 区域模式：框选完成后，在红框里**实时预览该区域的画面**。
 *
 * 关键点：这里刻意复用录制用的 `createRegionCompositor`（同一套裁剪代码），
 * 而不是自己写一份 CSS 裁剪。理由是「所见即所得」必须可验证 ——
 * 预览和最终录出来的视频走同一条绘制路径，就不会出现「预览是这块、录出来偏了几像素」
 * 这种只有回放才发现的问题。
 *
 * 组件自身持有一个**隐藏 video**（播放整屏流）+ 一块 canvas（画裁剪结果），
 * 对外只暴露 canvas，因此调用方不必关心流的细节。
 */
import { onBeforeUnmount, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'
import { attachStreamToVideo, createRegionCompositor } from '../lib/compositor.js'

defineOptions({ name: 'RegionPreview' })

const props = defineProps({
  /** 整屏（或目标显示器）的实时流。 */
  stream: { type: Object, default: null },
  /** 选区在**采集流像素**里的矩形。 */
  region: { type: Object, default: null },
  /** 是否正在录制。 */
  recording: { type: Boolean, default: false }
})

/** 承载裁剪 canvas 的容器。 */
const holderRef = ref(null)
/** 隐藏的整屏 video：合成器的输入。 */
const sourceVideoRef = ref(null)

let compositor = null
/** 防止并发重建时旧实例把新实例的 canvas 顶掉。 */
let buildToken = 0

/** 拆掉当前合成器与容器内容。 */
function teardown() {
  if (compositor) {
    compositor.stop()
    compositor = null
  }
  if (holderRef.value) holderRef.value.innerHTML = ''
  const video = sourceVideoRef.value
  if (video) video.srcObject = null
}

/**
 * 用当前流与选区重建预览。
 *
 * 每次流或选区变化都要重建：canvas 的尺寸跟着选区走，
 * 沿用旧 canvas 会得到「尺寸对不上」的错位画面。
 *
 * **录制期不建**：开录后主窗口会被收起，预览根本没人看，
 * 而合成器是一条 30fps 的 rAF + drawImage 循环，白占 CPU 去和录制抢资源。
 * 所以录制一开始就拆掉，结束后（若组件还在）自动重建。
 */
async function rebuild() {
  const token = ++buildToken
  teardown()

  const region = props.region
  const video = sourceVideoRef.value
  if (props.recording) return
  if (!props.stream || !video || !region || region.width < 8 || region.height < 8) return

  const attached = await attachStreamToVideo(video, props.stream)
  // 期间又重建过，或这次没挂上，就放弃这一轮。
  if (token !== buildToken || !attached) return

  compositor = createRegionCompositor(video, { ...region }, { fps: 30 })
  compositor.start()
  const canvas = compositor.canvas
  canvas.className = 'crop-canvas'
  if (holderRef.value) holderRef.value.appendChild(canvas)
}

/*
 * 监听流、选区、录制状态与两个元素引用。
 * 元素引用也要进依赖：首帧回调发生在挂载前（ref 还是 null），
 * 只监听 props 的话元素出现后不会再触发，画面就永远空着。
 */
watch(
  [() => props.stream, () => props.region, () => props.recording, holderRef, sourceVideoRef],
  () => { void rebuild() },
  { immediate: true, flush: 'post', deep: true }
)

onBeforeUnmount(() => {
  buildToken += 1
  teardown()
})
</script>

<template>
  <div class="region-preview" :class="{ 'is-recording': recording }">
    <!-- 隐藏的整屏 video：合成器的输入，不出现在界面上 -->
    <video ref="sourceVideoRef" class="source-video" muted playsinline autoplay />

    <div class="frame">
      <!-- 裁剪结果画在这里；没有选区时给出引导 -->
      <div v-if="!region || region.width < 8" class="placeholder">
        <UiIcon name="region" class="ph-icon" />
        <p class="ph-title">还没有框选区域</p>
        <p class="ph-desc">点「在屏幕上框选」，在真实桌面上拖出要录制的范围</p>
      </div>
      <div v-else ref="holderRef" class="crop-holder" />

      <span v-if="recording" class="badge">
        <span class="dot" />
        录制中
      </span>
    </div>

    <p v-if="region && region.width >= 8" class="caption">
      <UiIcon name="info" class="cap-icon" />
      <span>红框内为录制范围</span>
      <span class="cap-res">{{ Math.round(region.width) }} × {{ Math.round(region.height) }}</span>
    </p>
  </div>
</template>

<style scoped>
.region-preview {
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

/*
 * 合成器的输入 video。
 *
 * **绝对不能用 `display:none`**：不渲染的元素不会解码，
 * `videoWidth` 永远是 0、`loadedmetadata` 也不来，
 * 于是 attachStreamToVideo 超时返回 false、canvas 永远建不出来
 * —— 界面看着「有红框但没画面」。
 * 这里用「1×1 + 透明 + 挪出视口」的方式藏：仍然参与渲染与解码，但不占布局。
 */
.source-video {
  position: fixed;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  opacity: 0.01;
  pointer-events: none;
  z-index: -1;
}

.frame {
  position: relative;
  flex: 1;
  min-height: 0;
  border: 2px solid var(--sr-danger);
  border-radius: 8px;
  background: var(--sr-stage);
  overflow: hidden;
}

.region-preview.is-recording .frame {
  animation: region-rec-pulse 1.9s ease-in-out infinite;
}

@keyframes region-rec-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.28); }
  50% { box-shadow: 0 0 0 5px rgba(229, 57, 53, 0); }
}

.crop-holder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #10131a;
}

/* canvas 按比例缩放填满，保持与录制输出一致的长宽比 */
.crop-holder :deep(.crop-canvas) {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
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
  animation: region-blink 1.2s ease-in-out infinite;
}

@keyframes region-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}

.caption {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 11.5px;
}

.cap-icon {
  flex: none;
  font-size: 12px;
}

.cap-res {
  flex: none;
  margin-left: auto;
  color: var(--sr-text);
  font-weight: 600;
}
</style>
