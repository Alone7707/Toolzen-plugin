<script setup>
/*
 * 图标集：统一 24×24 视图框、线性描边，颜色继承 currentColor。
 * 只画插件真正用到的图标，避免引入图标库。
 */
defineOptions({ name: 'UiIcon' })

defineProps({
  /** 图标名称。 */
  name: { type: String, required: true },
  /** 线宽，跟随字号时可传 1.6。 */
  stroke: { type: [Number, String], default: 1.7 }
})
</script>

<template>
  <svg
    class="ui-icon"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="stroke"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- 全屏录制：显示器 + 底座 -->
    <template v-if="name === 'monitor'">
      <rect x="2.5" y="4" width="19" height="13" rx="2" />
      <path d="M9 20.5h6M12 17v3.5" />
    </template>

    <!-- 窗口录制：带标题栏的窗口 -->
    <template v-else-if="name === 'window'">
      <rect x="2.5" y="4" width="19" height="16" rx="2" />
      <path d="M2.5 8.5h19" />
      <path d="M5.5 6.2h.01M8 6.2h.01" />
    </template>

    <!-- 区域录制：虚线选区 + 四角 -->
    <template v-else-if="name === 'region'">
      <path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8" />
      <path d="M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8" />
      <path d="M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16" />
      <path d="M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16" />
      <path d="M12 9.5v5M9.5 12h5" />
    </template>

    <!-- 设置：齿轮 -->
    <template v-else-if="name === 'gear'">
      <circle cx="12" cy="12" r="3.1" />
      <path
        d="M19.4 14.5a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.11a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.11A1.7 1.7 0 0 0 4.67 9.6a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.11a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.11a1.7 1.7 0 0 0-1.49 1.03z"
      />
    </template>

    <!-- 开始录制：实心三角 -->
    <template v-else-if="name === 'play'">
      <path d="M7.5 5.2 18.6 12 7.5 18.8z" fill="currentColor" stroke="none" />
    </template>

    <!-- 结束录制：实心方块 -->
    <template v-else-if="name === 'stop'">
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none" />
    </template>

    <!-- 扬声器 -->
    <template v-else-if="name === 'speaker'">
      <path d="M11 5.2 6.8 8.7H3.6v6.6h3.2L11 18.8z" />
      <path d="M15 9.4a3.6 3.6 0 0 1 0 5.2" />
      <path d="M17.8 6.6a7.4 7.4 0 0 1 0 10.8" />
    </template>

    <!-- 麦克风 -->
    <template v-else-if="name === 'mic'">
      <rect x="9.2" y="2.8" width="5.6" height="10.4" rx="2.8" />
      <path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0" />
      <path d="M12 17.8V21M8.8 21h6.4" />
    </template>

    <!-- 鼠标指针 -->
    <template v-else-if="name === 'pointer'">
      <path d="M6.2 3.4 18 12.6l-5 .9 2.9 5.5-2.4 1.2-2.8-5.5-3.5 3.4z" />
    </template>

    <!-- 点击：指针 + 点击弧线 -->
    <template v-else-if="name === 'click'">
      <path d="M9 8.6 19.4 16l-4.1.8 2.3 4.4-1.9 1-2.3-4.4-2.9 2.8z" />
      <path d="M5.4 4.6 4.4 3M10.4 3.4V2M3.4 10.4H2M6 6 3.8 3.8" />
    </template>

    <!-- 按键：键盘 -->
    <template v-else-if="name === 'keyboard'">
      <rect x="2.4" y="5.6" width="19.2" height="12.8" rx="2.4" />
      <path d="M6.4 9.4h.01M9.6 9.4h.01M12.8 9.4h.01M16 9.4h.01M6.4 12.8h.01M9.6 12.8h.01M12.8 12.8h.01M16 12.8h.01" />
      <path d="M8.6 16h6.8" />
    </template>

    <!-- 勾选 -->
    <template v-else-if="name === 'check'">
      <path d="M4.8 12.6 9.6 17.4 19.2 6.8" />
    </template>

    <!-- 关闭 -->
    <template v-else-if="name === 'close'">
      <path d="M6 6l12 12M18 6 6 18" />
    </template>

    <!-- 录像机：窗口模式下标记当前锁定的录制目标 -->
    <template v-else-if="name === 'camcorder'">
      <rect x="2.4" y="6.4" width="12.8" height="11.2" rx="2.4" />
      <path d="M15.2 11 21.6 7.4v9.2L15.2 13z" />
    </template>

    <!-- 刷新 -->
    <template v-else-if="name === 'refresh'">
      <path d="M20.4 11.2a8.4 8.4 0 1 0-.7 4.4" />
      <path d="M20.4 4.6v6.6h-6.6" />
    </template>

    <!-- 文件夹：定位结果 -->
    <template v-else-if="name === 'folder'">
      <path d="M3 7.2A2.2 2.2 0 0 1 5.2 5h3.4l2 2.4h8.2A2.2 2.2 0 0 1 21 9.6v8.2A2.2 2.2 0 0 1 18.8 20H5.2A2.2 2.2 0 0 1 3 17.8z" />
    </template>

    <!-- 复制 -->
    <template v-else-if="name === 'copy'">
      <rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.2" />
      <path d="M15.6 8.4V6.2A2.2 2.2 0 0 0 13.4 4H6.2A2.2 2.2 0 0 0 4 6.2v7.2a2.2 2.2 0 0 0 2.2 2.2h2.2" />
    </template>

    <!-- 提示 / 警告 -->
    <template v-else-if="name === 'alert'">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.6v5.2M12 16.4h.01" />
    </template>

    <!-- 信息 -->
    <template v-else-if="name === 'info'">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16.4v-5.2M12 7.6h.01" />
    </template>

    <!-- 画质 / 清晰度 -->
    <template v-else-if="name === 'sparkle'">
      <path d="M12 3.4l2.1 5.3 5.3 2.1-5.3 2.1L12 18.2l-2.1-5.3L4.6 10.8l5.3-2.1z" />
    </template>
  </svg>
</template>

<style scoped>
.ui-icon {
  display: block;
  width: 1em;
  height: 1em;
  flex: none;
}
</style>
