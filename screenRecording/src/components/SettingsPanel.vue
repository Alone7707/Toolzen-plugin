<script setup>
/*
 * 右侧配置栏：按当前模式动态增减配置项。
 * 全屏模式参数最全（倒计时 + 声音 + 操作 + 画质）；窗口模式取消倒计时、操作只留鼠标指针；
 * 区域模式复用全屏那套（悬浮栏形态见 RegionOverlay）。
 */
import { computed } from 'vue'
import UiIcon from './UiIcon.vue'
import UiCheck from './UiCheck.vue'
import { COUNTDOWN_OPTIONS, QUALITY_OPTIONS, opsForMode, modeHasCountdown } from '../lib/prefs.js'

defineOptions({ name: 'SettingsPanel' })

const props = defineProps({
  /** 当前模式。 */
  mode: { type: String, required: true },
  /** 当前偏好。 */
  prefs: { type: Object, required: true },
  /** 是否正在准备录制（禁用交互）。 */
  busy: { type: Boolean, default: false },
  /** 是否具备录制能力。 */
  canRecord: { type: Boolean, default: true },
  /** 是否具备窗口枚举能力。 */
  canPickWindow: { type: Boolean, default: true }
})

const emit = defineEmits(['update:countdown', 'update:audio', 'update:ops', 'update:quality', 'start'])

/** 当前模式是否显示倒计时。 */
const showCountdown = computed(() => modeHasCountdown(props.mode))
/** 当前模式生效的操作录制项。 */
const ops = computed(() => opsForMode(props.mode))
/** 操作录制项的展示定义。 */
const OP_META = {
  pointer: { label: '鼠标指针', icon: 'pointer' },
  click: { label: '点击', icon: 'click' },
  key: { label: '按键', icon: 'keyboard' }
}

/** 切换某个操作录制项。 */
function toggleOp(key) {
  emit('update:ops', { ...props.prefs.ops, [key]: !props.prefs.ops[key] })
}

/** 切换某个声音来源。 */
function toggleAudio(key) {
  emit('update:audio', { ...props.prefs.audio, [key]: !props.prefs.audio[key] })
}
</script>

<template>
  <aside class="settings-panel">
    <div class="scroll">
      <!-- 录屏倒计时：三种模式都提供（窗口/区域模式同样需要留出准备时间） -->
      <section v-if="showCountdown" class="group">
        <h3 class="group-title">录屏倒计时</h3>
        <div class="chips">
          <button
            v-for="second in COUNTDOWN_OPTIONS"
            :key="second"
            type="button"
            class="chip"
            :class="{ 'is-on': prefs.countdown === second }"
            :disabled="busy"
            @click="emit('update:countdown', second)"
          >
            {{ second }} 秒
          </button>
        </div>
      </section>

      <!-- 声音录制 -->
      <section class="group">
        <h3 class="group-title">声音录制</h3>
        <div class="options">
          <UiCheck
            :model-value="prefs.audio.speaker"
            label="扬声器"
            icon="speaker"
            :disabled="busy"
            @update:model-value="toggleAudio('speaker')"
          />
          <UiCheck
            :model-value="prefs.audio.microphone"
            label="麦克风"
            icon="mic"
            :disabled="busy"
            @update:model-value="toggleAudio('microphone')"
          />
        </div>
      </section>

      <!-- 操作录制 -->
      <section class="group">
        <h3 class="group-title">操作录制</h3>
        <div class="options">
          <UiCheck
            v-for="key in ops"
            :key="key"
            :model-value="prefs.ops[key]"
            :label="OP_META[key].label"
            :icon="OP_META[key].icon"
            :disabled="busy"
            @update:model-value="toggleOp(key)"
          />
        </div>
      </section>

      <!-- 画质 -->
      <section class="group">
        <h3 class="group-title">录制画质</h3>
        <div class="chips">
          <button
            v-for="item in QUALITY_OPTIONS"
            :key="item.value"
            type="button"
            class="chip"
            :class="{ 'is-on': prefs.quality === item.value }"
            :disabled="busy"
            @click="emit('update:quality', item.value)"
          >
            {{ item.label }}
          </button>
        </div>
      </section>

      <!-- 能力提示：宿主没开放对应能力时如实说明，不假装可用 -->
      <p v-if="mode === 'window' && !canPickWindow" class="notice">
        <UiIcon name="alert" class="notice-icon" />
        <span>当前宿主未开放窗口枚举能力，无法选择具体窗口。可先用「全屏录制」。</span>
      </p>
    </div>

    <footer class="actions">
      <p class="hint">按 F10 结束录制</p>
      <button type="button" class="start" :disabled="busy || !canRecord" @click="emit('start')">
        <UiIcon name="play" class="start-icon" />
        <span>{{ busy ? '准备中…' : '开始录制' }}</span>
      </button>
    </footer>
  </aside>
</template>

<style scoped>
.settings-panel {
  display: flex;
  flex-direction: column;
  width: 268px;
  flex: none;
  min-height: 0;
  border-left: 1px solid var(--sr-border);
  background: var(--sr-surface);
}

.scroll {
  display: flex;
  flex-direction: column;
  gap: 17px;
  flex: 1;
  min-height: 0;
  padding: 16px 18px;
  overflow-y: auto;
}

.group-title {
  margin: 0 0 9px;
  color: var(--sr-text);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  min-width: 42px;
  height: 27px;
  padding: 0 9px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 6px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.chip:hover:not(.is-on):not(:disabled) {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

/* 选中胶囊：橙色实心 + 白字，与参考图一致。 */
.chip.is-on {
  border-color: var(--sr-accent);
  background: var(--sr-accent);
  color: #ffffff;
  font-weight: 600;
}

.chip:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
}

.notice {
  display: flex;
  gap: 7px;
  margin: 0;
  padding: 9px 10px;
  border-radius: 7px;
  background: var(--sr-warn-bg);
  color: var(--sr-warn-text);
  font-size: 12px;
  line-height: 1.55;
}

.notice-icon {
  margin-top: 2px;
  font-size: 13px;
  flex: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
  padding: 12px 18px 15px;
  border-top: 1px solid var(--sr-border);
}

.hint {
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 11.5px;
  line-height: 1.4;
  white-space: nowrap;
}

.start {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  margin-left: auto;
  padding: 0 18px;
  border: 0;
  border-radius: 8px;
  background: var(--sr-danger);
  color: #ffffff;
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease;
  box-shadow: 0 1px 3px rgba(229, 57, 53, 0.32);
}

.start:hover:not(:disabled) {
  background: var(--sr-danger-hover);
}

.start:active:not(:disabled) {
  transform: translateY(1px);
}

.start:disabled {
  cursor: not-allowed;
  background: var(--sr-border-strong);
  box-shadow: none;
}

.start-icon {
  font-size: 13px;
}

/* 窄窗：配置栏收窄，倒计时胶囊缩小，按钮与提示改为上下排布。 */
@media (max-width: 700px) {
  .settings-panel {
    width: 218px;
  }

  .scroll {
    padding: 13px 13px;
    gap: 14px;
  }

  .actions {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 11px 13px 13px;
  }

  .hint {
    text-align: center;
  }

  .start {
    margin-left: 0;
  }

  .chip {
    min-width: 36px;
    padding: 0 7px;
  }
}
</style>
