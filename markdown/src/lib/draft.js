/* 草稿与偏好持久化：宿主 db 优先，dbStorage 兜底，浏览器直开时退回 localStorage。
 * 草稿跟随文档路径；没有路径时用单一「未命名」槽位。
 */

const DRAFT_KEY = 'tzmd_drafts'
const SETTINGS_KEY = 'tzmd_settings'
const MAX_DRAFTS = 8

/** 简易存储适配：优先 db（对象），其次 dbStorage（字符串），最后 localStorage。 */
function createStore(api) {
  const hasDb = api?.db && typeof api.db.get === 'function'
  const hasStorage = api?.dbStorage && typeof api.dbStorage.getItem === 'function'

  /** 读取 JSON 值。 */
  function read(key) {
    try {
      if (hasDb) return api.db.get(key)
      if (hasStorage) {
        const text = api.dbStorage.getItem(key)
        return text ? JSON.parse(text) : null
      }
      if (typeof localStorage !== 'undefined') {
        const text = localStorage.getItem(key)
        return text ? JSON.parse(text) : null
      }
    } catch {
      return null
    }
    return null
  }

  /** 写入 JSON 值。 */
  function write(key, value) {
    try {
      if (hasDb) return Boolean(api.db.put(key, value))
      const text = JSON.stringify(value)
      if (hasStorage) {
        api.dbStorage.setItem(key, text)
        return true
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, text)
        return true
      }
    } catch {
      return false
    }
    return false
  }

  return { read, write }
}

/** 读取全部草稿。 */
export function loadDrafts(api) {
  const value = createStore(api).read(DRAFT_KEY)
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

/**
 * 保存一份草稿。key 为文件路径；Notion 文档用 `notion:<pageId>`，未保存文档用空串。
 *
 * Notion 文档必须有自己的槽位：它们没有本地路径，如果都塞进空串槽位，
 * 恢复时只能拿回正文，关联的页面 id 丢了，保存就会退化成「另存为本地文件」。
 */
export function saveDraft(api, key, draft) {
  const all = loadDrafts(api)
  const slot = key || ''
  if (!draft?.text?.trim() && !key) {
    delete all[slot]
  } else {
    all[slot] = {
      text: draft.text ?? '',
      savedAt: Date.now(),
      path: draft.path || '',
      title: draft.title || '',
      // Notion 页面关联：恢复草稿后要能继续保存回原页面。
      notion: draft.notion || null
    }
  }
  // 只保留最近的若干份，避免无限增长。
  const entries = Object.entries(all)
    .sort((a, b) => (b[1]?.savedAt || 0) - (a[1]?.savedAt || 0))
    .slice(0, MAX_DRAFTS)
  createStore(api).write(DRAFT_KEY, Object.fromEntries(entries))
}

/** 由 Notion 页面 id 生成草稿槽位名。 */
export function notionDraftKey(pageId) {
  return pageId ? `notion:${pageId}` : ''
}

/** 删除一份草稿。 */
export function removeDraft(api, key) {
  const all = loadDrafts(api)
  delete all[key || '']
  createStore(api).write(DRAFT_KEY, all)
}

/** 读取最近一份未命名的草稿。 */
export function latestDraft(api) {
  const all = loadDrafts(api)
  const entries = Object.entries(all).sort(
    (a, b) => (b[1]?.savedAt || 0) - (a[1]?.savedAt || 0)
  )
  if (!entries.length) return null
  const [key, value] = entries[0]
  return { key, ...value }
}

/** 读取偏好。 */
export function loadSettings(api, defaults) {
  const store = createStore(api)
  const stored = store.read(SETTINGS_KEY)
  if (!stored || typeof stored !== 'object') return { ...defaults }
  const merged = { ...defaults }
  for (const key of Object.keys(defaults)) {
    if (stored[key] !== undefined) merged[key] = stored[key]
  }
  return merged
}

/** 保存偏好。 */
export function saveSettings(api, settings) {
  return createStore(api).write(SETTINGS_KEY, settings)
}
