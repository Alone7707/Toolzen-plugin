/*
 * WebM 时长修补。
 *
 * MediaRecorder 产出的是「直播式」WebM：Segment 大小未知，Info 里**没有 Duration**。
 * 后果是播放器拿不到时长——`video.duration` 是 Infinity，进度条不能拖、也显示不出总长。
 * 这是 MediaRecorder 的已知行为，不是录制出错。
 *
 * 这里把真实时长按 EBML 结构写回 Info：
 *   1. 解析出 EBML 头、Segment、Info；
 *   2. 读 TimecodeScale（决定 Duration 的单位）；
 *   3. 在 Info 里插入（或替换）Duration 元素；
 *   4. 重建文件并修正 Info / Segment 的大小字段。
 *
 * 全程 best-effort：任何一步不符合预期就原样返回原 Blob，绝不让保存失败。
 */

/** EBML 元素 ID。 */
const ID_SEGMENT = 0x18538067
const ID_INFO = 0x1549a966
const ID_TIMECODESCALE = 0x2ad7b1
const ID_DURATION = 0x4489

/** 读出 VINT 的长度（字节数），0 表示非法。 */
function vintLength(byte) {
  if (byte === 0) return 0
  let length = 1
  let mask = 0x80
  while (!(byte & mask)) {
    mask >>= 1
    length++
  }
  return length
}

/** 读取一个 VINT：ID 保留标记位，size 去掉标记位。 */
function readVint(bytes, offset, isId) {
  const first = bytes[offset]
  const length = vintLength(first)
  if (!length || offset + length > bytes.length) return null
  if (isId) {
    let value = 0
    for (let i = 0; i < length; i++) value = value * 256 + bytes[offset + i]
    return { length, value }
  }
  let value = first & (0xff >> length)
  for (let i = 1; i < length; i++) value = value * 256 + bytes[offset + i]
  // 全 1 表示「大小未知」，MediaRecorder 的 Segment 常是这种。
  const isUnknown = value === Math.pow(2, 7 * length) - 1
  return { length, value, isUnknown }
}

/** 把大小编码成 VINT，取能容纳它的最短长度。 */
function encodeSize(value) {
  for (let length = 1; length <= 8; length++) {
    // 全 1 保留给「未知」，所以可用的最大值要减 1。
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
  throw new Error('EBML 大小超出可编码范围')
}

/** 把 ID 编码成字节（ID 自带标记位，按原样写）。 */
function encodeId(id) {
  const bytes = []
  let value = id
  while (value > 0) {
    bytes.unshift(value % 256)
    value = Math.floor(value / 256)
  }
  return new Uint8Array(bytes)
}

/** 遍历 [start, end) 内的 EBML 子元素，回调 (elementStart, id, dataStart, dataEnd, sizeFieldStart, sizeFieldLength, sizeValue, isUnknown)。 */
function eachElement(bytes, start, end, visit) {
  let offset = start
  while (offset < end) {
    const elementStart = offset
    const id = readVint(bytes, offset, true)
    if (!id) return
    const size = readVint(bytes, offset + id.length, false)
    if (!size) return
    const sizeFieldStart = offset + id.length
    const dataStart = sizeFieldStart + size.length
    // 未知大小时，元素一直延伸到给定范围末尾。
    const dataEnd = size.isUnknown ? end : Math.min(dataStart + size.value, end)
    const stop = visit({
      elementStart,
      id: id.value,
      idLength: id.length,
      dataStart,
      dataEnd,
      sizeFieldStart,
      sizeFieldLength: size.length,
      sizeValue: size.value,
      isUnknown: size.isUnknown
    })
    if (stop === false) return
    offset = dataEnd
  }
}

/** 在 Info 数据里找 TimecodeScale，返回毫秒换算比例与 Duration 元素位置。 */
function inspectInfo(bytes, start, end) {
  let scaleNs = 1000000 // EBML 默认 1ms
  let durationRange = null
  eachElement(bytes, start, end, (el) => {
    if (el.id === ID_TIMECODESCALE) {
      let value = 0
      for (let i = el.dataStart; i < el.dataEnd; i++) value = value * 256 + bytes[i]
      if (value > 0) scaleNs = value
    } else if (el.id === ID_DURATION) {
      /*
       * 范围必须从**元素起点**（含 ID）算起，不能只从大小字段算起：
       * 只从大小字段起算会把 Duration 的 ID 字节留在原地，
       * 拼回去就变成「有 ID 没有大小」的残缺元素，整个 Info 直接解析坏掉。
       */
      durationRange = { start: el.elementStart, end: el.dataEnd }
    }
  })
  return { scaleNs, durationRange }
}

/**
 * 把真实时长写进 WebM 头部，让播放器能显示总长并拖动进度条。
 * @param {Blob} blob MediaRecorder 产出的 WebM
 * @param {number} durationMs 真实录制时长（毫秒）
 * @returns {Promise<Blob>} 修补后的 Blob；失败时原样返回
 */
export async function patchWebmDuration(blob, durationMs) {
  if (!blob || !(durationMs > 0)) return blob
  try {
    const bytes = new Uint8Array(await blob.arrayBuffer())
    if (bytes.length < 32) return blob

    // ① 定位 Segment（EBML 头之后）。
    let segment = null
    eachElement(bytes, 0, bytes.length, (el) => {
      if (el.id === ID_SEGMENT) {
        segment = el
        return false
      }
      return true
    })
    if (!segment) return blob

    // ② 在 Segment 里定位 Info。
    let info = null
    eachElement(bytes, segment.dataStart, segment.dataEnd, (el) => {
      if (el.id === ID_INFO) {
        info = el
        return false
      }
      return true
    })
    if (!info) return blob

    // ③ 读 TimecodeScale，算出 Duration 该写的单位。
    const { scaleNs, durationRange } = inspectInfo(bytes, info.dataStart, info.dataEnd)
    const durationInScale = (durationMs * 1e6) / scaleNs
    if (!Number.isFinite(durationInScale) || durationInScale <= 0) return blob

    // ④ 构造 Duration 元素：ID(2) + 大小(1) + float64(8)
    const durationId = encodeId(ID_DURATION)
    const durationPayload = new Uint8Array(8)
    new DataView(durationPayload.buffer).setFloat64(0, durationInScale, false)
    const durationSize = encodeSize(durationPayload.length)
    const durationElement = new Uint8Array(durationId.length + durationSize.length + durationPayload.length)
    durationElement.set(durationId, 0)
    durationElement.set(durationSize, durationId.length)
    durationElement.set(durationPayload, durationId.length + durationSize.length)

    // ⑤ 拼出新的 Info 数据：原有的 Duration 先摘掉，再把新的接在末尾。
    const infoData = bytes.subarray(info.dataStart, info.dataEnd)
    const keepFrom = durationRange ? durationRange.start - info.dataStart : infoData.length
    const keepTo = durationRange ? durationRange.end - info.dataStart : infoData.length
    const infoDataNew = new Uint8Array((keepFrom) + (infoData.length - keepTo) + durationElement.length)
    infoDataNew.set(infoData.subarray(0, keepFrom), 0)
    infoDataNew.set(infoData.subarray(keepTo), keepFrom)
    infoDataNew.set(durationElement, keepFrom + (infoData.length - keepTo))

    const infoId = encodeId(ID_INFO)
    const infoSize = encodeSize(infoDataNew.length)
    const infoElement = new Uint8Array(infoId.length + infoSize.length + infoDataNew.length)
    infoElement.set(infoId, 0)
    infoElement.set(infoSize, infoId.length)
    infoElement.set(infoDataNew, infoId.length + infoSize.length)

    // ⑥ 重建整个文件：Info 之前的 + 新 Info + Info 之后的。
    const before = bytes.subarray(0, info.sizeFieldStart - infoId.length)
    const after = bytes.subarray(info.dataEnd)
    const delta = infoElement.length - (info.dataEnd - (info.sizeFieldStart - infoId.length))

    // ⑦ Segment 大小已知时同步修正；未知（直播式）则保持未知即可。
    let rebuilt
    if (!segment.isUnknown && segment.sizeValue >= 0) {
      const newSegmentSize = segment.sizeValue + delta
      const segmentSize = encodeSize(newSegmentSize)
      const segmentId = encodeId(ID_SEGMENT)
      // Segment 的大小字段长度可能变化，用重建的方式一并处理。
      const headEnd = segment.sizeFieldStart - segmentId.length
      const segmentHead = new Uint8Array(segmentId.length + segmentSize.length)
      segmentHead.set(segmentId, 0)
      segmentHead.set(segmentSize, segmentId.length)
      rebuilt = new Uint8Array(headEnd + segmentHead.length + (bytes.length - segment.dataStart) + delta)
      rebuilt.set(bytes.subarray(0, headEnd), 0)
      rebuilt.set(segmentHead, headEnd)
      rebuilt.set(bytes.subarray(segment.dataStart, info.sizeFieldStart - segmentId.length), headEnd + segmentHead.length)
      rebuilt.set(infoElement, headEnd + segmentHead.length + (info.sizeFieldStart - segmentId.length - segment.dataStart))
      rebuilt.set(after, headEnd + segmentHead.length + (info.sizeFieldStart - segmentId.length - segment.dataStart) + infoElement.length)
    } else {
      rebuilt = new Uint8Array(before.length + infoElement.length + after.length)
      rebuilt.set(before, 0)
      rebuilt.set(infoElement, before.length)
      rebuilt.set(after, before.length + infoElement.length)
    }

    return new Blob([rebuilt], { type: blob.type || 'video/webm' })
  } catch (error) {
    // 修补是锦上添花，失败就用原始数据，不能影响保存。
    if (typeof console !== 'undefined') console.warn('[屏幕录制] 写入 WebM 时长失败，保留原始文件', error)
    return blob
  }
}
