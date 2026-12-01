/*
 * 生成插件 logo 资源。
 *
 * 源图是一张 1254×1254 的 PNG（蓝色圆角方块 + 文稿 A→B + 铅笔）。
 * 客户端按 42×42 用 object-fit: cover 显示，所以裁到内容外沿、只留 2% 边距最清晰。
 *
 * 用法：
 *   node .tools/make-logo.mjs <源图.png> <输出.png> [尺寸]
 *   LOGO_PAD=0.08 node .tools/make-logo.mjs ...   # 需要更多留白时
 *
 * 输出同时写入两处：
 *   - 仓库根 icon.png（构建时由 vite 复制进 dist，随插件包上传）
 *   - .tools/logo-preview.png（放大目视核对用，可选）
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { inflateSync, deflateSync } from 'node:zlib'

/** 解析 PNG：返回 { width, height, colorType, pixels(RGBA) }。 */
function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504e47) throw new Error('不是 PNG')
  let offset = 8
  let width = 0
  let height = 0
  let bitDepth = 0
  let colorType = 0
  let palette = null
  let transparency = null
  const idat = []

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString('ascii', offset + 4, offset + 8)
    const data = buffer.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
      if (data[12] !== 0) throw new Error('不支持隔行扫描 PNG')
    } else if (type === 'PLTE') palette = Buffer.from(data)
    else if (type === 'tRNS') transparency = Buffer.from(data)
    else if (type === 'IDAT') idat.push(Buffer.from(data))
    else if (type === 'IEND') break
    offset += 12 + length
  }

  if (bitDepth !== 8) throw new Error(`暂不支持位深 ${bitDepth}`)
  const raw = inflateSync(Buffer.concat(idat))
  const channelsByType = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }
  const channels = channelsByType[colorType]
  if (!channels) throw new Error(`暂不支持颜色类型 ${colorType}`)

  // 反滤波（PNG 的 5 种滤波器）
  const bpp = channels
  const stride = width * bpp
  const out = Buffer.alloc(height * stride)
  let pos = 0
  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos]
    pos += 1
    const line = raw.subarray(pos, pos + stride)
    pos += stride
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null
    const cur = out.subarray(y * stride, (y + 1) * stride)
    for (let x = 0; x < stride; x += 1) {
      const a = x >= bpp ? cur[x - bpp] : 0
      const b = prev ? prev[x] : 0
      const c = prev && x >= bpp ? prev[x - bpp] : 0
      let value = line[x]
      if (filter === 1) value += a
      else if (filter === 2) value += b
      else if (filter === 3) value += (a + b) >> 1
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      cur[x] = value & 0xff
    }
  }

  // 统一成 RGBA
  const rgba = Buffer.alloc(width * height * 4)
  for (let i = 0; i < width * height; i += 1) {
    if (colorType === 6) {
      rgba[i * 4] = out[i * 4]
      rgba[i * 4 + 1] = out[i * 4 + 1]
      rgba[i * 4 + 2] = out[i * 4 + 2]
      rgba[i * 4 + 3] = out[i * 4 + 3]
    } else if (colorType === 2) {
      rgba[i * 4] = out[i * 3]
      rgba[i * 4 + 1] = out[i * 3 + 1]
      rgba[i * 4 + 2] = out[i * 3 + 2]
      rgba[i * 4 + 3] = 255
    } else if (colorType === 0) {
      rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = out[i]
      rgba[i * 4 + 3] = 255
    } else if (colorType === 4) {
      rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = out[i * 2]
      rgba[i * 4 + 3] = out[i * 2 + 1]
    } else if (colorType === 3) {
      const index = out[i]
      rgba[i * 4] = palette[index * 3]
      rgba[i * 4 + 1] = palette[index * 3 + 1]
      rgba[i * 4 + 2] = palette[index * 3 + 2]
      rgba[i * 4 + 3] = transparency && index < transparency.length ? transparency[index] : 255
    }
  }
  return { width, height, colorType, pixels: rgba }
}

/** 编码 RGBA 为 PNG（8 位真彩 + alpha）。 */
function encodePng({ width, height, pixels }) {
  const crcTable = []
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    crcTable[n] = c >>> 0
  }
  const chunk = (type, data) => {
    const head = Buffer.alloc(8)
    head.writeUInt32BE(data.length, 0)
    head.write(type, 4, 'ascii')
    let crc = 0xffffffff
    for (const byte of Buffer.concat([Buffer.from(type, 'ascii'), data])) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
    const tail = Buffer.alloc(4)
    tail.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 0)
    return Buffer.concat([head, data, tail])
  }
  const stride = width * 4
  const raw = Buffer.alloc(height * (stride + 1))
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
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

/** 双线性缩放到 target×target。 */
function resize({ width, height, pixels }, target) {
  const out = Buffer.alloc(target * target * 4)
  for (let y = 0; y < target; y += 1) {
    for (let x = 0; x < target; x += 1) {
      const sx = ((x + 0.5) * width) / target - 0.5
      const sy = ((y + 0.5) * height) / target - 0.5
      const x0 = Math.max(0, Math.floor(sx))
      const y0 = Math.max(0, Math.floor(sy))
      const x1 = Math.min(width - 1, x0 + 1)
      const y1 = Math.min(height - 1, y0 + 1)
      const fx = Math.min(1, Math.max(0, sx - x0))
      const fy = Math.min(1, Math.max(0, sy - y0))
      for (let c = 0; c < 4; c += 1) {
        const p00 = pixels[(y0 * width + x0) * 4 + c]
        const p10 = pixels[(y0 * width + x1) * 4 + c]
        const p01 = pixels[(y1 * width + x0) * 4 + c]
        const p11 = pixels[(y1 * width + x1) * 4 + c]
        const top = p00 + (p10 - p00) * fx
        const bottom = p01 + (p11 - p01) * fx
        out[(y * target + x) * 4 + c] = Math.round(top + (bottom - top) * fy)
      }
    }
  }
  return { width: target, height: target, pixels: out }
}

const [source, output, sizeArg] = process.argv.slice(2)
if (!source || !output) {
  console.error('用法：node .tools/make-logo.mjs <源图.png> <输出.png> [尺寸]')
  process.exit(1)
}
const size = Number(sizeArg || 256)
const pad = Number(process.env.LOGO_PAD || 0.02)

const image = decodePng(readFileSync(source))
console.log(`原图: ${image.width}×${image.height}，颜色类型 ${image.colorType}`)

// 找「有色内容」包围盒：忽略全透明与接近白色的像素（原图四周是透明留白）。
let minX = image.width
let minY = image.height
let maxX = -1
let maxY = -1
for (let y = 0; y < image.height; y += 1) {
  for (let x = 0; x < image.width; x += 1) {
    const i = (y * image.width + x) * 4
    const [r, g, b, a] = [image.pixels[i], image.pixels[i + 1], image.pixels[i + 2], image.pixels[i + 3]]
    if (a < 8 || (r > 245 && g > 245 && b > 245)) continue
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
  }
}
if (maxX < 0) throw new Error('图片里没有找到可见内容')
console.log(`内容包围盒: ${maxX - minX + 1}×${maxY - minY + 1}px`)

const side = Math.round(Math.max(maxX - minX + 1, maxY - minY + 1) * (1 + pad))
const left = Math.max(0, Math.min(image.width - side, Math.round((minX + maxX) / 2 - side / 2)))
const top = Math.max(0, Math.min(image.height - side, Math.round((minY + maxY) / 2 - side / 2)))
const cropSide = Math.min(side, image.width, image.height)

const cropped = { width: cropSide, height: cropSide, pixels: Buffer.alloc(cropSide * cropSide * 4) }
for (let y = 0; y < cropSide; y += 1) {
  const start = ((top + y) * image.width + left) * 4
  image.pixels.copy(cropped.pixels, y * cropSide * 4, start, start + cropSide * 4)
}
console.log(`裁剪: (${left}, ${top}) 起，边长 ${cropSide}px，留白 ${Math.round(pad * 100)}%`)

writeFileSync(output, encodePng(resize(cropped, size)))
console.log(`输出: ${output}（${size}×${size}）`)
