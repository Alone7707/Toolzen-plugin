<script setup>
/*
 * 屏幕录制插件主界面。
 *
 * 结构：顶部模式 Tab + 左侧内容区（全屏预览 / 窗口列表 / 区域选区）+ 右侧配置栏。
 * 录制中界面收缩为一条悬浮控制条，结束后进入结果面板。
 *
 * 录制通道按「先探测、再降级」接入（见 lib/bridge.js）：
 * 宿主开放了采集接口就用宿主接口，否则退回 Electron 旧式桌面采集约束，
 * 两条都不通时如实提示，不会假装能录。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import AppHeader from './components/AppHeader.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import SettingsPage from './components/SettingsPage.vue'
import ScreenPreview from './components/ScreenPreview.vue'
import ScreenPicker from './components/ScreenPicker.vue'
import WindowList from './components/WindowList.vue'
import WindowPreview from './components/WindowPreview.vue'
import RegionOverlay from './components/RegionOverlay.vue'
import RegionPick from './components/RegionPick.vue'
import RecordingBar from './components/RecordingBar.vue'
import ResultPanel from './components/ResultPanel.vue'
import { createBridge } from './lib/bridge.js'
import { createRegionCompositor, createFrameRelay, attachStreamToVideo } from './lib/compositor.js'
import {
  bitrateFor,
  defaultPrefs,
  modeHasCountdown,
  normalizePrefs
} from './lib/prefs.js'
import { matchScreenBySize, reconcileScreenIdMap } from './lib/screens.js'
import { chooseDisplayForRect, regionToVideoRect } from './lib/region.js'
import {
  buildSavePath,
  describeSaveOutcome,
  platformVideoDir,
  resolveSaveDir
} from './lib/saveTarget.js'
import { printLayoutDiagnosis } from './lib/diagnose.js'
import {
  createRecordingSession,
  defaultFileName,
  formatSize,
  mergeStreams,
  runCountdown,
  stopStream,
  waitForCaptureSettled
} from './lib/recorder.js'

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

const bridge = createBridge(props.api)

/**
 * 当前这个插件页是不是那个**置顶悬浮控制器窗口**。
 *
 * 用户要的「点开始录制就弹出一个浮在顶层的控制器」只有宿主主进程做得到：
 * 需要一个 transparent + frame:false + alwaysOnTop + skipTaskbar 的小窗，
 * 而且要开内容保护（否则控制器自己会被录进画面）。
 * 宿主开放 `api.floatWindow` 后，那个窗加载的**就是本插件自己的产物**，
 * 于是样式只写一遍 —— 靠这个判断区分「我是主界面」还是「我是那条控制条」。
 */
const isFloatWindow = ref(bridge.isFloatWindow())
/** 悬浮窗形态下由主窗口推来的状态。 */
const floatState = reactive({ elapsed: 0, size: 0, mode: 'fullscreen', saving: false, savingText: '' })
/** 悬浮窗与主窗口的信令是否还通。断了要如实说，而不是假装还在录。 */
const floatConnected = ref(true)
let removeFloatMessage = null
let floatHeartbeat = null
/**
 * 悬浮窗侧的失联看门狗。
 *
 * 主窗口每 2 秒推一次心跳，这里每 2 秒查一次「上次收到消息是多久以前」，
 * 超过 6 秒就判定失联。**必须有这个定时器**：只把 connected 置 true 而没有置 false
 * 的地方，那句「与录制窗口失联」永远不可能出现 —— 用户会对着一条停在 00:12 的
 * 控制条以为还在录，实际主窗口早就被卸载了。
 */
let floatWatchdog = null
let floatLastSeenAt = 0

// ---- 界面状态 --------------------------------------------------------------
/** 当前模式。 */
const mode = ref('fullscreen')
/** 是否打开设置页。 */
const settingsOpen = ref(false)
/** 录制阶段：idle / countdown / recording / result。 */
const stage = ref('idle')
/** 偏好设置。 */
const prefs = reactive(defaultPrefs())

// ---- 源与预览 --------------------------------------------------------------
/** 可录制源列表。 */
const sources = ref([])
/** 源列表加载中。 */
const sourcesLoading = ref(false)
/** 源列表错误信息。 */
const sourcesError = ref('')
/** 当前选中的源 id。 */
const selectedSourceId = ref('')
/** 主显示器信息。 */
const primaryDisplay = ref(null)
/** 全部显示器（用于区分多块屏幕）。 */
const displays = ref([])
/**
 * 可录制的屏幕清单（含每块屏幕对应的采集源 id）。
 *
 * 这份清单**不依赖宿主开放屏幕枚举**：宿主只给显示器清单时，
 * 插件自己合成 `screen:<下标>:0` 作为采集源 id（推导见 lib/screens.js）。
 * 过去没有它，全屏模式只能退回「整个桌面」，也就录到了所有屏幕。
 */
const screenCatalog = ref([])
/** 显示器 id → 采集源 id 的映射；顺序假设被证伪时会被就地纠正。 */
const screenIdMap = ref({})
/** 屏幕清单的来源：enumerated（宿主枚举）/ synthesized（自造）/ none。 */
const screenCatalogVia = ref('none')
/** 预览流（与录制流共用同一条）。 */
const previewStream = shallowRef(null)
/** 采集流（隐藏 video 持有，供合成器使用）。 */
const captureStream = shallowRef(null)
/** 区域选区（视频像素坐标）。 */
const region = reactive({ x: 0, y: 0, width: 0, height: 0 })
/** 源画面像素尺寸。 */
const sourceSize = reactive({ width: 0, height: 0 })
/**
 * 桌面级框选的结果（DIP 屏幕坐标）。
 *
 * 与 `region` 的分工：`region` 永远是**采集流像素**（录制真正用的），
 * 这里存的是用户在自己屏幕上画出来的原始矩形，用于回显「框在哪、多大」。
 * 有它才谈得上「在真实屏幕上框选」。
 */
const pickedRect = ref(null)
/** 是否正在等宿主弹出覆盖层。 */
const picking = ref(false)
/** 当前模式是否走桌面级框选（宿主开放了 overlay 就用它）。 */
const useDesktopRegion = computed(() => bridge.hasRegionOverlay)

// ---- 录制状态 --------------------------------------------------------------
/** 倒计时剩余秒数。 */
const countdownLeft = ref(0)
/** 已录制毫秒数。 */
const elapsed = ref(0)
/** 已录制字节数（悬浮控制条上显示容量）。 */
const recordedBytes = ref(0)
/** 录制结果。 */
const result = shallowRef(null)
/** 是否正在准备（取流 / 收尾）。 */
const busy = ref(false)
/** 是否正在保存。 */
const saving = ref(false)
/** 保存进度文案。 */
const savingText = ref('')
/** 是否已保存。 */
const saved = ref(false)
/** 保存后的路径。 */
const savedPath = ref('')
/** 保存方式。 */
const savedVia = ref('')
/**
 * 自动保存的说明文案（失败原因 / 未找到目录等）。
 *
 * 与 `notice` 分开：notice 是「本次操作出错」，会在切模式等时机被清掉；
 * 而这条要一直挂在结果页上，直到用户真的把文件保存下来。
 */
const autoSaveNote = ref('')
/** 全局 F10 是否真的注册上了。 */
const shortcutReady = ref(false)
/** 当前状态提示（错误/说明）。 */
const notice = ref('')
/** 隐藏的采集 video：合成器与预览都从它取画面。 */
const captureVideo = ref(null)

let session = null
/**
 * 组件是否已经卸载。
 *
 * 起录流程里有几处 `await`（等画面稳定、验中转层、等麦克风），期间插件页完全可能
 * 被卸载（用户切走 / 会话重置），那时 onBeforeUnmount 已经跑过 stopCapture()。
 * 只靠 `session` 是否为空来判断是不够的 —— 建会话这一步本身就在 await 之后，
 * 卸载时它还是 null，于是「null 检查」形同虚设，录制会在没人管的情况下真的开跑。
 * 所以用一个显式的标记来回答「我还活着吗」。
 */
let disposed = false
let compositor = null
/**
 * 全屏 / 窗口模式的「定尺寸中转」层。
 *
 * 存在的唯一理由：让编码器看到的帧尺寸保持稳定，并按设置里的帧率投帧。
 * 详见 beginRecording 里的说明与 compositor.js 文件头。
 */
let relay = null
/**
 * 「不经中转」的那条流（源流 + 音轨）。
 *
 * 窗口收起后若中转画布停摆，要靠它退回直录 —— 留一条退路比事后补救便宜得多。
 */
let preRelayStream = null
let micStream = null
let cancelCountdown = null
let removeEnter = null
let removeTheme = null
let removeOut = null
let localStopHandler = null
/**
 * 录制期间是否把主窗口收起来了。
 *
 * 用于保证「收起」与「显示回来」**成对**：宿主的窗口设了 `skipTaskbar: true`，
 * 收起后任务栏里没有图标，忘了显示回来就等于把插件窗口弄丢了。
 */
let sessionHidden = false
/**
 * 这次收起的是哪一类窗口：`'main'`（主窗体）还是 `'detach'`（独立插件窗口）。
 *
 * 恢复时必须知道收的是哪一个 —— 主窗体走 showMainWindow，独立窗口走
 * plugin-window:enter（宿主内部 restore + show）。记错就会去恢复一个没收起过的窗口，
 * 而真正被最小化的那个永远留在任务栏里。空串表示这次没收起任何窗口。
 */
let hiddenWindowKind = ''
/**
 * 置顶悬浮控制器是否已经弹出来了。
 *
 * 与 `sessionHidden` 一样是「成对」的：弹出来就必须在停止录制时关掉，
 * 否则用户屏幕上会永久留一条浮着的控制条，而且没有关闭入口（它不在任务栏里）。
 */
const floatWindowActive = ref(false)
/**
 * 起录闸门。
 *
 * 起录前会先等画面稳定（约 100ms，见 `waitForCaptureSettled`）。这段时间里用户
 * 完全可能按 F10 或点控制器上的「结束」—— 那时 MediaRecorder 还没建起来，
 * `session.stop()` 会拿到 null，而紧接着的 `session.start()` 会在**没人管**的情况下
 * 真的开始录：界面回到结果页，录制却在后台一直跑。
 *
 * 所以 handleStop 先 await 这个闸门，等 start/失败两条路都走完再决定要不要停。
 */
let startGate = null

/** 当前模式对应的源（窗口模式只列窗口，全屏模式只列屏幕）。 */
const modeSources = computed(() => {
  if (mode.value === 'window') return sources.value.filter((item) => item.kind === 'window')
  if (mode.value === 'fullscreen') return sources.value.filter((item) => item.kind === 'screen')
  return sources.value
})

/** 当前选中的源对象。 */
const selectedSource = computed(() => sources.value.find((item) => item.id === selectedSourceId.value) || null)

/**
 * 全屏模式可选的屏幕列表（带物理分辨率，便于用户分辨）。
 *
 * 数据来自 `screenCatalog`：宿主能枚举就用宿主的一手结果，不能枚举就用
 * 显示器清单自造 sourceId。因此**多屏时一定选得动**，不再受宿主是否开放
 * 枚举能力影响（这正是「全屏录到所有屏幕」的修复点）。
 */
const screenOptions = computed(() =>
  screenCatalog.value.map((item) => ({
    id: item.id,
    label: item.size || item.label || `屏幕 ${item.index + 1}`,
    thumbnail: item.thumbnail || '',
    isPrimary: item.isPrimary
  }))
)

/** 是否需要让用户挑屏幕：多屏且有可用的屏幕清单时才显示（单屏没有可选项）。 */
const showScreenPicker = computed(() =>
  mode.value === 'fullscreen' && screenCatalog.value.length > 1)

/** 内容区是否展示区域选区。 */
const showRegion = computed(() => mode.value === 'region' && !settingsOpen.value)

/**
 * 区域模式：框选完成后右侧配置面板是否展开。
 *
 * 用户要求「框选完之后自动显示面板」——框选是这一步的终点，选完就该能直接调声音/画质并开录，
 * 不该再让用户自己去点右上角的「设置」。取消/清除选区时收回，回到引导形态。
 *
 * 与 `settingsOpen` 分开存：`settingsOpen` 是用户手动打开「设置页」（整页替换），
 * 这里是区域模式下常驻的右侧配置栏，两者语义不同，混用会互相踩。
 */
const regionPanelOpen = ref(false)

/** 当前是否显示右侧配置栏。 */
const showSettingsPanel = computed(() =>
  mode.value === 'region' ? regionPanelOpen.value : true)

/** 提示文案。 */
function showNotice(text) {
  notice.value = text
}

/** 清空提示。 */
function clearNotice() {
  notice.value = ''
}

// ---- 偏好持久化 ------------------------------------------------------------
const STORE_KEY = 'prefs'

/**
 * 载入偏好。
 *
 * **模式不参与持久化**：每次进入插件都回到默认模式（全屏录制）。
 * 其余偏好（画质 / 帧率 / 声音 / 操作）照常记住。
 *
 * 为什么把模式单独摘出来：用户明确要求「默认选择全屏录制」。而模式一旦跟着
 * 上次的选择记住，上回在窗口或区域模式退出，下次进来就不是全屏 —— 与需求直接冲突。
 *
 * 模式的取值优先级：宿主配置 `defaultMode` → 内置默认（全屏）。
 * 都不看用户记录，所以「记住上次模式」这条路径被彻底切断。
 */
function loadPrefs() {
  const stored = bridge.readStore(STORE_KEY)
  const merged = normalizePrefs(stored)
  // 先把用户记录里的模式丢掉，后面一律以「配置 / 内置默认」为准。
  delete merged.mode
  const cfg = bridge.getPluginConfig()
  merged.mode = cfg.defaultMode
    ? normalizePrefs({ mode: cfg.defaultMode }).mode
    : defaultPrefs().mode
  if (!stored) {
    if (cfg.countdown) merged.countdown = normalizePrefs({ countdown: cfg.countdown }).countdown
    if (cfg.fps) merged.fps = normalizePrefs({ fps: cfg.fps }).fps
    if (cfg.quality) merged.quality = normalizePrefs({ quality: cfg.quality }).quality
  }
  Object.assign(prefs, merged)
  mode.value = merged.mode
}

/**
 * 保存偏好。
 *
 * 刻意**不写 mode**：模式每次回到默认值，见 loadPrefs 的说明。
 * 写进去也不会被读（读的时候会被 delete 掉），但不写语义更清楚。
 */
function persistPrefs() {
  bridge.writeStore(STORE_KEY, {
    countdown: prefs.countdown,
    audio: { ...prefs.audio },
    ops: { ...prefs.ops },
    fps: prefs.fps,
    quality: prefs.quality,
    autoSave: prefs.autoSave,
    saveDir: prefs.saveDir
  })
}

// ---- 源扫描 ----------------------------------------------------------------
/**
 * 当前模式下可选的源。
 *
 * 全屏模式**不**用 `sources`（那是宿主的枚举结果，ToolZen 根本没开放），
 * 而是用 `screenCatalog` —— 它由显示器清单自造 sourceId，始终可用。
 * 这是「能选屏幕」与「只能录整屏」的分水岭。
 */
function sourcesForMode() {
  if (mode.value === 'window') return sources.value.filter((item) => item.kind === 'window')
  if (mode.value === 'fullscreen') {
    return screenCatalog.value.map((item) => ({ id: item.id, kind: 'screen', name: item.label }))
  }
  return sources.value
}

/**
 * 保证当前模式有一个合理的默认选中源。
 * 切换模式后原选中项可能不属于新模式（例如从全屏切到窗口），此时换成本模式第一项。
 *
 * 全屏模式优先选**主显示器**：那是最符合「录我的屏幕」直觉的一块。
 */
function ensureSelection() {
  const list = sourcesForMode()
  if (!list.length) return
  if (list.some((item) => item.id === selectedSourceId.value)) return
  if (mode.value === 'fullscreen') {
    const primary = screenCatalog.value.find((item) => item.isPrimary)
    selectedSourceId.value = (primary || screenCatalog.value[0]).id
    return
  }
  selectedSourceId.value = list[0].id
}

/** 扫描可录制的窗口与屏幕。 */
async function loadSources() {
  sourcesLoading.value = true
  sourcesError.value = ''
  const result = await bridge.listSources({ types: ['screen', 'window'] })
  sourcesLoading.value = false
  if (!result.ok) {
    sources.value = []
    sourcesError.value = result.message || (result.code === 'NOT_SUPPORTED'
      ? '宿主未开放窗口枚举能力'
      : `扫描失败（${result.code}）`)
    return
  }
  sources.value = result.sources
  ensureSelection()
}

/**
 * 读取显示器信息，并据此建立「可录制的屏幕清单」。
 *
 * 这一步是全屏模式能否选屏幕的关键：宿主只给显示器清单时，清单里的 sourceId
 * 由插件自己合成（`screen:<下标>:0`），不再依赖宿主开放屏幕枚举。
 */
async function loadDisplay() {
  const result = await bridge.listScreens()
  primaryDisplay.value = result.displays.find((item) => String(item.id) === String(result.primaryId))
    || result.displays[0]
    || null
  displays.value = result.displays
  screenCatalog.value = result.items
  screenIdMap.value = { ...result.idMap }
  screenCatalogVia.value = result.via
  // 屏幕清单变化后重新校验选中项（例如从「无清单」变成「有两块屏」）。
  if (mode.value === 'fullscreen') ensureSelection()
}

// ---- 预览流 ----------------------------------------------------------------
/**
 * 建立预览流。
 * 全屏 / 区域模式需要实时画面，所以进入即取流；窗口模式在选中窗口后才取。
 *
 * **全屏模式必须带上选中屏幕的 sourceId**：
 * 不传 sourceId 时旧式桌面约束抓的是「整个桌面」（多显示器会被拼成一张超宽画面），
 * 而需求要的是「单个显示器的全屏」。带上 sourceId 才能真正锁定某一块屏幕。
 *
 * 拿到画面后还会**核对录到的到底是哪一块**（见 verifyCapturedScreen）：
 * 自造的 sourceId 依赖「显示器顺序 == 采集设备顺序」这一假设，虽在 Windows 上
 * 通常成立，但不能当规范保证。核对到不符就地纠正映射并重取一次。
 */
/**
 * 当前该采哪一块屏幕的 sourceId。
 *
 * 集中在一处，避免「取预览」和「补音轨」两条路径各算一次而算出不同的屏：
 *   · 窗口 / 全屏模式 → 用户选中的那块；
 *   · 区域模式且已在真实桌面上框选 → 选区主要所在的那块。
 */
function currentCaptureSourceId() {
  if (mode.value === 'window' || mode.value === 'fullscreen') return selectedSourceId.value
  if (mode.value === 'region' && pickedRect.value) {
    return screenCatalog.value.find(
      (item) => String(item.displayId) === String(pickedDisplay.value?.id)
    )?.id || ''
  }
  return ''
}

async function ensurePreviewStream() {
  // 已有流且仍在播放就不用重复取。
  if (previewStream.value && previewStream.value.getVideoTracks().some((track) => track.readyState === 'live')) return true

  /*
   * 要采哪一块屏幕：窗口 / 全屏模式用用户选中的那块；
   * 区域模式且已在真实桌面上框选时，用选区主要所在的那块。
   *
   * 区域模式锁定单块屏很关键：一是裁剪基准明确（不用面对多屏拼接的超宽画面），
   * 二是省掉「抓全部显示器再裁掉绝大部分」的浪费。
   */
  // 纠正顺序假设时要换成另一个 id，所以是可变的。
  let sourceId = currentCaptureSourceId()

  // 窗口模式没选窗口时不取流，避免误录整屏。
  if (mode.value === 'window' && !sourceId) return false
  /*
   * 全屏模式：只要有能力锁定某一块屏幕，就必须带 sourceId。
   * 唯一允许退回「整屏」的情况是宿主既没有枚举、也给不出显示器清单 ——
   * 那时没有任何可选项，只能如实录整块桌面（并提示）。
   */
  if (mode.value === 'fullscreen' && !sourceId && bridge.canPickScreen) return false

  clearNotice()

  // 最多纠正一次顺序假设，避免任何情况下的取流死循环。
  for (let attempt = 0; attempt < 2; attempt++) {
    const acquired = await bridge.acquireStream({
      sourceId,
      kind: mode.value === 'window' ? 'window' : 'screen',
      // 预览阶段不带声音，避免占用麦克风与系统音频。
      audio: { speaker: false, microphone: false },
      fps: prefs.fps
    })
    if (!acquired.ok) {
      showNotice(describeAcquireFailure(acquired))
      return false
    }
    stopStream(previewStream.value)
    previewStream.value = acquired.stream
    captureStream.value = acquired.stream
    // 把流挂到隐藏的采集 video，并记录真实像素尺寸（区域裁剪要用）。
    const attached = await attachStreamToVideo(captureVideo.value, acquired.stream)
    if (attached && captureVideo.value) {
      sourceSize.width = captureVideo.value.videoWidth
      sourceSize.height = captureVideo.value.videoHeight
    }

    // 拿到真实分辨率后重算一次区域裁剪矩形（之前可能还没有流尺寸）。
    if (mode.value === 'region') syncPickedRegion()

    if (mode.value !== 'fullscreen') return true
    // 核对「实际录到的屏幕」是否就是选中的那一块。
    const verdict = verifyCapturedScreen(selectedSourceId.value)
    if (!verdict.retry) return true
    sourceId = verdict.sourceId
    // 用纠正后的 id 重取一次；重取前先把这条不符的流放掉。
    stopStream(previewStream.value)
    previewStream.value = null
    captureStream.value = null
    if (captureVideo.value) captureVideo.value.srcObject = null
  }
  return true
}

/**
 * 核对采集流实际来自哪一块屏幕，并在顺序假设不成立时就地纠正映射。
 *
 * 只在「分辨率能唯一确定一块屏幕」时才下结论：两块同型号显示器分辨率相同，
 * 单靠尺寸无法区分，此时宁可不动（用户选的标签不会被乱改）。
 *
 * @returns {{retry:boolean, sourceId:string, actual:Object|null}}
 */
function verifyCapturedScreen(selectedId) {
  const catalog = screenCatalog.value
  if (catalog.length < 2) return { retry: false, sourceId: '', actual: null }
  const width = captureVideo.value?.videoWidth || sourceSize.width
  const height = captureVideo.value?.videoHeight || sourceSize.height
  if (!width || !height) return { retry: false, sourceId: '', actual: null }

  const selected = catalog.find((item) => item.id === selectedId) || null
  const actual = matchScreenBySize(catalog, width, height)
  if (!actual || !selected || actual.id === selected.id) {
    return { retry: false, sourceId: '', actual }
  }

  /*
   * 选的是 A、画面却是 B：说明「显示器顺序 == 采集设备顺序」不成立。
   * 交换两者的 sourceId 让标签与真实画面对齐，然后用纠正后的 id 重取。
   */
  const corrected = { ...screenIdMap.value }
  const swapped = reconcileScreenIdMap(catalog, corrected, selected.id, width, height)
  if (!swapped.corrected) return { retry: false, sourceId: '', actual }
  screenIdMap.value = corrected
  screenCatalog.value = catalog.map((item) => ({
    ...item,
    id: corrected[String(item.index)] || item.id
  }))
  const nextId = corrected[String(selected.index)] || selected.id
  if (!nextId || nextId === selected.id) return { retry: false, sourceId: '', actual }
  return { retry: true, sourceId: nextId, actual }
}

/** 把取流失败翻译成用户能看懂的原因。 */
function describeAcquireFailure(acquired) {
  const codes = (acquired.failures || []).map((item) => item.code).filter(Boolean)
  if (acquired.code === 'NotAllowedError' || codes.includes('NotAllowedError')) {
    return '宿主拒绝了屏幕采集授权，请检查客户端的屏幕录制权限。'
  }
  if (acquired.code === 'NotSupportedError' || codes.includes('NotSupportedError')) {
    return '宿主未安装屏幕采集处理器（setDisplayMediaRequestHandler），且旧式整屏采集不可用。需要宿主开放屏幕采集能力。'
  }
  if (acquired.code === 'NOT_SUPPORTED') {
    return '当前环境不支持屏幕采集，需要宿主开放录屏相关接口。'
  }
  return `取流失败${acquired.code ? `（${acquired.code}）` : ''}${acquired.message ? `：${acquired.message}` : ''}`
}

/** 释放预览流。 */
function releasePreviewStream() {
  stopStream(previewStream.value)
  previewStream.value = null
  captureStream.value = null
  if (captureVideo.value) captureVideo.value.srcObject = null
}

/**
 * 把预览流重新取回来。
 *
 * 结束录制、丢弃结果、开始录制失败这几条路径都会调用 `stopCapture()`，
 * 而它内部会 `releasePreviewStream()` 把采集流连同预览流一起释放。
 * 只要之后还要回到 idle，就必须走一次这里，否则预览区会停在占位态
 * （只显示「整个屏幕」），看起来像预览坏了。
 *
 * 窗口模式在没选中窗口时不取流——与 ensurePreviewStream 的约定一致，
 * 避免在没有明确目标时误抓整屏。
 *
 * 注意：`ensurePreviewStream()` 内部会 `clearNotice()`，调用方若要提示错误，
 * 必须**先 await 本函数、再 showNotice**。
 */
async function restorePreview() {
  if (!bridge.canRecord) return false
  if (mode.value === 'window' && !selectedSourceId.value) return false
  // 全屏模式：有能力选屏幕时必须先有选中屏幕，避免退回「整个桌面」。
  if (mode.value === 'fullscreen' && !selectedSourceId.value && bridge.canPickScreen) return false
  return ensurePreviewStream()
}

// ---- 录制流程 --------------------------------------------------------------
/** 点击「开始录制」：先取流，再走倒计时（若该模式有）。 */
async function handleStart() {
  if (busy.value || stage.value !== 'idle') return
  busy.value = true
  clearNotice()

  if (!bridge.canRecord) {
    busy.value = false
    showNotice('当前宿主没有开放屏幕采集能力，无法录制。请把客户端更新到支持屏幕采集的版本。')
    return
  }

  // 窗口模式必须先选中一个窗口。
  if (mode.value === 'window' && !selectedSourceId.value) {
    busy.value = false
    showNotice('请先在左侧列表中选择要录制的窗口。')
    return
  }

  const ok = await ensurePreviewStream()
  if (!ok) {
    busy.value = false
    return
  }

  busy.value = false
  if (modeHasCountdown(mode.value) && prefs.countdown > 0) {
    stage.value = 'countdown'
    countdownLeft.value = prefs.countdown
    cancelCountdown = runCountdown(prefs.countdown, {
      onTick: ({ remainingSeconds }) => {
        countdownLeft.value = remainingSeconds
      },
      onDone: () => {
        cancelCountdown = null
        beginRecording()
      }
    })
  } else {
    beginRecording()
  }
}

/** 取消倒计时，回到待录制状态。 */
function cancelCountdownRun() {
  if (cancelCountdown) {
    cancelCountdown()
    cancelCountdown = null
  }
  countdownLeft.value = 0
  if (stage.value === 'countdown') stage.value = 'idle'
}

/**
 * 起录前确认中转层**真的投出了帧**。
 *
 * 为什么必须验、而且必须在**收起窗口之后**验：中转画布靠渲染层的 video 取像素，
 * 而录制期间主窗口是收起来的。若某个宿主在页面隐藏后不再解码，中转会一直出空白 ——
 * 成品变成静止画面，比原来的卡顿更糟。所以这里在窗口已经收起之后再看它有没有
 * 继续投帧：投得动就用它，投不动就退回直录（丢掉帧率精确与尺寸稳定，
 * 但至少录得出会动的画面）。这是「宁可降级，不可静默录出废片」。
 *
 * @param {number} budgetMs 最多观察多久
 * @returns {Promise<boolean>}
 */
async function relayStillAlive(budgetMs) {
  if (!relay) return false
  const target = relay
  const before = target.pushedFrames
  const deadline = Date.now() + Math.max(0, budgetMs)
  while (Date.now() <= deadline) {
    // 组件可能在这段等待里被卸载（stopCapture 会把 relay 置空），所以每轮都重新确认。
    if (relay !== target) return false
    if (target.pushedFrames > before) return true
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  return relay === target && target.pushedFrames > before
}

/** 真正开始录制：合成流 → 混音 → 起 MediaRecorder。 */
async function beginRecording() {
  const base = captureStream.value
  if (!base) {
    stage.value = 'idle'
    showNotice('没有可录制的画面，请重试。')
    return
  }

  busy.value = true
  clearNotice()
  saved.value = false
  savedPath.value = ''
  savedVia.value = ''
  // 上一轮的自动保存提示不能带到这一轮。
  autoSaveNote.value = ''
  result.value = null
  elapsed.value = 0

  let recordStream = base

  /*
   * 扬声器（系统声音）：必须**重新取一次流**才能带上音轨。
   *
   * 预览阶段刻意不带声音（否则一进插件就占住系统音频），所以这里按用户的勾选
   * 重新请求一条带 `audio.speaker` 的流。取不到就如实提示，而不是装作录上了 ——
   * Linux 一律不给，macOS 缺权限时还会**静默**给一条永远没有数据的音轨。
   */
  if (prefs.audio.speaker && bridge.canRecord) {
    const withAudio = await bridge.acquireStream({
      sourceId: currentCaptureSourceId(),
      kind: mode.value === 'window' ? 'window' : 'screen',
      audio: { speaker: true, microphone: false },
      fps: prefs.fps
    })
    if (withAudio.ok && withAudio.stream.getAudioTracks().length > 0) {
      stopStream(base)
      // 视音频用同一条流，后面才不会出现音画不同步的额外分支。
      recordStream = withAudio.stream
      captureStream.value = withAudio.stream
      previewStream.value = withAudio.stream
      await attachStreamToVideo(captureVideo.value, withAudio.stream)
    } else {
      /*
       * 取不到系统声音时**必须让用户看见**。
       *
       * 这里同时用 toast：录制的瞬间界面已经收缩成悬浮条，
       * 而 notice 只在非录制态渲染 —— 只写 notice 等于没提示。
       */
      const warning = '扬声器声音不可用（Linux 不支持系统回环；macOS 需系统授权），本次录制将只有画面。'
      showNotice(warning)
      bridge.toast(warning, 4200)
    }
  }

  /*
   * 区域模式：把整屏流按选区裁剪成新的画布流。
   *
   * 走 `createRegionCompositor` 而不是直接录源流：一是要真的只录选区，
   * 二是它按设置里的帧率投帧（见 compositor.js 文件头的两条机制）。
   */
  if (mode.value === 'region') {
    const px = { ...region }
    if (px.width < 8 || px.height < 8) {
      busy.value = false
      stage.value = 'idle'
      showNotice('选区太小，请重新拖拽出要录制的区域。')
      return
    }
    compositor = createRegionCompositor(captureVideo.value, px, {
      fps: prefs.fps,
      pointer: prefs.ops.pointer,
      click: prefs.ops.click,
      key: prefs.ops.key
    })
    compositor.start()
    const canvasStream = compositor.captureStream()
    // 裁剪后的画布流没有画面外的声音，把原流的音轨接过来（扬声器录制时才有）。
    for (const track of recordStream.getAudioTracks()) canvasStream.addTrack(track)
    recordStream = canvasStream
  } else {
    /*
     * 全屏 / 窗口模式：把源流经一块**尺寸稳定**的中转画布再交给编码器。
     *
     * ── 为什么非加这一层不可 ──────────────────────────────────────────
     * 被录窗口一改尺寸，采集帧的尺寸就跟着变；而 MediaRecorder 一旦发现帧尺寸
     * 与当前编码器不一致，就会 Flush 并**整体重建编码器**、插一个关键帧
     * （media_recorder_encoder_wrapper.cc 的 EncodePendingTasks），
     * 而 VP9 编码器又明确不支持动态放大尺寸（vpx_video_encoder.cc 的 ChangeOptions）。
     * 拖窗口边缘时尺寸每帧都在变，编码器被反复拆建 —— 这正是用户说的
     * 「目标窗口大小改变时录出来的视频卡顿特别明显」。
     *
     * 实测（.tools/check-frame-relay.mjs，源 60fps、尺寸在两档间反复跳）：
     *   直录        → 成品 42.4fps，关键帧 151 个（几乎每帧都是关键帧）
     *   定尺寸中转  → 成品 50.6fps，关键帧 3 个
     *
     * 顺带还解决了帧率：中转层按设置里的 fps 投帧，所以「改成 60fps」才真的生效
     * （MediaRecorder 本身没有 fps 选项，帧率完全由投帧节奏决定）。
     *
     * 起不来就退回直录：功能不受影响，只是丢掉「尺寸稳定」与「帧率精确」这两点，
     * 不能让整个录制因为这一层失败而录不出来。
     */
    relay = createFrameRelay(captureVideo.value, {
      fps: prefs.fps,
      pointer: prefs.ops.pointer,
      click: prefs.ops.click,
      key: prefs.ops.key
    })
    const relayReady = await relay.start()
    if (relayReady) {
      const relayStream = relay.captureStream()
      // 中转画布只出画面，源流上的音轨要接过来（扬声器录制时才有）。
      for (const track of recordStream.getAudioTracks()) relayStream.addTrack(track)
      // 记下「不经中转」的那条流：窗口收起后若中转停摆，要靠它退回直录。
      preRelayStream = recordStream
      recordStream = relayStream
    } else {
      // 拿不到源画面尺寸就退回直录，并如实记一笔便于排查。
      relay.stop()
      relay = null
      if (typeof console !== 'undefined') {
        console.warn('[屏幕录制] 中转画布未就绪（拿不到源画面尺寸），本次直录源流')
      }
    }
  }

  /*
   * 麦克风单独取流后混入。
   *
   * **两条流都要混**：`recordStream` 是这次真正要录的，而 `preRelayStream` 是
   * 「窗口收起后中转停摆」时的退路。只混前者的话，一旦真的退回直录，麦克风就没了 ——
   * 那是用户勾了却静默失效的功能，比不勾更糟。
   */
  if (prefs.audio.microphone) {
    const mic = await bridge.acquireMicrophone()
    if (mic.ok) {
      micStream = mic.stream
      recordStream = mergeStreams(recordStream, micStream)
      if (preRelayStream) preRelayStream = mergeStreams(preRelayStream, micStream)
    } else {
      showNotice('麦克风不可用，本次录制将不包含麦克风声音。')
    }
  }

  /*
   * 顺序要紧：**先注册全局 F10，再收起窗口**。
   *
   * 窗口收起后，插件窗口内的 keydown 监听已经收不到按键了，全局 F10 是用户
   * 结束录制的**唯一**手段。若先收起再注册、而注册又被宿主拒绝（组合键被别的
   * 应用占着），用户会陷入「窗口不见了、录制停不下来」的死局。
   * 所以：注册失败就**不收起窗口**，让界面上的结束按钮始终可用。
   */
  await registerGlobalStop()

  /*
   * 弹出置顶悬浮控制器。
   *
   * 必须在收起主窗口**之前**调：宿主把「隐藏主窗口」做成了一次性的窗口状态切换，
   * 之后再请求开新窗口，新窗口可能继承到不该有的可见性状态（表现是控制器一闪就没）。
   */
  const floated = await openFloatControl()

  /*
   * 收起窗口的条件比过去宽了：**控制器弹出来了也算一条出路**。
   *
   * 原先只有「全局 F10 注册成功」才敢收起窗口，因为窗口内的结束按钮是唯一的兜底；
   * 现在置顶控制器上就有一个「结束」按钮，且它浮在所有应用之上，一定点得到 ——
   * 所以即使 F10 被别的应用占着（裸 F10 被拒是常态），也照样可以把窗口收起来，
   * 不会把用户困住。
   */
  if (floated || shortcutReady.value) {
    /*
     * 收起**本插件所在的那个**窗口，并持有会话不被重置。
     *
     * 为什么收起：插件窗口本身会被录进画面；用户接下来是在别的应用里操作，
     * 窗口留在桌面上既碍事、又污染录像。
     *
     * ── 为什么不能直接调 hideMainWindowKeepAlive ────────────────────────
     * 宿主可以把这个插件页放进**独立窗口**（用户双击插件顶栏就会分离，
     * `getWindowType() === 'detach'`）。那是另一个 BrowserWindow，而
     * hideMainWindowKeepAlive 按定义只收**主窗体** —— 独立窗口模式下界面
     * 纹丝不动地留在屏幕上，用户看到的就是「开始录制后出现一个带 − □ × 的空白窗口」。
     * 所以改走 hideSelfWindow：它按当前窗口类型分派，独立窗口用 minimize。
     *
     * 为什么必须同时持有会话：窗口收起后宿主默认会在「会话重置」（默认 30s）
     * 之后重置回搜索首页、**插件页随之卸载**，录制就在 30 秒后静默中断。
     *
     * 结束录制（handleStop）与插件退出都必须**成对释放**。
     */
    hiddenWindowKind = bridge.hideSelfWindow(true)
    /*
     * 判据是「**真的收起了某个窗口**」，而不是「宿主看起来有这个能力」。
     *
     * 独立窗口模式下 `window.toolzen.minimizeWindow` 照样存在（它收的是主窗体），
     * 所以拿 `bridge.hasHideWindow` 当判据会在「独立窗口收不起来」时误判成已收起：
     * 界面还在屏幕上，录制却按「已隐藏」走，结束时的恢复也会去显示一个没收起过的窗口。
     * hideSelfWindow 已经把降级路径（没有一体化接口时退化成 hold + hideMainWindow）
     * 一起考虑进去了，所以它返回非空就等于真的收起了。
     */
    sessionHidden = Boolean(hiddenWindowKind)
  } else {
    /*
     * 既没有置顶控制器、全局快捷键也没注册上：退而求其次，**只收缩窗口不收起**。
     * 这样窗口内的 keydown 与「结束录制」按钮仍然可达，不至于把用户困住。
     */
    await bridge.setExpendHeight(96, { minimumHeight: 96, animate: true })
  }

  /*
   * 先进入录制态再等画面稳定。
   *
   * 为什么 stage 要提前设：倒计时结束时 stage 还是 `countdown`，而倒计时那套按键
   * 处理（Esc / F10 取消）此刻仍然生效 —— 用户在下面这段等待里按一下，就会把
   * stage 打回 `idle`，紧接着我们照常 start()，界面停在「待录制」而录制已经在跑。
   * 提前置位就把这个窗口关掉了。
   */
  stage.value = 'recording'
  // 起录期间用户可能按 F10；handleStop 会先等这个 Promise，避免在 MediaRecorder
  // 还没建起来时就去 stop（那会拿到 null，而随后的 start 会在没人管的情况下真的开录）。
  let releaseStartGate
  startGate = new Promise((resolve) => { releaseStartGate = resolve })

  try {
    /*
     * 等画面里真的没有插件窗口了，再起 MediaRecorder。
     *
     * MediaRecorder 录下的**第一帧就是视频封面**。收起窗口是异步的：渲染层发完 IPC
     * 就返回了，主进程那边才真正 hide()，这中间采集管线里还压着几帧「窗口还在」的画面。
     * 不等就起录，封面必然是插件自己的界面。
     *
     * 只在**真的收起了窗口**时才等：降级路径（窗口还留在屏幕上）里等也没用，
     * 那几帧本来就躲不掉 —— 那是「收不起窗口」这个降级本身的代价，不该假装解决了。
     */
    if (sessionHidden) {
      const settled = await waitForCaptureSettled(captureVideo.value, {
        // 100ms ≈ 30fps 下 3 帧，与用户要求的量级一致；再确认 2 帧新画面。
        minDelayMs: 100,
        frames: 2,
        extraBudgetMs: 200
      })
      if (settled.timedOut) {
        // 拿不到帧回调（老宿主 / 流已停）时按时间放行，但如实记一笔便于排查。
        console.warn('[录屏] 等待画面稳定超时，按时间放行', settled)
      }
    }

    /*
     * 窗口已经收起，**此刻**才能确认中转层是不是真的还在出画。
     *
     * 中转画布靠渲染层的 video 取像素，而窗口收起后页面被隐藏：万一某个宿主在隐藏后
     * 不再解码，中转会一直吐空白 —— 成品变成静止画面，比原来的卡顿更糟。
     * 所以在这里再看它有没有继续投帧；投不动就换回「不经中转」的那条流。
     * 换流必须在 session.start() **之前**：MediaRecorder 一旦启动就绑定了流。
     */
    if (relay && !(await relayStillAlive(300))) {
      if (typeof console !== 'undefined') {
        console.warn('[屏幕录制] 窗口收起后中转画布停止出画，本次退回直录；帧率可能不准、改窗口尺寸可能卡顿')
      }
      relay.stop()
      relay = null
      recordStream = preRelayStream || recordStream
    }

    /*
     * 上面几个 await 期间组件可能已经被卸载（插件被切走 / 会话重置），
     * 那时 onBeforeUnmount / onPluginOut 已经跑过 stopCapture()。
     * 这里若照常建会话并 start()，录制会在**没人管**的情况下真的跑起来 ——
     * 界面没了、也没有停止入口。所以必须显式确认「我还活着」。
     */
    if (disposed || stage.value !== 'recording') {
      if (sessionHidden) await releaseSessionHold()
      return
    }

    // 到这里流的构成才算定下来，再建录制会话（它会把流绑定到 MediaRecorder）。
    session = createRecordingSession({
      stream: recordStream,
      fps: prefs.fps,
      videoBitsPerSecond: bitrateFor(prefs.quality)
    })
    session.on('tick', ({ elapsed: ms, bytes }) => {
      elapsed.value = ms
      recordedBytes.value = bytes || 0
      // 计时与容量每 250ms 推一次给置顶控制器；没弹控制器时这一步是空操作。
      pushFloatState()
    })

    /*
     * 等待期间世界可能已经变了，起录前必须重新确认一次。
     *
     * 这一段是**加了 await 之后才出现的新窗口**：等待期间组件可能被卸载
     * （插件被切走 / 会话重置），而 onBeforeUnmount → stopCapture() 会把 session 置空。
     * 那时再 `session.start()` 就是对着 null 调方法 —— 抛 TypeError 且没人接，
     * 变成一条未处理的 Promise 拒绝。
     *
     * 所以：session 没了、或 stage 已经不在录制态，就安静收场，不假装起了录。
     */
    if (!session || disposed || stage.value !== 'recording') {
      if (sessionHidden) await releaseSessionHold()
      return
    }

    const started = session.start()
    if (!started.ok) {
      stage.value = 'idle'
      busy.value = false
      stopCapture()
      // 已经收起过窗口：必须成对恢复，否则窗口找不回来（宿主设了 skipTaskbar）。
      await releaseSessionHold()
      // 顺序要紧：ensurePreviewStream() 内部会 clearNotice()，
      // 所以必须「先取流、再提示」，否则提示刚设上就被清掉。
      await restorePreview()
      showNotice(`无法开始录制：${started.message || started.code}`)
      return
    }
  } finally {
    releaseStartGate()
    startGate = null
  }

  busy.value = false
  // 进入录制态后立刻把状态推给控制器，避免它先显示一帧空白的 00:00。
  pushFloatState()
}

/** 结束录制并等待数据封装。 */
async function handleStop() {
  if (stage.value !== 'recording' || saving.value) return
  /*
   * 先等起录闸门放行。
   *
   * 起录前会等约 100ms 让画面稳定，这段时间里用户按 F10 / 点「结束」是完全正常的操作。
   * 那时 MediaRecorder 还没建起来：直接 stop 会拿到 null（等于没停），
   * 而紧接着的 start() 会在没人管的情况下真的开录 —— 界面回了结果页，录制却还在跑。
   */
  if (startGate) await startGate
  // 闸门放行后重新判定：起录可能已经失败（stage 回到 idle），那就没什么可停的。
  if (stage.value !== 'recording' || saving.value) return
  saving.value = true
  savingText.value = '正在封装…'
  // 先把「正在保存」推给控制器，让它立刻给出反馈（用户刚点了那个按钮）。
  pushFloatState()
  unregisterGlobalStop()
  // 注意括号：`await session ? session.stop() : null` 会被解析成 `(await session) ? ... : ...`，
  // 那样 payload 拿到的是未 await 的 Promise，结果永远是「没有数据」。
  const payload = session ? await session.stop() : null
  stopCapture()
  /*
   * 停止录制 → 置顶控制器**必须**消失（用户明确要求）。
   * 放在 stopCapture 之后、恢复窗口之前：控制器盖在屏幕上时把主窗口显示出来，
   * 用户会看到控制器从主窗口上面划过去。
   */
  await closeFloatControl()
  /*
   * 录制结束：**成对释放**会话持有，并把窗口显示回来。
   *
   * 两件事都不能漏：
   *   · 不释放持有 → 宿主从此不再重置这个插件页（内存与状态一直挂着）；
   *   · 不显示窗口 → 宿主窗口设了 skipTaskbar，任务栏里没有它，用户找不回来。
   * 顺序上先释放会话再显示窗口：宿主在「重新显示后」会重新开始计时，
   * 反过来的话可能刚显示就被判定成还要重置。
   */
  await releaseSessionHold()
  saving.value = false
  savingText.value = ''
  if (payload && payload.blob && payload.blob.size > 0) {
    result.value = payload
    stage.value = 'result'
    /*
     * 结果页一出现就**自动保存**（用户要求：结束录制自动保存到系统视频目录）。
     *
     * 刻意不 await：结果页要先渲染出来让用户看到录像，保存是后台的事。
     * 大文件（4K 录几分钟）写入要几秒，卡在这里会让界面看起来「停止录制没反应」。
     */
    void autoSaveResult()
  } else {
    stage.value = 'idle'
    // 先取流再提示：ensurePreviewStream() 会 clearNotice()。
    await restorePreview()
    showNotice('录制没有产生数据，可能是采集被中断了。')
  }
}

/**
 * 解析「自动保存该写到哪」。
 *
 * 三级降级，按可靠性排序：
 *   ① 宿主给的系统视频目录（Windows Videos / macOS Movies / Linux XDG）
 *   ② 用户在设置里选过并记住的目录
 *   ③ 都没有 → 返回空，由调用方退回保存对话框（绝不静默丢文件）
 *
 * 宿主给的目录优先于用户配置：那是系统约定的位置，也是用户说「系统视频目录」
 * 时真正指的地方。用户配置只是「宿主没给」时的替代方案。
 */
async function resolveAutoSaveTarget() {
  // 宿主标准目录每次都要重新问：用户可能在录制期间改了系统设置。
  const standard = bridge.hasStandardPaths ? await bridge.getStandardPaths() : null
  const resolved = resolveSaveDir({
    hostVideoDir: standard ? standard.videos : '',
    configuredDir: prefs.saveDir,
    platform: bridge.getPlatform()
  })
  return resolved
}

/**
 * 设置页要显示的「当前会存到哪」。
 *
 * 单开一个 ref 而不是每次渲染都算：解析要 await 宿主（异步），
 * 放进 computed 会让模板变成异步的。打开设置页时刷新一次即可。
 */
const settingsTargetDir = ref({ dir: '', source: 'none', subfolder: '录屏', label: '视频' })

/** 刷新设置页显示的目标目录。 */
async function refreshSettingsTargetDir() {
  settingsTargetDir.value = await resolveAutoSaveTarget()
}

/**
 * 打开设置页。
 *
 * 顺带刷新一次「当前会存到哪」：那个值要问宿主（异步），而用户可能在打开
 * 设置之前改过系统目录，缓存下来的会过时。
 */
async function openSettings() {
  settingsOpen.value = true
  await refreshSettingsTargetDir()
}

/**
 * 让用户在设置里选自动保存目录。
 *
 * 选中的目录会被宿主自动登记进会话授权（见 plugin:show-open-dialog），
 * 所以这里存下来之后，自动保存就能直接写进去。
 */
async function handlePickSaveDir() {
  const picked = await bridge.pickSaveDir(prefs.saveDir || settingsTargetDir.value.dir)
  if (!picked) return
  prefs.saveDir = picked
  persistPrefs()
  await refreshSettingsTargetDir()
  bridge.toast(`已设置保存目录：${picked}`)
}

/**
 * 结束录制后自动保存。
 *
 * 失败**不打扰**用户到「必须处理」的程度：结果页会如实标出未保存，手动
 * 「保存录像」按钮仍然可用。自动保存是便利功能，不该变成新的失败点。
 */
async function autoSaveResult() {
  const current = result.value
  if (!current || !prefs.autoSave || saving.value) return

  const ext = current.format?.ext || 'mp4'
  const fileName = defaultFileName(ext, mode.value)
  const target = await resolveAutoSaveTarget()

  // 没有可用目录：退回手动保存（不弹对话框，避免停止录制后突然冒一个框）。
  if (!target.dir) {
    autoSaveNote.value = '未找到系统视频目录，请点「保存录像」选择位置。'
    return
  }
  // 没有写入能力：同样只能手动。
  if (!bridge.hasFileWriteApi) {
    autoSaveNote.value = '当前宿主未开放文件写入，请点「保存录像」手动保存。'
    return
  }

  const targetPath = buildSavePath(target.dir, fileName, target.subfolder)
  saving.value = true
  savingText.value = '正在保存…'
  pushFloatState()
  let outcome
  try {
    outcome = await bridge.saveRecording(current.blob, {
      fileName,
      targetPath,
      // 自动保存必须真落盘：失败就如实报，不要偷偷改成浏览器下载。
      requireHostWrite: true,
      // 目标目录是插件自己拼的，先补一次会话授权（宿主重启后授权会清空）。
      grantDir: target.dir
    })
  } finally {
    saving.value = false
    savingText.value = ''
  }

  if (outcome.ok) {
    saved.value = true
    savedVia.value = outcome.via
    savedPath.value = outcome.path || targetPath
    autoSaveNote.value = ''
    bridge.toast(`已自动保存：${savedPath.value}`)
  } else {
    /*
     * 自动保存失败：如实说明，并把路径留在提示里 —— 用户最需要知道的是
     * 「东西还在内存里、没丢」，而不是一个错误码。
     */
    autoSaveNote.value = `自动保存失败${outcome.message ? `（${outcome.message}）` : ''}，录像还在内存里，请点「保存录像」。`
    if (typeof console !== 'undefined') console.warn('[屏幕录制] 自动保存失败', outcome)
  }
}

/**
 * 弹出置顶悬浮控制器。
 *
 * 这是「点开始录制 → 弹出一个浮在顶层的控制器 → 停止录制才消失」这条需求的落点。
 * 窗口由宿主主进程开（透明 / 无边框 / 置顶 / 不进任务栏 / 排除自身采集），
 * 内容是本插件自己渲染的那条控制条 —— 样式归插件，窗口能力归宿主。
 *
 * 返回是否真的弹出。**弹不出来不是致命错误**：退回「插件窗口内的控制条」，
 * 功能一样完整，只是盖不住别的应用；所以这里只记一个标记，由界面如实说明。
 *
 * 顺序要紧：必须在**收起主窗口之前**调。宿主把「隐藏主窗口」做成了一次性的
 * 窗口状态切换，之后再请求开新窗口，新窗口可能继承到不该有的可见性状态。
 */
async function openFloatControl() {
  if (!bridge.hasFloatControl) return false
  const result = await bridge.openFloatControl({ width: 392, height: 60 })
  if (!result.ok) {
    if (result.code !== 'NOT_SUPPORTED') {
      bridge.toast(`置顶控制器打开失败（${result.code}），已改用窗口内控制条`)
    }
    return false
  }
  floatWindowActive.value = true
  /*
   * 订阅悬浮窗发来的消息（结束录制 / 拖动）。
   *
   * 悬浮窗里按「结束」不能自己去停 MediaRecorder —— 流与录制会话都在主窗口这边。
   * 它只能把意图发回来，由主窗口真正结束录制。拖动同理：位移由主进程按屏幕坐标算。
   */
  if (!removeFloatMessage) {
    removeFloatMessage = bridge.onFloatMessage((payload) => {
      const type = payload?.type
      if (type === 'stop') handleStop()
      else if (type === 'drag-start') bridge.beginFloatDrag()
      else if (type === 'drag-move') bridge.updateFloatDrag()
      else if (type === 'drag-end') bridge.endFloatDrag()
      // 悬浮窗报到：把当前状态补一份给它，避免它开起来是空的。
      else if (type === 'ready') {
        pushFloatState()
        startFloatHeartbeat()
      }
    })
  }
  return true
}

/** 把当前录制状态推给悬浮窗。 */
function pushFloatState() {
  if (!floatWindowActive.value) return
  bridge.postToFloat({
    type: 'state',
    elapsed: elapsed.value,
    size: recordedBytes.value,
    mode: mode.value,
    saving: saving.value,
    savingText: savingText.value
  })
}

// ---- 悬浮窗那一侧 -----------------------------------------------------------
/*
 * 悬浮窗里**没有**采集流、没有 MediaRecorder、也没有录制会话 —— 那些都在主窗口里。
 * 它唯一能做的事就是把用户的意图发回主窗口，所以这里三个函数都是「转发」。
 */

/** 悬浮窗里点了「结束」：把意图发回主窗口，由它真正停录。 */
function emitFloatStop() {
  bridge.postToFloat({ type: 'stop' })
}

/** 悬浮窗里在拖控制条：位移由主进程按屏幕坐标算。 */
function emitFloatDrag(phase) {
  bridge.postToFloat({ type: phase })
}

/**
 * 启动悬浮窗的心跳自检。
 *
 * 悬浮窗与主窗口是两个渲染进程，中间靠宿主转发。一旦主窗口那边被卸载或转发断了，
 * 悬浮窗会永远停在最后一帧状态上显示「还在录」—— 用户以为在录，其实早就断了。
 * 所以主窗口每 2 秒推一次心跳，悬浮窗超过 6 秒收不到就如实改成「与录制窗口失联」。
 */
function startFloatHeartbeat() {
  stopFloatHeartbeat()
  floatHeartbeat = window.setInterval(() => {
    bridge.postToFloat({ type: 'ping', at: Date.now() })
  }, 2000)
}

/** 停止心跳。 */
function stopFloatHeartbeat() {
  if (floatHeartbeat) {
    window.clearInterval(floatHeartbeat)
    floatHeartbeat = null
  }
}

/** 关闭置顶悬浮控制器。停止录制时**必须**调，否则它会一直浮在桌面上。 */
async function closeFloatControl() {
  if (!floatWindowActive.value) return
  floatWindowActive.value = false
  stopFloatHeartbeat()
  if (removeFloatMessage) {
    removeFloatMessage()
    removeFloatMessage = null
  }
  await bridge.closeFloatControl()
}

/**
 * 释放「录制期会话持有」并把主窗口显示回来。
 *
 * 抽成一处是因为它有三条调用路径（正常结束、开始录制失败、插件退出），
 * 而每一条漏掉都会留下后果：不释放 → 宿主永远不再重置这个页面；
 * 不显示 → 窗口设了 skipTaskbar，用户找不回来。
 */
async function releaseSessionHold() {
  /*
   * 置顶控制器也要在这里成对收掉。
   *
   * 它有三条到达路径（正常结束、开始录制失败、插件退出），前两条上面已经显式关了，
   * 但**插件退出**那条只会走到这里 —— 少关一次，用户屏幕上就永久留一条浮着的控制条，
   * 而且它不在任务栏里、也没有其它关闭入口，只能重启客户端。
   * 所以把「关闭」也放进这个统一的收尾里，让它和窗口恢复一样无法被漏掉。
   */
  await closeFloatControl()
  // 同步释放，避免异步期间宿主已经按旧状态做了决定。
  await bridge.holdSessionReset(false)
  if (sessionHidden) {
    sessionHidden = false
    /*
     * 按「当初收的是哪一类窗口」恢复。
     *
     * 独立窗口被最小化后，只有 plugin-window:enter 能让它回到屏幕上
     * （宿主内部 restore + show）；对着主窗体调 showMainWindow 是空操作，
     * 用户会在任务栏里看着那个最小化的插件窗口，以为录制没结束。
     */
    const kind = hiddenWindowKind
    hiddenWindowKind = ''
    await bridge.restoreSelfWindow(kind)
  } else {
    /*
     * 没收起过窗口的分支：只可能走过「注册不到全局快捷键 → 收缩窗口」那条降级路径，
     * 这里把高度还原回去。还原值给一个够用的下限，避免宿主记到过小的旧高度。
     */
    await bridge.setExpendHeight(560, { minimumHeight: 460, animate: true })
  }
}

/** 清理采集侧资源（流、合成器、中转层、麦克风）。 */
function stopCapture() {
  if (compositor) {
    compositor.stop()
    compositor = null
  }
  if (relay) {
    relay.stop()
    relay = null
  }
  preRelayStream = null
  stopStream(micStream)
  micStream = null
  if (session) {
    session.abort()
    session = null
  }
  releasePreviewStream()
}

/** 保存录像到磁盘。 */
async function handleSave() {
  const current = result.value
  if (!current || saving.value) return
  saving.value = true
  savingText.value = '保存中…'
  const ext = current.format?.ext || 'mp4'
  const fileName = defaultFileName(ext, mode.value)

  // 宿主有保存对话框时，先让用户挑位置（插件自己不能凭空写绝对路径）。
  let targetPath = ''
  if (bridge.hasSaveDialog) {
    targetPath = await bridge.pickSavePath(fileName)
  }

  const outcome = await bridge.saveRecording(current.blob, { fileName, targetPath })
  saving.value = false
  savingText.value = ''
  if (outcome.ok) {
    saved.value = true
    savedVia.value = outcome.via
    savedPath.value = outcome.path || targetPath || ''
    // 手动保存成功，自动保存那条失败提示就没意义了。
    autoSaveNote.value = ''
    bridge.toast(savedPath.value ? `已保存：${savedPath.value}` : '录像已保存')
  } else {
    showNotice(`保存失败${outcome.message ? `：${outcome.message}` : ''}`)
  }
}

/**
 * 丢弃结果，回到待录制。
 *
 * 这里**必须重新取一次预览流**：结束录制时 stopCapture() 已经把采集流连同
 * 预览流一起释放了（`releasePreviewStream()`），直接切回 idle 的话预览区
 * 会停在占位态（只显示「整个屏幕」），用户以为预览坏了。
 * 与 onMounted / 切模式走的是同一条取流路径，保持行为一致。
 */
async function handleDiscard() {
  result.value = null
  saved.value = false
  savedPath.value = ''
  savedVia.value = ''
  autoSaveNote.value = ''
  stage.value = 'idle'
  clearNotice()
  // 结束录制时 stopCapture() 已经把预览流释放掉了，回空闲态必须重新取回来，
  // 否则预览区只剩「整个屏幕」占位（用户反馈的就是这个）。
  await restorePreview()
}

/** 打开录像所在位置。 */
async function handleReveal() {
  if (!savedPath.value) return
  const ok = await bridge.reveal(savedPath.value)
  if (!ok) bridge.toast('无法定位该文件，可能宿主未开放 file:read')
}

/** 复制录像路径。 */
async function handleCopyPath() {
  if (!savedPath.value) return
  const ok = await bridge.copyText(savedPath.value)
  bridge.toast(ok ? '已复制路径' : '复制失败')
}

// ---- F10 / Esc 快捷键 ------------------------------------------------------
/*
 * 键盘处理分两层，职责不同：
 *   ① 窗口内 keydown：常驻监听。录制中按 F10 结束，倒计时中按 F10 或 Esc 取消。
 *      常驻是必须的——倒计时阶段也需要能取消，而全局快捷键只在真正录制时才注册。
 *   ② 全局快捷键：只在录制期间注册。**窗口收起后这是唯一能结束录制的手段**，
 *      所以注册结果必须如实反映给用户（见 registerGlobalStop）。
 */

/** 窗口内按键处理。 */
function onWindowKeydown(event) {
  // 正在输入框里打字时不抢按键。
  const tag = event.target && event.target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return

  if (event.key === 'F10') {
    event.preventDefault()
    if (stage.value === 'recording') handleStop()
    else if (stage.value === 'countdown') cancelCountdownRun()
    return
  }
  // 倒计时期间允许用 Esc 取消（界面上的提示文案就是这么写的）。
  if (event.key === 'Escape' && stage.value === 'countdown') {
    event.preventDefault()
    cancelCountdownRun()
  }
}

/** 安装常驻的窗口内按键监听。 */
function installKeyHandler() {
  if (localStopHandler) return
  localStopHandler = onWindowKeydown
  window.addEventListener('keydown', localStopHandler)
}

/** 移除窗口内按键监听。 */
function removeKeyHandler() {
  if (!localStopHandler) return
  window.removeEventListener('keydown', localStopHandler)
  localStopHandler = null
}

/** 注册全局 F10（仅录制期间）。 */
async function registerGlobalStop() {
  shortcutReady.value = await bridge.registerShortcut('F10', () => {
    if (stage.value === 'recording') handleStop()
  })
}

/** 注销全局 F10。 */
function unregisterGlobalStop() {
  if (shortcutReady.value) {
    bridge.unregisterShortcut('F10')
    shortcutReady.value = false
  }
}

// ---- 生命周期 --------------------------------------------------------------
onMounted(async () => {
  /*
   * 置顶控制器窗口：这里**只**渲染那条控制条，别的什么都不做。
   *
   * 提前返回是刻意的 —— 这个窗口里不该去扫源、取流、装快捷键或读偏好：
   * 采集与录制都在主窗口那边，这边多做一步就是多一条会出错、且没人需要的路径。
   */
  if (isFloatWindow.value) {
    document.documentElement.dataset.theme = bridge.isDarkColors() ? 'dark' : 'light'
    /*
     * 订阅主窗口推来的状态，并报一次到（让主窗口把当前状态补过来）。
     * 心跳：超过 6 秒没收到主窗口的 ping 就判定失联，界面如实改口，
     * 而不是让用户对着一条永远停在 00:12 的控制条以为还在录。
     */
    removeFloatMessage = bridge.onFloatMessage((payload) => {
      const type = payload?.type
      // 任何一条消息都算「还通着」——心跳和状态推送都走这条路。
      floatLastSeenAt = Date.now()
      floatConnected.value = true
      if (type === 'state') {
        floatState.elapsed = Number(payload.elapsed) || 0
        floatState.size = Number(payload.size) || 0
        floatState.mode = String(payload.mode || 'fullscreen')
        floatState.saving = Boolean(payload.saving)
        floatState.savingText = String(payload.savingText || '')
      }
    })
    /*
     * 看门狗：6 秒没收到任何消息就改口。
     * 主窗口那边一旦被会话重置卸载、或宿主转发断了，这条控制条会永远停在最后一帧，
     * 界面上必须能看出「它已经不灵了」，否则用户以为还在录。
     */
    floatLastSeenAt = Date.now()
    floatWatchdog = window.setInterval(() => {
      if (Date.now() - floatLastSeenAt > 6000) floatConnected.value = false
    }, 2000)
    bridge.postToFloat({ type: 'ready' })
    return
  }

  loadPrefs()
  // 常驻按键监听：倒计时取消也要能用，所以不能等开始录制才装。
  installKeyHandler()
  /*
   * 顺序要紧：先取显示器清单（全屏模式的选中项由它决定），再扫窗口。
   * 反过来的话，全屏模式下的 ensureSelection 会在清单还空着时跑一遍，
   * 虽然随后 loadDisplay 会补上，但多一次无谓的空转。
   */
  await loadDisplay()
  await loadSources()

  // 一进来就把「根本录不了」这件事说清楚，而不是等用户点了按钮才报错。
  if (!bridge.canRecord) {
    showNotice('当前环境没有可用的屏幕采集通道，暂时无法录制。请把客户端更新到支持屏幕采集的版本。')
  }

  // 区域 / 全屏模式进入即准备画面。
  if (bridge.canRecord && mode.value !== 'window') await ensurePreviewStream()

  // 跟随宿主主题。
  if (props.api && typeof props.api.onThemeChange === 'function') {
    removeTheme = props.api.onThemeChange((theme) => {
      document.documentElement.dataset.theme = theme
    })
  } else if (bridge.isDarkColors()) {
    document.documentElement.dataset.theme = 'dark'
  }

  // 再次进入时刷新源列表与显示器清单（屏幕可能被插拔/改过分辨率）。
  if (props.api && typeof props.api.onPluginEnter === 'function') {
    removeEnter = props.api.onPluginEnter(async () => {
      if (stage.value !== 'idle') return
      await Promise.all([loadSources(), loadDisplay()])
      // 清单变了，选中的屏幕可能已不存在，且预览需要按新清单重取。
      if (mode.value === 'fullscreen' && bridge.canRecord) {
        releasePreviewStream()
        await ensurePreviewStream()
      }
    })
  }

  // 插件退出时彻底收尾，避免录制中断在半路。
  if (props.api && typeof props.api.onPluginOut === 'function') {
    removeOut = props.api.onPluginOut(() => {
      // 与 onBeforeUnmount 同一个理由：起录流程里的 await 之后不能再起录。
      disposed = true
      unregisterGlobalStop()
      if (cancelCountdown) cancelCountdown()
      stopCapture()
      /*
       * 插件退出时**必须**释放会话持有并显示窗口。
       *
       * 不释放的话，宿主会一直认为这个页面还在「保持存活」，从此不再重置它；
       * 窗口若正收着，用户又因为没有任务栏图标而找不回来。
       * 渲染层卸载时宿主也有兜底（会自动释放），但这里显式做一次语义更清楚、
       * 也能顺带把窗口恢复出来。
       */
      void releaseSessionHold()
    })
  }

  /*
   * 布局自检：只在**真的溢出**时才报告，避免平时刷屏。
   *
   * 背景：用户反馈「左边宽度没固定，右边被挤出容器」。这个现象在开发沙箱里
   * 用宿主的真实 DOM 结构 + 完整宿主 CSS 反复试都复现不出来，说明还有环境差异。
   * 与其继续猜，不如在真实客户端里量一次：一旦检测到配置栏越出可视区，
   * 就把每一层的宽度/溢出/计算样式打出来，直接定位是谁把宽度顶开的。
   */
  window.setTimeout(() => {
    try {
      const result = printLayoutDiagnosis()
      const broken = result?.判定?.配置栏右边缘越出视口 || result?.判定?.开始按钮右边缘越出视口
      if (!broken) {
        // 没坏就别打扰用户，只在控制台留一行确认。
        if (typeof console !== 'undefined') {
          console.info('[屏幕录制] 布局自检通过：配置栏未溢出。需要详情可在控制台执行 __screenRecorderLayout()')
        }
      }
    } catch (error) {
      if (typeof console !== 'undefined') console.warn('[屏幕录制] 布局自检失败', error)
    }
  }, 1200)
})

onBeforeUnmount(() => {
  // 先置位再收尾：起录流程里有 await，标记必须早于任何清理动作生效。
  disposed = true
  removeKeyHandler()
  unregisterGlobalStop()
  if (cancelCountdown) cancelCountdown()
  if (removeEnter) removeEnter()
  if (removeTheme) removeTheme()
  if (removeOut) removeOut()
  stopFloatHeartbeat()
  if (floatWatchdog) {
    window.clearInterval(floatWatchdog)
    floatWatchdog = null
  }
  if (removeFloatMessage) {
    removeFloatMessage()
    removeFloatMessage = null
  }
  stopCapture()
  // 组件销毁同样要释放持有 + 恢复窗口 + 关掉置顶控制器，理由见 onPluginOut 那段。
  void releaseSessionHold()
})

// ---- 交互回调 --------------------------------------------------------------
/**
 * 切换模式：重扫源、重建预览。
 *
 * `stage !== 'idle'` 一律不切（录制中、倒计时中、**结果页**都不切）。
 * 结果页那一档是用户反馈的缺陷：结果面板由 `stage` 决定，切模式**换不掉它** ——
 * 用户会看到「Tab 高亮了、界面还是结果页」。顶栏在结果页已被禁用（见模板里的
 * `:disabled`），这里再挡一道，保证即使有别的路径调进来也不会出现自相矛盾的状态。
 */
async function handleModeChange(next) {
  if (stage.value !== 'idle') return
  if (next === mode.value && !settingsOpen.value) return
  mode.value = next
  settingsOpen.value = false
  /*
   * 切模式时重置区域面板：面板是「框选完成后自动展开」的产物，
   * 离开区域模式（或回到还没框选的区域模式）就该收起，
   * 否则下次切回来会莫名其妙地先占着右栏宽度。
   */
  regionPanelOpen.value = false
  clearNotice()
  releasePreviewStream()
  persistPrefs()
  if (next === 'window') {
    if (!sources.value.length) await loadSources()
    // 切到窗口模式后原选中项是「屏幕」，必须换成第一个窗口。
    ensureSelection()
    if (bridge.canRecord && selectedSourceId.value) await ensurePreviewStream()
  } else {
    // 全屏模式依赖屏幕清单：还没有就补一次（拔插显示器后也会走这里刷新）。
    if (next === 'fullscreen' && !screenCatalog.value.length) await loadDisplay()
    ensureSelection()
    if (bridge.canRecord) await ensurePreviewStream()
  }
}

/**
 * 选择源（窗口模式选窗口 / 全屏模式选屏幕）：换流并预览该源。
 *
 * 全屏模式原本只改选中项、不换流，于是「换一块屏幕」看起来毫无反应 ——
 * 预览仍是上一块屏幕的画面。这里两种模式都重新取流。
 *
 * **注意不能只比 id 就早退**：窗口模式进入时会默认选中第一个窗口
 * （`ensureSelection`），但那一路并没有取流 —— 取窗口流要用户手势。
 * 若这里写 `id === selectedSourceId` 就直接 return，用户点第一行会「毫无反应」，
 * 右侧预览永远空着。所以判据是「同一个源**且已有活流**」才跳过。
 */
async function handleSelectSource(id) {
  if (stage.value !== 'idle') return
  const sameSource = id === selectedSourceId.value
  const hasLiveStream = Boolean(
    previewStream.value && previewStream.value.getVideoTracks().some((track) => track.readyState === 'live')
  )
  if (sameSource && hasLiveStream) return
  selectedSourceId.value = id
  if (mode.value === 'window' || mode.value === 'fullscreen') {
    releasePreviewStream()
    await ensurePreviewStream()
  }
}

/** 区域变化。 */
function handleRegionChange(next) {
  Object.assign(region, next)
}

/**
 * 选区所在的那块显示器。
 *
 * 覆盖层允许跨屏框选，而一路采集流只能来自一块屏，所以取「重叠最多」的那块
 * （见 lib/region.js 的 chooseDisplayForRect）。它同时决定了后续的坐标换算基准。
 */
const pickedDisplay = computed(() => {
  if (!pickedRect.value) return null
  return chooseDisplayForRect(displays.value, pickedRect.value, primaryDisplay.value?.id)
})

/** 选区所在显示器的序号，用于「屏幕 N」文案。 */
const pickedDisplayIndex = computed(() => {
  const target = pickedDisplay.value
  if (!target) return 0
  const index = displays.value.findIndex((item) => String(item.id) === String(target.id))
  return index >= 0 ? index : 0
})

/**
 * 选区在**采集流像素**里的矩形 —— 录制真正裁剪的范围。
 *
 * 依赖三样东西一起算：框选结果（DIP）、所在显示器的 bounds/scaleFactor、
 * 采集流的真实分辨率。原始值放进 `region`，供合成器裁剪。
 */
const pickedPixelRect = computed(() => {
  if (!pickedRect.value) return null
  return regionToVideoRect(pickedDisplay.value, pickedRect.value, sourceSize)
})

/**
 * 让用户在**真实桌面**上框选区域。
 *
 * 走 `api.overlay.selectRegion()`：宿主在所有显示器之上盖一层透明覆盖层，
 * 用户直接对着自己的屏幕拖。这正是用户要的交互，而不是把画面投射进插件窗口。
 *
 * 两点必须注意：
 *   · 必须在用户手势里调用（点击即调，不要 await 别的再调），否则会被拒；
 *   · 框选期间插件窗口自己不取流 —— 覆盖层盖住一切，预览也没意义。
 */
async function handlePickRegion() {
  if (picking.value || busy.value) return
  picking.value = true
  clearNotice()
  try {
    const result = await bridge.selectRegion()
    if (!result.ok) {
      if (result.code === 'CANCELED') return
      if (result.code === 'NOT_SUPPORTED') {
        showNotice('当前宿主未开放桌面级区域选区，已退回「在插件窗口内框选」。')
        return
      }
      showNotice(`框选失败${result.message ? `：${result.message}` : ''}`)
      return
    }
    pickedRect.value = result.rect
    /*
     * 换流：选区可能落在另一块屏上，必须按新的目标屏重新取流，
     * 否则裁剪基准还是上一块屏，录出来的位置会错位。
     * 取到流之后再量一次像素矩形（此时才有真实分辨率）。
     */
    releasePreviewStream()
    if (bridge.canRecord) await ensurePreviewStream()
    syncPickedRegion()
    /*
     * 框选完成 → 自动展开右侧配置栏（用户要求）。
     * 放在取流之后：面板里的「开始录制」要等流和像素矩形都就绪才是可用的，
     * 先展开会闪一下不可用状态。
     */
    regionPanelOpen.value = true
  } finally {
    picking.value = false
  }
}

/** 把选区结果同步到 `region`（采集流像素坐标）。 */
function syncPickedRegion() {
  const px = pickedPixelRect.value
  if (!px || px.width < 8 || px.height < 8) return false
  Object.assign(region, px)
  return true
}

/** 清除框选结果。 */
function clearPickedRegion() {
  pickedRect.value = null
  Object.assign(region, { x: 0, y: 0, width: 0, height: 0 })
  // 没有选区就没有预览，右侧配置栏也跟着收回，回到引导形态。
  regionPanelOpen.value = false
}
</script>

<template>
  <div class="sr-root" :data-stage="isFloatWindow ? 'float' : stage">
    <!--
      置顶悬浮控制器窗口：这个页面里**只有**那条控制条。
      宿主开的是一个透明无边框置顶小窗，所以这里不能有任何底色、内边距或其它结构，
      否则窗口里会出现一块多余的底板（透明窗的空白区域是看得见的）。
    -->
    <template v-if="isFloatWindow">
      <RecordingBar
        class="float-control"
        floating
        draggable
        :connected="floatConnected"
        :elapsed="floatState.elapsed"
        :size="floatState.size"
        :mode="floatState.mode"
        :saving="floatState.saving"
        :saving-text="floatState.savingText"
        @stop="emitFloatStop"
        @dragstart="emitFloatDrag('drag-start')"
        @dragmove="emitFloatDrag('drag-move')"
        @dragend="emitFloatDrag('drag-end')"
      />
    </template>

    <template v-else>
    <!-- 隐藏的采集 video：合成器与像素尺寸都从这里取，避免被界面卸载影响 -->
    <video ref="captureVideo" class="capture-video" muted playsinline autoplay />

    <!--
      录制中：整窗收缩为一条悬浮控制条。
      控制器已经弹到桌面上时（floatWindowActive）这里就不再渲染一条 ——
      两条一样的控制条会让人分不清哪条是真的。
    -->
    <div v-if="stage === 'recording'" class="recording-shell">
      <RecordingBar
        v-if="!floatWindowActive"
        :elapsed="elapsed"
        :size="recordedBytes"
        :mode="mode"
        :saving="saving"
        :saving-text="savingText"
        @stop="handleStop"
      />
      <p v-else class="floating-note">
        录像控制器已浮在桌面最上层，可在任意应用中操作；按 <kbd>F10</kbd> 或点控制器上的「结束」停止录制。
      </p>
    </div>

    <template v-else>
      <AppHeader
        :mode="mode"
        :settings-open="settingsOpen"
        :disabled="stage === 'result'"
        @update:mode="handleModeChange"
        @open-settings="openSettings"
      />

      <!-- 设置页 -->
      <SettingsPage
        v-if="settingsOpen"
        :prefs="prefs"
        :host="{
          hasFileWriteApi: bridge.hasFileWriteApi,
          hasSaveDialog: bridge.hasSaveDialog,
          hasStandardPaths: bridge.hasStandardPaths,
          hasFileGrant: bridge.hasFileGrant
        }"
        :target-dir="settingsTargetDir.dir"
        :target-dir-source="settingsTargetDir.source"
        :platform="bridge.getPlatform()"
        @update:prefs="Object.assign(prefs, $event); persistPrefs()"
        @close="settingsOpen = false"
        @pick-dir="handlePickSaveDir"
      />

      <!-- 结果页 -->
      <ResultPanel
        v-else-if="stage === 'result'"
        :result="result"
        :saving="saving"
        :saved="saved"
        :saved-path="savedPath"
        :saved-via="savedVia"
        :auto-save-note="autoSaveNote"
        :auto-save="prefs.autoSave"
        @save="handleSave"
        @discard="handleDiscard"
        @reveal="handleReveal"
        @copy-path="handleCopyPath"
      />

      <!-- 主工作区 -->
      <!--
        class 用 sr- 前缀，**不能**叫 workspace：
        宿主自己的样式表里有 `.app-shell.light .workspace { display:grid;
        grid-template-rows: 82px 1fr }`，优先级 (0,3,0) 高于插件骨架的 (0,2,0)，
        会把这块布局变成两行 grid —— 预览被压进 82px 那行、配置栏掉到下面。
        客户端截图就是这么坏的。凡是通用名（workspace / content / actions…）
        都可能被宿主命中，所以插件自有结构一律带 sr- 前缀。
      -->
      <div v-else class="sr-workspace">
        <main class="sr-content">
          <p v-if="notice" class="notice">
            <span class="notice-text">{{ notice }}</span>
            <button type="button" class="notice-close" @click="clearNotice">知道了</button>
          </p>

          <!--
            窗口模式：左边挑窗口，右边**预览它的实时画面**。
            列表只给标题和图标，同名窗口（多个「设置」「终端」）很容易选错，
            预览让「选中的是哪个窗口」变成所见即所得。
          -->
          <div v-if="mode === 'window'" class="sr-window-mode">
            <WindowList
              :sources="modeSources"
              :selected-id="selectedSourceId"
              :loading="sourcesLoading"
              :available="bridge.canPickWindow"
              :error="sourcesError"
              @select="handleSelectSource"
              @refresh="loadSources"
            />

            <WindowPreview
              class="sr-window-preview"
              :stream="previewStream"
              :source="selectedSource"
              :available="bridge.canPickWindow"
              :recording="stage === 'recording'"
            />
          </div>

          <template v-else>
            <!--
              区域模式有两套选区界面，按宿主能力二选一：
                · 宿主开放了 overlay.selectRegion → 在**真实桌面**上框选（用户要的就是这个）；
                · 否则退回插件窗口内的选区画布（功能仍是真裁剪，只是交互不同）。
            -->
            <RegionPick
              v-if="showRegion && useDesktopRegion"
              :rect="pickedRect"
              :display="pickedDisplay"
              :display-index="pickedDisplayIndex"
              :pixel="pickedPixelRect"
              :stream="previewStream"
              :prefs="prefs"
              :busy="busy"
              :picking="picking"
              :recording="stage === 'recording'"
              :show-float-bar="!regionPanelOpen"
              @pick="handlePickRegion"
              @clear="clearPickedRegion"
              @update:audio="prefs.audio = $event; persistPrefs()"
              @update:ops="prefs.ops = $event; persistPrefs()"
              @start="handleStart"
            />

            <RegionOverlay
              v-else-if="showRegion"
              :stream="previewStream"
              :source-size="sourceSize"
              :prefs="prefs"
              :busy="busy"
              @update:region="handleRegionChange"
              @update:audio="prefs.audio = $event; persistPrefs()"
              @update:ops="prefs.ops = $event; persistPrefs()"
              @start="handleStart"
            />

            <ScreenPreview
              v-else
              :stream="previewStream"
              :display="primaryDisplay"
            />
          </template>

          <!-- 全屏模式：多屏时让用户挑要录哪一块屏幕（单屏时不显示） -->
          <ScreenPicker
            v-if="showScreenPicker"
            class="content-picker"
            :screens="screenOptions"
            :selected-id="selectedSourceId"
            :disabled="busy || stage !== 'idle'"
            @select="handleSelectSource"
          />
        </main>

        <!--
          区域模式：框选完成后自动展开（用户要求），未框选时不占宽度，
          把整幅宽度留给「在真实屏幕上框选」的引导。
          全屏 / 窗口模式始终显示。
        -->
        <SettingsPanel
          v-if="showSettingsPanel"
          :mode="mode"
          :prefs="prefs"
          :busy="busy || stage === 'countdown'"
          :can-record="bridge.canRecord"
          :can-pick-window="bridge.canPickWindow"
          @update:countdown="prefs.countdown = $event; persistPrefs()"
          @update:audio="prefs.audio = $event; persistPrefs()"
          @update:ops="prefs.ops = $event; persistPrefs()"
          @update:quality="prefs.quality = $event; persistPrefs()"
          @start="handleStart"
        />
      </div>
    </template>

    <!--
      倒计时遮罩。
      
      **必须挂在根节点上，不能放在内容区里**：放在 `.sr-content` 里时它只盖住左边
      那块内容（预览 + 列表），顶部的模式 Tab 栏与右侧配置栏都露在外面 ——
      用户仍能点 Tab 切模式、改配置，而倒计时已经在跑了，那些操作要么被忽略、
      要么让正在准备的录制换掉目标。用户明确要求「遮罩层覆盖整个界面」。
      
      挂到这里之后它是 `.sr-root` 的直接子元素，配 `position:absolute; inset:0`
      正好盖满整个插件窗口（含顶栏与配置栏）。用 absolute 而不是 fixed：
      fixed 的定位基准是「最近的有 transform/filter/backdrop-filter 的祖先」，
      一旦将来某层加了这些属性就会突然失效；absolute 相对 `.sr-root` 更稳。
    -->
    <div v-if="stage === 'countdown'" class="countdown">
      <div class="countdown-card">
        <span class="countdown-num">{{ countdownLeft }}</span>
        <p class="countdown-tip">即将开始录制，按 Esc 或 F10 取消</p>
        <button type="button" class="countdown-cancel" @click="cancelCountdownRun">取消</button>
      </div>
    </div>
    </template>
  </div>
</template>

<style>
/*
 * 置顶控制器窗口的透明底。
 *
 * 必须放在**非 scoped** 块里：宿主给这个窗口设了 transparent: true，
 * 任何一层留下白底都会在桌面上显示成一个方块。html/body 的底色由宿主页面决定，
 * 插件管不到它的样式表，所以这里用 :has 从根节点往下兜 —— 只有「这个页面里
 * 有置顶控制条」时才清底色，主界面不受影响。
 */
html:has(.sr-root[data-stage='float']),
body:has(.sr-root[data-stage='float']) {
  background: transparent !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden !important;
}

/* 主题变量：跟随宿主深浅色。 */
.sr-root {
  --sr-text: #1f2328;
  --sr-text-muted: #6b7280;
  --sr-surface: #ffffff;
  --sr-surface-raised: #ffffff;
  /*
   * 顶部模式栏的底色。
   * 必须与 --sr-surface-raised 不同：选中 Tab 是白底胶囊，如果栏底色也是白的，
   * 「高亮底色」就完全看不出来了（参考图里栏是 #f4f4f4、选中项是 #ffffff）。
   */
  --sr-header: #f4f4f4;
  --sr-stage: #f7f8fa;
  --sr-hover: #f1f2f4;
  --sr-selected: #fdeee0;
  --sr-border: #e6e8eb;
  --sr-border-strong: #d3d7dd;
  --sr-grid: #eef0f3;
  --sr-accent: #e58f54;
  --sr-accent-hover: #d97f43;
  --sr-danger: #e53935;
  --sr-danger-hover: #cc2f2b;
  --sr-ok-bg: #e8f5ec;
  --sr-ok-text: #1f7a44;
  --sr-warn-bg: #fdf3e6;
  --sr-warn-text: #96601f;

  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 0;
  color: var(--sr-text);
  background: var(--sr-surface);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 13px;
}

:root[data-theme='dark'] .sr-root {
  --sr-text: #e8eaed;
  --sr-text-muted: #9aa0a6;
  --sr-surface: #1c1f24;
  --sr-surface-raised: #24282e;
  /* 深色下栏底色比选中项更深，保证白/亮底胶囊仍然显眼。 */
  --sr-header: #14161a;
  --sr-stage: #15181c;
  --sr-hover: #2a2f36;
  --sr-selected: #3a2c1e;
  --sr-border: #2e333a;
  --sr-border-strong: #3d434b;
  --sr-grid: #23272d;
  --sr-accent: #e58f54;
  --sr-accent-hover: #f0a06a;
  --sr-danger: #e53935;
  --sr-danger-hover: #f04b47;
  --sr-ok-bg: #1d3128;
  --sr-ok-text: #7fd0a0;
  --sr-warn-bg: #3a2f1c;
  --sr-warn-text: #e8bd7a;
}
</style>

<style scoped>
/* 采集用 video 必须真实解码，所以不能 display:none，用 1px 透明方式隐藏。 */
.capture-video {
  position: fixed;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  opacity: 0.01;
  pointer-events: none;
  z-index: -1;
}

.recording-shell {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 0;
  padding: 10px 12px;
  background: var(--sr-surface);
}

/* 控制器已经在桌面上时，窗口里只留一句说明，不再重复摆一条控制条。 */
.floating-note {
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 12px;
  line-height: 1.7;
  text-align: center;
}

.floating-note kbd {
  padding: 1px 5px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 4px;
  background: var(--sr-surface-raised);
  color: var(--sr-text);
  font-family: Consolas, "Courier New", monospace;
  font-size: 11px;
}

.sr-workspace {
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
}

.sr-content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 13px 15px;
}

.notice {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
  margin: 0;
  padding: 8px 11px;
  border-radius: 7px;
  background: var(--sr-warn-bg);
  color: var(--sr-warn-text);
  font-size: 12px;
  line-height: 1.55;
}

.notice-text {
  flex: 1;
  min-width: 0;
}

.notice-close {
  flex: none;
  padding: 2px 8px;
  border: 1px solid currentColor;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  opacity: 0.8;
}

.notice-close:hover {
  opacity: 1;
}

/*
 * 倒计时遮罩：铺满**整个插件窗口**（含顶部模式栏与右侧配置栏）。
 *
 * 它挂在 `.sr-root` 下而不是内容区里 —— 放内容区时只盖住左边预览那块，
 * 顶栏的 Tab 与右侧配置栏都露在外面还能点，用户会在倒计时期间误切模式/改配置。
 */
.countdown {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(12, 15, 20, 0.55);
  backdrop-filter: blur(2px);
  /*
   * z-index 必须高于窗口内所有常规内容：顶栏与配置栏都没有建立层叠上下文，
   * 给 5 足够盖住它们；置顶控制条那类真正的独立窗口不受此影响。
   */
  z-index: 20;
}

.countdown-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 22px 34px;
  border-radius: 12px;
  background: var(--sr-surface-raised);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.28);
}

.countdown-num {
  color: var(--sr-danger);
  font-size: 54px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  animation: pop 0.42s ease-out;
}

@keyframes pop {
  0% { transform: scale(1.35); opacity: 0.4; }
  100% { transform: scale(1); opacity: 1; }
}

.countdown-tip {
  margin: 0;
  color: var(--sr-text-muted);
  font-size: 12px;
}

.countdown-cancel {
  margin-top: 4px;
  padding: 5px 14px;
  border: 1px solid var(--sr-border-strong);
  border-radius: 6px;
  background: var(--sr-surface);
  color: var(--sr-text-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.countdown-cancel:hover {
  border-color: var(--sr-accent);
  color: var(--sr-accent);
}

/* 窄窗：内容区与配置栏都收紧 */
@media (max-width: 700px) {
  .sr-content {
    padding: 10px 11px;
    gap: 7px;
  }
}
</style>

<!--
  骨架契约（故意放在**非 scoped** 块里）。

  这些规则决定整个界面的「骨架」：谁能吃高度、谁横向并排、谁内部滚动。
  它们**不依赖 data-v-* 属性**，所以即使 scoped 样式整体失效，界面也不会散架。

  为什么必须存在这一层（真实故障）：
  客户端的插件样式由本插件在运行时写进 <style> 节点。一旦 scoped 选择器
  （[data-v-xxx]）没命中，而组件里又只有 scoped 规则，骨架就会全部退化成
  display:block —— 实测后果：
    · .workspace 不再是 row → 配置栏掉到预览**下面**；
    · .preview 不再是 flex → .frame 撑不出高度，内部 video/占位块按内容展开，
      文档高度从 559px 涨到 1417px，预览被挤成一条红边；
    · <svg> 图标退回浏览器默认 300×150，把所在行撑到 483px。
  所以「骨架」必须有一份与 scoped 无关的兜底，并且**覆盖到每一层**。

  维护约定：新增结构性容器时，必须在下面补一条对应规则，
  否则 .tools/check-skeleton.mjs 的「两种模式几何一致」断言会失败。
-->
<style>
/*
 * ---- 根容器：纵向，父级高度不确定时给下限 ----
 *
 * `max-width: 100%` 不是冗余，是**必需的兜底**（客户端实测故障）：
 * 宿主把插件挂在一个 inline-block / shrink-to-fit 的容器里时，`width:100%` 解析的是
 * 「内容想要的宽度」而不是视口宽度 —— 窗口模式下左侧列表里那些很长的窗口标题
 * 会把根容器撑到比视口还宽（实测 930px / 视口 859px），
 * 于是 **右侧配置栏被挤出窗口右边、连「开始录制」按钮都被裁掉**。
 *
 * `max-width: 100%` 与 `min-width: 0` 是**防御性**声明，各司其职：
 *   · width:100%     —— 父级有确定宽度时铺满；
 *   · max-width:100% —— 父级是 shrink-to-fit 时也不许超过它；
 *   · min-width:0    —— 解除 grid/flex 项默认的 min-width:auto 下限，
 *                       让根容器能被真正压缩，而不是被内容的固有宽度顶住。
 *
 * 注意**故意不加** `overflow-x: hidden`：万一真的溢出，隐藏只会把右栏
 * 直接裁掉（正是用户反馈的现象），而不会修好任何东西 —— 宁可让它可滚，
 * 也不要制造「看不见但存在」的假象。
 */
.sr-root {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: 100%;
  min-height: 480px;
  /*
   * 倒计时遮罩是 `.sr-root` 的直接子元素，靠 `position:absolute; inset:0` 铺满整窗。
   * 没有这一行，absolute 会继续往上找定位祖先，最终以**初始包含块**为基准 ——
   * 遮罩照样能盖住视口，但一旦将来某层加了 position 就会突然错位。
   * 这里显式声明基准，语义清楚且不依赖外部条件。
   */
  position: relative;
}

/*
 * 采集用 video：**必须脱离文档流**。
 * 它只用来解码供合成器取帧，不该占据布局。scoped 失效时它会变成一个
 * 751×150 的块级元素，凭空把整页顶高 150px。
 */
.sr-root .capture-video {
  position: fixed;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  opacity: 0.01;
  pointer-events: none;
  z-index: -1;
}

/* ---- 顶部栏 ---- */
.sr-root .app-header {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 46px;
  padding: 0 12px;
  /* 与组件内一致：允许被压窄，否则定宽胶囊会把整棵树顶宽、挤掉右侧配置栏 */
  min-width: 0;
}

.sr-root .tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  /* 三个模式胶囊永不换行，优先保留完整模式名。 */
  flex-wrap: nowrap;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.sr-root .tabs::-webkit-scrollbar {
  display: none;
}

.sr-root .tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px;
  white-space: nowrap;
}

.sr-root .settings {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  margin-left: auto;
  padding: 0 11px;
  white-space: nowrap;
}

/* ---- 工作区：左内容 + 右配置，横向并排 ---- */
.sr-root .sr-workspace {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: stretch;
  flex: 1 1 auto;
  /* 下限是必须的：父级高度不确定时 flex:1 可能分配到 0，工作区就会塌掉 */
  min-height: 320px;
  /*
   * 横向同理：`min-width:0` 让这一行可以被压缩到比内容更窄。
   * 不加的话，左侧窗口列表里的长标题（`white-space:nowrap`，min-content 就是整条标题）
   * 会通过 flex 项的默认 `min-width:auto` 把整行顶宽，右侧配置栏随之被挤出容器。
   */
  min-width: 0;
}

.sr-root .sr-content {
  display: flex;
  flex-direction: column;
  /*
   * `flex: 1 1 0%`（basis = 0）而不是 `1 1 auto`：
   * auto 的基准是**内容宽度**，宿主容器宽度不确定时（宿主用 grid/auto 布局），
   * 左侧内容会参与决定这一行有多宽 —— 窗口列表里的长标题能把右栏挤出去。
   * 基准给 0 之后，左栏宽度**只由容器剩余空间决定，与内容无关**，
   * 右栏那 268px 因此永远拿得到。
   * `min-width: 0` 再解除 flex 项默认的 min-width:auto 下限。
   */
  flex: 1 1 0%;
  min-width: 0;
  min-height: 0;
}

.sr-root .settings-panel {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
  width: 268px;
  min-height: 0;
}

/* 配置栏内部：中间可滚动，底部操作区固定 */
.sr-root .settings-panel .scroll {
  display: flex;
  flex-direction: column;
  gap: 17px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 16px 18px;
  overflow-y: auto;
}

.sr-root .settings-panel .actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
  padding: 12px 18px 15px;
}

.sr-root .settings-panel .actions .hint {
  margin: 0;
  white-space: nowrap;
}

.sr-root .settings-panel .actions .start {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  margin-left: auto;
  padding: 0 18px;
  white-space: nowrap;
}

/*
 * ---- 各模式的包裹层 ----
 * 这几层原本只写在各自组件的 scoped 块里，一旦失效就退化成 display:block：
 * 里面的 .frame 只有 min-height:220px 撑不出确定高度，而 .frame 内的
 * <video>/占位块按内容高度展开，整条链一路顶到 1000px 以上。
 */
.sr-root .preview,
.sr-root .region,
.sr-root .result {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.sr-root .preview,
.sr-root .region {
  gap: 9px;
}

/* 结果页是「左预览 + 右信息」的横向布局 */
.sr-root .result {
  flex-direction: row;
  gap: 16px;
  padding: 16px 18px;
}

/* 预览框：吃掉包裹层的剩余高度，同时保住尺寸下限 */
.sr-root .frame {
  flex: 1 1 auto;
  min-height: 220px;
}

.sr-root .region .stage,
.sr-root .result .stage {
  flex: 1 1 auto;
  min-height: 240px;
}

/* 结果页的信息列不该被压缩 */
.sr-root .result .meta {
  flex: 0 0 auto;
  min-width: 0;
}

/* ---- 窗口模式：左列表 + 右预览 ---- */
/*
 * 列表给一个**固定宽度**，预览吃掉剩余空间。
 * 刻意不按内容撑开：窗口标题可以非常长（浏览器标题能到上百字符），
 * 让列表按内容定宽会把预览挤没（这正是「左边没固定宽、右边被挤出容器」的同款坑）。
 */
.sr-root .sr-window-mode {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 10px;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

/*
 * 注意选择器写成 `.sr-window-mode .window-list`（而非单独一个 class）：
 * 下面「窗口列表」那段有一条 `.sr-root .window-list { flex: 1 1 auto }`，
 * 与 `.sr-root .sr-window-list` **同优先级**且在其后 —— 单靠一个 class 会被它压掉，
 * 列表就又变成可伸长的、把预览挤没。这里用两级选择器提高优先级，稳定胜出。
 * （这也是为什么模板里不给 WindowList 挂 `sr-window-list`：光挂 class 不解决问题。）
 */
.sr-root .sr-window-mode .window-list {
  flex: 0 0 auto;
  width: 268px;
  min-width: 0;
  /* 两栏并排时不该再占满高度，交给外层对齐 */
  min-height: 0;
}

.sr-root .sr-window-preview {
  flex: 1 1 auto;
  min-width: 0;
}

/*
 * 窄窗（宿主最小宽度 680、减去配置栏后留给这里的更少）：
 * 列表再压窄一点，优先保证预览有可用面积。
 */
@media (max-width: 900px) {
  .sr-root .sr-window-mode .window-list {
    width: 216px;
  }
}

/* ---- 窗口列表：头部固定 + 列表滚动 ---- */
.sr-root .window-list {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 260px;
  overflow: hidden;
}

.sr-root .window-list .head {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: none;
  padding: 8px 9px;
}

.sr-root .window-list .head .search {
  flex: 1 1 auto;
  min-width: 0;
}

.sr-root .window-list .body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

/* ---- 设置页：头部固定 + 内容滚动 ---- */
.sr-root .settings-page {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
}

.sr-root .settings-page .page-head {
  display: flex;
  align-items: center;
  flex: none;
  padding: 13px 20px 10px;
}

.sr-root .settings-page .page-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 20px 18px;
  overflow-y: auto;
}

/* ---- 录制中：整窗收缩为一条控制条 ---- */
.sr-root .recording-shell {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 0;
  padding: 10px 12px;
}

/*
 * 置顶控制器窗口：整页**只有一个控制条**，其余全透明。
 *
 * 宿主开的是 transparent + frame:false 的窗口，所以这里必须把根节点与 html/body
 * 的底色、内边距、最小高度全部清掉 —— 留任何一块底板，用户都会在桌面上看到
 * 一个方块（透明窗里的空白区域是看得见的，不是隐形的）。
 * 骨架契约块里 `.sr-root` 有 min-height:480px 与 flex 布局，那是给主界面用的，
 * 这里必须显式覆盖，否则控制条会被顶在一个 480px 高的透明窗里。
 */
.sr-root[data-stage='float'] {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  max-width: none;
  background: transparent;
  overflow: hidden;
}

.sr-root[data-stage='float'] .float-control {
  width: 100%;
  height: 100%;
}

/*
 * 图标基元（UiIcon 的根 <svg>）。
 * scoped 失效时 svg 会退回浏览器默认尺寸 300×150（实测把所在行撑到 483px 高），
 * 连带把预览、说明文字、底部按钮全部顶出视口。这里补上尺寸与不收缩，
 * 保证「图标坏掉」最多是变大小，而不会破坏骨架。
 */
.sr-root .ui-icon {
  display: block;
  width: 1em;
  height: 1em;
  flex: none;
}

/*
 * ---- 录像控制器（骨架契约）----
 *
 * 为什么它必须有一份非 scoped 的兜底：置顶控制器窗口里**只有这一条东西**。
 * 实测（`.tools/_probe-noscope2.mjs` 的做法：挂载后再抹掉 data-v-*）scoped 一旦失效，
 * 这条控制条会退化成 `display:block` + 透明底 + 无圆角的一根隐形条：
 *   display:block / border-radius:0 / background:transparent / backdrop:none
 * 主界面出这个问题时用户还能看出「布局塌了」，而这里用户看到的是**桌面上什么都没有**——
 * 既不知道在录，也点不到「结束」，只能去按 F10。所以骨架层必须兜住：
 * 布局（横排、高度、圆角、材质）与按钮的可点性都写死在这里，与 scoped 无关。
 */
.sr-root .rec-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  height: 52px;
  padding: 0 12px 0 14px;
  border-radius: 999px;
  background: rgba(28, 30, 34, 0.86);
  color: #ffffff;
  overflow: hidden;
}

/* 置顶形态撑满窗口；窗口本身就是那个小窗，不该有内外边距。 */
.sr-root[data-stage='float'] .rec-bar {
  width: 100%;
  height: 100%;
}

.sr-root .rec-bar .pulse {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex: none;
}

.sr-root .rec-bar .core {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ff453a;
}

.sr-root .rec-bar .ring {
  position: absolute;
  inset: 0;
  border: 2px solid #ff453a;
  border-radius: 50%;
}

.sr-root .rec-bar .clock {
  flex: none;
  font-size: 17px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.sr-root .rec-bar .size {
  flex: none;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  opacity: 0.62;
}

.sr-root .rec-bar .sep {
  width: 1px;
  height: 18px;
  flex: none;
  background: rgba(255, 255, 255, 0.16);
}

.sr-root .rec-bar .mode {
  flex: none;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  font-size: 11.5px;
  white-space: nowrap;
}

.sr-root .rec-bar .hint,
.sr-root .rec-bar .offline {
  margin-left: auto;
  flex: none;
  font-size: 11.5px;
  white-space: nowrap;
  opacity: 0.66;
}

/* 结束按钮：scoped 失效时最容易「点不到」的就是它，所以尺寸与配色都兜死。 */
.sr-root .rec-bar .stop {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: none;
  height: 34px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: #ff453a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.sr-root .rec-bar .stop-icon {
  font-size: 12px;
}

/* 窄窗降级：与组件内规则一致的非 scoped 版，省掉非必要信息。 */
@media (max-width: 700px) {
  .sr-root .rec-bar .size,
  .sr-root .rec-bar .sep,
  .sr-root .rec-bar .hint {
    display: none;
  }
}

/* 减弱透明：材质做实心（与组件内规则一致的非 scoped 版）。 */
@media (prefers-reduced-transparency: reduce) {
  .sr-root .rec-bar {
    background: #1c1e22;
  }
}

/* 勾选项保持横排，否则复选框/图标/文字会各占一行 */
.sr-root .ui-check {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.sr-root .ui-check .box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  flex: none;
}

/*
 * 倒计时遮罩铺满整个插件窗口。
 *
 * 它现在是 `.sr-root` 的直接子元素（不再是内容区里的那块），所以这里只需确认
 * 定位与层级：scoped 失效时也不能退化成文档流里的一个块（那会把整页顶高）。
 */
.sr-root .countdown {
  position: absolute;
  inset: 0;
  z-index: 20;
}

/* ---- 窄窗适配（与组件内规则保持一致的非 scoped 版） ---- */
@media (max-width: 760px) {
  .sr-root .result {
    flex-direction: column;
  }
}

@media (max-width: 700px) {
  .sr-root .settings-panel {
    width: 218px;
  }

  .sr-root .settings-panel .scroll {
    padding: 13px;
    gap: 14px;
  }

  .sr-root .settings-panel .actions {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 11px 13px 13px;
  }

  .sr-root .settings-panel .actions .start {
    margin-left: 0;
  }

  .sr-root .settings-label {
    display: none;
  }
}
</style>
