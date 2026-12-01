<script setup>
// 统一图标组件：所有图标为 24 格线性图标，避免引入图标库。
const props = defineProps({
  /** 图标名。 */
  name: { type: String, required: true },
  /** 尺寸（像素）。 */
  size: { type: [Number, String], default: 20 },
  /** 线宽。 */
  width: { type: [Number, String], default: 1.7 }
})

const ICONS = {
  find: { body: '<circle cx="10.6" cy="10.6" r="6.4"/><path d="M15.4 15.4 21 21"/><path d="M8.2 10.6h4.8"/><path d="M10.6 8.2v4.8"/>' },
  wand: { body: '<path d="M4.6 19.4 15.2 8.8"/><path d="M16.6 3l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/><path d="M20 12.4l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>' },
  insert: { body: '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3.2"/><path d="M12 8.6v6.8M8.6 12h6.8"/>' },
  listNumber: { body: '<path d="M9.4 6.6h10.4M9.4 12h10.4M9.4 17.4h10.4"/><path d="M4 5.4h1.4v3.2M3.7 8.6h2.9"/><path d="M3.8 14.1c0-1.1 2.4-1.1 2.4 0s-2.4 1.2-2.4 2.9h2.6"/>' },
  pencil: { body: '<path d="M4 20l4.2-.9L20.2 7.1 16.9 3.8 4.9 15.8z"/><path d="M15.1 5.6 18.4 8.9"/>' },
  arrowRight: { body: '<path d="M3.8 12h15.4"/><path d="M14 6.8 19.2 12 14 17.2"/>' },
  arrowDown: { body: '<path d="M12 3.8v15.4"/><path d="M6.8 14 12 19.2 17.2 14"/>' },
  arrowUp: { body: '<path d="M12 20.2V4.8"/><path d="M6.8 10 12 4.8 17.2 10"/>' },
  tag: { body: '<path d="M4.6 10.8V5.6a1 1 0 0 1 1-1h5.2a1 1 0 0 1 .7.3l7.6 7.6a1 1 0 0 1 0 1.4l-5.2 5.2a1 1 0 0 1-1.4 0l-7.6-7.6a1 1 0 0 1-.3-.7Z"/><path d="M8.2 8.2h.01"/>' },
  stethoscope: { body: '<path d="M5 3v5a4 4 0 0 0 8 0V3"/><path d="M5 3H3.6M13 3h1.4"/><path d="M9 12v2.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="18" cy="10.6" r="2"/>' },
  plus: { body: '<path d="M12 5.2v13.6M5.2 12h13.6"/>' },
  minus: { body: '<path d="M5.2 12h13.6"/>' },
  check: { body: '<path d="M5 12.6 9.8 17.4 19.4 7"/>' },
  chevronDown: { body: '<path d="M6.2 9.6 12 15.4l5.8-5.8"/>' },
  chevronRight: { body: '<path d="M9.6 6.2 15.4 12l-5.8 5.8"/>' },
  sort: { body: '<path d="M8.2 19V5.2M8.2 5.2 5.2 8.4M8.2 5.2 11.2 8.4"/><path d="M15.8 5v13.8M15.8 18.8l3-3.2M15.8 18.8l-3-3.2"/>' },
  folderIn: { body: '<path d="M3.6 7.4A1.9 1.9 0 0 1 5.5 5.5h3.3l1.6 2.1h8.1a1.9 1.9 0 0 1 1.9 1.9v7.1a1.9 1.9 0 0 1-1.9 1.9H5.5a1.9 1.9 0 0 1-1.9-1.9z"/><path d="M12 10.6v5.2M9.6 13.4 12 15.8l2.4-2.4"/>' },
  fileAdd: { body: '<path d="M6.2 3.6h7.1l4.5 4.5v12.3H6.2z"/><path d="M13.3 3.6v4.5h4.5"/><path d="M11.7 12.4v5M9.2 14.9h5"/>' },
  filter: { body: '<path d="M4 6.8h16M7.2 12h9.6M10.2 17.2h3.6"/>' },
  play: { body: '<path d="M7.4 5.2 18.6 12 7.4 18.8z"/>', filled: true },
  undo: { body: '<path d="M4.4 9.4h9.2a5.2 5.2 0 0 1 0 10.4H8.6"/><path d="M7.8 5.4 4 9.4l3.8 4"/>' },
  trash: { body: '<path d="M4.8 7h14.4"/><path d="M9.4 7V4.9h5.2V7"/><path d="M6.9 7l.9 12.1h8.4L17.1 7"/>' },
  close: { body: '<path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8"/>' },
  warning: { body: '<path d="M12 4.2 20.6 19.8H3.4z"/><path d="M12 10v4.2M12 17h.01"/>' },
  refresh: { body: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20.2 4.2v5h-5"/>' },
  reveal: { body: '<path d="M12 20.8s6.8-6 6.8-10.6a6.8 6.8 0 1 0-13.6 0C5.2 14.8 12 20.8 12 20.8z"/><circle cx="12" cy="10" r="2.5"/>' },
  clipboard: { body: '<rect x="6.2" y="4.6" width="11.6" height="15.4" rx="2"/><path d="M9.6 4.6V3.4h4.8v1.2"/>' },
  doc: { body: '<path d="M7 2.6h6.6L20 9v12.4H7z"/>', filled: true },
  docLine: { body: '<path d="M6.6 3.4h7.2L18.4 8v12.6H6.6z"/><path d="M13.8 3.4V8h4.6"/>' },
  text: { body: '<path d="M5 6.6h14"/><path d="M5 12h14"/><path d="M5 17.4h8"/>' },
  hash: { body: '<path d="M9.4 4 7.8 20M16.2 4l-1.6 16"/><path d="M4.6 9.2h14.8M3.8 14.8h14.8"/>' },
  info: { body: '<circle cx="12" cy="12" r="8.4"/><path d="M12 10.8v5.4M12 8h.01"/>' },
  eye: { body: '<path d="M2.8 12S6.6 6.4 12 6.4 21.2 12 21.2 12 17.4 17.6 12 17.6 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.6"/>' },
  layers: { body: '<path d="M12 3.6 3.6 8 12 12.4 20.4 8z"/><path d="M3.6 12.6 12 17l8.4-4.4M3.6 16.8 12 21.2l8.4-4.4"/>' }
}

// 当前图标定义。
const icon = () => ICONS[props.name] || ICONS.docLine
</script>

<template>
  <svg
    class="tzr-icon"
    :class="{ 'is-filled': icon().filled }"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :stroke-width="width"
    aria-hidden="true"
    v-html="icon().body"
  />
</template>

<style>
.tzr-icon {
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tzr-icon.is-filled {
  fill: currentColor;
  stroke: none;
}
</style>
