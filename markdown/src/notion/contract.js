/* Notion 集成的共享契约。
 *
 * 这个文件是 API 层、转换层、UI 层之间的唯一约定来源。
 * 三条并行开发线都从这里取类型与常量，避免各自定义后对接不上。
 */

/** Notion API 版本。Notion 用日期字符串做版本号，升级前先读变更日志。 */
export const NOTION_VERSION = '2026-03-11'

/** API 根地址。 */
export const NOTION_BASE = 'https://api.notion.com'

/** 令牌在宿主存储里的键名（单账户时代的旧键，仅用于迁移）。 */
export const TOKEN_KEY = 'tzmd_notion_token'

/** 最近打开的 Notion 页面记录键名（单账户时代的旧键，仅用于迁移）。 */
export const RECENT_KEY = 'tzmd_notion_recent'

/** 多账户列表的存储键。值是 Account[]。 */
export const ACCOUNTS_KEY = 'tzmd_notion_accounts'

/** 当前激活账户 ID 的存储键。 */
export const ACTIVE_ACCOUNT_KEY = 'tzmd_notion_active'

/** 每个账户的最近页面记录前缀，完整键名是 `${RECENT_PREFIX}${accountId}`。 */
export const RECENT_PREFIX = 'tzmd_notion_recent_'

/** 账户数量上限。超过后界面引导用户先断开不用的账户。 */
export const MAX_ACCOUNTS = 8

/**
 * 一个 Notion 账户（一条 Integration Token）。
 * @typedef {object} NotionAccount
 * @property {string} id        本地生成的稳定标识
 * @property {string} token     Integration Token，明文
 * @property {string} label     用户在界面上看到的名称
 * @property {string} botName   Notion bot 的名字，用于默认 label
 * @property {string} workspace 工作区名称，可能为空
 * @property {string} addedAt   添加时间（ISO 字符串）
 */

/** 单次请求的页面数量上限，Notion 允许 100。 */
export const PAGE_SIZE = 100

/**
 * 错误类型。所有 API 层抛出的错误都带 code，UI 层据此给出中文提示。
 * @readonly
 */
export const NOTION_ERROR = {
  /** 未填写令牌。 */
  NO_TOKEN: 'NO_TOKEN',
  /** 令牌无效或已撤销（401）。 */
  UNAUTHORIZED: 'UNAUTHORIZED',
  /** 没有访问目标页面的权限（403 或 404，Notion 对未共享页面返回 404）。 */
  FORBIDDEN: 'FORBIDDEN',
  /** 目标不存在（404）。 */
  NOT_FOUND: 'NOT_FOUND',
  /** 触发限速（429）。 */
  RATE_LIMITED: 'RATE_LIMITED',
  /** 请求体不合法（400）。 */
  INVALID: 'INVALID',
  /** 网络层失败，带原始 code。 */
  NETWORK: 'NETWORK',
  /** 宿主缺少 network:fetch 能力。 */
  NO_NETWORK: 'NO_NETWORK',
  /** 其他未归类失败。 */
  UNKNOWN: 'UNKNOWN'
}

/** 错误码到中文提示的映射。UI 层直接查表，不要自己拼文案。 */
export const ERROR_TEXT = {
  NO_TOKEN: '还没有填写 Notion 集成令牌',
  UNAUTHORIZED: '令牌无效或已被撤销，请在 Notion 后台重新获取',
  FORBIDDEN: '这个页面没有共享给该集成，请在 Notion 页面里添加连接',
  NOT_FOUND: '找不到目标页面，可能已被删除或未共享给集成',
  RATE_LIMITED: '请求过于频繁，稍后会自动重试',
  INVALID: '请求内容不被 Notion 接受',
  NETWORK: '网络连接失败',
  NO_NETWORK: '当前环境不支持网络请求',
  UNKNOWN: '操作失败'
}

/**
 * 页面对象的最小投影。API 层返回精简结构，避免把 Notion 的完整响应透传到 UI。
 * @typedef {object} NotionPageRef
 * @property {string} id       页面 ID（带连字符）
 * @property {string} title    页面标题，取不到时为空串
 * @property {string} url      页面链接
 * @property {string} icon     图标 emoji，没有时为空串
 * @property {string} parent   父级类型：workspace / page_id / database_id
 * @property {string} editedAt 最后编辑时间（ISO 字符串）
 */

/**
 * 一个可编辑的 Notion 文档。
 * @typedef {object} NotionDocument
 * @property {string} id
 * @property {string} title
 * @property {string} url
 * @property {string} markdown 已转换为 Markdown 的正文
 * @property {string} editedAt
 */
