<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const DEFAULT_CIPHER = 'V1.1.0@@JGUGxhdCUyVG91cmw9JTExNDMwJTJGRlQyNDA3MzFORF9fPTQzUjAxJl9fUk1FX189MTc4MDEmX19USU==@@@@@@@@MzkyNDE3OQ'
// 用于首次打开插件时展示可直接运行的 TCipher 示例。
const TEXT_PREVIEW_LIMIT = 16000
// 原始文本和 URL 解码文本的默认预览长度。
const PARAM_PREVIEW_LIMIT = 120
// 参数值默认预览长度，避免超长内容阻塞界面。
const ROW_PREVIEW_LIMIT = 200
// 参数表默认展示行数。

const props = defineProps({
  /** 宿主传入的插件运行参数与公开 API。 */
  config: { type: Object, default: () => ({}) },
  /** 插件打开时由宿主传入的文本。 */
  initialText: { type: String, default: '' },
  /** 当前进入动作，通常包含命中的文本载荷。 */
  enterAction: { type: Object, default: null },
  /** 宿主公开插件 API。 */
  api: { type: Object, default: null }
})
// 宿主注入的插件属性集合。

const cipherInput = ref('')
// 当前待解码的 TCipher 密文。
const rawOutput = ref('')
// TCipher Base64 解码后的原始结果。
const uriOutput = ref('')
// 对原始结果执行 URL 解码后的文本。
const jsonOutput = ref('')
// 将解码内容或参数对象格式化后的 JSON 文本。
const paramsRows = ref([])
// URL 查询参数的键值行。
const paramsObject = ref({})
// URL 查询参数对象，重复键会保留为数组。
const paramsMessage = ref('')
// 参数解析为空时的提示文案。
const errorMessage = ref('')
// 最近一次解码错误。
const activeTab = ref('uri')
// 当前结果面板。
const decoding = ref(false)
// 是否正在执行解码。
const notice = ref('')
// 面向用户的轻量操作反馈。
const rawExpanded = ref(false)
// 是否展示完整原始结果。
const uriExpanded = ref(false)
// 是否展示完整 URL 解码结果。
const jsonExpanded = ref(false)
// 是否展示完整 JSON 结果。
const rowsExpanded = ref(false)
// 是否展示全部参数行。
const expandedRows = ref({})
// 已展开完整值的参数行索引。
let removeEnterListener = null
// 宿主再次进入插件时的事件取消函数。

const rawPreview = computed(() => rawExpanded.value ? rawOutput.value : rawOutput.value.slice(0, TEXT_PREVIEW_LIMIT))
// 根据展开状态生成原始结果预览。
const uriPreview = computed(() => uriExpanded.value ? uriOutput.value : uriOutput.value.slice(0, TEXT_PREVIEW_LIMIT))
// 根据展开状态生成 URL 解码结果预览。
const jsonPreview = computed(() => jsonExpanded.value ? jsonOutput.value : jsonOutput.value.slice(0, TEXT_PREVIEW_LIMIT))
// 根据展开状态生成 JSON 结果预览。
const visibleRows = computed(() => rowsExpanded.value ? paramsRows.value : paramsRows.value.slice(0, ROW_PREVIEW_LIMIT))
// 根据展开状态生成参数表可见行。
const hasRawOverflow = computed(() => rawOutput.value.length > TEXT_PREVIEW_LIMIT)
// 判断原始结果是否需要显示展开按钮。
const hasUriOverflow = computed(() => uriOutput.value.length > TEXT_PREVIEW_LIMIT)
// 判断 URL 解码结果是否需要显示展开按钮。
const hasJsonOverflow = computed(() => jsonOutput.value.length > TEXT_PREVIEW_LIMIT)
// 判断 JSON 结果是否需要显示展开按钮。
const hasRowsOverflow = computed(() => paramsRows.value.length > ROW_PREVIEW_LIMIT)
// 判断参数表是否需要显示展开按钮。
const inputLength = computed(() => cipherInput.value.length)
// 当前输入密文长度。
const outputLength = computed(() => uriOutput.value.length)
// 当前 URL 解码结果长度。
const statusLabel = computed(() => errorMessage.value ? '解码失败' : uriOutput.value ? '已完成' : '等待输入')
// 根据结果状态生成状态标签。
const statusTone = computed(() => errorMessage.value ? 'danger' : uriOutput.value ? 'success' : 'idle')
// 根据结果状态生成主题色类别。

/** 更新插件内反馈，并按需调用宿主通知能力。 */
function notifyUser(message, title = 'TCipher 解码器', useSystemNotification = false) {
  notice.value = message
  if (useSystemNotification && props.api && typeof props.api.showNotification === 'function') {
    try {
      Promise.resolve(props.api.showNotification(message, title)).catch(() => {})
    } catch (error) {
      return
    }
  }
}

/** 使用 UTF-8 将 Base64 文本解码为 Unicode 字符串。 */
function base64DecodeUtf8(input) {
  const cleaned = input.replace(/[^A-Za-z0-9+/=]/g, '')
  // 移除分片交换过程中产生的分隔符和空白字符。
  let binary = ''
  // 保存 atob 生成的二进制字符串。
  try {
    binary = atob(cleaned)
  } catch (error) {
    throw new Error('Base64 内容不合法，无法解码')
  }

  const bytes = new Uint8Array(binary.length)
  // 保存二进制字符串对应的 UTF-8 字节。
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder('utf-8').decode(bytes)
  }

  const encodedBytes = []
  // 在旧环境中分段拼接百分号编码，避免 O(n²) 字符串增长。
  for (let index = 0; index < binary.length; index += 1) {
    encodedBytes.push(`%${binary.charCodeAt(index).toString(16).padStart(2, '0')}`)
  }
  return decodeURIComponent(encodedBytes.join(''))
}

/** 按 R02 的 TCipher 分片交错规则还原并解码载荷。 */
function decodeTcipher(input) {
  const text = input.trim()
  // 去除用户误粘贴的首尾空白。
  if (!text) return ''

  const versionMatch = text.match(/^V\d+\.\d+\.\d+@@/)
  // 提取可选版本头，兼容没有版本头的历史内容。
  const version = versionMatch ? versionMatch[0] : ''
  // 保存版本头文本。
  let body = version ? text.slice(version.length) : text
  // 保存待分片正文。
  const bodyLength = body.length
  // 保存正文长度，分片规则按总长度的 10% 计算。
  const segmentSize = Math.ceil(bodyLength * 0.1)
  // 保存每个分片的目标长度。
  if (segmentSize <= 0) return ''

  const segments = []
  // 保存交错还原过程中的分片数组。
  for (let index = 0; index * segmentSize < bodyLength; index += 1) {
    const start = index * segmentSize
    // 当前分片起始位置。
    const end = (index + 1) * segmentSize
    // 当前分片结束位置。
    if (body.length < end) {
      body += '@'.repeat(end - body.length)
    }
    const segment = body.slice(start, end)
    // 读取当前分片内容。
    if (index % 2 === 1) {
      segments.push(segments[index - 1])
      segments[index - 1] = segment
    } else {
      segments.push(segment)
    }
  }

  const base64 = segments.join('').split('@').join('')
  // 还原交错顺序并移除填充分隔符。
  const decoded = base64DecodeUtf8(base64)
  // 保存 Base64 解码结果。
  try {
    const parsed = JSON.parse(decoded)
    // 尝试提取 TCipher JSON 载荷中的 Data 字段。
    if (parsed && Object.prototype.hasOwnProperty.call(parsed, 'Data')) {
      return typeof parsed.Data === 'string' ? parsed.Data : JSON.stringify(parsed.Data, null, 2)
    }
    return JSON.stringify(parsed, null, 2)
  } catch (error) {
    return decoded
  }
}

/** 对解码结果执行兼容加号空格的 URL 解码。 */
function decodeUrlText(text) {
  try {
    return decodeURIComponent(text.replace(/\+/g, '%20'))
  } catch (error) {
    return text
  }
}

/** 从 URL 或查询字符串中提取参数行和可序列化对象。 */
function parseParams(text) {
  const queryStart = text.indexOf('?')
  // 定位 URL 查询字符串起点。
  const query = queryStart >= 0 ? text.slice(queryStart + 1) : text
  // 保存待解析的查询字符串。
  const rows = []
  // 保存参数表行数据。
  const object = {}
  // 保存参数对象数据。
  const params = new URLSearchParams(query)
  // 使用浏览器标准查询参数解析器。

  params.forEach((value, key) => {
    rows.push({ key, value })
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      object[key] = Array.isArray(object[key]) ? object[key].concat(value) : [object[key], value]
    } else {
      object[key] = value
    }
  })

  paramsRows.value = rows
  paramsObject.value = object
  paramsMessage.value = rows.length ? '' : '没有识别到 key=value 参数'
}

/** 将解码文本解析为 JSON，无法解析时回退为参数对象。 */
function formatJsonResult(text, object) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch (error) {
    return Object.keys(object).length ? JSON.stringify(object, null, 2) : ''
  }
}

/** 重置结果预览状态与滚动相关的展开状态。 */
function resetView() {
  rawExpanded.value = false
  uriExpanded.value = false
  jsonExpanded.value = false
  rowsExpanded.value = false
  expandedRows.value = {}
}

/** 执行完整解码流程并刷新三个结果面板。 */
function runDecode() {
  if (decoding.value) return
  decoding.value = true
  // 先更新按钮状态，避免大文本处理时界面缺少反馈。
  errorMessage.value = ''
  notice.value = ''
  try {
    rawOutput.value = decodeTcipher(cipherInput.value)
    uriOutput.value = decodeUrlText(rawOutput.value)
    parseParams(uriOutput.value)
    jsonOutput.value = formatJsonResult(uriOutput.value, paramsObject.value)
    resetView()
    activeTab.value = 'uri'
    if (rawOutput.value) {
      notifyUser('已完成 TCipher 解码')
    } else {
      notifyUser('请输入 TCipher 密文')
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    // 统一转换未知异常，确保界面始终可恢复。
    rawOutput.value = message
    uriOutput.value = ''
    jsonOutput.value = ''
    paramsRows.value = []
    paramsObject.value = {}
    paramsMessage.value = ''
    errorMessage.value = message
    resetView()
    activeTab.value = 'uri'
    notifyUser(message)
  } finally {
    decoding.value = false
  }
}

/** 将示例密文载入编辑器并立即执行解码。 */
function loadExample() {
  cipherInput.value = DEFAULT_CIPHER
  runDecode()
}

/** 清空输入与所有解码结果。 */
function clearAll() {
  cipherInput.value = ''
  rawOutput.value = ''
  uriOutput.value = ''
  jsonOutput.value = ''
  paramsRows.value = []
  paramsObject.value = {}
  paramsMessage.value = ''
  errorMessage.value = ''
  notice.value = ''
  resetView()
}

/** 返回参数行的安全展示文本。 */
function cellText(row, index) {
  if (expandedRows.value[index] || row.value.length <= PARAM_PREVIEW_LIMIT) return row.value
  return `${row.value.slice(0, PARAM_PREVIEW_LIMIT)}…`
}

/** 切换指定参数值的完整展示状态。 */
function toggleRow(index) {
  expandedRows.value = { ...expandedRows.value, [index]: !expandedRows.value[index] }
}

/** 将当前结果面板内容复制到系统剪贴板。 */
async function copyActive() {
  const text = activeTab.value === 'raw'
    ? rawOutput.value
    : activeTab.value === 'uri'
      ? uriOutput.value
      : activeTab.value === 'json'
        ? jsonOutput.value
        : JSON.stringify(paramsObject.value, null, 2)
  // 根据当前标签页选择复制内容。
  if (!text) {
    notifyUser('暂无内容可复制')
    return
  }

  let copied = false
  // 保存宿主复制 API 的执行结果。
  try {
    if (props.api && typeof props.api.copyText === 'function') {
      copied = await props.api.copyText(text)
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      copied = true
    }
  } catch (error) {
    copied = false
  }
  if (copied) {
    notifyUser('已复制当前结果', 'TCipher 解码器', true)
  } else {
    notifyUser('复制失败，请检查剪贴板权限')
  }
}

/** 从宿主剪贴板读取文本并作为新的密文输入。 */
async function pasteFromClipboard() {
  if (!props.api || typeof props.api.readClipboardText !== 'function') {
    notifyUser('当前环境不支持读取剪贴板')
    return
  }
  let text = ''
  // 保存宿主返回的剪贴板文本。
  try {
    text = await props.api.readClipboardText()
  } catch (error) {
    notifyUser('读取剪贴板失败，请检查权限')
    return
  }
  if (!text) {
    notifyUser('剪贴板中没有可用文本')
    return
  }
  cipherInput.value = text
  runDecode()
}

/** 初始化宿主进入上下文并注册后续进入事件。 */
function initializeEntry() {
  const action = props.api && typeof props.api.getEnterAction === 'function'
    ? props.api.getEnterAction()
    : props.enterAction
  // 读取宿主当前进入动作。
  if (props.initialText) {
    cipherInput.value = props.initialText
  } else if (action && action.type !== 'img' && action.payload) {
    cipherInput.value = action.payload
  } else {
    cipherInput.value = DEFAULT_CIPHER
  }
  runDecode()

  if (props.api && typeof props.api.onPluginEnter === 'function') {
    removeEnterListener = props.api.onPluginEnter((nextAction) => {
      if (!nextAction || nextAction.type === 'img' || typeof nextAction.payload !== 'string' || !nextAction.payload) return
      cipherInput.value = nextAction.payload
      runDecode()
    })
  }
}

onMounted(initializeEntry)
onBeforeUnmount(() => {
  if (typeof removeEnterListener === 'function') removeEnterListener()
})
</script>

<template>
  <main class="decoder-shell">
    <section class="workspace-grid">
      <article class="card editor-card">
        <div class="card-heading">
          <div>
            <span class="section-kicker">INPUT</span>
            <h2>输入</h2>
          </div>
          <span class="counter">{{ inputLength.toLocaleString() }} chars</span>
        </div>
        <textarea
          v-model="cipherInput"
          class="cipher-editor"
          spellcheck="false"
          placeholder="输入需要进行 TCipher 解码的密文"
          aria-label="TCipher 密文"
        ></textarea>
        <div class="editor-actions">
          <button class="button button-primary" type="button" :disabled="decoding" @click="runDecode">
            <span class="button-icon">↯</span>{{ decoding ? '解码中…' : '开始解码' }}
          </button>
          <button class="button" type="button" @click="pasteFromClipboard">读取剪贴板</button>
          <button class="button button-quiet" type="button" @click="loadExample">载入示例</button>
          <button class="button button-quiet" type="button" @click="clearAll">清空</button>
        </div>
      </article>

      <article class="card status-card">
        <div class="card-heading">
          <div>
            <span class="section-kicker">OUTPUT</span>
            <h2>结果</h2>
          </div>
          <span class="counter">{{ outputLength.toLocaleString() }} 字符</span>
        </div>
        <nav class="result-tabs" aria-label="结果类型">
          <button type="button" :class="{ active: activeTab === 'uri' }" @click="activeTab = 'uri'">解码</button>
          <button type="button" :class="{ active: activeTab === 'json' }" @click="activeTab = 'json'">JSON 格式</button>
          <button type="button" :class="{ active: activeTab === 'params' }" @click="activeTab = 'params'">参数表</button>
        </nav>
        <div class="result-body">
          <template v-if="activeTab === 'uri'">
            <pre>{{ uriPreview || '暂无 URL 解码结果' }}</pre>
            <button v-if="hasUriOverflow" class="expand-button" type="button" @click="uriExpanded = !uriExpanded">{{ uriExpanded ? '收起预览' : `展开全部 ${uriOutput.length.toLocaleString()} 字符` }}</button>
          </template>
          <template v-else-if="activeTab === 'json'">
            <pre>{{ jsonPreview || '暂无 JSON 格式结果' }}</pre>
            <button v-if="hasJsonOverflow" class="expand-button" type="button" @click="jsonExpanded = !jsonExpanded">{{ jsonExpanded ? '收起预览' : `展开全部 ${jsonOutput.length.toLocaleString()} 字符` }}</button>
          </template>
          <template v-else>
            <div v-if="paramsRows.length" class="table-wrap">
              <table>
                <thead><tr><th class="key-column">参数</th><th>值</th><th class="type-column">操作</th></tr></thead>
                <tbody>
                  <tr v-for="(row, index) in visibleRows" :key="`${row.key}-${index}`">
                    <th class="key-column">{{ row.key }}</th>
                    <td><span class="cell-value">{{ cellText(row, index) }}</span></td>
                    <td class="type-column"><button v-if="row.value.length > PARAM_PREVIEW_LIMIT" class="row-action" type="button" @click="toggleRow(index)">{{ expandedRows[index] ? '收起' : '展开' }}</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="empty-state">{{ paramsMessage || '解码后会在这里显示查询参数。' }}</p>
            <button v-if="hasRowsOverflow" class="expand-button" type="button" @click="rowsExpanded = !rowsExpanded">{{ rowsExpanded ? '收起参数表' : `显示全部 ${paramsRows.length.toLocaleString()} 条参数` }}</button>
          </template>
        </div>
        <div class="result-notice" :class="{ 'result-notice-error': errorMessage }">{{ notice || (errorMessage ? '密文无法解码，请检查输入格式。' : '解码结果会显示在这里。') }}</div>
      </article>
    </section>

    <footer class="action-bar">
      <span class="summary">输入 {{ inputLength.toLocaleString() }} · 输出 {{ outputLength.toLocaleString() }} 字符</span>
      <div class="action-group">
        <button class="button button-outline" type="button" :disabled="!rawOutput && !uriOutput && !paramsRows.length" @click="copyActive">复制结果</button>
        <button class="button button-primary execute-button" type="button" :disabled="decoding" @click="runDecode">{{ decoding ? '处理中…' : '执行转换' }}</button>
      </div>
    </footer>
  </main>
</template>

<style scoped>
:global(*) { box-sizing: border-box; }

.decoder-shell { display: flex; flex-direction: column; min-height: 0; height: 100%; max-height: 100%; padding: 0 0 64px; overflow: hidden; overscroll-behavior: none; color: #17252b; background: #f7f7f8; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif; }
.workspace-grid, .result-card { width: 100%; margin: 0 auto; }
.button:active { transform: scale(.97); }
.workspace-grid { display: grid; flex: 1; grid-template-columns: 1fr 1fr; gap: 14px; min-height: 0; margin-bottom: 0; }
.card { border: 1px solid #e0e3e6; border-radius: 20px; background: rgba(255,255,255,.88); box-shadow: 0 14px 30px rgba(30,42,52,.08); }
.editor-card, .status-card { position: relative; display: flex; flex-direction: column; min-height: 0; height: 100%; padding: 0; overflow: hidden; }.result-card { display: none; }
.card-heading { display: flex; justify-content: space-between; align-items: center; min-height: 54px; padding: 0 18px; border-bottom: 1px solid #e5e6e8; }
.section-kicker { display: none; }.card h2 { margin: 0; color: #17232c; font-size: 16px; font-weight: 700; }.counter { color: #64727c; font-size: 13px; }
.cipher-editor { display: block; flex: 1; width: 100%; height: auto; min-height: 0; margin: 0; padding: 18px 18px; border: 0; outline: none; resize: none; overflow: auto; color: #22333e; background: transparent; font: 14px/1.6 ui-monospace, SFMono-Regular, Consolas, monospace; }.cipher-editor::placeholder { color: #a6b0ba; font: 14px/1.6 -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif; }
.editor-actions, .format-note { display: none; }
.metric-grid { display: none; }
.status-card .card-heading { border-bottom: 1px solid #e5e6e8; }.status-pill { padding: 6px 10px; border-radius: 99px; color: #6f7c84; background: #f2f3f4; font-size: 12px; font-weight: 700; }.status-pill i { display: inline-block; width: 6px; height: 6px; margin-right: 6px; border-radius: 50%; background: #a4afb5; }.status-success { color: #277e68; background: #e8f7f0; }.status-success i { background: #35ad8a; }.status-danger { color: #a84e4e; background: #fff0ef; }.status-danger i { background: #d85d5d; }
.notice { display: none; }
.result-card { display: none; }
.result-tabs { display: flex; flex: 0 0 auto; gap: 14px; padding: 0 18px; border-bottom: 1px solid #e9ebed; }.result-tabs button { position: relative; padding: 13px 0 10px; border: 0; color: #9aa3aa; background: transparent; font-size: 12px; font-weight: 600; cursor: pointer; }.result-tabs button::after { position: absolute; right: 0; bottom: -1px; left: 0; height: 2px; background: transparent; content: ''; }.result-tabs button.active { color: #202d37; }.result-tabs button.active::after { background: #4f89f5; }.result-body { flex: 1; height: auto; min-height: 0; padding: 18px; overflow: auto; }.result-body pre { max-height: 100%; margin: 0; overflow: auto; color: #22333e; font: 12px/1.6 ui-monospace, SFMono-Regular, Consolas, monospace; white-space: pre-wrap; word-break: break-word; }.result-body .table-wrap { max-height: 100%; overflow: auto; border: 1px solid #edf0f2; border-radius: 7px; }.result-body table { width: 100%; border-collapse: collapse; font-size: 11px; }.result-body th, .result-body td { padding: 8px; border-bottom: 1px solid #edf0f2; text-align: left; vertical-align: top; }.result-body thead th { color: #7d8a93; background: #f8f9fa; }.result-body .key-column { width: 25%; }.result-body .type-column { width: 52px; text-align: right; }.result-body .cell-value { white-space: pre-wrap; word-break: break-word; }.result-body .empty-state { color: #a3adb4; font-size: 13px; }.expand-button, .row-action { border: 0; color: #4787eb; background: transparent; font-size: 11px; cursor: pointer; }.expand-button { display: block; margin: 12px auto 0; }.result-notice { flex: 0 0 auto; margin: 0 18px; padding: 9px 0; color: #9aa4ab; font-size: 11px; border-top: 1px solid #edf0f2; }.result-notice-error { color: #bf5555; }
.action-bar { position: fixed; right: 0; bottom: 0; left: 0; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 64px; padding: 0 18px; border-top: 1px solid rgba(224,228,232,.9); background: rgba(255,255,255,.84); box-shadow: 0 -8px 22px rgba(30,42,52,.05); backdrop-filter: blur(18px) saturate(130%); }.summary { color: #697881; font-size: 13px; }.action-group { display: flex; gap: 10px; }.execute-button { min-width: 102px; min-height: 40px; border-radius: 21px; color: #fff; background: #1689f4; border-color: #1689f4; box-shadow: 0 7px 16px rgba(22,137,244,.18); }.action-bar .button-outline { min-height: 40px; padding: 0 16px; border-radius: 21px; color: #9ba3a9; border-color: #e0e4e7; background: #fff; }
@media (max-width: 760px) { .decoder-shell { padding: 0 0 60px; }.workspace-grid { grid-template-columns: 1fr; gap: 12px; }.editor-card, .status-card { min-height: 0; }.cipher-editor { padding: 16px; }.card-heading { min-height: 52px; padding: 0 16px; }.editor-actions { left: 18px; }.metric-grid { padding: 16px; }.metric { padding: 0 8px; }.metric strong { font-size: 17px; }.notice { margin: 16px; }.result-tabs { gap: 12px; padding: 0 16px; }.result-body { padding: 14px 16px; }.result-notice { margin: 0 16px; }.action-bar { min-height: 60px; padding: 0 12px; }.summary { font-size: 11px; }.action-group { gap: 6px; }.action-bar .button-outline { display: none; }.execute-button { min-width: 96px; min-height: 38px; } }
</style>
