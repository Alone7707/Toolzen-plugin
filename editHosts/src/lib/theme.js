/** 主题状态：跟随宿主，不提供应用内独立开关。 */

import { onBeforeUnmount, ref } from 'vue'

/**
 * 订阅宿主主题。宿主未提供接口时退回系统 prefers-color-scheme。
 * 返回值在组件卸载时自动清理。
 */
export function useHostTheme(api) {
  const dark = ref(false)
  let removeListener = null
  let media = null

  /** 从系统查询当前偏好。 */
  function syncFromSystem() {
    if (typeof window === 'undefined' || !window.matchMedia) return
    media = window.matchMedia('(prefers-color-scheme: dark)')
    dark.value = media.matches
    media.addEventListener?.('change', handleMedia)
  }

  function handleMedia(event) {
    dark.value = event.matches
  }

  if (api && typeof api.isDarkColors === 'function') {
    try {
      dark.value = Boolean(api.isDarkColors())
    } catch {
      syncFromSystem()
    }
  } else {
    syncFromSystem()
  }

  if (api && typeof api.onThemeChange === 'function') {
    removeListener = api.onThemeChange((theme) => {
      dark.value = theme === 'dark'
    })
  }

  onBeforeUnmount(() => {
    if (typeof removeListener === 'function') removeListener()
    media?.removeEventListener?.('change', handleMedia)
  })

  return { dark }
}
