/* Notion 页面级操作：搜索、读取、新建、改标题与回收站。
 * 对外只返回 contract.js 里的精简投影，不把 Notion 原始响应透传给 UI。
 */

import { PAGE_SIZE } from './contract.js'
import { appendBlocks, getBlockTree } from './blocks.js'
import { blocksToMarkdown } from './fromNotion.js'

/**
 * 从 properties 里取标题。
 * 页面对象的属性带 type 标记，数据库返回的属性只有 title 数组，所以两种形态都要认；
 * key 可能是 title，也可能是 Name 等自定义列名，找不到 type 标记时再按常见命名回退。
 */
function pickTitle(properties) {
  if (!properties || typeof properties !== 'object') return ''
  const entries = Object.entries(properties)
  const entry = entries.find(([, value]) => value?.type === 'title')
    || entries.find(([, value]) => Array.isArray(value?.title))
    || entries.find(([key]) => key === 'title' || key === 'Name')
  const list = entry?.[1]?.title
  if (!Array.isArray(list)) return ''
  return list
    .map((item) => item?.plain_text ?? item?.text?.content ?? '')
    .join('')
    .trim()
}

/** 取图标 emoji，外部图片图标按空串处理。 */
function pickIcon(icon) {
  return icon?.type === 'emoji' ? String(icon.emoji ?? '') : ''
}

/** 把 Notion 页面对象投影成 NotionPageRef。 */
function toPageRef(page) {
  return {
    id: String(page?.id ?? ''),
    title: pickTitle(page?.properties),
    url: String(page?.url ?? ''),
    icon: pickIcon(page?.icon),
    parent: String(page?.parent?.type ?? ''),
    editedAt: String(page?.last_edited_time ?? '')
  }
}

/** 构造标题属性的请求体：属性名 title，值为富文本数组。 */
function titleProperties(title) {
  return {
    title: {
      title: [{ type: 'text', text: { content: String(title ?? '') } }]
    }
  }
}

/**
 * 搜索共享给集成的页面。
 * 传 startCursor 可取下一页；query 为空时返回该集成可见的全部页面。
 * 返回 { pages, nextCursor, hasMore }，调用方据此做「加载更多」。
 */
export async function searchPages(
  client,
  { query = '', pageSize = PAGE_SIZE, startCursor = null } = {}
) {
  const body = {
    query: String(query ?? ''),
    filter: { property: 'object', value: 'page' },
    page_size: Math.max(1, Math.min(Number(pageSize) || PAGE_SIZE, PAGE_SIZE))
  }
  if (startCursor) body.start_cursor = startCursor
  const data = await client.request('/v1/search', { method: 'POST', body })
  return {
    pages: (Array.isArray(data?.results) ? data.results : []).map(toPageRef),
    nextCursor: data?.next_cursor || null,
    hasMore: Boolean(data?.has_more)
  }
}

/** 读取单个页面，返回 NotionPageRef。 */
export async function getPage(client, pageId) {
  const data = await client.request(`/v1/pages/${encodeURIComponent(pageId)}`)
  return toPageRef(data)
}

/** 读取页面标题与正文，转成 Markdown 文档。 */
export async function getPageMarkdown(client, pageId) {
  const page = await client.request(`/v1/pages/${encodeURIComponent(pageId)}`)
  // 递归读取整棵块树：截断深度会让深层内容在回写时被当成「用户删除」。
  const tree = await getBlockTree(client, pageId)
  const markdown = blocksToMarkdown(tree, { pageId })
  return {
    id: String(page?.id ?? pageId),
    title: pickTitle(page?.properties),
    url: String(page?.url ?? ''),
    markdown: String(markdown ?? ''),
    editedAt: String(page?.last_edited_time ?? '')
  }
}

/**
 * 新建页面。
 * parentType 省略时按 page_id 处理，在数据库里新建时由调用方传 database_id。
 * 子块超过单次上限的部分会在创建后分批追加。
 */
export async function createPage(client, { parentId, title = '', children = [], parentType = 'page_id' } = {}) {
  const list = Array.isArray(children) ? children : []
  const data = await client.request('/v1/pages', {
    method: 'POST',
    body: {
      parent: { [parentType]: parentId },
      properties: titleProperties(title),
      children: list.slice(0, PAGE_SIZE)
    }
  })
  if (list.length > PAGE_SIZE && data?.id) {
    await appendBlocks(client, data.id, list.slice(PAGE_SIZE))
  }
  return toPageRef(data)
}

/** 更新页面标题。 */
export async function updatePageTitle(client, pageId, title) {
  const data = await client.request(`/v1/pages/${encodeURIComponent(pageId)}`, {
    method: 'PATCH',
    body: { properties: titleProperties(title) }
  })
  return toPageRef(data)
}

/** 把页面移入回收站（可恢复）。 */
export async function trashPage(client, pageId) {
  const data = await client.request(`/v1/pages/${encodeURIComponent(pageId)}`, {
    method: 'PATCH',
    body: { in_trash: true }
  })
  return toPageRef(data)
}

/** 从回收站恢复页面。 */
export async function restorePage(client, pageId) {
  const data = await client.request(`/v1/pages/${encodeURIComponent(pageId)}`, {
    method: 'PATCH',
    body: { in_trash: false }
  })
  return toPageRef(data)
}
