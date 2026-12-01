/*
 * 分片 MP4（fMP4）统计：帧数、关键帧数、时长、帧间隔、出现过的分辨率。
 *
 * ── 为什么需要它 ──────────────────────────────────────────────────────
 * MediaRecorder 的 MP4 输出是 **fragmented MP4**：一个 moov（含 stsd 分辨率）
 * 后面跟一串 moof + mdat。帧信息在 moof/traf/trun 里，不是 WebM 那套 EBML，
 * 所以 webm-stats.mjs 完全读不了（会报「没有 Segment」）。
 *
 * ── 读什么 ────────────────────────────────────────────────────────────
 *   · moov/trak/mdia/minf/stbl/stsd → avc1 的宽高（= 编码器当时的输出尺寸）
 *   · moof/traf/tfhd → default_sample_duration / default_sample_flags
 *   · moof/traf/trun → 每个样本的时长与 flags（关键帧看 sample_is_non_sync_sample）
 * 分辨率变化会体现在**新的 stsd**（编码器重建时会重新写 moov）或多条 trak 上，
 * 所以这里把文件里出现过的 stsd 尺寸都收集起来。
 */

/** 读一个 box 的头。 */
function readBox(bytes, offset) {
  if (offset + 8 > bytes.length) return null
  const size = bytes.readUInt32BE(offset)
  const type = bytes.toString('latin1', offset + 4, offset + 8)
  if (size < 8 || offset + size > bytes.length) return null
  return { size, type, start: offset, bodyStart: offset + 8, end: offset + size }
}

/** 遍历 [start,end) 的直接子 box。 */
function eachBox(bytes, start, end, visit) {
  let offset = start
  while (offset + 8 <= end) {
    const box = readBox(bytes, offset)
    if (!box || box.end > end) return
    if (visit(box) === false) return
    offset = box.end
  }
}

/** 按路径找子 box。 */
function findBox(bytes, start, end, type) {
  let found = null
  eachBox(bytes, start, end, (box) => {
    if (box.type === type) { found = box; return false }
    return true
  })
  return found
}

/** 在 box 体里按 4 字节宽度读一个整数。 */
function u32(bytes, offset) {
  return bytes.readUInt32BE(offset)
}

/**
 * 统计一段 fMP4。
 * @param {Uint8Array} input
 */
export function analyzeMp4(input) {
  const bytes = Buffer.from(input.buffer, input.byteOffset, input.byteLength)

  // ---- 1. 从 moov 里读分辨率、timescale 与 trex 的默认样本参数 ----
  const resolutions = []
  let mediaTimescale = 0
  /*
   * trex 里的 default_sample_duration / default_sample_flags。
   *
   * 为什么必须读它：MediaRecorder 产出的 fMP4 里，trun **往往不带** per-sample
   * 的 flags（sample-flags-present 位为 0），关键帧标记只在 trex 的
   * default_sample_flags 里。不读 trex 就会把每个样本的 flags 当成 0，
   * 而 0 恰好表示「同步样本」= 关键帧 —— 结果是「每一帧都是关键帧」，
   * 看上去像灾难，其实只是解析器读错了地方（踩过）。
   */
  let trexDefaultDuration = 0
  let trexDefaultFlags = 0
  const moov = findBox(bytes, 0, bytes.length, 'moov')
  if (moov) {
    const mvex = findBox(bytes, moov.bodyStart, moov.end, 'mvex')
    if (mvex) {
      eachBox(bytes, mvex.bodyStart, mvex.end, (box) => {
        if (box.type !== 'trex') return true
        // trex: version+flags(4) + track_ID(4) + default_sample_description_index(4)
        //       + default_sample_duration(4) + default_sample_size(4) + default_sample_flags(4)
        const at = box.bodyStart + 4 + 4 + 4
        if (at + 12 <= box.end) {
          trexDefaultDuration = u32(bytes, at)
          trexDefaultFlags = u32(bytes, at + 8)
        }
        return true
      })
    }
    eachBox(bytes, moov.bodyStart, moov.end, (trak) => {
      if (trak.type !== 'trak') return true
      const mdia = findBox(bytes, trak.bodyStart, trak.end, 'mdia')
      if (!mdia) return true
      const mdhd = findBox(bytes, mdia.bodyStart, mdia.end, 'mdhd')
      if (mdhd) {
        // mdhd: version(1) + flags(3) [+ creation/modification 8 或 16] + timescale(4)
        const version = bytes[mdhd.bodyStart]
        const tsOffset = mdhd.bodyStart + 4 + (version === 1 ? 16 : 8)
        if (tsOffset + 4 <= mdhd.end) mediaTimescale = u32(bytes, tsOffset)
      }
      const minf = findBox(bytes, mdia.bodyStart, mdia.end, 'minf')
      const stbl = minf ? findBox(bytes, minf.bodyStart, minf.end, 'stbl') : null
      const stsd = stbl ? findBox(bytes, stbl.bodyStart, stbl.end, 'stsd') : null
      if (!stsd) return true
      // stsd: version+flags(4) + entry_count(4)，随后是样本描述。
      let at = stsd.bodyStart + 8
      while (at + 8 <= stsd.end) {
        const entrySize = u32(bytes, at)
        const entryType = bytes.toString('latin1', at + 4, at + 8)
        if (entrySize < 8) break
        // VisualSampleEntry: 8(box头) + 6(reserved) + 2(data_ref_index) + 16(预定义)
        //   + 2(width) + 2(height) + ...
        if (['avc1', 'avc3', 'hvc1', 'hev1', 'vp09', 'av01'].includes(entryType) && at + 8 + 24 + 4 <= bytes.length) {
          const w = bytes.readUInt16BE(at + 8 + 24)
          const h = bytes.readUInt16BE(at + 8 + 26)
          if (w && h) resolutions.push(`${w}x${h}`)
        }
        at += entrySize
      }
      return true
    })
  }

  // ---- 2. 遍历所有 moof，读每个样本的时长与关键帧标记 ----
  const samples = []
  let offset = 0
  while (offset + 8 <= bytes.length) {
    const box = readBox(bytes, offset)
    if (!box) { offset += 1; continue }
    if (box.type === 'moof') {
      eachBox(bytes, box.bodyStart, box.end, (traf) => {
        if (traf.type !== 'traf') return true
        // tfhd 里的默认值（trun 未逐样本给出时用它）。
        let defaultDuration = trexDefaultDuration
        let defaultFlags = trexDefaultFlags
        const tfhd = findBox(bytes, traf.bodyStart, traf.end, 'tfhd')
        if (tfhd) {
          /*
           * tfhd 的布局：version+flags(4) + track_ID(4) + 可选字段。
           * 所以可选字段从 bodyStart + **8** 起 —— 只加 4 会把 track_ID 当成
           * 第一个可选字段读，后面全错位（踩过：default_sample_flags 读成 0x01010000
           * 之外的垃圾，关键帧判断随之失真）。
           */
          let at = tfhd.bodyStart + 8
          const flags = bytes.readUIntBE(tfhd.bodyStart + 1, 3)
          /*
           * 可选字段必须按规范顺序逐个跳过，漏一个后面全读错。
           * 顺序：base-data-offset(0x1) → sample-description-index(0x2)
           *      → default-sample-duration(0x8) → default-sample-size(0x10)
           *      → default-sample-flags(0x20)
           *
           * 另一处踩过的坑：漏掉 default-sample-flags-present(0x20) 时 defaultFlags
           * 会停在 0，而 0 表示「同步样本」= 关键帧，于是**每一帧都被算成关键帧**。
           */
          if (flags & 0x000001) at += 8 // base_data_offset
          if (flags & 0x000002) at += 4 // sample_description_index
          if (flags & 0x000008) { defaultDuration = u32(bytes, at); at += 4 }
          if (flags & 0x000010) at += 4 // default_sample_size
          if (flags & 0x000020) { defaultFlags = u32(bytes, at); at += 4 }
        }
        // trex 也可能给默认值，这里先只用 tfhd（MediaRecorder 会写进 tfhd）。
        eachBox(bytes, traf.bodyStart, traf.end, (child) => {
          if (child.type !== 'trun') return true
          const version = bytes[child.bodyStart]
          const flags = bytes.readUIntBE(child.bodyStart + 1, 3)
          let at = child.bodyStart + 4
          const sampleCount = u32(bytes, at)
          at += 4
          if (flags & 0x000001) at += 4 // data_offset
          let firstSampleFlags = null
          if (flags & 0x000004) { firstSampleFlags = u32(bytes, at); at += 4 }
          const hasDuration = Boolean(flags & 0x000100)
          const hasSize = Boolean(flags & 0x000200)
          const hasFlags = Boolean(flags & 0x000400)
          const hasCts = Boolean(flags & 0x000800)
          for (let i = 0; i < sampleCount && at + 4 <= child.end; i++) {
            let duration = defaultDuration
            if (hasDuration) { duration = u32(bytes, at); at += 4 }
            if (hasSize) at += 4
            let sampleFlags = defaultFlags
            if (hasFlags) { sampleFlags = u32(bytes, at); at += 4 }
            if (hasCts) at += 4
            if (i === 0 && firstSampleFlags !== null) sampleFlags = firstSampleFlags
            // sample_is_non_sync_sample (bit 16) 为 1 表示**非**关键帧。
            const nonSync = (sampleFlags >> 16) & 0x1
            samples.push({ duration, key: nonSync === 0 })
          }
          return true
        })
        return true
      })
    }
    offset = box.end
  }

  // ---- 3. 由样本时长累计出帧时间线 ----
  const timescale = mediaTimescale || 1000
  const frames = []
  let t = 0
  for (const sample of samples) {
    frames.push({ t: (t / timescale) * 1000, key: sample.key })
    t += sample.duration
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
    trackSizes: [...new Set(resolutions)],
    trackEntryCount: resolutions.length,
    timescale,
    spanMs: Math.round(span),
    avgFps: span > 0 ? Number(((frames.length - 1) / (span / 1000)).toFixed(1)) : null,
    maxGapMs: Math.round(maxGap),
    avgGapMs: frames.length > 1 ? Number((sumGap / (frames.length - 1)).toFixed(1)) : null,
    stalls
  }
}
