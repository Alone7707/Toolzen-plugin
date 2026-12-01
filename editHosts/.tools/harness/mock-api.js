// 模拟宿主 api.file.*，用于本地渲染自检；契约与官方文档一致。

const HOSTS_PATH = 'C:\\Windows\\System32\\drivers\\etc\\hosts'

export const SAMPLE_HOSTS = `# Copyright (c) 1993-2009 Microsoft Corp.
#
# This is a sample HOSTS file used by Microsoft TCP/IP for Windows.
#
# This file contains the mappings of IP addresses to host names. Each
# entry should be kept on an individual line. The IP address should
# be placed in the first column followed by the corresponding host name.
# The IP address and the host name should be separated by at least one
# space.
#
# Additionally, comments (such as these) may be inserted on individual
# lines or following the machine name denoted by a '#' symbol.
#
# For example:
#
#      102.54.94.97     rhino.acme.com          # source server
#       38.25.63.10     x.acme.com              # x client host

# localhost name resolution is handled within DNS itself.
#	127.0.0.1       localhost
#	::1             localhost

# This line is auto added by aTrustAgent, do not modify, or aTrustAgent will fail to start.
127.0.0.1   localhost.sangfor.com.cn
`

/** 创建模拟宿主。 */
export function createMockApi({ failWrite = false, dark = false, platform = 'win32' } = {}) {
  const state = {
    text: SAMPLE_HOSTS,
    granted: new Set(),
    toasts: [],
    writes: 0
  }

  const api = {
    pluginCode: 'edit_hosts',
    getPlatform: () => platform,
    isWindows: () => platform === 'win32',
    isMacOS: () => platform === 'darwin',
    isLinux: () => platform === 'linux',
    isDev: () => true,
    getWindowType: () => 'main',
    setExpendHeight: () => 780,
    setSubtitle: () => {},
    toast: (message) => state.toasts.push(message),
    shellOpenPath: async (path) => {
      console.log('[mock] shellOpenPath', path)
      return true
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
      read: async ({ path, offset = 0, length } = {}) => {
        if (!state.granted.has(String(path).toLowerCase())) {
          return { ok: false, code: 'not-granted', message: '路径未授权' }
        }
        const encoder = new TextEncoder()
        const bytes = encoder.encode(state.text)
        const end = length ? Math.min(offset + length, bytes.length) : bytes.length
        return {
          ok: true,
          data: bytes.slice(offset, end),
          size: bytes.length,
          eof: end >= bytes.length
        }
      },
      write: async ({ path, data, offset = 0, truncate = false } = {}) => {
        if (!state.granted.has(String(path).toLowerCase())) {
          return { ok: false, code: 'not-granted', message: '路径未授权' }
        }
        if (failWrite) {
          return { ok: false, code: 'failed', message: 'EPERM: operation not permitted' }
        }
        const incoming = new Uint8Array(data)
        const decoder = new TextDecoder()
        if (!offset && !truncate) {
          state.text = decoder.decode(incoming)
        } else {
          const bytes = new TextEncoder().encode(state.text)
          const next = new Uint8Array(Math.max(bytes.length, offset + incoming.length))
          next.set(bytes)
          next.set(incoming, offset)
          state.text = decoder.decode(truncate ? next.subarray(0, offset + incoming.length) : next)
        }
        state.writes += 1
        return { ok: true, path }
      },
      reveal: async (path) => {
        console.log('[mock] reveal', path)
        return true
      }
    },
    db: {
      get: () => null,
      put: () => true,
      remove: () => true
    },
    dbStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    isDarkColors: () => dark,
    onPluginEnter: () => () => {},
    onThemeChange: () => () => {},
    onPluginOut: () => () => {},
    getEnterAction: () => ({ code: 'main', type: 'open', payload: '' }),
    __mock: state
  }

  return api
}
