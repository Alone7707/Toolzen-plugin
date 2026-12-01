<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import UiIcon from './UiIcon.vue'
import { detectPlatform, platformDefaultPathLabel } from '../lib/hosts.js'

defineOptions({ name: 'HostsHelpDialog' })

const props = defineProps({
  /** 是否有可打开的 hosts 所在目录。 */
  canOpenDirectory: { type: Boolean, default: true },
  /** 打开时高亮的条目序号，-1 表示不强调。 */
  focusIndex: { type: Number, default: -1 },
  /** 宿主 API，用于判断平台。 */
  api: { type: Object, default: null }
})

/** 当前平台是否 Windows。 */
const isWindows = computed(() => detectPlatform(props.api) === 'win32')
/** 当前平台默认 hosts 路径。 */
const hostsPath = computed(() => platformDefaultPathLabel(props.api))

const emit = defineEmits(['close', 'open-directory'])

const panelRef = ref(null)

onMounted(async () => {
  await nextTick()
  panelRef.value?.focus()
})
</script>

<template>
  <div class="help" role="dialog" aria-modal="true" aria-labelledby="help-title" @keydown.esc="emit('close')">
    <div class="help__mask" @click="emit('close')" />
    <div ref="panelRef" class="help__panel" tabindex="-1">
      <header class="help__head">
        <h2 id="help-title" class="help__title">帮助</h2>
        <button type="button" class="help__icon" aria-label="关闭" @click="emit('close')">
          <UiIcon name="close" :size="14" />
        </button>
      </header>

      <div class="help__body">
        <template v-if="isWindows">
          <section class="help__item" :class="{ 'is-focus': focusIndex === 0 }">
            <h3 class="help__q">提示 hosts 文件不可写？</h3>
            <p class="help__a">
              找到 hosts 文件（通常在 {{ hostsPath }}），右键查看属性，取消「只读」。
            </p>
          </section>

          <section class="help__item" :class="{ 'is-focus': focusIndex === 1 }">
            <h3 class="help__q">每次都弹出授权窗口，或被安全软件拦截？</h3>
            <p class="help__a">
              在文件属性的「安全」标签中点击「编辑」，选中当前登录用户，勾选「写入」后保存。
            </p>
            <button type="button" class="help__link" :disabled="!canOpenDirectory" @click="emit('open-directory')">
              打开 hosts 所在目录
            </button>
          </section>
        </template>

        <template v-else>
          <section class="help__item" :class="{ 'is-focus': focusIndex === 0 }">
            <h3 class="help__q">提示 hosts 文件不可写？</h3>
            <p class="help__a">
              {{ hostsPath }} 默认归 root 所有，普通用户没有写权限。在终端执行一次下面的命令，把所有者改成当前用户，之后插件就能直接写入：
            </p>
            <code class="help__code">sudo chown $USER {{ hostsPath }}</code>
          </section>

          <section class="help__item" :class="{ 'is-focus': focusIndex === 1 }">
            <h3 class="help__q">想改回系统管理？</h3>
            <p class="help__a">
              在终端执行下面的命令，把所有者恢复为 root。之后每次写入仍需要在终端手动完成。
            </p>
            <code class="help__code">sudo chown root {{ hostsPath }}</code>
            <button type="button" class="help__link" :disabled="!canOpenDirectory" @click="emit('open-directory')">
              打开 hosts 所在目录
            </button>
          </section>
        </template>

        <section class="help__item">
          <h3 class="help__q">怎么把配置分享给团队？</h3>
          <p class="help__a">
            分组内容保存在本机。把分组里的内容复制给同事，对方粘贴进同名分组后点「写入系统 hosts」即可。
          </p>
        </section>
      </div>

      <footer class="help__foot">
        <button type="button" class="help__ok" @click="emit('close')">知道了</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.help {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  padding: 28px;
}

.help__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
}

.help__panel {
  position: relative;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(520px, 100%);
  max-height: 100%;
  overflow: hidden;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
  outline: none;
}

.help__head {
  display: flex;
  align-items: center;
  padding: 16px 18px 10px;
}

.help__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.help__icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin-left: auto;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--pressed);
  color: var(--text-2);
  cursor: pointer;
}

.help__icon:hover {
  color: var(--text);
}

.help__body {
  min-height: 0;
  padding: 0 18px 4px;
  overflow-y: auto;
}

.help__item {
  padding: 12px;
  margin: 0 -12px;
  border-radius: var(--radius);
}

.help__item + .help__item {
  margin-top: 4px;
}

.help__item.is-focus {
  background: var(--accent-soft);
}

.help__q {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}

.help__a {
  margin: 0;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.7;
}

.help__link {
  margin-top: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 12.5px;
  cursor: pointer;
}

.help__link:hover:not(:disabled) {
  text-decoration: underline;
}

.help__link:disabled {
  color: var(--text-3);
  cursor: default;
}

/* 终端命令：等宽、可整段选中复制。 */
.help__code {
  display: block;
  margin: 4px 0 0;
  padding: 7px 9px;
  border-radius: var(--radius-sm);
  background: var(--surface-sunken);
  color: var(--text);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.6;
  user-select: all;
  word-break: break-all;
}

.help__foot {
  display: flex;
  justify-content: flex-end;
  padding: 10px 18px 14px;
}

.help__ok {
  min-height: 28px;
  padding: 4px 16px;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--accent);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.help__ok:hover {
  filter: brightness(1.08);
}

@media (max-width: 720px) {
  .help {
    padding: 12px;
  }

  .help__panel {
    max-height: 100%;
  }
}
</style>
