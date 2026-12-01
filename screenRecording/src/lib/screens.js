/*
 * 屏幕目录：把「要录哪一块屏幕」这件事变成一份**始终可用的选项列表**。
 *
 * 背景（真实缺陷）：全屏模式录到了所有屏幕。原因是插件只在宿主能枚举屏幕源
 * （desktopCapturer.getSources）时才显示选择器、才带 sourceId；而 ToolZen 宿主
 * **没有开放枚举**，于是 sourceId 为空，取流落到旧式桌面约束的兜底分支 ——
 * 那条分支不传 id 时抓的是 kFullDesktopScreenId，也就是**整个桌面**（多屏拼成一张）。
 *
 * 关键点：Electron 的旧式采集其实**接受我们自己拼的 sourceId**。
 *   · Chromium 的 DesktopMediaID 字符串格式是 `screen:<id>:<window_id>`，
 *     屏幕的 window_id 恒为 0（见 content/public/browser/desktop_media_id.cc）；
 *   · 旧式 getUserMedia 走 HandleUserMediaRequest → GetScreenId() →
 *     DesktopMediaID::Parse()，因此 `screen:1:0` 是完全合法的输入；
 *   · Windows 上 <id> 就是 EnumDisplayDevices 的设备下标（webrtc GetScreenList
 *     返回 device_index），GDI 与 DirectX 两个采集器都按同一套下标寻址。
 *
 * 所以只要宿主给出显示器清单（ToolZen 的 getPrimaryDisplay / getAllDisplays 有），
 * 我们就能自己造出可用的 sourceId，从而真正锁定某一块屏幕。
 *
 * 两个必须小心的点：
 *   ① 顺序假设。getAllDisplays() 走 EnumDisplayMonitors，而采集侧走
 *      EnumDisplayDevices；两者都从主显示器（\\.\DISPLAY1，下标 0）开始，
 *      绝大多数机器一致，但**不是规范保证**。因此这里额外提供按物理分辨率
 *      反查的校验（matchScreenBySize），在真正取到画面后核对「录的到底是哪块」。
 *   ② 分辨率换算。Electron 的 display.bounds 是 DIP，采集流给的是**物理像素**，
 *      要乘 scaleFactor 才能和 videoWidth/videoHeight 对比。
 */

/** 由显示器信息算出的物理像素尺寸（= 采集流的实际分辨率）。 */
export function physicalSizeOf(display) {
  const bounds = display?.bounds || display?.workArea || null
  if (!bounds) return null
  const factor = Number(display?.scaleFactor) > 0 ? Number(display.scaleFactor) : 1
  const width = Math.round(Number(bounds.width) * factor)
  const height = Math.round(Number(bounds.height) * factor)
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null
  return { width, height }
}

/**
 * 生成「显示器下标 → 采集源 id」的初始映射：screen:0:0、screen:1:0…
 *
 * 刻意按**下标**（显示器在 getAllDisplays 里的位置）而不是 display.id 作键：
 *   · 采集源 id 里的数字本身就是「采集设备下标」，按下标映射才是同一套坐标系；
 *   · display.id 在 Windows 上是 DeviceID/DeviceKey 的哈希，是不透明的大整数，
 *     拿它当键会让「交换映射」这类操作对不上号（真实机器上就会错）。
 */
export function buildScreenIdMap(displays) {
  const map = {}
  const list = Array.isArray(displays) ? displays : []
  list.forEach((display, index) => {
    map[String(index)] = `screen:${index}:0`
  })
  return map
}

/** 判断某个显示器是不是主显示器。 */
function isPrimaryDisplay(display, primaryId, index, displays) {
  if (primaryId !== undefined && primaryId !== null && display) {
    return String(display.id) === String(primaryId)
  }
  // 宿主没给主显示器信息时，退化为「原点那块」——Windows 上主屏恒在 (0,0)。
  const origin = display?.bounds
  if (origin && Number(origin.x) === 0 && Number(origin.y) === 0) return true
  return !display && index === 0 && displays.length > 0
}

/** 按 displayId 或下标找到对应显示器。 */
function findDisplay(displays, displayId, index) {
  if (displayId !== undefined && displayId !== null && displayId !== '') {
    const matched = displays.find((item) => String(item.id) === String(displayId))
    if (matched) return matched
  }
  return displays[index] || null
}

/**
 * 构建「录制屏幕」选项列表。
 *
 * @param {{displays?:Array, primaryId?:any, enumerated?:Array, idMap?:Object,
 *          canCaptureById?:boolean}} options
 *   displays   宿主给出的显示器清单（getAllDisplays）
 *   primaryId  主显示器 id（getPrimaryDisplay().id）
 *   enumerated 宿主枚举出来的屏幕源（desktopCapturer.getSources 的 screen 项），可为空
 *   idMap      显示器 id → 合成采集源 id 的映射（宿主不能枚举时使用）
 *   canCaptureById 是否具备「按 sourceId 精确采集」的通道（旧式桌面约束或宿主直给流）
 * @returns {Array<{id:string,index:number,label:string,size:string,width:number,
 *          height:number,thumbnail:string,isPrimary:boolean,source:string}>}
 */
export function buildScreenCatalog(options = {}) {
  const displays = Array.isArray(options.displays) ? options.displays : []
  const enumerated = Array.isArray(options.enumerated) ? options.enumerated : []
  const idMap = options.idMap || {}
  const canCaptureById = Boolean(options.canCaptureById)
  const primaryId = options.primaryId

  /** 组装一项。 */
  const makeItem = (id, index, display, thumbnail, source) => {
    const size = physicalSizeOf(display)
    return {
      id: String(id || ''),
      index,
      /*
       * 这块屏幕对应的显示器 id。
       *
       * 区域模式要靠它把「框选结果在哪块屏」反查成采集源 id，
       * 所以必须显式带上，而不是让调用方再按下标猜一次。
       */
      displayId: display && display.id !== undefined && display.id !== null ? String(display.id) : '',
      label: `屏幕 ${index + 1}`,
      size: size ? `${size.width}×${size.height}` : '',
      width: size ? size.width : 0,
      height: size ? size.height : 0,
      thumbnail: thumbnail || '',
      isPrimary: isPrimaryDisplay(display, primaryId, index, displays),
      source
    }
  }

  /*
   * ① 宿主能枚举屏幕源：以宿主给的 id 为准，这是最权威的一手信息，
   *    不需要任何顺序假设。
   */
  if (enumerated.length) {
    return enumerated
      .map((item, index) => makeItem(item.id, index, findDisplay(displays, item.displayId, index), item.thumbnail, 'enumerated'))
      .filter((item) => item.id)
  }

  /*
   * ② 宿主不能枚举，但有显示器清单 + 精确采集通道：自己合成 sourceId。
   *    这条路径正是「宿主不开放枚举也能录指定屏幕」的关键。
   */
  if (!canCaptureById || !displays.length) return []
  return displays.map((display, index) => {
    // idMap 由调用方维护（并在校验到顺序不符时纠正），这里只读不写。
    // 键用**下标**，与 buildScreenIdMap / reconcileScreenIdMap 保持同一套坐标系。
    const id = idMap[String(index)] || `screen:${index}:0`
    return makeItem(id, index, display, '', 'synthesized')
  })
}

/**
 * 按采集流的真实分辨率反查是哪一块屏幕。
 * 用于验证「顺序假设」是否成立：分辨率唯一匹配时即可确认实际录到了哪块屏。
 */
export function matchScreenBySize(catalog, width, height) {
  const w = Math.round(Number(width) || 0)
  const h = Math.round(Number(height) || 0)
  if (!w || !h) return null
  const matched = (Array.isArray(catalog) ? catalog : []).filter((item) => item.width === w && item.height === h)
  // 只有唯一匹配才敢下结论：两块同型号显示器分辨率相同时无法区分。
  return matched.length === 1 ? matched[0] : null
}

/**
 * 用「实际录到的分辨率」校正显示器 id → 采集源 id 的映射。
 *
 * 若选中的是屏幕 A，但实际画面是屏幕 B 的分辨率，说明顺序假设不成立。
 * 这里把两者的 sourceId 交换，使标签与真实画面重新对齐 —— 用户看到的名字
 * 才是真的，下一次选择也就正确了。
 *
 * @returns {{corrected:boolean, actual:Object|null}}
 */
export function reconcileScreenIdMap(catalog, idMap, selectedId, width, height) {
  const actual = matchScreenBySize(catalog, width, height)
  if (!actual) return { corrected: false, actual: null }
  if (actual.id === selectedId) return { corrected: false, actual }

  const selected = catalog.find((item) => item.id === selectedId) || null
  if (!selected) return { corrected: false, actual }

  const selectedKey = String(selected.index)
  const actualKey = String(actual.index)
  const selectedSource = idMap[selectedKey]
  const actualSource = idMap[actualKey]

  /*
   * 只在该映射**确实是这些 id 的来源**时才交换。
   *
   * 宿主能枚举屏幕源时，清单里的 id 来自宿主（一手信息、不需要顺序假设），
   * 而 idMap 里装的是插件合成的 id。此时若贸然交换，会把合成 id 混进
   * 权威清单里，反而把本来正确的映射弄坏。这里用一致性检查挡掉那种情况。
   */
  const idMapOwnsCatalog = catalog.every((item) => idMap[String(item.index)] === item.id)
  if (!idMapOwnsCatalog) return { corrected: false, actual }

  if (selectedSource && actualSource) {
    idMap[selectedKey] = actualSource
    idMap[actualKey] = selectedSource
    return { corrected: true, actual }
  }
  return { corrected: false, actual }
}
