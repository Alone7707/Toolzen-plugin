/*
 * 真实客户端布局自检：把右栏被挤出可视区时的**现场数据**打出来。
 *
 * 为什么需要它：我在沙箱里用宿主的真实 DOM 结构 + 完整宿主 CSS（371KB）
 * 反复试都没能复现「右侧被挤出容器」，说明还有我没模拟到的因素。
 * 与其继续猜，不如让插件在**真实客户端里**自己量一次并如实报告。
 *
 * 用法（在客户端插件的控制台里粘贴执行，或作为临时诊断注入）：
 *   见文件末尾的注入方式。
 *
 * 输出：每一层容器的宽度 / 溢出情况 / 计算样式，一眼看出是谁把宽度顶开的。
 */

/** 量一个元素的关键几何与样式。 */
function describe(el) {
  if (!el) return null
  const r = el.getBoundingClientRect()
  const cs = getComputedStyle(el)
  return {
    tag: el.tagName.toLowerCase(),
    cls: typeof el.className === 'string' ? el.className.trim() : '',
    left: Math.round(r.left),
    right: Math.round(r.right),
    width: Math.round(r.width),
    // 内容实际需要多宽（超过 width 就是溢出）
    scrollW: el.scrollWidth,
    clientW: el.clientWidth,
    overflowsX: el.scrollWidth > el.clientWidth + 1,
    display: cs.display,
    gridTemplateColumns: cs.gridTemplateColumns,
    flex: cs.flex,
    minWidth: cs.minWidth,
    maxWidth: cs.maxWidth,
    overflowX: cs.overflowX,
    position: cs.position
  }
}

/**
 * 从插件根一路向上走到 document，把每层的情况都打出来。
 * @returns {object} 诊断结果
 */
export function diagnoseLayout() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const root = document.querySelector('.sr-root')
  const panel = document.querySelector('.settings-panel')
  const content = document.querySelector('.sr-content')
  const workspace = document.querySelector('.sr-workspace')
  const list = document.querySelector('.window-list')
  const start = document.querySelector('.actions .start') || document.querySelector('.start')

  // 向上追溯祖先链
  const chain = []
  let node = root
  while (node && node !== document.documentElement) {
    chain.push(describe(node))
    node = node.parentElement
  }

  const pr = panel ? panel.getBoundingClientRect() : null
  const sr = start ? start.getBoundingClientRect() : null
  const vr = root ? root.getBoundingClientRect() : null

  return {
    视口: { width: vw, height: vh, devicePixelRatio: window.devicePixelRatio },
    判定: {
      配置栏右边缘越出视口: pr ? Math.round(pr.right) > vw + 1 : null,
      开始按钮右边缘越出视口: sr ? Math.round(sr.right) > vw + 1 : null,
      插件根越出视口: vr ? Math.round(vr.right) > vw + 1 : null,
      配置栏实际宽度: pr ? Math.round(pr.width) : null,
      左内容实际宽度: content ? Math.round(content.getBoundingClientRect().width) : null
    },
    关键元素: {
      插件根: describe(root),
      工作区: describe(workspace),
      左内容: describe(content),
      窗口列表: describe(list),
      配置栏: describe(panel),
      开始按钮: sr ? { left: Math.round(sr.left), right: Math.round(sr.right), width: Math.round(sr.width) } : null
    },
    祖先链: chain
  }
}

/** 在控制台里以醒目形式打印诊断结果。 */
export function printLayoutDiagnosis() {
  const result = diagnoseLayout()
  console.group('%c[屏幕录制] 布局诊断', 'color:#e58f54;font-weight:bold')
  console.log('视口:', result.视口)
  console.log('判定:', result.判定)
  console.log('关键元素:')
  console.table(result.关键元素)
  console.log('祖先链（从插件根往上）:')
  console.table(result.祖先链)
  console.groupEnd()
  return result
}

// 暴露到全局，便于在客户端控制台直接调用
if (typeof window !== 'undefined') {
  window.__screenRecorderLayout = printLayoutDiagnosis
}
