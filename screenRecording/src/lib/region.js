/*
 * 区域选区的坐标换算。
 *
 * 桌面覆盖层（api.overlay.selectRegion）返回的是**屏幕坐标（DIP）**矩形，
 * 而录制裁剪用的是**采集流的视频像素**。两者之间差着两层：
 *
 *   DIP 屏幕坐标  --(减去所在显示器的 DIP 原点)-->  显示器内的 DIP 偏移
 *   显示器内的 DIP 偏移  --(乘 scaleFactor)-->  显示器内的物理像素
 *
 * 第二层是这里唯一容易错的地方：Electron 的 display.bounds 是 DIP，
 * 而采集流给的是物理像素，多屏且缩放不同时不能拿全局坐标直接乘。
 * 所以必须先归到**某一块显示器**的局部坐标，再乘这块屏自己的 scaleFactor。
 */

/** 两个矩形相交的面积。 */
function intersectionArea(a, b) {
  const left = Math.max(a.x, b.x)
  const top = Math.max(a.y, b.y)
  const right = Math.min(a.x + a.width, b.x + b.width)
  const bottom = Math.min(a.y + a.height, b.y + b.height)
  if (right <= left || bottom <= top) return 0
  return (right - left) * (bottom - top)
}

/**
 * 挑出与选区重叠最多的显示器。
 *
 * 跨屏框选时选「重叠面积最大」的那块作为采集源：覆盖层允许一次画完跨屏的框，
 * 但采集流一次只能来自一块屏，所以取主要所在的那块，其余部分在裁剪时被夹掉。
 *
 * @param {Array} displays getAllDisplays 的结果
 * @param {{x:number,y:number,width:number,height:number}} rect DIP 屏幕坐标
 * @param {any} primaryId 主显示器 id，用作兜底
 */
export function chooseDisplayForRect(displays, rect, primaryId) {
  const list = Array.isArray(displays) ? displays : []
  if (!list.length) return null
  if (!rect) {
    return list.find((item) => String(item.id) === String(primaryId)) || list[0]
  }
  let best = null
  let bestArea = 0
  for (const display of list) {
    const bounds = display?.bounds
    if (!bounds) continue
    const area = intersectionArea(rect, bounds)
    if (area > bestArea) {
      bestArea = area
      best = display
    }
  }
  // 完全没重叠（例如选区被夹到屏幕外）时退回主屏，而不是随便选一块。
  return best || list.find((item) => String(item.id) === String(primaryId)) || list[0]
}

/**
 * 把 DIP 屏幕坐标的选区换算成采集流里的视频像素矩形。
 *
 * @param {Object} display   选区所在的显示器（来自 getAllDisplays）
 * @param {{x,y,width,height}} rect DIP 屏幕坐标
 * @param {{width:number,height:number}} videoSize 采集流的真实像素尺寸
 * @returns {{x,y,width,height,clamped:boolean}}
 */
export function regionToVideoRect(display, rect, videoSize) {
  const bounds = display?.bounds
  const factor = Number(display?.scaleFactor) > 0 ? Number(display.scaleFactor) : 1
  if (!bounds || !rect) return { x: 0, y: 0, width: 0, height: 0, clamped: false }

  // ① 归到显示器局部 DIP，再乘该屏的缩放 → 物理像素。
  const localX = (Number(rect.x) - Number(bounds.x)) * factor
  const localY = (Number(rect.y) - Number(bounds.y)) * factor
  const localW = Number(rect.width) * factor
  const localH = Number(rect.height) * factor

  // ② 夹进视频实际范围：跨屏框选、或显示器尺寸与流不一致时，越界部分会被 drawImage 拒绝。
  const maxW = Number(videoSize?.width) || 0
  const maxH = Number(videoSize?.height) || 0
  let x = Math.round(localX)
  let y = Math.round(localY)
  let width = Math.round(localW)
  let height = Math.round(localH)
  let clamped = false

  if (maxW > 0 && maxH > 0) {
    if (x < 0) { width += x; x = 0; clamped = true }
    if (y < 0) { height += y; y = 0; clamped = true }
    if (x + width > maxW) { width = maxW - x; clamped = true }
    if (y + height > maxH) { height = maxH - y; clamped = true }
    // 视频与显示器物理尺寸不一致时（缩放/驱动差异），按比例兜底校正一次。
    const scaleX = maxW / (Number(bounds.width) * factor || maxW)
    const scaleY = maxH / (Number(bounds.height) * factor || maxH)
    if (Math.abs(scaleX - 1) > 0.01 || Math.abs(scaleY - 1) > 0.01) {
      x = Math.round(x * scaleX)
      y = Math.round(y * scaleY)
      width = Math.round(width * scaleX)
      height = Math.round(height * scaleY)
      clamped = true
    }
  }

  width = Math.max(0, width)
  height = Math.max(0, height)
  return { x, y, width, height, clamped }
}
