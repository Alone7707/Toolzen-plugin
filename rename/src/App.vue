<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import BottomBar from './components/BottomBar.vue'
import FileList from './components/FileList.vue'
import ModeAutoNumber from './components/ModeAutoNumber.vue'
import ModeFindReplace from './components/ModeFindReplace.vue'
import ModeInsert from './components/ModeInsert.vue'
import ModeManual from './components/ModeManual.vue'
import UiIcon from './components/UiIcon.vue'
import { createBridge } from './lib/bridge.js'
import {
  DEMO_ENTRIES,
  basenameOf,
  buildPowerShellScript,
  dirnameOf,
  filterEntries,
  joinPath,
  normalizeEntry,
  parsePathList,
  pathKeyOf,
  sortEntries,
  splitName,
  validateName
} from './lib/files.js'
import { computeTargetName, createDefaultRules } from './lib/rules.js'
import { formatDate, formatNumber, toSequenceNumber } from './lib/format.js'

defineOptions({ name: 'ToolZenBulkRename' })

// 宿主注入的运行参数。
const props = defineProps({
  /** Manifest 配置副本。 */
  config: { type: Object, default: () => ({}) },
  /** 进入插件时携带的文本。 */
  initialText: { type: String, default: '' },
  /** 进入动作。 */
  enterAction: { type: Object, default: null },
  /** 宿主公开插件 API。 */
  api: { type: Object, default: null }
})

/** 顶部四个模式（智能重命名按需求移除）。*/
const MODES = [
  { value: 'find', label: '查找替换', icon: 'find' },
  { value: 'insert', label: '插入内容', icon: 'insert' },
  { value: 'number', label: '自动编号', icon: 'listNumber' },
  { value: 'manual', label: '手动编辑', icon: 'pencil' }
]

// 宿主文件能力封装。
const bridge = createBridge(props.api)

/** 全部界面状态。*/
const state = reactive({
  mode: 'find',
  entries: [],
  selectedKeys: [],
  rules: createDefaultRules(),
  sortKey: 'name',
  sortDir: 'asc',
  filter: { keyword: '', extension: '', onlySelected: false },
  filterOpen: false,
  dragging: false,
  loading: false,
  executing: false,
  history: [],
  diskConflicts: [],
  undo: null,
  toast: '',
  sheet: null,
  /** 文件从哪里来：剪贴板文件 / 剪贴板路径文本 / 拖放 / 选择 / 示例。*/
  source: null
})

// 深色模式与清理回调。
const dark = ref(false)
let toastTimer = null
let conflictTimer = null
let saveTimer = null
let removeThemeListener = null
let removeEnterListener = null
// 拖拽进入计数，避免子元素抖动。
let dragDepth = 0

/** 是否勾选。*/
function isSelected(entry) {
  return state.selectedKeys.includes(entry.key)
}

/** 是否浏览器预览（宿主完全没有文件能力时提供示例数据入口）。*/
const demoAvailable = computed(() => !bridge.hasFileApi)

/** 过滤 + 排序后的条目。*/
const visibleEntries = computed(() => {
  const filtered = filterEntries(state.entries, {
    ...state.filter,
    isSelected: (entry) => isSelected(entry)
  })
  return sortEntries(filtered, state.sortKey, state.sortDir)
})

/** 带目标名称与状态的列表行。 */
const rows = computed(() => {
  const list = visibleEntries.value
  const targets = list.map((entry, index) => computeTargetName(entry, index, state.mode, state.rules))
  const targetKeys = targets.map((name, index) => pathKeyOf(joinPath(list[index].directory, name)))
  const counts = new Map()
  for (const key of targetKeys) counts.set(key, (counts.get(key) || 0) + 1)
  // 批内源文件的位置会被腾空，不算冲突。
  const sourceKeys = new Set(list.map((entry) => pathKeyOf(entry.path)))
  const disk = new Set(state.diskConflicts)
  return list.map((entry, index) => {
    const target = targets[index]
    const targetKey = targetKeys[index]
    const issues = validateName(target)
    let status = 'ready'
    if (issues.length) status = 'invalid'
    else if (target === entry.name) status = 'same'
    else if (counts.get(targetKey) > 1) status = 'dup'
    else if (disk.has(targetKey) && !sourceKeys.has(targetKey)) status = 'exists'
    return { entry, index, target, issues, status }
  })
})

/** 会被改名的行（只统计勾选项；没有勾选时视为全部）。*/
const executableRows = computed(() => {
  const scoped = state.selectedKeys.length
    ? rows.value.filter((row) => isSelected(row.entry))
    : rows.value
  return scoped.filter((row) => row.status === 'ready')
})

/** 有问题的行。*/
const problemRows = computed(() => rows.value.filter((row) => row.status === 'invalid' || row.status === 'dup' || row.status === 'exists'))

/** 已选数量。 */
const selectedCount = computed(() => state.selectedKeys.length)

/** 是否全选（相对当前可见列表）。*/
const allSelected = computed(() => {
  const keys = rows.value.map((row) => row.entry.key)
  return keys.length > 0 && keys.every((key) => state.selectedKeys.includes(key))
})

/** 首个文件的预览结果。 */
const sample = computed(() => rows.value[0]?.target || '')

/** 顶部提示或过滤器变更后重新检测磁盘冲突。*/
watch(
  () => rows.value.map((row) => pathKeyOf(joinPath(row.entry.directory, row.target))).join('|'),
  () => {
    if (!bridge.hasExistsApi) return
    if (conflictTimer) clearTimeout(conflictTimer)
    conflictTimer = setTimeout(refreshDiskConflicts, 320)
  }
)

/** 规则变化后持久化。*/
watch(
  () => [state.mode, state.sortKey, state.sortDir, JSON.stringify(state.rules)],
  () => {
    if (props.config?.rememberRules === false) return
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(saveRules, 400)
  }
)

/** 检测磁盘上是否已有同名文件。*/
async function refreshDiskConflicts() {
  const paths = rows.value
    .filter((row) => row.status !== 'invalid' && row.target !== row.entry.name)
    .map((row) => joinPath(row.entry.directory, row.target))
  if (!paths.length) {
    state.diskConflicts = []
    return
  }
  const result = await bridge.existingPaths(paths)
  if (!result) return
  state.diskConflicts = paths.filter((path, index) => result[index] && !state.entries.some((entry) => pathKeyOf(entry.path) === pathKeyOf(path)))
}

/** 保存规则到插件存储。*/
function saveRules() {
  if (!props.api?.db?.put) return
  props.api.db.put('rules', {
    mode: state.mode,
    sortKey: state.sortKey,
    sortDir: state.sortDir,
    rules: state.rules,
    history: state.history.slice(0, 12)
  })
}

/** 读取上次的规则。*/
function loadRules() {
  if (props.config?.rememberRules === false) return
  if (!props.api?.db?.get) return
  const saved = props.api.db.get('rules')
  if (!saved || typeof saved !== 'object') return
  if (saved.rules) {
    const defaults = createDefaultRules()
    for (const key of Object.keys(defaults)) {
      if (saved.rules[key]) state.rules[key] = { ...defaults[key], ...saved.rules[key] }
    }
  }
  if (typeof saved.mode === 'string' && MODES.some((item) => item.value === saved.mode)) state.mode = saved.mode
  if (typeof saved.sortKey === 'string') state.sortKey = saved.sortKey
  if (typeof saved.sortDir === 'string') state.sortDir = saved.sortDir
  if (Array.isArray(saved.history)) state.history = saved.history.filter((item) => typeof item === 'string')
}

/** 清单里的 config.defaultSort（形。
"name-asc"）作为首次打开的默认排序。*/
const SORT_KEYS = ['name', 'path', 'modified', 'created', 'size', 'extension', 'manual']
function applyConfigDefaults() {
  if (props.api?.db?.get?.('rules')) return
  const [key, dir] = String(props.config?.defaultSort || '').split('-')
  if (!SORT_KEYS.includes(key) || !['asc', 'desc'].includes(dir)) return
  state.sortKey = key
  state.sortDir = dir
}

/** 显示一条瞬时提示。*/
function showToast(message) {
  state.toast = String(message)
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    state.toast = ''
  }, 2800)
}

/** 应用宿主主题。*/
function applyTheme() {
  if (props.api && typeof props.api.isDarkColors === 'function') {
    dark.value = Boolean(props.api.isDarkColors())
    return
  }
  const media = typeof window !== 'undefined' && window.matchMedia
  dark.value = media ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
}

/** 切换模式。*/
function setMode(mode) {
  state.mode = mode
}

/** 勾选/取消勾选。*/
function toggleEntry(entry) {
  const index = state.selectedKeys.indexOf(entry.key)
  if (index >= 0) state.selectedKeys.splice(index, 1)
  else state.selectedKeys.push(entry.key)
}

/** 全选/取消全选（只影响当前可见列表）。*/
function toggleAll(flag) {
  const next = typeof flag === 'boolean' ? flag : !allSelected.value
  const keys = rows.value.map((row) => row.entry.key)
  if (next) state.selectedKeys = [...new Set([...state.selectedKeys, ...keys])]
  else state.selectedKeys = state.selectedKeys.filter((key) => !keys.includes(key))
}

/** 把新条目并入列表。*/
function mergeEntries(list) {
  const known = new Set(state.entries.map((entry) => entry.key))
  const added = []
  for (const raw of list) {
    const entry = normalizeEntry(raw, state.entries.length + added.length)
    if (known.has(entry.key)) continue
    known.add(entry.key)
    added.push(entry)
  }
  if (!added.length) return 0
  state.entries = [...state.entries, ...added]
  state.selectedKeys = [...state.selectedKeys, ...added.map((entry) => entry.key)]
  return added.length
}

/** 读取一批路径并加入列表。*/
async function ingestPaths(paths, source = null) {
  const list = (paths || []).filter((item) => typeof item === 'string' && item.trim())
  if (!list.length) return
  if (source) state.source = source
  if (!bridge.hasScanApi) {
    showToast('当前宿主未提供文件读取能力，无法读取文件信息')
    return
  }
  state.loading = true
  try {
    // 授权集合由宿主维护：剪贴板与对话框路径自动登记，拖放/粘贴进来的必须显式 grant。
    const granted = await bridge.grantPaths(list)
    if (granted.rejected?.length) showToast(`${granted.rejected.length} 个路径没有拿到写入授权`)
    const result = await bridge.scanPaths(list, { recursive: false, includeDirectories: false })
    if (!result.ok) {
      showToast(errorText(result.code))
      return
    }
    const count = mergeEntries(result.entries)
    if (!count) showToast('这些路径已经在列表里了')
    else showToast(`已添加 ${count} 个文件`)
    if (result.errors?.length) showToast(`${result.errors.length} 个路径读取失败：${errorText(result.errors[0]?.code)}`)
    if (result.truncated) showToast('结果被截断，请缩小范围')
  } finally {
    state.loading = false
  }
}

/** 错误码文案（与官方错误码表一致）。*/
function errorText(code) {
  const map = {
    NOT_SUPPORTED: '当前宿主版本未提供该能力，请升级客户端',
    ENOT_ALLOWED: '路径不在本次会话的授权范围内（重新复制这些文件交给插件即可重新授权）',
    ENOENT: '文件或目录不存在',
    EEXIST: '目标已存在同名文件',
    EACCES: '没有访问权限',
    EPERM: '操作被系统拒绝',
    EBUSY: '文件被其他程序占用',
    EINVAL: '名称不合法',
    ENAMETOOLONG: '名称或路径太长',
    EROFS: '只读文件系统',
    ENOSPC: '磁盘空间不足',
    INTERNAL: '宿主内部错误'
  }
  return map[code] || '操作失败，请重试'
}

/** 预检失败项的说明：优先用宿主 items[].reason，其次错误码。*/
function reasonOfDry(item) {
  const reason = state.sheet?.dryReasons?.[pathKeyOf(item.from)]
  return reason || item.message || errorText(item.code)
}

/** 宿主逐项诊断里的失败原因文案。*/
function reasonText(reason) {
  const map = {
    'permission-denied': '插件没有 file:write 权限',
    invalid: '路径不合法',
    missing: '源文件不存在',
    'not-granted': '源路径不在本次会话的授权范围内',
    'cross-directory': '不允许跨目录移动',
    'same-path': '新旧名称相同',
    'target-exists': '目标已存在同名文件',
    'target-directory': '目标是目录，不能覆盖',
    failed: '操作系统拒绝了这次操作'
  }
  return map[reason] || reason || ''
}

/** 添加文件。*/
async function addFiles() {
  const paths = await bridge.pickFiles()
  if (!paths.length) return
  await ingestPaths(paths, { kind: 'dialog', label: '手动选择的文件' })
}

/** 添加文件夹。*/
async function addFolder() {
  const paths = await bridge.pickFolders()
  if (!paths.length) return
  await ingestPaths(paths, { kind: 'dialog', label: '手动选择的文件夹' })
}

/** 载入示例数据（预览界面用）。*/
function loadDemo() {
  mergeEntries(DEMO_ENTRIES.map((entry) => ({ ...entry })))
  state.source = { kind: 'demo', label: '示例数据（仅预览）' }
  showToast('已载入示例数据，仅用于预览界面')
}

/** 从 DataTransfer 里取出文件对象。*/
function transferFiles(transfer) {
  if (!transfer) return []
  const files = transfer.files ? [...transfer.files] : []
  if (files.length) return files
  return [...(transfer.items || [])]
    .filter((item) => item.kind === 'file')
    .map((item) => item.getAsFile())
    .filter(Boolean)
}

/** 从拖入项里取出文件对象。*/
function droppedFiles(event) {
  return transferFiles(event.dataTransfer)
}

/** 拖拽进入。*/
function onDragEnter(event) {
  if (!event.dataTransfer) return
  dragDepth += 1
  state.dragging = true
}

/** 拖拽离开。*/
function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1)
  if (!dragDepth) state.dragging = false
}

/** 放下文件或路径文本。*/
async function onDrop(event) {
  dragDepth = 0
  state.dragging = false
  const files = droppedFiles(event)
  if (files.length) {
    const paths = bridge.resolveDroppedPaths(files)
    if (paths.length) {
      await ingestPaths(paths, { kind: 'drop', label: '拖入的文件' })
      return
    }
    showToast('读不到拖入项的本地路径，请改用左下的「添加文件」')
    return
  }
  const text = event.dataTransfer?.getData('text') || ''
  if (text.trim()) await ingestPathText(text)
}

/**
 * 插件窗口里粘贴：
 * 宿主把剪贴板里的文件透传给渲染层时，这里能拿到 File 对象，再用 getDroppedPath 反查真实路径 ——
 * 这条链路不需要宿主开放新 API。剪贴板里是普通文本时不拦截，交给输入框的默认行为。 */
async function onRootPaste(event) {
  const transfer = event.clipboardData
  const files = transferFiles(transfer)
  if (!files.length) return
  event.preventDefault()
  const paths = bridge.resolveDroppedPaths(files)
  if (paths.length) {
    await ingestPaths(paths, { kind: 'paste', label: '粘贴进来的文件' })
    return
  }
  const text = transfer?.getData('text') || transfer?.getData('text/uri-list') || ''
  if (text.trim() && parsePathList(text).length) {
    await ingestPathText(text, true)
    return
  }
  showToast('宿主没有把文件路径交给插件；可以改用拖放或左下角的「添加文件」')
}

/** 把一段文本当作路径列表处理。*/
async function ingestPathText(text, silent = false) {
  const paths = parsePathList(text)
  if (!paths.length) {
    if (!silent) showToast('这段文本里没有绝对路径')
    return 0
  }
  await ingestPaths(paths, { kind: 'clipboard-text', label: '剪贴板里的路径文本' })
  return paths.length
}

// 记住上一次识别到的这批文件，避免重复进入同一批文件时反复弹提示。
let recognizedSignature = ''

/** 一批路径的指纹（大小写与分隔符归一后排序）。*/
function signatureOf(paths) {
  return paths.map((path) => pathKeyOf(path)).sort().join('\n')
}

/** 识别到的路径入列；同一批文件且列表非空时静默跳过。*/
async function ingestRecognized(paths, source) {
  const signature = signatureOf(paths)
  if (signature && signature === recognizedSignature && state.entries.length) return false
  recognizedSignature = signature
  await ingestPaths(paths, source)
  return true
}

/**
 * 进入插件后的文件识别，按官方文档的优先级依次尝试：
 * 1. `enterAction.files`（type 为 file 的进入动作，独立窗口里会被规范化，所以不一定在）；
 * 2. `enterAction.payload` / `initialText` 里的绝对路径（复制为路径、regex 指令命中）；
 * 3. `api.readClipboardFiles()`（需要 clipboard:read；Windows 上约 0.5 秒，只在进入时调一次）；
 * 4. 剪贴板文本里的一串路径。 */
async function recognizeFiles({ silent = false } = {}) {
  const fromAction = Array.isArray(props.enterAction?.files)
    ? props.enterAction.files.filter((item) => typeof item === 'string' && item.trim())
    : []
  if (fromAction.length) {
    await ingestRecognized(fromAction, { kind: 'clipboard-files', label: '进入动作带来的文件' })
    return
  }
  const payload = [props.initialText, props.enterAction?.payload].filter((item) => typeof item === 'string').join('\n')
  const fromPayload = payload ? parsePathList(payload) : []
  if (fromPayload.length) {
    await ingestRecognized(fromPayload, { kind: 'clipboard-text', label: '进入动作里的文件路径' })
    return
  }
  const fromClipboardFiles = await bridge.readClipboardFiles()
  if (fromClipboardFiles.length) {
    await ingestRecognized(fromClipboardFiles, { kind: 'clipboard-files', label: '剪贴板里复制的文件' })
    return
  }
  const text = (await bridge.readClipboard()) || (await bridge.readWebClipboard())
  const fromText = text ? parsePathList(text) : []
  if (fromText.length) {
    await ingestRecognized(fromText, { kind: 'clipboard-text', label: '剪贴板里的路径文本' })
    return
  }
  if (!silent && !state.entries.length) {
    showToast('没有识别到文件：当前宿主读不到剪贴板里的文件，请用「添加文件」或拖放')
  }
}

/** 重新识别一次（按钮用）。*/
async function refreshSource() {
  if (state.loading) return
  await recognizeFiles()
}

/** 移除条目。*/
function removeEntry(entry) {
  state.entries = state.entries.filter((item) => item.key !== entry.key)
  state.selectedKeys = state.selectedKeys.filter((key) => key !== entry.key)
  delete state.rules.manual.map[entry.key]
}

/** 手动编辑单个名称。*/
function setManualName({ entry, value }) {
  state.rules.manual.map[entry.key] = value
}

/** 手动编辑里批量粘贴一列。*/
function applyPasteLines({ lines, start }) {
  const list = lines.map((line) => line.replace(/\t/g, ' ').trim())
  const targets = visibleEntries.value
  let applied = 0
  for (let index = 0; index < targets.length; index += 1) {
    if (index < start) continue
    const value = list[index - start]
    if (value === undefined) break
    // 空行表示保持原名。
    if (value === '') continue
    state.rules.manual.map[targets[index].key] = value
    applied += 1
  }
  state.mode = 'manual'
  showToast(applied ? `已粘贴 ${applied} 个名称` : '没有可用的粘贴内容')
}

/** 按模板重排所有名称。*/
function applyTemplate(pattern) {
  const list = visibleEntries.value
  if (!list.length) {
    showToast('列表为空')
    return
  }
  const tokens = String(pattern)
  const withExtension = tokens.includes('{ext}')
  list.forEach((entry, index) => {
    const parts = splitName(entry.name)
    const value = tokens
      .replace(/\{name\}/g, parts.stem)
      .replace(/\{ext\}/g, parts.extension.replace(/^\./, ''))
      .replace(/\{index\}/g, formatNumber(index + 1, state.rules.number.sequence))
      .replace(/\{date\}/g, formatDate(entry.modifiedAt, 'YYYY-MM-DD'))
      .replace(/\{time\}/g, formatDate(entry.modifiedAt, 'HH-mm-ss'))
      .replace(/\{folder\}/g, entry.directory.split(/[\\/]/).filter(Boolean).pop() || '')
      .replace(/\{size\}/g, String(entry.size))
    state.rules.manual.map[entry.key] = withExtension || value.includes('.') ? value : value + parts.extension
  })
  state.mode = 'manual'
  showToast(`已按模板生成 ${list.length} 个名称`)
}

/** 手动模式一键填充序号。*/
function fillSequence() {
  const list = visibleEntries.value
  if (!list.length) {
    showToast('列表为空')
    return
  }
  const sequence = state.rules.number.sequence
  list.forEach((entry, index) => {
    const parts = splitName(entry.name)
    // toSequenceNumber 而非 `Number(x) || 1`：后者挡不住 Infinity。
    const number = formatNumber(toSequenceNumber(sequence.start, 1) + index * toSequenceNumber(sequence.step, 1), sequence)
    state.rules.manual.map[entry.key] = number + parts.extension
  })
  state.mode = 'manual'
  showToast(`已生成 ${list.length} 个序号`)
}

/** 清空手动修改。*/
function clearManual() {
  state.rules.manual.map = {}
  showToast('已清空手动修改')
}

/** 读取剪贴板并按列填充。*/
async function readClipboardColumn() {
  const text = await bridge.readClipboard()
  if (!text.trim()) {
    showToast('剪贴板里没有文本')
    return
  }
  applyPasteLines({ lines: text.replace(/\r/g, '').split('\n'), start: 0 })
}

/** 自动去重：给冲突项补 (1)、(2) 后缀。*/
function dedupedItems() {
  const taken = new Set(state.diskConflicts.map((item) => pathKeyOf(item)))
  for (const row of rows.value) {
    if (row.status === 'ready' || row.status === 'same') taken.add(pathKeyOf(joinPath(row.entry.directory, row.target)))
  }
  const items = []
  for (const row of rows.value) {
    if (row.status !== 'dup' && row.status !== 'exists') continue
    const parts = splitName(row.target)
    let candidate = row.target
    let counter = 1
    while (taken.has(pathKeyOf(joinPath(row.entry.directory, candidate)))) {
      candidate = `${parts.stem} (${counter})${parts.extension}`
      counter += 1
    }
    taken.add(pathKeyOf(joinPath(row.entry.directory, candidate)))
    items.push({ name: candidate, entry: row.entry })
  }
  return items
}

/** 组装提交给宿主的改名计划。*/
function buildItems(list) {
  return list.map((item) => ({
    from: item.entry.path,
    to: joinPath(item.entry.directory, item.name)
  }))
}

/** 宿主单次 rename 的条目上限（官方契约：超过 5000 项直接报错）。*/
const RENAME_LIMIT = 5000

/** 执行前的检查与分流。*/
async function execute() {
  if (state.executing) return
  if (!bridge.hasFileApi) {
    await copyScript()
    return
  }
  const pool = executableRows.value
  const problems = problemRows.value
  if (!pool.length && !problems.length) {
    showToast('没有需要重命名的文件')
    return
  }
  const items = buildItems(pool)
  if (items.length + problems.length > RENAME_LIMIT) {
    showToast(`一次最多 ${RENAME_LIMIT} 项，请分批处理`)
    return
  }
  state.executing = true
  const dry = items.length ? await bridge.renameBatch(items, { dryRun: true }) : { ok: true, results: [] }
  state.executing = false
  const failed = (dry.results || []).filter((item) => !item.ok)
  if (failed.length || problems.length) {
    state.sheet = { kind: 'confirm', dryFailed: failed, dryReasons: reasonMapOf(dry.items || []), problems, items: items.length }
    return
  }
  await runRename([...pool.map((row) => ({ name: row.target, entry: row.entry }))])
}

/** 真正落盘。*/
async function runRename(list) {
  const items = buildItems(list)
  if (!items.length) {
    showToast('没有需要重命名的文件')
    return
  }
  if (items.length > RENAME_LIMIT) {
    showToast(`一次最多 ${RENAME_LIMIT} 项，请分批处理`)
    return
  }
  state.executing = true
  const result = await bridge.renameBatch(items)
  state.executing = false
  const applied = result.applied?.length ? result.applied : (result.results || []).filter((item) => item.ok).map((item) => ({ from: item.from, to: item.to }))
  if (applied.length) applyRenamed(applied)
  if (applied.length) {
    state.undo = { items: applied, at: Date.now() }
    if (state.mode === 'find' && state.rules.find.rules[0]?.find) {
      const word = state.rules.find.rules[0].find
      state.history = [word, ...state.history.filter((item) => item !== word)].slice(0, 12)
    }
  }
  const failedItems = (result.results || []).filter((item) => !item.ok)
  const reasons = reasonMapOf(result.items || [])
  const firstWhy = reasons[pathKeyOf(failedItems[0]?.from)] || failedItems[0]?.message || errorText(result.code)
  if (applied.length && !failedItems.length) showToast(`已重命名 ${applied.length} 个文件`)
  else if (applied.length) showToast(`成功 ${applied.length} 个，失败 ${failedItems.length} 个：${firstWhy}`)
  else showToast(`重命名失败：${firstWhy || '宿主未返回原因'}`)
  state.sheet = failedItems.length ? { kind: 'result', failed: failedItems, reasons } : null
}

/** 把宿主 items[].reason 整理成 { from: reason }，用于失败说明。*/
function reasonMapOf(items) {
  const map = {}
  for (const item of items || []) {
    if (item?.status === 'skipped' || item?.status === 'failed') map[pathKeyOf(item.from)] = reasonText(item.reason || item.error)
  }
  return map
}

/** 把成功的结果写回列表。*/
function applyRenamed(items) {
  const map = new Map(items.map((item) => [pathKeyOf(item.from), item.to]))
  const keyMap = new Map()
  state.entries = state.entries.map((entry) => {
    const next = map.get(pathKeyOf(entry.path))
    if (!next) return entry
    const name = basenameOf(next)
    const parts = splitName(name)
    const updated = normalizeEntry({
      path: next,
      directory: dirnameOf(next),
      name,
      stem: parts.stem,
      extension: parts.extension,
      size: entry.size,
      // 改名不会改变修改时间与创建时间，保持原值。
          modifiedAt: entry.modifiedAt,
      createdAt: entry.createdAt
    })
    keyMap.set(entry.key, updated.key)
    return updated
  })
  // 改名后勾选状态跟着迁移，手动输入的内容按旧名称作废。
  const validKeys = new Set(state.entries.map((entry) => entry.key))
  state.selectedKeys = state.selectedKeys.map((key) => keyMap.get(key) || key).filter((key) => validKeys.has(key))
  state.rules.manual.map = {}
}

/**
 * 撤销上一次重命名。
 *
 * 注意：撤销的源路径是「上次改完的新名字」，属于插件自己拼出来的路径，
 * 必须先登记授权（bridge.renameBatch 内部统一 grant），否则宿主会以 ENOT_ALLOWED 拒绝。
 * 这里做部分成功的处理：成功几项就还原几项，未还原的留在撤销栈里。 */
async function undoLast() {
  const batch = state.undo
  if (!batch || state.executing) return
  const reversed = [...batch.items].reverse().map((item) => ({ from: item.to, to: item.from }))
  state.executing = true
  const result = await bridge.renameBatch(reversed)
  state.executing = false
  const done = result.applied?.length
    ? result.applied
    : (result.results || []).filter((item) => item.ok).map((item) => ({ from: item.from, to: item.to }))
  if (done.length) applyRenamed(done)
  const failedItems = (result.results || []).filter((item) => !item.ok)
  if (!failedItems.length) {
    state.undo = null
    showToast(`已还原 ${done.length} 个文件`)
    return
  }
  // 没还原成功的留在撤销栈里，用户可以重新复制这些文件后再试。
  const failedKeys = new Set(failedItems.map((item) => pathKeyOf(item.from)))
  const rest = batch.items.filter((item) => failedKeys.has(pathKeyOf(item.to)))
  state.undo = rest.length ? { items: rest, at: batch.at } : null
  const reasons = reasonMapOf(result.items || [])
  const first = failedItems[0]
  const why = reasons[pathKeyOf(first?.from)] || first?.message || errorText(first?.code)
  const notGranted = (result.items || []).some((item) => item.reason === 'not-granted') || (result.rejected?.length || 0) > 0
  const hint = notGranted ? '；宿主没有接受「改名后的新路径」的授权，重新复制这些文件交给插件即可' : ''
  showToast(done.length ? `已还原 ${done.length} 个，${failedItems.length} 个失败：${why}${hint}` : `撤销失败：${why}${hint}`)
}

/** 生成并复制 PowerShell 脚本（宿主缺少文件写入能力时的兜底）。*/
async function copyScript() {
  const pool = executableRows.value
  if (!pool.length) {
    showToast('没有需要重命名的文件')
    return
  }
  const script = buildPowerShellScript(buildItems(pool))
  const copied = await bridge.copyText(script)
  showToast(copied ? `已复制 ${pool.length} 条重命名命令到剪贴板` : '复制失败，请检查剪贴板权限')
}

/** 切换排序。*/
function setSort({ key, dir }) {
  state.sortKey = key
  state.sortDir = dir
}

/** 读取宿主副标题等宿主集成。*/
function setupHost() {
  if (!props.api) return
  if (typeof props.api.setSubtitle === 'function') props.api.setSubtitle('批量重命名')
  if (typeof props.api.setDetachPayload === 'function') {
    props.api.setDetachPayload(() => ({ title: '批量重命名', featureCode: 'main', width: 1280, height: 880 }))
  }
  if (typeof props.api.getWindowType === 'function' && props.api.getWindowType() === 'main' && typeof props.api.setExpendHeight === 'function') {
    props.api.setExpendHeight(780, { minimumHeight: 520 })
  }
  if (typeof props.api.onThemeChange === 'function') {
    removeThemeListener = props.api.onThemeChange(() => applyTheme())
  }
  // 用户再次复制文件并呼出时，宿主会带着新的载荷重新进入插件。
  if (typeof props.api.onPluginEnter === 'function') {
    removeEnterListener = props.api.onPluginEnter((action) => {
      if (!action) return
      // type 为 file 时 files 是完整路径数组；独立窗口里可能被规范化，退回 payload 与剪贴板接口。
      if (Array.isArray(action.files) && action.files.length) {
        void ingestRecognized(action.files, { kind: 'clipboard-files', label: '进入动作带来的文件' })
        return
      }
      if (typeof action.payload === 'string' && parsePathList(action.payload).length) {
        void ingestRecognized(parsePathList(action.payload), { kind: 'clipboard-text', label: '进入动作里的文件路径' })
        return
      }
      void recognizeFiles({ silent: true })
    })
  }
}

onMounted(() => {
  applyTheme()
  loadRules()
  applyConfigDefaults()
  setupHost()
  void recognizeFiles({ silent: true })
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (conflictTimer) clearTimeout(conflictTimer)
  if (saveTimer) clearTimeout(saveTimer)
  if (typeof removeThemeListener === 'function') removeThemeListener()
  if (typeof removeEnterListener === 'function') removeEnterListener()
})
</script>

<template>
  <main
    class="tzr"
    :class="{ 'tzr-dark': dark }"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
    @paste="onRootPaste"
  >
    <AppHeader
      :mode="state.mode"
      :modes="MODES"
      :source="state.source"
      :count="state.entries.length"
      :busy="state.loading"
      @set-mode="setMode"
      @refresh-source="refreshSource"
    />

    <section class="tzr-panel">
      <ModeFindReplace v-if="state.mode === 'find'" :model="state.rules.find" :history="state.history" />
      <ModeInsert
        v-else-if="state.mode === 'insert'"
        :model="state.rules.insert"
        :sequence="state.rules.number.sequence"
        :sample="sample"
      />
      <ModeAutoNumber v-else-if="state.mode === 'number'" :model="state.rules.number" :sample="sample" />
      <ModeManual
        v-else
        :model="state.rules.manual"
        :entry-count="rows.length"
        :sample="sample"
        @apply-template="applyTemplate"
        @fill-sequence="fillSequence"
        @clear="clearManual"
        @read-clipboard="readClipboardColumn"
      />
    </section>

    <FileList
      :rows="rows"
      :mode="state.mode"
      :is-selected="isSelected"
      :all-selected="allSelected"
      :selected-count="selectedCount"
      :can-reveal="bridge.hasFileApi"
      :preview-mode="demoAvailable"
      :loading="state.loading"
      @toggle="toggleEntry"
      @toggle-all="toggleAll"
      @remove="removeEntry"
      @set-manual="setManualName"
      @paste-lines="applyPasteLines"
      @reveal="(entry) => bridge.reveal(entry.path)"
      @load-demo="loadDemo"
      @read-clipboard="refreshSource"
    />

    <BottomBar
      :filter="state.filter"
      :filter-open="state.filterOpen"
      :sort-key="state.sortKey"
      :sort-dir="state.sortDir"
      :selected-count="selectedCount"
      :total-count="rows.length"
      :changed-count="executableRows.length"
      :problem-count="problemRows.length"
      :has-undo="Boolean(state.undo)"
      :has-file-api="bridge.hasFileApi"
      :executing="state.executing"
      :all-selected="allSelected"
      @add-files="addFiles"
      @add-folder="addFolder"
      @toggle-filter="state.filterOpen = !state.filterOpen"
      @set-sort="setSort"
      @toggle-all="toggleAll"
      @execute="execute"
      @undo="undoLast"
    />

    <div v-if="state.dragging" class="tzr-drop-mask">
      <UiIcon name="fileAdd" :size="34" />
      <p>松手即可把文件或文件夹加入列表</p>
    </div>

    <Transition name="tzr-fade">
      <div v-if="state.toast" class="tzr-toast">{{ state.toast }}</div>
    </Transition>

    <div v-if="state.sheet" class="tzr-mask" @click.self="state.sheet = null">
      <div class="tzr-sheet">
        <header class="tzr-sheet-head">
          <h2>{{ state.sheet.kind === 'confirm' ? '执行前确认' : '执行结果' }}</h2>
          <button class="tzr-icon-btn" type="button" @click="state.sheet = null"><UiIcon name="close" :size="18" /></button>
        </header>

        <div v-if="state.sheet.kind === 'confirm'" class="tzr-sheet-body">
          <p class="tzr-sheet-line">
            将重命名 <b>{{ state.sheet.items }}</b> 个文件；
            <template v-if="state.sheet.problems.length">
              其中 <b class="is-warn">{{ state.sheet.problems.length }}</b> 项存在问题，默认跳过。            </template>
          </p>
          <ul v-if="state.sheet.problems.length" class="tzr-sheet-list">
            <li v-for="row in state.sheet.problems.slice(0, 6)" :key="row.entry.key">
              <span class="tzr-sheet-name">{{ row.entry.name }}</span>
              <span class="tzr-sheet-reason">{{ row.status === 'invalid' ? row.issues[0]?.message : row.status === 'dup' ? '与列表中其它文件重名' : '目录中已存在同名文件' }}</span>
            </li>
            <li v-if="state.sheet.problems.length > 6" class="tzr-sheet-more">还有 {{ state.sheet.problems.length - 6 }} 项未显示，执行时会一并处理</li>
          </ul>
          <ul v-if="state.sheet.dryFailed?.length" class="tzr-sheet-list">
            <li v-for="item in state.sheet.dryFailed.slice(0, 6)" :key="item.from">
              <span class="tzr-sheet-name">{{ item.from }}</span>
              <span class="tzr-sheet-reason">{{ reasonOfDry(item) }}</span>
            </li>
          </ul>
        </div>

        <div v-else class="tzr-sheet-body">
          <ul class="tzr-sheet-list">
            <li v-for="item in state.sheet.failed.slice(0, 10)" :key="item.from">
              <span class="tzr-sheet-name">{{ item.from }}</span>
              <span class="tzr-sheet-reason">{{ state.sheet.reasons?.[pathKeyOf(item.from)] || item.message || errorText(item.code) }}</span>
            </li>
          </ul>
        </div>

        <footer class="tzr-sheet-foot">
          <button class="tzr-outline-btn" type="button" @click="state.sheet = null">
            {{ state.sheet.kind === 'confirm' || state.sheet.kind === 'result' ? '取消' : '关闭' }}
          </button>
          <template v-if="state.sheet.kind === 'confirm'">
            <button
              v-if="state.sheet.problems.length"
              class="tzr-outline-btn"
              type="button"
              @click="runRename([...executableRows.map((row) => ({ name: row.target, entry: row.entry })), ...dedupedItems()])"
            >
              自动去重后执行            </button>
            <button
              class="tzr-primary-btn"
              type="button"
              :disabled="!state.sheet.items"
              @click="runRename(executableRows.map((row) => ({ name: row.target, entry: row.entry })))"
            >
              跳过问题项执行            </button>
          </template>
          <button v-else-if="state.sheet.kind === 'result'" class="tzr-primary-btn" type="button" @click="state.sheet = null">知道了</button>
        </footer>
      </div>
    </div>
  </main>
</template>

<style>
/* 主题变量与跨组件复用的通用类。 */
.tzr {
  --tzr-page: #ffffff;
  --tzr-panel: #ffffff;
  --tzr-fill: #f1f3f6;
  --tzr-fill-soft: #f7f8fa;
  --tzr-fill-focus: #eaedf2;
  --tzr-fill-row: #f7f8fa;
  --tzr-row-selected: #f5f8ff;
  --tzr-line: #e6e8ec;
  --tzr-line-soft: #f0f1f4;
  --tzr-line-strong: #c8ccd4;
  --tzr-line-chip: #dfe2e8;
  --tzr-chip-bg: #ffffff;
  --tzr-text: #1f2328;
  --tzr-text-2: #626b78;
  --tzr-text-3: #9aa1ab;
  --tzr-accent: #2f6bff;
  --tzr-accent-soft: #e9f0ff;
  --tzr-pink: #e8477c;
  --tzr-pink-soft: #ffecf3;
  --tzr-ok: #128a4b;
  --tzr-ok-soft: #e8f6ee;
  --tzr-warn: #a86a10;
  --tzr-warn-soft: #fdf3e2;
  --tzr-danger: #d23b3f;
  --tzr-danger-soft: #fdecec;
  --tzr-diff-bg: #fff3d6;
  --tzr-diff-text: #8a5a00;

  display: flex;
  flex-direction: column;
  position: relative;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 0;
  color: var(--tzr-text);
  background: var(--tzr-page);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 14px;
  line-height: 1.5;
}

.tzr.tzr-dark {
  --tzr-page: #17191d;
  --tzr-panel: #1d2025;
  --tzr-fill: #24272d;
  --tzr-fill-soft: #1f2227;
  --tzr-fill-focus: #2b2f36;
  --tzr-fill-row: #202329;
  --tzr-row-selected: #232b3d;
  --tzr-line: #2c3037;
  --tzr-line-soft: #24272c;
  --tzr-line-strong: #454b55;
  --tzr-line-chip: #363b43;
  --tzr-chip-bg: #22252a;
  --tzr-text: #e8eaed;
  --tzr-text-2: #a4abb6;
  --tzr-text-3: #757d88;
  --tzr-accent: #6f97ff;
  --tzr-accent-soft: #23304f;
  --tzr-pink: #ff7fae;
  --tzr-pink-soft: #3a2130;
  --tzr-ok: #5ed08a;
  --tzr-ok-soft: #1e3327;
  --tzr-warn: #e2b26a;
  --tzr-warn-soft: #38301d;
  --tzr-danger: #ff8b8e;
  --tzr-danger-soft: #3a2325;
  --tzr-diff-bg: #4a3a12;
  --tzr-diff-text: #ffd77a;
}

.tzr * {
  box-sizing: border-box;
}

.tzr-panel {
  /* 规则区随窗口收缩：窗口特别矮时自己滚动，而不是把底部栏顶出可视区。 */
  flex: 0 1 auto;
  min-height: 0;
  overflow: auto;
  border-bottom: 1px solid var(--tzr-line);
}

.tzr-inline-label {
  color: var(--tzr-text-2);
  font-size: 14px;
  white-space: nowrap;
}

.tzr-inline-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tzr-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tzr-sample {
  flex: 0 1 auto;
  max-width: 46%;
  color: var(--tzr-text-3);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tzr-sample.is-right {
  text-align: right;
}

.tzr-spacer {
  flex: 1 1 auto;
}

.tzr-hint {
  color: var(--tzr-text-3);
  font-size: 12px;
}

.tzr-hint.is-warn {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--tzr-warn);
}

.tzr-text-btn {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--tzr-text-2);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
}

.tzr-text-btn:hover {
  background: var(--tzr-fill);
  color: var(--tzr-text);
}

.tzr-text-btn.is-danger:hover {
  color: var(--tzr-danger);
}

.tzr-outline-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  border: 1px solid var(--tzr-line-chip);
  border-radius: 8px;
  background: var(--tzr-chip-bg);
  color: var(--tzr-accent);
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.tzr-outline-btn:hover {
  border-color: var(--tzr-accent);
  background: var(--tzr-accent-soft);
}

.tzr-outline-btn.is-small {
  height: 30px;
  padding: 0 10px;
  font-size: 13px;
}

.tzr-primary-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: 10px;
  background: var(--tzr-accent);
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.15s ease;
}

.tzr-primary-btn:hover:not(:disabled) {
  filter: brightness(1.06);
}

.tzr-primary-btn:disabled {
  background: var(--tzr-fill);
  color: var(--tzr-text-3);
  cursor: not-allowed;
}

.tzr-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--tzr-text-3);
  cursor: pointer;
}

.tzr-icon-btn:hover {
  background: var(--tzr-fill);
  color: var(--tzr-text);
}

.tzr-drop-mask {
  position: absolute;
  z-index: 20;
  inset: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2px dashed var(--tzr-accent);
  border-radius: 14px;
  background: var(--tzr-accent-soft);
  color: var(--tzr-accent);
  pointer-events: none;
}

.tzr-drop-mask p {
  margin: 0;
  font-size: 15px;
}

.tzr-toast {
  position: absolute;
  z-index: 30;
  bottom: 116px;
  left: 50%;
  padding: 10px 18px;
  border-radius: 10px;
  background: rgba(23, 25, 29, 0.92);
  color: #fff;
  font-size: 13px;
  transform: translateX(-50%);
}

.tzr-fade-enter-active,
.tzr-fade-leave-active {
  transition: opacity 0.18s ease;
}

.tzr-fade-enter-from,
.tzr-fade-leave-to {
  opacity: 0;
}

.tzr-mask {
  position: absolute;
  z-index: 40;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.35);
}

.tzr-sheet {
  display: flex;
  flex-direction: column;
  width: min(560px, 88%);
  /* 长弹层只让正文滚动，标题与按钮始终可见。*/
  max-height: calc(100% - 32px);
  overflow: hidden;
  border-radius: 14px;
  background: var(--tzr-panel);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.3);
}

.tzr-sheet-head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 10px;
}

.tzr-sheet-head h2 {
  margin: 0;
  font-size: 16px;
}

.tzr-sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0 20px 12px;
  color: var(--tzr-text-2);
  font-size: 13px;
}

.tzr-sheet-line {
  margin: 0 0 8px;
}

.tzr-sheet-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tzr-sheet-list li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid var(--tzr-line-soft);
}

.tzr-sheet-name {
  overflow: hidden;
  color: var(--tzr-text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tzr-sheet-reason {
  flex: none;
  color: var(--tzr-warn);
  font-size: 12px;
}

.tzr-sheet-more {
  color: var(--tzr-text-3);
  justify-content: flex-start;
}

.tzr-sheet-foot {
  display: flex;
  flex: none;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px 18px;
  border-top: 1px solid var(--tzr-line-soft);
}

.is-warn {
  color: var(--tzr-warn);
}
</style>
