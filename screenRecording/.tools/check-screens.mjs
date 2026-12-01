/*
 * 屏幕目录与源 id 映射的单元测试（纯逻辑，不需要浏览器）。
 *
 * 这里覆盖的是「全屏录到所有屏幕」这个缺陷的修复核心：
 * 宿主不开放屏幕枚举时，插件靠显示器清单自造 `screen:<下标>:0` 来锁定单块屏幕。
 * 一旦这段逻辑错了，用户选「屏幕 2」就会录到屏幕 1 或整个桌面，而且**没有任何报错**，
 * 所以必须用确定性断言把它钉住。
 *
 * 用法：node .tools/check-screens.mjs
 */
import {
  buildScreenCatalog,
  buildScreenIdMap,
  matchScreenBySize,
  physicalSizeOf,
  reconcileScreenIdMap
} from '../src/lib/screens.js'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 相等断言，失败时打印实际值。 */
function checkEq(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  check(label, ok, ok ? '' : `实际=${JSON.stringify(actual)} 期望=${JSON.stringify(expected)}`)
}

console.log('=== A. physicalSizeOf：DIP → 物理像素 ===')
checkEq('scaleFactor=1 时原样',
  physicalSizeOf({ bounds: { width: 1920, height: 1080 }, scaleFactor: 1 }),
  { width: 1920, height: 1080 })
checkEq('scaleFactor=1.5 时乘倍率',
  physicalSizeOf({ bounds: { width: 1280, height: 800 }, scaleFactor: 1.5 }),
  { width: 1920, height: 1200 })
checkEq('scaleFactor=2 时乘倍率',
  physicalSizeOf({ bounds: { width: 1440, height: 900 }, scaleFactor: 2 }),
  { width: 2880, height: 1800 })
checkEq('缺 scaleFactor 时按 1 处理',
  physicalSizeOf({ bounds: { width: 800, height: 600 } }),
  { width: 800, height: 600 })
checkEq('没有 bounds 时返回 null', physicalSizeOf({ id: 1 }), null)

console.log('\n=== B. buildScreenIdMap：显示器 → 采集源 id ===')
checkEq('两块屏按顺序生成 screen:0:0 / screen:1:0',
  buildScreenIdMap([{ id: 10 }, { id: 20 }]),
  { 0: 'screen:0:0', 1: 'screen:1:0' })
// 真实 Windows 上 display.id 是 DeviceID/DeviceKey 的哈希（不透明大整数），
// 映射必须按**下标**而不是按 id 作键，否则「交换映射」这类操作会对不上号。
checkEq('display.id 是不透明哈希时仍按下标作键',
  buildScreenIdMap([
    { id: -804311765, bounds: { width: 1920, height: 1080 } },
    { id: 738192004, bounds: { width: 1280, height: 800 } }
  ]),
  { 0: 'screen:0:0', 1: 'screen:1:0' })
checkEq('空清单得到空映射', buildScreenIdMap([]), {})

console.log('\n=== C. buildScreenCatalog：无枚举能力时自造源 id（核心修复）===')
const displays = [
  { id: 0, bounds: { x: 0, y: 0, width: 1646, height: 1029 }, scaleFactor: 1 },
  { id: 1, bounds: { x: 1646, y: 223, width: 1280, height: 800 }, scaleFactor: 1 }
]
const catalog = buildScreenCatalog({
  displays,
  primaryId: 0,
  enumerated: [],
  idMap: buildScreenIdMap(displays),
  canCaptureById: true
})
checkEq('生成两块屏幕', catalog.length, 2)
checkEq('屏幕 1 的采集源 id', catalog[0].id, 'screen:0:0')
checkEq('屏幕 2 的采集源 id', catalog[1].id, 'screen:1:0')
checkEq('屏幕 1 标为主屏', catalog[0].isPrimary, true)
checkEq('屏幕 2 不是主屏', catalog[1].isPrimary, false)
checkEq('标签带物理分辨率', catalog[1].label, '屏幕 2')
checkEq('尺寸按物理像素给出', catalog[1].size, '1280×800')
checkEq('来源标记为自造', catalog[0].source, 'synthesized')

console.log('\n=== D. 无枚举能力 + 无精确采集通道 → 不给假选项 ===')
checkEq('不能按 id 采集时清单为空',
  buildScreenCatalog({ displays, primaryId: 0, enumerated: [], idMap: {}, canCaptureById: false }),
  [])
checkEq('没有显示器清单时清单为空',
  buildScreenCatalog({ displays: [], primaryId: null, enumerated: [], idMap: {}, canCaptureById: true }),
  [])

console.log('\n=== E. 宿主能枚举时以枚举结果为准 ===')
const enumerated = [
  { id: 'screen:0:0', displayId: '0', thumbnail: 'data:image/png;base64,AAA' },
  { id: 'screen:1:0', displayId: '1', thumbnail: '' }
]
const viaEnum = buildScreenCatalog({ displays, primaryId: 0, enumerated, idMap: {}, canCaptureById: true })
checkEq('用宿主给的 id', viaEnum.map((item) => item.id), ['screen:0:0', 'screen:1:0'])
checkEq('来源标记为枚举', viaEnum[0].source, 'enumerated')
checkEq('保留宿主缩略图', viaEnum[0].thumbnail, 'data:image/png;base64,AAA')
checkEq('按 displayId 关联出主屏', viaEnum[0].isPrimary, true)

console.log('\n=== F. matchScreenBySize：按分辨率反查实际屏幕 ===')
const sized = buildScreenCatalog({
  displays: [
    { id: 0, bounds: { width: 1920, height: 1080 }, scaleFactor: 1 },
    { id: 1, bounds: { width: 1280, height: 800 }, scaleFactor: 1 }
  ],
  primaryId: 0,
  enumerated: [],
  idMap: {},
  canCaptureById: true
})
checkEq('唯一匹配时返回该屏幕', matchScreenBySize(sized, 1280, 800)?.id, 'screen:1:0')
checkEq('无匹配时返回 null', matchScreenBySize(sized, 999, 999), null)
// 两块同型号显示器：单靠尺寸无法区分，必须返回 null 而不是猜一个。
const twins = buildScreenCatalog({
  displays: [
    { id: 0, bounds: { width: 1920, height: 1080 }, scaleFactor: 1 },
    { id: 1, bounds: { width: 1920, height: 1080 }, scaleFactor: 1 }
  ],
  primaryId: 0,
  enumerated: [],
  idMap: {},
  canCaptureById: true
})
checkEq('分辨率相同时不猜（返回 null）', matchScreenBySize(twins, 1920, 1080), null)

console.log('\n=== G. reconcileScreenIdMap：顺序假设不成立时纠正映射 ===')
const mismatch = buildScreenCatalog({
  displays: [
    { id: 0, bounds: { width: 1920, height: 1080 }, scaleFactor: 1 },
    { id: 1, bounds: { width: 1280, height: 800 }, scaleFactor: 1 }
  ],
  primaryId: 0,
  enumerated: [],
  idMap: {},
  canCaptureById: true
})
// 选中的是屏幕 1（1920×1080），但实际拿到的是 1280×800 → 顺序反了。
const map = { 0: 'screen:0:0', 1: 'screen:1:0' }
const result = reconcileScreenIdMap(mismatch, map, 'screen:0:0', 1280, 800)
checkEq('识别出需要纠正', result.corrected, true)
checkEq('识别出实际是屏幕 2', result.actual?.id, 'screen:1:0')
checkEq('两块屏的采集源 id 被交换', map, { 0: 'screen:1:0', 1: 'screen:0:0' })
// 纠正之后：再选屏幕 1 就会拿到 screen:1:0，也就是真正的 1920×1080 那块。
checkEq('纠正后屏幕 1 指向正确的源 id', map[0], 'screen:1:0')

console.log('\n=== H. 选对了就不动映射 ===')
const map2 = { 0: 'screen:0:0', 1: 'screen:1:0' }
const okResult = reconcileScreenIdMap(mismatch, map2, 'screen:1:0', 1280, 800)
checkEq('匹配时不纠正', okResult.corrected, false)
checkEq('映射保持原样', map2, { 0: 'screen:0:0', 1: 'screen:1:0' })

console.log('\n=== I. 分辨率歧义时不乱改映射（保守优先）===')
const map3 = { 0: 'screen:0:0', 1: 'screen:1:0' }
const ambiguous = reconcileScreenIdMap(twins, map3, 'screen:0:0', 1920, 1080)
checkEq('歧义时不纠正', ambiguous.corrected, false)
checkEq('歧义时映射不变', map3, { 0: 'screen:0:0', 1: 'screen:1:0' })

console.log('\n=== J. 宿主枚举的 id 不参与交换（保护一手信息）===')
// 宿主能枚举时，清单里的 id 来自宿主；idMap 里是插件合成的 id，两者不一致。
// 此时绝不能交换 —— 否则会把合成 id 混进权威清单，把本来正确的映射弄坏。
const hostCatalog = buildScreenCatalog({
  displays: [
    { id: 0, bounds: { width: 1920, height: 1080 }, scaleFactor: 1 },
    { id: 1, bounds: { width: 1280, height: 800 }, scaleFactor: 1 }
  ],
  primaryId: 0,
  enumerated: [
    { id: 'screen:5:0', displayId: '0', thumbnail: '' },
    { id: 'screen:9:0', displayId: '1', thumbnail: '' }
  ],
  idMap: {},
  canCaptureById: true
})
const hostMap = { 0: 'screen:0:0', 1: 'screen:1:0' }
const guarded = reconcileScreenIdMap(hostCatalog, hostMap, 'screen:5:0', 1280, 800)
checkEq('宿主枚举时不交换', guarded.corrected, false)
checkEq('宿主枚举时映射保持原样', hostMap, { 0: 'screen:0:0', 1: 'screen:1:0' })
checkEq('宿主枚举时清单 id 未被改动', hostCatalog.map((item) => item.id), ['screen:5:0', 'screen:9:0'])

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
