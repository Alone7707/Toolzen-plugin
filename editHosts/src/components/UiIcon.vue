<script setup>
defineOptions({ name: 'UiIcon' })

defineProps({
  /** 图标名。 */
  name: { type: String, required: true },
  /** 尺寸（px）。 */
  size: { type: [Number, String], default: 16 }
})

/** 统一 1.5 线宽、圆角端点的线条图标，避免混用填充与描边。 */
const PATHS = {
  plus: 'M8 3.5v9M3.5 8h9',
  gear: 'M6.75 2.4h2.5l.3 1.55 1.05.61 1.5-.52 1.25 2.16-1.1 1.13v1.22l1.1 1.13-1.25 2.16-1.5-.52-1.05.61-.3 1.55h-2.5l-.3-1.55-1.05-.61-1.5.52-1.25-2.16 1.1-1.13V7.33L2.85 6.2 4.1 4.04l1.5.52 1.05-.61.3-1.55Z',
  help: 'M5.9 6.1a2.1 2.1 0 1 1 2.7 2c-.5.2-.6.6-.6 1v.3M8 11.6h.01',
  layers: 'M8 2.6 2.8 5.3 8 8l5.2-2.7L8 2.6ZM2.8 8 8 10.7 13.2 8M2.8 10.7 8 13.4l5.2-2.7',
  file: 'M4.5 2.5h4l3 3v8h-7v-11ZM8.5 2.5v3h3',
  table: 'M2.8 3.5h10.4v9H2.8v-9ZM2.8 6.5h10.4M6.6 6.5v6',
  check: 'M3.4 8.3 6.4 11.3 12.6 5',
  close: 'M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2',
  chevron: 'M6.2 3.8 10.4 8l-4.2 4.2',
  refresh: 'M13 8a5 5 0 1 1-1.6-3.7M13 2.8v2.4h-2.4',
  external: 'M9.2 2.8h4v4M13.2 2.8 7.6 8.4M12.4 9.6v3.6h-10V3.2h3.6',
  folder: 'M2.6 4.6h4l1.2 1.4h5.6v7H2.6v-8.4Z',
  search: 'M7.2 2.8a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8ZM10.5 10.5 13.2 13.2',
  trash: 'M3.4 4.6h9.2M6.4 4.6V3.2h3.2v1.4M4.6 4.6l.6 9h5.6l.6-9',
  info: 'M8 7.2v4M8 5.2h.01',
  warning: 'M8 2.6 14 13H2L8 2.6ZM8 6.6v2.8M8 11.3h.01',
  shield: 'M8 2.4 13 4.2v3.6c0 2.9-2 4.9-5 5.8-3-.9-5-2.9-5-5.8V4.2L8 2.4Z',
  more: 'M3.6 8h.01M8 8h.01M12.4 8h.01',
  copy: 'M5.6 5.6h7.2v7.2H5.6V5.6ZM10.8 5.6V3.2H3.2v7.6h2.4',
  eye: 'M1.8 8s2.2-3.8 6.2-3.8S14.2 8 14.2 8 12 11.8 8 11.8 1.8 8 1.8 8ZM8 6.3a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Z',
  edit: 'M9.6 3.4l3 3M3 13l.7-3.2 6.9-6.9 3 3-6.9 6.9L3 13Z'
}
</script>

<template>
  <svg
    class="ui-icon"
    viewBox="0 0 16 16"
    :width="size"
    :height="size"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <circle v-if="name === 'gear'" cx="8" cy="8" r="2.1" />
    <circle v-else-if="name === 'help'" cx="8" cy="8" r="5.6" />
    <path :d="PATHS[name] || PATHS.info" />
  </svg>
</template>

<style scoped>
.ui-icon {
  display: block;
  flex: none;
}
</style>
