// 生成插件图标 icon.png（256×256）：红色圆角方块 + 白色录像机图形。
// 纯 Node PNG 编码，无图形库依赖。用法：node .tools/make-icon.mjs [输出路径] [尺寸]
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const OUT = process.argv[2] || 'icon.png'
const SIZE = Number(process.argv[3] || 256)

let crcTable = null
/** 计算 CRC32。 */
function crc32(buffer) {
  if (!crcTable) {
    crcTable = new Int32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      crcTable[n] = c
    }
  }
  let crc = -1
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return crc ^ -1
}

/** 把 RGBA 像素编码为 PNG。 */
function encodePng(width, height, pixels) {
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const chunk = (type, data) => {
    const head = Buffer.alloc(8)
    head.writeUInt32BE(data.length, 0)
    head.write(type, 4, 'ascii')
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0)
    return Buffer.concat([head, data, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ])
}

// ---- 几何辅助（全部返回覆盖率 0..1，用于抗锯齿） --------------------------

/** 点到圆角矩形边界的有符号距离（负数在内部）。 */
function roundedRectDistance(px, py, x, y, w, h, r) {
  const cx = Math.max(x + r, Math.min(px, x + w - r))
  const cy = Math.max(y + r, Math.min(py, y + h - r))
  const dx = px - cx
  const dy = py - cy
  return Math.sqrt(dx * dx + dy * dy) - r
}

/** 依据有符号距离与像素覆盖做 1px 抗锯齿。 */
function coverageFromDistance(distance) {
  return Math.max(0, Math.min(1, 0.5 - distance))
}

/** 圆形的有符号距离。 */
function circleDistance(px, py, cx, cy, r) {
  return Math.hypot(px - cx, py - cy) - r
}

/** 线段的有符号距离（带圆头），用于画圆角粗线。 */
function segmentDistance(px, py, x1, y1, x2, y2, halfWidth) {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSq = dx * dx + dy * dy
  let t = lengthSq ? ((px - x1) * dx + (py - y1) * dy) / lengthSq : 0
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)) - halfWidth
}

/** 三角形内部判定（重心法），返回 0/1。 */
function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0
  return !(hasNeg && hasPos) ? 1 : 0
}

const pixels = Buffer.alloc(SIZE * SIZE * 4)
const S = SIZE / 256 // 以 256 为设计基准缩放

/** 把颜色按 alpha 合成到目标像素。 */
function blend(index, r, g, b, alpha) {
  if (alpha <= 0) return
  const a = Math.min(1, alpha)
  const dstR = pixels[index]
  const dstG = pixels[index + 1]
  const dstB = pixels[index + 2]
  const dstA = pixels[index + 3] / 255
  const outA = a + dstA * (1 - a)
  if (outA <= 0) return
  pixels[index] = Math.round((r * a + dstR * dstA * (1 - a)) / outA)
  pixels[index + 1] = Math.round((g * a + dstG * dstA * (1 - a)) / outA)
  pixels[index + 2] = Math.round((b * a + dstB * dstA * (1 - a)) / outA)
  pixels[index + 3] = Math.round(outA * 255)
}

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const index = (y * SIZE + x) * 4
    const px = (x + 0.5) / S
    const py = (y + 0.5) / S

    // ① 圆角方块底：竖直渐变红（#F0554F → #D32F2B）。
    const bg = coverageFromDistance(roundedRectDistance(px, py, 16, 16, 224, 224, 54))
    if (bg > 0) {
      const t = Math.max(0, Math.min(1, (py - 16) / 224))
      blend(index, Math.round(240 + (211 - 240) * t), Math.round(85 + (47 - 85) * t), Math.round(79 + (43 - 79) * t), bg)
    }

    // ② 白色录像机机身：圆角矩形。
    const body = coverageFromDistance(roundedRectDistance(px, py, 62, 92, 96, 76, 16))
    // ③ 白色镜头三角（指向机身）。
    const lens = inTriangle(px, py, 166, 112, 200, 92, 200, 168) || inTriangle(px, py, 166, 112, 200, 168, 166, 148)
    // 机身与镜头连成一体，取并集。
    const glyph = Math.max(body, lens)
    if (glyph > 0) blend(index, 255, 255, 255, glyph)

    // ④ 机身内部挖一个红色圆点，做成「录制中」的意象。
    const dot = coverageFromDistance(circleDistance(px, py, 110, 130, 17))
    if (dot > 0) blend(index, 226, 58, 52, dot)

    // ⑤ 底部一条白色进度线，暗示「正在录制」。
    const line = coverageFromDistance(segmentDistance(px, py, 78, 196, 178, 196, 5))
    if (line > 0) blend(index, 255, 255, 255, Math.min(1, line) * 0.92)
  }
}

writeFileSync(OUT, encodePng(SIZE, SIZE, pixels))
console.log(`${OUT}  ${SIZE}x${SIZE}`)
