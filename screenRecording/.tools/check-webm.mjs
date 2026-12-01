/*
 * webm.js 的单元测试：直接构造 EBML 结构，验证时长修补在两个分支上都正确。
 *
 * 为什么要测：MediaRecorder 实际只产出「Segment 大小未知」的直播式 WebM，
 * 所以自检里跑到的永远只有未知分支；已知分支是纯字节操作，必须单独验证，
 * 否则就是一段没人跑过的代码。
 *
 * 用法：node .tools/check-webm.mjs
 */
import { patchWebmDuration } from '../src/lib/webm.js'

const results = []
/** 记录断言。 */
function check(label, ok, detail = '') {
  results.push({ label, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`)
}

// ---- EBML 构造工具 ---------------------------------------------------------

/** 编码 ID（自带标记位，按原样写）。 */
function id(value) {
  const bytes = []
  let rest = value
  while (rest > 0) {
    bytes.unshift(rest % 256)
    rest = Math.floor(rest / 256)
  }
  return new Uint8Array(bytes)
}

/** 编码大小（VINT）。 */
function size(value) {
  for (let length = 1; length <= 8; length++) {
    if (value <= Math.pow(2, 7 * length) - 2) {
      const out = new Uint8Array(length)
      let rest = value
      for (let i = length - 1; i >= 0; i--) {
        out[i] = rest % 256
        rest = Math.floor(rest / 256)
      }
      out[0] |= 0x80 >> (length - 1)
      return out
    }
  }
  throw new Error('size 太大')
}

/**
 * 「未知大小」的 VINT：长度标记位之后全为 1。
 * 注意不能简单地把 length 个字节都填 0xff——那样首字节 0xFF 会被解析成
 * **1 字节**的 VINT（值 0x7F），而不是 length 字节的未知大小。
 * 正确写法是首字节只保留长度标记位（0x80 >> (length-1)），其余位与后续字节全为 1。
 */
function unknownSize(length) {
  const out = new Uint8Array(length).fill(0xff)
  out[0] = 0x80 >> (length - 1)
  return out
}

/** 无符号整数元素。 */
function uintElement(elementId, value, byteLength) {
  const payload = new Uint8Array(byteLength)
  let rest = value
  for (let i = byteLength - 1; i >= 0; i--) {
    payload[i] = rest % 256
    rest = Math.floor(rest / 256)
  }
  return concat(id(elementId), size(payload.length), payload)
}

/** float64 元素。 */
function floatElement(elementId, value) {
  const payload = new Uint8Array(8)
  new DataView(payload.buffer).setFloat64(0, value, false)
  return concat(id(elementId), size(payload.length), payload)
}

/** 拼接字节。 */
function concat(...parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

/** 把元素包成「带已知大小的容器」。 */
function container(elementId, ...children) {
  const body = concat(...children)
  return concat(id(elementId), size(body.length), body)
}

// ---- 手工解析工具（独立于被测代码，避免自证） ------------------------------

/** 解析 VINT。 */
function parseVint(bytes, offset, isId) {
  const first = bytes[offset]
  if (first === 0) return null
  let length = 1
  let mask = 0x80
  while (!(first & mask)) {
    mask >>= 1
    length++
  }
  if (isId) {
    let value = 0
    for (let i = 0; i < length; i++) value = value * 256 + bytes[offset + i]
    return { length, value }
  }
  let value = first & (0xff >> length)
  for (let i = 1; i < length; i++) value = value * 256 + bytes[offset + i]
  const isUnknown = value === Math.pow(2, 7 * length) - 1
  return { length, value, isUnknown }
}

/** 遍历子元素。 */
function walk(bytes, start, end, visit) {
  let offset = start
  while (offset < end) {
    const elementId = parseVint(bytes, offset, true)
    if (!elementId) return
    const elementSize = parseVint(bytes, offset + elementId.length, false)
    if (!elementSize) return
    const dataStart = offset + elementId.length + elementSize.length
    const dataEnd = elementSize.isUnknown ? end : Math.min(dataStart + elementSize.value, end)
    if (visit({ id: elementId.value, dataStart, dataEnd, sizeValue: elementSize.value, isUnknown: elementSize.isUnknown }) === false) return
    offset = dataEnd
  }
}

/** 从完整文件里读出 Duration 与 TimecodeScale。 */
function readInfo(bytes) {
  let found = null
  walk(bytes, 0, bytes.length, (top) => {
    if (top.id !== 0x18538067) return true
    walk(bytes, top.dataStart, top.dataEnd, (child) => {
      if (child.id !== 0x1549a966) return true
      let scale = 1000000
      let duration = null
      let durationCount = 0
      walk(bytes, child.dataStart, child.dataEnd, (el) => {
        if (el.id === 0x2ad7b1) {
          let value = 0
          for (let i = el.dataStart; i < el.dataEnd; i++) value = value * 256 + bytes[i]
          scale = value
        } else if (el.id === 0x4489) {
          durationCount++
          const view = new DataView(bytes.buffer, bytes.byteOffset + el.dataStart, el.dataEnd - el.dataStart)
          duration = el.dataEnd - el.dataStart === 8
            ? view.getFloat64(0, false)
            : el.dataEnd - el.dataStart === 4
              ? view.getFloat32(0, false)
              : null
        }
      })
      found = { scale, duration, durationCount, infoSize: child.dataEnd - child.dataStart }
      return false
    })
    return false
  })
  return found
}

/** 造一个完整的 WebM：EBML 头 + Segment{ Info{ TimecodeScale, [Duration] }, 假数据 }。 */
function buildWebm({ knownSegmentSize, withDuration }) {
  const header = container(
    0x1a45dfa3,
    uintElement(0x4286, 1, 1),
    uintElement(0x42f7, 1, 1),
    uintElement(0x42f2, 4, 1),
    uintElement(0x42f3, 8, 1),
    uintElement(0x4282, 0, 1),
    uintElement(0x4287, 4, 1),
    uintElement(0x4285, 2, 1)
  )
  // 伪造的 Cluster 数据，用于撑出体量
  const cluster = container(0x1f43b675, new Uint8Array(64).fill(0x42))
  const infoChildren = [uintElement(0x2ad7b1, 1000000, 3)]
  if (withDuration) infoChildren.push(floatElement(0x4489, 1234.5))
  const info = container(0x1549a966, ...infoChildren)
  const segmentBody = concat(info, cluster)
  const segment = knownSegmentSize
    ? concat(id(0x18538067), size(segmentBody.length), segmentBody)
    : concat(id(0x18538067), unknownSize(8), segmentBody)
  return concat(header, segment)
}

/** 跑一轮：给定构造方式，验证修补结果。 */
async function runCase(label, { knownSegmentSize, withDuration, durationMs, expectDuration }) {
  const bytes = buildWebm({ knownSegmentSize, withDuration })
  const blob = new Blob([bytes], { type: 'video/webm' })
  const patched = await patchWebmDuration(blob, durationMs)
  const out = new Uint8Array(await patched.arrayBuffer())

  check(`${label}：修补后仍能被解析`, out.length > 0)
  const info = readInfo(out)
  check(`${label}：能读到 Info`, Boolean(info))
  if (!info) return

  check(`${label}：Duration 元素只有一个`, info.durationCount === 1, `实际 ${info.durationCount} 个`)

  const expected = (durationMs * 1e6) / info.scale
  const close = info.duration !== null && Math.abs(info.duration - expected) < 0.01
  check(`${label}：Duration 值正确`, close,
    `写入 ${info.duration?.toFixed(2)}，期望 ${expected.toFixed(2)}（${durationMs}ms / scale ${info.scale}）`)

  // 校验 Segment 大小字段与真实体量一致
  let segmentOk = true
  let segmentDetail = ''
  walk(out, 0, out.length, (top) => {
    if (top.id !== 0x18538067) return true
    if (top.isUnknown) {
      segmentDetail = '未知大小（直播式，符合预期）'
    } else {
      const actual = top.dataEnd - top.dataStart
      segmentOk = top.sizeValue === actual
      segmentDetail = `声明 ${top.sizeValue}，实际 ${actual}`
    }
    return false
  })
  check(`${label}：Segment 大小字段自洽`, segmentOk, segmentDetail)

  // 原始尾部数据不能丢
  const tailIntact = out.length >= bytes.length
  check(`${label}：尾部数据未丢失`, tailIntact, `原 ${bytes.length} → 新 ${out.length} 字节`)
}

console.log('===== webm.js 时长修补单元测试 =====\n')

// ① 直播式（MediaRecorder 的真实产物）：Segment 未知大小，Info 里没有 Duration
await runCase('未知 Segment + 无 Duration', {
  knownSegmentSize: false, withDuration: false, durationMs: 6443, expectDuration: 6443
})

// ② 直播式，但 Info 里已经有 Duration（要替换而不是叠加）
await runCase('未知 Segment + 已有 Duration', {
  knownSegmentSize: false, withDuration: true, durationMs: 9000, expectDuration: 9000
})

// ③ 已知 Segment 大小：修补后必须同步修正 Segment 大小字段
await runCase('已知 Segment + 无 Duration', {
  knownSegmentSize: true, withDuration: false, durationMs: 5000, expectDuration: 5000
})

// ④ 已知 Segment 大小 + 已有 Duration
await runCase('已知 Segment + 已有 Duration', {
  knownSegmentSize: true, withDuration: true, durationMs: 12345, expectDuration: 12345
})

// ⑤ 边界：时长为 0 或负数时原样返回，不做修补
{
  const bytes = buildWebm({ knownSegmentSize: false, withDuration: false })
  const blob = new Blob([bytes], { type: 'video/webm' })
  const patched = await patchWebmDuration(blob, 0)
  const out = new Uint8Array(await patched.arrayBuffer())
  check('时长为 0 时原样返回', out.length === bytes.length, `${out.length} vs ${bytes.length}`)
}

// ⑥ 边界：不是 WebM 的垃圾数据不能抛异常
{
  const junk = new Blob([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])], { type: 'video/webm' })
  let threw = false
  let patched = null
  try {
    patched = await patchWebmDuration(junk, 5000)
  } catch {
    threw = true
  }
  check('非 WebM 数据不抛异常', !threw)
  check('非 WebM 数据原样返回', patched && patched.size === junk.size)
}

// ⑦ 边界：空 Blob
{
  const empty = new Blob([], { type: 'video/webm' })
  let threw = false
  try {
    await patchWebmDuration(empty, 5000)
  } catch {
    threw = true
  }
  check('空 Blob 不抛异常', !threw)
}

const failed = results.filter((r) => !r.ok)
console.log(`\n===== 共 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length} =====`)
for (const item of failed) console.log(`  FAIL  ${item.label}  — ${item.detail}`)
process.exit(failed.length ? 1 : 0)
