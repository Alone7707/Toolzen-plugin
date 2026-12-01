/** 配置分组、快照与持久化。 */

import { defaultHostsPath } from './hosts.js'

export const STORAGE_KEY = 'edit_hosts_config'

/** 配置的三种来源。 */
export const SOURCE = {
  PUBLIC: 'public',
  CUSTOM: 'custom',
  SYSTEM: 'system'
}

/** 生成一条分组记录。entries 为「原文行」数组，保留注释与格式。 */
export function createGroup({ id, name, source = SOURCE.CUSTOM, entries = [], builtin = false }) {
  return { id, name, source, entries: entries.slice(), builtin }
}

/** 新建分组时使用的默认名字。 */
export function nextGroupName(groups, base = '新建分组') {
  const used = new Set(groups.map((group) => group.name))
  if (!used.has(base)) return base
  for (let index = 2; index < 999; index += 1) {
    const name = `${base} ${index}`
    if (!used.has(name)) return name
  }
  return `${base} ${Date.now()}`
}

/** 用固定 ID 创建唯一分组标识。 */
export function createId(prefix = 'g') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

/** 默认配置：一条常用公共 hosts 与三个自定义环境。 */
export function createDefaultState() {
  return {
    hostsPath: '',
    activeGroupId: '',
    groups: [
      createGroup({
        id: 'public',
        name: '公共配置',
        source: SOURCE.PUBLIC,
        builtin: true,
        entries: [
          '# 公共 hosts 配置，团队成员共用（团队版）',
          '# 示例：',
          '# 127.0.0.1   localhost',
          '# ::1         localhost'
        ]
      }),
      createGroup({ id: 'dev', name: '开发环境', builtin: true, entries: [] }),
      createGroup({ id: 'test', name: '测试环境', builtin: true, entries: [] }),
      createGroup({ id: 'prod', name: '生产环境', builtin: true, entries: [] })
    ],
    settings: {
      /** 写入时在文件末尾补一个换行，避免后续手工追加与最后一行粘连。 */
      appendBlankLine: true
    }
  }
}

/** 把任意来源的数据收拾成可用的配置对象。 */
export function normalizeState(raw, api) {
  const fallback = createDefaultState()
  const value = raw && typeof raw === 'object' ? raw : {}
  const groups = Array.isArray(value.groups)
    ? value.groups
        .map((group) => {
          if (!group || typeof group !== 'object') return null
          const entries = Array.isArray(group.entries)
            ? group.entries.filter((line) => typeof line === 'string')
            : []
          return createGroup({
            id: String(group.id || createId()),
            name: String(group.name || '未命名分组').slice(0, 30),
            source: Object.values(SOURCE).includes(group.source) ? group.source : SOURCE.CUSTOM,
            entries,
            builtin: Boolean(group.builtin)
          })
        })
        .filter(Boolean)
    : []
  const state = {
    hostsPath: typeof value.hostsPath === 'string' && value.hostsPath.trim()
      ? value.hostsPath.trim()
      : defaultHostsPath(api),
    activeGroupId: String(value.activeGroupId || ''),
    groups: groups.length ? groups : fallback.groups,
    settings: { ...fallback.settings, ...(value.settings || {}) }
  }
  if (!state.groups.some((group) => group.id === state.activeGroupId)) {
    state.activeGroupId = state.groups[0].id
  }
  return state
}

/** 从宿主存储读取配置，读取失败时回退默认值。 */
export function loadState(api, manifestConfig) {
  let stored = null
  try {
    stored = api?.db?.get?.(STORAGE_KEY) ?? null
  } catch {
    stored = null
  }
  const state = normalizeState(stored, api)
  // 首次使用时，允许清单 config 覆盖 hosts 路径。
  const manifestPath = manifestConfig && typeof manifestConfig.hostsPath === 'string'
    ? manifestConfig.hostsPath.trim()
    : ''
  if (!stored && manifestPath) state.hostsPath = manifestPath
  return state
}

/** 保存配置；返回是否成功。 */
export function saveState(api, state) {
  try {
    api?.db?.put?.(STORAGE_KEY, {
      hostsPath: state.hostsPath,
      activeGroupId: state.activeGroupId,
      groups: state.groups,
      settings: state.settings
    })
    return true
  } catch {
    return false
  }
}
