<script setup>
/* 欢迎页：空文档时的入口，避免一上来就是空白编辑区。 */
import Icon from './Icon.vue'

defineOptions({ name: 'TzmdWelcomePane' })

const props = defineProps({
  /** 最近草稿摘要。 */
  recent: { type: Object, default: null }
})

const emit = defineEmits(['new', 'open', 'restore', 'sample'])

/** 快捷键提示。 */
const SHORTCUTS = [
  ['加粗 / 斜体', 'Ctrl+B / Ctrl+I'],
  ['标题', 'Ctrl+Alt+1–6'],
  ['行内代码', 'Ctrl+E'],
  ['链接', 'Ctrl+K'],
  ['代码块', 'Ctrl+Shift+K'],
  ['查找', 'Ctrl+F']
]

/** 恢复草稿。 */
function restore() {
  if (props.recent) emit('restore', props.recent)
}
</script>

<template>
  <div class="wp">
    <div class="wp__inner">
      <div class="wp__mark">M</div>
      <h1 class="wp__title">Markdown</h1>
      <p class="wp__lead">
        像 Typora 一样书写：输入 Markdown 语法，排版即时呈现。
        语法标记只在光标所在行显示，其余位置保持阅读状态。
      </p>

      <div class="wp__actions">
        <button class="wp__action wp__action--primary" type="button" @click="emit('new')">
          <Icon name="filePlus" :size="17" />
          <span>
            <strong>新建文档</strong>
            <small>Ctrl+N</small>
          </span>
        </button>
        <button class="wp__action" type="button" @click="emit('open')">
          <Icon name="folder" :size="17" />
          <span>
            <strong>打开文件</strong>
            <small>Ctrl+O · 支持拖入</small>
          </span>
        </button>
        <button v-if="recent" class="wp__action" type="button" @click="restore">
          <Icon name="undo" :size="17" />
          <span>
            <strong>继续上次草稿</strong>
            <small>{{ recent.title || '未命名' }} · {{ recent.text.length }} 字符</small>
          </span>
        </button>
        <button class="wp__action" type="button" @click="emit('sample')">
          <Icon name="eye" :size="17" />
          <span>
            <strong>打开示例</strong>
            <small>查看全部排版效果</small>
          </span>
        </button>
      </div>

      <dl class="wp__keys">
        <div v-for="[label, keys] in SHORTCUTS" :key="label" class="wp__key">
          <dt>{{ label }}</dt>
          <dd><kbd>{{ keys }}</kbd></dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
/* 覆盖在空编辑器上方；只在文档为空时挂载，不遮挡工具栏。 */
.wp {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  padding: 7vh 28px 60px;
  background: var(--surface);
}

.wp__inner {
  width: min(640px, 100%);
}

.wp__mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--text);
  color: var(--surface);
  font-family: var(--serif);
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.wp__title {
  margin: 18px 0 6px;
  font-family: var(--serif);
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.wp__lead {
  max-width: 520px;
  margin: 0 0 28px;
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.8;
}

.wp__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.wp__action {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 14px;
  border: 1px solid var(--sep);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  text-align: left;
  cursor: pointer;
  transition: border-color 130ms ease, background-color 130ms ease, transform 130ms ease;
}

.wp__action:hover {
  border-color: var(--accent-line);
  background: var(--surface-2);
}

.wp__action:active {
  transform: translateY(1px);
}

.wp__action--primary {
  border-color: var(--accent-line);
  background: var(--accent-soft);
  color: var(--accent);
}

.wp__action span {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wp__action strong {
  font-size: 13px;
  font-weight: 600;
}

.wp__action small {
  color: var(--text-3);
  font-size: 11px;
}

.wp__keys {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px 18px;
  margin: 30px 0 0;
  padding-top: 20px;
  border-top: 1px solid var(--sep-soft);
}

.wp__key {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 0;
}

.wp__key dt {
  color: var(--text-2);
  font-size: 11.5px;
}

.wp__key dd {
  margin: 0;
  color: var(--text-3);
  font-size: 10.5px;
}

.wp__key kbd {
  font-family: var(--mono);
  font-size: 10.5px;
}

@media (max-width: 720px) {
  .wp__actions,
  .wp__keys {
    grid-template-columns: 1fr;
  }
}
</style>
