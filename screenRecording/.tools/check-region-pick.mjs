/*
 * 桌面级区域选区：坐标换算单测（纯逻辑，不需要浏览器）。
 *
 * 这是「在真实屏幕上框选」最容易错的一环：
 *   覆盖层返回的是 **DIP 屏幕坐标**（全局虚拟桌面坐标，可能带负偏移、跨多屏），
 *   而裁剪用的是 **采集流像素**。
 * 两者之间必须经过「先归到某一块显示器的局部坐标，再乘这块屏自己的 scaleFactor」，
 * 直接对全局坐标乘缩放会在多屏 / 高 DPI 下错位 —— 而且错得不明显，只有录出来才发现。
 *
 * 用法：node .tools/check-region-pick.mjs
 */
import { chooseDisplayForRect, regionToVideoRect } from '../src/lib/region.js'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

/** 相等断言。 */
function checkEq(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  check(label, ok, ok ? '' : `实际=${JSON.stringify(actual)} 期望=${JSON.stringify(expected)}`)
}

// 单屏：主屏在原点，100% 缩放
const single = [
  { id: 111, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, scaleFactor: 1 }
]
// 双屏：主屏 1920×1080@1x（原点），副屏 1280×800@1x 在右侧偏移 1920
const dual = [
  { id: 111, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, scaleFactor: 1 },
  { id: 222, bounds: { x: 1920, y: 0, width: 1280, height: 800 }, scaleFactor: 1 }
]
// 混合 DPI：副屏 2×，且在主屏左侧（负坐标，Windows 上很常见）
const mixed = [
  { id: 111, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, scaleFactor: 1 },
  { id: 222, bounds: { x: -1280, y: 0, width: 1280, height: 800 }, scaleFactor: 2 }
]

console.log('=== A. chooseDisplayForRect：跨屏时选「重叠最多」的那块 ===')
checkEq('单屏：直接选中',
  chooseDisplayForRect(single, { x: 100, y: 100, width: 200, height: 200 }, 111)?.id, 111)
checkEq('双屏：选区全在副屏 → 副屏',
  chooseDisplayForRect(dual, { x: 2000, y: 100, width: 300, height: 300 }, 111)?.id, 222)
checkEq('双屏：选区全在主屏 → 主屏',
  chooseDisplayForRect(dual, { x: 100, y: 100, width: 300, height: 300 }, 111)?.id, 111)
// 跨屏：从主屏右侧画到副屏，副屏那一侧更大 → 应当选副屏
// 选区 x∈[1800,2400)：主屏重叠 120（1800→1920），副屏重叠 480（1920→2400）
checkEq('跨屏且副屏占比更大 → 副屏',
  chooseDisplayForRect(dual, { x: 1800, y: 100, width: 600, height: 400 }, 111)?.id, 222)
// 跨屏：主屏那一侧更大 → 应当选主屏
// 选区 x∈[1600,2200)：主屏重叠 320（1600→1920），副屏重叠 280（1920→2200）
checkEq('跨屏且主屏占比更大 → 主屏',
  chooseDisplayForRect(dual, { x: 1600, y: 100, width: 600, height: 400 }, 111)?.id, 111)
checkEq('完全没重叠 → 退回主屏（不瞎选）',
  chooseDisplayForRect(dual, { x: 9000, y: 9000, width: 100, height: 100 }, 111)?.id, 111)
checkEq('rect 为 null → 主屏',
  chooseDisplayForRect(dual, null, 111)?.id, 111)
checkEq('没有显示器 → null', chooseDisplayForRect([], { x: 0, y: 0, width: 10, height: 10 }, 1), null)

console.log('\n=== B. regionToVideoRect：DIP → 采集流像素 ===')
checkEq('单屏 1x：原点对齐，直接照搬',
  regionToVideoRect(single[0], { x: 100, y: 50, width: 640, height: 400 }, { width: 1920, height: 1080 }),
  { x: 100, y: 50, width: 640, height: 400, clamped: false })

// 副屏：全局 DIP x=1920 是采集流的 x=0（因为流只含这一块屏）
checkEq('双屏：副屏的全局偏移要被减掉',
  regionToVideoRect(dual[1], { x: 1920, y: 0, width: 640, height: 400 }, { width: 1280, height: 800 }),
  { x: 0, y: 0, width: 640, height: 400, clamped: false })
checkEq('双屏：副屏内偏移正确换算',
  regionToVideoRect(dual[1], { x: 2020, y: 100, width: 300, height: 200 }, { width: 1280, height: 800 }),
  { x: 100, y: 100, width: 300, height: 200, clamped: false })

// 关键用例：负坐标显示器 + 200% 缩放。
// 副屏 DIP 范围 x∈[-1280,0)，scaleFactor=2 → 物理 2560×1600。
// 选区 DIP x=-1280（副屏最左）→ 局部 DIP 0 → 物理 0。
checkEq('负坐标屏 + 2x：左边缘归零',
  regionToVideoRect(mixed[1], { x: -1280, y: 0, width: 640, height: 400 }, { width: 2560, height: 1600 }),
  { x: 0, y: 0, width: 1280, height: 800, clamped: false })
checkEq('负坐标屏 + 2x：宽度按 2 倍放大',
  regionToVideoRect(mixed[1], { x: -640, y: 200, width: 320, height: 100 }, { width: 2560, height: 1600 }),
  { x: 1280, y: 400, width: 640, height: 200, clamped: false })

// 2x 屏但采集流分辨率与推算不符时，按流的真实尺寸兜底校正
checkEq('2x 屏 + 流尺寸偏小时按比例校正',
  regionToVideoRect(mixed[1], { x: -1280, y: 0, width: 1280, height: 800 }, { width: 1920, height: 1200 }),
  { x: 0, y: 0, width: 1440, height: 900, clamped: true })

console.log('\n=== C. 越界裁剪：跨屏框选超出单块屏的部分要被夹掉 ===')
const over = regionToVideoRect(single[0], { x: 1800, y: 1000, width: 400, height: 400 }, { width: 1920, height: 1080 })
checkEq('右侧越界被夹', { x: over.x, width: over.width }, { x: 1800, width: 120 })
checkEq('下方越界被夹', { y: over.y, height: over.height }, { y: 1000, height: 80 })
check('标记了 clamped', over.clamped === true)

const neg = regionToVideoRect(single[0], { x: -100, y: -50, width: 400, height: 400 }, { width: 1920, height: 1080 })
checkEq('左上越界：原点归零并收窄', { x: neg.x, y: neg.y }, { x: 0, y: 0 })
checkEq('左上越界：尺寸相应减少', { width: neg.width, height: neg.height }, { width: 300, height: 350 })

console.log('\n=== D. 退化输入不能抛，也不能给出负数 ===')
const noDisplay = regionToVideoRect(null, { x: 0, y: 0, width: 10, height: 10 }, { width: 100, height: 100 })
checkEq('没有显示器 → 全 0', noDisplay, { x: 0, y: 0, width: 0, height: 0, clamped: false })
const noRect = regionToVideoRect(single[0], null, { width: 100, height: 100 })
checkEq('没有矩形 → 全 0', noRect, { x: 0, y: 0, width: 0, height: 0, clamped: false })
const noSize = regionToVideoRect(single[0], { x: 10, y: 10, width: 100, height: 100 }, { width: 0, height: 0 })
checkEq('没有流尺寸 → 按局部物理像素原样给出（不夹）',
  { x: noSize.x, y: noSize.y, width: noSize.width, height: noSize.height },
  { x: 10, y: 10, width: 100, height: 100 })
checkEq('缩放因子缺失时按 1 处理',
  regionToVideoRect({ bounds: { x: 0, y: 0, width: 800, height: 600 } }, { x: 10, y: 10, width: 100, height: 100 }, { width: 800, height: 600 }),
  { x: 10, y: 10, width: 100, height: 100, clamped: false })

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
