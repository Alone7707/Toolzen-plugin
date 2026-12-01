<script setup>
import { computed } from 'vue'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'HostsSidebar' })

const props = defineProps({
  /** 配置分组列表。 */
  groups: { type: Array, default: () => [] },
  /** 当前选中的分组 ID，系统视图为空串。 */
  activeId: { type: String, default: '' },
  /** 与系统 hosts 内容一致的分组 ID。 */
  matchedId: { type: String, default: '' },
  /** 系统视图是否打开。 */
  systemActive: { type: Boolean, default: false }
})

const emit = defineEmits(['select', 'system', 'add'])

/** 公共与自定义两栏，层次不超过两级。 */
const publicGroups = computed(() => props.groups.filter((group) => group.source !== 'custom'))
const customGroups = computed(() => props.groups.filter((group) => group.source === 'custom'))

/** 有效映射条数（忽略注释与空行）。 */
function ruleCount(group) {
  return (group.entries || []).filter((line) => {
    const value = line.trim()
    return value && !value.startsWith('#')
  }).length
}
</script>

<template>
  <aside class="side">
    <div class="side__scroll">
      <button
        type="button"
        class="side__system"
        :class="{ 'is-active': systemActive }"
        :aria-current="systemActive ? 'page' : undefined"
        @click="emit('system')"
      >
        <span class="side__system-icon"><UiIcon name="shield" :size="17" /></span>
        <span class="side__system-text">
          <span class="side__system-title">系统 hosts</span>
          <span class="side__system-path">C:\Windows\...\etc\hosts</span>
        </span>
        <span v-if="systemActive" class="side__system-dot" aria-label="正在查看" />
      </button>

      <section v-if="publicGroups.length" class="side__section">
        <h2 class="side__label">共用</h2>
        <ul class="side__list">
          <li v-for="group in publicGroups" :key="group.id">
            <button
              type="button"
              class="side__item"
              :class="{ 'is-active': group.id === activeId }"
              :aria-current="group.id === activeId ? 'page' : undefined"
              @click="emit('select', group.id)"
            >
              <span class="side__name">{{ group.name }}</span>
              <span v-if="group.id === matchedId" class="side__badge side__badge--live">已生效</span>
              <span v-else-if="ruleCount(group)" class="side__count">{{ ruleCount(group) }}</span>
            </button>
          </li>
        </ul>
      </section>

      <section class="side__section">
        <h2 class="side__label">自定义</h2>
        <ul class="side__list">
          <li v-for="group in customGroups" :key="group.id">
            <button
              type="button"
              class="side__item"
              :class="{ 'is-active': group.id === activeId }"
              :aria-current="group.id === activeId ? 'page' : undefined"
              @click="emit('select', group.id)"
            >
              <span class="side__name">{{ group.name }}</span>
              <span v-if="group.id === matchedId" class="side__badge side__badge--live">已生效</span>
              <span v-else-if="ruleCount(group)" class="side__count">{{ ruleCount(group) }}</span>
            </button>
          </li>
        </ul>
        <p v-if="!customGroups.length" class="side__empty">还没有自定义分组</p>
      </section>
    </div>

    <div class="side__foot">
      <button type="button" class="side__add" @click="emit('add')">
        <UiIcon name="plus" :size="15" />
        <span>新建分组</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.side {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-height: 0;
  border-right: 1px solid var(--sep);
  background: var(--surface-sunken);
}

.side__scroll {
  min-height: 0;
  padding: 12px 10px 16px;
  overflow-y: auto;
}

/* 系统 hosts 是最高频入口，用卡片形式与分组区分开。 */
.side__system {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 9px 10px;
  margin-bottom: 16px;
  border: 1px solid var(--sep-soft);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.side__system:hover {
  background: var(--surface-2);
}

.side__system.is-active {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.side__system-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: var(--surface-sunken);
  color: var(--text-2);
}

.side__system.is-active .side__system-icon {
  background: var(--surface);
  color: var(--accent);
}

.side__system-text {
  display: grid;
  gap: 1px;
  min-width: 0;
}

.side__system-title {
  font-size: 13px;
  font-weight: 600;
}

.side__system-path {
  overflow: hidden;
  color: var(--text-3);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.side__system-dot {
  width: 7px;
  height: 7px;
  margin-left: auto;
  border-radius: 50%;
  background: var(--accent);
}

.side__section + .side__section {
  margin-top: 18px;
}

.side__label {
  margin: 0 0 5px;
  padding: 0 10px;
  color: var(--text-2);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.side__list {
  display: grid;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.side__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 30px;
  padding: 5px 10px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.side__item:hover {
  background: var(--hover);
}

.side__item.is-active {
  background: var(--pressed);
  font-weight: 600;
}

.side__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.side__count {
  margin-left: auto;
  color: var(--text-2);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.side__badge--live {
  margin-left: auto;
  padding: 1px 6px;
  border-radius: 20px;
  background: var(--green-soft);
  color: var(--green);
  font-size: 10px;
  font-weight: 600;
}

.side__empty {
  margin: 2px 0 0;
  padding: 4px 10px;
  color: var(--text-3);
  font-size: 12px;
}

.side__foot {
  padding: 8px 10px 12px;
  border-top: 1px solid var(--sep-soft);
}

.side__add {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  min-height: 30px;
  padding: 5px 10px;
  border: 1px solid var(--sep);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text-2);
  font-size: 12px;
  cursor: pointer;
}

.side__add:hover {
  background: var(--surface-2);
  color: var(--text);
}

@media (max-width: 760px) {
  .side__system-path {
    display: none;
  }

  .side__system {
    padding: 7px 8px;
  }

  .side__item {
    padding: 5px 8px;
  }
}
</style>
