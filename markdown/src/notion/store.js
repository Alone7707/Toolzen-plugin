/* Notion 账户与最近页面记录：宿主 db 优先，dbStorage 兜底，浏览器直开时退回 localStorage。
 * 令牌只存在本机，绝不能写进 manifest.config——那份会被复制进清单。
 *
 * 多账户结构：
 *   ACCOUNTS_KEY      -> NotionAccount[]
 *   ACTIVE_ACCOUNT_KEY-> accountId
 *   RECENT_PREFIX+id  -> RecentEntry[]
 * 旧版本的单账户键（TOKEN_KEY / RECENT_KEY）在首次读取时迁移。
 */

import {
  ACCOUNTS_KEY,
  ACTIVE_ACCOUNT_KEY,
  MAX_ACCOUNTS,
  RECENT_KEY,
  RECENT_PREFIX,
  TOKEN_KEY
} from './contract.js'

/** 每个账户的最近页面记录最大条数。 */
const MAX_RECENT = 10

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

  /** 删除一个键；宿主没有 remove 时写入空值兜底。 */
  function remove(key) {
    try {
      if (hasDb) {
        if (typeof api.db.remove === 'function') {
          api.db.remove(key)
          return true
        }
        return Boolean(api.db.put(key, null))
      }
      if (hasStorage) {
        if (typeof api.dbStorage.removeItem === 'function') {
          api.dbStorage.removeItem(key)
          return true
        }
        api.dbStorage.setItem(key, '')
        return true
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key)
        return true
      }
    } catch {
      return false
    }
    return false
  }

  return { read, write, remove }
}

/** 生成账户 id；用时间戳加随机串，避免同一毫秒内重复。 */
function createAccountId() {
  const random = Math.random().toString(36).slice(2, 8)
  return `acc_${Date.now().toString(36)}_${random}`
}

/** 把任意值规整成一个合法的账户对象；不合法时返回 null。 */
function normalizeAccount(value) {
  if (!value || typeof value !== 'object') return null
  const token = String(value.token ?? '').trim()
  if (!token) return null
  return {
    id: String(value.id || createAccountId()),
    token,
    label: String(value.label ?? ''),
    botName: String(value.botName ?? ''),
    workspace: String(value.workspace ?? ''),
    addedAt: String(value.addedAt ?? new Date().toISOString())
  }
}

/** 从账户列表里取最近记录的存储键。 */
function recentKey(accountId) {
  return `${RECENT_PREFIX}${accountId}`
}

/**
 * 读账户列表。读到旧版单账户令牌时自动迁移成一条账户记录，
 * 迁移成功后删除旧键，避免下次重复生成。
 */
export function migrateLegacy(api) {
  const store = createStore(api)
  const existing = store.read(ACCOUNTS_KEY)
  if (Array.isArray(existing) && existing.length) return false
  const legacyToken = store.read(TOKEN_KEY)
  if (typeof legacyToken !== 'string' || !legacyToken.trim()) {
    // 没有旧令牌时也清掉可能残留的空值，后续读取才稳定。
    return false
  }
  const account = normalizeAccount({
    id: createAccountId(),
    token: legacyToken,
    label: '默认账户'
  })
  if (!account) return false
  store.write(ACCOUNTS_KEY, [account])
  store.write(ACTIVE_ACCOUNT_KEY, account.id)
  const legacyRecent = store.read(RECENT_KEY)
  if (Array.isArray(legacyRecent) && legacyRecent.length) {
    store.write(recentKey(account.id), legacyRecent)
  }
  store.remove(RECENT_KEY)
  store.remove(TOKEN_KEY)
  return true
}

/** 读取全部账户；旧数据会先迁移。返回 NotionAccount[]。 */
export function loadAccounts(api) {
  migrateLegacy(api)
  const value = createStore(api).read(ACCOUNTS_KEY)
  if (!Array.isArray(value)) return []
  return value.map(normalizeAccount).filter(Boolean).slice(0, MAX_ACCOUNTS)
}

/** 覆盖保存账户列表，返回是否成功。 */
export function saveAccounts(api, accounts) {
  const list = (Array.isArray(accounts) ? accounts : [])
    .map(normalizeAccount)
    .filter(Boolean)
    .slice(0, MAX_ACCOUNTS)
  return createStore(api).write(ACCOUNTS_KEY, list)
}

/**
 * 追加一个账户。超过上限或令牌为空时返回 null。
 * label 为空时用 botName，仍为空则用「账户 N」。
 */
export function addAccount(api, { token, label = '', botName = '', workspace = '' } = {}) {
  const text = String(token ?? '').trim()
  if (!text) return null
  const accounts = loadAccounts(api)
  if (accounts.length >= MAX_ACCOUNTS) return null
  // 同一个令牌重复添加时直接返回已有账户，避免出现两条一样的记录。
  const duplicated = accounts.find((item) => item.token === text)
  if (duplicated) return duplicated
  const fallback = String(botName || '').trim() || `账户 ${accounts.length + 1}`
  const account = normalizeAccount({
    id: createAccountId(),
    token: text,
    label: String(label || '').trim() || fallback,
    botName: String(botName ?? ''),
    workspace: String(workspace ?? '')
  })
  if (!account) return null
  accounts.push(account)
  return saveAccounts(api, accounts) ? account : null
}

/** 更新一个账户的可编辑字段；token 为空时不改。 */
export function updateAccount(api, accountId, patch = {}) {
  const accounts = loadAccounts(api)
  const index = accounts.findIndex((item) => item.id === accountId)
  if (index < 0) return false
  const next = { ...accounts[index], ...patch, id: accounts[index].id }
  if (patch.token !== undefined && !String(patch.token).trim()) next.token = accounts[index].token
  accounts[index] = { ...normalizeAccount(next), id: accounts[index].id }
  return saveAccounts(api, accounts)
}

/**
 * 删除一个账户，并清掉它的最近记录。
 * 删掉的是激活账户时，激活 ID 顺延到剩下的第一个。
 */
export function removeAccount(api, accountId) {
  const id = String(accountId ?? '')
  if (!id) return false
  const store = createStore(api)
  // 先记下激活账户：删除后 getActiveAccountId 会因为账户不存在而返回空串。
  const wasActive = getActiveAccountId(api) === id
  const accounts = loadAccounts(api).filter((item) => item.id !== id)
  const saved = saveAccounts(api, accounts)
  store.remove(recentKey(id))
  if (wasActive) setActiveAccountId(api, accounts[0]?.id || '')
  return saved
}

/** 读取当前激活账户 id；不存在时返回空串。 */
export function getActiveAccountId(api) {
  const value = createStore(api).read(ACTIVE_ACCOUNT_KEY)
  if (typeof value !== 'string' || !value) return ''
  return loadAccounts(api).some((item) => item.id === value) ? value : ''
}

/** 设置激活账户 id；传空串等同清除。 */
export function setActiveAccountId(api, accountId) {
  const id = String(accountId ?? '').trim()
  const store = createStore(api)
  if (!id) return store.remove(ACTIVE_ACCOUNT_KEY)
  return store.write(ACTIVE_ACCOUNT_KEY, id)
}

/** 读取某个账户的最近页面记录，按最近打开时间倒序。 */
export function loadRecent(api, accountId) {
  const id = String(accountId ?? '').trim()
  if (!id) return []
  const value = createStore(api).read(recentKey(id))
  if (!Array.isArray(value)) return []
  return value
    .filter((item) => item && typeof item === 'object' && item.id)
    .map((item) => ({
      id: String(item.id),
      title: String(item.title ?? ''),
      url: String(item.url ?? ''),
      icon: String(item.icon ?? ''),
      openedAt: Number(item.openedAt) || 0
    }))
    .sort((a, b) => b.openedAt - a.openedAt)
    .slice(0, MAX_RECENT)
}

/** 记录一个最近打开的页面；同一页面只保留一条并置顶。 */
export function saveRecent(api, accountId, entry) {
  const id = String(accountId ?? '').trim()
  if (!id || !entry?.id) return false
  const pageId = String(entry.id)
  const next = [
    {
      id: pageId,
      title: String(entry.title ?? ''),
      url: String(entry.url ?? ''),
      icon: String(entry.icon ?? ''),
      openedAt: Date.now()
    },
    ...loadRecent(api, id).filter((item) => item.id !== pageId)
  ].slice(0, MAX_RECENT)
  return createStore(api).write(recentKey(id), next)
}

/** 从某个账户的最近记录里移除一个页面。 */
export function removeRecent(api, accountId, pageId) {
  const id = String(accountId ?? '').trim()
  if (!id) return false
  const page = String(pageId ?? '')
  const next = loadRecent(api, id).filter((item) => item.id !== page)
  return createStore(api).write(recentKey(id), next)
}
