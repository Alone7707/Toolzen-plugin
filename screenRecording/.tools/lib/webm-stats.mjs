/*
 * WebM 统计：从字节层面读帧时间戳、关键帧、出现过的分辨率。
 *
 * 为什么不靠播放器：无头 Chromium 里 <video> + requestVideoFrameCallback 取不到帧
 * （实测 frames=0），成品分析不能依赖解码播放。直接读 EBML 结构更可靠。
 *
 * 关键坑：MediaRecorder 是**直播式**封装，第一个 Cluster 的大小常写成「未知」。
 * 按 EBML 语义「未知 = 延伸到父元素末尾」会把后面的 Cluster 全吞进第一个，
 * 只能统计到第一簇的帧数（实测每段都恰好约 101 帧，与时长完全对不上）。
 * 所以这里改成扫 `1F 43 B6 75` 这个四字节 Cluster ID，簇边界取**下一个标记**。
 */

/** 读 VINT 的长度（字节数）。 */
function vintLength(byte) {
  if (byte === 0) return 0
  let length = 1
  let mask = 0x80
  while (!(byte & mask)) { mask >>= 1; length++ }
  return length
}

/** 读一个 VINT。 */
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
  return { length, value, isUnknown: value === Math.pow(2, 7 * length) - 1 }
}

/** 遍历 [start,end) 内的 EBML 子元素。 */
function eachElement(bytes, start, end, visit) {
  let offset = start
  while (offset < end) {
    const id = readVint(bytes, offset, true)
    if (!id) return
    const size = readVint(bytes, offset + id.length, false)
    if (!size) return
    const dataStart = offset + id.length + size.length
    const dataEnd = size.isUnknown ? end : Math.min(dataStart + size.value, end)
    if (visit({ id: id.value, dataStart, dataEnd }) === false) return
    if (dataEnd <= offset) return
    offset = dataEnd
  }
}

/** 读无符号整数。 */
function readUint(bytes, start, end) {
  let value = 0
  for (let i = start; i < end; i++) value = value * 256 + bytes[i]
  return value
}

/** 从 from 起找下一个 Cluster 标记的位置。 */
function findNextCluster(bytes, from, end) {
  for (let i = from; i + 4 <= end; i++) {
    if (bytes[i] === 0x1f && bytes[i + 1] === 0x43 && bytes[i + 2] === 0xb6 && bytes[i + 3] === 0x75) return i
  }
  return end
}

/**
 * 统计一段 WebM。
 * @param {Uint8Array} bytes
 * @returns {{frames:number,keyframes:number,spanMs:number,avgFps:number|null,
 *            maxGapMs:number,avgGapMs:number|null,trackSizes:string[],
 *            trackEntryCount:number,stalls:number[]}}
 */
export function analyzeWebm(bytes) {
  let segment = null
  eachElement(bytes, 0, bytes.length, (el) => {
    if (el.id === 0x18538067) { segment = el; return false }
    return true
  })
  if (!segment) return { error: '没有 Segment', frames: 0 }

  let timecodeScale = 1_000_000
  eachElement(bytes, segment.dataStart, segment.dataEnd, (el) => {
    if (el.id !== 0x1549a966) return true
    eachElement(bytes, el.dataStart, el.dataEnd, (info) => {
      if (info.id === 0x2ad7b1) timecodeScale = readUint(bytes, info.dataStart, info.dataEnd)
      return true
    })
    return true
  })

  const frames = []
  let at = 0
  while (at + 4 <= bytes.length) {
    const start = bytes.indexOf(0x1f, at)
    if (start < 0 || start + 4 > bytes.length) break
    if (!(bytes[start + 1] === 0x43 && bytes[start + 2] === 0xb6 && bytes[start + 3] === 0x75)) {
      at = start + 1
      continue
    }
    const end = findNextCluster(bytes, start + 4, bytes.length)
    const clusterSize = readVint(bytes, start + 4, false)
    if (!clusterSize) break
    let clusterTimecode = 0
    eachElement(bytes, start + 4 + clusterSize.length, end, (child) => {
      if (child.id === 0xe7) {
        clusterTimecode = readUint(bytes, child.dataStart, child.dataEnd)
        return true
      }
      let block = null
      if (child.id === 0xa3) block = child
      else if (child.id === 0xa0) {
        eachElement(bytes, child.dataStart, child.dataEnd, (inner) => {
          if (inner.id === 0xa1) { block = inner; return false }
          return true
        })
      }
      if (!block) return true
      const track = readVint(bytes, block.dataStart, true)
      if (!track) return true
      const relOffset = block.dataStart + track.length
      if (relOffset + 2 > block.dataEnd) return true
      let rel = (bytes[relOffset] << 8) | bytes[relOffset + 1]
      if (rel & 0x8000) rel -= 0x10000
      frames.push({
        t: (clusterTimecode + rel) * timecodeScale / 1e6,
        key: (bytes[relOffset + 2] & 0x80) !== 0
      })
      return true
    })
    at = end
  }

  // 出现过的分辨率：扫 TrackEntry。每次编码器重建都会新写一份，所以种类数
  // 就是「编码器重建次数 + 1」的直接证据。
  const trackSizes = []
  let searchAt = 0
  while (true) {
    const idx = bytes.indexOf(0x16, searchAt)
    if (idx < 0 || idx + 4 > bytes.length) break
    if (!(bytes[idx + 1] === 0x54 && bytes[idx + 2] === 0xae && bytes[idx + 3] === 0x6b)) {
      searchAt = idx + 1
      continue
    }
    const size = readVint(bytes, idx + 4, false)
    if (!size) { searchAt = idx + 1; continue }
    const end = idx + 4 + size.length + size.value
    let w = 0
    let h = 0
    eachElement(bytes, idx + 4 + size.length, Math.min(end, bytes.length), (el) => {
      if (el.id !== 0xae) return true
      eachElement(bytes, el.dataStart, el.dataEnd, (field) => {
        if (field.id !== 0xe0) return true
        eachElement(bytes, field.dataStart, field.dataEnd, (v) => {
          if (v.id === 0xb0) w = readUint(bytes, v.dataStart, v.dataEnd)
          if (v.id === 0xba) h = readUint(bytes, v.dataStart, v.dataEnd)
          return true
        })
        return true
      })
      return true
    })
    if (w && h) trackSizes.push(`${w}x${h}`)
    searchAt = end
  }

  let maxGap = 0
  let sumGap = 0
  for (let i = 1; i < frames.length; i++) {
    const gap = frames[i].t - frames[i - 1].t
    if (gap > maxGap) maxGap = gap
    sumGap += gap
  }
  const span = frames.length > 1 ? frames[frames.length - 1].t - frames[0].t : 0
  const stalls = []
  for (let i = 1; i < frames.length; i++) {
    const gap = frames[i].t - frames[i - 1].t
    if (gap > 80) stalls.push(Math.round(frames[i].t))
  }
  return {
    frames: frames.length,
    keyframes: frames.filter((f) => f.key).length,
    trackSizes: [...new Set(trackSizes)],
    trackEntryCount: trackSizes.length,
    spanMs: Math.round(span),
    avgFps: span > 0 ? Number(((frames.length - 1) / (span / 1000)).toFixed(1)) : null,
    maxGapMs: Math.round(maxGap),
    avgGapMs: frames.length > 1 ? Number((sumGap / (frames.length - 1)).toFixed(1)) : null,
    stalls
  }
}
