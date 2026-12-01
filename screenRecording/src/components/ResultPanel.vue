<script setup>
/*
 * 录制结果面板：预览录像、显示时长与容量、保存 / 复制路径 / 打开位置。
 * 保存成功后提供明确反馈，未保存时不会假装已经落盘。
 */
import { computed, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'
import { formatDuration, formatSize } from '../lib/recorder.js'

defineOptions({ name: 'ResultPanel' })

const props = defineProps({
  /** 录制结果，null 表示未生成。 */
  result: { type: Object, default: null },
  /** 是否正在保存。 */
  saving: { type: Boolean, default: false },
  /** 是否已保存到磁盘。 */
  saved: { type: Boolean, default: false },
  /** 保存后的真实路径。 */
  savedPath: { type: String, default: '' },
  /** 保存方式说明。 */
  savedVia: { type: String, default: '' },
  /** 自动保存的说明（失败原因 / 未找到目录等）；空串表示没有要说的话。 */
  autoSaveNote: { type: String, default: '' },
  /** 是否开启了自动保存。 */
  autoSave: { type: Boolean, default: false }
})

const emit = defineEmits(['save', 'discard', 'reveal', 'copy-path'])

const videoRef = ref(null)

/** 录像的可播放地址。 */
const url = computed(() => (props.result?.blob ? URL.createObjectURL(props.result.blob) : ''))

// 结果变化时刷新 video 源；旧地址要回收，避免长时间使用后内存堆积。
watch(url, (next, previous) => {
  const video = videoRef.value
  if (video) {
    video.src = next || ''
    video.load()
  }
  if (previous) URL.revokeObjectURL(previous)
})

/** 保存方式的中文说明。 */
const viaText = computed(() => ({
  'host-file-write': '已写入指定位置',
  'browser-download': '已通过保存对话框保存',
  none: '保存失败'
}[props.savedVia] || ''))

/** 时长文案。 */
const durationText = computed(() => formatDuration(props.result?.duration || 0))
/** 容量文案。 */
const sizeText = computed(() => formatSize(props.result?.blob?.size || 0))
</script>

<template>
  <div class="result">
    <div class="stage">
      <video v-if="url" ref="videoRef" class="video" :src="url" controls playsinline />
      <div v-else class="empty">
        <UiIcon name="info" class="empty-icon" />
        <p class="empty-text">还没有录制结果</p>
      </div>
    </div>

    <div class="meta">
      <div class="stats">
        <span class="stat"><b>{{ durationText }}</b> 时长</span>
        <span class="stat"><b>{{ sizeText }}</b> 容量</span>
        <span class="stat"><b>{{ result?.format?.ext?.toUpperCase() || 'MP4' }}</b> 格式</span>
      </div>

      <p v-if="saved" class="saved">
        <UiIcon name="check" :stroke="3" class="saved-icon" />
        <span>{{ viaText }}<template v-if="savedPath">：{{ savedPath }}</template></span>
      </p>
      <!--
        自动保存失败 / 未找到目录时，必须**说清楚东西还在内存里**：
        用户以为「自动保存」= 一定有文件，若这里只显示「保存失败」，
        他很可能直接关掉插件，录像就真丢了。
      -->
      <p v-else-if="autoSaveNote" class="unsaved">
        <UiIcon name="alert" class="unsaved-icon" />
        <span>{{ autoSaveNote }}</span>
      </p>
      <p v-else-if="autoSave && saving" class="unsaved">
        <UiIcon name="folder" class="unsaved-icon" />
        <span>正在自动保存到系统视频目录…</span>
      </p>
      <p v-else class="unsaved">
        <UiIcon name="alert" class="unsaved-icon" />
        <span>录像还在内存里，请点击「保存录像」写入磁盘。</span>
      </p>

      <div class="buttons">
        <!--
          已保存后按钮改成「另存为」而**不再禁用**：
          自动保存是插件替用户选的目录，他很可能想再存一份到别处。
          禁用会让自动保存变成「存过一次就没法另存」的死路。
        -->
        <button type="button" class="primary" :disabled="saving" @click="emit('save')">
          <UiIcon name="folder" class="btn-icon" />
          <span>{{ saving ? '保存中…' : saved ? '另存为' : '保存录像' }}</span>
        </button>
        <button v-if="savedPath" type="button" class="ghost" @click="emit('reveal')">
          <UiIcon name="folder" class="btn-icon" />
          <span>打开位置</span>
        </button>
        <button v-if="savedPath" type="button" class="ghost" @click="emit('copy-path')">
          <UiIcon name="copy" class="btn-icon" />
          <span>复制路径</span>
        </button>
        <button type="button" class="ghost" @click="emit('discard')">
          <UiIcon name="close" class="btn-icon" />
          <span>重新录制</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.result {
  display: flex;
  gap: 16px;
  flex: 1;
  min-height: 0;
  padding: 16px 18px;
}

.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
  border: 1px solid var(--sr-border);
  border-radius: 9px;
  background: var(--sr-stage);
  overflow: hidden;
}

.video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #10131a;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--sr-text-muted);
}

.empty-icon {
  font-size: 30px;
  color: var(--sr-border-strong);
}

.empty-text {
  margin: 0;
  font-size: 12.5px;
}

.meta {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 258px;
  flex: none;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.stat {
  padding: 5px 9px;
  border-radius: 7px;
  background: var(--sr-stage);
  color: var(--sr-text-muted);
  font-size: 11.5px;
}

.stat b {
  margin-right: 4px;
  color: var(--sr-text);
  font-size: 12.5px;
}

.saved,
.unsaved {
  display: flex;
  gap: 6px;
  margin: 0;
  padding: 9px 10px;
  border-radius: 7px;
  font-size: 11.5px;
  line-height: 1.55;
  word-break: break-all;
}

.saved {
  background: var(--sr-ok-bg);
  color: var(--sr-ok-text);
}

.unsaved {
  background: var(--sr-warn-bg);
  color: var(--sr-warn-text);
}

.saved-icon,
.unsaved-icon {
  margin-top: 2px;
  font-size: 12px;
  flex: none;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: auto;
}

.primary,
.ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 7px;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.primary {
  border: 0;
  background: var(--sr-accent);
  color: #ffffff;
}

.primary:hover:not(:disabled) {
  background: var(--sr-accent-hover);
}

.primary:disabled {
  cursor: default;
  background: var(--sr-border-strong);
}

.ghost {
  border: 1px solid var(--sr-border-strong);
  background: var(--sr-surface);
  color: var(--sr-text-muted);
}

.ghost:hover {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

.btn-icon {
  font-size: 13px;
}

@media (max-width: 760px) {
  .result {
    flex-direction: column;
  }

  .meta {
    width: auto;
  }

  .buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>
