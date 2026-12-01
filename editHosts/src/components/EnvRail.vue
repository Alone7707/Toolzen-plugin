<script setup>
import { computed } from 'vue'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'HostsEnvRail' })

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

/** 公共与自定义两组，用一条竖线分开。 */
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
  <div class="hsx-rail">
    <div class="hsx-rail__scroll" role="tablist" aria-label="hosts 配置">
      <button
        type="button"
        role="tab"
        class="hsx-tab hsx-tab--system"
        :class="{ 'is-active': systemActive }"
        :aria-selected="systemActive"
        @click="emit('system')"
      >
        <UiIcon name="shield" :size="14" />
        <span>系统 hosts</span>
      </button>

      <span class="hsx-rail__rule" aria-hidden="true" />

      <button
        v-for="group in publicGroups"
        :key="group.id"
        type="button"
        role="tab"
        class="hsx-tab"
        :class="{ 'is-active': group.id === activeId }"
        :aria-selected="group.id === activeId"
        @click="emit('select', group.id)"
      >
        <span class="hsx-tab__name">{{ group.name }}</span>
        <span v-if="group.id === matchedId" class="hsx-tab__live" title="与系统 hosts 内容一致" />
        <span v-else-if="ruleCount(group)" class="hsx-tab__count">{{ ruleCount(group) }}</span>
      </button>

      <span v-if="customGroups.length" class="hsx-rail__rule" aria-hidden="true" />

      <button
        v-for="group in customGroups"
        :key="group.id"
        type="button"
        role="tab"
        class="hsx-tab"
        :class="{ 'is-active': group.id === activeId }"
        :aria-selected="group.id === activeId"
        @click="emit('select', group.id)"
      >
        <span class="hsx-tab__name">{{ group.name }}</span>
        <span v-if="group.id === matchedId" class="hsx-tab__live" title="与系统 hosts 内容一致" />
        <span v-else-if="ruleCount(group)" class="hsx-tab__count">{{ ruleCount(group) }}</span>
      </button>

      <button type="button" class="hsx-rail__add" title="新建分组" aria-label="新建分组" @click="emit('add')">
        <UiIcon name="plus" :size="15" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.hsx-rail {
  display: flex;
  align-items: flex-end;
  min-width: 0;
  padding: 8px 14px 0;
  border-bottom: 1px solid var(--sep);
  background: var(--bg);
}

.hsx-rail__scroll {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.hsx-rail__scroll::-webkit-scrollbar {
  display: none;
}

.hsx-rail__rule {
  flex: none;
  width: 1px;
  height: 16px;
  margin: 0 8px 9px;
  background: var(--sep);
}

.hsx-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  flex: none;
  min-height: 32px;
  margin-bottom: -1px;
  padding: 0 13px;
  border: 1px solid transparent;
  border-radius: 7px 7px 0 0;
  background: transparent;
  color: var(--text-2);
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
}

.hsx-tab:hover {
  background: var(--hover);
  color: var(--text);
}

.hsx-tab.is-active {
  border-color: var(--sep);
  border-bottom-color: var(--surface);
  background: var(--surface);
  color: var(--text);
  font-weight: 600;
}

.hsx-tab--system {
  padding-left: 11px;
}

.hsx-tab__count {
  color: var(--text-3);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 11px;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}

.hsx-tab__live {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--green);
}

.hsx-rail__add {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  margin: 0 0 1px 4px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
}

.hsx-rail__add:hover {
  background: var(--hover);
  color: var(--text);
}

@media (max-width: 720px) {
  .hsx-rail {
    padding: 6px 8px 0;
  }

  .hsx-tab {
    padding: 0 10px;
    font-size: 12px;
  }
}
</style>
