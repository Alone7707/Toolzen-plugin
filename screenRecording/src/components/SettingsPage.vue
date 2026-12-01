<script setup>
/*
 * 设置页：默认偏好 + 保存方式说明 + 快捷键。
 *
 * 这里**不再列宿主能力矩阵**（用户要求去掉）：那一版把十几项接口逐条标成
 * 「可用 / 需要开放」，是开发期用来对接宿主的清单，普通用户看不懂接口名，
 * 也不该为「某个接口没开放」负责。真正需要用户知道的信息已经由各处
 * 就地说明（比如保存目录那块会直接讲「当前宿主没有开放文件写入能力」），
 * 比一张全局清单更贴合上下文。
 */
import UiIcon from './UiIcon.vue'
import { computed } from 'vue'
import { QUALITY_OPTIONS } from '../lib/prefs.js'
import { platformVideoDir } from '../lib/saveTarget.js'

defineOptions({ name: 'SettingsPage' })

const props = defineProps({
  /** 当前偏好。 */
  prefs: { type: Object, required: true },
  /** 宿主信息。 */
  host: { type: Object, default: () => ({}) },
  /** 自动保存最终会写到的目录（由 App.vue 按同一套降级链算好）。 */
  targetDir: { type: String, default: '' },
  /** 该目录的来源：host / configured / none。 */
  targetDirSource: { type: String, default: 'none' },
  /** 当前平台标识，用于把目录名说对（Windows 视频 / macOS 影片）。 */
  platform: { type: String, default: '' }
})

const emit = defineEmits(['update:prefs', 'close', 'reset', 'pick-dir'])

/** 该平台视频目录的展示名（Windows「视频」/ macOS「影片」）。 */
const platformLabel = computed(() => platformVideoDir(props.platform).label)

/** 改一项偏好。 */
function set(key, value) {
  emit('update:prefs', { ...props.prefs, [key]: value })
}
</script>

<template>
  <div class="settings-page">
    <header class="page-head">
      <h2 class="page-title">设置</h2>
      <button type="button" class="close" title="返回" @click="emit('close')">
        <UiIcon name="close" class="close-icon" />
      </button>
    </header>

    <div class="page-body">
      <section class="card">
        <h3 class="card-title">录制默认值</h3>
        <div class="row">
          <span class="row-label">画质</span>
          <div class="chips">
            <button
              v-for="item in QUALITY_OPTIONS"
              :key="item.value"
              type="button"
              class="chip"
              :class="{ 'is-on': prefs.quality === item.value }"
              @click="set('quality', item.value)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>
        <div class="row">
          <span class="row-label">帧率</span>
          <div class="chips">
            <button
              v-for="rate in [24, 30, 60]"
              :key="rate"
              type="button"
              class="chip"
              :class="{ 'is-on': prefs.fps === rate }"
              @click="set('fps', rate)"
            >
              {{ rate }} fps
            </button>
          </div>
        </div>
        <div class="row">
          <span class="row-label">声音</span>
          <span class="row-value">默认关闭，每次录制前可单独勾选</span>
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">保存位置</h3>
        <div class="row">
          <span class="row-label">结束录制后自动保存</span>
          <div class="chips">
            <button
              type="button"
              class="chip"
              :class="{ 'is-on': prefs.autoSave }"
              @click="set('autoSave', true)"
            >
              开
            </button>
            <button
              type="button"
              class="chip"
              :class="{ 'is-on': !prefs.autoSave }"
              @click="set('autoSave', false)"
            >
              关
            </button>
          </div>
        </div>
        <!--
          目标目录：显示当前实际会写到哪里，并让用户能改。
          「系统视频目录」的判定顺序与 saveTarget.js 一致（宿主标准目录优先），
          所以这里必须如实说明是哪一种来源，不能只写「系统视频目录」——
          否则用户会以为自己改的目录没生效。
        -->
        <div class="row">
          <span class="row-label">保存目录</span>
          <div class="dir-line">
            <code class="dir-value" :title="targetDir || '（未确定）'">{{ targetDir || '未确定' }}</code>
            <button type="button" class="chip" :disabled="!host.hasSaveDialog" @click="emit('pick-dir')">
              更改…
            </button>
            <button
              v-if="prefs.saveDir"
              type="button"
              class="chip"
              @click="set('saveDir', '')"
            >
              用系统目录
            </button>
          </div>
        </div>
        <p class="card-desc">
          <template v-if="!host.hasFileWriteApi">
            当前宿主没有开放文件写入能力，无法自动保存；录制结束后请用「保存录像」手动写入。
          </template>
          <template v-else-if="targetDirSource === 'host'">
            已自动定位到系统视频目录（{{ platformLabel }}），录完直接写入其下的「录屏」子目录。
          </template>
          <template v-else-if="targetDirSource === 'configured'">
            使用你选择的目录，录完直接写入其下的「录屏」子目录。
          </template>
          <template v-else>
            宿主未提供系统目录，请点「更改…」选一个目录；否则录制结束后需要手动保存。
          </template>
        </p>
        <p class="card-desc">
          <template v-if="host.hasSaveDialog">
            结果页始终保留「另存为」，自动保存后也能再存一份到别处。
          </template>
          <template v-else>
            当前宿主没有开放保存对话框，无法手动另存；自动保存仍按上面的目录进行。
          </template>
        </p>
      </section>

      <section class="card">
        <h3 class="card-title">快捷键</h3>
        <div class="row">
          <span class="row-label">结束录制</span>
          <span class="row-value"><kbd>F10</kbd> · 录制过程中始终可用</span>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.page-head {
  display: flex;
  align-items: center;
  flex: none;
  padding: 13px 20px 10px;
}

.page-title {
  margin: 0;
  color: var(--sr-text);
  font-size: 15px;
  font-weight: 600;
}

.close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-left: auto;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sr-text-muted);
  cursor: pointer;
}

.close:hover {
  background: var(--sr-hover);
  color: var(--sr-text);
}

.close-icon {
  font-size: 15px;
}

.page-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-height: 0;
  padding: 0 20px 18px;
  overflow-y: auto;
}

.card {
  padding: 13px 15px;
  border: 1px solid var(--sr-border);
  border-radius: 9px;
  background: var(--sr-surface);
}

.card-title {
  margin: 0 0 10px;
  color: var(--sr-text);
  font-size: 12.5px;
  font-weight: 600;
}

.card-desc {
  margin: 0 0 10px;
  color: var(--sr-text-muted);
  font-size: 12px;
  line-height: 1.65;
}

.card-desc code {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--sr-hover);
  font-family: Consolas, "Courier New", monospace;
  font-size: 11px;
}

.row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
}

.row-label {
  width: 62px;
  flex: none;
  color: var(--sr-text-muted);
  font-size: 12px;
}

.row-value {
  color: var(--sr-text-muted);
  font-size: 12px;
}

/*
 * 目录那一行：路径可能很长，所以让路径自己占满剩余宽度并省略，
 * 而不是把按钮挤出去。title 上有完整路径可悬停查看。
 */
.dir-line {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.dir-value {
  flex: 1;
  min-width: 0;
  padding: 4px 7px;
  border-radius: 5px;
  background: var(--sr-stage);
  color: var(--sr-text-muted);
  font-size: 11.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dir-line .chip {
  flex: none;
}

.dir-line .chip:disabled {
  cursor: default;
  opacity: 0.5;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  min-width: 46px;
  height: 26px;
  padding: 0 10px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 6px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.chip:hover:not(.is-on) {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

.chip.is-on {
  border-color: var(--sr-accent);
  background: var(--sr-accent);
  color: #ffffff;
  font-weight: 600;
}

kbd {
  padding: 1px 5px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 4px;
  background: var(--sr-surface);
  font-family: Consolas, "Courier New", monospace;
  font-size: 11px;
}
</style>
