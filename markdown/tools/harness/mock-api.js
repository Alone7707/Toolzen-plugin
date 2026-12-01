/* 模拟宿主 API：契约与 ToolZen 文档一致，用于本地渲染自检。 */

/** 内存文件系统：路径 → 文本内容。 */
const FILES = {
  'C:\\docs\\README.md': `# 周报

本周完成了 **Markdown 编辑器** 的核心功能，包括：

- 实时排版
- 大纲导航
- 文件读写

> 下周计划：补齐导出与粘贴图片。

1. 打开文件
2. 编辑内容
3. 保存

| 项目 | 状态 |
| --- | --- |
| 编辑器 | 完成 |
| 导出 | 进行中 |

\`\`\`js
const done = true
\`\`\`
`
}

/* ---------------- Notion API 模拟 ---------------- */

/** 被认可的 Notion 令牌 → 该集成对应的工作区信息。 */
const NOTION_ACCOUNTS = {
  'good-token': { name: 'ToolZen Mock Integration', workspace: 'ToolZen Mock Workspace' },
  'second-token': { name: 'Second Integration', workspace: '第二工作区' }
}

/** 主测试令牌，多数用例只连这一个账户。 */
const NOTION_GOOD_TOKEN = 'good-token'

/** bot 用户 ID，作为页面与块的创建者/编辑者。 */
const NOTION_BOT_ID = '00000000-0000-4000-8000-00000000ffff'

/** rich_text 元素的缺省注解，与真实响应保持同样的字段。 */
const NOTION_ANNOTATIONS = {
  bold: false,
  italic: false,
  strikethrough: false,
  underline: false,
  code: false,
  color: 'default'
}

/** 预置页面：标题、图标、编辑时间、正文与所属令牌。 */
const NOTION_PRESET_PAGES = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    owner: 'good-token',
    title: '项目计划',
    icon: '📋',
    edited: '2026-10-21T10:30:00.000Z',
    paragraphs: [
      '第一阶段：梳理编辑器现有能力与缺口。',
      '第二阶段：接入 Notion API，打通页面读写。',
      '第三阶段：补齐回收站与错误提示。'
    ]
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    owner: 'good-token',
    title: '会议记录',
    icon: '📝',
    edited: '2026-10-20T15:00:00.000Z',
    paragraphs: [
      '确认 Notion 集成走 Integration Token，不走 MCP。',
      '限速按 Retry-After 重试，最多三次。'
    ]
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    owner: 'good-token',
    title: '读书笔记',
    icon: '📚',
    edited: '2026-10-19T08:20:00.000Z',
    paragraphs: [
      '《卡片笔记写作法》：把想法拆成可复用的卡片。',
      '《深度工作》：为高价值任务预留整块时间。',
      '读完立即写摘要，否则等于没读。'
    ]
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    owner: 'second-token',
    title: '第二账户的笔记',
    icon: '🗂',
    edited: '2026-10-18T09:00:00.000Z',
    paragraphs: ['这条只在第二个账户里可见，用来验证账户隔离。']
  },
  // 第二个账户下批量生成 55 条，凑够两页，验证抽屉与列表的翻页。
  ...Array.from({ length: 55 }, (_, index) => ({
    id: `55555555-5555-4555-8555-${String(index + 1).padStart(12, '0')}`,
    owner: 'second-token',
    title: `批量页面 ${String(index + 1).padStart(2, '0')}`,
    icon: '',
    edited: `2026-10-${String((index % 17) + 1).padStart(2, '0')}T08:00:00.000Z`,
    paragraphs: [`批量页面 ${index + 1} 的正文。`]
  }))
]

/**
 * 创建 Notion API 模拟器，供 api.network.fetch 使用。
 * 只拦截发往 https://api.notion.com 的请求，其余主机一律 404。
 *
 * @param {{ authFail?: boolean, rateLimit?: boolean, notFound?: boolean }} options
 *   authFail  所有请求返回 401
 *   rateLimit 前两次请求返回 429，第三次起放行
 *   notFound  按 id 读取页面的请求返回 404
 * @returns {{ fetch: (input: string, init?: object) => Promise<Response>, state: object }}
 */
function createNotionMock({ authFail = false, rateLimit = false, notFound = false } = {}) {
  let seq = 0

  /** 生成 Notion 风格的 UUID，序号递增保证可复现。 */
  const makeId = () => `00000000-0000-4000-8000-${(++seq).toString(16).padStart(12, '0')}`

  /** 当前时间的 ISO 字符串。 */
  const nowIso = () => new Date().toISOString()

  /** 内存状态：页面表、块表、父子索引。 */
  const state = {
    pages: new Map(),
    /** 页面 id → 所属令牌，用于模拟不同账户看到不同页面。 */
    owners: new Map(),
    blocks: new Map(),
    /** 父 id（页面或块）→ 子块 id 数组。 */
    children: new Map(),
    /** 子块 id → 父 id。 */
    parentOf: new Map(),
    /** 通过认证的请求次数，429 场景据此判断前两次。 */
    requests: 0
  }

  /** 构造 JSON 响应，返回真正的 Response 对象。 */
  const json = (body, status = 200, extraHeaders = {}) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders }
    })

  /** 401：令牌无效，错误体与真实 Notion 对齐。 */
  const unauthorized = () =>
    json({ object: 'error', status: 401, code: 'unauthorized', message: 'API token is invalid.' }, 401)

  /** 400：缺少 Notion-Version 头。 */
  const missingVersion = () =>
    json(
      {
        object: 'error',
        status: 400,
        code: 'missing_version',
        message: 'Notion-Version header failed validation: Notion-Version header should be defined, instead was `undefined`.'
      },
      400
    )

  /** 429：触发限速；Retry-After 固定为 0，测试可以立即重试。 */
  const rateLimited = () =>
    json({ object: 'error', status: 429, code: 'rate_limited', message: 'You have been rate limited.' }, 429, {
      'Retry-After': '0'
    })

  /** 404：页面或块不存在（未共享给集成时 Notion 也返回 404）。 */
  const notFoundError = (id) =>
    json(
      {
        object: 'error',
        status: 404,
        code: 'object_not_found',
        message: `Could not find block or page with ID: ${id || '(unknown)'}. Make sure the relevant pages and databases are shared with your integration.`
      },
      404
    )

  /** 补全 rich_text 元素的 plain_text、annotations、href，与真实响应结构一致。 */
  function normalizeRichText(list) {
    if (!Array.isArray(list)) return []
    return list.map((item) => {
      if (typeof item === 'string') {
        return {
          type: 'text',
          text: { content: item, link: null },
          annotations: { ...NOTION_ANNOTATIONS },
          plain_text: item,
          href: null
        }
      }
      if (!item || typeof item !== 'object') return item
      if (item.type === 'text' && item.text) {
        const content = String(item.text.content ?? '')
        return {
          type: 'text',
          text: { content, link: item.text.link ?? null },
          annotations: { ...NOTION_ANNOTATIONS, ...(item.annotations || {}) },
          plain_text: content,
          href: item.text.link?.url ?? item.href ?? null
        }
      }
      // 其他类型（equation、mention 等）原样保留，补一个 plain_text 兜底。
      return { ...item, plain_text: item.plain_text ?? '' }
    })
  }

  /** 构造完整的 title 属性；空标题用空数组表示。 */
  function titleProperty(title) {
    const content = String(title ?? '')
    return {
      id: 'title',
      type: 'title',
      title: content ? normalizeRichText([{ type: 'text', text: { content } }]) : []
    }
  }

  /** 从 properties 里取标题：优先 type 为 title 的属性，其次兼容直接的 { title: [...] }。 */
  function readTitle(properties) {
    if (!properties || typeof properties !== 'object') return ''
    for (const value of Object.values(properties)) {
      if (value && value.type === 'title' && Array.isArray(value.title)) {
        return value.title.map((item) => item?.plain_text ?? item?.text?.content ?? '').join('')
      }
    }
    // 兼容两种简化写法：直接 { title: [...] } 与 { title: { title: [...] } }（pages.js 的请求体）。
    if (Array.isArray(properties.title)) {
      return properties.title.map((item) => item?.plain_text ?? item?.text?.content ?? '').join('')
    }
    if (Array.isArray(properties.title?.title)) {
      return properties.title.title.map((item) => item?.plain_text ?? item?.text?.content ?? '').join('')
    }
    return ''
  }

  /** 构造页面对象：带完整 title 属性、url、icon 与编辑时间。 */
  function buildPage({ id, title = '', icon = '', parent = { type: 'workspace', workspace: true }, owner = 'good-token' }) {
    const time = nowIso()
    // 归属记录放在独立表里，避免多出的字段混进响应体。
    state.owners.set(id, owner)
    return {
      object: 'page',
      id,
      created_time: time,
      last_edited_time: time,
      created_by: { object: 'user', id: NOTION_BOT_ID },
      last_edited_by: { object: 'user', id: NOTION_BOT_ID },
      cover: null,
      icon: icon ? { type: 'emoji', emoji: icon } : null,
      parent,
      archived: false,
      in_trash: false,
      properties: { title: titleProperty(title) },
      url: `https://www.notion.so/${id.replace(/-/g, '')}`,
      public_url: null
    }
  }

  /** 写入预置页面及其段落块。 */
  function seedPresetPages() {
    for (const preset of NOTION_PRESET_PAGES) {
      const page = buildPage({
        id: preset.id,
        title: preset.title,
        icon: preset.icon,
        owner: preset.owner || 'good-token'
      })
      page.created_time = preset.edited
      page.last_edited_time = preset.edited
      state.pages.set(page.id, page)

      const ids = []
      for (const text of preset.paragraphs) {
        const block = {
          object: 'block',
          id: makeId(),
          parent: { type: 'page_id', page_id: page.id },
          created_time: preset.edited,
          last_edited_time: preset.edited,
          created_by: { object: 'user', id: NOTION_BOT_ID },
          last_edited_by: { object: 'user', id: NOTION_BOT_ID },
          has_children: false,
          archived: false,
          in_trash: false,
          type: 'paragraph',
          paragraph: {
            rich_text: normalizeRichText([{ type: 'text', text: { content: text } }]),
            color: 'default'
          }
        }
        state.blocks.set(block.id, block)
        state.parentOf.set(block.id, page.id)
        ids.push(block.id)
      }
      state.children.set(page.id, ids)
    }
  }
  seedPresetPages()

  /** 更新父页面/块的编辑时间。 */
  function touchContainer(id) {
    const page = state.pages.get(id)
    if (page) page.last_edited_time = nowIso()
    const block = state.blocks.get(id)
    if (block) block.last_edited_time = nowIso()
  }

  /**
   * 把创建格式的块（可能带 children）写入内存。
   * 返回新建的块数组；嵌套块按 Notion 创建格式递归处理。
   * afterId 有值时插到该块之后，模拟真实 API 的 position.after_block。
   */
  function appendChildBlocks(parentId, inputs, afterId = null) {
    const ids = state.children.get(parentId) || []
    const created = []
    const at = afterId ? ids.indexOf(afterId) + 1 : ids.length
    let insertAt = at > 0 ? at : ids.length
    for (const input of Array.isArray(inputs) ? inputs : []) {
      const type = String(input?.type || 'paragraph')
      const payload = input && typeof input[type] === 'object' && input[type] ? { ...input[type] } : {}
      if (Array.isArray(payload.rich_text)) payload.rich_text = normalizeRichText(payload.rich_text)
      // 创建格式里 children 挂在块外层，不属于类型载荷。
      delete payload.children

      const block = {
        object: 'block',
        id: makeId(),
        parent: state.pages.has(parentId)
          ? { type: 'page_id', page_id: parentId }
          : { type: 'block_id', block_id: parentId },
        created_time: nowIso(),
        last_edited_time: nowIso(),
        created_by: { object: 'user', id: NOTION_BOT_ID },
        last_edited_by: { object: 'user', id: NOTION_BOT_ID },
        has_children: false,
        archived: false,
        in_trash: false,
        type,
        [type]: payload
      }
      state.blocks.set(block.id, block)
      state.parentOf.set(block.id, parentId)
      ids.splice(insertAt, 0, block.id)
      insertAt += 1
      created.push(block)

      if (Array.isArray(input?.children) && input.children.length) {
        block.has_children = true
        appendChildBlocks(block.id, input.children)
      }
    }
    state.children.set(parentId, ids)
    return created
  }

  /** 递归删除块及其后代，并从父级索引里摘掉。 */
  function removeBlock(id) {
    const children = state.children.get(id) || []
    for (const child of children) removeBlock(child)
    state.children.delete(id)
    state.blocks.delete(id)
    const parentId = state.parentOf.get(id)
    state.parentOf.delete(id)
    if (parentId) {
      const siblings = state.children.get(parentId) || []
      state.children.set(parentId, siblings.filter((item) => item !== id))
      touchContainer(parentId)
    }
  }

  /** 读取请求头，兼容成对数组、Headers 实例与普通对象。 */
  function readHeaders(input) {
    const map = {}
    if (!input) return map
    if (Array.isArray(input)) {
      for (const pair of input) {
        if (Array.isArray(pair) && pair.length >= 2) map[String(pair[0]).toLowerCase()] = String(pair[1])
      }
      return map
    }
    if (typeof input.forEach === 'function') {
      input.forEach((value, key) => {
        map[String(key).toLowerCase()] = String(value)
      })
      return map
    }
    for (const [key, value] of Object.entries(input)) map[key.toLowerCase()] = String(value)
    return map
  }

  /** 取 URL 里的 id 并解码（对 UUID 是幂等的）。 */
  function decodeId(text) {
    try {
      return decodeURIComponent(String(text || ''))
    } catch {
      return String(text || '')
    }
  }

  /** 按 offset 游标切片，模拟 Notion 的 start_cursor / next_cursor。 */
  function paginate(list, pageSize, startCursor) {
    const size = Math.min(Math.max(Number(pageSize) || 100, 1), 100)
    const offsetText = String(startCursor ?? '').replace(/^c_/, '')
    const offset = Math.max(0, Number(offsetText) || 0)
    const results = list.slice(offset, offset + size)
    const hasMore = offset + size < list.length
    return { results, has_more: hasMore, next_cursor: hasMore ? `c_${offset + size}` : null }
  }

  /** 列表响应；kind 用于搜索（page_or_database）或块列表（block）。 */
  function listResponse({ results, has_more, next_cursor }, kind = 'block') {
    return json({ object: 'list', results, next_cursor, has_more, type: kind, [kind]: {} })
  }

  /** POST /v1/search：按标题模糊过滤，过滤掉回收站里的页面与别的账户的页面。 */
  function searchPages(body, token) {
    const query = String(body?.query ?? '').trim().toLowerCase()
    const filterValue = body?.filter?.value
    // 只模拟页面搜索；数据库搜索返回空列表。
    if (filterValue && filterValue !== 'page') {
      return listResponse(paginate([], body?.page_size, body?.start_cursor), 'page_or_database')
    }
    const all = [...state.pages.values()]
      .filter((page) => !page.in_trash && !page.archived)
      .filter((page) => (state.owners.get(page.id) || 'good-token') === token)
      .filter((page) => !query || readTitle(page.properties).toLowerCase().includes(query))
      .sort((a, b) => String(b.last_edited_time).localeCompare(String(a.last_edited_time)))
    return listResponse(paginate(all, body?.page_size, body?.start_cursor), 'page_or_database')
  }

  /** 规整请求体里的 parent：真实 Notion 响应带 type 字段，请求体里往往只有 id。 */
  function normalizeParent(input) {
    if (!input || typeof input !== 'object') return { type: 'workspace', workspace: true }
    if (input.type) return { ...input }
    const key = Object.keys(input).find((name) => name !== 'type')
    return key ? { type: key, [key]: input[key] } : { type: 'workspace', workspace: true }
  }

  /** POST /v1/pages：新建页面并写入内存。 */
  function createPage(body, token) {
    const id = makeId()
    const page = buildPage({
      id,
      title: readTitle(body?.properties),
      parent: normalizeParent(body?.parent),
      owner: token
    })
    state.pages.set(id, page)
    const created = appendChildBlocks(id, body?.children)
    if (created.length) page.last_edited_time = nowIso()
    return json(page)
  }

  /** PATCH /v1/pages/{id}：支持改标题与 in_trash。 */
  function updatePage(id, body) {
    const page = state.pages.get(id)
    if (!page) return notFoundError(id)

    const properties = body?.properties
    if (properties && typeof properties === 'object') {
      // 请求体里的标题有三种写法：
      //   { title: [...] }、{ type: 'title', title: [...] }、{ title: { title: [...] } }。
      let nextTitle = null
      for (const value of Object.values(properties)) {
        if (Array.isArray(value)) {
          nextTitle = value
          break
        }
        if (value && Array.isArray(value.title)) {
          nextTitle = value.title
          break
        }
      }
      if (nextTitle) {
        const key = Object.keys(page.properties).find((name) => page.properties[name]?.type === 'title') || 'title'
        page.properties[key] = { id: key, type: 'title', title: normalizeRichText(nextTitle) }
      }
    }

    // in_trash 控制是否进回收站；archived 是同一语义的旧字段。
    if (typeof body?.in_trash === 'boolean') {
      page.in_trash = body.in_trash
      page.archived = body.in_trash
    }
    if (typeof body?.archived === 'boolean') {
      page.archived = body.archived
      page.in_trash = body.archived
    }

    page.last_edited_time = nowIso()
    return json(page)
  }

  /** GET /v1/blocks/{id}/children：支持 start_cursor 分页。 */
  function getChildren(id, url) {
    if (!state.pages.has(id) && !state.blocks.has(id)) return notFoundError(id)
    const ids = state.children.get(id) || []
    const blocks = ids.map((blockId) => state.blocks.get(blockId)).filter(Boolean)
    return listResponse(
      paginate(blocks, url.searchParams.get('page_size'), url.searchParams.get('start_cursor'))
    )
  }

  /** PATCH /v1/blocks/{id}/children：追加块，支持 position.after_block。 */
  function appendChildren(id, body) {
    if (!state.pages.has(id) && !state.blocks.has(id)) return notFoundError(id)
    const position = body?.position
    const afterId = position?.type === 'after_block' ? position.after_block?.id : null
    const created = appendChildBlocks(id, body?.children, afterId)
    if (created.length && state.blocks.has(id)) state.blocks.get(id).has_children = true
    touchContainer(id)
    return listResponse({ results: created, has_more: false, next_cursor: null })
  }

  /** DELETE /v1/blocks/{id}：删除块及其后代。 */
  function deleteBlock(id) {
    if (!state.blocks.has(id)) return notFoundError(id)
    removeBlock(id)
    return json({ object: 'block', id, archived: true, in_trash: true, deleted: true })
  }

  /**
   * PATCH /v1/blocks/{id}：原地更新一个块。
   * 真实接口只接受「同名类型的载荷」，例如 { paragraph: { rich_text } }。
   * 这里只实现回写会用到的字段；类型不匹配时返回 400，与官方行为一致。
   */
  function updateBlock(id, body) {
    const block = state.blocks.get(id)
    if (!block) return notFoundError(id)
    const type = String(body?.type || Object.keys(body || {}).find((key) => key !== 'in_trash') || '')
    if (!type) return notFoundError(id)

    if (type !== block.type) {
      return json(
        {
          object: 'error',
          status: 400,
          code: 'validation_error',
          message: `Block type ${block.type} cannot be updated with payload ${type}.`
        },
        400
      )
    }

    const payload = body[type]
    if (payload && typeof payload === 'object') {
      // 官方语义：更新会整体替换传入字段的旧值。
      block[type] = { ...(block[type] || {}), ...payload }
      if (Array.isArray(payload.rich_text)) {
        block[type].rich_text = normalizeRichText(payload.rich_text)
      }
    }
    block.last_edited_time = nowIso()
    touchContainer(block.parent?.page_id || block.parent?.block_id || id)
    return json(block)
  }

  /** 处理一次网络请求，返回 Response。 */
  async function fetch(input, init = {}) {
    const rawUrl = typeof input === 'string' ? input : input?.url
    let url
    try {
      url = new URL(String(rawUrl))
    } catch {
      return json({ object: 'error', status: 400, code: 'invalid_url', message: 'URL 无法解析。' }, 400)
    }
    // 只接管 Notion 官方 API，其他地址视为不存在。
    if (url.hostname !== 'api.notion.com') return notFoundError('')

    const method = String(init?.method || input?.method || 'GET').toUpperCase()
    const headers = readHeaders(init?.headers || input?.headers)

    let body = {}
    const rawBody = typeof init?.body === 'string' ? init.body : ''
    if (rawBody) {
      try {
        body = JSON.parse(rawBody)
      } catch {
        return json({ object: 'error', status: 400, code: 'invalid_json', message: '请求体不是合法 JSON。' }, 400)
      }
    }

    // 1) 失败注入：所有请求 401。
    if (authFail) return unauthorized()

    // 2) 认证：只认白名单里的令牌，空白令牌同样视为无效。
    const auth = headers.authorization || ''
    const token = auth.replace(/^Bearer\s+/i, '').trim()
    if (!token || !NOTION_ACCOUNTS[token]) return unauthorized()

    // 3) 版本头必须存在。
    if (!headers['notion-version']) return missingVersion()

    // 4) 失败注入：前两次有效请求返回 429。
    state.requests += 1
    if (rateLimit && state.requests <= 2) return rateLimited()

    const path = url.pathname.replace(/\/+$/, '') || '/'

    // GET /v1/users/me：验证令牌用的 bot 用户；不同令牌对应不同工作区。
    if (path === '/v1/users/me' && method === 'GET') {
      const account = NOTION_ACCOUNTS[token]
      return json({
        object: 'user',
        id: NOTION_BOT_ID,
        name: account.name,
        avatar_url: null,
        type: 'bot',
        bot: {
          owner: { type: 'workspace', workspace: true },
          workspace_name: account.workspace
        }
      })
    }

    // POST /v1/search：按标题过滤内存中的页面。
    if (path === '/v1/search' && method === 'POST') return searchPages(body, token)

    // POST /v1/pages：新建页面。
    if (path === '/v1/pages' && method === 'POST') return createPage(body, token)

    // GET / PATCH /v1/pages/{id}。
    const pageMatch = path.match(/^\/v1\/pages\/([^/]+)$/)
    if (pageMatch) {
      const pageId = decodeId(pageMatch[1])
      // notfound 场景：按 id 访问页面的请求一律 404。
      if (notFound) return notFoundError(pageId)
      if (method === 'GET') {
        const page = state.pages.get(pageId)
        return page ? json(page) : notFoundError(pageId)
      }
      if (method === 'PATCH') return updatePage(pageId, body)
    }

    // GET / PATCH /v1/blocks/{id}/children。
    const childrenMatch = path.match(/^\/v1\/blocks\/([^/]+)\/children$/)
    if (childrenMatch) {
      const blockId = decodeId(childrenMatch[1])
      if (notFound && method === 'GET') return notFoundError(blockId)
      if (method === 'GET') return getChildren(blockId, url)
      if (method === 'PATCH') return appendChildren(blockId, body)
    }

    // DELETE /v1/blocks/{id}。
    const blockMatch = path.match(/^\/v1\/blocks\/([^/]+)$/)
    if (blockMatch && method === 'DELETE') return deleteBlock(decodeId(blockMatch[1]))
    if (blockMatch && method === 'PATCH') return updateBlock(decodeId(blockMatch[1]), body)

    return json(
      { object: 'error', status: 404, code: 'not_found', message: `找不到路由 ${method} ${path}` },
      404
    )
  }

  return { fetch, state }
}

/** 创建模拟宿主。 */
export function createMockApi({
  dark = false,
  platform = 'win32',
  failWrite = false,
  notionAuthFail = false,
  notionRateLimit = false,
  notionNotFound = false
} = {}) {
  // Notion 拦截器：只在宿主 network.fetch 上生效，不触碰全局 fetch。
  const notionMock = createNotionMock({
    authFail: notionAuthFail,
    rateLimit: notionRateLimit,
    notFound: notionNotFound
  })

  const state = {
    // 授权集合统一用小写路径比较，与宿主行为一致。
    granted: new Set(Object.keys(FILES).map((path) => path.toLowerCase())),
    toasts: [],
    writes: 0,
    dialogs: [],
    // 插件通过 setDetachPayload 注册的快照提供者；宿主拆分窗口时会调用它。
    detachProvider: null,
    // 由 URL 参数切换，模拟「当前就是独立窗口」。
    detachedMode: false
  }

  const api = {
    pluginCode: 'markdown_editor',
    getPlatform: () => platform,
    isWindows: () => platform === 'win32',
    isMacOS: () => platform === 'darwin',
    isLinux: () => platform === 'linux',
    isDev: () => true,
    getWindowType: () => 'main',
    hasCapability: () => true,
    getApiLevel: () => 3,
    setExpendHeight: async (height) => height,
    setSubtitle: (text) => state.dialogs.push(['subtitle', text]),
    // 记录插件注册的分离载荷提供者，测试里可以直接调用它验证快照内容。
    setDetachPayload: (provider) => {
      state.detachProvider = typeof provider === 'function' ? provider : null
    },
    isDetachedWindow: () => Boolean(state.detachedMode),
    toast: (message) => state.toasts.push(message),
    copyText: async (text) => {
      state.copied = text
      return true
    },
    readClipboardText: async () => '',
    shellOpenExternal: async (url) => {
      state.dialogs.push(['external', url])
      return true
    },
    shellOpenPath: async () => true,
    getPathForFile: (file) => file?.path || '',
    showOpenDialog: async () => {
      state.dialogs.push(['open'])
      return ['C:\\docs\\README.md']
    },
    showSaveDialog: async (options) => {
      state.dialogs.push(['save', options])
      return 'C:\\docs\\saved.md'
    },
    file: {
      grant: async (paths) => {
        const granted = []
        const rejected = []
        for (const path of paths || []) {
          if (/^[a-zA-Z]:[\\/]/.test(path) || path.startsWith('/')) {
            granted.push(path)
            state.granted.add(path.toLowerCase())
          } else {
            rejected.push({ path, reason: 'invalid' })
          }
        }
        return { ok: rejected.length === 0, granted, rejected }
      },
      exists: async (paths) => ({
        ok: true,
        exists: (paths || []).map((path) => Object.keys(FILES).some((key) => key.toLowerCase() === String(path).toLowerCase()))
      }),
      read: async ({ path, offset = 0, length } = {}) => {
        const key = Object.keys(FILES).find((item) => item.toLowerCase() === String(path).toLowerCase())
        if (!state.granted.has(String(path).toLowerCase()) || !key) {
          return { ok: false, code: 'not-granted', message: '路径未授权' }
        }
        const bytes = new TextEncoder().encode(FILES[key])
        const end = length ? Math.min(offset + length, bytes.length) : bytes.length
        return { ok: true, data: bytes.slice(offset, end).buffer, size: bytes.length, eof: end >= bytes.length }
      },
      write: async ({ path, data }) => {
        if (failWrite) return { ok: false, code: 'failed', message: 'EPERM: operation not permitted' }
        state.granted.add(String(path).toLowerCase())
        FILES[path] = new TextDecoder().decode(new Uint8Array(data))
        state.writes += 1
        return { ok: true, path }
      },
      rename: async () => ({ ok: true, results: [], applied: [], dryRun: false }),
      reveal: async () => true,
      scan: async () => ({ ok: true, entries: [], errors: [], truncated: false })
    },
    // 宿主 db 是持久化的；用 localStorage 模拟，刷新页面后数据仍在。
    db: (() => {
      const PREFIX = 'tzmock_db_'
      const read = (key) => {
        try {
          const raw = localStorage.getItem(PREFIX + key)
          return raw ? JSON.parse(raw) : null
        } catch {
          return null
        }
      }
      return {
        get: (key) => read(key),
        put: (key, value) => {
          try {
            localStorage.setItem(PREFIX + key, JSON.stringify(value))
            return true
          } catch {
            return false
          }
        },
        remove: (key) => {
          localStorage.removeItem(PREFIX + key)
          return true
        }
      }
    })(),
    dbStorage: {
      getItem: (key) => localStorage.getItem('tzmock_kv_' + key),
      setItem: (key, value) => localStorage.setItem('tzmock_kv_' + key, String(value)),
      removeItem: (key) => localStorage.removeItem('tzmock_kv_' + key)
    },
    // 宿主代发网络请求。旧测试不依赖网络，保留一个可用的默认实现。
    network: {
      fetch: (url, options) => notionMock.fetch(url, options)
    },
    isDarkColors: () => dark,
    onPluginEnter: () => () => {},
    onPluginOut: () => () => {},
    onPluginDetach: () => () => {},
    onThemeChange: () => () => {},
    onWindowShow: () => () => {},
    onWindowHide: () => () => {},
    onPluginReady: () => () => {},
    getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
    registerShortcut: async () => true,
    unregisterShortcut: async () => true,
    __mock: state,
    __files: FILES,
    // 供自检脚本与调试使用：直接访问 Notion 内存数据。
    __notion: notionMock.state
  }

  return api
}
