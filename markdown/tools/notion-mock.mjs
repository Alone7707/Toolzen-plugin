// Notion mock 自检：不需要浏览器，直接调用 mock 宿主的 network.fetch。
// 覆盖认证、版本头、搜索、新建、改标题、回收站、限速重试与分页。
import { createMockApi } from './harness/mock-api.js'

const BASE = 'https://api.notion.com'
const GOOD_TOKEN = 'good-token'
const VERSION = '2026-03-11'

/** 记录每个用例的结果。 */
const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

/** 发起一次请求，返回解析后的响应体与响应头。 */
async function call(api, path, { method = 'GET', body, token = GOOD_TOKEN, version = VERSION } = {}) {
  const headers = []
  if (token !== null) headers.push(['Authorization', `Bearer ${token}`])
  if (version !== null) headers.push(['Notion-Version', version])
  headers.push(['Content-Type', 'application/json'])
  const response = await api.network.fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  return { status: response.status, ok: response.ok, data, headers: response.headers, response }
}

/** 取页面标题。 */
const titleOf = (page) => {
  const entry = Object.values(page?.properties || {}).find((value) => value?.type === 'title')
  return (entry?.title || []).map((item) => item.plain_text ?? item.text?.content ?? '').join('')
}

// 1. 正确 token 搜索成功
{
  const api = createMockApi()
  const { status, data } = await call(api, '/v1/search', {
    method: 'POST',
    body: { query: '', filter: { property: 'object', value: 'page' }, page_size: 100 }
  })
  const titles = (data?.results || []).map(titleOf)
  check(
    '1. 正确 token 搜索成功',
    status === 200 &&
      data?.object === 'list' &&
      data?.has_more === false &&
      ['项目计划', '会议记录', '读书笔记'].every((t) => titles.includes(t)),
    `status=${status} titles=${JSON.stringify(titles)}`
  )
}

// 2. 错误 token 返回 401
{
  const api = createMockApi()
  const { status, data } = await call(api, '/v1/users/me', { token: 'bad-token' })
  check(
    '2. 错误 token 返回 401',
    status === 401 &&
      data?.object === 'error' &&
      data?.status === 401 &&
      data?.code === 'unauthorized' &&
      data?.message === 'API token is invalid.',
    `status=${status} code=${data?.code}`
  )
}

// 3. 缺 Notion-Version 返回 400
{
  const api = createMockApi()
  const { status, data } = await call(api, '/v1/users/me', { version: null })
  check(
    '3. 缺 Notion-Version 返回 400',
    status === 400 && data?.object === 'error' && data?.status === 400 && /version/i.test(data?.message || ''),
    `status=${status} message=${JSON.stringify(data?.message || '').slice(0, 60)}`
  )
}

// 4. 新建页面后能搜到
{
  const api = createMockApi()
  const created = await call(api, '/v1/pages', {
    method: 'POST',
    body: {
      parent: { page_id: '11111111-1111-4111-8111-111111111111' },
      properties: { title: [{ type: 'text', text: { content: '临时草稿-搜索验证' } }] },
      children: [
        { object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: '新建的正文' } }] } }
      ]
    }
  })
  const searched = await call(api, '/v1/search', {
    method: 'POST',
    body: { query: '搜索验证', filter: { property: 'object', value: 'page' } }
  })
  const titles = (searched.data?.results || []).map(titleOf)
  check(
    '4. 新建页面后能搜到',
    created.status === 200 &&
      Boolean(created.data?.id) &&
      titles.includes('临时草稿-搜索验证') &&
      created.data?.properties?.title?.type === 'title',
    `new=${created.data?.id || 'none'} 命中=${JSON.stringify(titles)}`
  )
}

// 5. 改标题生效
{
  const api = createMockApi()
  const pageId = '22222222-2222-4222-8222-222222222222'
  const patched = await call(api, `/v1/pages/${pageId}`, {
    method: 'PATCH',
    body: { properties: { title: [{ type: 'text', text: { content: '会议记录（已改名）' } }] } }
  })
  const fetched = await call(api, `/v1/pages/${pageId}`)
  check(
    '5. 改标题生效',
    patched.status === 200 &&
      titleOf(patched.data) === '会议记录（已改名）' &&
      titleOf(fetched.data) === '会议记录（已改名）',
    `patch=${titleOf(patched.data)} get=${titleOf(fetched.data)}`
  )
}

// 6. in_trash: true 后搜索不再返回该页面
{
  const api = createMockApi()
  const pageId = '33333333-3333-4333-8333-333333333333'
  const trashed = await call(api, `/v1/pages/${pageId}`, {
    method: 'PATCH',
    body: { in_trash: true }
  })
  const searched = await call(api, '/v1/search', {
    method: 'POST',
    body: { query: '', filter: { property: 'object', value: 'page' }, page_size: 100 }
  })
  const titles = (searched.data?.results || []).map(titleOf)
  check(
    '6. in_trash 后搜索不再返回',
    trashed.status === 200 &&
      trashed.data?.in_trash === true &&
      !titles.includes('读书笔记') &&
      titles.length === 2,
    `in_trash=${trashed.data?.in_trash} 剩余=${JSON.stringify(titles)}`
  )
}

// 7. 429 两次后第三次成功，且 Retry-After 可读
{
  const api = createMockApi({ notionRateLimit: true })
  const first = await call(api, '/v1/users/me')
  const second = await call(api, '/v1/users/me')
  const third = await call(api, '/v1/users/me')
  const retryAfter = first.headers.get('retry-after')
  check(
    '7. 429 两次后第三次成功',
    first.status === 429 &&
      second.status === 429 &&
      third.status === 200 &&
      first.data?.code === 'rate_limited' &&
      retryAfter === '0' &&
      third.data?.object === 'user',
    `前三次=${first.status}/${second.status}/${third.status} Retry-After=${JSON.stringify(retryAfter)}`
  )
}

// 8. 分页：page_size=2 时 has_more 为 true 且带 next_cursor
{
  const api = createMockApi()
  const pageId = '11111111-1111-4111-8111-111111111111'
  const first = await call(api, `/v1/blocks/${pageId}/children?page_size=2`)
  const second = await call(
    api,
    `/v1/blocks/${pageId}/children?page_size=2&start_cursor=${encodeURIComponent(first.data?.next_cursor || '')}`
  )
  const firstCount = first.data?.results?.length || 0
  const secondCount = second.data?.results?.length || 0
  const firstIds = new Set((first.data?.results || []).map((block) => block.id))
  const overlap = (second.data?.results || []).some((block) => firstIds.has(block.id))
  check(
    '8. 分页 has_more / next_cursor',
    first.status === 200 &&
      firstCount === 2 &&
      first.data?.has_more === true &&
      typeof first.data?.next_cursor === 'string' &&
      first.data.next_cursor.length > 0 &&
      second.status === 200 &&
      secondCount === 1 &&
      second.data?.has_more === false &&
      !overlap,
    `第一页=${firstCount} 第二页=${secondCount} cursor=${JSON.stringify(first.data?.next_cursor)}`
  )
}

console.log('\n=== 汇总 ===')
const passed = results.filter((item) => item.pass).length
console.log(`${passed}/${results.length} 通过`)
for (const item of results.filter((entry) => !entry.pass)) console.log(`FAIL: ${item.name} — ${item.detail}`)
// 有失败时用非零退出码，便于 CI 捕获。
process.exitCode = passed === results.length ? 0 : 1
