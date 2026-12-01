<script setup>
/* 内联 SVG 图标：统一 16px 视觉尺寸、1.6 描边，避免依赖图标字体。 */
defineOptions({ name: 'TzmdIcon' })

defineProps({
  /** 图标名称。 */
  name: { type: String, required: true },
  /** 视觉尺寸，单位 px。 */
  size: { type: Number, default: 16 }
})

/** 图标路径表：每个条目是 24×24 视图下的路径数据。 */
const PATHS = {
  bold: 'M7 5h6.2a4 4 0 0 1 0 8H7zm0 8h7a4 4 0 0 1 0 8H7z',
  italic: 'M15 4h-4M13 20H9M14 4 10 20',
  strike: 'M4 12h16M8.5 7.5A3.5 3.5 0 0 1 12 5c2 0 3.5.9 4 2.5M15.5 16.5A3.5 3.5 0 0 1 12 19c-2 0-3.5-.9-4-2.5',
  code: 'm9 8-4 4 4 4m6-8 4 4-4 4',
  quote: 'M7 7h4v4c0 2.5-1.5 4-4 4.5M15 7h4v4c0 2.5-1.5 4-4 4.5',
  bulletList: 'M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01',
  orderedList: 'M10 7h10M10 12h10M10 17h10M4 6h2v4M4 10h2M4 14h2v3H4M4 17h2',
  task: 'M4 6h6v6H4zm10 1h6M14 15h6M4 15l2 2 4-4',
  link: 'M10 14a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.4 7M14 10a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7L12.6 17',
  image: 'M4 5h16v14H4zM4 15l4.5-4.5 4 4L16 11l4 4M9 9.5h.01',
  table: 'M4 5h16v14H4zM4 10h16M10 10v9M15 10v9',
  hr: 'M4 12h16',
  heading: 'M6 5v14M18 5v14M6 12h12',
  undo: 'M9 7 4 12l5 5M4 12h9a6 6 0 0 1 0 12',
  redo: 'M15 7l5 5-5 5M20 12h-9a6 6 0 0 0 0 12',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5 21 21',
  // 顺时针循环箭头，用于刷新列表。
  refresh: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5',
  folder: 'M3 6h6l2 2h10v11H3z',
  save: 'M5 4h11l3 3v13H5zM8 4v6h8V4M8 20v-6h8v6',
  filePlus: 'M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6',
  sidebar: 'M4 4h16v16H4zM10 4v16',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  codeMode: 'M9 6 3 12l6 6M15 6l6 6-6 6',
  split: 'M4 4h16v16H4zM12 4v16',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 7 2.6h.1A1.7 1.7 0 0 0 8.3 1V1a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 15 2.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1.2H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.2z',
  close: 'M6 6l12 12M18 6 6 18',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  download: 'M12 4v11M8 11l4 4 4-4M4 20h16',
  focus: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
  chevron: 'm9 6 6 6-6 6',
  check: 'm5 12 5 5 9-9',
  minus: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  // Notion：书页轮廓加左侧折角，比通用文档图标更易辨认。
  notion: 'M5 4.5 16 3l3 2.2v13L8 19.5l-3-1.8zM8 6.5v10M8 6.5l8-1.2M16 5.3v10.4'
}
</script>

<template>
  <svg
    class="tzmd-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="PATHS[name] || PATHS.more" />
  </svg>
</template>

<style scoped>
.tzmd-icon {
  flex: none;
  display: block;
}
</style>
