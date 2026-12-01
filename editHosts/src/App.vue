<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import EnvRail from './components/EnvRail.vue'
import GroupDialog from './components/GroupDialog.vue'
import HelpDialog from './components/HelpDialog.vue'
import HostsEditor from './components/HostsEditor.vue'
import MappingDialog from './components/MappingDialog.vue'
import MappingTable from './components/MappingTable.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import UiIcon from './components/UiIcon.vue'
import { createGroup, createId, loadState, nextGroupName, saveState } from './lib/config.js'
import {
  defaultHostsPath,
  describeReadError,
  describeWriteError,
  detectNewline,
  hostsDirectory,
  readHosts,
  writeHostsBytes
} from './lib/hosts.js'
import { findMatchingGroup, normalizeText, parseHosts } from './lib/parse.js'
import { useHostTheme } from './lib/theme.js'

defineOptions({ name: 'ToolZenEditHosts' })

const props = defineProps({
  /** Manifest 配置副本。 */
  config: { type: Object, default: () => ({}) },
  /** 打开插件时由宿主传入的文本。 */
  initialText: { type: String, default: '' },
  /** 当前进入动作。 */
  enterAction: { type: Object, default: null },
  /** 宿主公开插件 API。 */
  api: { type: Object, default: null }
})

/** 跟随宿主明暗主题，不提供应用内独立开关。 */
const { dark } = useHostTheme(props.api)

/** 从宿主存储读取的配置；读取失败时用默认配置。 */
const state = reactive(loadState(props.api, props.config))
/** 系统 hosts 文件的原始文本。 */
const systemText = ref('')
/** 系统文件的原始字节，用于写回时保留 BOM 与换行符。 */
const systemBytes = ref(null)
/** 读取状态：loading / ready / hsx-error。 */
const loadStatus = ref('idle')
/** 读取失败的描述。 */
const loadError = ref(null)
/** 当前视图：system 或分组 ID。 */
const view = ref('system')
/** 内容视图：mapping（映射表）或 source（源文件）。 */
const mode = ref('mapping')
/** 是否处于编辑模式。 */
const editing = ref(false)
/** 编辑中的草稿文本。 */
const draft = ref('')
/** 写盘操作进行中。 */
const saving = ref(false)
/** 保存后的行内提示。 */
const savedTip = ref('')
/** 弹层状态。 */
const dialog = ref(null)
/** 帮助弹层要强调的条目。 */
const helpFocus = ref(-1)
/** 轻提示文案。 */
const toast = ref('')
/** 最近一次读取时间。 */
const loadedAt = ref('')

let toastTimer = null
let savedTimer = null
let removeEnterListener = null

/** 当前分组；系统视图为 null。 */
const activeGroup = computed(() => state.groups.find((group) => group.id === view.value) || null)
/** 是否在系统视图。 */
const isSystemView = computed(() => !activeGroup.value)
/** 当前视图的原文。 */
const currentText = computed(() => {
  if (isSystemView.value) return systemText.value
  return editing.value ? draft.value : groupText(activeGroup.value)
})
/** 当前视图解析结果。 */
const parsed = computed(() => parseHosts(currentText.value))
/** 系统文件的解析结果。 */
const systemParsed = computed(() => parseHosts(systemText.value))
/** 与系统内容一致的分组。 */
const matchedGroupId = computed(() => findMatchingGroup(systemText.value, state.groups))
/** 是否有未保存的修改。 */
const dirty = computed(() => {
  if (!activeGroup.value || !editing.value) return false
  return normalizeText(draft.value) !== normalizeText(groupText(activeGroup.value))
})
/** 当前分组是否已与系统内容一致。 */
const alreadyApplied = computed(() => {
  if (!activeGroup.value) return false
  return normalizeText(currentText.value) === normalizeText(systemText.value)
})
/** 顶栏标题。 */
const title = computed(() => (isSystemView.value ? '系统 hosts' : activeGroup.value.name))
/** 状态条语气。 */
const statusTone = computed(() => {
  if (loadStatus.value === 'error') return 'is-error'
  if (isSystemView.value) return 'is-live'
  if (editing.value && dirty.value) return 'is-pending'
  return alreadyApplied.value ? 'is-live' : 'is-pending'
})
/** 状态条主文案。 */
const statusTitle = computed(() => {
  if (loadStatus.value === 'error') return '无法读取系统 hosts'
  if (isSystemView.value) return '正在查看系统 hosts'
  if (editing.value && dirty.value) return '有未保存的修改'
  return alreadyApplied.value ? '当前配置已生效' : '当前配置未生效'
})
/** 状态条补充说明。 */
const statusDetail = computed(() => {
  if (loadStatus.value === 'error') return loadError.value?.title || '请检查文件路径与权限'
  if (isSystemView.value) {
    const stats = systemParsed.value.stats
    return loadStatus.value === 'loading'
      ? '正在读取…'
      : `${stats.mappings} 条映射 · ${stats.hosts} 个主机名${loadedAt.value ? ` · 读取于 ${loadedAt.value}` : ''}`
  }
  if (editing.value && dirty.value) return '保存后即可写入系统'
  if (alreadyApplied.value) return '与系统 hosts 内容一致'
  return `系统当前不是「${activeGroup.value?.name || ''}」`
})
/** 当前视图的条目统计。 */
const stats = computed(() => (isSystemView.value ? systemParsed.value.stats : parsed.value.stats))

/** 把分组条目转成文本。 */
function groupText(group) {
  return group ? (group.entries || []).join('\n') : ''
}

/** 轻提示。 */
function showToast(message, duration = 2400) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
    toastTimer = null
  }, duration)
}

/** 行内保存提示。 */
function showSaved(message = '已保存') {
  savedTip.value = message
  if (savedTimer) clearTimeout(savedTimer)
  savedTimer = setTimeout(() => {
    savedTip.value = ''
    savedTimer = null
  }, 2400)
}

/** 持久化配置。 */
function persist() {
  if (!saveState(props.api, state)) showToast('配置未能保存，本次改动只在当前窗口有效')
}

/** 读取系统 hosts。 */
async function loadSystemHosts({ silent = false } = {}) {
  if (!silent) loadStatus.value = 'loading'
  loadError.value = null
  const result = await readHosts(props.api, state.hostsPath)
  if (!result.ok) {
    loadStatus.value = 'error'
    systemText.value = ''
    systemBytes.value = null
    loadError.value = describeReadError(result, state.hostsPath)
    return
  }
  systemText.value = result.text
  systemBytes.value = result.bytes
  loadStatus.value = 'ready'
  loadedAt.value = nowLabel()
}

/** 当前时间 HH:MM。 */
function nowLabel() {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`
}

/** 切换分组。有未保存草稿时先确认。 */
function selectGroup(id) {
  if (editing.value && dirty.value && !window.confirm('当前分组有未保存的修改，确定要离开吗？')) return
  editing.value = false
  draft.value = ''
  view.value = id
}

/** 切到系统视图。 */
function selectSystem() {
  selectGroup('system')
  if (loadStatus.value !== 'loading') loadSystemHosts({ silent: true })
}

/** 进入编辑。 */
function startEdit() {
  if (!activeGroup.value) return
  draft.value = groupText(activeGroup.value)
  editing.value = true
  mode.value = 'source'
}

/** 取消编辑。 */
function cancelEdit() {
  if (dirty.value && !window.confirm('放弃当前未保存的修改？')) return
  editing.value = false
  draft.value = ''
}

/** 打开映射编辑弹层；row 为 null 时是新增。 */
function openMapping(row) {
  if (!activeGroup.value) return
  dialog.value = { type: 'mapping', row }
}

/** 把一条映射拼成 hosts 行。 */
function mappingLine({ address, hosts, comment }) {
  const base = `${address}  ${hosts.join(' ')}`
  return comment ? `${base}  # ${comment}` : base
}

/** 新增或替换一条映射，直接落到分组内容里。 */
function saveMapping(values) {
  const group = activeGroup.value
  const row = dialog.value?.row
  if (!group) return
  const lines = groupText(group).split('\n')
  const line = mappingLine(values)

  if (row) {
    // 聚合行可能覆盖多行，替换第一行、删掉其余行。
    const targets = row.lines || []
    if (targets.length) {
      lines[targets[0] - 1] = line
      for (const index of targets.slice(1).sort((a, b) => b - a)) lines.splice(index - 1, 1)
    } else {
      lines.push(line)
    }
  } else {
    // 新增：追加到末尾；文件为空时不留下多余空行。
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
    lines.push(line)
  }

  group.entries = lines
  dialog.value = null
  persist()
  showSaved(row ? '映射已更新' : '映射已添加')
  showToast(row ? '映射已更新' : '映射已添加')
}

/** 删除一条映射；聚合行会删掉它覆盖的所有原始行。 */
function removeMapping(row) {
  const group = activeGroup.value
  if (!group) return
  const targets = row.lines || []
  if (!targets.length) return
  const lines = groupText(group).split('\n')
  for (const index of [...targets].sort((a, b) => b - a)) lines.splice(index - 1, 1)
  group.entries = lines
  persist()
  showSaved('映射已删除')
  showToast('映射已删除')
}

/** 保存草稿到分组（不写入系统）。 */
function saveDraft() {
  const group = activeGroup.value
  if (!group) return
  group.entries = draft.value.split('\n')
  editing.value = false
  draft.value = ''
  persist()
  showSaved('分组已保存')
}

/** 添加 UTF-8 BOM。 */
function prependBom(bytes) {
  const output = new Uint8Array(bytes.length + 3)
  output.set([0xef, 0xbb, 0xbf], 0)
  output.set(bytes, 3)
  return output
}

/** 把当前分组写入系统 hosts；编辑中的内容一并写入。 */
async function applyToSystem() {
  const target = activeGroup.value
  if (!target || saving.value) return
  const text = editing.value ? draft.value : groupText(target)

  saving.value = true
  // 沿用系统文件原有的换行符与 BOM，避免悄悄改变文件格式。
  const newline = detectNewline(systemText.value)
  const body = state.settings.appendBlankLine && text && !text.endsWith('\n') ? `${text}\n` : text
  const normalized = String(body).replace(/\r\n/g, '\n').replace(/\n/g, newline)
  const encoded = new TextEncoder().encode(normalized)
  const hadBom = Boolean(
    systemBytes.value && systemBytes.value[0] === 0xef && systemBytes.value[1] === 0xbb && systemBytes.value[2] === 0xbf
  )

  const result = await writeHostsBytes(props.api, state.hostsPath, hadBom ? prependBom(encoded) : encoded)
  saving.value = false
  if (!result.ok) {
    dialog.value = { type: 'write-error', payload: describeWriteError(result, state.hostsPath, props.api) }
    return
  }
  target.entries = body.split('\n')
  editing.value = false
  draft.value = ''
  persist()
  await loadSystemHosts({ silent: true })
  showSaved('已写入系统 hosts')
  showToast(`「${target.name}」已生效`)
}

/** 把系统 hosts 当前内容载入当前分组。 */
async function loadSystemIntoGroup() {
  const group = activeGroup.value
  if (!group) return
  if (editing.value && dirty.value && !window.confirm('当前有未保存的修改，载入系统内容会替换草稿，继续？')) return
  if (loadStatus.value !== 'ready') await loadSystemHosts({ silent: true })
  if (loadStatus.value !== 'ready') {
    showToast('读取系统 hosts 失败，请先到系统 hosts 视图排查')
    return
  }
  if (!window.confirm(`用系统 hosts 的当前内容替换「${group.name}」？`)) return
  if (editing.value) {
    draft.value = systemText.value
    return
  }
  group.entries = systemText.value.split('\n')
  persist()
  showSaved('已载入系统内容')
}

/** 打开 hosts 所在目录。 */
async function openDirectory() {
  const directory = hostsDirectory(state.hostsPath)
  if (typeof props.api?.file?.reveal === 'function') {
    const ok = await props.api.file.reveal(state.hostsPath)
    if (ok) return
  }
  const opened = await props.api?.shellOpenPath?.(directory)
  if (!opened) showToast(`无法打开目录，请手动前往：${directory}`)
}

/** 拷贝当前内容到剪贴板，方便团队共享。 */
async function copyContent() {
  const text = currentText.value
  try {
    if (typeof props.api?.copyText === 'function') {
      const ok = await props.api.copyText(text)
      if (ok) {
        showToast('已复制 hosts 内容')
        return
      }
    }
    await navigator.clipboard.writeText(text)
    showToast('已复制 hosts 内容')
  } catch {
    showToast('复制失败，请手动选择文本')
  }
}

/** 新建分组。 */
function createNewGroup(name) {
  const group = createGroup({ id: createId('group'), name })
  state.groups.push(group)
  persist()
  dialog.value = null
  view.value = group.id
  editing.value = true
  mode.value = 'source'
  draft.value = ''
  showToast(`已创建「${name}」`)
}

/** 删除分组。 */
function removeGroup() {
  const group = activeGroup.value
  if (!group) return
  if (!window.confirm(`删除分组「${group.name}」？该操作不可撤销。`)) return
  const index = state.groups.indexOf(group)
  if (index >= 0) state.groups.splice(index, 1)
  if (view.value === group.id) view.value = state.groups[0]?.id || 'system'
  editing.value = false
  draft.value = ''
  persist()
  showToast('分组已删除')
}

function openSettings() {
  dialog.value = { type: 'settings' }
}

async function saveSettings(values) {
  state.hostsPath = values.hostsPath
  state.settings.appendBlankLine = values.appendBlankLine
  dialog.value = null
  persist()
  await loadSystemHosts()
  showToast('设置已保存')
}

function openHelp(index = -1) {
  helpFocus.value = index
  dialog.value = { type: 'help' }
}

function openAddGroup() {
  dialog.value = { type: 'group' }
}

/** 处理宿主再次进入：把 hosts 片段载入当前分组。 */
function handleEnter(action) {
  const payload = String(action?.payload || props.initialText || '').trim()
  if (!payload || !payload.includes('\n')) return
  if (!/^\s*(#|[0-9a-fA-F:.]+)\s/m.test(payload)) return
  const target = activeGroup.value || state.groups[0]
  if (!target) return
  target.entries = payload.split('\n')
  view.value = target.id
  persist()
  showToast(`已载入进入内容到「${target.name}」`)
}

/** 全局快捷键。编辑区已经处理过的按键不再重复响应。 */
function handleKeydown(event) {
  if (event.defaultPrevented) return
  if (event.key === 'Escape' && !dialog.value && editing.value) cancelEdit()
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && !editing.value && activeGroup.value) {
    event.preventDefault()
    startEdit()
  }
}

onMounted(() => {
  state.hostsPath = state.hostsPath || defaultHostsPath(props.api)
  loadSystemHosts()

  const api = props.api
  if (api) {
    if (typeof api.onPluginEnter === 'function') {
      removeEnterListener = api.onPluginEnter((action) => handleEnter(action))
    }
    if (typeof api.setExpendHeight === 'function' && typeof api.getWindowType === 'function' && api.getWindowType() === 'main') {
      api.setExpendHeight(760, { minimumHeight: 520 })
    }
  }
})

onBeforeUnmount(() => {
  if (typeof removeEnterListener === 'function') removeEnterListener()
  if (toastTimer) clearTimeout(toastTimer)
  if (savedTimer) clearTimeout(savedTimer)
})

/** 切换视图时退出来编辑模式，避免把草稿带到别的分组。 */
watch(view, () => {
  if (!editing.value) draft.value = ''
})
</script>

<template>
  <div class="hsx-root" :class="{ 'is-dark': dark }" tabindex="-1" @keydown="handleKeydown">
    <header class="hsx-head">
      <div class="hsx-head__id">
        <h1 class="hsx-head__title">{{ title }}</h1>
        <span class="hsx-head__path" :title="state.hostsPath">{{ state.hostsPath }}</span>
      </div>

      <div class="hsx-head__actions">
        <span v-if="savedTip" class="hsx-head__saved" role="status">{{ savedTip }}</span>
        <template v-if="!isSystemView">
          <template v-if="editing">
            <button type="button" class="hsx-btn" @click="cancelEdit">取消</button>
            <button type="button" class="hsx-btn hsx-btn--solid" @click="saveDraft">保存分组</button>
          </template>
          <template v-else>
            <button type="button" class="hsx-btn" @click="startEdit">
              <UiIcon name="edit" :size="14" />
              编辑
            </button>
            <button
              type="button"
              class="hsx-btn hsx-btn--solid"
              :disabled="saving || alreadyApplied"
              :title="alreadyApplied ? '当前内容与系统 hosts 一致' : '写入系统 hosts'"
              @click="applyToSystem"
            >
              {{ saving ? '写入中…' : alreadyApplied ? '已生效' : '写入系统 hosts' }}
            </button>
          </template>
        </template>
        <button type="button" class="hsx-iconbtn" title="设置" aria-label="设置" @click="openSettings">
          <UiIcon name="gear" :size="16" />
        </button>
        <button type="button" class="hsx-iconbtn" title="帮助" aria-label="帮助" @click="openHelp()">
          <UiIcon name="help" :size="16" />
        </button>
      </div>
    </header>

    <EnvRail
      :groups="state.groups"
      :active-id="view"
      :matched-id="matchedGroupId"
      :system-active="isSystemView"
      @select="selectGroup"
      @system="selectSystem"
      @add="openAddGroup"
    />

    <div class="hsx-status" :class="statusTone" aria-live="polite">
      <span class="hsx-status__dot" aria-hidden="true" />
      <strong class="hsx-status__title">{{ statusTitle }}</strong>
      <span class="hsx-status__detail">{{ statusDetail }}</span>
      <span class="hsx-status__spacer" />

      <div class="hsx-seg" role="tablist" aria-label="内容视图">
        <button
          type="button"
          role="tab"
          class="hsx-seg__item"
          :class="{ 'is-on': mode === 'mapping' }"
          :aria-selected="mode === 'mapping'"
          @click="mode = 'mapping'"
        >
          映射
          <span class="hsx-seg__count">{{ stats.mappings }}</span>
        </button>
        <button
          type="button"
          role="tab"
          class="hsx-seg__item"
          :class="{ 'is-on': mode === 'source' }"
          :aria-selected="mode === 'source'"
          @click="mode = 'source'"
        >
          源文件
        </button>
      </div>

      <button type="button" class="hsx-status__copy" title="复制内容" @click="copyContent">
        <UiIcon name="copy" :size="14" />
        复制
      </button>
    </div>

    <main class="hsx-body">
      <div v-if="loadStatus === 'error' && isSystemView" class="hsx-error">
        <span class="hsx-error__icon"><UiIcon name="warning" :size="20" /></span>
        <h2 class="hsx-error__title">{{ loadError.title }}</h2>
        <p class="hsx-error__body">{{ loadError.message }}</p>
        <code class="hsx-error__path">{{ loadError.detail }}</code>
        <div class="hsx-error__actions">
          <button type="button" class="hsx-btn hsx-btn--solid" @click="loadSystemHosts()">重试</button>
          <button type="button" class="hsx-btn" @click="openSettings">修改路径</button>
          <button type="button" class="hsx-btn" @click="openHelp(loadError.helpIndex)">查看帮助</button>
        </div>
      </div>

      <template v-else-if="editing">
        <HostsEditor
          :text="currentText"
          :model-value="draft"
          :editing="true"
          @update:model-value="draft = $event"
          @save="saveDraft"
          @cancel="cancelEdit"
        />
        <div class="hsx-editbar">
          <span class="hsx-editbar__hint">
            {{ draft.split('\n').length }} 行 · {{ parsed.stats.mappings }} 条映射
            <template v-if="dirty"> · 未保存</template>
            <template v-else> · 已保存</template>
          </span>
          <span class="hsx-editbar__spacer" />
          <span class="hsx-editbar__keys">Ctrl+S 保存 · Esc 取消</span>
        </div>
      </template>

      <MappingTable
        v-else-if="mode === 'mapping'"
        :text="currentText"
        :readonly="isSystemView"
        @edit="startEdit"
        @add="openMapping(null)"
        @update="openMapping"
        @remove="removeMapping"
      />

      <HostsEditor v-else :text="currentText" :loading="isSystemView && loadStatus === 'loading'" />
    </main>

    <footer class="hsx-foot">
      <button type="button" class="hsx-foot__link" @click="openDirectory">打开 hosts 文件</button>
      <template v-if="!isSystemView">
        <button type="button" class="hsx-foot__link hsx-foot__link--quiet" @click="loadSystemIntoGroup">载入系统内容</button>
        <button type="button" class="hsx-foot__link hsx-foot__link--danger" @click="removeGroup">删除分组</button>
      </template>
      <span class="hsx-foot__spacer" />
      <template v-if="isSystemView">
        <span class="hsx-foot__note">只读</span>
        <button type="button" class="hsx-btn btn--small" @click="loadSystemHosts()">
          <UiIcon name="refresh" :size="13" />
          重新读取
        </button>
      </template>
      <span v-else-if="alreadyApplied" class="hsx-foot__note hsx-foot__note--live">已与系统一致</span>
      <span v-else class="hsx-foot__note">分组配置保存在本机</span>
    </footer>

    <Transition name="toast">
      <div v-if="toast" class="hsx-toast" role="status">{{ toast }}</div>
    </Transition>

    <HelpDialog
      v-if="dialog?.type === 'help'"
      :focus-index="helpFocus"
      :can-open-directory="Boolean(state.hostsPath)"
      :api="props.api"
      @close="dialog = null"
      @open-directory="openDirectory"
    />
    <SettingsPanel
      v-else-if="dialog?.type === 'settings'"
      :hosts-path="state.hostsPath"
      :append-blank-line="state.settings.appendBlankLine"
      :is-default-path="state.hostsPath === defaultHostsPath(props.api)"
      :api="props.api"
      @save="saveSettings"
      @close="dialog = null"
    />
    <GroupDialog
      v-else-if="dialog?.type === 'group'"
      title="新建分组"
      :value="nextGroupName(state.groups)"
      confirm-text="创建"
      @confirm="createNewGroup"
      @close="dialog = null"
    />
    <MappingDialog
      v-else-if="dialog?.type === 'mapping'"
      :row="dialog.row"
      @save="saveMapping"
      @close="dialog = null"
    />
    <div v-else-if="dialog?.type === 'write-error'" class="hsx-modal" role="alertdialog" aria-modal="true">
      <div class="hsx-modal__mask" @click="dialog = null" />
      <div class="hsx-modal__panel">
        <h2 class="hsx-modal__title">{{ dialog.payload.title }}</h2>
        <p class="hsx-modal__body">{{ dialog.payload.message }}</p>
        <code v-if="dialog.payload.detail" class="hsx-modal__code">{{ dialog.payload.detail }}</code>
        <div class="hsx-modal__actions">
          <button type="button" class="hsx-btn" @click="dialog = null">关闭</button>
          <button type="button" class="hsx-btn hsx-btn--solid" @click="openHelp(dialog.payload.helpIndex)">查看帮助</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 单列布局：顶部是环境标签，内容区占满宽度，不再挤占编辑器。 */
.hsx-root {
  position: relative;
  display: grid;
  grid-template-rows: auto auto auto minmax(0, 1fr) auto;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--bg);
  color: var(--text);
  outline: none;
}

/* 顶栏：当前对象 + 路径 + 主操作。 */
.hsx-head {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 50px;
  padding: 9px 16px 8px;
  background: var(--bg);
}

.hsx-head__id {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.hsx-head__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.hsx-head__path {
  overflow: hidden;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--chip);
  color: var(--text-2);
  font-family: "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hsx-head__actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.hsx-head__saved {
  margin-right: 4px;
  color: var(--green);
  font-size: 12px;
}

.hsx-iconbtn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
}

.hsx-iconbtn:hover {
  background: var(--hover);
  color: var(--text);
}

/* 状态行：一句话回答「现在哪套配置生效」。 */
.hsx-status {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 0 16px;
  border-bottom: 1px solid var(--sep);
  background: var(--surface);
  font-size: 12px;
}

.hsx-status__dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--text-3);
}

.hsx-status.is-live .hsx-status__dot {
  background: var(--green);
  box-shadow: 0 0 0 3px var(--green-soft);
}

.hsx-status.is-pending .hsx-status__dot {
  background: var(--orange);
  box-shadow: 0 0 0 3px var(--orange-soft);
}

.hsx-status.is-error .hsx-status__dot {
  background: var(--danger);
  box-shadow: 0 0 0 3px var(--danger-soft);
}

.hsx-status__title {
  flex: none;
  font-weight: 600;
}

.hsx-status__detail {
  overflow: hidden;
  color: var(--text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hsx-status__spacer {
  flex: 1;
}

.hsx-status__copy {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  min-height: 24px;
  padding: 2px 8px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.hsx-status__copy:hover {
  background: var(--hover);
  color: var(--text);
}

/* 映射 / 源文件切换。 */
.hsx-seg {
  display: flex;
  flex: none;
  padding: 2px;
  border-radius: 6px;
  background: var(--pressed);
}

.hsx-seg__item {
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 22px;
  padding: 1px 9px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-2);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
}

.hsx-seg__item.is-on {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.09);
}

.hsx-seg__count {
  color: var(--text-3);
  font-family: "SF Mono", ui-monospace, Consolas, monospace;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}

/* 内容区：直接贴边，让编辑器拿到全部宽度。 */
.hsx-body {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-height: 0;
  overflow: hidden;
  background: var(--surface);
}

.hsx-editbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-top: 1px solid var(--sep-soft);
  background: var(--surface-2);
  color: var(--text-2);
  font-size: 11.5px;
}

.hsx-editbar__spacer {
  flex: 1;
}

.hsx-editbar__keys {
  color: var(--text-3);
  font-family: "SF Mono", ui-monospace, Consolas, monospace;
  font-size: 10.5px;
  white-space: nowrap;
}

/* 底栏：只放导航与状态，主操作留在顶栏。 */
.hsx-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 42px;
  padding: 0 16px;
  border-top: 1px solid var(--sep);
  background: var(--bg);
}

.hsx-foot__link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 12.5px;
  cursor: pointer;
}

.hsx-foot__link:hover {
  text-decoration: underline;
}

.hsx-foot__link--quiet {
  color: var(--text-2);
}

.hsx-foot__link--danger {
  color: var(--danger);
}

.hsx-foot__spacer {
  flex: 1;
}

.hsx-foot__note {
  color: var(--text-3);
  font-size: 11.5px;
}

.hsx-foot__note--live {
  color: var(--green);
}

/* 按钮：主操作实心，其余描边或纯文字。 */
.hsx-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid var(--sep);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
}

.hsx-btn:hover:not(:disabled) {
  background: var(--surface-2);
}

.hsx-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.btn--small {
  min-height: 24px;
  padding: 2px 9px;
  font-size: 11.5px;
}

.hsx-btn--solid {
  border-color: transparent;
  background: var(--ink);
  color: var(--ink-text);
  font-weight: 600;
}

.hsx-btn--solid:hover:not(:disabled) {
  filter: brightness(1.12);
}

/* 错误状态。 */
.hsx-error {
  display: grid;
  justify-items: start;
  gap: 6px;
  padding: 32px 24px;
  overflow-y: auto;
}

.hsx-error__icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  margin-bottom: 4px;
  border-radius: 50%;
  background: var(--danger-soft);
  color: var(--danger);
}

.hsx-error__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.hsx-error__body {
  max-width: 460px;
  margin: 0;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.6;
}

.hsx-error__path {
  padding: 5px 8px;
  border-radius: 5px;
  background: var(--surface-sunken);
  color: var(--text-2);
  font-family: "SF Mono", ui-monospace, Consolas, monospace;
  font-size: 11.5px;
  word-break: break-all;
}

.hsx-error__actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.hsx-toast {
  position: absolute;
  left: 50%;
  bottom: 56px;
  z-index: 40;
  max-width: 76%;
  padding: 8px 14px;
  border-radius: 8px;
  background: rgba(29, 29, 31, 0.92);
  color: #fff;
  font-size: 12.5px;
  transform: translateX(-50%);
  box-shadow: var(--shadow-pop);
}

.is-dark .hsx-toast {
  background: rgba(242, 242, 247, 0.94);
  color: #1d1d1f;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 4px);
}

.hsx-modal {
  position: absolute;
  inset: 0;
  z-index: 45;
  display: grid;
  place-items: center;
  padding: 24px;
}

.hsx-modal__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.32);
}

.hsx-modal__panel {
  position: relative;
  width: min(440px, 100%);
  padding: 22px 24px 18px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
}

.hsx-modal__title {
  margin: 0 0 7px;
  font-size: 15px;
  font-weight: 600;
}

.hsx-modal__body {
  margin: 0 0 10px;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.65;
}

.hsx-modal__code {
  display: block;
  padding: 6px 9px;
  border-radius: 5px;
  background: var(--surface-sunken);
  color: var(--text-2);
  font-family: "SF Mono", ui-monospace, Consolas, monospace;
  font-size: 11.5px;
  word-break: break-all;
}

.hsx-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
}

@media (max-width: 720px) {
  .hsx-head {
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 10px;
  }

  .hsx-head__path {
    display: none;
  }

  .hsx-status {
    gap: 6px;
    padding: 0 10px;
  }

  .hsx-status__detail {
    display: none;
  }

  .hsx-status__copy {
    display: none;
  }

  .hsx-foot {
    gap: 10px;
    padding: 0 10px;
  }

  .hsx-foot__link--quiet,
  .hsx-foot__link--danger {
    display: none;
  }
}
</style>
