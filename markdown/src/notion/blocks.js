/* Notion 块级操作：读取块树、追加块、原地更新页面正文。
 * 所有请求都通过 client.request 发出，限速与错误映射统一交给 client.js。
 */

import { NOTION_ERROR, PAGE_SIZE } from './contract.js'

/** 递归深度上限。只作为防御，正常页面远达不到；截断会直接丢内容，所以要足够大。 */
const MAX_TREE_DEPTH = 24

/** 拼出块列表地址。 */
function buildChildrenPath(blockId, cursor) {
  const id = encodeURIComponent(blockId)
  const base = `/v1/blocks/${id}/children?page_size=${PAGE_SIZE}`
  return cursor ? `${base}&start_cursor=${encodeURIComponent(cursor)}` : base
}

/** 取一组块的直接子块，自动翻页到结束。 */
async function fetchAllChildren(client, blockId) {
  const blocks = []
  let cursor = ''
  for (;;) {
    const data = await client.request(buildChildrenPath(blockId, cursor))
    const results = Array.isArray(data?.results) ? data.results : []
    blocks.push(...results)
    // 防御：宿主或网关返回异常游标时避免死循环。
    if (!data?.has_more || !data?.next_cursor || data.next_cursor === cursor) break
    cursor = data.next_cursor
  }
  return blocks
}

/** 读取某个块或页面的全部直接子块。 */
export async function getBlockChildren(client, blockId) {
  return fetchAllChildren(client, blockId)
}

/**
 * 递归读取带 children 的块树。
 * depth 表示要取的层级数，默认取到 MAX_TREE_DEPTH。
 *
 * 注意：这里截断的是**内容**。被截断层的子块不会被读回来，
 * 调用方如果拿这份树做整页重写，截断部分就会被永久删除。
 * 因此默认值必须足够大，并且回写走 applyBlockEdits 而不是重建。
 */
export async function getBlockTree(client, blockId, depth = MAX_TREE_DEPTH) {
  const levels = Math.max(1, Math.min(Number(depth) || MAX_TREE_DEPTH, MAX_TREE_DEPTH))

  /** 读取一层块，并按剩余深度决定是否继续下钻。 */
  async function readLevel(parentId, remaining) {
    const blocks = await fetchAllChildren(client, parentId)
    if (remaining <= 1) return blocks
    const tree = []
    for (const block of blocks) {
      // 子页面 / 子数据库的 children 是另一篇文档，不展开。
      if (block?.has_children && block.type !== 'child_page' && block.type !== 'child_database') {
        const children = await readLevel(block.id, remaining - 1)
        tree.push({ ...block, children })
      } else {
        tree.push(block)
      }
    }
    return tree
  }

  return readLevel(blockId, levels)
}

/**
 * 追加块，单次最多 100 个，超出自动分批。返回新建块数组。
 * afterId 有值时插到该块之后，否则追加到末尾。
 */
export async function appendBlocks(client, parentId, blocks, afterId = null) {
  const list = Array.isArray(blocks) ? blocks : []
  const created = []
  let anchor = afterId || null
  for (let index = 0; index < list.length; index += PAGE_SIZE) {
    const batch = list.slice(index, index + PAGE_SIZE)
    const body = { children: batch }
    if (anchor) body.position = { type: 'after_block', after_block: { id: anchor } }
    const data = await client.request(`/v1/blocks/${encodeURIComponent(parentId)}/children`, {
      method: 'PATCH',
      body
    })
    const results = Array.isArray(data?.results) ? data.results : []
    created.push(...results)
    // 同一批之后继续插入时，锚点换成刚插入的最后一块，保证顺序。
    if (results.length) anchor = results[results.length - 1].id
  }
  return created
}

/**
 * 删除单个块（进回收站）。块已经不存在的 404 视为成功。
 * @returns {Promise<boolean>}
 */
async function deleteBlock(client, blockId) {
  try {
    await client.request(`/v1/blocks/${encodeURIComponent(blockId)}`, { method: 'DELETE' })
    return true
  } catch (error) {
    if (error?.code === NOTION_ERROR.NOT_FOUND) return false
    throw error
  }
}

/**
 * 按 sync.js 算出的差异原地更新页面，而不是「删光重建」。
 *
 * 这样做的原因：Markdown 只能表达 Notion 块树的一个子集。
 * 子页面、子数据库、callout、toggle、同步块、公式等没有对应的 Markdown 语法，
 * 一旦经过「读成 Markdown → 再转回块」的往返，这些块就会退化或消失。
 * 整页重写会把这些退化结果写回 Notion，等于永久删除用户原有的内容。
 *
 * 执行顺序：先更新 → 再插入 → 最后删除。
 * 先插入后删除，是因为插入锚点可能是稍后要删的块；顺序反过来锚点就失效了。
 *
 * @param {object} client
 * @param {string} pageId
 * @param {{update: Array, remove: string[], inserts: Array}} ops
 * @returns {Promise<{updated: number, appended: number, removed: number}>}
 */
export async function applyBlockEdits(client, pageId, ops = {}) {
  const update = Array.isArray(ops.update) ? ops.update : []
  const inserts = Array.isArray(ops.inserts) ? ops.inserts : []
  const remove = Array.isArray(ops.remove) ? ops.remove : []

  let updated = 0
  for (const item of update) {
    if (!item?.id || !item?.patch) continue
    try {
      await client.request(`/v1/blocks/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        body: { [item.patch.type]: item.patch.data }
      })
      updated += 1
    } catch (error) {
      // 块已被别人删掉时跳过，不要因为一块失败中断整次保存。
      if (error?.code !== NOTION_ERROR.NOT_FOUND) throw error
    }
  }

  let appended = 0
  for (const item of inserts) {
    const parent = item.parentId || pageId
    const created = await appendBlocks(client, parent, item.blocks, item.afterId)
    appended += created.length
  }

  let removed = 0
  for (const id of remove) {
    if (await deleteBlock(client, id)) removed += 1
  }

  return { updated, appended, removed }
}

/**
 * 删除页面的全部直接子块（进回收站）。
 * 只在用户明确要求清空整页时使用；常规保存请走 applyBlockEdits。
 */
export async function clearPageContent(client, pageId) {
  const blocks = await fetchAllChildren(client, pageId)
  let deleted = 0
  for (const block of blocks) {
    if (!block?.id) continue
    if (await deleteBlock(client, block.id)) deleted += 1
  }
  return deleted
}
