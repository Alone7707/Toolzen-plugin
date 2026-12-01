<script setup>
/* ToolZen Markdown：Typora 风格的所见即所得 Markdown 编辑器。
 *
 * 四种视图共用同一个 CodeMirror 状态，靠 Compartment 切换装饰与只读：
 * - wysiwyg：源码标记随光标显隐，排版即所得。
 * - source：纯源码，关闭装饰。
 * - split：左侧可编辑源码 + 右侧渲染预览。
 * - preview：只读渲染视图。
 */

import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { createHistory } from './editor/history.js'
import { findMatches, setSearchEffect, searchHighlighter, searchState } from './editor/search.js'
import Toolbar from './components/Toolbar.vue'
import OutlinePanel from './components/OutlinePanel.vue'
import StatusBar from './components/StatusBar.vue'
import FindBar from './components/FindBar.vue'
import WelcomePane from './components/WelcomePane.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import ContextMenu from './components/ContextMenu.vue'
import NotionDialog from './components/NotionDialog.vue'
import NotionDrawer from './components/NotionDrawer.vue'
import { createNotionClient } from './notion/client.js'
import {
  createPage,
  getPageMarkdown,
  searchPages,
  trashPage,
  updatePageTitle
} from './notion/pages.js'
import { getBotUser } from './notion/users.js'
import { applyBlockEdits, getBlockTree } from './notion/blocks.js'
import { diffBlocks } from './notion/sync.js'
import { markdownToBlocks } from './notion/toNotion.js'
import {
  addAccount,
  getActiveAccountId,
  loadAccounts,
  loadRecent,
  removeAccount,
  removeRecent,
  saveRecent,
  setActiveAccountId
} from './notion/store.js'
import { ERROR_TEXT, MAX_ACCOUNTS, NOTION_ERROR } from './notion/contract.js'
import {
  deleteRow,
  deleteColumn,
  insertRow,
  insertColumn,
  setColumnAlign
} from './editor/tableOps.js'
import { createEditorState, createEditorView } from './editor/setup.js'
import { activeCell } from './editor/tableWidget.js'
import { typoraDecorations } from './editor/decorations.js'
import {
  insertCodeBlock,
  insertHr,
  insertImage,
  insertLink,
  insertTable,
  setHeading,
  toggleBold,
  toggleBulletList,
  toggleHighlight,
  toggleInlineCode,
  toggleItalic,
  toggleOrderedList,
  toggleQuote,
  toggleStrike,
  toggleTaskList
} from './editor/commands.js'
import {
  baseName,
  describeFileError,
  dirName,
  extName,
  grantPaths,
  isAbsolutePath,
  joinPath,
  readTextFile,
  writeTextFile
} from './lib/file.js'
import {
  latestDraft,
  loadSettings,
  notionDraftKey,
  removeDraft,
  saveDraft,
  saveSettings
} from './lib/draft.js'
import { activeOutlineIndex, applyDocumentTitle, documentTitle, parseOutline } from './lib/outline.js'
import { countDocument, renderHtmlDocument, renderMarkdown } from './render/markdown.js'
import { SAMPLE_DOCUMENT } from './lib/sample.js'
import { LAUNCHER_KEYWORDS } from 'virtual:launcher-keywords'
import './styles.css'
import './editor/markdown.css'
import './render/preview.css'

defineOptions({ name: 'ToolZenMarkdown' })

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

/** 默认设置。 */
const DEFAULT_SETTINGS = {
  fontSize: 16.5,
  contentWidth: 780,
  autoDraft: true,
  focusMode: false,
  showLineMarker: true
}

/** Markdown 文件过滤器。 */
const MARKDOWN_FILTERS = [
  { name: 'Markdown', extensions: ['md', 'markdown', 'mdown', 'mkd', 'mdx', 'txt'] },
  { name: '所有文件', extensions: ['*'] }
]

/** 从 manifest.config 里挑出与设置同名的键，类型必须匹配。 */
function pickConfigDefaults(config, defaults) {
  const picked = {}
  if (!config || typeof config !== 'object') return picked
  for (const key of Object.keys(defaults)) {
    const value = config[key]
    if (value === undefined || value === null) continue
    if (typeof value !== typeof defaults[key]) continue
    picked[key] = value
  }
  return picked
}

/** 持久化设置。 */
const settings = reactive(
  // manifest.config 作为默认值，用户改动过的偏好再覆盖它。
  loadSettings(props.api, {
    ...DEFAULT_SETTINGS,
    ...pickConfigDefaults(props.config, DEFAULT_SETTINGS)
  })
)
/** 是否深色。 */
const dark = ref(false)
/** 视图模式。 */
const mode = ref('wysiwyg')
/** 侧栏展开。 */
const sidebarOpen = ref(true)
/** 专注模式。 */
const focusMode = ref(settings.focusMode)
/** 弹层状态。 */
const settingsOpen = ref(false)
/** 查找条。 */
const findOpen = ref(false)
/** 查找命中数量。 */
const findCount = ref(0)
/** 当前命中序号。 */
const findIndex = ref(0)
/** 查找条替换行。 */
const findReplaceVisible = ref(false)
/** 文档标题。 */
const docTitle = ref('未命名')
/** 文件路径。 */
const filePath = ref('')
/** 文件编码。 */
const fileEncoding = ref('utf-8')
/** 换行符。 */
const eol = ref('LF')
/** 是否有未保存修改。 */
const dirty = ref(false)
/** 正在写盘。 */
const saving = ref(false)
/** 正在读盘。 */
const loading = ref(false)
/** 错误条。 */
const errorInfo = ref(null)
/** 轻提示。 */
const toastInfo = ref(null)
/** 撤销 / 重做可用性。 */
const undoable = ref(false)
const redoable = ref(false)
/** 是否曾保存到文件。 */
const savedOnce = ref(false)
/** 插件根节点，用于写入排版 CSS 变量。 */
const rootRef = ref(null)
/** 编辑器容器。 */
const editorHost = ref(null)
/** CodeMirror 实例。 */
const editorView = shallowRef(null)
/** 源码文本。 */
const source = ref('')
/** 最近草稿。 */
const recentDraft = ref(null)
/** 光标位置。 */
const cursor = reactive({ line: 1, column: 1 })
/** 待确认的对话框。 */
const confirmState = ref(null)
/** 拖放高亮。 */
const dragActive = ref(false)

/** Notion 弹层是否打开。 */
const notionOpen = ref(false)
/** 已连接的账户列表。 */
const notionAccounts = ref([])
/** 当前激活账户 ID。 */
const notionActiveId = ref('')
/** 当前账户下的页面（搜索或全量）。 */
const notionPages = ref([])
/** 分页游标。 */
const notionCursor = ref(null)
/** 是否还有下一页。 */
const notionHasMore = ref(false)
/** 当前搜索词，供「加载更多」复用。 */
const notionQuery = ref('')
/** Notion 相关操作是否进行中。 */
const notionLoading = ref(false)
/** Notion 错误文案。 */
const notionError = ref('')
/** 最近打开的 Notion 页面。 */
const notionRecent = ref([])
/** 当前文档关联的 Notion 页面；为空表示尚未推送。 */
const notionPage = ref(null)
/** 保存进行中的标记，避免重复回写。 */
const notionSyncing = ref(false)
/**
 * 正在与 Notion 传输整篇内容（打开页面或回写）。
 * Notion 服务在海外，一次往返可能好几秒；期间必须锁住编辑器，
 * 否则用户在旧内容上继续输入，回写用的却是新快照，容易丢字。
 * 与 notionLoading（列表/搜索）区分开：列表加载不该冻结正文。
 */
const notionBusy = ref(false)
/** 遮罩文案。 */
const notionBusyText = ref('')
/** 抽屉组件实例，用于打开页面后收起。 */
const notionDrawer = ref(null)
/** 搜索请求序号，用于丢弃切换账户后返回的过期响应。 */
let notionTicket = 0
/** 右键菜单状态。 */
const contextMenu = reactive({
  visible: false,
  x: 0,
  y: 0,
  inTable: false,
  hasSelection: false,
  readonly: false,
  canPaste: true
})

/** 装饰与只读的 Compartment，切换视图不重建历史。 */
const decorationsCompartment = new Compartment()
const readonlyCompartment = new Compartment()
/** 撤销/重做历史。 */
const history = createHistory()

/** 大纲。 */
const outlineItems = computed(() => parseOutline(source.value))
/** 当前活动标题索引。 */
const activeIndex = computed(() => {
  if (!outlineItems.value.length) return -1
  return activeOutlineIndex(outlineItems.value, cursor.line - 1)
})
/** 统计。 */
const stats = computed(() => countDocument(source.value))
/** 预览 HTML。 */
const previewHtml = computed(() =>
  mode.value === 'preview' || mode.value === 'split' ? renderMarkdown(source.value) : ''
)
/** 是否显示欢迎页。
 * 用户主动新建之后不再显示：空白文档本来就该直接能写，
 * 欢迎页盖在编辑器上会让人以为「新建完不能输入」。
 */
const showWelcome = computed(
  () =>
    !source.value.trim() &&
    mode.value === 'wysiwyg' &&
    !loading.value &&
    !startedBlank.value
)
/** 是否已经通过「新建」主动开过空白文档。 */
const startedBlank = ref(false)
/** 是否可编辑。 */
const editable = computed(() => mode.value !== 'preview')
/** 标题：有文件时用文件名，否则用首个标题。 */
const displayTitle = computed(() => {
  if (filePath.value) {
    const name = baseName(filePath.value)
    return name.replace(/\.(md|markdown|mdown|mkd|mdx|txt)$/i, '') || name
  }
  return docTitle.value
})
/** 宿主可用。 */
const hasApi = computed(() => Boolean(props.api))

/** 计时器与注销函数。 */
let draftTimer = null
let toastTimer = null
let errorTimer = null
const disposers = []

/** 应用排版变量。 */
function applyLayout() {
  // 用组件自己的根节点，避免同页多实例时改错对象。
  const root = rootRef.value
  if (!root) return
  root.style.setProperty('--doc-width', `${settings.contentWidth}px`)
  root.style.setProperty('--doc-font-size', `${settings.fontSize}px`)
}

/** 主题同步：宿主优先，无宿主时跟随系统。 */
function syncTheme() {
  const api = props.api
  if (api && typeof api.isDarkColors === 'function') {
    try {
      dark.value = Boolean(api.isDarkColors())
      return
    } catch {
      /* 落到系统判断。 */
    }
  }
  dark.value = Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
}

/** 系统主题变化监听。 */
let mediaQuery = null
function watchSystemTheme() {
  if (!window.matchMedia) return
  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = (event) => {
    if (!props.api?.isDarkColors) dark.value = event.matches
  }
  mediaQuery.addEventListener?.('change', handler)
  disposers.push(() => mediaQuery?.removeEventListener?.('change', handler))
}

/** 轻提示。 */
function toast(message, type = 'info', duration = 2400) {
  toastInfo.value = { message, type }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastInfo.value = null
  }, duration)
}

/** 错误提示。 */
function showError(message, detail = '') {
  errorInfo.value = { message, detail }
  clearTimeout(errorTimer)
  errorTimer = setTimeout(() => {
    errorInfo.value = null
  }, 9000)
}

/** 草稿写入。 */
function scheduleDraft() {
  if (!settings.autoDraft) return
  clearTimeout(draftTimer)
  draftTimer = setTimeout(flushDraft, 2500)
}

/**
 * 草稿槽位键。
 * Notion 文档没有本地路径，必须用页面 id 区分，否则会和普通空白草稿串在一起，
 * 恢复时丢掉关联，保存就变成「另存为本地文件」。
 */
function draftKey() {
  if (notionPage.value?.id) return notionDraftKey(notionPage.value.id)
  return filePath.value
}

/** 立即写草稿。 */
function flushDraft() {
  if (!settings.autoDraft) return
  clearTimeout(draftTimer)
  if (!source.value.trim() && !draftKey()) return
  saveDraft(props.api, draftKey(), {
    text: source.value,
    path: filePath.value,
    title: displayTitle.value,
    notion: notionPage.value ? { ...notionPage.value } : null
  })
}

/** 同步工具栏状态。 */
function syncState(view) {
  if (!view) return
  undoable.value = history.canUndo()
  redoable.value = history.canRedo()
}

/** 光标位置更新。 */
function updateCursor() {
  const view = editorView.value
  if (!view) return
  const head = view.state.selection.main.head
  const line = view.state.doc.lineAt(head)
  cursor.line = line.number
  cursor.column = head - line.from + 1
}

/** 文档变化。 */
function handleDocChange(text) {
  source.value = text
  dirty.value = true
  // 一旦写进内容，这次「新建」就算开始了；之后清空不再弹欢迎页。
  if (text.trim()) startedBlank.value = true
  // 关联了 Notion 页面时，文档标题就是那个页面名，不能拿正文首个标题去覆盖它。
  // 否则保存时会把 Notion 页面改名成正文的第一行标题。
  if (!filePath.value && !notionPage.value) {
    const next = documentTitle(text, '未命名')
    if (next !== docTitle.value) docTitle.value = next
  }
  scheduleDraft()
  updateSubtitle()
}

/** 更新宿主标题栏副标题。 */
function updateSubtitle() {
  if (!props.api?.setSubtitle) return
  const name = filePath.value ? baseName(filePath.value) : displayTitle.value
  const suffix = dirty.value ? ' •' : ''
  try {
    props.api.setSubtitle(`${name}${suffix}`.slice(0, 40))
  } catch {
    /* 忽略宿主拒绝。 */
  }
}

/** 创建编辑器状态。 */
function buildState(doc) {
  return createEditorState({
    doc,
    onChange: handleDocChange,
    onSave: () => saveFile(),
    onBlur: () => flushDraft(),
    placeholder: '输入 Markdown，开始书写…',
    historyRecorder: history,
    onUndo: undo,
    onRedo: redo,
    onUndoRedo: (canUndo, canRedo) => {
      undoable.value = canUndo
      redoable.value = canRedo
    },
    extraExtensions: [
      searchState,
      searchHighlighter,
      decorationsCompartment.of(mode.value === 'wysiwyg' && settings.showLineMarker ? typoraDecorations : []),
      readonlyCompartment.of(EditorState.readOnly.of(mode.value === 'preview'))
    ],
    onUpdate: (update) => {
      if (update.selectionSet) updateCursor()
      if (update.docChanged || update.selectionSet) syncState(update.view)
    }
  })
}

/** 挂载编辑器。 */
function mountEditor() {
  if (!editorHost.value) return
  const state = buildState(source.value)
  const view = createEditorView({ parent: editorHost.value, state })
  editorView.value = view
  updateCursor()
  syncState(view)
  view.focus()
}

/** 重建编辑器（仅视图切换需要时使用）。 */
function remountEditor() {
  const view = editorView.value
  if (!view) {
    mountEditor()
    return
  }
  const head = view.state.selection.main.head
  const scrollTop = view.scrollDOM.scrollTop
  view.destroy()
  const state = buildState(source.value)
  const next = createEditorView({ parent: editorHost.value, state })
  editorView.value = next
  next.dispatch({ selection: { anchor: Math.min(head, next.state.doc.length) } })
  next.scrollDOM.scrollTop = scrollTop
  updateCursor()
  syncState(next)
}

/** 视图模式切换：用 Compartment 重配，不丢历史。 */
function setMode(next) {
  if (mode.value === next) return
  mode.value = next
  flushDraft()
  const view = editorView.value
  if (view) {
    view.dispatch({
      effects: [
        decorationsCompartment.reconfigure(
          next === 'wysiwyg' && settings.showLineMarker ? typoraDecorations : []
        ),
        readonlyCompartment.reconfigure(EditorState.readOnly.of(next === 'preview' || notionBusy.value))
      ]
    })
  }
  nextTick(() => {
    if (next === 'split') syncPreviewScroll()
    if (next !== 'preview') editorView.value?.focus()
  })
}

/** 是否显示编辑器区。 */
const editorVisible = computed(() => mode.value !== 'preview')

/** 设置项更新。 */
function updateSettings(next) {
  Object.assign(settings, next)
  saveSettings(props.api, { ...settings })
  applyLayout()
  focusMode.value = settings.focusMode
  const view = editorView.value
  if (view) {
    view.dispatch({
      effects: decorationsCompartment.reconfigure(
        mode.value === 'wysiwyg' && settings.showLineMarker ? typoraDecorations : []
      )
    })
  }
}

/** 开关侧栏。 */
function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}

/** 开关专注模式。 */
function toggleFocus() {
  focusMode.value = !focusMode.value
  settings.focusMode = focusMode.value
  saveSettings(props.api, { ...settings })
}

/** 查看主题切换：客户端主题由宿主控制，这里只提示。 */
function toggleTheme() {
  if (props.api?.onThemeChange) {
    toast('主题由客户端设置控制，已跟随系统显示', 'info')
  } else {
    dark.value = !dark.value
  }
}

/** 跳转到标题。 */
function jumpToHeading(item) {
  const view = editorView.value
  if (!view) return
  if (mode.value === 'preview') {
    mode.value = 'wysiwyg'
    nextTick(() => jumpToHeading(item))
    return
  }
  const line = Math.min(item.line + 1, view.state.doc.lines)
  const target = view.state.doc.line(line)
  view.dispatch({
    selection: { anchor: target.from },
    effects: EditorView.scrollIntoView(target.from, { y: 'start', yMargin: 24 })
  })
  view.focus()
}

/** 执行格式命令。 */
const FORMAT_COMMANDS = {
  bold: toggleBold,
  italic: toggleItalic,
  strike: toggleStrike,
  code: toggleInlineCode,
  link: insertLink,
  image: insertImage,
  quote: toggleQuote,
  bulletList: toggleBulletList,
  orderedList: toggleOrderedList,
  task: toggleTaskList,
  table: insertTable,
  hr: insertHr,
  highlight: toggleHighlight
}

/** 触发格式命令。 */
function runFormat(key) {
  const view = editorView.value
  if (!view) return
  if (mode.value === 'preview') {
    toast('预览模式下不可编辑', 'warning')
    return
  }
  const command = FORMAT_COMMANDS[key]
  if (!command) return
  command(view)
  view.focus()
}

/** 设置标题级别。 */
function runHeading(level) {
  const view = editorView.value
  if (!view) return
  setHeading(view, level)
  view.focus()
}

/** 撤销。 */
function undo() {
  const view = editorView.value
  if (!view) return
  if (!history.undo(view)) toast('没有可撤销的操作', 'info', 1400)
  syncState(view)
  view.focus()
}

/** 重做。 */
function redo() {
  const view = editorView.value
  if (!view) return
  if (!history.redo(view)) toast('没有可重做的操作', 'info', 1400)
  syncState(view)
  view.focus()
}

/**
 * 载入文档。
 * keepScroll 为 true 时不把滚动位置归零——分离窗口还原、草稿恢复这类场景
 * 需要随后自己定位，默认的「回到顶部」会把刚设好的位置覆盖掉。
 */
function loadDocument({ text, path = '', encoding = 'utf-8', title = '', keepScroll = false }) {
  filePath.value = path
  fileEncoding.value = encoding
  savedOnce.value = Boolean(path)
  // 换文档时先解除 Notion 关联，避免新内容保存时覆盖上一个页面；
  // 从 Notion 打开时由调用方在本函数之后重新绑定。
  notionPage.value = null
  eol.value = text.includes('\r\n') ? 'CRLF' : 'LF'
  source.value = text
  docTitle.value = title || documentTitle(text, '未命名')
  dirty.value = false
  const view = editorView.value
  if (view) {
    // setState 会整份替换文档与扩展，不能再先 dispatch，否则装饰插件会被重复挂载。
    view.setState(buildState(text))
    history.clear()
    undoable.value = false
    redoable.value = false
    view.focus()
  }
  nextTick(() => {
    if (!keepScroll) editorView.value?.scrollDOM.scrollTo({ top: 0 })
    updateSubtitle()
  })
}

/** 读取文件并展示。 */
async function openPath(path) {
  if (!path) return
  if (!isAbsolutePath(path)) {
    toast('只支持绝对路径', 'warning')
    return
  }
  loading.value = true
  try {
    const result = await readTextFile(props.api, path)
    if (!result.ok) {
      showError(`无法打开 ${baseName(path)}`, describeFileError(result.code, result.message))
      return
    }
    loadDocument({ text: result.text, path, encoding: result.encoding })
    toast(`已打开 ${baseName(path)}`, 'success')
    // 打开即记录草稿，便于下次恢复。
    flushDraft()
  } finally {
    loading.value = false
  }
}

/** 打开文件对话框。 */
async function openFile() {
  if (notionBusy.value) {
    toast('正在与 Notion 同步，请稍候', 'info', 1600)
    return
  }
  if (!props.api?.showOpenDialog) {
    toast('当前环境不支持文件对话框', 'warning')
    return
  }
  if (!(await confirmDiscard())) return
  let paths = []
  try {
    paths = await props.api.showOpenDialog({
      title: '打开 Markdown 文件',
      filters: MARKDOWN_FILTERS,
      properties: ['openFile']
    })
  } catch {
    toast('打开对话框失败', 'error')
    return
  }
  if (!paths || !paths.length) return
  await openPath(paths[0])
}

/** 新建文档。 */
async function newFile() {
  if (notionBusy.value) {
    toast('正在与 Notion 同步，请稍候', 'info', 1600)
    return
  }
  if (!(await confirmDiscard())) return
  // 先记下旧槽位：loadDocument 会清空 notionPage 与 filePath，之后就取不到了。
  const oldSlot = draftKey()
  loadDocument({ text: '', path: '', encoding: 'utf-8' })
  docTitle.value = '未命名'
  savedOnce.value = false
  // 主动新建后收起欢迎页，光标直接落在正文里。
  startedBlank.value = true
  removeDraft(props.api, oldSlot)
  nextTick(() => editorView.value?.focus())
  toast('已新建空白文档', 'success')
}

/**
 * 修改文档标题。
 *
 * 两种文档的「标题」含义不同：
 * - 关联了 Notion 页面的文档，标题就是这个页面名，改完要在保存时写回 Notion；
 * - 本地文件或未命名文档，标题来自正文，所以改写正文首个 H1（文件名不动）。
 */
async function renameDocument(title) {
  const next = String(title || '').replace(/\s+/g, ' ').trim()
  if (!next) return
  if (notionPage.value) {
    if (next === notionPage.value.title) return
    // 只改本地关联，等用户保存时统一回写，避免一次点击就发网络请求。
    notionPage.value = { ...notionPage.value, title: next }
    docTitle.value = next
    dirty.value = true
    scheduleDraft()
    updateSubtitle()
    toast(`标题已改为「${next}」，保存后写回 Notion`, 'success', 2000)
    return
  }
  const result = applyDocumentTitle(source.value, next)
  if (result.text === source.value) return
  const view = editorView.value
  if (view) {
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: result.text },
      selection: { anchor: result.to }
    })
    view.focus()
  } else {
    source.value = result.text
    dirty.value = true
  }
  if (!filePath.value) docTitle.value = next
  toast('标题已更新', 'success', 1600)
}

/** 保存。返回是否成功。
 * 从 Notion 打开的文档没有本地路径，保存语义应当是回写 Notion，而不是弹本地另存为。
 */
async function saveFile() {
  if (!editable.value) {
    toast('预览模式下不可保存', 'warning')
    return false
  }
  if (!filePath.value && notionPage.value) {
    saving.value = true
    try {
      return await notionSync()
    } finally {
      saving.value = false
    }
  }
  if (!filePath.value) return saveFileAs()
  return writeCurrent(filePath.value)
}

/** 另存为。 */
async function saveFileAs() {
  if (!props.api?.showSaveDialog) {
    toast('当前环境不支持保存对话框', 'warning')
    return false
  }
  if (!props.api?.file?.write) {
    toast('当前环境不支持写入文件', 'warning')
    return false
  }
  const suggested = filePath.value || `${(displayTitle.value || '未命名').replace(/[\\/:*?"<>|]/g, '_')}.md`
  let target = ''
  try {
    target = await props.api.showSaveDialog({
      title: '保存 Markdown 文件',
      defaultPath: suggested,
      filters: MARKDOWN_FILTERS
    })
  } catch {
    toast('保存对话框失败', 'error')
    return false
  }
  if (!target) return false
  return writeCurrent(target)
}

/** 写入指定路径。 */
async function writeCurrent(path) {
  saving.value = true
  try {
    // CodeMirror 内部统一用 LF；保存时按打开时的换行符还原，避免静默改写文件。
    const text = eol.value === 'CRLF' ? source.value.replace(/\r?\n/g, '\r\n') : source.value
    const result = await writeTextFile(props.api, path, text, fileEncoding.value)
    if (!result.ok) {
      showError(`无法保存 ${baseName(path)}`, describeFileError(result.code, result.message))
      return false
    }
    const changedPath = path !== filePath.value
    // 换过路径时旧槽位的草稿也要清掉，否则会在欢迎页留一条重复记录。
    const previousSlot = draftKey()
    filePath.value = result.path || path
    dirty.value = false
    savedOnce.value = true
    // 保存成功后清掉临时草稿，文件本身已是最新内容。
    removeDraft(props.api, previousSlot)
    if (previousSlot !== draftKey()) removeDraft(props.api, draftKey())
    updateSubtitle()
    toast(changedPath ? `已保存到 ${baseName(path)}` : '已保存', 'success')
    // 文档关联了 Notion 页面时，保存后自动回写，避免两份内容分叉。
    if (notionPage.value && notionAccounts.value.length) {
      notionSync()
    }
    return true
  } finally {
    saving.value = false
  }
}

/** 导出 HTML。 */
async function exportHtml() {
  if (!props.api?.showSaveDialog || !props.api?.file?.write) {
    toast('当前环境不支持导出', 'warning')
    return
  }
  const suggested = `${(displayTitle.value || '未命名').replace(/[\\/:*?"<>|]/g, '_')}.html`
  let target = ''
  try {
    target = await props.api.showSaveDialog({
      title: '导出 HTML',
      defaultPath: suggested,
      filters: [{ name: 'HTML', extensions: ['html'] }]
    })
  } catch {
    return
  }
  if (!target) return
  const html = renderHtmlDocument(source.value, displayTitle.value)
  const bytes = new TextEncoder().encode(html)
  const result = await props.api.file.write({ path: target, data: bytes.buffer, mimeType: 'text/html' })
  if (result?.ok) {
    toast('已导出 HTML', 'success')
    props.api.file.reveal?.(result.path || target)
  } else {
    showError('导出失败', describeFileError(result?.code, result?.message))
  }
}

/** 复制 Markdown 源文到剪贴板。 */
async function copyMarkdown() {
  try {
    if (props.api?.copyText) {
      await props.api.copyText(source.value)
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(source.value)
    } else {
      toast('当前环境不支持剪贴板', 'warning')
      return
    }
    toast('Markdown 已复制', 'success')
  } catch {
    toast('复制失败', 'error')
  }
}

/** 读取选中的纯文本。 */
function selectedText() {
  const view = editorView.value
  if (!view) return ''
  const range = view.state.selection.main
  return view.state.doc.sliceString(range.from, range.to)
}

/** 在光标处插入文本。 */
function insertAtCursor(text) {
  const view = editorView.value
  if (!view) return
  const range = view.state.selection.main
  view.dispatch({
    changes: { from: range.from, to: range.to, insert: text },
    selection: { anchor: range.from + text.length }
  })
  view.focus()
}

/** 删除选区；没有选区时删除光标所在行。 */
function deleteSelectionOrLine() {
  const view = editorView.value
  if (!view) return
  const range = view.state.selection.main
  if (!range.empty) {
    view.dispatch({ changes: { from: range.from, to: range.to } })
    return
  }
  const line = view.state.doc.lineAt(range.head)
  const from = line.from
  const to = line.to < view.state.doc.length ? line.to + 1 : line.to
  view.dispatch({ changes: { from, to } })
}

/** 读取剪贴板文本。 */
async function readClipboard() {
  const api = props.api
  if (api?.readClipboardText) {
    try {
      return (await api.readClipboardText()) || ''
    } catch {
      return ''
    }
  }
  try {
    return (await navigator.clipboard?.readText?.()) || ''
  } catch {
    return ''
  }
}

/** 写入剪贴板。 */
async function writeClipboard(text) {
  const api = props.api
  if (api?.copyText) {
    try {
      await api.copyText(text)
      return true
    } catch {
      /* 继续尝试浏览器接口。 */
    }
  }
  try {
    await navigator.clipboard?.writeText?.(text)
    return true
  } catch {
    return false
  }
}

/**
 * 右键是否落在可编辑区域。
 *
 * 菜单只对正文有意义：工具栏、大纲、状态栏、弹层里的右键交还给宿主默认行为。
 * 之前监听挂在根节点上且无条件 preventDefault，导致插件内任何地方右键
 * 都会弹出同一个编辑菜单，连「复制」这类宿主菜单也被吞掉。
 */
function isEditableContext(target) {
  if (!target?.closest) return false
  // 只认编辑器本体（含代码块、表格 widget）。
  // 预览区不可编辑，交给宿主原生菜单，用户直接「复制」更顺手；
  // 工具栏、大纲、状态栏、弹层同理。
  return Boolean(target.closest('.cm-editor'))
}

/**
 * 进入 / 退出忙碌态。
 * 用计数器而不是布尔值：打开页面时可能同时有「读页面」和「读块树」两条请求，
 * 任一结束就解锁会让另一条还在飞的时候编辑器被放出来。
 */
let busyDepth = 0

/** 开始一次写满整篇的操作，返回用于收尾的释放函数。 */
function beginNotionBusy(message) {
  busyDepth += 1
  notionBusyText.value = message
  notionBusy.value = true
  // 遮罩只是视觉兜底；真正阻止输入靠 CodeMirror 的 readOnly。
  editorView.value?.dispatch({
    effects: readonlyCompartment.reconfigure(EditorState.readOnly.of(true))
  })
  return () => {
    busyDepth = Math.max(0, busyDepth - 1)
    if (busyDepth > 0) return
    notionBusy.value = false
    notionBusyText.value = ''
    // 预览模式本来就只读，解锁时不要把它改回可编辑。
    editorView.value?.dispatch({
      effects: readonlyCompartment.reconfigure(EditorState.readOnly.of(mode.value === 'preview'))
    })
  }
}

/** 打开右键菜单。 */
function openContextMenu(event) {
  if (!isEditableContext(event.target)) {
    // 不拦截：让宿主的原生右键菜单接管。
    contextMenu.visible = false
    return
  }
  event.preventDefault()
  const view = editorView.value
  const target = event.target
  const inTableCell = Boolean(target?.closest?.('.cm-td'))
  const range = view?.state.selection.main
  // contextmenu 事件触发时浏览器可能已收起原生选区，
  // 因此优先用 mousedown 阶段记录的快照判断「是否有选中内容」。
  const snapshot = selectionSnapshot
  const snapshotAlive =
    snapshot && snapshot.from !== snapshot.to && snapshot.doc === view?.state.doc
  contextMenu.x = event.clientX
  contextMenu.y = event.clientY
  contextMenu.inTable = inTableCell
  contextMenu.hasSelection =
    Boolean(snapshotAlive) ||
    Boolean(range && !range.empty) ||
    Boolean(window.getSelection()?.toString().trim())
  contextMenu.readonly = !editable.value
  contextMenu.canPaste = Boolean(props.api?.readClipboardText || navigator.clipboard?.readText)
  contextMenu.visible = true
}

/** 右键按下瞬间的选区快照，用于判断菜单项是否可用。 */
let selectionSnapshot = null

/**
 * 记录选区：右键 mousedown 早于 contextmenu，此时选区通常还在。
 * 若此刻已经是空选区，说明浏览器在按下前收起了选区，快照置空即可，
 * 由 openContextMenu 回退到实时判断。
 */
function captureSelectionForMenu(event) {
  if (event.button !== 2) return
  // 编辑器外的右键不弹菜单，也就不需要选区快照。
  if (!isEditableContext(event.target)) return
  const view = editorView.value
  if (!view) return
  const main = view.state.selection.main
  selectionSnapshot = {
    from: main.from,
    to: main.to,
    doc: view.state.doc
  }
}

/** 关闭右键菜单。 */
function closeContextMenu() {
  contextMenu.visible = false
}

/** 执行右键菜单动作。 */
async function runContextAction(key) {
  const view = editorView.value
  if (!view && !key.startsWith('table-')) return

  // 表格结构操作。
  if (key.startsWith('table-')) {
    const map = {
      'table-row-above': () => insertRow(view, 'above'),
      'table-row-below': () => insertRow(view, 'below'),
      'table-col-left': () => insertColumn(view, 'left'),
      'table-col-right': () => insertColumn(view, 'right'),
      'table-row-delete': () => deleteRow(view),
      'table-col-delete': () => deleteColumn(view),
      'table-align-left': () => setColumnAlign(view, 'left'),
      'table-align-center': () => setColumnAlign(view, 'center'),
      'table-align-right': () => setColumnAlign(view, 'right')
    }
    if (key === 'table') {
      insertTable(view)
      return
    }
    const action = map[key]
    const done = action?.()
    if (!done) toast('请先把光标放进表格单元格', 'warning', 2000)
    else view.focus()
    return
  }

  // 标题。
  if (key.startsWith('heading-')) {
    const level = Number(key.slice('heading-'.length))
    setHeading(view, level)
    view.focus()
    return
  }

  switch (key) {
    case 'cut': {
      const text = selectedText()
      if (!text) return
      await writeClipboard(text)
      view.dispatch({ changes: { from: view.state.selection.main.from, to: view.state.selection.main.to } })
      view.focus()
      return
    }
    case 'copy': {
      const text = selectedText()
      if (!text) return
      if (await writeClipboard(text)) toast('已复制', 'success', 1400)
      return
    }
    case 'paste': {
      const text = await readClipboard()
      if (!text) {
        toast('剪贴板为空', 'info', 1600)
        return
      }
      insertAtCursor(text)
      return
    }
    case 'paste-plain': {
      const text = await readClipboard()
      if (!text) return
      insertAtCursor(text)
      return
    }
    case 'delete':
      deleteSelectionOrLine()
      view.focus()
      return
    case 'copy-as': {
      const text = selectedText() || source.value
      if (await writeClipboard(text)) toast('已复制 Markdown', 'success', 1600)
      return
    }
    case 'codeblock':
      insertCodeBlock(view)
      view.focus()
      return
    case 'hr':
      insertHr(view)
      view.focus()
      return
    case 'image':
      insertImage(view)
      view.focus()
      return
    default:
      // 其余交给统一的格式命令。
      runFormat(key)
  }
}

/* ---------------- Notion 集成（多账户） ---------------- */

/** 构造 Notion 客户端；账户不存在时返回 null。 */
function notionClient(accountId = notionActiveId.value) {
  const account = notionAccounts.value.find((item) => item.id === accountId)
  if (!account?.token) return null
  return createNotionClient({
    api: props.api,
    getToken: () => account.token
  })
}

/** 把 Notion 错误转成可读文案。 */
function describeNotionError(error) {
  const code = error?.code || NOTION_ERROR.UNKNOWN
  const base = ERROR_TEXT[code] || ERROR_TEXT.UNKNOWN
  // 404 在 Notion 里多数是「页面没共享给集成」，把这条提示补上。
  if (code === NOTION_ERROR.NOT_FOUND) {
    return `${base}（也可能没有把页面共享给该集成）`
  }
  return error?.message && error.message !== base ? `${base}：${error.message}` : base
}

/** 刷新账户列表与激活账户。 */
function refreshAccounts() {
  notionAccounts.value = loadAccounts(props.api)
  const active = getActiveAccountId(props.api)
  notionActiveId.value = active || notionAccounts.value[0]?.id || ''
  notionRecent.value = notionActiveId.value ? loadRecent(props.api, notionActiveId.value) : []
}

/** 抽屉展开时按需拉取全部页面，收起只记状态。 */
function onNotionDrawerToggle(open) {
  if (!open) return
  // 抽屉展示的是账户下的全部页面，弹层里搜索过的结果不能带过来。
  if (notionQuery.value) {
    notionCursor.value = null
    notionHasMore.value = false
    notionSearch({ query: '' })
    return
  }
  // 已经有页面时不重复请求，用户可以用「加载更多」继续翻页。
  if (notionPages.value.length || notionLoading.value) return
  notionSearch({ query: '' })
}

/** 打开 Notion 管理弹层。 */
function openNotion() {
  notionError.value = ''
  notionOpen.value = true
  if (notionAccounts.value.length && !notionPages.value.length) {
    notionSearch({ query: '' })
  }
}

/** 添加一个账户并验证令牌。 */
async function saveNotionToken(payload) {
  const value = String(payload?.token || '').trim()
  if (!value) {
    notionError.value = '请先填写集成令牌'
    return
  }
  notionLoading.value = true
  notionError.value = ''
  try {
    // 同一个令牌重复连接时直接切过去，不再存一条重复记录。
    const existing = notionAccounts.value.find((item) => item.token === value)
    if (existing) {
      switchNotionAccount(existing.id)
      toast(`「${existing.label}」已连接`, 'info')
      return
    }
    // 先验证令牌可用并取回 bot 名称，成功后再落盘，避免存下无效令牌。
    const probe = createNotionClient({ api: props.api, getToken: () => value })
    const bot = await getBotUser(probe)
    // 用户没填名称时用 bot 名，再退回工作区名。
    const label = String(payload?.label || '').trim() || bot.name || bot.workspace
    const added = addAccount(props.api, {
      token: value,
      label,
      botName: bot.name,
      workspace: bot.workspace
    })
    if (!added) {
      notionError.value = `最多只能连接 ${MAX_ACCOUNTS} 个账户，或这个令牌已经连接过了`
      return
    }
    // 新账户成为当前账户，已有页面列表随之失效。
    notionActiveId.value = added.id
    setActiveAccountId(props.api, added.id)
    notionPages.value = []
    notionCursor.value = null
    notionHasMore.value = false
    refreshAccounts()
    toast(`已连接「${added.label}」`, 'success')
    await notionSearch({ query: '' })
  } catch (error) {
    notionError.value = describeNotionError(error)
  } finally {
    notionLoading.value = false
  }
}

/** 断开一个账户。 */
function removeNotionAccount(accountId) {
  const account = notionAccounts.value.find((item) => item.id === accountId)
  if (!account) return
  removeAccount(props.api, accountId)
  // 关联到该账户的文档解除关联，避免保存时回写到已断开的账户。
  if (notionPage.value?.accountId === accountId) notionPage.value = null
  refreshAccounts()
  notionPages.value = []
  notionError.value = ''
  toast(`已断开「${account.label}」`, 'info')
  if (notionActiveId.value) notionSearch({ query: '' })
}

/** 切换激活账户。 */
function switchNotionAccount(accountId) {
  if (!accountId || accountId === notionActiveId.value) return
  notionActiveId.value = accountId
  setActiveAccountId(props.api, accountId)
  notionRecent.value = loadRecent(props.api, accountId)
  notionPages.value = []
  notionCursor.value = null
  notionHasMore.value = false
  notionQuery.value = ''
  notionError.value = ''
  notionSearch({ query: '' })
}

/** 搜索 / 列出当前账户的页面；append 为 true 时追加下一页。 */
async function notionSearch({ query = '', append = false } = {}) {
  const client = notionClient()
  if (!client) return
  // 请求序号：切换账户或重新搜索时，过期响应不再写回，避免串账户。
  const ticket = ++notionTicket
  notionLoading.value = true
  notionError.value = ''
  notionQuery.value = String(query || '').trim()
  try {
    const result = await searchPages(client, {
      query: notionQuery.value,
      pageSize: 50,
      startCursor: append ? notionCursor.value : null
    })
    if (ticket !== notionTicket) return
    notionPages.value = append ? [...notionPages.value, ...result.pages] : result.pages
    notionCursor.value = result.nextCursor
    notionHasMore.value = result.hasMore
  } catch (error) {
    if (ticket !== notionTicket) return
    if (!append) notionPages.value = []
    notionHasMore.value = false
    notionError.value = describeNotionError(error)
  } finally {
    if (ticket === notionTicket) notionLoading.value = false
  }
}

/** 加载下一页。 */
function notionLoadMore() {
  if (!notionHasMore.value || notionLoading.value) return
  notionSearch({ query: notionQuery.value, append: true })
}

/** 重新拉取页面列表：回到第一页，App 里的搜索词与弹层输入框保持一致。 */
function notionRefresh({ query = notionQuery.value } = {}) {
  if (notionLoading.value) return
  notionCursor.value = null
  notionHasMore.value = false
  notionSearch({ query })
}

/** 从 Notion 打开页面，替换当前编辑内容。 */
async function notionOpenPage(page) {
  const client = notionClient()
  if (!client || !page) return
  if (!(await confirmDiscard())) return
  notionLoading.value = true
  notionError.value = ''
  const release = beginNotionBusy('正在从 Notion 加载…')
  try {
    const doc = await getPageMarkdown(client, page.id)
    loadDocument({ text: doc.markdown || '', path: '', encoding: 'utf-8', title: doc.title })
    notionPage.value = {
      id: doc.id,
      title: doc.title,
      url: doc.url,
      accountId: notionActiveId.value
    }
    dirty.value = false
    saveRecent(props.api, notionActiveId.value, {
      id: doc.id,
      title: doc.title,
      url: doc.url,
      icon: page.icon || ''
    })
    notionRecent.value = loadRecent(props.api, notionActiveId.value)
    notionOpen.value = false
    // 从抽屉打开时收起，避免面板盖住刚载入的内容。
    notionDrawer.value?.close()
    toast(`已打开「${doc.title || '未命名'}」`, 'success')
    updateSubtitle()
  } catch (error) {
    notionError.value = describeNotionError(error)
  } finally {
    release()
    notionLoading.value = false
  }
}

/** 新建 Notion 页面，把当前文档推上去。 */
async function notionCreatePage() {
  const client = notionClient()
  if (!client) return
  const title = displayTitle.value || '未命名'
  notionLoading.value = true
  notionError.value = ''
  const release = beginNotionBusy('正在创建 Notion 页面…')
  try {
    const blocks = markdownToBlocks(source.value)
    const page = await createPage(client, { parentId: '', title, children: blocks })
    notionPage.value = {
      id: page.id,
      title: page.title,
      url: page.url,
      accountId: notionActiveId.value
    }
    saveRecent(props.api, notionActiveId.value, {
      id: page.id,
      title: page.title,
      url: page.url
    })
    notionRecent.value = loadRecent(props.api, notionActiveId.value)
    notionOpen.value = false
    dirty.value = false
    toast(`已在 Notion 新建「${title}」`, 'success')
    updateSubtitle()
  } catch (error) {
    // 新建需要父页面，没配置时给出明确指引。
    notionError.value =
      error?.code === NOTION_ERROR.INVALID
        ? '新建页面需要在设置里指定父页面，或先把页面共享给集成'
        : describeNotionError(error)
  } finally {
    release()
    notionLoading.value = false
  }
}

/** 把当前文档回写到已关联的 Notion 页面。
 * 任何一条失败路径都必须给出提示：静默返回会让保存按钮看起来「点了没反应」。
 */
async function notionSync() {
  const target = notionPage.value
  if (!target) {
    toast('当前文档没有关联 Notion 页面', 'warning')
    return false
  }
  if (notionSyncing.value) {
    toast('正在同步到 Notion，请稍候', 'info', 1500)
    return false
  }
  notionSyncing.value = true
  // 锁住编辑器前先取快照：回写期间不允许再改，写的必须是按下保存那一刻的内容。
  const snapshotText = source.value
  const snapshotTitle = displayTitle.value || '未命名'
  const release = beginNotionBusy('正在保存到 Notion…')
  try {
    // 构造客户端可能抛错（宿主没有 network:fetch 能力），必须在 try 内。
    const client = notionClient(target.accountId || notionActiveId.value)
    if (!client) {
      showError('同步到 Notion 失败', '找不到可用的 Notion 账户令牌，请在 Notion 面板重新连接账户')
      return false
    }
    const title = snapshotTitle
    await updatePageTitle(client, target.id, title)
    // 增量回写：先读回 Notion 上的块树，只改用户真正动过的块。
    // 整页删光重写会丢掉 Markdown 表达不了的块（子页面、callout、toggle、公式等）。
    const current = await getBlockTree(client, target.id)
    const ops = diffBlocks(current, markdownToBlocks(snapshotText), snapshotText)
    const result = await applyBlockEdits(client, target.id, ops)
    target.title = title
    saveRecent(props.api, target.accountId || notionActiveId.value, { ...target })
    notionRecent.value = loadRecent(props.api, target.accountId || notionActiveId.value)
    // 内容已经写进 Notion，本地不再有未保存修改。
    dirty.value = false
    docTitle.value = title
    removeDraft(props.api, draftKey())
    updateSubtitle()
    // 有块因为无法映射而原样保留时说清楚，避免用户以为整篇都写回去了。
    toast(
      result.preserved > 0
        ? `已保存到 Notion（${result.preserved} 个块原样保留）`
        : '已保存到 Notion',
      'success'
    )
    return true
  } catch (error) {
    showError('同步到 Notion 失败', describeNotionError(error))
    return false
  } finally {
    release()
    notionSyncing.value = false
  }
}

/** 把 Notion 页面移入回收站。 */
async function notionTrashPage(page) {
  const client = notionClient()
  if (!client || !page) return
  notionLoading.value = true
  notionError.value = ''
  try {
    await trashPage(client, page.id)
    removeRecent(props.api, notionActiveId.value, page.id)
    notionRecent.value = loadRecent(props.api, notionActiveId.value)
    notionPages.value = notionPages.value.filter((item) => item.id !== page.id)
    if (notionPage.value?.id === page.id) notionPage.value = null
    toast(`已把「${page.title}」移入 Notion 回收站`, 'success')
  } catch (error) {
    notionError.value = describeNotionError(error)
  } finally {
    notionLoading.value = false
  }
}

/** 仅从最近记录里移除。 */
function notionDeleteRecent(page) {
  removeRecent(props.api, notionActiveId.value, page?.id)
  notionRecent.value = loadRecent(props.api, notionActiveId.value)
}

/** 未保存确认。 */
function confirmDiscard() {
  if (!dirty.value || !source.value.trim()) return Promise.resolve(true)
  return new Promise((resolve) => {
    confirmState.value = {
      title: '放弃未保存的修改？',
      body: `“${displayTitle.value}”有尚未写入文件的修改。继续操作会丢失这些内容。`,
      confirmLabel: '放弃修改',
      cancelLabel: '返回编辑',
      danger: true,
      resolve
    }
  })
}

/** 结束确认。 */
function settleConfirm(result) {
  const pending = confirmState.value
  confirmState.value = null
  pending?.resolve?.(result)
}

/** 拖放：进入。 */
function onDragOver(event) {
  if (!event.dataTransfer?.types?.includes('Files')) return
  event.preventDefault()
  dragActive.value = true
  event.dataTransfer.dropEffect = 'copy'
}

/** 拖放：离开。 */
function onDragLeave(event) {
  if (event.currentTarget?.contains?.(event.relatedTarget)) return
  dragActive.value = false
}

/** 拖放：放下文件。 */
async function onDrop(event) {
  dragActive.value = false
  const files = Array.from(event.dataTransfer?.files || [])
  if (!files.length) return
  event.preventDefault()
  const api = props.api
  if (!api?.getPathForFile) {
    toast('当前环境不支持拖入文件', 'warning')
    return
  }
  const paths = files.map((file) => api.getPathForFile(file)).filter(Boolean)
  if (!paths.length) {
    toast('无法读取拖入文件的路径', 'warning')
    return
  }
  const path = paths[0]
  const extension = extName(path)
  if (!['.md', '.markdown', '.mdown', '.mkd', '.mdx', '.txt'].includes(extension)) {
    // 非 Markdown 文件按图片处理：插入到文档。
    await insertImageFile(path)
    return
  }
  if (!(await confirmDiscard())) return
  await openPath(path)
}

/** 把图片文件写入文档同目录的 assets 并插入引用。 */
async function insertImageFile(path) {
  const view = editorView.value
  if (!view) return
  if (props.api?.file?.grant) {
    await grantPaths(props.api, [path])
  }
  // 已保存的文档：复制到 assets 并写相对路径。
  if (filePath.value && props.api?.file?.write) {
    const directory = dirName(filePath.value)
    const name = `${Date.now().toString(36)}-${baseName(path)}`
    const target = joinPath(joinPath(directory, 'assets'), name)
    const granted = await grantPaths(props.api, [target])
    if (granted.ok) {
      const blob = await readImageBytes(path)
      if (blob) {
        const written = await props.api.file.write({
          path: target,
          data: blob,
          mimeType: guessMime(name)
        })
        if (written?.ok) {
          insertAtCursor(`![${baseName(path).replace(/\.[^.]+$/, '')}](assets/${name})`)
          toast('图片已复制到 assets', 'success')
          return
        }
      }
    }
  }
  // 退化为绝对路径：区分「文档未保存」与「写入 assets 失败」，避免误导。
  insertAtCursor(`![](${path.replace(/\\/g, '/')})`)
  if (!filePath.value) {
    toast('图片已插入（文档未保存，使用绝对路径）', 'info', 3000)
  } else {
    toast('无法写入 assets，已按绝对路径插入', 'warning', 3000)
  }
}

/** 读取图片字节。 */
async function readImageBytes(path) {
  const api = props.api
  if (!api?.file?.read) return null
  const chunks = []
  let offset = 0
  for (;;) {
    const chunk = await api.file.read({ path, offset, length: 8 * 1024 * 1024 })
    if (!chunk?.ok) return null
    if (chunk.data?.byteLength) {
      chunks.push(new Uint8Array(chunk.data))
      offset += chunk.data.byteLength
    }
    if (chunk.eof || !chunk.data?.byteLength) break
  }
  const total = chunks.reduce((sum, item) => sum + item.byteLength, 0)
  const merged = new Uint8Array(total)
  let position = 0
  for (const chunk of chunks) {
    merged.set(chunk, position)
    position += chunk.byteLength
  }
  return merged.buffer
}

/** 按扩展名猜 MIME。 */
function guessMime(name) {
  const extension = extName(name)
  return (
    {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.bmp': 'image/bmp',
      '.ico': 'image/x-icon'
    }[extension] || 'application/octet-stream'
  )
}

/** 粘贴图片：从剪贴板读取图片并同样落盘。 */
async function handlePaste(event) {
  const items = Array.from(event.clipboardData?.items || [])
  const imageItem = items.find((item) => item.type.startsWith('image/'))
  if (!imageItem) return
  event.preventDefault()
  const file = imageItem.getAsFile()
  if (!file) return
  if (!filePath.value || !props.api?.file?.write) {
    toast('请先保存文档，再粘贴图片', 'warning', 3000)
    return
  }
  const directory = dirName(filePath.value)
  const extension = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp' }[file.type] || '.png'
  const name = `paste-${Date.now().toString(36)}${extension}`
  const target = joinPath(joinPath(directory, 'assets'), name)
  const granted = await grantPaths(props.api, [target])
  if (!granted.ok) {
    toast('无法写入图片目录', 'warning')
    return
  }
  const buffer = await file.arrayBuffer()
  const written = await props.api.file.write({ path: target, data: buffer, mimeType: file.type })
  if (written?.ok) {
    insertAtCursor(`![](${`assets/${name}`})`)
    toast('图片已保存到 assets', 'success')
  } else {
    showError('图片保存失败', describeFileError(written?.code, written?.message))
  }
}

/** 查找输入组件引用。 */
const findInput = ref(null)
/** 当前查找选项。 */
let searchOptions = { query: '', caseSensitive: false, regex: false, current: 0 }

/** 打开查找条。 */
function openFind() {
  findOpen.value = true
  nextTick(() => findInput.value?.focusInput())
}

/** 关闭查找。 */
function closeFind() {
  findOpen.value = false
  findCount.value = 0
  findIndex.value = 0
  searchOptions = { query: '', caseSensitive: false, regex: false, current: 0 }
  editorView.value?.dispatch({ effects: setSearchEffect.of(searchOptions) })
  editorView.value?.focus()
}

/** 把查找状态写入编辑器，刷新高亮。 */
function applySearch(options) {
  searchOptions = options
  findCount.value = options.count || 0
  findIndex.value = options.count ? options.current + 1 : 0
  editorView.value?.dispatch({ effects: setSearchEffect.of({ ...options }) })
}

/** 执行查找：从光标位置之后找第一个命中。 */
function runSearch({ query, caseSensitive, regex }) {
  const view = editorView.value
  if (!view) return
  if (!query) {
    applySearch({ query: '', caseSensitive, regex, current: 0, count: 0 })
    return
  }
  const matches = findMatches(view.state.doc.toString(), { query, caseSensitive, regex })
  if (!matches.length) {
    applySearch({ query, caseSensitive, regex, current: 0, count: 0 })
    toast('没有找到匹配内容', 'info', 1600)
    return
  }
  // 定位到光标之后的第一个命中，找不到则回到第一个。
  const head = view.state.selection.main.head
  let index = matches.findIndex((item) => item.from >= head)
  if (index < 0) index = 0
  applySearch({ query, caseSensitive, regex, current: index, count: matches.length })
  const target = matches[index]
  view.dispatch({
    selection: { anchor: target.from, head: target.to },
    effects: EditorView.scrollIntoView(target.from, { y: 'center' })
  })
}

/** 下一个命中：当前序号是 1-based，转 0-based 后 +1。 */
function findNext() {
  jumpToMatch(findIndex.value)
}

/** 上一个命中：0-based 当前序号 -1，回绕由 jumpToMatch 处理。 */
function findPrev() {
  jumpToMatch(findIndex.value - 2)
}

/**
 * 跳到第 index 个命中（0-based），并处理越界回绕。
 * 参数使用 0-based，内部转换成展示用的 1-based。
 */
function jumpToMatch(index) {
  const view = editorView.value
  if (!view || !searchOptions.query || !findCount.value) return
  const total = findCount.value
  const normalized = ((index % total) + total) % total
  const matches = findMatches(view.state.doc.toString(), searchOptions)
  const target = matches[normalized]
  if (!target) return
  applySearch({ ...searchOptions, current: normalized, count: total })
  view.dispatch({
    selection: { anchor: target.from, head: target.to },
    effects: EditorView.scrollIntoView(target.from, { y: 'center' })
  })
}

/** 替换当前。 */
function replaceCurrent({ query, replacement, caseSensitive, regex }) {
  const view = editorView.value
  if (!view || !query) return
  const range = view.state.selection.main
  const selected = view.state.doc.sliceString(range.from, range.to)
  const matches = matchesSelection(selected, query, caseSensitive, regex)
  if (!matches) {
    findNext()
    return
  }
  let insert = replacement
  if (regex) {
    try {
      insert = selected.replace(new RegExp(query, caseSensitive ? 'g' : 'gi'), replacement)
    } catch {
      toast('正则表达式无效', 'error')
      return
    }
  }
  view.dispatch({ changes: { from: range.from, to: range.to, insert } })
  runSearch({ query, caseSensitive, regex })
}

/** 全部替换。 */
function replaceAll({ query, replacement, caseSensitive, regex }) {
  const view = editorView.value
  if (!view || !query) return
  let pattern
  try {
    pattern = new RegExp(regex ? query : escapeRegExpText(query), caseSensitive ? 'g' : 'gi')
  } catch {
    toast('正则表达式无效', 'error')
    return
  }
  const text = view.state.doc.toString()
  const next = text.replace(pattern, regex ? replacement : () => replacement)
  const count = (text.match(pattern) || []).length
  if (!count) {
    toast('没有可替换的内容', 'info')
    return
  }
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: next }
  })
  runSearch({ query, caseSensitive, regex })
  toast(`已替换 ${count} 处`, 'success')
}

/** 判断选中文本是否匹配查找词。 */
function matchesSelection(selected, query, caseSensitive, regex) {
  if (!selected) return false
  try {
    if (regex) return new RegExp(`^(?:${query})$`, caseSensitive ? '' : 'i').test(selected)
    return caseSensitive ? selected === query : selected.toLowerCase() === query.toLowerCase()
  } catch {
    return false
  }
}

/** 转义正则元字符。 */
function escapeRegExpText(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 预览区点击链接：交给系统浏览器。 */
function onPreviewClick(event) {
  const link = event.target?.closest?.('a[href]')
  if (!link) return
  event.preventDefault()
  const href = link.getAttribute('href')
  if (!href) return
  if (props.api?.shellOpenExternal && /^https?:/i.test(href)) {
    props.api.shellOpenExternal(href)
  } else if (/^https?:/i.test(href)) {
    window.open(href, '_blank', 'noreferrer')
  }
}

/** 预览区滚动同步（仅分栏）。 */
function syncPreviewScroll() {
  const view = editorView.value
  const container = previewRef.value
  if (!view || !container) return
  const max = view.scrollDOM.scrollHeight - view.scrollDOM.clientHeight
  if (max <= 0) return
  const ratio = view.scrollDOM.scrollTop / max
  const previewMax = container.scrollHeight - container.clientHeight
  container.scrollTop = previewMax * ratio
}

/** 预览容器引用。 */
const previewRef = ref(null)

/** 监听编辑器滚动，用于分栏同步。 */
let detachScrollSync = null

function attachScrollSync() {
  // 视图实例可能被 setState 复用，先解绑上一次的监听，避免重复。
  detachScrollSync?.()
  detachScrollSync = null
  const view = editorView.value
  if (!view) return
  const handler = () => {
    if (mode.value === 'split') syncPreviewScroll()
  }
  view.scrollDOM.addEventListener('scroll', handler, { passive: true })
  detachScrollSync = () => view.scrollDOM.removeEventListener('scroll', handler)
  disposers.push(() => detachScrollSync?.())
}

/** 打开示例文档。 */
function openSample() {
  loadDocument({ text: SAMPLE_DOCUMENT, path: '', encoding: 'utf-8' })
  docTitle.value = documentTitle(SAMPLE_DOCUMENT, '示例')
  dirty.value = false
  toast('已载入示例文档', 'success')
}

/** 恢复草稿。 */
function restoreDraft(draft) {
  loadDocument({ text: draft.text, path: draft.path || '', encoding: 'utf-8' })
  docTitle.value = draft.title || documentTitle(draft.text, '未命名')
  // 把 Notion 页面关联一起带回来，恢复后保存才能继续写回原页面。
  if (draft.notion?.id) {
    notionPage.value = { ...draft.notion }
    // 账户可能已经被断开；这种情况下不能再声称关联有效。
    if (!notionAccounts.value.some((item) => item.id === notionPage.value.accountId)) {
      notionPage.value = null
    }
  }
  // 草稿内容与文件可能不一致，恢复后视为未保存。
  dirty.value = Boolean(draft.path) || Boolean(draft.text)
  toast(
    notionPage.value ? `已恢复「${notionPage.value.title || '未命名'}」的草稿` : '已恢复草稿',
    'success'
  )
}

/**
 * 在独立窗口里恢复被分离的文档。
 *
 * 有本地路径就重新读盘（拿到磁盘上的最新内容），否则用随窗口带过来的文本。
 * 之后再把视图模式、Notion 关联、光标与滚动位置一并还原。
 */
async function restoreDetached(state) {
  const snapshot = state || {}
  const text = String(snapshot.text ?? '')

  // 1) 内容：优先按路径读盘。
  // 所有分支都用 keepScroll：滚动位置由第 5 步统一还原，
  // 让 loadDocument 里的「回到顶部」先跑会把用户原本的位置丢掉。
  if (snapshot.path && isAbsolutePath(snapshot.path)) {
    const result = await readTextFile(props.api, snapshot.path)
    if (result.ok) {
      loadDocument({
        text: result.text,
        path: snapshot.path,
        encoding: result.encoding,
        title: snapshot.title || '',
        keepScroll: true
      })
      // 读盘成功说明内容和磁盘一致；但快照里的文本可能比磁盘新（未保存的修改），
      // 这时以快照为准，避免用户刚写的字消失。
      if (text && text !== result.text) {
        loadDocument({
          text,
          path: snapshot.path,
          encoding: snapshot.encoding || result.encoding,
          title: snapshot.title || '',
          keepScroll: true
        })
        dirty.value = true
      }
    } else {
      // 文件读不到（被移动/无权限）时退回窗口带来的文本，至少不丢内容。
      loadDocument({
        text,
        path: '',
        encoding: snapshot.encoding || 'utf-8',
        title: snapshot.title || '',
        keepScroll: true
      })
      dirty.value = Boolean(text.trim())
    }
  } else {
    loadDocument({
      text,
      path: '',
      encoding: snapshot.encoding || 'utf-8',
      title: snapshot.title || '',
      keepScroll: true
    })
    // 内容来自窗口快照，和磁盘无关，视为有未保存修改更安全。
    dirty.value = Boolean(text.trim())
  }

  // 2) 换行符沿用原窗口的判断。
  if (snapshot.eol === 'CRLF' || snapshot.eol === 'LF') eol.value = snapshot.eol

  // 3) Notion 关联：没有它，保存会退化成「另存为本地文件」。
  if (snapshot.notion?.id) {
    const accountId = snapshot.notion.accountId
    const known = notionAccounts.value.some((item) => item.id === accountId)
    if (known) {
      notionPage.value = { ...snapshot.notion }
      dirty.value = true
    }
  }

  // 4) 视图模式。放在内容载入之后，避免被 loadDocument 的默认值覆盖。
  if (snapshot.mode && snapshot.mode !== mode.value) {
    setMode(snapshot.mode)
  }

  // 5) 光标与滚动位置。
  //
  // 这里不能只设一次：CodeMirror 在 setState / 首帧测量之后会自己校正一次滚动，
  // 那一步会把刚写进去的 scrollTop 冲掉，表现就是「光标对了、可视区域却回到顶部」。
  // 所以先把光标放好（这一步本身会滚到光标处），再在后续帧里按快照把滚动位置压回去。
  await nextTick()
  const view = editorView.value
  if (!view) return
  if (typeof snapshot.cursor === 'number') {
    const anchor = Math.min(Math.max(0, snapshot.cursor), view.state.doc.length)
    view.dispatch({ selection: { anchor } })
  }
  const targetTop = Number(snapshot.scrollTop) || 0
  if (targetTop <= 0) {
    view.scrollDOM.scrollTop = 0
    updateSubtitle()
    return
  }
  // 连续几帧确认：等 CodeMirror 的测量与自动滚动都结束后再落定。
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await nextTick()
    view.scrollDOM.scrollTop = targetTop
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  updateSubtitle()
}

/**
 * 判断一段进入文本是不是「启动器关键词」而非正文。
 *
 * 字符串指令（`features[].cmds` 里的词）命中后宿主会以 `type: 'text'` 进入插件，
 * `payload` 是搜索框原文。用户敲 `mar` 就会命中 `markdown`，此时它只是打开编辑器的口令，
 * 不是要写进文档的内容。反过来，用户从别处复制一段真正的 Markdown 文本唤出插件，
 * 那段文字通常不会和关键词有任何关系，不会被误判。
 *
 * 只认「等于关键词」或「是关键词的前缀」，不做模糊匹配：内容越接近正文越不该被丢。
 */
function isLauncherKeyword(text) {
  const value = String(text || '').trim().toLowerCase()
  if (!value) return false
  return LAUNCHER_KEYWORDS.some((word) => {
    const keyword = word.toLowerCase()
    return value === keyword || keyword.startsWith(value)
  })
}

/** 应用进入动作。 */
async function applyEnterAction(action) {
  if (!action) return
  if (action.type === 'file') {
    const path = action.files?.[0] || action.payload?.split('\n').filter(Boolean)[0]
    if (path) {
      await openPath(path)
      return
    }
  }
  if (action.type === 'img') {
    // 图片进入动作：作为图片插入当前文档。
    if (action.payload) insertAtCursor(`![](${action.payload})`)
    return
  }
  if (action.type === 'text' || action.type === 'regex' || action.type === 'over') {
    const text = action.payload || ''
    if (!text) return
    // 启动器关键词只是唤起口令，不能当正文写进文档。
    if (isLauncherKeyword(text)) return
    // payload 是已存在文件路径时优先打开文件。
    if (isAbsolutePath(text) && props.api?.file?.exists) {
      const result = await props.api.file.exists([text])
      if (result?.ok && result.exists?.[0]) {
        await openPath(text)
        return
      }
    }
    if (!source.value.trim()) {
      loadDocument({ text, path: '' })
      docTitle.value = documentTitle(text, '未命名')
      dirty.value = true
    } else {
      insertAtCursor(text)
    }
  }
}

/** 键盘快捷键：文件操作与视图切换。 */
function onKeydown(event) {
  const modifier = event.ctrlKey || event.metaKey
  if (!modifier) return
  // CodeMirror 自己的 keymap 已经处理过这个组合键（包括它调用的 preventDefault）。
  // 不跳过的话，焦点在编辑器里时 Ctrl+S 会走两遍：编辑器一次、这里一次，
  // 没有本地路径时就会弹出两个「另存为」对话框。
  if (event.defaultPrevented) return
  const key = event.key.toLowerCase()
  // Notion 传输期间锁住文件类快捷键，避免在旧内容上再开一次保存或换文档。
  if (notionBusy.value && ['s', 'o', 'n'].includes(key)) {
    event.preventDefault()
    return
  }
  if (key === 's' && event.shiftKey) {
    event.preventDefault()
    saveFileAs()
  } else if (key === 's') {
    event.preventDefault()
    saveFile()
  } else if (key === 'o') {
    event.preventDefault()
    openFile()
  } else if (key === 'n') {
    event.preventDefault()
    newFile()
  } else if (key === 'f' && !event.altKey) {
    event.preventDefault()
    openFind()
  } else if (key === 'h' && !event.shiftKey) {
    // Ctrl+Shift+H 是高亮命令，交给编辑器键位处理。
    event.preventDefault()
    findReplaceVisible.value = true
    openFind()
  } else if (key === 'p' && event.shiftKey) {
    event.preventDefault()
    setMode(mode.value === 'preview' ? 'wysiwyg' : 'preview')
  }
}

/** 窗口关闭前清理。 */
function cleanup() {
  flushDraft()
  clearTimeout(draftTimer)
  clearTimeout(toastTimer)
  clearTimeout(errorTimer)
  for (const dispose of disposers) {
    try {
      dispose()
    } catch {
      /* 忽略单个失败。 */
    }
  }
  disposers.length = 0
  editorView.value?.destroy()
  editorView.value = null
}

/** 分离窗口快照的识别前缀。宿主只接受 initialText 一个字符串字段，状态只能序列化进去。 */
const DETACH_PREFIX = 'tzmd-detach:'

/**
 * 组装「分离窗口」要带过去的完整文档状态。
 *
 * 宿主在双击标题栏把插件拆成独立窗口时，会调用这个提供者拿参数重启插件。
 * 官方 PluginDetachWindowOptions 只有 title / featureCode / initialText / width / height，
 * 能装数据的只有 initialText，所以把文档状态整体序列化成一个带前缀的字符串。
 * 不带的话新窗口只能从头初始化，表现就是「文档被重置成默认界面」。
 */
function buildDetachPayload() {
  return {
    title: displayTitle.value || 'Markdown 编辑器',
    featureCode: 'editor',
    width: 1100,
    height: 860,
    initialText:
      DETACH_PREFIX +
      JSON.stringify({
        // 有本地路径时优先带路径：新窗口读盘能拿到磁盘上的最新内容。
        path: filePath.value || '',
        text: source.value,
        title: docTitle.value || '',
        encoding: fileEncoding.value,
        eol: eol.value,
        mode: mode.value,
        // Notion 文档没有本地路径，必须把页面关联一起带过去，否则保存会退化成另存为。
        notion: notionPage.value ? { ...notionPage.value } : null,
        // 光标位置：切到独立窗口后用户希望接着刚才的地方写。
        cursor: editorView.value?.state.selection.main.head ?? 0,
        scrollTop: editorView.value?.scrollDOM.scrollTop ?? 0
      })
  }
}

/** 解析宿主传进独立窗口的快照；不是分离场景返回 null。 */
function parseDetachSnapshot(raw) {
  const value = String(raw || '')
  if (!value.startsWith(DETACH_PREFIX)) return null
  try {
    const parsed = JSON.parse(value.slice(DETACH_PREFIX.length))
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

/** 注册宿主事件。 */
function bindHostEvents() {
  const api = props.api
  if (!api) return
  // 注册分离载荷提供者：宿主每次拆分窗口时都会调用它取当前状态。
  if (typeof api.setDetachPayload === 'function') {
    api.setDetachPayload(buildDetachPayload)
  }
  if (api.onThemeChange) {
    const off = api.onThemeChange((theme) => {
      dark.value = theme === 'dark'
    })
    if (typeof off === 'function') disposers.push(off)
  }
  if (api.onPluginEnter) {
    const off = api.onPluginEnter((action) => applyEnterAction(action))
    if (typeof off === 'function') disposers.push(off)
  }
  if (api.onPluginOut) {
    const off = api.onPluginOut(() => flushDraft())
    if (typeof off === 'function') disposers.push(off)
  }
  if (api.onWindowShow) {
    const off = api.onWindowShow(() => {
      editorView.value?.focus()
    })
    if (typeof off === 'function') disposers.push(off)
  }
}

onMounted(async () => {
  syncTheme()
  watchSystemTheme()
  applyLayout()
  focusMode.value = settings.focusMode
  bindHostEvents()

  // Notion 账户与最近记录只在本机保存，启动时读回。
  refreshAccounts()

  // 主窗口给编辑器足够高度；独立窗口由宿主按自己的尺寸控制，不要再去改它。
  const isDetached = Boolean(props.api?.isDetachedWindow?.())
  if (props.api?.setExpendHeight && !isDetached) {
    try {
      await props.api.setExpendHeight(720, { minimumHeight: 480, animate: false })
    } catch {
      /* 忽略。 */
    }
  }

  recentDraft.value = latestDraft(props.api)

  // 初始内容优先级：分离快照 > 进入动作 > initialText > 最近草稿。
  // 分离快照来自宿主把插件拆成独立窗口时带过来的 initialText，
  // 必须是最高优先级：它代表「用户刚才正在看的那份文档」。
  const detachSnapshot = parseDetachSnapshot(props.initialText)
  if (detachSnapshot) {
    // 先挂编辑器：restoreDetached 内部要靠视图设置光标与滚动位置。
    mountEditor()
    await nextTick()
    attachScrollSync()
    await restoreDetached(detachSnapshot)
    updateSubtitle()
    editorView.value?.focus()
    return
  }

  // 兜底：独立窗口但没收到快照（宿主没按约定传 initialText）。
  // 此时宁可恢复最近草稿，也不要给用户一个空白欢迎页。
  if (isDetached) {
    mountEditor()
    await nextTick()
    attachScrollSync()
    if (recentDraft.value?.text) {
      restoreDraft(recentDraft.value)
      recentDraft.value = null
    }
    updateSubtitle()
    editorView.value?.focus()
    return
  }

  const enter = props.enterAction
  // initialText 与 enterAction.payload 是同一份搜索词的两条投递路径，
  // 命中启动器关键词时两者都不能当正文。
  const rawInitial = (props.initialText || '').trim()
  const initial = isLauncherKeyword(rawInitial) ? '' : rawInitial
  let initialHandled = false
  if (enter && enter.type && enter.type !== 'open') {
    await applyEnterAction(enter)
    initialHandled = true
  }
  if (!initialHandled && initial) {
    if (isAbsolutePath(initial) && props.api?.file?.exists) {
      const result = await props.api.file.exists([initial])
      if (result?.ok && result.exists?.[0]) {
        await openPath(initial)
        initialHandled = true
      }
    }
    if (!initialHandled) {
      // 进入动作或 initialText 也可能是带 CRLF 的文本，同样要记录换行符。
      eol.value = initial.includes('\r\n') ? 'CRLF' : 'LF'
      source.value = initial
      docTitle.value = documentTitle(initial, '未命名')
      dirty.value = true
      initialHandled = true
    }
  }
  if (!initialHandled) {
    mountEditor()
    await nextTick()
    attachScrollSync()
    updateSubtitle()
    return
  }

  mountEditor()
  await nextTick()
  attachScrollSync()
  updateSubtitle()
})

onBeforeUnmount(cleanup)

/** 监视视图模式：切到分栏时把预览对齐到当前编辑位置。 */
watch(mode, () => {
  if (mode.value !== 'split') return
  nextTick(() => syncPreviewScroll())
})

/** 草稿内容有变化时更新最近草稿提示。 */
watch(source, () => {
  if (recentDraft.value && source.value === recentDraft.value.text) recentDraft.value = null
})

/** 设置变化时同步副标题与保存状态。 */
watch(dirty, updateSubtitle)

/** 组件挂载后首次应用布局。 */
nextTick(applyLayout)
</script>

<template>
  <div
    ref="rootRef"
    class="tzmd"
    :class="{ 'is-dark': dark, 'is-focus': focusMode, 'is-dragging': dragActive }"
    @keydown="onKeydown"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
    @paste="handlePaste"
    @contextmenu="openContextMenu"
    @mousedown="captureSelectionForMenu"
  >
    <Toolbar
      v-show="!focusMode"
      :title="displayTitle"
      :dirty="dirty"
      :path="filePath"
      :mode="mode"
      :sidebar="sidebarOpen"
      :focus="focusMode"
      :can-undo="undoable"
      :can-redo="redoable"
      :notion-active="Boolean(notionPage)"
      @new="newFile"
      @open="openFile"
      @save="saveFile"
      @save-as="saveFileAs"
      @export-html="exportHtml"
      @copy="copyMarkdown"
      @format="runFormat"
      @heading="runHeading"
      @mode="setMode"
      @toggle-sidebar="toggleSidebar"
      @toggle-focus="toggleFocus"
      @undo="undo"
      @redo="redo"
      @find="openFind"
      @settings="settingsOpen = true"
      @notion="openNotion"
      @rename="renameDocument"
    />

    <div class="tzmd__body">
      <!--
        遮罩：Notion 在海外，读写整篇内容要好几秒。
        期间覆盖大纲与编辑区，配合 EditorState.readOnly 一起阻止输入。
      -->
      <div v-if="notionBusy" class="tzmd__busy" :aria-busy="'true'" role="status">
        <div class="tzmd__busy-card">
          <span class="tzmd__busy-spinner" aria-hidden="true"></span>
          <span class="tzmd__busy-text">{{ notionBusyText || '正在与 Notion 通信…' }}</span>
        </div>
      </div>

      <!-- 抽屉贴整个编辑区的最左侧，落在大纲面板左边；absolute 定位不参与 flex 布局。 -->
      <NotionDrawer
        ref="notionDrawer"
        :visible="notionAccounts.length > 0 && !focusMode"
        :accounts="notionAccounts"
        :active-account-id="notionActiveId"
        :pages="notionPages"
        :loading="notionLoading"
        :error="notionError"
        :has-more="notionHasMore"
        @toggle="onNotionDrawerToggle"
        @switch-account="switchNotionAccount"
        @open-page="notionOpenPage"
        @create-page="notionCreatePage"
        @manage="openNotion"
        @load-more="notionLoadMore"
        @refresh="notionRefresh()"
      />

      <OutlinePanel
        v-if="sidebarOpen && !focusMode"
        :items="outlineItems"
        :active-index="activeIndex"
        :stats="stats"
        :dirty="dirty"
        :path="filePath"
        @jump="jumpToHeading"
        @close="sidebarOpen = false"
      />

      <div class="tzmd__workspace" :class="`is-${mode}`">
        <div v-show="editorVisible" class="tzmd__editor-wrap">
          <div ref="editorHost" class="tzmd__editor"></div>
          <WelcomePane
            v-if="showWelcome"
            :recent="recentDraft"
            @new="newFile"
            @open="openFile"
            @restore="restoreDraft"
            @sample="openSample"
          />
        </div>

        <div
          v-if="mode === 'split' || mode === 'preview'"
          ref="previewRef"
          class="tzmd__preview doc-body"
          :class="{ 'is-full': mode === 'preview' }"
          @click="onPreviewClick"
        >
          <article class="markdown-body" v-html="previewHtml"></article>
        </div>
      </div>

      <FindBar
        v-if="findOpen"
        ref="findInput"
        v-model:replace-visible="findReplaceVisible"
        :match-count="findCount"
        :match-index="findIndex"
        @search="runSearch"
        @next="findNext"
        @prev="findPrev"
        @replace="replaceCurrent"
        @replace-all="replaceAll"
        @close="closeFind"
      />
    </div>

    <StatusBar
      v-show="!focusMode"
      :stats="stats"
      :line="cursor.line"
      :column="cursor.column"
      :encoding="fileEncoding"
      :eol="eol"
      :dirty="dirty"
      :path="filePath"
      :notion-title="notionPage?.title || ''"
      :mode="mode"
      :dark="dark"
      @toggle-theme="toggleTheme"
    />

    <!-- 专注模式退出按钮 -->
    <button v-if="focusMode" class="tzmd__exit-focus" type="button" title="退出专注模式" @click="toggleFocus">
      退出专注模式
    </button>

    <!-- 状态提示 -->
    <transition name="tzmd-fade">
      <div v-if="toastInfo" class="tzmd__toast" :class="`is-${toastInfo.type}`">
        {{ toastInfo.message }}
      </div>
    </transition>

    <!-- 错误条 -->
    <transition name="tzmd-fade">
      <div v-if="errorInfo" class="tzmd__error">
        <div class="tzmd__error-main">{{ errorInfo.message }}</div>
        <div v-if="errorInfo.detail" class="tzmd__error-detail">{{ errorInfo.detail }}</div>
        <button class="tzmd__error-close" type="button" @click="errorInfo = null">关闭</button>
      </div>
    </transition>

    <!-- 加载遮罩 -->
    <div v-if="loading" class="tzmd__loading">正在读取文件…</div>

    <!-- 拖放提示 -->
    <div v-if="dragActive" class="tzmd__drop">
      <div class="tzmd__drop-card">
        <strong>松开以打开</strong>
        <span>Markdown 文件会替换当前文档；图片会插入光标位置</span>
      </div>
    </div>

    <SettingsDialog
      v-if="settingsOpen"
      :settings="settings"
      @update="updateSettings"
      @close="settingsOpen = false"
    />

    <ContextMenu
      :visible="contextMenu.visible"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :context="contextMenu"
      @close="closeContextMenu"
      @action="runContextAction"
    />

    <NotionDialog
      :visible="notionOpen"
      :api="api"
      :accounts="notionAccounts"
      :active-account-id="notionActiveId"
      :pages="notionPages"
      :loading="notionLoading"
      :error="notionError"
      :recent="notionRecent"
      :has-more="notionHasMore"
      @close="notionOpen = false"
      @add-account="saveNotionToken"
      @remove-account="removeNotionAccount"
      @switch-account="switchNotionAccount"
      @search="notionSearch"
      @open-page="notionOpenPage"
      @create-page="notionCreatePage"
      @trash-page="notionTrashPage"
      @delete-recent="notionDeleteRecent"
      @load-more="notionLoadMore"
      @refresh="notionRefresh"
    />

    <ConfirmDialog
      v-if="confirmState"
      :title="confirmState.title"
      :body="confirmState.body"
      :confirm-label="confirmState.confirmLabel"
      :cancel-label="confirmState.cancelLabel"
      :danger="confirmState.danger"
      @confirm="settleConfirm(true)"
      @cancel="settleConfirm(false)"
    />

    <!-- 保存中指示 -->
    <div v-if="saving" class="tzmd__saving">保存中…</div>
  </div>
</template>

<style scoped>
.tzmd {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  background: var(--bg);
  color: var(--text);
  overflow: hidden;
  font-size: 13px;
}

.tzmd__body {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* Notion 请求遮罩：盖住大纲与编辑区，阻止指针落到正文上。 */
.tzmd__busy {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--surface) 62%, transparent);
  backdrop-filter: blur(1.5px);
  cursor: progress;
}

.tzmd__busy-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border: 1px solid var(--sep);
  border-radius: 10px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
  color: var(--text-2);
  font-size: 12.5px;
}

.tzmd__busy-spinner {
  width: 13px;
  height: 13px;
  flex: none;
  border: 2px solid var(--sep);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: tzmd-busy-spin 700ms linear infinite;
}

@keyframes tzmd-busy-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .tzmd__busy-spinner {
    animation-duration: 2s;
  }
}

.tzmd__workspace {
  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
  background: var(--surface);
}

.tzmd__workspace.is-wysiwyg,
.tzmd__workspace.is-source {
  display: block;
}

.tzmd__editor-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.tzmd__workspace.is-split .tzmd__editor-wrap {
  flex: 1 1 50%;
  border-right: 1px solid var(--sep);
}

.tzmd__editor {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.tzmd__editor :deep(.cm-editor) {
  height: 100%;
}

.tzmd__editor :deep(.cm-content) {
  font-size: var(--doc-font-size, 16.5px);
}

.tzmd__preview {
  flex: 1 1 50%;
  min-width: 0;
  overflow-y: auto;
  padding: 32px 0 96px;
  background: var(--surface);
}

.tzmd__preview.is-full {
  flex: 1 1 100%;
  padding-top: 38px;
}

.tzmd__preview :deep(.markdown-body) {
  width: min(100%, var(--doc-width, 780px));
  margin: 0 auto;
  padding: 0 var(--doc-pad-x, 56px);
}

/* 专注模式：内容更窄、外边距更大，隐藏工具栏与状态栏。 */
.tzmd.is-focus .tzmd__workspace {
  background: var(--bg);
}

.tzmd.is-focus .tzmd__editor-wrap {
  background: var(--surface);
  max-width: 980px;
  margin: 0 auto;
  width: 100%;
  box-shadow: 0 0 0 1px var(--sep-soft);
}

.tzmd.is-focus .tzmd__preview {
  background: var(--surface);
}

.tzmd__exit-focus {
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 25;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--sep);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text-3);
  font-size: 11.5px;
  cursor: pointer;
  opacity: 0.5;
  transition: opacity 140ms ease;
}

.tzmd__exit-focus:hover {
  opacity: 1;
  color: var(--text);
}

/* 拖放遮罩 */
.tzmd__drop {
  position: absolute;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  border: 2px dashed var(--accent);
  border-radius: 4px;
  pointer-events: none;
}

.tzmd__drop-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 26px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-pop);
  text-align: center;
}

.tzmd__drop-card strong {
  font-size: 14px;
  color: var(--accent);
}

.tzmd__drop-card span {
  color: var(--text-3);
  font-size: 12px;
}

/* 轻提示 */
.tzmd__toast {
  position: absolute;
  left: 50%;
  bottom: 48px;
  z-index: 70;
  transform: translateX(-50%);
  max-width: min(520px, calc(100% - 48px));
  padding: 8px 16px;
  border-radius: 18px;
  background: var(--text);
  color: var(--surface);
  font-size: 12.5px;
  line-height: 1.5;
  box-shadow: var(--shadow-pop);
  text-align: center;
}

.tzmd__toast.is-success {
  background: var(--success);
  color: #fff;
}

.tzmd__toast.is-warning {
  background: var(--warning);
  color: #fff;
}

.tzmd__toast.is-error {
  background: var(--danger);
  color: #fff;
}

/* 错误条 */
.tzmd__error {
  position: absolute;
  bottom: 44px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 65;
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-width: min(560px, calc(100% - 40px));
  padding: 11px 46px 11px 14px;
  border: 1px solid color-mix(in srgb, var(--danger) 34%, var(--sep));
  border-radius: var(--radius);
  background: var(--danger-soft);
  color: var(--danger);
  box-shadow: var(--shadow-pop);
}

.tzmd__error-main {
  font-size: 12.5px;
  font-weight: 600;
}

.tzmd__error-detail {
  color: var(--text-2);
  font-size: 11.5px;
  line-height: 1.6;
}

.tzmd__error-close {
  position: absolute;
  top: 9px;
  right: 9px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid color-mix(in srgb, var(--danger) 30%, transparent);
  border-radius: 5px;
  background: transparent;
  color: var(--danger);
  font-size: 11px;
  cursor: pointer;
}

.tzmd__loading,
.tzmd__saving {
  position: absolute;
  top: 56px;
  right: 16px;
  z-index: 40;
  padding: 5px 10px;
  border-radius: 6px;
  background: var(--surface);
  border: 1px solid var(--sep);
  color: var(--text-3);
  font-size: 11.5px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.tzmd-fade-enter-active,
.tzmd-fade-leave-active {
  transition: opacity 160ms ease, transform 160ms ease;
}

.tzmd-fade-enter-from,
.tzmd-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 6px);
}

@media (max-width: 860px) {
  .tzmd__workspace.is-split {
    display: block;
  }

  .tzmd__workspace.is-split .tzmd__preview {
    display: none;
  }
}
</style>
