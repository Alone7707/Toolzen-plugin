<script setup>
import { computed, onMounted, ref } from 'vue'

const props = defineProps({ findings: { type: Array, default: () => [] } })
// 当前端口筛选结果命中的本地规则。
const emit = defineEmits(['close'])
// 通知主界面关闭风险弹窗。
const closeButton = ref(null)
// 弹窗打开时聚焦的关闭按钮。
const riskRows = computed(() => props.findings.map((finding) => ({
  ...finding,
  portText: [...new Set(finding.ports)].sort((a, b) => a - b).join('、')
})))
// 合并重复端口并生成可读的端口列表。

/** 打开弹窗后将焦点移入弹窗。 */
function focusCloseButton() {
  closeButton.value?.focus()
}

onMounted(focusCloseButton)
</script>

<template>
  <div class="risk-mask" role="presentation" @mousedown.self="emit('close')" @keydown.esc.stop="emit('close')">
    <section class="risk-panel" role="dialog" aria-modal="true" aria-labelledby="risk-title">
      <header class="risk-head">
        <div>
          <h2 id="risk-title">端口风险详情</h2>
          <p>根据当前筛选结果给出的本地规则提示</p>
        </div>
        <button ref="closeButton" class="risk-close" type="button" aria-label="关闭" @click="emit('close')">×</button>
      </header>

      <ul v-if="riskRows.length" class="risk-list">
        <li v-for="row in riskRows" :key="row.id" :class="`level-${row.level}`">
          <span class="risk-dot" aria-hidden="true" />
          <div>
            <strong>{{ row.title }}</strong>
            <span class="risk-ports">端口 {{ row.portText }}</span>
            <p>{{ row.detail }}</p>
          </div>
        </li>
      </ul>
      <p v-else class="risk-empty">当前筛选结果未命中风险规则。</p>
    </section>
  </div>
</template>

<style scoped>
.risk-mask {
  position: fixed;
  inset: 0;
  z-index: 55;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgb(12 14 17 / 50%);
  backdrop-filter: blur(3px);
}

.risk-panel {
  display: flex;
  flex-direction: column;
  width: min(620px, 100%);
  max-height: min(640px, calc(100vh - 48px));
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 16px;
  color: var(--text);
  background: var(--bg);
  box-shadow: 0 24px 64px rgb(16 24 40 / 24%);
}

.risk-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border);
}

.risk-head h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
}

.risk-head p,
.risk-list p {
  margin: 3px 0 0;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.risk-close {
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  color: var(--text-secondary);
  background: transparent;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.risk-close:hover {
  background: var(--bg-hover);
}

.risk-list {
  display: grid;
  gap: 7px;
  margin: 0;
  padding: 16px 20px;
  overflow: auto;
  list-style: none;
}

.risk-list li {
  display: flex;
  gap: 9px;
  padding: 9px 11px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--bg-subtle);
}

.risk-dot {
  flex: none;
  width: 7px;
  height: 7px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--text-muted);
}

.level-high .risk-dot {
  background: var(--danger);
}

.level-medium .risk-dot {
  background: var(--warning);
}

.risk-list strong {
  font-size: 12.5px;
  font-weight: 600;
}

.risk-ports {
  margin-inline-start: 7px;
  color: var(--text-secondary);
  font-size: 11px;
}

.risk-empty {
  margin: 0;
  padding: 16px 20px;
  color: var(--text-secondary);
  font-size: 12px;
}
</style>
