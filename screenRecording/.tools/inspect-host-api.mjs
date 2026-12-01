/*
 * 查清真实宿主到底开放了哪些「屏幕采集相关」能力。
 *
 * 背景：插件在宿主没有屏幕枚举能力时会隐藏「录制屏幕」选择器，并退回整屏通道
 * （= 录到所有显示器）。用户反馈仍然录了所有屏幕，所以要确认宿主是否
 * 根本没开放枚举 —— 还是开放了、只是名字不是插件探测的那几个。
 *
 * 用法：node .tools/inspect-host-api.mjs
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const ASAR = 'C:/Users/77073/AppData/Local/Programs/ToolZen/resources/app.asar'
if (!existsSync(ASAR)) {
  console.log('未找到 app.asar')
  process.exit(0)
}

const buf = readFileSync(ASAR)
const headerSize = buf.readUInt32LE(12)
const headerText = buf.toString('utf8', 16, 16 + headerSize)
const header = JSON.parse(headerText.slice(headerText.indexOf('{')))
const dataStart = 16 + headerSize

const files = []
/** 遍历 asar 头部。 */
function walk(node, path) {
  if (node.files) {
    for (const [key, value] of Object.entries(node.files)) walk(value, `${path}/${key}`)
    return
  }
  files.push({ path, size: node.size, offset: Number(node.offset) })
}
walk(header, '')

// 只关心 JS
const jsFiles = files.filter((f) => f.path.endsWith('.js'))
console.log('宿主 JS 资源：')
for (const f of jsFiles) console.log(`  ${f.path}  ${f.size}B`)

/** 读出某个条目的文本。 */
function readEntry(entry) {
  return buf.subarray(dataStart + entry.offset, dataStart + entry.offset + entry.size).toString('utf8')
}

/*
 * 关键探针：宿主是否具备「枚举采集源 / 处理 getDisplayMedia」的能力。
 * 这些名字直接决定插件能不能列出屏幕让用户选。
 */
const NEEDLES = [
  'desktopCapturer',
  'getSources',
  'setDisplayMediaRequestHandler',
  'getDisplayMedia',
  'chromeMediaSource',
  'loopback',
  'getAllDisplays',
  'getPrimaryDisplay',
  'screenColorPick',
  'plugin-api',
  'pluginApi'
]

for (const entry of jsFiles) {
  const text = readEntry(entry)
  console.log(`\n================ ${entry.path} ================`)
  for (const needle of NEEDLES) {
    const indexes = []
    let i = -1
    while ((i = text.indexOf(needle, i + 1)) !== -1 && indexes.length < 6) indexes.push(i)
    if (!indexes.length) continue
    console.log(`\n--- "${needle}" 命中 ${indexes.length}${indexes.length >= 6 ? '+' : ''} 处 ---`)
    for (const idx of indexes.slice(0, 3)) {
      const snippet = text.slice(Math.max(0, idx - 120), idx + 160).replace(/\s+/g, ' ')
      console.log(`   …${snippet}…`)
    }
  }
}
