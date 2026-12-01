/* 增量同步：只用「编辑器里真正改动过的块」去改 Notion，其余块原样保留。
 *
 * 为什么不能整页重写：
 * Markdown 只能表达 Notion 块树的一个子集。callout、toggle、子页面、子数据库、
 * 同步块、列布局、公式、书签等在读成 Markdown 时会退化（丢类型或丢图标）。
 * 如果保存时把整页删光再重建，这些退化结果会被写回 Notion，用户原有的内容就永久没了。
 *
 * 这里的策略：
 * - 透明块（Markdown 能完整往返的类型）参与匹配，可更新、可删除；
 * - 不透明块（Markdown 表达不了的类型）永不删除、永不改写，只作为锚点参与排序；
 * - 新块如果和不透明块的可见文本相同，视为同源重复，跳过不插入；
 * - 有子块的不透明内容（例如列表项里嵌了子页面）整块保留，避免连带删除子页面。
 *
 * 关于「移动」：Notion 没有移动块的 API。用户把段落挪了位置，在差分看来就是
 * 「旧位置没了、新位置多了」。因此**旧位置的透明块一律删除**，内容由新位置的插入重建。
 * 早期版本按「文本还在新文档里就保留」处理，结果旧位置留一份、新位置又插一份 → 内容重复。
 *
 * 关于「插入锚点」：afterId 为 null 时 Notion 会追加到页面末尾，不是插到最前面。
 * 所以页首插入只能退化成「插在第一个块之后」；传 null 会把内容甩到全文最后，
 * 那正是「保存后顺序全乱」的元凶。
 */

import { blocksToMarkdown, isExpiringMediaUrl } from './fromNotion.js'

/** Markdown 能完整往返的块类型。其余一律按不透明处理。 */
const TRANSPARENT_TYPES = new Set([
  'paragraph',
  'heading_1',
  'heading_2',
  'heading_3',
  'bulleted_list_item',
  'numbered_list_item',
  'to_do',
  'quote',
  'code',
  'divider',
  'image',
  'table',
  'table_row'
])

/** 能否通过 PATCH /v1/blocks/{id} 原地更新。 */
const PATCHABLE_TYPES = new Set([
  ...TRANSPARENT_TYPES,
  'callout',
])

/** 递归比对的最大深度，防御异常数据。 */
const MAX_DEPTH = 8

/**
 * 子块能靠 Markdown 缩进完整往返的类型。
 * 其余带子块的透明块（折叠标题、带子段落的段落 / 引用等）在 Markdown 里
 * 子块会被摊平成同级兄弟，回写时无法重建父子关系，所以按不透明处理。
 */
const NESTING_TYPES = new Set([
  'bulleted_list_item',
  'numbered_list_item',
  'to_do'
])

/**
 * 块是否透明。
 * Notion 托管的图片/文件链接是临时签名地址，回写必然失效，
 * 因此这类块一律按不透明处理：原样保留，绝不用读出来的 URL 覆盖它。
 */
export function isTransparent(block) {
  if (!block?.type || !TRANSPARENT_TYPES.has(block.type)) return false
  const data = block[block.type] || {}
  if (isExpiringMediaUrl(urlOf(block))) return false
  if (Array.isArray(data.caption) && data.caption.some((item) => isExpiringMediaUrl(plainOf(item)))) {
    return false
  }
  // 带子块但 Markdown 表达不了这层嵌套：子块会被摊平成兄弟块，
  // 回写时就分不清「父块还在、子块变成同级」还是「用户拆开了它们」。
  // 这类块一律保守处理，原样保留。
  if (Array.isArray(block.children) && block.children.length && !NESTING_TYPES.has(block.type)) {
    return false
  }
  return true
}

/** 块渲染成 Markdown 后压成单行，用于判断「新块就是某个保留块的投影」。 */
function renderedText(block) {
  return blocksToMarkdown([block]).replace(/\s+/g, ' ').trim()
}

/** 取块的可见文本（纯文本拼接）。 */
function textOf(block) {
  const data = (block && block[block.type]) || {}
  if (Array.isArray(data.cells)) {
    return data.cells.map((cell) => (Array.isArray(cell) ? cell.map(plainOf).join('') : '')).join(' ')
  }
  return Array.isArray(data.rich_text) ? data.rich_text.map(plainOf).join('') : ''
}

/** rich_text 元素的纯文本。 */
function plainOf(item) {
  return item?.plain_text ?? item?.text?.content ?? ''
}

/** 取块的地址类字段，用于区分不同媒体。 */
function urlOf(block) {
  const data = (block && block[block.type]) || {}
  return data.url || data.external?.url || data.file?.url || ''
}

/**
 * 块的自签名：只描述「这一块本身」，不含子块。
 * 用于 LCS 对齐；子块的差异由递归处理。
 */
function signatureOf(block) {
  if (!block || typeof block !== 'object' || !block.type) return ''
  const data = block[block.type] || {}
  const checked = typeof data.checked === 'boolean' ? String(data.checked) : ''
  const language = block.type === 'code' ? String(data.language || '') : ''
  return [block.type, textOf(block), checked, language, urlOf(block)].join('\u0001')
}

/** 块自身的文本（不含子块）。没有 rich_text 的类型退回渲染结果。 */
function ownTextOf(block) {
  const own = textOf(block)
  return own || blocksToMarkdown([block]).trim()
}

/**
 * 宽松签名：只按「块自身文本」对齐，忽略类型与格式。
 * 用于识别「内容没删、只是换了块类型」。
 */
function looseSignatureOf(block) {
  return ownTextOf(block)
}

/** 判断一个块下是否有不透明后代。 */
function hasOpaqueDescendant(block) {
  if (!Array.isArray(block?.children)) return false
  return block.children.some((child) => !isTransparent(child) || hasOpaqueDescendant(child))
}

/** 收集不透明块（含后代）渲染出的文本行，用于去重。 */
function collectOpaqueText(blocks, into) {
  for (const block of Array.isArray(blocks) ? blocks : []) {
    if (!block?.type) continue
    if (!isTransparent(block)) {
      const rendered = blocksToMarkdown([block])
      for (const line of rendered.split('\n')) {
        const text = line.trim()
        if (text) into.add(text)
      }
      // 不透明块的后代也一并收集，避免重复插入。
      collectOpaqueText(block.children, into)
    } else {
      collectOpaqueText(block.children, into)
    }
  }
  return into
}

/**
 * 旧块必须原地保留、不能删除的条件。
 * 除了不透明块本身，渲染为空的块（空段落等）也要保留——
 * 它们在 Markdown 里没有痕迹，删了会悄悄改变页面间距。
 */
function mustKeep(block) {
  if (!isTransparent(block)) return true
  if (hasOpaqueDescendant(block)) return true
  return !blocksToMarkdown([block]).trim()
}

/**
 * 块的可见文本是否还存在于新文档里。
 * 用来区分「用户删了这一块」和「这一块的子内容被摊平成同级块、父块变空了」。
 */
function hasTextIn(block, ctx) {
  const lines = blocksToMarkdown([block])
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  if (!lines.length) return false
  return lines.some((line) => ctx.newLineSet.has(line))
}

/**
 * 待插入块是否值得插入。
 * 不透明块（callout、子页面等）渲染成的文本在 Markdown 里会被当成普通段落，
 * 这类块已经原样保留了，不能再插一份。
 */
function isUsableInsert(block, ctx) {
  const text = blocksToMarkdown([block]).trim()
  if (!text) return false
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  if (!lines.length) return false
  return !lines.every((line) => ctx.opaqueLines.has(line))
}

/** 从新块里取出可 PATCH 的载荷；不可更新的类型返回 null。 */
function patchOf(block) {
  if (!PATCHABLE_TYPES.has(block?.type)) return null
  const data = block[block.type] || {}
  if (block.type === 'table_row') return { type: 'table_row', data: { cells: data.cells || [] } }
  if (block.type === 'code') {
    return {
      type: 'code',
      data: { rich_text: data.rich_text || [], language: data.language || 'plain text' }
    }
  }
  if (block.type === 'divider') return { type: 'divider', data: {} }
  const payload = { rich_text: Array.isArray(data.rich_text) ? data.rich_text : [] }
  if (block.type === 'to_do') payload.checked = Boolean(data.checked)
  if (block.type === 'table') {
    return {
      type: 'table',
      data: {
        has_column_header: Boolean(data.has_column_header),
        has_row_header: Boolean(data.has_row_header)
      }
    }
  }
  return { type: block.type, data: payload }
}

/** 最长公共子序列，返回匹配下标对。 */
function lcsMatches(a, b) {
  const n = a.length
  const m = b.length
  if (!n || !m) return []
  const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] = a[i] === b[j]
        ? table[i + 1][j + 1] + 1
        : Math.max(table[i + 1][j], table[i][j + 1])
    }
  }
  const pairs = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      pairs.push([i, j])
      i += 1
      j += 1
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      i += 1
    } else {
      j += 1
    }
  }
  return pairs
}

/** 把 Notion 读回来的树去掉 children 引用，只保留创建格式需要的字段。 */
function toCreateFormat(block) {
  if (!block || !block.type) return null
  const copy = { object: 'block', type: block.type, [block.type]: { ...(block[block.type] || {}) } }
  delete copy[block.type].children
  if (Array.isArray(block.children) && block.children.length) {
    copy.children = block.children.map(toCreateFormat).filter(Boolean)
  }
  return copy
}

/**
 * 递归求差值。
 *
 * @param {Array<object>} oldBlocks Notion 上的块（带 id）
 * @param {Array<object>} newBlocks Markdown 渲染出的块（无 id）
 * @param {?string} parentId 父块 id；null 表示页面顶层
 * @param {object} out 输出累积器
 * @param {object} ctx 上下文：newLineSet / opaqueLines
 * @param {number} depth 当前深度
 */
function diffLevel(oldBlocks, newBlocks, parentId, out, ctx, depth) {
  if (depth > MAX_DEPTH) {
    // 太深就不再细分，保守起见原样保留。
    out.preserved += Array.isArray(oldBlocks) ? oldBlocks.length : 0
    return
  }

  const oldList = (Array.isArray(oldBlocks) ? oldBlocks : []).filter((b) => b && b.id)
  const newList = (Array.isArray(newBlocks) ? newBlocks : []).filter((b) => b && b.type)

  if (!oldList.length) {
    const fresh = newList.map(toCreateFormat).filter(Boolean)
    if (fresh.length) out.inserts.push({ parentId, afterId: null, blocks: fresh })
    return
  }
  if (!newList.length) {
    for (const block of oldList) {
      if (mustKeep(block)) {
        out.preserved += 1
        continue
      }
      // newList 为空有两种可能：用户真的删光了，或者子块在 Markdown 里
      // 被摊平成同级块（折叠标题、callout 的子内容等），父块的 children 就空了。
      // 后者的文本仍然出现在正文里，不能当删除处理。
      if (hasTextIn(block, ctx)) out.preserved += 1
      else out.remove.push(block.id)
    }
    return
  }

  // 两级对齐：先按「类型 + 内容」精确匹配，剩下的在**每个空隙内部**再按纯文本宽松匹配。
  // 宽松匹配用来认出「只是换了块类型」（段落 → 列表项），避免重复插入。
  //
  // 必须逐空隙做，不能把两边剩余的块抽出来整体再跑一次 LCS：
  // 那样会产生交叉配对（旧 1 配新 2、旧 2 配新 1），后续游标往回走，
  // 算出的区间是负的，最终表现为同内容插入两遍。
  const exact = lcsMatches(oldList.map(signatureOf), newList.map(signatureOf))
  const loosePairs = []
  let prevOld = -1
  let prevNew = -1
  for (const [i, j] of [...exact, [oldList.length, newList.length]]) {
    const oldFrom = prevOld + 1
    const newFrom = prevNew + 1
    if (i > oldFrom && j > newFrom) {
      const sub = lcsMatches(
        oldList.slice(oldFrom, i).map(looseSignatureOf),
        newList.slice(newFrom, j).map(looseSignatureOf)
      )
      for (const [a, b] of sub) {
        // 空文本不参与宽松匹配，否则所有空段落会互相错配。
        const key = looseSignatureOf(oldList[oldFrom + a])
        if (key && key === looseSignatureOf(newList[newFrom + b])) {
          loosePairs.push([oldFrom + a, newFrom + b])
        }
      }
    }
    prevOld = i
    prevNew = j
  }

  // 第三级：同位置、同类型的块直接配对。
  // 用户改了几个字时，文本签名变了、LCS 里就匹配不上，
  // 结果整段被「删掉再插一遍」——内容顺序看着对，但块 id 变了、
  // 评论和引用全丢，操作量也大得多。这类改动应当走原地 PATCH。
  const pairedOld = new Set()
  const pairedNewIdx = new Set()
  for (const [i, j] of [...exact, ...loosePairs]) {
    pairedOld.add(i)
    pairedNewIdx.add(j)
  }
  const positionPairs = []
  for (let k = 0; k < Math.min(oldList.length, newList.length); k += 1) {
    if (pairedOld.has(k) || pairedNewIdx.has(k)) continue
    // 两边都必须是透明块，且类型一致——否则是不透明块被摊平，不能配对。
    if (!isTransparent(oldList[k]) || !isTransparent(newList[k])) continue
    if (oldList[k].type !== newList[k].type) continue
    positionPairs.push([k, k])
  }

  const pairs = [...exact, ...loosePairs, ...positionPairs].sort((x, y) => x[0] - y[0])

  // 页首插入需要「牺牲块」：Notion 只有 after_block，没有 before_block，
  // afterId 为空又会被追加到页面末尾。所以先借第一个旧块当锚点插入，
  // 再把它删掉——applyBlockEdits 的顺序是 update → insert → delete，天然满足。
  const headInserting = pairs[0][1] > 0
  const sacrifice = headInserting && !mustKeep(oldList[0]) ? oldList[0] : null

  // 1) 配对上的块。
  for (const [i, j] of pairs) {
    const oldBlock = oldList[i]
    const newBlock = newList[j]

    // 页首牺牲块交给下面的 gap 逻辑重建。
    if (sacrifice && i === 0) continue

    const sameType = oldBlock.type === newBlock.type
    if (sameType && signatureOf(oldBlock) === signatureOf(newBlock)) {
      if (Array.isArray(oldBlock.children) || Array.isArray(newBlock.children)) {
        diffLevel(oldBlock.children || [], newBlock.children || [], oldBlock.id, out, ctx, depth + 1)
      }
      continue
    }

    if (sameType && isTransparent(oldBlock)) {
      const patch = patchOf(newBlock)
      if (patch) {
        out.update.push({ id: oldBlock.id, patch })
        diffLevel(oldBlock.children || [], newBlock.children || [], oldBlock.id, out, ctx, depth + 1)
        continue
      }
    }

    // 类型变了，或者无法原地更新。
    if (mustKeep(oldBlock)) {
      // 不能删也不能改：保留旧块，新块交给 gap 逻辑，避免覆盖掉不透明内容。
      out.preserved += 1
      continue
    }
    // 借旧块当锚点插新块，再删旧块（先插后删，顺序才对）。
    const created = toCreateFormat(newBlock)
    if (created) out.inserts.push({ parentId, afterId: oldBlock.id, blocks: [created] })
    out.remove.push(oldBlock.id)
  }

  // 2) 未配对区间。
  let cursorOld = 0
  let cursorNew = 0
  const segments = []
  for (const [i, j] of pairs) {
    segments.push([cursorOld, i, cursorNew, j])
    cursorOld = i + 1
    cursorNew = j + 1
  }
  segments.push([cursorOld, oldList.length, cursorNew, newList.length])

  for (const [oldFrom, oldTo, newFrom, newTo] of segments) {
    const kept = []
    for (let i = oldFrom; i < oldTo; i += 1) {
      const block = oldList[i]
      if (sacrifice && i === 0) continue
      if (mustKeep(block)) {
        kept.push(block)
        out.preserved += 1
      } else {
        // 旧位置的透明块既没被配对、也没被保留，说明用户删了它或把它挪走了。
        // 两种情况都该删——挪走的内容会在新位置重新插入，留着就是重复。
        out.remove.push(block.id)
      }
    }

    const fresh = []
    for (let j = newFrom; j < newTo; j += 1) {
      const created = toCreateFormat(newList[j])
      if (created && isUsableInsert(created, ctx)) fresh.push(created)
    }

    const isHead = oldFrom === 0 && newFrom === 0
    if (!fresh.length) {
      // 页首块被用户整段删掉：连牺牲块一起删，不要重建。
      if (isHead && sacrifice && !out.remove.includes(sacrifice.id)) {
        out.remove.push(sacrifice.id)
      }
      continue
    }
    let afterId
    if (oldFrom > 0) afterId = oldList[oldFrom - 1].id
    else if (kept.length) afterId = kept[kept.length - 1].id
    else if (sacrifice) afterId = sacrifice.id
    // 页首且没有可牺牲的块（第一个旧块不透明）：插在它后面，
    // 位置会差一点，但总好过被追加到页面末尾。
    else afterId = oldList[0]?.id || null

    const blocks = fresh
    if (isHead && sacrifice) {
      blocks.push(toCreateFormat(sacrifice))
      if (!out.remove.includes(sacrifice.id)) out.remove.push(sacrifice.id)
    }
    out.inserts.push({ parentId, afterId, blocks })
  }
}

/**
 * 计算回写操作。
 *
 * @param {Array<object>} oldBlocks Notion 上现有的块树（带 id）
 * @param {Array<object>} newBlocks Markdown 渲染出的新块
 * @param {string} newMarkdown 当前编辑器内容，用于判断「文本是否真的被删了」
 * @returns {{
 *   update: Array<{id: string, patch: object}>,
 *   remove: string[],
 *   inserts: Array<{parentId: ?string, afterId: ?string, blocks: Array<object>}>,
 *   preserved: number
 * }}
 */
export function diffBlocks(oldBlocks, newBlocks, newMarkdown = '') {
  const ctx = {
    newLineSet: new Set(
      String(newMarkdown)
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    ),
    opaqueLines: collectOpaqueText(oldBlocks, new Set())
  }
  const out = { update: [], remove: [], inserts: [], preserved: 0 }
  diffLevel(oldBlocks, newBlocks, null, out, ctx, 0)
  out.inserts = out.inserts.filter((item) => item.blocks.length)
  return out
}
