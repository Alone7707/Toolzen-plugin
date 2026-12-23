if (typeof document !== 'undefined') {
  const pluginStyleId = "toolzen-plugin-style-screen_recorder"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = "\n.ui-icon[data-v-31f2212c] {\n  display: block;\n  width: 1em;\n  height: 1em;\n  flex: none;\n}\n\n.app-header[data-v-5df47313] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n  height: 46px;\n  padding: 0 12px;\n  border-bottom: 1px solid var(--sr-border);\n  /* 栏底色比选中胶囊更暗，选中项的「高亮底色」才有对比。 */\n  background: var(--sr-header);\n  /*\n   * 顶栏也要能被压窄。\n   *\n   * 宿主容器是 `display:grid`（隐式列按 max-content 定尺），此时 **grid item 的\n   * min-width 默认是 auto**，会被内容的固有宽度顶住；顶栏里那排定宽的模式胶囊\n   * 于是会把整条工作区推宽，把右侧配置栏挤出可视区。\n   * `min-width:0` 解除这个下限，让顶栏能真正收缩。\n   */\n  min-width: 0;\n}\n.tabs[data-v-5df47313] {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  /* 窄窗下三个模式胶囊永不换行，优先保留完整模式名。 */\n  flex-wrap: nowrap;\n  min-width: 0;\n  /*\n   * 胶囊不够放时**允许横向滚动**，而不是把父级顶宽。\n   * 这样「永不换行」的视觉要求保住了，布局也不会溢出。\n   */\n  overflow-x: auto;\n  scrollbar-width: none;\n}\n\n/* 顶栏的滚动条不该出现，滚动本身只作为应急出口 */\n.tabs[data-v-5df47313]::-webkit-scrollbar {\n  display: none;\n}\n.tab[data-v-5df47313] {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 32px;\n  padding: 0 13px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 13px;\n  font-weight: 500;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;\n}\n.tab[data-v-5df47313]:hover:not(.is-active) {\n  background: var(--sr-hover);\n  color: var(--sr-text);\n}\n\n/* 选中态：白底 + 粗体 + 投影，对应参考图里的高亮胶囊。 */\n.tab.is-active[data-v-5df47313] {\n  border-color: var(--sr-border);\n  background: var(--sr-surface-raised);\n  color: var(--sr-text);\n  font-weight: 700;\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.07);\n}\n.tab-icon[data-v-5df47313] {\n  font-size: 15px;\n}\n\n/*\n * 锁定态（结果页）：整栏点不动，且**看得出来**点不动。\n *\n * 只加 disabled 而不改样式的话，按钮看着还是可点的样子，用户会反复点、以为卡了。\n * 这里把鼠标指针改回默认、整体降一点不透明度，并保留 hover 的视觉反馈关闭。\n */\n.app-header.is-locked .tab[data-v-5df47313],\n.app-header.is-locked .settings[data-v-5df47313] {\n  cursor: default;\n  opacity: 0.55;\n}\n\n/* 锁定态下不再有 hover 反馈：它本来就点不动，给出反馈等于骗人。 */\n.app-header.is-locked .tab[data-v-5df47313]:hover,\n.app-header.is-locked .settings[data-v-5df47313]:hover {\n  background: transparent;\n  color: var(--sr-text-muted);\n}\n.app-header.is-locked .tab.is-active[data-v-5df47313],\n.app-header.is-locked .tab.is-active[data-v-5df47313]:hover {\n  background: var(--sr-surface-raised);\n  color: var(--sr-text);\n}\n.app-header.is-locked .settings:hover .settings-icon[data-v-5df47313] {\n  transform: none;\n}\n.settings[data-v-5df47313] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 32px;\n  margin-left: auto;\n  padding: 0 11px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 13px;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 0.16s ease, color 0.16s ease;\n}\n.settings[data-v-5df47313]:hover,\n.settings.is-active[data-v-5df47313] {\n  background: var(--sr-hover);\n  color: var(--sr-text);\n}\n.settings-icon[data-v-5df47313] {\n  font-size: 15px;\n  transition: transform 0.3s ease;\n}\n.settings:hover .settings-icon[data-v-5df47313] {\n  transform: rotate(35deg);\n}\n\n/* 窄窗下设置只留图标，避免挤压模式胶囊。 */\n@media (max-width: 700px) {\n.settings-label[data-v-5df47313] {\n    display: none;\n}\n.settings[data-v-5df47313] {\n    padding: 0 8px;\n}\n.tab[data-v-5df47313] {\n    padding: 0 9px;\n    gap: 5px;\n}\n}\n\n.ui-check[data-v-f4f5ba7d] {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 0;\n  border: 0;\n  background: none;\n  color: var(--sr-text);\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n  transition: color 0.15s ease;\n}\n.ui-check.is-disabled[data-v-f4f5ba7d] {\n  cursor: not-allowed;\n  opacity: 0.5;\n}\n.box[data-v-f4f5ba7d] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 15px;\n  height: 15px;\n  flex: none;\n  border: 1.5px solid var(--sr-border-strong);\n  border-radius: 4px;\n  background: var(--sr-surface);\n  transition: background-color 0.15s ease, border-color 0.15s ease;\n}\n.ui-check.is-on .box[data-v-f4f5ba7d] {\n  border-color: var(--sr-accent);\n  background: var(--sr-accent);\n}\n.tick[data-v-f4f5ba7d] {\n  font-size: 10px;\n  color: #ffffff;\n}\n.glyph[data-v-f4f5ba7d] {\n  font-size: 15px;\n  color: var(--sr-text-muted);\n  transition: color 0.15s ease;\n}\n.ui-check.is-on .glyph[data-v-f4f5ba7d] {\n  color: var(--sr-accent);\n}\n.text[data-v-f4f5ba7d] {\n  white-space: nowrap;\n}\n.ui-check:hover:not(.is-disabled) .box[data-v-f4f5ba7d] {\n  border-color: var(--sr-accent);\n}\n.ui-check[data-v-f4f5ba7d]:focus-visible {\n  outline: 2px solid var(--sr-accent);\n  outline-offset: 3px;\n  border-radius: 5px;\n}\n\n.settings-panel[data-v-5d28635c] {\n  display: flex;\n  flex-direction: column;\n  width: 268px;\n  flex: none;\n  min-height: 0;\n  border-left: 1px solid var(--sr-border);\n  background: var(--sr-surface);\n}\n.scroll[data-v-5d28635c] {\n  display: flex;\n  flex-direction: column;\n  gap: 17px;\n  flex: 1;\n  min-height: 0;\n  padding: 16px 18px;\n  overflow-y: auto;\n}\n.group-title[data-v-5d28635c] {\n  margin: 0 0 9px;\n  color: var(--sr-text);\n  font-size: 12.5px;\n  font-weight: 600;\n  letter-spacing: 0.2px;\n}\n.chips[data-v-5d28635c] {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.chip[data-v-5d28635c] {\n  min-width: 42px;\n  height: 27px;\n  padding: 0 9px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 6px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 12.5px;\n  cursor: pointer;\n  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;\n}\n.chip[data-v-5d28635c]:hover:not(.is-on):not(:disabled) {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n\n/* 选中胶囊：橙色实心 + 白字，与参考图一致。 */\n.chip.is-on[data-v-5d28635c] {\n  border-color: var(--sr-accent);\n  background: var(--sr-accent);\n  color: #ffffff;\n  font-weight: 600;\n}\n.chip[data-v-5d28635c]:disabled {\n  cursor: not-allowed;\n  opacity: 0.55;\n}\n.options[data-v-5d28635c] {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px 18px;\n}\n.notice[data-v-5d28635c] {\n  display: flex;\n  gap: 7px;\n  margin: 0;\n  padding: 9px 10px;\n  border-radius: 7px;\n  background: var(--sr-warn-bg);\n  color: var(--sr-warn-text);\n  font-size: 12px;\n  line-height: 1.55;\n}\n.notice-icon[data-v-5d28635c] {\n  margin-top: 2px;\n  font-size: 13px;\n  flex: none;\n}\n.actions[data-v-5d28635c] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: none;\n  padding: 12px 18px 15px;\n  border-top: 1px solid var(--sr-border);\n}\n.hint[data-v-5d28635c] {\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n  line-height: 1.4;\n  white-space: nowrap;\n}\n.start[data-v-5d28635c] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 38px;\n  margin-left: auto;\n  padding: 0 18px;\n  border: 0;\n  border-radius: 8px;\n  background: var(--sr-danger);\n  color: #ffffff;\n  font: inherit;\n  font-size: 13.5px;\n  font-weight: 600;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease;\n  box-shadow: 0 1px 3px rgba(229, 57, 53, 0.32);\n}\n.start[data-v-5d28635c]:hover:not(:disabled) {\n  background: var(--sr-danger-hover);\n}\n.start[data-v-5d28635c]:active:not(:disabled) {\n  transform: translateY(1px);\n}\n.start[data-v-5d28635c]:disabled {\n  cursor: not-allowed;\n  background: var(--sr-border-strong);\n  box-shadow: none;\n}\n.start-icon[data-v-5d28635c] {\n  font-size: 13px;\n}\n\n/* 窄窗：配置栏收窄，倒计时胶囊缩小，按钮与提示改为上下排布。 */\n@media (max-width: 700px) {\n.settings-panel[data-v-5d28635c] {\n    width: 218px;\n}\n.scroll[data-v-5d28635c] {\n    padding: 13px 13px;\n    gap: 14px;\n}\n.actions[data-v-5d28635c] {\n    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;\n    padding: 11px 13px 13px;\n}\n.hint[data-v-5d28635c] {\n    text-align: center;\n}\n.start[data-v-5d28635c] {\n    margin-left: 0;\n}\n.chip[data-v-5d28635c] {\n    min-width: 36px;\n    padding: 0 7px;\n}\n}\n\n.settings-page[data-v-3d2282e3] {\n  display: flex;\n  flex-direction: column;\n  flex: 1;\n  min-height: 0;\n}\n.page-head[data-v-3d2282e3] {\n  display: flex;\n  align-items: center;\n  flex: none;\n  padding: 13px 20px 10px;\n}\n.page-title[data-v-3d2282e3] {\n  margin: 0;\n  color: var(--sr-text);\n  font-size: 15px;\n  font-weight: 600;\n}\n.close[data-v-3d2282e3] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  margin-left: auto;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--sr-text-muted);\n  cursor: pointer;\n}\n.close[data-v-3d2282e3]:hover {\n  background: var(--sr-hover);\n  color: var(--sr-text);\n}\n.close-icon[data-v-3d2282e3] {\n  font-size: 15px;\n}\n.page-body[data-v-3d2282e3] {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  flex: 1;\n  min-height: 0;\n  padding: 0 20px 18px;\n  overflow-y: auto;\n}\n.card[data-v-3d2282e3] {\n  padding: 13px 15px;\n  border: 1px solid var(--sr-border);\n  border-radius: 9px;\n  background: var(--sr-surface);\n}\n.card-title[data-v-3d2282e3] {\n  margin: 0 0 10px;\n  color: var(--sr-text);\n  font-size: 12.5px;\n  font-weight: 600;\n}\n.card-desc[data-v-3d2282e3] {\n  margin: 0 0 10px;\n  color: var(--sr-text-muted);\n  font-size: 12px;\n  line-height: 1.65;\n}\n.card-desc code[data-v-3d2282e3] {\n  padding: 1px 4px;\n  border-radius: 4px;\n  background: var(--sr-hover);\n  font-family: Consolas, \"Courier New\", monospace;\n  font-size: 11px;\n}\n.row[data-v-3d2282e3] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 6px 0;\n}\n.row-label[data-v-3d2282e3] {\n  width: 62px;\n  flex: none;\n  color: var(--sr-text-muted);\n  font-size: 12px;\n}\n.row-value[data-v-3d2282e3] {\n  color: var(--sr-text-muted);\n  font-size: 12px;\n}\n\n/*\n * 目录那一行：路径可能很长，所以让路径自己占满剩余宽度并省略，\n * 而不是把按钮挤出去。title 上有完整路径可悬停查看。\n */\n.dir-line[data-v-3d2282e3] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: 1;\n  min-width: 0;\n}\n.dir-value[data-v-3d2282e3] {\n  flex: 1;\n  min-width: 0;\n  padding: 4px 7px;\n  border-radius: 5px;\n  background: var(--sr-stage);\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.dir-line .chip[data-v-3d2282e3] {\n  flex: none;\n}\n.dir-line .chip[data-v-3d2282e3]:disabled {\n  cursor: default;\n  opacity: 0.5;\n}\n.chips[data-v-3d2282e3] {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.chip[data-v-3d2282e3] {\n  min-width: 46px;\n  height: 26px;\n  padding: 0 10px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 6px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;\n}\n.chip[data-v-3d2282e3]:hover:not(.is-on) {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n.chip.is-on[data-v-3d2282e3] {\n  border-color: var(--sr-accent);\n  background: var(--sr-accent);\n  color: #ffffff;\n  font-weight: 600;\n}\nkbd[data-v-3d2282e3] {\n  padding: 1px 5px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 4px;\n  background: var(--sr-surface);\n  font-family: Consolas, \"Courier New\", monospace;\n  font-size: 11px;\n}\n\n.preview[data-v-071808f1] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n}\n\n/* 红色高亮边框：直观表达「整个屏幕都会被录进去」。 */\n.frame[data-v-071808f1] {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  border: 2px solid var(--sr-danger);\n  border-radius: 8px;\n  background: var(--sr-stage);\n  overflow: hidden;\n}\n.preview.is-recording .frame[data-v-071808f1] {\n  animation: rec-pulse-071808f1 1.9s ease-in-out infinite;\n}\n@keyframes rec-pulse-071808f1 {\n0%, 100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.28);\n}\n50% { box-shadow: 0 0 0 5px rgba(229, 57, 53, 0);\n}\n}\n.video[data-v-071808f1] {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  background: #10131a;\n}\n.placeholder[data-v-071808f1] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  height: 100%;\n  color: var(--sr-text-muted);\n  /* 细网格底纹，暗示这是一块屏幕 */\n  background-image:\n    linear-gradient(var(--sr-grid) 1px, transparent 1px),\n    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);\n  background-size: 22px 22px;\n}\n.ph-icon[data-v-071808f1] {\n  font-size: 34px;\n  color: var(--sr-border-strong);\n}\n.ph-title[data-v-071808f1] {\n  margin: 4px 0 0;\n  color: var(--sr-text);\n  font-size: 13.5px;\n  font-weight: 600;\n}\n.ph-meta[data-v-071808f1] {\n  margin: 0;\n  font-size: 12px;\n}\n.badge[data-v-071808f1] {\n  position: absolute;\n  top: 9px;\n  left: 9px;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 8px;\n  border-radius: 20px;\n  background: rgba(16, 19, 26, 0.72);\n  color: #ffffff;\n  font-size: 11.5px;\n  font-weight: 600;\n  backdrop-filter: blur(3px);\n}\n.dot[data-v-071808f1] {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--sr-danger);\n  animation: blink-071808f1 1.2s ease-in-out infinite;\n}\n@keyframes blink-071808f1 {\n0%, 100% { opacity: 1;\n}\n50% { opacity: 0.25;\n}\n}\n.caption[data-v-071808f1] {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n}\n.cap-icon[data-v-071808f1] {\n  font-size: 12px;\n}\n\n.sr-screen-picker[data-v-cc3b676e] {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  flex: none;\n  min-width: 0;\n}\n.picker-label[data-v-cc3b676e] {\n  flex: none;\n  color: var(--sr-text-muted);\n  font-size: 12px;\n}\n.picker-list[data-v-cc3b676e] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n  min-width: 0;\n}\n.screen-chip[data-v-cc3b676e] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 30px;\n  padding: 0 9px 0 6px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 7px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 12.5px;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;\n}\n.screen-chip[data-v-cc3b676e]:hover:not(.is-on):not(:disabled) {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n\n/* 选中态与其它选择器一致：橙色描边 + 浅橙底 + 深色字。 */\n.screen-chip.is-on[data-v-cc3b676e] {\n  border-color: var(--sr-accent);\n  background: var(--sr-selected);\n  color: var(--sr-text);\n  font-weight: 600;\n}\n.screen-chip[data-v-cc3b676e]:disabled {\n  cursor: not-allowed;\n  opacity: 0.55;\n}\n.thumb[data-v-cc3b676e] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 20px;\n  height: 20px;\n  flex: none;\n  border-radius: 4px;\n  background: var(--sr-hover);\n  overflow: hidden;\n}\n.thumb-img[data-v-cc3b676e] {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n.thumb-icon[data-v-cc3b676e] {\n  font-size: 13px;\n  color: var(--sr-text-muted);\n}\n.screen-chip.is-on .thumb-icon[data-v-cc3b676e] {\n  color: var(--sr-accent);\n}\n.primary-badge[data-v-cc3b676e] {\n  padding: 0 4px;\n  border-radius: 4px;\n  background: var(--sr-accent);\n  color: #ffffff;\n  font-size: 10px;\n  font-weight: 600;\n  line-height: 14px;\n}\n\n.window-list[data-v-a8ad1ffc] {\n  display: flex;\n  flex-direction: column;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  border: 1px solid var(--sr-border);\n  border-radius: 8px;\n  background: var(--sr-surface);\n  overflow: hidden;\n}\n.head[data-v-a8ad1ffc] {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  flex: none;\n  padding: 8px 9px;\n  border-bottom: 1px solid var(--sr-border);\n}\n.search[data-v-a8ad1ffc] {\n  flex: 1;\n  min-width: 0;\n}\n.search-input[data-v-a8ad1ffc] {\n  box-sizing: border-box;\n  width: 100%;\n  height: 30px;\n  padding: 0 10px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 6px;\n  background: var(--sr-surface);\n  color: var(--sr-text);\n  font: inherit;\n  font-size: 12.5px;\n}\n.search-input[data-v-a8ad1ffc]:focus {\n  border-color: var(--sr-accent);\n  outline: none;\n}\n.refresh[data-v-a8ad1ffc] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 30px;\n  height: 30px;\n  flex: none;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 6px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  cursor: pointer;\n  transition: color 0.15s ease, border-color 0.15s ease;\n}\n.refresh[data-v-a8ad1ffc]:hover {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n.refresh-icon[data-v-a8ad1ffc] {\n  font-size: 14px;\n}\n.body[data-v-a8ad1ffc] {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n}\n.items[data-v-a8ad1ffc] {\n  margin: 0;\n  padding: 5px;\n  list-style: none;\n}\n.item[data-v-a8ad1ffc] {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  width: 100%;\n  padding: 6px 8px;\n  border: 0;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--sr-text);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  transition: background-color 0.14s ease;\n}\n.item[data-v-a8ad1ffc]:hover {\n  background: var(--sr-hover);\n}\n\n/* 选中行：浅色高亮底 */\n.item.is-selected[data-v-a8ad1ffc] {\n  background: var(--sr-selected);\n}\n.thumb[data-v-a8ad1ffc] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 34px;\n  height: 26px;\n  flex: none;\n  border: 1px solid var(--sr-border);\n  border-radius: 5px;\n  background: var(--sr-stage);\n  overflow: hidden;\n}\n.app-icon[data-v-a8ad1ffc],\n.shot[data-v-a8ad1ffc] {\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n}\n.fallback-icon[data-v-a8ad1ffc] {\n  font-size: 15px;\n  color: var(--sr-text-muted);\n}\n.info[data-v-a8ad1ffc] {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  flex: 1;\n  min-width: 0;\n}\n.name[data-v-a8ad1ffc] {\n  font-size: 12.5px;\n  line-height: 1.35;\n  /* 长标题截断，避免撑破窄窗 */\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.sub[data-v-a8ad1ffc] {\n  color: var(--sr-text-muted);\n  font-size: 11px;\n}\n.locked[data-v-a8ad1ffc] {\n  font-size: 16px;\n  color: var(--sr-danger);\n  flex: none;\n}\n.state[data-v-a8ad1ffc] {\n  margin: 0;\n  padding: 16px 14px;\n  color: var(--sr-text-muted);\n  font-size: 12.5px;\n  text-align: center;\n}\n.state-block[data-v-a8ad1ffc] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 5px;\n  padding: 26px 20px;\n}\n.state-icon[data-v-a8ad1ffc] {\n  font-size: 26px;\n  color: var(--sr-border-strong);\n}\n.state-title[data-v-a8ad1ffc] {\n  margin: 4px 0 0;\n  color: var(--sr-text);\n  font-size: 13px;\n  font-weight: 600;\n}\n.state-desc[data-v-a8ad1ffc] {\n  margin: 0;\n  font-size: 12px;\n  line-height: 1.6;\n}\n.state-desc code[data-v-a8ad1ffc] {\n  padding: 1px 4px;\n  border-radius: 4px;\n  background: var(--sr-hover);\n  font-family: Consolas, \"Courier New\", monospace;\n  font-size: 11px;\n}\n\n.win-preview[data-v-870c483b] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 0;\n}\n\n/* 红色边框：与全屏模式一致的语言，表示「这块画面会被录进去」 */\n.frame[data-v-870c483b] {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  border: 2px solid var(--sr-danger);\n  border-radius: 8px;\n  background: var(--sr-stage);\n  overflow: hidden;\n}\n\n/* 未出画时用虚线，避免「红色实框」暗示已经在录 */\n.win-preview.is-empty .frame[data-v-870c483b] {\n  border-style: dashed;\n  border-color: var(--sr-border-strong);\n}\n.win-preview.is-recording .frame[data-v-870c483b] {\n  animation: win-rec-pulse-870c483b 1.9s ease-in-out infinite;\n}\n@keyframes win-rec-pulse-870c483b {\n0%, 100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.28);\n}\n50% { box-shadow: 0 0 0 5px rgba(229, 57, 53, 0);\n}\n}\n.video[data-v-870c483b] {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  background: #10131a;\n}\n.placeholder[data-v-870c483b] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  height: 100%;\n  padding: 16px;\n  text-align: center;\n  color: var(--sr-text-muted);\n  background-image:\n    linear-gradient(var(--sr-grid) 1px, transparent 1px),\n    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);\n  background-size: 22px 22px;\n}\n.ph-icon[data-v-870c483b] {\n  font-size: 32px;\n  color: var(--sr-border-strong);\n}\n.ph-icon-warn[data-v-870c483b] {\n  color: var(--sr-warn-text);\n}\n.ph-title[data-v-870c483b] {\n  margin: 5px 0 0;\n  color: var(--sr-text);\n  font-size: 13px;\n  font-weight: 600;\n}\n.ph-desc[data-v-870c483b] {\n  margin: 0;\n  max-width: 300px;\n  font-size: 11.5px;\n  line-height: 1.6;\n}\n.badge[data-v-870c483b] {\n  position: absolute;\n  top: 9px;\n  left: 9px;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 8px;\n  border-radius: 20px;\n  background: rgba(16, 19, 26, 0.72);\n  color: #ffffff;\n  font-size: 11.5px;\n  font-weight: 600;\n  backdrop-filter: blur(3px);\n}\n.dot[data-v-870c483b] {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--sr-danger);\n  animation: win-blink-870c483b 1.2s ease-in-out infinite;\n}\n@keyframes win-blink-870c483b {\n0%, 100% { opacity: 1;\n}\n50% { opacity: 0.25;\n}\n}\n.caption[data-v-870c483b] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n  margin: 0;\n  min-width: 0;\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n}\n.cap-icon[data-v-870c483b] {\n  flex: none;\n  font-size: 12px;\n}\n\n/* 窗口标题可能很长：截断，但不挤掉右侧分辨率 */\n.cap-name[data-v-870c483b] {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.cap-res[data-v-870c483b] {\n  flex: none;\n  margin-left: auto;\n  color: var(--sr-text);\n  font-weight: 600;\n}\n\n.region[data-v-f61d33d6] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n}\n.stage[data-v-f61d33d6] {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  border: 1px solid var(--sr-border);\n  border-radius: 8px;\n  background: var(--sr-stage);\n  overflow: hidden;\n  cursor: crosshair;\n  touch-action: none;\n}\n.video[data-v-f61d33d6] {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  background: #10131a;\n  pointer-events: none;\n}\n.stage-empty[data-v-f61d33d6] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  height: 100%;\n  color: var(--sr-text-muted);\n}\n.empty-icon[data-v-f61d33d6] {\n  font-size: 32px;\n  color: var(--sr-border-strong);\n}\n.empty-title[data-v-f61d33d6] {\n  margin: 5px 0 0;\n  color: var(--sr-text);\n  font-size: 13px;\n  font-weight: 600;\n}\n.empty-desc[data-v-f61d33d6] {\n  margin: 0;\n  font-size: 12px;\n}\n\n/* 选区边框：白色虚线 + 四角控制点，与参考图一致 */\n.shade[data-v-f61d33d6] {\n  position: absolute;\n  box-shadow: 0 0 0 9999px rgba(9, 12, 18, 0.5);\n  border: 1px dashed rgba(255, 255, 255, 0.95);\n  cursor: move;\n}\n.size[data-v-f61d33d6] {\n  position: absolute;\n  top: -27px;\n  left: 50%;\n  transform: translateX(-50%);\n  padding: 3px 9px;\n  border-radius: 5px;\n  background: rgba(16, 19, 26, 0.86);\n  color: #ffffff;\n  font-size: 11.5px;\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n  pointer-events: none;\n}\n.selection[data-v-f61d33d6] {\n  position: absolute;\n  inset: 0;\n}\n.handle[data-v-f61d33d6] {\n  position: absolute;\n  width: 9px;\n  height: 9px;\n  border: 1.5px solid var(--sr-danger);\n  border-radius: 2px;\n  background: #ffffff;\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);\n}\n.h-nw[data-v-f61d33d6] { left: -5px; top: -5px; cursor: nwse-resize;\n}\n.h-n[data-v-f61d33d6]  { left: 50%; top: -5px; margin-left: -4.5px; cursor: ns-resize;\n}\n.h-ne[data-v-f61d33d6] { right: -5px; top: -5px; cursor: nesw-resize;\n}\n.h-e[data-v-f61d33d6]  { right: -5px; top: 50%; margin-top: -4.5px; cursor: ew-resize;\n}\n.h-se[data-v-f61d33d6] { right: -5px; bottom: -5px; cursor: nwse-resize;\n}\n.h-s[data-v-f61d33d6]  { left: 50%; bottom: -5px; margin-left: -4.5px; cursor: ns-resize;\n}\n.h-sw[data-v-f61d33d6] { left: -5px; bottom: -5px; cursor: nesw-resize;\n}\n.h-w[data-v-f61d33d6]  { left: -5px; top: 50%; margin-top: -4.5px; cursor: ew-resize;\n}\n\n/* 悬浮控制栏 */\n.float-bar[data-v-f61d33d6] {\n  position: absolute;\n  z-index: 3;\n  max-width: calc(100% - 16px);\n}\n.float-inner[data-v-f61d33d6] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 8px 10px;\n  border: 1px solid var(--sr-border);\n  border-radius: 9px;\n  background: var(--sr-surface-raised);\n  box-shadow: 0 6px 20px rgba(16, 24, 40, 0.18);\n}\n.float-group[data-v-f61d33d6] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-width: 0;\n}\n.float-label[data-v-f61d33d6] {\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n  white-space: nowrap;\n}\n.divider[data-v-f61d33d6] {\n  width: 1px;\n  height: 18px;\n  flex: none;\n  background: var(--sr-border);\n}\n.float-start[data-v-f61d33d6] {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 30px;\n  margin-left: auto;\n  padding: 0 13px;\n  border: 0;\n  border-radius: 7px;\n  background: var(--sr-danger);\n  color: #ffffff;\n  font: inherit;\n  font-size: 12.5px;\n  font-weight: 600;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 0.15s ease;\n}\n.float-start[data-v-f61d33d6]:hover:not(:disabled) {\n  background: var(--sr-danger-hover);\n}\n.float-start[data-v-f61d33d6]:disabled {\n  cursor: not-allowed;\n  background: var(--sr-border-strong);\n}\n.float-start-icon[data-v-f61d33d6] {\n  font-size: 12px;\n}\n.foot[data-v-f61d33d6] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: none;\n}\n.hint[data-v-f61d33d6] {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n}\n.hint-icon[data-v-f61d33d6] {\n  font-size: 12px;\n}\n.reset[data-v-f61d33d6] {\n  margin-left: auto;\n  padding: 4px 10px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 6px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.reset[data-v-f61d33d6]:hover {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n\n/* 窄窗：悬浮栏改为纵向堆叠，避免溢出选区 */\n@media (max-width: 760px) {\n.float-inner[data-v-f61d33d6] {\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 7px;\n}\n.divider[data-v-f61d33d6] {\n    display: none;\n}\n.float-start[data-v-f61d33d6] {\n    margin-left: 0;\n    width: 100%;\n    justify-content: center;\n}\n}\n\n.region-preview[data-v-96e4419f] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 0;\n}\n\n/*\n * 合成器的输入 video。\n *\n * **绝对不能用 `display:none`**：不渲染的元素不会解码，\n * `videoWidth` 永远是 0、`loadedmetadata` 也不来，\n * 于是 attachStreamToVideo 超时返回 false、canvas 永远建不出来\n * —— 界面看着「有红框但没画面」。\n * 这里用「1×1 + 透明 + 挪出视口」的方式藏：仍然参与渲染与解码，但不占布局。\n */\n.source-video[data-v-96e4419f] {\n  position: fixed;\n  top: 0;\n  left: 0;\n  width: 1px;\n  height: 1px;\n  opacity: 0.01;\n  pointer-events: none;\n  z-index: -1;\n}\n.frame[data-v-96e4419f] {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  border: 2px solid var(--sr-danger);\n  border-radius: 8px;\n  background: var(--sr-stage);\n  overflow: hidden;\n}\n.region-preview.is-recording .frame[data-v-96e4419f] {\n  animation: region-rec-pulse-96e4419f 1.9s ease-in-out infinite;\n}\n@keyframes region-rec-pulse-96e4419f {\n0%, 100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.28);\n}\n50% { box-shadow: 0 0 0 5px rgba(229, 57, 53, 0);\n}\n}\n.crop-holder[data-v-96e4419f] {\n  width: 100%;\n  height: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: #10131a;\n}\n\n/* canvas 按比例缩放填满，保持与录制输出一致的长宽比 */\n.crop-holder[data-v-96e4419f] .crop-canvas {\n  display: block;\n  max-width: 100%;\n  max-height: 100%;\n  object-fit: contain;\n}\n.placeholder[data-v-96e4419f] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  height: 100%;\n  padding: 16px;\n  text-align: center;\n  color: var(--sr-text-muted);\n  background-image:\n    linear-gradient(var(--sr-grid) 1px, transparent 1px),\n    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);\n  background-size: 22px 22px;\n}\n.ph-icon[data-v-96e4419f] {\n  font-size: 32px;\n  color: var(--sr-border-strong);\n}\n.ph-title[data-v-96e4419f] {\n  margin: 5px 0 0;\n  color: var(--sr-text);\n  font-size: 13px;\n  font-weight: 600;\n}\n.ph-desc[data-v-96e4419f] {\n  margin: 0;\n  max-width: 300px;\n  font-size: 11.5px;\n  line-height: 1.6;\n}\n.badge[data-v-96e4419f] {\n  position: absolute;\n  top: 9px;\n  left: 9px;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 8px;\n  border-radius: 20px;\n  background: rgba(16, 19, 26, 0.72);\n  color: #ffffff;\n  font-size: 11.5px;\n  font-weight: 600;\n  backdrop-filter: blur(3px);\n}\n.dot[data-v-96e4419f] {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--sr-danger);\n  animation: region-blink-96e4419f 1.2s ease-in-out infinite;\n}\n@keyframes region-blink-96e4419f {\n0%, 100% { opacity: 1;\n}\n50% { opacity: 0.25;\n}\n}\n.caption[data-v-96e4419f] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n}\n.cap-icon[data-v-96e4419f] {\n  flex: none;\n  font-size: 12px;\n}\n.cap-res[data-v-96e4419f] {\n  flex: none;\n  margin-left: auto;\n  color: var(--sr-text);\n  font-weight: 600;\n}\n\n.region[data-v-2ba11464] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n}\n\n/* 框选引导区：不显示画面，只做指引与结果回执 */\n.pick-stage[data-v-2ba11464] {\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex: 1;\n  min-height: 0;\n  border: 1px dashed var(--sr-border-strong);\n  border-radius: 8px;\n  background: var(--sr-stage);\n  /* 细网格底纹，暗示这是一块屏幕 */\n  background-image:\n    linear-gradient(var(--sr-grid) 1px, transparent 1px),\n    linear-gradient(90deg, var(--sr-grid) 1px, transparent 1px);\n  background-size: 22px 22px;\n}\n.pick-stage.has-rect[data-v-2ba11464] {\n  border-style: solid;\n  border-color: var(--sr-accent);\n  /*\n   * 框选完成后这一块收成「结果回执条」：不再抢高度，把空间让给下面的实时预览。\n   * flex:none 是关键——否则它仍按 flex:1 撑开，预览会被压成一条。\n   */\n  flex: none;\n}\n\n/* 结果回执条：横向一行，紧凑 */\n.pick-stage.has-rect .pick-done[data-v-2ba11464] {\n  flex-direction: row;\n  gap: 7px;\n  padding: 7px 11px;\n  text-align: left;\n}\n.pick-stage.has-rect .pick-done-icon[data-v-2ba11464] {\n  font-size: 15px;\n}\n.pick-stage.has-rect .pick-title[data-v-2ba11464] {\n  margin: 0;\n  font-size: 12.5px;\n}\n.pick-stage.has-rect .pick-desc[data-v-2ba11464] {\n  margin: 0;\n  font-size: 11.5px;\n}\n\n/* 红框内的实时预览：吃掉剩余高度 */\n.pick-live[data-v-2ba11464] {\n  flex: 1 1 auto;\n  min-height: 0;\n}\n.pick-stage.picking[data-v-2ba11464] {\n  border-color: var(--sr-accent);\n  animation: pick-pulse-2ba11464 1.6s ease-in-out infinite;\n}\n@keyframes pick-pulse-2ba11464 {\n0%, 100% { box-shadow: 0 0 0 0 rgba(229, 143, 84, 0.3);\n}\n50% { box-shadow: 0 0 0 6px rgba(229, 143, 84, 0);\n}\n}\n.pick-empty[data-v-2ba11464],\n.pick-done[data-v-2ba11464] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  padding: 18px;\n  text-align: center;\n}\n.pick-icon[data-v-2ba11464] {\n  font-size: 34px;\n  color: var(--sr-border-strong);\n}\n.pick-done-icon[data-v-2ba11464] {\n  font-size: 32px;\n  color: var(--sr-accent);\n}\n.pick-title[data-v-2ba11464] {\n  margin: 5px 0 0;\n  color: var(--sr-text);\n  font-size: 13.5px;\n  font-weight: 600;\n}\n.pick-desc[data-v-2ba11464] {\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 12px;\n  line-height: 1.6;\n  max-width: 460px;\n}\n.pick-actions[data-v-2ba11464] {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  flex: none;\n  flex-wrap: wrap;\n}\n.pick-btn[data-v-2ba11464] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 36px;\n  padding: 0 18px;\n  border: none;\n  border-radius: 7px;\n  background: var(--sr-accent);\n  color: #ffffff;\n  font: inherit;\n  font-size: 13px;\n  font-weight: 600;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 0.15s ease, opacity 0.15s ease;\n}\n.pick-btn[data-v-2ba11464]:hover:not(:disabled) {\n  background: var(--sr-accent-hover);\n}\n.pick-btn[data-v-2ba11464]:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n.pick-btn-icon[data-v-2ba11464] {\n  font-size: 15px;\n}\n.pick-clear[data-v-2ba11464] {\n  height: 36px;\n  padding: 0 14px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 7px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.pick-clear[data-v-2ba11464]:hover:not(:disabled) {\n  border-color: var(--sr-danger);\n  color: var(--sr-danger);\n}\n.pick-clear[data-v-2ba11464]:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n.pick-hint[data-v-2ba11464] {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  flex: 1 1 auto;\n  min-width: 0;\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n  line-height: 1.5;\n}\n.pick-hint-icon[data-v-2ba11464] {\n  flex: none;\n  font-size: 12px;\n}\n\n/* 悬浮控制栏 */\n.float-bar[data-v-2ba11464] {\n  flex: none;\n  border: 1px solid var(--sr-border);\n  border-radius: 8px;\n  background: var(--sr-surface-raised);\n}\n.float-inner[data-v-2ba11464] {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  flex-wrap: wrap;\n  padding: 10px 14px;\n}\n.float-group[data-v-2ba11464] {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  flex-wrap: wrap;\n}\n.float-label[data-v-2ba11464] {\n  color: var(--sr-text-muted);\n  font-size: 12px;\n  white-space: nowrap;\n}\n.divider[data-v-2ba11464] {\n  width: 1px;\n  height: 20px;\n  flex: none;\n  background: var(--sr-border);\n}\n.float-start[data-v-2ba11464] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 36px;\n  margin-left: auto;\n  padding: 0 18px;\n  border: none;\n  border-radius: 7px;\n  background: var(--sr-danger);\n  color: #ffffff;\n  font: inherit;\n  font-size: 13px;\n  font-weight: 600;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 0.15s ease, opacity 0.15s ease;\n}\n.float-start[data-v-2ba11464]:hover:not(:disabled) {\n  background: var(--sr-danger-hover);\n}\n.float-start[data-v-2ba11464]:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n.float-start-icon[data-v-2ba11464] {\n  font-size: 14px;\n}\n\n/*\n * 缓动曲线与 Apple 一致：出场用强 ease-out（起步快、收尾稳），\n * 内置的 ease-out 太弱，在 200ms 这个量级上看不出「利落」。\n */\n.rec-bar[data-v-93ecb76d] {\n  --rec-ease-out: cubic-bezier(0.23, 1, 0.32, 1);\n  --rec-surface: rgba(28, 30, 34, 0.74);\n  --rec-text: rgba(255, 255, 255, 0.96);\n  --rec-text-soft: rgba(255, 255, 255, 0.62);\n  --rec-danger: #ff453a;\n  --rec-danger-hover: #ff5c52;\n\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: none;\n  height: 52px;\n  padding: 0 12px 0 14px;\n  box-sizing: border-box;\n  border: 1px solid rgba(255, 255, 255, 0.12);\n  border-radius: 999px;\n  /*\n   * 材质：半透明 + 强模糊 + 提饱和。下面那层亮边是「光打在材质上」的那条高光，\n   * 没有它，深色半透明块会读成一块脏斑而不是一层玻璃。\n   */\n  background: var(--rec-surface);\n  -webkit-backdrop-filter: blur(28px) saturate(180%);\n  backdrop-filter: blur(28px) saturate(180%);\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.14),\n    0 10px 30px rgba(0, 0, 0, 0.36),\n    0 2px 8px rgba(0, 0, 0, 0.24);\n  color: var(--rec-text);\n  /* 拖动面：拖动中不要划选文字。 */\n  user-select: none;\n}\n\n/* 置顶形态：整条就是窗口内容，撑满窗口宽度；可拖动时给出抓得住的指针。 */\n.rec-bar.is-floating[data-v-93ecb76d] {\n  width: 100%;\n  cursor: grab;\n}\n.rec-bar.is-floating.is-dragging[data-v-93ecb76d] {\n  cursor: grabbing;\n}\n\n/* 与主窗口失联：材质偏灰，让「这条已经不是可信状态」一眼可见。 */\n.rec-bar.is-disconnected[data-v-93ecb76d] {\n  --rec-surface: rgba(46, 40, 40, 0.78);\n}\n\n/* 录制脉冲指示 */\n.pulse[data-v-93ecb76d] {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 18px;\n  height: 18px;\n  flex: none;\n}\n.core[data-v-93ecb76d] {\n  width: 9px;\n  height: 9px;\n  border-radius: 50%;\n  background: var(--rec-danger);\n  box-shadow: 0 0 10px rgba(255, 69, 58, 0.55);\n}\n.ring[data-v-93ecb76d] {\n  position: absolute;\n  inset: 0;\n  border: 2px solid var(--rec-danger);\n  border-radius: 50%;\n  opacity: 0.5;\n  animation: pulse-93ecb76d 1.7s cubic-bezier(0.23, 1, 0.32, 1) infinite;\n}\n@keyframes pulse-93ecb76d {\n0% { transform: scale(0.45); opacity: 0.65;\n}\n100% { transform: scale(1.15); opacity: 0;\n}\n}\n\n/*\n * 计时：等宽数字（tabular-nums），否则秒数跳动时整条控制条会左右抖。\n * 小字号配一点点正字距，是 Apple 那套「字距随字号走」的写法。\n */\n.clock[data-v-93ecb76d] {\n  color: var(--rec-text);\n  font-size: 17px;\n  font-weight: 600;\n  line-height: 1;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.02em;\n}\n.size[data-v-93ecb76d] {\n  color: var(--rec-text-soft);\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.03em;\n}\n\n/* 分隔线：半透明白，压得很低，只用来分组，不抢注意力。 */\n.sep[data-v-93ecb76d] {\n  width: 1px;\n  height: 18px;\n  flex: none;\n  background: rgba(255, 255, 255, 0.14);\n}\n.mode[data-v-93ecb76d] {\n  padding: 3px 9px;\n  border-radius: 999px;\n  background: rgba(255, 255, 255, 0.12);\n  color: var(--rec-text);\n  font-size: 11.5px;\n  font-weight: 500;\n  letter-spacing: 0.01em;\n  white-space: nowrap;\n}\n\n/*\n * 半透明材质上的文字不用平灰：提高对比 + 略加字重 + 一点点字距，\n * 背景内容滚过时才始终读得清（这是 Apple 说的 vibrancy）。\n */\n.hint[data-v-93ecb76d],\n.offline[data-v-93ecb76d] {\n  margin-left: auto;\n  color: var(--rec-text-soft);\n  font-size: 11.5px;\n  font-weight: 500;\n  letter-spacing: 0.02em;\n  white-space: nowrap;\n}\n.offline[data-v-93ecb76d] {\n  color: #ffc9a3;\n}\n.stop[data-v-93ecb76d] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n  height: 34px;\n  padding: 0 14px;\n  border: 0;\n  border-radius: 999px;\n  background: var(--rec-danger);\n  color: #ffffff;\n  font: inherit;\n  font-size: 13px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n  white-space: nowrap;\n  cursor: pointer;\n  /* 只动 transform / background-color：都在合成层上，不会触发布局。 */\n  transition: transform 140ms var(--rec-ease-out), background-color 140ms ease;\n}\n\n/* 按下反馈走 pointerdown 那一刻（不是 click），这是「跟手」的底线。 */\n.stop[data-v-93ecb76d]:active:not(:disabled) {\n  transform: scale(0.96);\n}\n\n/* 悬停反馈只在真有指针的设备上给：触摸设备会在点按时误触发 hover。 */\n@media (hover: hover) and (pointer: fine) {\n.stop[data-v-93ecb76d]:hover:not(:disabled) {\n    background: var(--rec-danger-hover);\n}\n}\n.stop[data-v-93ecb76d]:focus-visible {\n  outline: 2px solid rgba(255, 255, 255, 0.85);\n  outline-offset: 2px;\n}\n.stop[data-v-93ecb76d]:disabled {\n  cursor: progress;\n  background: rgba(255, 255, 255, 0.22);\n}\n.stop-icon[data-v-93ecb76d] {\n  font-size: 12px;\n}\n\n/* 保存中：脉冲停掉，避免「还在录」的错觉。 */\n.is-saving .ring[data-v-93ecb76d] {\n  animation: none;\n  opacity: 0;\n}\n.is-saving .core[data-v-93ecb76d] {\n  animation: saving-blink-93ecb76d 1.1s ease-in-out infinite;\n}\n@keyframes saving-blink-93ecb76d {\n0%, 100% { opacity: 1;\n}\n50% { opacity: 0.35;\n}\n}\n\n/* 窄窗降级形态：省掉非必要信息，优先保住计时与结束按钮。 */\n@media (max-width: 700px) {\n.rec-bar[data-v-93ecb76d] {\n    gap: 8px;\n    padding: 0 10px 0 12px;\n}\n.size[data-v-93ecb76d],\n  .sep[data-v-93ecb76d],\n  .hint[data-v-93ecb76d] {\n    display: none;\n}\n.stop[data-v-93ecb76d] {\n    padding: 0 12px;\n}\n}\n\n/*\n * 减弱动效：保留「录制中」的状态表达（红点、计时、配色），\n * 但去掉位移与扩散这类前庭刺激强的运动，换成静态或纯透明度变化。\n */\n@media (prefers-reduced-motion: reduce) {\n.ring[data-v-93ecb76d] {\n    animation: none;\n    opacity: 0.35;\n    transform: none;\n}\n.is-saving .core[data-v-93ecb76d] {\n    animation: none;\n}\n.stop[data-v-93ecb76d] {\n    transition: background-color 140ms ease;\n}\n.stop[data-v-93ecb76d]:active:not(:disabled) {\n    transform: none;\n}\n}\n\n/*\n * 减弱透明：把材质做成实心（backdrop-filter 在低视力场景下反而降低可读性）。\n */\n@media (prefers-reduced-transparency: reduce) {\n.rec-bar[data-v-93ecb76d] {\n    --rec-surface: #1c1e22;\n    -webkit-backdrop-filter: none;\n    backdrop-filter: none;\n}\n}\n\n/* 提高对比：材质做实心 + 明确的描边，文字提到纯白。 */\n@media (prefers-contrast: more) {\n.rec-bar[data-v-93ecb76d] {\n    --rec-surface: #101114;\n    --rec-text: #ffffff;\n    --rec-text-soft: rgba(255, 255, 255, 0.85);\n    -webkit-backdrop-filter: none;\n    backdrop-filter: none;\n    border-color: rgba(255, 255, 255, 0.55);\n}\n}\n\n.result[data-v-06878d16] {\n  display: flex;\n  gap: 16px;\n  flex: 1;\n  min-height: 0;\n  padding: 16px 18px;\n}\n.stage[data-v-06878d16] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex: 1;\n  min-width: 0;\n  border: 1px solid var(--sr-border);\n  border-radius: 9px;\n  background: var(--sr-stage);\n  overflow: hidden;\n}\n.video[data-v-06878d16] {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  background: #10131a;\n}\n.empty[data-v-06878d16] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  color: var(--sr-text-muted);\n}\n.empty-icon[data-v-06878d16] {\n  font-size: 30px;\n  color: var(--sr-border-strong);\n}\n.empty-text[data-v-06878d16] {\n  margin: 0;\n  font-size: 12.5px;\n}\n.meta[data-v-06878d16] {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  width: 258px;\n  flex: none;\n}\n.stats[data-v-06878d16] {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 7px;\n}\n.stat[data-v-06878d16] {\n  padding: 5px 9px;\n  border-radius: 7px;\n  background: var(--sr-stage);\n  color: var(--sr-text-muted);\n  font-size: 11.5px;\n}\n.stat b[data-v-06878d16] {\n  margin-right: 4px;\n  color: var(--sr-text);\n  font-size: 12.5px;\n}\n.saved[data-v-06878d16],\n.unsaved[data-v-06878d16] {\n  display: flex;\n  gap: 6px;\n  margin: 0;\n  padding: 9px 10px;\n  border-radius: 7px;\n  font-size: 11.5px;\n  line-height: 1.55;\n  word-break: break-all;\n}\n.saved[data-v-06878d16] {\n  background: var(--sr-ok-bg);\n  color: var(--sr-ok-text);\n}\n.unsaved[data-v-06878d16] {\n  background: var(--sr-warn-bg);\n  color: var(--sr-warn-text);\n}\n.saved-icon[data-v-06878d16],\n.unsaved-icon[data-v-06878d16] {\n  margin-top: 2px;\n  font-size: 12px;\n  flex: none;\n}\n.buttons[data-v-06878d16] {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  margin-top: auto;\n}\n.primary[data-v-06878d16],\n.ghost[data-v-06878d16] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 34px;\n  padding: 0 13px;\n  border-radius: 7px;\n  font: inherit;\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;\n}\n.primary[data-v-06878d16] {\n  border: 0;\n  background: var(--sr-accent);\n  color: #ffffff;\n}\n.primary[data-v-06878d16]:hover:not(:disabled) {\n  background: var(--sr-accent-hover);\n}\n.primary[data-v-06878d16]:disabled {\n  cursor: default;\n  background: var(--sr-border-strong);\n}\n.ghost[data-v-06878d16] {\n  border: 1px solid var(--sr-border-strong);\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n}\n.ghost[data-v-06878d16]:hover {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n.btn-icon[data-v-06878d16] {\n  font-size: 13px;\n}\n@media (max-width: 760px) {\n.result[data-v-06878d16] {\n    flex-direction: column;\n}\n.meta[data-v-06878d16] {\n    width: auto;\n}\n.buttons[data-v-06878d16] {\n    flex-direction: row;\n    flex-wrap: wrap;\n}\n}\n\n/*\n * 置顶控制器窗口的透明底。\n *\n * 必须放在**非 scoped** 块里：宿主给这个窗口设了 transparent: true，\n * 任何一层留下白底都会在桌面上显示成一个方块。html/body 的底色由宿主页面决定，\n * 插件管不到它的样式表，所以这里用 :has 从根节点往下兜 —— 只有「这个页面里\n * 有置顶控制条」时才清底色，主界面不受影响。\n */\nhtml:has(.sr-root[data-stage='float']),\nbody:has(.sr-root[data-stage='float']) {\n  background: transparent !important;\n  margin: 0 !important;\n  padding: 0 !important;\n  overflow: hidden !important;\n}\n\n/* 主题变量：跟随宿主深浅色。 */\n.sr-root {\n  --sr-text: #1f2328;\n  --sr-text-muted: #6b7280;\n  --sr-surface: #ffffff;\n  --sr-surface-raised: #ffffff;\n  /*\n   * 顶部模式栏的底色。\n   * 必须与 --sr-surface-raised 不同：选中 Tab 是白底胶囊，如果栏底色也是白的，\n   * 「高亮底色」就完全看不出来了（参考图里栏是 #f4f4f4、选中项是 #ffffff）。\n   */\n  --sr-header: #f4f4f4;\n  --sr-stage: #f7f8fa;\n  --sr-hover: #f1f2f4;\n  --sr-selected: #fdeee0;\n  --sr-border: #e6e8eb;\n  --sr-border-strong: #d3d7dd;\n  --sr-grid: #eef0f3;\n  --sr-accent: #e58f54;\n  --sr-accent-hover: #d97f43;\n  --sr-danger: #e53935;\n  --sr-danger-hover: #cc2f2b;\n  --sr-ok-bg: #e8f5ec;\n  --sr-ok-text: #1f7a44;\n  --sr-warn-bg: #fdf3e6;\n  --sr-warn-text: #96601f;\n\n  display: flex;\n  flex-direction: column;\n  box-sizing: border-box;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  color: var(--sr-text);\n  background: var(--sr-surface);\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  font-size: 13px;\n}\n:root[data-theme='dark'] .sr-root {\n  --sr-text: #e8eaed;\n  --sr-text-muted: #9aa0a6;\n  --sr-surface: #1c1f24;\n  --sr-surface-raised: #24282e;\n  /* 深色下栏底色比选中项更深，保证白/亮底胶囊仍然显眼。 */\n  --sr-header: #14161a;\n  --sr-stage: #15181c;\n  --sr-hover: #2a2f36;\n  --sr-selected: #3a2c1e;\n  --sr-border: #2e333a;\n  --sr-border-strong: #3d434b;\n  --sr-grid: #23272d;\n  --sr-accent: #e58f54;\n  --sr-accent-hover: #f0a06a;\n  --sr-danger: #e53935;\n  --sr-danger-hover: #f04b47;\n  --sr-ok-bg: #1d3128;\n  --sr-ok-text: #7fd0a0;\n  --sr-warn-bg: #3a2f1c;\n  --sr-warn-text: #e8bd7a;\n}\n\n/* 采集用 video 必须真实解码，所以不能 display:none，用 1px 透明方式隐藏。 */\n.capture-video[data-v-62688972] {\n  position: fixed;\n  top: 0;\n  left: 0;\n  width: 1px;\n  height: 1px;\n  opacity: 0.01;\n  pointer-events: none;\n  z-index: -1;\n}\n.recording-shell[data-v-62688972] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex: 1;\n  min-height: 0;\n  padding: 10px 12px;\n  background: var(--sr-surface);\n}\n\n/* 控制器已经在桌面上时，窗口里只留一句说明，不再重复摆一条控制条。 */\n.floating-note[data-v-62688972] {\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 12px;\n  line-height: 1.7;\n  text-align: center;\n}\n.floating-note kbd[data-v-62688972] {\n  padding: 1px 5px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 4px;\n  background: var(--sr-surface-raised);\n  color: var(--sr-text);\n  font-family: Consolas, \"Courier New\", monospace;\n  font-size: 11px;\n}\n.sr-workspace[data-v-62688972] {\n  display: flex;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n}\n.sr-content[data-v-62688972] {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  padding: 13px 15px;\n}\n.notice[data-v-62688972] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: none;\n  margin: 0;\n  padding: 8px 11px;\n  border-radius: 7px;\n  background: var(--sr-warn-bg);\n  color: var(--sr-warn-text);\n  font-size: 12px;\n  line-height: 1.55;\n}\n.notice-text[data-v-62688972] {\n  flex: 1;\n  min-width: 0;\n}\n.notice-close[data-v-62688972] {\n  flex: none;\n  padding: 2px 8px;\n  border: 1px solid currentColor;\n  border-radius: 5px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  font-size: 11.5px;\n  cursor: pointer;\n  opacity: 0.8;\n}\n.notice-close[data-v-62688972]:hover {\n  opacity: 1;\n}\n\n/*\n * 倒计时遮罩：铺满**整个插件窗口**（含顶部模式栏与右侧配置栏）。\n *\n * 它挂在 `.sr-root` 下而不是内容区里 —— 放内容区时只盖住左边预览那块，\n * 顶栏的 Tab 与右侧配置栏都露在外面还能点，用户会在倒计时期间误切模式/改配置。\n */\n.countdown[data-v-62688972] {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: rgba(12, 15, 20, 0.55);\n  backdrop-filter: blur(2px);\n  /*\n   * z-index 必须高于窗口内所有常规内容：顶栏与配置栏都没有建立层叠上下文，\n   * 给 5 足够盖住它们；置顶控制条那类真正的独立窗口不受此影响。\n   */\n  z-index: 20;\n}\n.countdown-card[data-v-62688972] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 22px 34px;\n  border-radius: 12px;\n  background: var(--sr-surface-raised);\n  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.28);\n}\n.countdown-num[data-v-62688972] {\n  color: var(--sr-danger);\n  font-size: 54px;\n  font-weight: 700;\n  line-height: 1;\n  font-variant-numeric: tabular-nums;\n  animation: pop-62688972 0.42s ease-out;\n}\n@keyframes pop-62688972 {\n0% { transform: scale(1.35); opacity: 0.4;\n}\n100% { transform: scale(1); opacity: 1;\n}\n}\n.countdown-tip[data-v-62688972] {\n  margin: 0;\n  color: var(--sr-text-muted);\n  font-size: 12px;\n}\n.countdown-cancel[data-v-62688972] {\n  margin-top: 4px;\n  padding: 5px 14px;\n  border: 1px solid var(--sr-border-strong);\n  border-radius: 6px;\n  background: var(--sr-surface);\n  color: var(--sr-text-muted);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n}\n.countdown-cancel[data-v-62688972]:hover {\n  border-color: var(--sr-accent);\n  color: var(--sr-accent);\n}\n\n/* 窄窗：内容区与配置栏都收紧 */\n@media (max-width: 700px) {\n.sr-content[data-v-62688972] {\n    padding: 10px 11px;\n    gap: 7px;\n}\n}\n\n/*\n * ---- 根容器：纵向，父级高度不确定时给下限 ----\n *\n * `max-width: 100%` 不是冗余，是**必需的兜底**（客户端实测故障）：\n * 宿主把插件挂在一个 inline-block / shrink-to-fit 的容器里时，`width:100%` 解析的是\n * 「内容想要的宽度」而不是视口宽度 —— 窗口模式下左侧列表里那些很长的窗口标题\n * 会把根容器撑到比视口还宽（实测 930px / 视口 859px），\n * 于是 **右侧配置栏被挤出窗口右边、连「开始录制」按钮都被裁掉**。\n *\n * `max-width: 100%` 与 `min-width: 0` 是**防御性**声明，各司其职：\n *   · width:100%     —— 父级有确定宽度时铺满；\n *   · max-width:100% —— 父级是 shrink-to-fit 时也不许超过它；\n *   · min-width:0    —— 解除 grid/flex 项默认的 min-width:auto 下限，\n *                       让根容器能被真正压缩，而不是被内容的固有宽度顶住。\n *\n * 注意**故意不加** `overflow-x: hidden`：万一真的溢出，隐藏只会把右栏\n * 直接裁掉（正是用户反馈的现象），而不会修好任何东西 —— 宁可让它可滚，\n * 也不要制造「看不见但存在」的假象。\n */\n.sr-root {\n  display: flex;\n  flex-direction: column;\n  box-sizing: border-box;\n  width: 100%;\n  max-width: 100%;\n  min-width: 0;\n  height: 100%;\n  min-height: 480px;\n  /*\n   * 倒计时遮罩是 `.sr-root` 的直接子元素，靠 `position:absolute; inset:0` 铺满整窗。\n   * 没有这一行，absolute 会继续往上找定位祖先，最终以**初始包含块**为基准 ——\n   * 遮罩照样能盖住视口，但一旦将来某层加了 position 就会突然错位。\n   * 这里显式声明基准，语义清楚且不依赖外部条件。\n   */\n  position: relative;\n}\n\n/*\n * 采集用 video：**必须脱离文档流**。\n * 它只用来解码供合成器取帧，不该占据布局。scoped 失效时它会变成一个\n * 751×150 的块级元素，凭空把整页顶高 150px。\n */\n.sr-root .capture-video {\n  position: fixed;\n  top: 0;\n  left: 0;\n  width: 1px;\n  height: 1px;\n  opacity: 0.01;\n  pointer-events: none;\n  z-index: -1;\n}\n\n/* ---- 顶部栏 ---- */\n.sr-root .app-header {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n  height: 46px;\n  padding: 0 12px;\n  /* 与组件内一致：允许被压窄，否则定宽胶囊会把整棵树顶宽、挤掉右侧配置栏 */\n  min-width: 0;\n}\n.sr-root .tabs {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  /* 三个模式胶囊永不换行，优先保留完整模式名。 */\n  flex-wrap: nowrap;\n  min-width: 0;\n  overflow-x: auto;\n  scrollbar-width: none;\n}\n.sr-root .tabs::-webkit-scrollbar {\n  display: none;\n}\n.sr-root .tab {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 32px;\n  padding: 0 13px;\n  white-space: nowrap;\n}\n.sr-root .settings {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 32px;\n  margin-left: auto;\n  padding: 0 11px;\n  white-space: nowrap;\n}\n\n/* ---- 工作区：左内容 + 右配置，横向并排 ---- */\n.sr-root .sr-workspace {\n  display: flex;\n  flex-direction: row;\n  flex-wrap: nowrap;\n  align-items: stretch;\n  flex: 1 1 auto;\n  /* 下限是必须的：父级高度不确定时 flex:1 可能分配到 0，工作区就会塌掉 */\n  min-height: 320px;\n  /*\n   * 横向同理：`min-width:0` 让这一行可以被压缩到比内容更窄。\n   * 不加的话，左侧窗口列表里的长标题（`white-space:nowrap`，min-content 就是整条标题）\n   * 会通过 flex 项的默认 `min-width:auto` 把整行顶宽，右侧配置栏随之被挤出容器。\n   */\n  min-width: 0;\n}\n.sr-root .sr-content {\n  display: flex;\n  flex-direction: column;\n  /*\n   * `flex: 1 1 0%`（basis = 0）而不是 `1 1 auto`：\n   * auto 的基准是**内容宽度**，宿主容器宽度不确定时（宿主用 grid/auto 布局），\n   * 左侧内容会参与决定这一行有多宽 —— 窗口列表里的长标题能把右栏挤出去。\n   * 基准给 0 之后，左栏宽度**只由容器剩余空间决定，与内容无关**，\n   * 右栏那 268px 因此永远拿得到。\n   * `min-width: 0` 再解除 flex 项默认的 min-width:auto 下限。\n   */\n  flex: 1 1 0%;\n  min-width: 0;\n  min-height: 0;\n}\n.sr-root .settings-panel {\n  display: flex;\n  flex-direction: column;\n  flex: 0 0 auto;\n  width: 268px;\n  min-height: 0;\n}\n\n/* 配置栏内部：中间可滚动，底部操作区固定 */\n.sr-root .settings-panel .scroll {\n  display: flex;\n  flex-direction: column;\n  gap: 17px;\n  flex: 1 1 auto;\n  min-height: 0;\n  padding: 16px 18px;\n  overflow-y: auto;\n}\n.sr-root .settings-panel .actions {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: none;\n  padding: 12px 18px 15px;\n}\n.sr-root .settings-panel .actions .hint {\n  margin: 0;\n  white-space: nowrap;\n}\n.sr-root .settings-panel .actions .start {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 38px;\n  margin-left: auto;\n  padding: 0 18px;\n  white-space: nowrap;\n}\n\n/*\n * ---- 各模式的包裹层 ----\n * 这几层原本只写在各自组件的 scoped 块里，一旦失效就退化成 display:block：\n * 里面的 .frame 只有 min-height:220px 撑不出确定高度，而 .frame 内的\n * <video>/占位块按内容高度展开，整条链一路顶到 1000px 以上。\n */\n.sr-root .preview,\n.sr-root .region,\n.sr-root .result {\n  display: flex;\n  flex-direction: column;\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 0;\n}\n.sr-root .preview,\n.sr-root .region {\n  gap: 9px;\n}\n\n/* 结果页是「左预览 + 右信息」的横向布局 */\n.sr-root .result {\n  flex-direction: row;\n  gap: 16px;\n  padding: 16px 18px;\n}\n\n/* 预览框：吃掉包裹层的剩余高度，同时保住尺寸下限 */\n.sr-root .frame {\n  flex: 1 1 auto;\n  min-height: 220px;\n}\n.sr-root .region .stage,\n.sr-root .result .stage {\n  flex: 1 1 auto;\n  min-height: 240px;\n}\n\n/* 结果页的信息列不该被压缩 */\n.sr-root .result .meta {\n  flex: 0 0 auto;\n  min-width: 0;\n}\n\n/* ---- 窗口模式：左列表 + 右预览 ---- */\n/*\n * 列表给一个**固定宽度**，预览吃掉剩余空间。\n * 刻意不按内容撑开：窗口标题可以非常长（浏览器标题能到上百字符），\n * 让列表按内容定宽会把预览挤没（这正是「左边没固定宽、右边被挤出容器」的同款坑）。\n */\n.sr-root .sr-window-mode {\n  display: flex;\n  flex-direction: row;\n  align-items: stretch;\n  gap: 10px;\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 0;\n}\n\n/*\n * 注意选择器写成 `.sr-window-mode .window-list`（而非单独一个 class）：\n * 下面「窗口列表」那段有一条 `.sr-root .window-list { flex: 1 1 auto }`，\n * 与 `.sr-root .sr-window-list` **同优先级**且在其后 —— 单靠一个 class 会被它压掉，\n * 列表就又变成可伸长的、把预览挤没。这里用两级选择器提高优先级，稳定胜出。\n * （这也是为什么模板里不给 WindowList 挂 `sr-window-list`：光挂 class 不解决问题。）\n */\n.sr-root .sr-window-mode .window-list {\n  flex: 0 0 auto;\n  width: 268px;\n  min-width: 0;\n  /* 两栏并排时不该再占满高度，交给外层对齐 */\n  min-height: 0;\n}\n.sr-root .sr-window-preview {\n  flex: 1 1 auto;\n  min-width: 0;\n}\n\n/*\n * 窄窗（宿主最小宽度 680、减去配置栏后留给这里的更少）：\n * 列表再压窄一点，优先保证预览有可用面积。\n */\n@media (max-width: 900px) {\n.sr-root .sr-window-mode .window-list {\n    width: 216px;\n}\n}\n\n/* ---- 窗口列表：头部固定 + 列表滚动 ---- */\n.sr-root .window-list {\n  display: flex;\n  flex-direction: column;\n  flex: 1 1 auto;\n  min-width: 0;\n  min-height: 260px;\n  overflow: hidden;\n}\n.sr-root .window-list .head {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  flex: none;\n  padding: 8px 9px;\n}\n.sr-root .window-list .head .search {\n  flex: 1 1 auto;\n  min-width: 0;\n}\n.sr-root .window-list .body {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow-y: auto;\n}\n\n/* ---- 设置页：头部固定 + 内容滚动 ---- */\n.sr-root .settings-page {\n  display: flex;\n  flex-direction: column;\n  flex: 1 1 auto;\n  min-height: 0;\n}\n.sr-root .settings-page .page-head {\n  display: flex;\n  align-items: center;\n  flex: none;\n  padding: 13px 20px 10px;\n}\n.sr-root .settings-page .page-body {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  flex: 1 1 auto;\n  min-height: 0;\n  padding: 0 20px 18px;\n  overflow-y: auto;\n}\n\n/* ---- 录制中：整窗收缩为一条控制条 ---- */\n.sr-root .recording-shell {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex: 1 1 auto;\n  min-height: 0;\n  padding: 10px 12px;\n}\n\n/*\n * 置顶控制器窗口：整页**只有一个控制条**，其余全透明。\n *\n * 宿主开的是 transparent + frame:false 的窗口，所以这里必须把根节点与 html/body\n * 的底色、内边距、最小高度全部清掉 —— 留任何一块底板，用户都会在桌面上看到\n * 一个方块（透明窗里的空白区域是看得见的，不是隐形的）。\n * 骨架契约块里 `.sr-root` 有 min-height:480px 与 flex 布局，那是给主界面用的，\n * 这里必须显式覆盖，否则控制条会被顶在一个 480px 高的透明窗里。\n */\n.sr-root[data-stage='float'] {\n  display: block;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  max-width: none;\n  background: transparent;\n  overflow: hidden;\n}\n.sr-root[data-stage='float'] .float-control {\n  width: 100%;\n  height: 100%;\n}\n\n/*\n * 图标基元（UiIcon 的根 <svg>）。\n * scoped 失效时 svg 会退回浏览器默认尺寸 300×150（实测把所在行撑到 483px 高），\n * 连带把预览、说明文字、底部按钮全部顶出视口。这里补上尺寸与不收缩，\n * 保证「图标坏掉」最多是变大小，而不会破坏骨架。\n */\n.sr-root .ui-icon {\n  display: block;\n  width: 1em;\n  height: 1em;\n  flex: none;\n}\n\n/*\n * ---- 录像控制器（骨架契约）----\n *\n * 为什么它必须有一份非 scoped 的兜底：置顶控制器窗口里**只有这一条东西**。\n * 实测（`.tools/_probe-noscope2.mjs` 的做法：挂载后再抹掉 data-v-*）scoped 一旦失效，\n * 这条控制条会退化成 `display:block` + 透明底 + 无圆角的一根隐形条：\n *   display:block / border-radius:0 / background:transparent / backdrop:none\n * 主界面出这个问题时用户还能看出「布局塌了」，而这里用户看到的是**桌面上什么都没有**——\n * 既不知道在录，也点不到「结束」，只能去按 F10。所以骨架层必须兜住：\n * 布局（横排、高度、圆角、材质）与按钮的可点性都写死在这里，与 scoped 无关。\n */\n.sr-root .rec-bar {\n  display: flex;\n  flex-direction: row;\n  align-items: center;\n  gap: 10px;\n  box-sizing: border-box;\n  height: 52px;\n  padding: 0 12px 0 14px;\n  border-radius: 999px;\n  background: rgba(28, 30, 34, 0.86);\n  color: #ffffff;\n  overflow: hidden;\n}\n\n/* 置顶形态撑满窗口；窗口本身就是那个小窗，不该有内外边距。 */\n.sr-root[data-stage='float'] .rec-bar {\n  width: 100%;\n  height: 100%;\n}\n.sr-root .rec-bar .pulse {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 18px;\n  height: 18px;\n  flex: none;\n}\n.sr-root .rec-bar .core {\n  width: 9px;\n  height: 9px;\n  border-radius: 50%;\n  background: #ff453a;\n}\n.sr-root .rec-bar .ring {\n  position: absolute;\n  inset: 0;\n  border: 2px solid #ff453a;\n  border-radius: 50%;\n}\n.sr-root .rec-bar .clock {\n  flex: none;\n  font-size: 17px;\n  font-weight: 600;\n  line-height: 1;\n  font-variant-numeric: tabular-nums;\n}\n.sr-root .rec-bar .size {\n  flex: none;\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n  opacity: 0.62;\n}\n.sr-root .rec-bar .sep {\n  width: 1px;\n  height: 18px;\n  flex: none;\n  background: rgba(255, 255, 255, 0.16);\n}\n.sr-root .rec-bar .mode {\n  flex: none;\n  padding: 3px 9px;\n  border-radius: 999px;\n  background: rgba(255, 255, 255, 0.14);\n  font-size: 11.5px;\n  white-space: nowrap;\n}\n.sr-root .rec-bar .hint,\n.sr-root .rec-bar .offline {\n  margin-left: auto;\n  flex: none;\n  font-size: 11.5px;\n  white-space: nowrap;\n  opacity: 0.66;\n}\n\n/* 结束按钮：scoped 失效时最容易「点不到」的就是它，所以尺寸与配色都兜死。 */\n.sr-root .rec-bar .stop {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  flex: none;\n  height: 34px;\n  padding: 0 14px;\n  border: 0;\n  border-radius: 999px;\n  background: #ff453a;\n  color: #ffffff;\n  font-size: 13px;\n  font-weight: 600;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.sr-root .rec-bar .stop-icon {\n  font-size: 12px;\n}\n\n/* 窄窗降级：与组件内规则一致的非 scoped 版，省掉非必要信息。 */\n@media (max-width: 700px) {\n.sr-root .rec-bar .size,\n  .sr-root .rec-bar .sep,\n  .sr-root .rec-bar .hint {\n    display: none;\n}\n}\n\n/* 减弱透明：材质做实心（与组件内规则一致的非 scoped 版）。 */\n@media (prefers-reduced-transparency: reduce) {\n.sr-root .rec-bar {\n    background: #1c1e22;\n}\n}\n\n/* 勾选项保持横排，否则复选框/图标/文字会各占一行 */\n.sr-root .ui-check {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n}\n.sr-root .ui-check .box {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 15px;\n  height: 15px;\n  flex: none;\n}\n\n/*\n * 倒计时遮罩铺满整个插件窗口。\n *\n * 它现在是 `.sr-root` 的直接子元素（不再是内容区里的那块），所以这里只需确认\n * 定位与层级：scoped 失效时也不能退化成文档流里的一个块（那会把整页顶高）。\n */\n.sr-root .countdown {\n  position: absolute;\n  inset: 0;\n  z-index: 20;\n}\n\n/* ---- 窄窗适配（与组件内规则保持一致的非 scoped 版） ---- */\n@media (max-width: 760px) {\n.sr-root .result {\n    flex-direction: column;\n}\n}\n@media (max-width: 700px) {\n.sr-root .settings-panel {\n    width: 218px;\n}\n.sr-root .settings-panel .scroll {\n    padding: 13px;\n    gap: 14px;\n}\n.sr-root .settings-panel .actions {\n    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;\n    padding: 11px 13px 13px;\n}\n.sr-root .settings-panel .actions .start {\n    margin-left: 0;\n}\n.sr-root .settings-label {\n    display: none;\n}\n}\n"
}

const VueRuntime = window.Vue;
if (!VueRuntime) throw new Error("未找到 window.Vue，请通过 ToolZen 客户端加载插件");
VueRuntime.BaseTransition;
VueRuntime.BaseTransitionPropsValidators;
VueRuntime.Comment;
VueRuntime.DeprecationTypes;
VueRuntime.EffectScope;
VueRuntime.ErrorCodes;
VueRuntime.ErrorTypeStrings;
const Fragment = VueRuntime.Fragment;
VueRuntime.KeepAlive;
VueRuntime.ReactiveEffect;
VueRuntime.Static;
VueRuntime.Suspense;
VueRuntime.Teleport;
VueRuntime.Text;
VueRuntime.TrackOpTypes;
VueRuntime.Transition;
VueRuntime.TransitionGroup;
VueRuntime.TriggerOpTypes;
VueRuntime.VueElement;
VueRuntime.__esModule;
VueRuntime.assertNumber;
VueRuntime.callWithAsyncErrorHandling;
VueRuntime.callWithErrorHandling;
VueRuntime.camelize;
VueRuntime.capitalize;
VueRuntime.cloneVNode;
VueRuntime.compatUtils;
VueRuntime.compile;
const computed = VueRuntime.computed;
VueRuntime.createApp;
const createBlock = VueRuntime.createBlock;
const createCommentVNode = VueRuntime.createCommentVNode;
const createElementBlock = VueRuntime.createElementBlock;
const createElementVNode = VueRuntime.createElementVNode;
VueRuntime.createHydrationRenderer;
VueRuntime.createPropsRestProxy;
VueRuntime.createRenderer;
VueRuntime.createSSRApp;
VueRuntime.createSlots;
const createStaticVNode = VueRuntime.createStaticVNode;
const createTextVNode = VueRuntime.createTextVNode;
const createVNode = VueRuntime.createVNode;
VueRuntime.customRef;
VueRuntime.defineAsyncComponent;
VueRuntime.defineComponent;
VueRuntime.defineCustomElement;
VueRuntime.defineEmits;
VueRuntime.defineExpose;
VueRuntime.defineModel;
VueRuntime.defineOptions;
VueRuntime.defineProps;
VueRuntime.defineSSRCustomElement;
VueRuntime.defineSlots;
VueRuntime.devtools;
VueRuntime.effect;
VueRuntime.effectScope;
VueRuntime.getCurrentInstance;
VueRuntime.getCurrentScope;
VueRuntime.getCurrentWatcher;
VueRuntime.getTransitionRawChildren;
VueRuntime.guardReactiveProps;
VueRuntime.h;
VueRuntime.handleError;
VueRuntime.hasInjectionContext;
VueRuntime.hydrate;
VueRuntime.hydrateOnIdle;
VueRuntime.hydrateOnInteraction;
VueRuntime.hydrateOnMediaQuery;
VueRuntime.hydrateOnVisible;
VueRuntime.initCustomFormatter;
VueRuntime.initDirectivesForSSR;
VueRuntime.inject;
VueRuntime.isMemoSame;
VueRuntime.isProxy;
VueRuntime.isReactive;
VueRuntime.isReadonly;
VueRuntime.isRef;
VueRuntime.isRuntimeOnly;
VueRuntime.isShallow;
VueRuntime.isVNode;
VueRuntime.markRaw;
VueRuntime.mergeDefaults;
VueRuntime.mergeModels;
VueRuntime.mergeProps;
VueRuntime.nextTick;
VueRuntime.nodeOps;
const normalizeClass = VueRuntime.normalizeClass;
VueRuntime.normalizeProps;
const normalizeStyle = VueRuntime.normalizeStyle;
VueRuntime.onActivated;
VueRuntime.onBeforeMount;
const onBeforeUnmount = VueRuntime.onBeforeUnmount;
VueRuntime.onBeforeUpdate;
VueRuntime.onDeactivated;
VueRuntime.onErrorCaptured;
const onMounted = VueRuntime.onMounted;
VueRuntime.onRenderTracked;
VueRuntime.onRenderTriggered;
VueRuntime.onScopeDispose;
VueRuntime.onServerPrefetch;
VueRuntime.onUnmounted;
VueRuntime.onUpdated;
VueRuntime.onWatcherCleanup;
const openBlock = VueRuntime.openBlock;
VueRuntime.patchProp;
VueRuntime.popScopeId;
VueRuntime.provide;
VueRuntime.proxyRefs;
VueRuntime.pushScopeId;
VueRuntime.queuePostFlushCb;
const reactive = VueRuntime.reactive;
VueRuntime.readonly;
const ref = VueRuntime.ref;
VueRuntime.registerRuntimeCompiler;
VueRuntime.render;
const renderList = VueRuntime.renderList;
VueRuntime.renderSlot;
VueRuntime.resolveComponent;
VueRuntime.resolveDirective;
VueRuntime.resolveDynamicComponent;
VueRuntime.resolveFilter;
VueRuntime.resolveTransitionHooks;
VueRuntime.setBlockTracking;
VueRuntime.setDevtoolsHook;
VueRuntime.setTransitionHooks;
VueRuntime.shallowReactive;
VueRuntime.shallowReadonly;
const shallowRef = VueRuntime.shallowRef;
VueRuntime.ssrContextKey;
VueRuntime.ssrUtils;
VueRuntime.stop;
const toDisplayString = VueRuntime.toDisplayString;
VueRuntime.toHandlerKey;
VueRuntime.toHandlers;
VueRuntime.toRaw;
VueRuntime.toRef;
VueRuntime.toRefs;
VueRuntime.toValue;
VueRuntime.transformVNodeArgs;
VueRuntime.triggerRef;
const unref = VueRuntime.unref;
VueRuntime.useAttrs;
VueRuntime.useCssModule;
VueRuntime.useCssVars;
VueRuntime.useHost;
VueRuntime.useId;
VueRuntime.useModel;
VueRuntime.useSSRContext;
VueRuntime.useShadowRoot;
VueRuntime.useSlots;
VueRuntime.useTemplateRef;
VueRuntime.useTransitionState;
VueRuntime.vModelCheckbox;
VueRuntime.vModelDynamic;
VueRuntime.vModelRadio;
VueRuntime.vModelSelect;
const vModelText = VueRuntime.vModelText;
VueRuntime.vShow;
VueRuntime.version;
VueRuntime.warn;
const watch = VueRuntime.watch;
VueRuntime.watchEffect;
VueRuntime.watchPostEffect;
VueRuntime.watchSyncEffect;
VueRuntime.withAsyncContext;
VueRuntime.withCtx;
VueRuntime.withDefaults;
const withDirectives = VueRuntime.withDirectives;
VueRuntime.withKeys;
VueRuntime.withMemo;
const withModifiers = VueRuntime.withModifiers;
VueRuntime.withScopeId;
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _hoisted_1$e = ["stroke-width"];
const _hoisted_2$e = {
  key: 4,
  d: "M7.5 5.2 18.6 12 7.5 18.8z",
  fill: "currentColor",
  stroke: "none"
};
const _hoisted_3$e = {
  key: 5,
  x: "6.5",
  y: "6.5",
  width: "11",
  height: "11",
  rx: "2",
  fill: "currentColor",
  stroke: "none"
};
const _hoisted_4$d = {
  key: 8,
  d: "M6.2 3.4 18 12.6l-5 .9 2.9 5.5-2.4 1.2-2.8-5.5-3.5 3.4z"
};
const _hoisted_5$c = {
  key: 11,
  d: "M4.8 12.6 9.6 17.4 19.2 6.8"
};
const _hoisted_6$b = {
  key: 12,
  d: "M6 6l12 12M18 6 6 18"
};
const _hoisted_7$b = {
  key: 15,
  d: "M3 7.2A2.2 2.2 0 0 1 5.2 5h3.4l2 2.4h8.2A2.2 2.2 0 0 1 21 9.6v8.2A2.2 2.2 0 0 1 18.8 20H5.2A2.2 2.2 0 0 1 3 17.8z"
};
const _hoisted_8$8 = {
  key: 19,
  d: "M12 3.4l2.1 5.3 5.3 2.1-5.3 2.1L12 18.2l-2.1-5.3L4.6 10.8l5.3-2.1z"
};
const _sfc_main$e = /* @__PURE__ */ Object.assign({ name: "UiIcon" }, {
  __name: "UiIcon",
  props: {
    /** 图标名称。 */
    name: { type: String, required: true },
    /** 线宽，跟随字号时可传 1.6。 */
    stroke: { type: [Number, String], default: 1.7 }
  },
  setup(__props) {
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("svg", {
        class: "ui-icon",
        viewBox: "0 0 24 24",
        fill: "none",
        "stroke-width": __props.stroke,
        stroke: "currentColor",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true"
      }, [
        __props.name === "monitor" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
          _cache[0] || (_cache[0] = createElementVNode("rect", {
            x: "2.5",
            y: "4",
            width: "19",
            height: "13",
            rx: "2"
          }, null, -1)),
          _cache[1] || (_cache[1] = createElementVNode("path", { d: "M9 20.5h6M12 17v3.5" }, null, -1))
        ], 64)) : __props.name === "window" ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
          _cache[2] || (_cache[2] = createElementVNode("rect", {
            x: "2.5",
            y: "4",
            width: "19",
            height: "16",
            rx: "2"
          }, null, -1)),
          _cache[3] || (_cache[3] = createElementVNode("path", { d: "M2.5 8.5h19" }, null, -1)),
          _cache[4] || (_cache[4] = createElementVNode("path", { d: "M5.5 6.2h.01M8 6.2h.01" }, null, -1))
        ], 64)) : __props.name === "region" ? (openBlock(), createElementBlock(Fragment, { key: 2 }, [
          _cache[5] || (_cache[5] = createStaticVNode('<path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8" data-v-31f2212c></path><path d="M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8" data-v-31f2212c></path><path d="M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16" data-v-31f2212c></path><path d="M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16" data-v-31f2212c></path><path d="M12 9.5v5M9.5 12h5" data-v-31f2212c></path>', 5))
        ], 64)) : __props.name === "gear" ? (openBlock(), createElementBlock(Fragment, { key: 3 }, [
          _cache[6] || (_cache[6] = createElementVNode("circle", {
            cx: "12",
            cy: "12",
            r: "3.1"
          }, null, -1)),
          _cache[7] || (_cache[7] = createElementVNode("path", { d: "M19.4 14.5a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.11a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.11A1.7 1.7 0 0 0 4.67 9.6a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.11a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.11a1.7 1.7 0 0 0-1.49 1.03z" }, null, -1))
        ], 64)) : __props.name === "play" ? (openBlock(), createElementBlock("path", _hoisted_2$e)) : __props.name === "stop" ? (openBlock(), createElementBlock("rect", _hoisted_3$e)) : __props.name === "speaker" ? (openBlock(), createElementBlock(Fragment, { key: 6 }, [
          _cache[8] || (_cache[8] = createElementVNode("path", { d: "M11 5.2 6.8 8.7H3.6v6.6h3.2L11 18.8z" }, null, -1)),
          _cache[9] || (_cache[9] = createElementVNode("path", { d: "M15 9.4a3.6 3.6 0 0 1 0 5.2" }, null, -1)),
          _cache[10] || (_cache[10] = createElementVNode("path", { d: "M17.8 6.6a7.4 7.4 0 0 1 0 10.8" }, null, -1))
        ], 64)) : __props.name === "mic" ? (openBlock(), createElementBlock(Fragment, { key: 7 }, [
          _cache[11] || (_cache[11] = createElementVNode("rect", {
            x: "9.2",
            y: "2.8",
            width: "5.6",
            height: "10.4",
            rx: "2.8"
          }, null, -1)),
          _cache[12] || (_cache[12] = createElementVNode("path", { d: "M5.6 11.4a6.4 6.4 0 0 0 12.8 0" }, null, -1)),
          _cache[13] || (_cache[13] = createElementVNode("path", { d: "M12 17.8V21M8.8 21h6.4" }, null, -1))
        ], 64)) : __props.name === "pointer" ? (openBlock(), createElementBlock("path", _hoisted_4$d)) : __props.name === "click" ? (openBlock(), createElementBlock(Fragment, { key: 9 }, [
          _cache[14] || (_cache[14] = createElementVNode("path", { d: "M9 8.6 19.4 16l-4.1.8 2.3 4.4-1.9 1-2.3-4.4-2.9 2.8z" }, null, -1)),
          _cache[15] || (_cache[15] = createElementVNode("path", { d: "M5.4 4.6 4.4 3M10.4 3.4V2M3.4 10.4H2M6 6 3.8 3.8" }, null, -1))
        ], 64)) : __props.name === "keyboard" ? (openBlock(), createElementBlock(Fragment, { key: 10 }, [
          _cache[16] || (_cache[16] = createElementVNode("rect", {
            x: "2.4",
            y: "5.6",
            width: "19.2",
            height: "12.8",
            rx: "2.4"
          }, null, -1)),
          _cache[17] || (_cache[17] = createElementVNode("path", { d: "M6.4 9.4h.01M9.6 9.4h.01M12.8 9.4h.01M16 9.4h.01M6.4 12.8h.01M9.6 12.8h.01M12.8 12.8h.01M16 12.8h.01" }, null, -1)),
          _cache[18] || (_cache[18] = createElementVNode("path", { d: "M8.6 16h6.8" }, null, -1))
        ], 64)) : __props.name === "check" ? (openBlock(), createElementBlock("path", _hoisted_5$c)) : __props.name === "close" ? (openBlock(), createElementBlock("path", _hoisted_6$b)) : __props.name === "camcorder" ? (openBlock(), createElementBlock(Fragment, { key: 13 }, [
          _cache[19] || (_cache[19] = createElementVNode("rect", {
            x: "2.4",
            y: "6.4",
            width: "12.8",
            height: "11.2",
            rx: "2.4"
          }, null, -1)),
          _cache[20] || (_cache[20] = createElementVNode("path", { d: "M15.2 11 21.6 7.4v9.2L15.2 13z" }, null, -1))
        ], 64)) : __props.name === "refresh" ? (openBlock(), createElementBlock(Fragment, { key: 14 }, [
          _cache[21] || (_cache[21] = createElementVNode("path", { d: "M20.4 11.2a8.4 8.4 0 1 0-.7 4.4" }, null, -1)),
          _cache[22] || (_cache[22] = createElementVNode("path", { d: "M20.4 4.6v6.6h-6.6" }, null, -1))
        ], 64)) : __props.name === "folder" ? (openBlock(), createElementBlock("path", _hoisted_7$b)) : __props.name === "copy" ? (openBlock(), createElementBlock(Fragment, { key: 16 }, [
          _cache[23] || (_cache[23] = createElementVNode("rect", {
            x: "8.4",
            y: "8.4",
            width: "11.6",
            height: "11.6",
            rx: "2.2"
          }, null, -1)),
          _cache[24] || (_cache[24] = createElementVNode("path", { d: "M15.6 8.4V6.2A2.2 2.2 0 0 0 13.4 4H6.2A2.2 2.2 0 0 0 4 6.2v7.2a2.2 2.2 0 0 0 2.2 2.2h2.2" }, null, -1))
        ], 64)) : __props.name === "alert" ? (openBlock(), createElementBlock(Fragment, { key: 17 }, [
          _cache[25] || (_cache[25] = createElementVNode("circle", {
            cx: "12",
            cy: "12",
            r: "9"
          }, null, -1)),
          _cache[26] || (_cache[26] = createElementVNode("path", { d: "M12 7.6v5.2M12 16.4h.01" }, null, -1))
        ], 64)) : __props.name === "info" ? (openBlock(), createElementBlock(Fragment, { key: 18 }, [
          _cache[27] || (_cache[27] = createElementVNode("circle", {
            cx: "12",
            cy: "12",
            r: "9"
          }, null, -1)),
          _cache[28] || (_cache[28] = createElementVNode("path", { d: "M12 16.4v-5.2M12 7.6h.01" }, null, -1))
        ], 64)) : __props.name === "sparkle" ? (openBlock(), createElementBlock("path", _hoisted_8$8)) : createCommentVNode("", true)
      ], 8, _hoisted_1$e);
    };
  }
});
const UiIcon = /* @__PURE__ */ _export_sfc(_sfc_main$e, [["__scopeId", "data-v-31f2212c"]]);
const _hoisted_1$d = {
  class: "tabs",
  role: "tablist",
  "aria-label": "录制模式"
};
const _hoisted_2$d = ["aria-selected", "disabled", "onClick"];
const _hoisted_3$d = { class: "tab-label" };
const _hoisted_4$c = ["aria-pressed", "disabled"];
const _sfc_main$d = /* @__PURE__ */ Object.assign({ name: "AppHeader" }, {
  __name: "AppHeader",
  props: {
    /** 当前模式。 */
    mode: { type: String, required: true },
    /** 设置页是否打开。 */
    settingsOpen: { type: Boolean, default: false },
    /**
     * 是否禁用整个顶栏（Tab 与设置都点不动）。
     *
     * 结果页要用：录像已经录完，此刻切模式**不会**换掉界面（结果面板由 `stage` 决定），
     * 用户会看到「Tab 高亮了、界面还是结果页」这种自相矛盾的状态。
     * 所以结果页上直接禁用，而不是让它切了却没反应。
     */
    disabled: { type: Boolean, default: false }
  },
  emits: ["update:mode", "open-settings"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const TABS = [
      { value: "fullscreen", label: "全屏录制", icon: "monitor" },
      { value: "window", label: "窗口录制", icon: "window" },
      { value: "region", label: "区域录制", icon: "region" }
    ];
    function pickTab(value) {
      if (props.disabled) return;
      if (value === props.mode && !props.settingsOpen) return;
      emit("update:mode", value);
    }
    function openSettings() {
      if (props.disabled) return;
      emit("open-settings");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("header", {
        class: normalizeClass(["app-header", { "is-locked": __props.disabled }])
      }, [
        createElementVNode("nav", _hoisted_1$d, [
          (openBlock(), createElementBlock(Fragment, null, renderList(TABS, (tab) => {
            return createElementVNode("button", {
              key: tab.value,
              type: "button",
              class: normalizeClass(["tab", { "is-active": __props.mode === tab.value && !__props.settingsOpen }]),
              role: "tab",
              "aria-selected": __props.mode === tab.value && !__props.settingsOpen ? "true" : "false",
              disabled: __props.disabled,
              onClick: ($event) => pickTab(tab.value)
            }, [
              createVNode(UiIcon, {
                name: tab.icon,
                class: "tab-icon"
              }, null, 8, ["name"]),
              createElementVNode("span", _hoisted_3$d, toDisplayString(tab.label), 1)
            ], 10, _hoisted_2$d);
          }), 64))
        ]),
        createElementVNode("button", {
          type: "button",
          class: normalizeClass(["settings", { "is-active": __props.settingsOpen }]),
          "aria-pressed": __props.settingsOpen ? "true" : "false",
          disabled: __props.disabled,
          title: "设置",
          onClick: openSettings
        }, [
          createVNode(UiIcon, {
            name: "gear",
            class: "settings-icon"
          }),
          _cache[0] || (_cache[0] = createElementVNode("span", { class: "settings-label" }, "设置", -1))
        ], 10, _hoisted_4$c)
      ], 2);
    };
  }
});
const AppHeader = /* @__PURE__ */ _export_sfc(_sfc_main$d, [["__scopeId", "data-v-5df47313"]]);
const _hoisted_1$c = ["aria-checked", "disabled"];
const _hoisted_2$c = { class: "box" };
const _hoisted_3$c = {
  key: 1,
  class: "text"
};
const _sfc_main$c = /* @__PURE__ */ Object.assign({ name: "UiCheck" }, {
  __name: "UiCheck",
  props: {
    /** 是否选中。 */
    modelValue: { type: Boolean, default: false },
    /** 显示文案。 */
    label: { type: String, default: "" },
    /** 文案左侧的图标名。 */
    icon: { type: String, default: "" },
    /** 是否禁用。 */
    disabled: { type: Boolean, default: false }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    function toggle() {
      if (props.disabled) return;
      emit("update:modelValue", !props.modelValue);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("button", {
        type: "button",
        class: normalizeClass(["ui-check", { "is-on": __props.modelValue, "is-disabled": __props.disabled }]),
        role: "checkbox",
        "aria-checked": __props.modelValue ? "true" : "false",
        disabled: __props.disabled,
        onClick: toggle
      }, [
        createElementVNode("span", _hoisted_2$c, [
          __props.modelValue ? (openBlock(), createBlock(UiIcon, {
            key: 0,
            name: "check",
            stroke: 3.4,
            class: "tick"
          })) : createCommentVNode("", true)
        ]),
        __props.icon ? (openBlock(), createBlock(UiIcon, {
          key: 0,
          name: __props.icon,
          class: "glyph"
        }, null, 8, ["name"])) : createCommentVNode("", true),
        __props.label ? (openBlock(), createElementBlock("span", _hoisted_3$c, toDisplayString(__props.label), 1)) : createCommentVNode("", true)
      ], 10, _hoisted_1$c);
    };
  }
});
const UiCheck = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["__scopeId", "data-v-f4f5ba7d"]]);
const FULL_OPS = ["pointer", "click", "key"];
const WINDOW_OPS = ["pointer"];
function defaultPrefs() {
  return {
    mode: "fullscreen",
    countdown: 3,
    // 声音默认都不勾选。
    audio: { speaker: false, microphone: false },
    // 操作默认全选。
    ops: { pointer: true, click: true, key: true },
    fps: 30,
    quality: "high",
    rememberPath: true,
    /*
     * 结束录制后自动保存。
     *
     * 默认**开**：录屏这类工具的心智是「录完就该有文件」，让用户每次再点一次
     * 「保存录像」是多余的。而且结果页仍然保留手动「另存为」，没有把退路堵死。
     */
    autoSave: true,
    /**
     * 自动保存的目标目录（用户在设置里选的绝对路径）。
     *
     * 空串表示「还没选过」——那时优先用宿主给的系统视频目录；宿主也没给
     * （见 bridge.hasStandardPaths）就退回保存对话框，不会静默丢文件。
     */
    saveDir: ""
  };
}
function opsForMode(mode) {
  return mode === "window" ? WINDOW_OPS : FULL_OPS;
}
function modeHasCountdown() {
  return true;
}
const COUNTDOWN_OPTIONS = [3, 4, 5, 6, 7, 8, 9];
const QUALITY_OPTIONS = [
  { value: "low", label: "流畅", bitrate: 25e5 },
  { value: "medium", label: "标准", bitrate: 5e6 },
  { value: "high", label: "高清", bitrate: 8e6 }
];
function normalizePrefs(raw) {
  const base = defaultPrefs();
  if (!raw || typeof raw !== "object") return base;
  const countdown = Number(raw.countdown);
  const fps = Number(raw.fps);
  return {
    mode: ["fullscreen", "window", "region"].includes(raw.mode) ? raw.mode : base.mode,
    countdown: COUNTDOWN_OPTIONS.includes(countdown) ? countdown : base.countdown,
    audio: {
      speaker: Boolean(raw.audio && raw.audio.speaker),
      microphone: Boolean(raw.audio && raw.audio.microphone)
    },
    ops: {
      pointer: raw.ops && typeof raw.ops.pointer === "boolean" ? raw.ops.pointer : base.ops.pointer,
      click: raw.ops && typeof raw.ops.click === "boolean" ? raw.ops.click : base.ops.click,
      key: raw.ops && typeof raw.ops.key === "boolean" ? raw.ops.key : base.ops.key
    },
    fps: [24, 30, 60].includes(fps) ? fps : base.fps,
    quality: QUALITY_OPTIONS.some((item) => item.value === raw.quality) ? raw.quality : base.quality,
    rememberPath: raw.rememberPath === void 0 ? base.rememberPath : Boolean(raw.rememberPath),
    autoSave: raw.autoSave === void 0 ? base.autoSave : Boolean(raw.autoSave),
    // 目录只收绝对路径：相对路径的含义随进程工作目录变化，存下来没有意义。
    saveDir: typeof raw.saveDir === "string" && isAbsolutePath(raw.saveDir) ? raw.saveDir.trim() : base.saveDir
  };
}
function isAbsolutePath(value) {
  const path = String(value || "").trim();
  if (!path) return false;
  if (path.startsWith("/")) return true;
  if (/^[a-zA-Z]:[\\/]/.test(path)) return true;
  if (path.startsWith("\\\\")) return true;
  return false;
}
function bitrateFor(quality) {
  const found = QUALITY_OPTIONS.find((item) => item.value === quality);
  return found ? found.bitrate : 8e6;
}
const _hoisted_1$b = { class: "settings-panel" };
const _hoisted_2$b = { class: "scroll" };
const _hoisted_3$b = {
  key: 0,
  class: "group"
};
const _hoisted_4$b = { class: "chips" };
const _hoisted_5$b = ["disabled", "onClick"];
const _hoisted_6$a = { class: "group" };
const _hoisted_7$a = { class: "options" };
const _hoisted_8$7 = { class: "group" };
const _hoisted_9$6 = { class: "options" };
const _hoisted_10$6 = { class: "group" };
const _hoisted_11$5 = { class: "chips" };
const _hoisted_12$4 = ["disabled", "onClick"];
const _hoisted_13$4 = {
  key: 1,
  class: "notice"
};
const _hoisted_14$4 = { class: "actions" };
const _hoisted_15$4 = ["disabled"];
const _sfc_main$b = /* @__PURE__ */ Object.assign({ name: "SettingsPanel" }, {
  __name: "SettingsPanel",
  props: {
    /** 当前模式。 */
    mode: { type: String, required: true },
    /** 当前偏好。 */
    prefs: { type: Object, required: true },
    /** 是否正在准备录制（禁用交互）。 */
    busy: { type: Boolean, default: false },
    /** 是否具备录制能力。 */
    canRecord: { type: Boolean, default: true },
    /** 是否具备窗口枚举能力。 */
    canPickWindow: { type: Boolean, default: true }
  },
  emits: ["update:countdown", "update:audio", "update:ops", "update:quality", "start"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const showCountdown = computed(() => modeHasCountdown(props.mode));
    const ops = computed(() => opsForMode(props.mode));
    const OP_META = {
      pointer: { label: "鼠标指针", icon: "pointer" },
      click: { label: "点击", icon: "click" },
      key: { label: "按键", icon: "keyboard" }
    };
    function toggleOp(key) {
      emit("update:ops", { ...props.prefs.ops, [key]: !props.prefs.ops[key] });
    }
    function toggleAudio(key) {
      emit("update:audio", { ...props.prefs.audio, [key]: !props.prefs.audio[key] });
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("aside", _hoisted_1$b, [
        createElementVNode("div", _hoisted_2$b, [
          showCountdown.value ? (openBlock(), createElementBlock("section", _hoisted_3$b, [
            _cache[3] || (_cache[3] = createElementVNode("h3", { class: "group-title" }, "录屏倒计时", -1)),
            createElementVNode("div", _hoisted_4$b, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(unref(COUNTDOWN_OPTIONS), (second) => {
                return openBlock(), createElementBlock("button", {
                  key: second,
                  type: "button",
                  class: normalizeClass(["chip", { "is-on": __props.prefs.countdown === second }]),
                  disabled: __props.busy,
                  onClick: ($event) => emit("update:countdown", second)
                }, toDisplayString(second) + " 秒 ", 11, _hoisted_5$b);
              }), 128))
            ])
          ])) : createCommentVNode("", true),
          createElementVNode("section", _hoisted_6$a, [
            _cache[4] || (_cache[4] = createElementVNode("h3", { class: "group-title" }, "声音录制", -1)),
            createElementVNode("div", _hoisted_7$a, [
              createVNode(UiCheck, {
                "model-value": __props.prefs.audio.speaker,
                label: "扬声器",
                icon: "speaker",
                disabled: __props.busy,
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => toggleAudio("speaker"))
              }, null, 8, ["model-value", "disabled"]),
              createVNode(UiCheck, {
                "model-value": __props.prefs.audio.microphone,
                label: "麦克风",
                icon: "mic",
                disabled: __props.busy,
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => toggleAudio("microphone"))
              }, null, 8, ["model-value", "disabled"])
            ])
          ]),
          createElementVNode("section", _hoisted_8$7, [
            _cache[5] || (_cache[5] = createElementVNode("h3", { class: "group-title" }, "操作录制", -1)),
            createElementVNode("div", _hoisted_9$6, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(ops.value, (key) => {
                return openBlock(), createBlock(UiCheck, {
                  key,
                  "model-value": __props.prefs.ops[key],
                  label: OP_META[key].label,
                  icon: OP_META[key].icon,
                  disabled: __props.busy,
                  "onUpdate:modelValue": ($event) => toggleOp(key)
                }, null, 8, ["model-value", "label", "icon", "disabled", "onUpdate:modelValue"]);
              }), 128))
            ])
          ]),
          createElementVNode("section", _hoisted_10$6, [
            _cache[6] || (_cache[6] = createElementVNode("h3", { class: "group-title" }, "录制画质", -1)),
            createElementVNode("div", _hoisted_11$5, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(unref(QUALITY_OPTIONS), (item) => {
                return openBlock(), createElementBlock("button", {
                  key: item.value,
                  type: "button",
                  class: normalizeClass(["chip", { "is-on": __props.prefs.quality === item.value }]),
                  disabled: __props.busy,
                  onClick: ($event) => emit("update:quality", item.value)
                }, toDisplayString(item.label), 11, _hoisted_12$4);
              }), 128))
            ])
          ]),
          __props.mode === "window" && !__props.canPickWindow ? (openBlock(), createElementBlock("p", _hoisted_13$4, [
            createVNode(UiIcon, {
              name: "alert",
              class: "notice-icon"
            }),
            _cache[7] || (_cache[7] = createElementVNode("span", null, "当前宿主未开放窗口枚举能力，无法选择具体窗口。可先用「全屏录制」。", -1))
          ])) : createCommentVNode("", true)
        ]),
        createElementVNode("footer", _hoisted_14$4, [
          _cache[8] || (_cache[8] = createElementVNode("p", { class: "hint" }, "按 F10 结束录制", -1)),
          createElementVNode("button", {
            type: "button",
            class: "start",
            disabled: __props.busy || !__props.canRecord,
            onClick: _cache[2] || (_cache[2] = ($event) => emit("start"))
          }, [
            createVNode(UiIcon, {
              name: "play",
              class: "start-icon"
            }),
            createElementVNode("span", null, toDisplayString(__props.busy ? "准备中…" : "开始录制"), 1)
          ], 8, _hoisted_15$4)
        ])
      ]);
    };
  }
});
const SettingsPanel = /* @__PURE__ */ _export_sfc(_sfc_main$b, [["__scopeId", "data-v-5d28635c"]]);
const PLATFORM_VIDEO_DIRS = {
  win32: { names: ["Videos"], label: "视频", folder: "录屏" },
  darwin: { names: ["Movies", "Videos"], label: "影片", folder: "录屏" },
  linux: { names: ["Videos", "视频"], label: "视频", folder: "录屏" },
  default: { names: ["Videos"], label: "视频", folder: "录屏" }
};
function platformVideoDir(platform) {
  const key = String(platform || "").toLowerCase();
  if (key.startsWith("win")) return PLATFORM_VIDEO_DIRS.win32;
  if (key.startsWith("mac") || key === "darwin") return PLATFORM_VIDEO_DIRS.darwin;
  if (key.startsWith("linux")) return PLATFORM_VIDEO_DIRS.linux;
  return PLATFORM_VIDEO_DIRS.default;
}
function separatorFor(path) {
  const value = String(path || "");
  if (/^[a-zA-Z]:/.test(value) || value.includes("\\")) return "\\";
  return "/";
}
function joinPath(base, name) {
  const left = String(base || "").replace(/[\\/]+$/, "");
  const right = String(name || "").replace(/^[\\/]+/, "");
  if (!left) return right;
  if (!right) return left;
  return left + separatorFor(left) + right;
}
const SAVE_DIR_SOURCES = {
  host: "host",
  // 宿主给的标准视频目录（最理想）
  configured: "configured",
  // 用户在设置里选过并记住的目录
  none: "none"
  // 都没有 → 只能走保存对话框
};
function resolveSaveDir(options = {}) {
  const hostVideoDir = String(options.hostVideoDir || "").trim();
  const configuredDir = String(options.configuredDir || "").trim();
  const platform = options.platform;
  const info = platformVideoDir(platform);
  if (hostVideoDir) {
    return { dir: hostVideoDir, source: SAVE_DIR_SOURCES.host, subfolder: info.folder, label: info.label };
  }
  if (configuredDir) {
    return { dir: configuredDir, source: SAVE_DIR_SOURCES.configured, subfolder: info.folder, label: info.label };
  }
  return { dir: "", source: SAVE_DIR_SOURCES.none, subfolder: info.folder, label: info.label };
}
function buildSavePath(dir, fileName, subfolder) {
  const base = String(dir || "").trim();
  if (!base) return "";
  const name = String(fileName || "").trim();
  if (!name) return "";
  const folder = String(subfolder || "").trim();
  return folder ? joinPath(joinPath(base, folder), name) : joinPath(base, name);
}
const _hoisted_1$a = { class: "settings-page" };
const _hoisted_2$a = { class: "page-head" };
const _hoisted_3$a = { class: "page-body" };
const _hoisted_4$a = { class: "card" };
const _hoisted_5$a = { class: "row" };
const _hoisted_6$9 = { class: "chips" };
const _hoisted_7$9 = ["onClick"];
const _hoisted_8$6 = { class: "row" };
const _hoisted_9$5 = { class: "chips" };
const _hoisted_10$5 = ["onClick"];
const _hoisted_11$4 = { class: "card" };
const _hoisted_12$3 = { class: "row" };
const _hoisted_13$3 = { class: "chips" };
const _hoisted_14$3 = { class: "row" };
const _hoisted_15$3 = { class: "dir-line" };
const _hoisted_16$2 = ["title"];
const _hoisted_17$2 = ["disabled"];
const _hoisted_18$1 = { class: "card-desc" };
const _hoisted_19$1 = { class: "card-desc" };
const _sfc_main$a = /* @__PURE__ */ Object.assign({ name: "SettingsPage" }, {
  __name: "SettingsPage",
  props: {
    /** 当前偏好。 */
    prefs: { type: Object, required: true },
    /** 宿主信息。 */
    host: { type: Object, default: () => ({}) },
    /** 自动保存最终会写到的目录（由 App.vue 按同一套降级链算好）。 */
    targetDir: { type: String, default: "" },
    /** 该目录的来源：host / configured / none。 */
    targetDirSource: { type: String, default: "none" },
    /** 当前平台标识，用于把目录名说对（Windows 视频 / macOS 影片）。 */
    platform: { type: String, default: "" }
  },
  emits: ["update:prefs", "close", "reset", "pick-dir"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const platformLabel = computed(() => platformVideoDir(props.platform).label);
    function set(key, value) {
      emit("update:prefs", { ...props.prefs, [key]: value });
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$a, [
        createElementVNode("header", _hoisted_2$a, [
          _cache[5] || (_cache[5] = createElementVNode("h2", { class: "page-title" }, "设置", -1)),
          createElementVNode("button", {
            type: "button",
            class: "close",
            title: "返回",
            onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
          }, [
            createVNode(UiIcon, {
              name: "close",
              class: "close-icon"
            })
          ])
        ]),
        createElementVNode("div", _hoisted_3$a, [
          createElementVNode("section", _hoisted_4$a, [
            _cache[8] || (_cache[8] = createElementVNode("h3", { class: "card-title" }, "录制默认值", -1)),
            createElementVNode("div", _hoisted_5$a, [
              _cache[6] || (_cache[6] = createElementVNode("span", { class: "row-label" }, "画质", -1)),
              createElementVNode("div", _hoisted_6$9, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(unref(QUALITY_OPTIONS), (item) => {
                  return openBlock(), createElementBlock("button", {
                    key: item.value,
                    type: "button",
                    class: normalizeClass(["chip", { "is-on": __props.prefs.quality === item.value }]),
                    onClick: ($event) => set("quality", item.value)
                  }, toDisplayString(item.label), 11, _hoisted_7$9);
                }), 128))
              ])
            ]),
            createElementVNode("div", _hoisted_8$6, [
              _cache[7] || (_cache[7] = createElementVNode("span", { class: "row-label" }, "帧率", -1)),
              createElementVNode("div", _hoisted_9$5, [
                (openBlock(), createElementBlock(Fragment, null, renderList([24, 30, 60], (rate) => {
                  return createElementVNode("button", {
                    key: rate,
                    type: "button",
                    class: normalizeClass(["chip", { "is-on": __props.prefs.fps === rate }]),
                    onClick: ($event) => set("fps", rate)
                  }, toDisplayString(rate) + " fps ", 11, _hoisted_10$5);
                }), 64))
              ])
            ]),
            _cache[9] || (_cache[9] = createElementVNode("div", { class: "row" }, [
              createElementVNode("span", { class: "row-label" }, "声音"),
              createElementVNode("span", { class: "row-value" }, "默认关闭，每次录制前可单独勾选")
            ], -1))
          ]),
          createElementVNode("section", _hoisted_11$4, [
            _cache[12] || (_cache[12] = createElementVNode("h3", { class: "card-title" }, "保存位置", -1)),
            createElementVNode("div", _hoisted_12$3, [
              _cache[10] || (_cache[10] = createElementVNode("span", { class: "row-label" }, "结束录制后自动保存", -1)),
              createElementVNode("div", _hoisted_13$3, [
                createElementVNode("button", {
                  type: "button",
                  class: normalizeClass(["chip", { "is-on": __props.prefs.autoSave }]),
                  onClick: _cache[1] || (_cache[1] = ($event) => set("autoSave", true))
                }, " 开 ", 2),
                createElementVNode("button", {
                  type: "button",
                  class: normalizeClass(["chip", { "is-on": !__props.prefs.autoSave }]),
                  onClick: _cache[2] || (_cache[2] = ($event) => set("autoSave", false))
                }, " 关 ", 2)
              ])
            ]),
            createElementVNode("div", _hoisted_14$3, [
              _cache[11] || (_cache[11] = createElementVNode("span", { class: "row-label" }, "保存目录", -1)),
              createElementVNode("div", _hoisted_15$3, [
                createElementVNode("code", {
                  class: "dir-value",
                  title: __props.targetDir || "（未确定）"
                }, toDisplayString(__props.targetDir || "未确定"), 9, _hoisted_16$2),
                createElementVNode("button", {
                  type: "button",
                  class: "chip",
                  disabled: !__props.host.hasSaveDialog,
                  onClick: _cache[3] || (_cache[3] = ($event) => emit("pick-dir"))
                }, " 更改… ", 8, _hoisted_17$2),
                __props.prefs.saveDir ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  type: "button",
                  class: "chip",
                  onClick: _cache[4] || (_cache[4] = ($event) => set("saveDir", ""))
                }, " 用系统目录 ")) : createCommentVNode("", true)
              ])
            ]),
            createElementVNode("p", _hoisted_18$1, [
              !__props.host.hasFileWriteApi ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createTextVNode(" 当前宿主没有开放文件写入能力，无法自动保存；录制结束后请用「保存录像」手动写入。 ")
              ], 64)) : __props.targetDirSource === "host" ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                createTextVNode(" 已自动定位到系统视频目录（" + toDisplayString(platformLabel.value) + "），录完直接写入其下的「录屏」子目录。 ", 1)
              ], 64)) : __props.targetDirSource === "configured" ? (openBlock(), createElementBlock(Fragment, { key: 2 }, [
                createTextVNode(" 使用你选择的目录，录完直接写入其下的「录屏」子目录。 ")
              ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 3 }, [
                createTextVNode(" 宿主未提供系统目录，请点「更改…」选一个目录；否则录制结束后需要手动保存。 ")
              ], 64))
            ]),
            createElementVNode("p", _hoisted_19$1, [
              __props.host.hasSaveDialog ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createTextVNode(" 结果页始终保留「另存为」，自动保存后也能再存一份到别处。 ")
              ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                createTextVNode(" 当前宿主没有开放保存对话框，无法手动另存；自动保存仍按上面的目录进行。 ")
              ], 64))
            ])
          ]),
          _cache[13] || (_cache[13] = createStaticVNode('<section class="card" data-v-3d2282e3><h3 class="card-title" data-v-3d2282e3>快捷键</h3><div class="row" data-v-3d2282e3><span class="row-label" data-v-3d2282e3>结束录制</span><span class="row-value" data-v-3d2282e3><kbd data-v-3d2282e3>F10</kbd> · 录制过程中始终可用</span></div></section>', 1))
        ])
      ]);
    };
  }
});
const SettingsPage = /* @__PURE__ */ _export_sfc(_sfc_main$a, [["__scopeId", "data-v-3d2282e3"]]);
const _hoisted_1$9 = { class: "frame" };
const _hoisted_2$9 = {
  key: 1,
  class: "placeholder"
};
const _hoisted_3$9 = {
  key: 0,
  class: "ph-meta"
};
const _hoisted_4$9 = { key: 0 };
const _hoisted_5$9 = {
  key: 1,
  class: "ph-meta"
};
const _hoisted_6$8 = {
  key: 2,
  class: "badge"
};
const _hoisted_7$8 = { class: "caption" };
const _sfc_main$9 = /* @__PURE__ */ Object.assign({ name: "ScreenPreview" }, {
  __name: "ScreenPreview",
  props: {
    /** 实时预览流，可能为 null。 */
    stream: { type: Object, default: null },
    /** 主显示器信息。 */
    display: { type: Object, default: null },
    /** 是否正在录制。 */
    recording: { type: Boolean, default: false }
  },
  setup(__props) {
    const props = __props;
    const videoRef = ref(null);
    const resolution = computed(() => {
      var _a, _b;
      const size = ((_a = props.display) == null ? void 0 : _a.workAreaSize) || ((_b = props.display) == null ? void 0 : _b.bounds);
      if (!size) return "";
      return `${Math.round(size.width)} × ${Math.round(size.height)}`;
    });
    const scaleText = computed(() => {
      var _a;
      const factor = Number((_a = props.display) == null ? void 0 : _a.scaleFactor);
      return factor ? `${factor}×` : "";
    });
    function attachStream(stream) {
      const video = videoRef.value;
      if (!video) return;
      video.srcObject = stream || null;
      if (stream) {
        const result = video.play();
        if (result && typeof result.catch === "function") result.catch(() => {
        });
      }
    }
    watch([() => props.stream, videoRef], ([stream]) => attachStream(stream), {
      immediate: true,
      flush: "post"
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["preview", { "is-recording": __props.recording }])
      }, [
        createElementVNode("div", _hoisted_1$9, [
          __props.stream ? (openBlock(), createElementBlock("video", {
            key: 0,
            ref_key: "videoRef",
            ref: videoRef,
            class: "video",
            muted: "",
            playsinline: "",
            autoplay: ""
          }, null, 512)) : (openBlock(), createElementBlock("div", _hoisted_2$9, [
            createVNode(UiIcon, {
              name: "monitor",
              class: "ph-icon"
            }),
            _cache[0] || (_cache[0] = createElementVNode("p", { class: "ph-title" }, "整个屏幕", -1)),
            resolution.value ? (openBlock(), createElementBlock("p", _hoisted_3$9, [
              createTextVNode(toDisplayString(resolution.value), 1),
              scaleText.value ? (openBlock(), createElementBlock("span", _hoisted_4$9, " · " + toDisplayString(scaleText.value), 1)) : createCommentVNode("", true)
            ])) : (openBlock(), createElementBlock("p", _hoisted_5$9, "将录制主显示器全部内容"))
          ])),
          __props.recording ? (openBlock(), createElementBlock("span", _hoisted_6$8, [..._cache[1] || (_cache[1] = [
            createElementVNode("span", { class: "dot" }, null, -1),
            createTextVNode(" 录制中 ", -1)
          ])])) : createCommentVNode("", true)
        ]),
        createElementVNode("p", _hoisted_7$8, [
          createVNode(UiIcon, {
            name: "info",
            class: "cap-icon"
          }),
          _cache[2] || (_cache[2] = createElementVNode("span", null, "红色边框内为录制范围", -1))
        ])
      ], 2);
    };
  }
});
const ScreenPreview = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["__scopeId", "data-v-071808f1"]]);
const _hoisted_1$8 = {
  class: "sr-screen-picker",
  role: "radiogroup",
  "aria-label": "选择要录制的屏幕"
};
const _hoisted_2$8 = { class: "picker-list" };
const _hoisted_3$8 = ["aria-checked", "disabled", "title", "onClick"];
const _hoisted_4$8 = { class: "thumb" };
const _hoisted_5$8 = ["src"];
const _hoisted_6$7 = { class: "screen-name" };
const _hoisted_7$7 = {
  key: 0,
  class: "primary-badge"
};
const _sfc_main$8 = /* @__PURE__ */ Object.assign({ name: "ScreenPicker" }, {
  __name: "ScreenPicker",
  props: {
    /** 屏幕列表，每项形如 { id, label, thumbnail, isPrimary }。 */
    screens: { type: Array, default: () => [] },
    /** 当前选中的屏幕 id。 */
    selectedId: { type: String, default: "" },
    /** 是否禁用交互（准备录制中）。 */
    disabled: { type: Boolean, default: false }
  },
  emits: ["select"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$8, [
        _cache[0] || (_cache[0] = createElementVNode("span", { class: "picker-label" }, "录制屏幕", -1)),
        createElementVNode("div", _hoisted_2$8, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(__props.screens, (screen) => {
            return openBlock(), createElementBlock("button", {
              key: screen.id,
              type: "button",
              class: normalizeClass(["screen-chip", { "is-on": screen.id === __props.selectedId }]),
              role: "radio",
              "aria-checked": screen.id === __props.selectedId ? "true" : "false",
              disabled: __props.disabled,
              title: screen.label,
              onClick: ($event) => emit("select", screen.id)
            }, [
              createElementVNode("span", _hoisted_4$8, [
                screen.thumbnail ? (openBlock(), createElementBlock("img", {
                  key: 0,
                  src: screen.thumbnail,
                  alt: "",
                  class: "thumb-img"
                }, null, 8, _hoisted_5$8)) : (openBlock(), createBlock(UiIcon, {
                  key: 1,
                  name: "monitor",
                  class: "thumb-icon"
                }))
              ]),
              createElementVNode("span", _hoisted_6$7, toDisplayString(screen.label), 1),
              screen.isPrimary ? (openBlock(), createElementBlock("span", _hoisted_7$7, "主")) : createCommentVNode("", true)
            ], 10, _hoisted_3$8);
          }), 128))
        ])
      ]);
    };
  }
});
const ScreenPicker = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["__scopeId", "data-v-cc3b676e"]]);
const _hoisted_1$7 = { class: "window-list" };
const _hoisted_2$7 = { class: "head" };
const _hoisted_3$7 = { class: "search" };
const _hoisted_4$7 = { class: "body" };
const _hoisted_5$7 = {
  key: 0,
  class: "state"
};
const _hoisted_6$6 = {
  key: 1,
  class: "state state-block"
};
const _hoisted_7$6 = {
  key: 2,
  class: "state state-block"
};
const _hoisted_8$5 = { class: "state-desc" };
const _hoisted_9$4 = {
  key: 3,
  class: "state state-block"
};
const _hoisted_10$4 = { class: "state-title" };
const _hoisted_11$3 = { class: "state-desc" };
const _hoisted_12$2 = {
  key: 4,
  class: "items"
};
const _hoisted_13$2 = ["onClick"];
const _hoisted_14$2 = { class: "thumb" };
const _hoisted_15$2 = ["src"];
const _hoisted_16$1 = ["src"];
const _hoisted_17$1 = { class: "info" };
const _hoisted_18 = ["title"];
const _hoisted_19 = { class: "sub" };
const _sfc_main$7 = /* @__PURE__ */ Object.assign({ name: "WindowList" }, {
  __name: "WindowList",
  props: {
    /** 可录制源列表。 */
    sources: { type: Array, default: () => [] },
    /** 当前选中的源 id。 */
    selectedId: { type: String, default: "" },
    /** 是否正在加载。 */
    loading: { type: Boolean, default: false },
    /** 宿主是否具备枚举能力。 */
    available: { type: Boolean, default: true },
    /** 加载失败的原因。 */
    error: { type: String, default: "" }
  },
  emits: ["select", "refresh"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const keyword = ref("");
    const filtered = computed(() => {
      const text = keyword.value.trim().toLowerCase();
      if (!text) return props.sources;
      return props.sources.filter((item) => item.name.toLowerCase().includes(text));
    });
    function subtitleOf(source) {
      return source.kind === "screen" ? "整个屏幕" : "应用窗口";
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$7, [
        createElementVNode("div", _hoisted_2$7, [
          createElementVNode("div", _hoisted_3$7, [
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => keyword.value = $event),
              type: "search",
              class: "search-input",
              placeholder: "搜索窗口",
              spellcheck: "false"
            }, null, 512), [
              [vModelText, keyword.value]
            ])
          ]),
          createElementVNode("button", {
            type: "button",
            class: "refresh",
            title: "重新扫描窗口",
            onClick: _cache[1] || (_cache[1] = ($event) => emit("refresh"))
          }, [
            createVNode(UiIcon, {
              name: "refresh",
              class: "refresh-icon"
            })
          ])
        ]),
        createElementVNode("div", _hoisted_4$7, [
          __props.loading ? (openBlock(), createElementBlock("p", _hoisted_5$7, "正在扫描可录制的窗口…")) : !__props.available ? (openBlock(), createElementBlock("div", _hoisted_6$6, [
            createVNode(UiIcon, {
              name: "alert",
              class: "state-icon"
            }),
            _cache[2] || (_cache[2] = createElementVNode("p", { class: "state-title" }, "无法枚举窗口", -1)),
            _cache[3] || (_cache[3] = createElementVNode("p", { class: "state-desc" }, [
              createTextVNode(" 当前宿主没有开放窗口枚举能力，插件拿不到窗口列表。可改用「全屏录制」，或请宿主开放 "),
              createElementVNode("code", null, "desktopCapturer.getSources"),
              createTextVNode("。 ")
            ], -1))
          ])) : __props.error ? (openBlock(), createElementBlock("div", _hoisted_7$6, [
            createVNode(UiIcon, {
              name: "alert",
              class: "state-icon"
            }),
            _cache[4] || (_cache[4] = createElementVNode("p", { class: "state-title" }, "扫描失败", -1)),
            createElementVNode("p", _hoisted_8$5, toDisplayString(__props.error), 1)
          ])) : !filtered.value.length ? (openBlock(), createElementBlock("div", _hoisted_9$4, [
            createVNode(UiIcon, {
              name: "window",
              class: "state-icon"
            }),
            createElementVNode("p", _hoisted_10$4, toDisplayString(__props.sources.length ? "没有匹配的窗口" : "没有找到可录制的窗口"), 1),
            createElementVNode("p", _hoisted_11$3, toDisplayString(__props.sources.length ? "换个关键字试试。" : "打开需要录制的窗口后点右上角刷新。"), 1)
          ])) : (openBlock(), createElementBlock("ul", _hoisted_12$2, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(filtered.value, (source) => {
              return openBlock(), createElementBlock("li", {
                key: source.id
              }, [
                createElementVNode("button", {
                  type: "button",
                  class: normalizeClass(["item", { "is-selected": source.id === __props.selectedId }]),
                  onClick: ($event) => emit("select", source.id)
                }, [
                  createElementVNode("span", _hoisted_14$2, [
                    source.appIcon ? (openBlock(), createElementBlock("img", {
                      key: 0,
                      src: source.appIcon,
                      alt: "",
                      class: "app-icon"
                    }, null, 8, _hoisted_15$2)) : source.thumbnail ? (openBlock(), createElementBlock("img", {
                      key: 1,
                      src: source.thumbnail,
                      alt: "",
                      class: "shot"
                    }, null, 8, _hoisted_16$1)) : (openBlock(), createBlock(UiIcon, {
                      key: 2,
                      name: "window",
                      class: "fallback-icon"
                    }))
                  ]),
                  createElementVNode("span", _hoisted_17$1, [
                    createElementVNode("span", {
                      class: "name",
                      title: source.name
                    }, toDisplayString(source.name), 9, _hoisted_18),
                    createElementVNode("span", _hoisted_19, toDisplayString(subtitleOf(source)), 1)
                  ]),
                  source.id === __props.selectedId ? (openBlock(), createBlock(UiIcon, {
                    key: 0,
                    name: "camcorder",
                    class: "locked"
                  })) : createCommentVNode("", true)
                ], 10, _hoisted_13$2)
              ]);
            }), 128))
          ]))
        ])
      ]);
    };
  }
});
const WindowList = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["__scopeId", "data-v-a8ad1ffc"]]);
const _hoisted_1$6 = { class: "frame" };
const _hoisted_2$6 = {
  key: 1,
  class: "placeholder"
};
const _hoisted_3$6 = {
  key: 2,
  class: "placeholder"
};
const _hoisted_4$6 = {
  key: 3,
  class: "badge"
};
const _hoisted_5$6 = { class: "caption" };
const _hoisted_6$5 = ["title"];
const _hoisted_7$5 = {
  key: 0,
  class: "cap-res"
};
const _sfc_main$6 = /* @__PURE__ */ Object.assign({ name: "WindowPreview" }, {
  __name: "WindowPreview",
  props: {
    /** 选中窗口的实时流（未选中时为 null）。 */
    stream: { type: Object, default: null },
    /** 选中窗口的信息（name / appIcon / thumbnail）。 */
    source: { type: Object, default: null },
    /** 是否正在录制。 */
    recording: { type: Boolean, default: false },
    /** 宿主是否具备窗口枚举能力。 */
    available: { type: Boolean, default: true }
  },
  setup(__props) {
    const props = __props;
    const videoRef = ref(null);
    const videoSize = ref({ width: 0, height: 0 });
    const resolution = computed(() => {
      const size = videoSize.value;
      if (size.width && size.height) return `${size.width} × ${size.height}`;
      return "";
    });
    function attachStream(stream) {
      const video = videoRef.value;
      if (!video) return;
      video.srcObject = stream || null;
      if (stream) {
        const result = video.play();
        if (result && typeof result.catch === "function") result.catch(() => {
        });
      }
    }
    function syncSize() {
      const video = videoRef.value;
      if (!video) return;
      videoSize.value = { width: video.videoWidth || 0, height: video.videoHeight || 0 };
    }
    watch([() => props.stream, videoRef], ([stream]) => {
      attachStream(stream);
      syncSize();
    }, { immediate: true, flush: "post" });
    return (_ctx, _cache) => {
      var _a;
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["win-preview", { "is-recording": __props.recording, "is-empty": !__props.stream }])
      }, [
        createElementVNode("div", _hoisted_1$6, [
          __props.stream ? (openBlock(), createElementBlock("video", {
            key: 0,
            ref_key: "videoRef",
            ref: videoRef,
            class: "video",
            muted: "",
            playsinline: "",
            autoplay: "",
            onLoadedmetadata: syncSize,
            onResize: syncSize
          }, null, 544)) : __props.available ? (openBlock(), createElementBlock("div", _hoisted_2$6, [
            createVNode(UiIcon, {
              name: "window",
              class: "ph-icon"
            }),
            _cache[0] || (_cache[0] = createElementVNode("p", { class: "ph-title" }, "选择一个窗口以预览", -1)),
            _cache[1] || (_cache[1] = createElementVNode("p", { class: "ph-desc" }, "在左侧列表里点选要录制的窗口，这里会显示它的实时画面", -1))
          ])) : (openBlock(), createElementBlock("div", _hoisted_3$6, [
            createVNode(UiIcon, {
              name: "alert",
              class: "ph-icon ph-icon-warn"
            }),
            _cache[2] || (_cache[2] = createElementVNode("p", { class: "ph-title" }, "无法预览窗口", -1)),
            _cache[3] || (_cache[3] = createElementVNode("p", { class: "ph-desc" }, " 当前宿主没有开放窗口枚举能力，拿不到窗口画面。可改用「全屏录制」。 ", -1))
          ])),
          __props.recording ? (openBlock(), createElementBlock("span", _hoisted_4$6, [..._cache[4] || (_cache[4] = [
            createElementVNode("span", { class: "dot" }, null, -1),
            createTextVNode(" 录制中 ", -1)
          ])])) : createCommentVNode("", true)
        ]),
        createElementVNode("p", _hoisted_5$6, [
          createVNode(UiIcon, {
            name: "info",
            class: "cap-icon"
          }),
          createElementVNode("span", {
            class: "cap-name",
            title: ((_a = __props.source) == null ? void 0 : _a.name) || ""
          }, toDisplayString(__props.source ? __props.source.name : "未选择窗口"), 9, _hoisted_6$5),
          resolution.value ? (openBlock(), createElementBlock("span", _hoisted_7$5, toDisplayString(resolution.value), 1)) : createCommentVNode("", true)
        ])
      ], 2);
    };
  }
});
const WindowPreview = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["__scopeId", "data-v-870c483b"]]);
const _hoisted_1$5 = { class: "region" };
const _hoisted_2$5 = {
  key: 1,
  class: "stage-empty"
};
const _hoisted_3$5 = { class: "size" };
const _hoisted_4$5 = ["onPointerdown"];
const _hoisted_5$5 = { class: "float-inner" };
const _hoisted_6$4 = { class: "float-group" };
const _hoisted_7$4 = { class: "float-group" };
const _hoisted_8$4 = ["disabled"];
const _hoisted_9$3 = { class: "foot" };
const _hoisted_10$3 = { class: "hint" };
const _sfc_main$5 = /* @__PURE__ */ Object.assign({ name: "RegionOverlay" }, {
  __name: "RegionOverlay",
  props: {
    /** 整屏实时预览流。 */
    stream: { type: Object, default: null },
    /** 屏幕（或视频）像素尺寸。 */
    sourceSize: { type: Object, default: () => ({ width: 0, height: 0 }) },
    /** 当前偏好。 */
    prefs: { type: Object, required: true },
    /** 是否正在准备录制。 */
    busy: { type: Boolean, default: false }
  },
  emits: ["update:region", "update:audio", "update:ops", "start", "reset"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const videoRef = ref(null);
    const stageRef = ref(null);
    const box = reactive({ x: 0, y: 0, width: 0, height: 0 });
    const drag = ref(null);
    const stageSize = reactive({ width: 0, height: 0 });
    const ops = computed(() => opsForMode("region"));
    const OP_META = {
      pointer: { label: "鼠标指针", icon: "pointer" },
      click: { label: "点击", icon: "click" },
      key: { label: "按键", icon: "keyboard" }
    };
    const videoRect = computed(() => {
      const vw = props.sourceSize.width || 0;
      const vh = props.sourceSize.height || 0;
      const sw = stageSize.width;
      const sh = stageSize.height;
      if (!vw || !vh || !sw || !sh) return { x: 0, y: 0, width: sw, height: sh, scale: 1 };
      const scale = Math.min(sw / vw, sh / vh);
      const width = vw * scale;
      const height = vh * scale;
      return { x: (sw - width) / 2, y: (sh - height) / 2, width, height, scale };
    });
    const regionPixels = computed(() => {
      const rect = videoRect.value;
      if (!rect.scale) return { x: 0, y: 0, width: 0, height: 0 };
      return {
        x: Math.round((box.x - rect.x) / rect.scale),
        y: Math.round((box.y - rect.y) / rect.scale),
        width: Math.round(box.width / rect.scale),
        height: Math.round(box.height / rect.scale)
      };
    });
    const sizeLabel = computed(() => {
      const px = regionPixels.value;
      return `${Math.max(0, px.width)} x ${Math.max(0, px.height)}`;
    });
    function clampBox() {
      const rect = videoRect.value;
      const min = 24;
      box.width = Math.max(min, Math.min(box.width, rect.width));
      box.height = Math.max(min, Math.min(box.height, rect.height));
      box.x = Math.max(rect.x, Math.min(box.x, rect.x + rect.width - box.width));
      box.y = Math.max(rect.y, Math.min(box.y, rect.y + rect.height - box.height));
    }
    function resetBox() {
      const rect = videoRect.value;
      if (!rect.width || !rect.height) return;
      box.width = Math.round(rect.width * 0.6);
      box.height = Math.round(rect.height * 0.6);
      box.x = Math.round(rect.x + (rect.width - box.width) / 2);
      box.y = Math.round(rect.y + (rect.height - box.height) / 2);
      emit("update:region", regionPixels.value);
    }
    function measure() {
      const el = stageRef.value;
      if (!el) return;
      stageSize.width = el.clientWidth;
      stageSize.height = el.clientHeight;
    }
    let observer = null;
    onMounted(() => {
      measure();
      resetBox();
      if (typeof ResizeObserver === "function" && stageRef.value) {
        observer = new ResizeObserver(() => {
          const previous = { ...regionPixels.value };
          const hadBox = box.width > 0;
          measure();
          if (!hadBox) {
            resetBox();
          } else {
            const rect = videoRect.value;
            box.x = rect.x + previous.x * rect.scale;
            box.y = rect.y + previous.y * rect.scale;
            box.width = previous.width * rect.scale;
            box.height = previous.height * rect.scale;
            clampBox();
          }
        });
        observer.observe(stageRef.value);
      }
    });
    onBeforeUnmount(() => {
      if (observer) observer.disconnect();
      detach();
    });
    watch(() => ({ ...box }), () => emit("update:region", regionPixels.value), { deep: true });
    watch(
      () => [props.sourceSize.width, props.sourceSize.height],
      ([width, height], [prevW, prevH]) => {
        if (!width || !height) return;
        if (prevW || prevH) return;
        measure();
        resetBox();
      }
    );
    function attachStream(stream) {
      const video = videoRef.value;
      if (!video) return;
      video.srcObject = stream || null;
      if (stream) {
        const result = video.play();
        if (result && typeof result.catch === "function") result.catch(() => {
        });
      }
    }
    watch([() => props.stream, videoRef], ([stream]) => attachStream(stream), {
      immediate: true,
      flush: "post"
    });
    function startDrag(event, type) {
      if (props.busy) return;
      event.preventDefault();
      const point = pointerInStage(event);
      drag.value = {
        type,
        startX: point.x,
        startY: point.y,
        origin: { ...box }
      };
      window.addEventListener("pointermove", onDragMove);
      window.addEventListener("pointerup", detach);
    }
    function pointerInStage(event) {
      const el = stageRef.value;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }
    function onDragMove(event) {
      const state = drag.value;
      if (!state) return;
      const point = pointerInStage(event);
      const dx = point.x - state.startX;
      const dy = point.y - state.startY;
      const origin = state.origin;
      const rect = videoRect.value;
      if (state.type === "move") {
        box.x = origin.x + dx;
        box.y = origin.y + dy;
      } else {
        let left = origin.x;
        let top = origin.y;
        let right = origin.x + origin.width;
        let bottom = origin.y + origin.height;
        if (state.type.includes("w")) left = origin.x + dx;
        if (state.type.includes("e")) right = origin.x + origin.width + dx;
        if (state.type.includes("n")) top = origin.y + dy;
        if (state.type.includes("s")) bottom = origin.y + origin.height + dy;
        left = Math.max(rect.x, Math.min(left, rect.x + rect.width));
        right = Math.max(rect.x, Math.min(right, rect.x + rect.width));
        top = Math.max(rect.y, Math.min(top, rect.y + rect.height));
        bottom = Math.max(rect.y, Math.min(bottom, rect.y + rect.height));
        const min = 24;
        if (right - left >= min) {
          box.x = left;
          box.width = right - left;
        }
        if (bottom - top >= min) {
          box.y = top;
          box.height = bottom - top;
        }
      }
      clampBox();
    }
    function detach() {
      drag.value = null;
      window.removeEventListener("pointermove", onDragMove);
      window.removeEventListener("pointerup", detach);
    }
    function startDraw(event) {
      if (props.busy) return;
      if (event.target !== stageRef.value && !event.target.classList.contains("video")) return;
      const point = pointerInStage(event);
      drag.value = { type: "draw", startX: point.x, startY: point.y, origin: { ...box } };
      box.x = point.x;
      box.y = point.y;
      box.width = 1;
      box.height = 1;
      window.addEventListener("pointermove", onDrawMove);
      window.addEventListener("pointerup", () => {
        window.removeEventListener("pointermove", onDrawMove);
        drag.value = null;
        if (box.width < 24 || box.height < 24) resetBox();
        else clampBox();
      });
    }
    function onDrawMove(event) {
      const state = drag.value;
      if (!state || state.type !== "draw") return;
      const point = pointerInStage(event);
      const rect = videoRect.value;
      const x0 = Math.max(rect.x, Math.min(state.startX, point.x));
      const y0 = Math.max(rect.y, Math.min(state.startY, point.y));
      const x1 = Math.min(rect.x + rect.width, Math.max(state.startX, point.x));
      const y1 = Math.min(rect.y + rect.height, Math.max(state.startY, point.y));
      box.x = x0;
      box.y = y0;
      box.width = Math.max(1, x1 - x0);
      box.height = Math.max(1, y1 - y0);
    }
    const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$5, [
        createElementVNode("div", {
          ref_key: "stageRef",
          ref: stageRef,
          class: "stage",
          onPointerdown: startDraw
        }, [
          __props.stream ? (openBlock(), createElementBlock("video", {
            key: 0,
            ref_key: "videoRef",
            ref: videoRef,
            class: "video",
            muted: "",
            playsinline: "",
            autoplay: ""
          }, null, 512)) : (openBlock(), createElementBlock("div", _hoisted_2$5, [
            createVNode(UiIcon, {
              name: "region",
              class: "empty-icon"
            }),
            _cache[5] || (_cache[5] = createElementVNode("p", { class: "empty-title" }, "正在准备屏幕画面…", -1)),
            _cache[6] || (_cache[6] = createElementVNode("p", { class: "empty-desc" }, "画面就绪后在此拖拽选择要录制的区域", -1))
          ])),
          box.width > 0 ? (openBlock(), createElementBlock("div", {
            key: 2,
            class: "shade",
            style: normalizeStyle({
              left: `${box.x}px`,
              top: `${box.y}px`,
              width: `${box.width}px`,
              height: `${box.height}px`
            })
          }, [
            createElementVNode("span", _hoisted_3$5, toDisplayString(sizeLabel.value), 1),
            createElementVNode("div", {
              class: "selection",
              onPointerdown: _cache[0] || (_cache[0] = withModifiers(($event) => startDrag($event, "move"), ["stop"]))
            }, [
              (openBlock(), createElementBlock(Fragment, null, renderList(HANDLES, (handle) => {
                return createElementVNode("span", {
                  key: handle,
                  class: normalizeClass(["handle", `h-${handle}`]),
                  onPointerdown: withModifiers(($event) => startDrag($event, handle), ["stop"])
                }, null, 42, _hoisted_4$5);
              }), 64))
            ], 32)
          ], 4)) : createCommentVNode("", true),
          box.width > 0 ? (openBlock(), createElementBlock("div", {
            key: 3,
            class: "float-bar",
            style: normalizeStyle({ left: `${box.x}px`, top: `${box.y + box.height + 8}px`, width: `${box.width}px` })
          }, [
            createElementVNode("div", _hoisted_5$5, [
              createElementVNode("div", _hoisted_6$4, [
                _cache[7] || (_cache[7] = createElementVNode("span", { class: "float-label" }, "声音录制", -1)),
                createVNode(UiCheck, {
                  "model-value": __props.prefs.audio.speaker,
                  label: "扬声器",
                  icon: "speaker",
                  disabled: __props.busy,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => emit("update:audio", { ...__props.prefs.audio, speaker: !__props.prefs.audio.speaker }))
                }, null, 8, ["model-value", "disabled"]),
                createVNode(UiCheck, {
                  "model-value": __props.prefs.audio.microphone,
                  label: "麦克风",
                  icon: "mic",
                  disabled: __props.busy,
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => emit("update:audio", { ...__props.prefs.audio, microphone: !__props.prefs.audio.microphone }))
                }, null, 8, ["model-value", "disabled"])
              ]),
              _cache[9] || (_cache[9] = createElementVNode("span", { class: "divider" }, null, -1)),
              createElementVNode("div", _hoisted_7$4, [
                _cache[8] || (_cache[8] = createElementVNode("span", { class: "float-label" }, "操作录制", -1)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(ops.value, (key) => {
                  return openBlock(), createBlock(UiCheck, {
                    key,
                    "model-value": __props.prefs.ops[key],
                    label: OP_META[key].label,
                    icon: OP_META[key].icon,
                    disabled: __props.busy,
                    "onUpdate:modelValue": ($event) => emit("update:ops", { ...__props.prefs.ops, [key]: !__props.prefs.ops[key] })
                  }, null, 8, ["model-value", "label", "icon", "disabled", "onUpdate:modelValue"]);
                }), 128))
              ]),
              createElementVNode("button", {
                type: "button",
                class: "float-start",
                disabled: __props.busy,
                onClick: _cache[3] || (_cache[3] = ($event) => emit("start"))
              }, [
                createVNode(UiIcon, {
                  name: "play",
                  class: "float-start-icon"
                }),
                createElementVNode("span", null, toDisplayString(__props.busy ? "准备中…" : "开始录制"), 1)
              ], 8, _hoisted_8$4)
            ])
          ], 4)) : createCommentVNode("", true)
        ], 544),
        createElementVNode("div", _hoisted_9$3, [
          createElementVNode("p", _hoisted_10$3, [
            createVNode(UiIcon, {
              name: "info",
              class: "hint-icon"
            }),
            _cache[10] || (_cache[10] = createElementVNode("span", null, "拖拽移动选区，拉动 8 个白色控制点调整大小", -1))
          ]),
          createElementVNode("button", {
            type: "button",
            class: "reset",
            onClick: _cache[4] || (_cache[4] = ($event) => {
              resetBox();
              emit("reset");
            })
          }, "重置选区")
        ])
      ]);
    };
  }
});
const RegionOverlay = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["__scopeId", "data-v-f61d33d6"]]);
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function evenSize(value) {
  const rounded = Math.round(Number(value) || 0);
  return Math.max(2, rounded - rounded % 2);
}
function createPulseLayer(options = {}) {
  const pulses = [];
  const enabled = Boolean(options.click || options.key);
  return {
    /** 记录一次点击，稍后在画面上画涟漪。 */
    pulse(kind, point) {
      if (!enabled) return;
      pulses.push({ kind, point, at: performance.now() });
      const cutoff = performance.now() - 1e3;
      while (pulses.length && pulses[0].at < cutoff) pulses.shift();
    },
    /** 把尚未过期的涟漪画到上下文上。 */
    draw(ctx) {
      if (!enabled || !pulses.length) return;
      const now = performance.now();
      for (const item of pulses) {
        const age = now - item.at;
        if (age > 700) continue;
        const progress = age / 700;
        const radius = 12 + progress * 34;
        ctx.beginPath();
        ctx.arc(item.point.x, item.point.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(229,143,84,${(1 - progress) * 0.9})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  };
}
function createFrameDriver(video, fps, options = {}) {
  const target = Number(fps) > 0 ? clamp(Number(fps), 1, 120) : 0;
  const tickInterval = 1e3 / (target || 30);
  const keepAliveMs = Math.max(100, Number(options.keepAliveMs ?? 500));
  const onTick = options.onTick;
  const canWatchFrames = Boolean(video && typeof video.requestVideoFrameCallback === "function");
  let timer = null;
  let frameHandle = null;
  let running = false;
  let nextDueAt = 0;
  let lastPushAt = 0;
  let sourceFrames = 0;
  let pushedAtSourceFrames = -1;
  let windowStartedAt = 0;
  let windowFrames = 0;
  let frameWatchHealthy = false;
  let pushReader = null;
  let pushReading = false;
  let visibilityBound = false;
  function isPageHidden() {
    return typeof document !== "undefined" && document.visibilityState === "hidden";
  }
  function sourceTrack() {
    const stream = video && video.srcObject;
    if (!stream || typeof stream.getVideoTracks !== "function") return null;
    return stream.getVideoTracks()[0] || null;
  }
  function canPushDrive() {
    return typeof MediaStreamTrackProcessor === "function" && Boolean(sourceTrack());
  }
  function startTimer() {
    if (timer) return;
    timer = setInterval(() => tick(), tickInterval);
  }
  function stopTimer() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
  }
  function startPush() {
    if (pushReading || !canPushDrive()) return false;
    try {
      const processor = new MediaStreamTrackProcessor({ track: sourceTrack() });
      pushReader = processor.readable.getReader();
    } catch {
      pushReader = null;
      return false;
    }
    pushReading = true;
    const pump = () => {
      if (!pushReading || !pushReader) return;
      pushReader.read().then((result) => {
        var _a, _b, _c, _d;
        if (!pushReading) {
          try {
            (_b = (_a = result.value) == null ? void 0 : _a.close) == null ? void 0 : _b.call(_a);
          } catch {
          }
          return;
        }
        if (result.done) {
          pushReading = false;
          return;
        }
        try {
          tick(result.value);
        } finally {
          try {
            (_d = (_c = result.value) == null ? void 0 : _c.close) == null ? void 0 : _d.call(_c);
          } catch {
          }
        }
        pump();
      }).catch(() => {
        pushReading = false;
      });
    };
    pump();
    return true;
  }
  function stopPush() {
    pushReading = false;
    const reader = pushReader;
    pushReader = null;
    if (!reader) return;
    try {
      reader.cancel().catch(() => {
      });
    } catch {
    }
  }
  function syncDriver() {
    if (!running) return;
    if (isPageHidden()) startPush();
    else stopPush();
  }
  function onVideoFrame() {
    sourceFrames += 1;
    windowFrames += 1;
    watch2();
  }
  function watch2() {
    if (!running || !canWatchFrames) return;
    try {
      frameHandle = video.requestVideoFrameCallback(onVideoFrame);
    } catch {
      frameHandle = null;
    }
  }
  function tick(frame = null) {
    if (!running) return;
    const now = performance.now();
    if (now - windowStartedAt >= 1e3) {
      frameWatchHealthy = canWatchFrames && windowFrames >= Math.max(5, (target || 30) / 2);
      windowStartedAt = now;
      windowFrames = 0;
    }
    let shouldPush;
    if (!target) {
      shouldPush = !canWatchFrames || sourceFrames !== pushedAtSourceFrames;
    } else if (now < nextDueAt) {
      shouldPush = false;
    } else if (frameWatchHealthy && sourceFrames === pushedAtSourceFrames) {
      shouldPush = now - lastPushAt >= keepAliveMs;
    } else {
      shouldPush = true;
    }
    if (shouldPush && target) {
      nextDueAt += tickInterval;
      if (nextDueAt < now) nextDueAt = now + tickInterval;
    }
    try {
      onTick(now, shouldPush, frame);
    } catch (error) {
      if (typeof console !== "undefined") console.warn("[屏幕录制] 合成一帧失败", error);
    }
    if (shouldPush) {
      lastPushAt = now;
      pushedAtSourceFrames = sourceFrames;
    }
  }
  return {
    targetFps: target,
    /** 开始驱动。 */
    start() {
      if (running) return;
      running = true;
      const now = performance.now();
      nextDueAt = now;
      lastPushAt = 0;
      windowStartedAt = now;
      windowFrames = 0;
      frameWatchHealthy = false;
      watch2();
      if (!visibilityBound && typeof document !== "undefined" && document.addEventListener) {
        document.addEventListener("visibilitychange", syncDriver);
        visibilityBound = true;
      }
      startTimer();
      syncDriver();
    },
    /** 停止驱动。 */
    stop() {
      running = false;
      stopTimer();
      stopPush();
      if (visibilityBound && typeof document !== "undefined" && document.removeEventListener) {
        document.removeEventListener("visibilitychange", syncDriver);
        visibilityBound = false;
      }
      if (frameHandle !== null && canWatchFrames) {
        try {
          video.cancelVideoFrameCallback(frameHandle);
        } catch {
        }
      }
      frameHandle = null;
    }
  };
}
function createRegionCompositor(video, region, options = {}) {
  const fps = Number(options.fps) || 30;
  const canvas = document.createElement("canvas");
  canvas.width = evenSize(region.width);
  canvas.height = evenSize(region.height);
  const ctx = canvas.getContext("2d", { alpha: false });
  const pulses = createPulseLayer(options);
  let stream = null;
  let track = null;
  let pushed = 0;
  function ensureStream() {
    if (!stream) {
      stream = canvas.captureStream(0);
      track = stream.getVideoTracks()[0] || null;
    }
    return stream;
  }
  const driver = createFrameDriver(video, fps, {
    onTick(now, shouldPush, frame) {
      const source = frame || video;
      const videoWidth = video.videoWidth || (frame ? frame.displayWidth : 0);
      const videoHeight = video.videoHeight || (frame ? frame.displayHeight : 0);
      if (videoWidth && videoHeight) {
        const sx = Math.max(0, Math.min(region.x, videoWidth - 1));
        const sy = Math.max(0, Math.min(region.y, videoHeight - 1));
        const sw = Math.max(1, Math.min(region.width, videoWidth - sx));
        const sh = Math.max(1, Math.min(region.height, videoHeight - sy));
        const wantW = evenSize(sw);
        const wantH = evenSize(sh);
        if (canvas.width !== wantW || canvas.height !== wantH) {
          canvas.width = wantW;
          canvas.height = wantH;
        }
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      }
      pulses.draw(ctx);
      if (shouldPush && track) {
        try {
          track.requestFrame();
          pushed += 1;
        } catch {
        }
      }
    }
  });
  return {
    canvas,
    /** 已投给编码器的帧数。 */
    get pushedFrames() {
      return pushed;
    },
    /** 目标帧率（0 表示不设上限）。 */
    get targetFps() {
      return driver.targetFps;
    },
    /** 开始合成。 */
    start() {
      driver.start();
    },
    /** 停止合成。 */
    stop() {
      driver.stop();
    },
    /** 取得可录制的 canvas 流（调用后才会真正建流）。 */
    captureStream() {
      return ensureStream();
    },
    /** 记录一次点击，用于操作高亮。 */
    pulse: pulses.pulse
  };
}
function createFrameRelay(video, options = {}) {
  const fps = Number(options.fps) || 30;
  const settleMs = Math.max(0, Number(options.resizeSettleMs ?? 400));
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  let ctx = canvas.getContext("2d", { alpha: false });
  const pulses = createPulseLayer(options);
  let stream = null;
  let track = null;
  let pushed = 0;
  let locked = false;
  let pendingW = 0;
  let pendingH = 0;
  let pendingSince = 0;
  let resizeCount = 0;
  function ensureStream() {
    if (!stream) {
      stream = canvas.captureStream(0);
      track = stream.getVideoTracks()[0] || null;
    }
    return stream;
  }
  function applySize(w, h) {
    if (canvas.width === w && canvas.height === h) return false;
    canvas.width = w;
    canvas.height = h;
    ctx = canvas.getContext("2d", { alpha: false });
    resizeCount += 1;
    return true;
  }
  function syncSize(videoWidth, videoHeight, now) {
    const wantW = evenSize(videoWidth);
    const wantH = evenSize(videoHeight);
    if (!locked) {
      locked = true;
      applySize(wantW, wantH);
      return true;
    }
    if (canvas.width === wantW && canvas.height === wantH) {
      pendingW = 0;
      pendingH = 0;
      return false;
    }
    if (pendingW !== wantW || pendingH !== wantH) {
      pendingW = wantW;
      pendingH = wantH;
      pendingSince = now;
      return false;
    }
    if (settleMs > 0 && now - pendingSince < settleMs) return false;
    pendingW = 0;
    pendingH = 0;
    return applySize(wantW, wantH);
  }
  const driver = createFrameDriver(video, fps, {
    onTick(now, shouldPush, frame) {
      const source = frame || video;
      const videoWidth = video.videoWidth || (frame ? frame.displayWidth : 0);
      const videoHeight = video.videoHeight || (frame ? frame.displayHeight : 0);
      if (videoWidth && videoHeight) {
        syncSize(videoWidth, videoHeight, now);
        const cw = canvas.width;
        const ch = canvas.height;
        const scale = Math.min(cw / videoWidth, ch / videoHeight);
        const dw = Math.max(1, videoWidth * scale);
        const dh = Math.max(1, videoHeight * scale);
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        if (dw < cw - 0.5 || dh < ch - 0.5) {
          ctx.fillStyle = "#000000";
          ctx.fillRect(0, 0, cw, ch);
        }
        ctx.drawImage(source, 0, 0, videoWidth, videoHeight, dx, dy, dw, dh);
      }
      pulses.draw(ctx);
      if (shouldPush && track) {
        try {
          track.requestFrame();
          pushed += 1;
        } catch {
        }
      }
    }
  });
  return {
    canvas,
    /** 已投给编码器的帧数。 */
    get pushedFrames() {
      return pushed;
    },
    /** 目标帧率（0 表示不设上限）。 */
    get targetFps() {
      return driver.targetFps;
    },
    /** 画布尺寸改过几次（诊断用：正常情况下应接近 1）。 */
    get resizeCount() {
      return resizeCount;
    },
    /**
     * 开始中转。会等到拿到源的真实尺寸再建流，拿不到就返回 false 让调用方降级。
     * @returns {Promise<boolean>}
     */
    async start(timeoutMs = 3e3) {
      const deadline = Date.now() + Math.max(0, timeoutMs);
      while (!video || !video.videoWidth || !video.videoHeight) {
        if (Date.now() > deadline) return false;
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      applySize(evenSize(video.videoWidth), evenSize(video.videoHeight));
      locked = true;
      ensureStream();
      driver.start();
      return true;
    },
    /** 停止中转。 */
    stop() {
      driver.stop();
    },
    /** 取得可录制的 canvas 流。 */
    captureStream() {
      return ensureStream();
    },
    /** 记录一次点击，用于操作高亮。 */
    pulse: pulses.pulse
  };
}
function attachStreamToVideo(video, stream) {
  return new Promise((resolve) => {
    if (!video) {
      resolve(false);
      return;
    }
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    video.onloadedmetadata = () => {
      const playResult = video.play();
      if (playResult && typeof playResult.catch === "function") {
        playResult.then(() => done(true)).catch(() => done(false));
      } else {
        done(true);
      }
    };
    video.srcObject = stream;
    setTimeout(() => done(Boolean(video.videoWidth)), 3e3);
  });
}
const _hoisted_1$4 = { class: "frame" };
const _hoisted_2$4 = {
  key: 0,
  class: "placeholder"
};
const _hoisted_3$4 = {
  key: 2,
  class: "badge"
};
const _hoisted_4$4 = {
  key: 0,
  class: "caption"
};
const _hoisted_5$4 = { class: "cap-res" };
const _sfc_main$4 = /* @__PURE__ */ Object.assign({ name: "RegionPreview" }, {
  __name: "RegionPreview",
  props: {
    /** 整屏（或目标显示器）的实时流。 */
    stream: { type: Object, default: null },
    /** 选区在**采集流像素**里的矩形。 */
    region: { type: Object, default: null },
    /** 是否正在录制。 */
    recording: { type: Boolean, default: false }
  },
  setup(__props) {
    const props = __props;
    const holderRef = ref(null);
    const sourceVideoRef = ref(null);
    let compositor = null;
    let buildToken = 0;
    function teardown() {
      if (compositor) {
        compositor.stop();
        compositor = null;
      }
      if (holderRef.value) holderRef.value.innerHTML = "";
      const video = sourceVideoRef.value;
      if (video) video.srcObject = null;
    }
    async function rebuild() {
      const token = ++buildToken;
      teardown();
      const region = props.region;
      const video = sourceVideoRef.value;
      if (props.recording) return;
      if (!props.stream || !video || !region || region.width < 8 || region.height < 8) return;
      const attached = await attachStreamToVideo(video, props.stream);
      if (token !== buildToken || !attached) return;
      compositor = createRegionCompositor(video, { ...region }, { fps: 30 });
      compositor.start();
      const canvas = compositor.canvas;
      canvas.className = "crop-canvas";
      if (holderRef.value) holderRef.value.appendChild(canvas);
    }
    watch(
      [() => props.stream, () => props.region, () => props.recording, holderRef, sourceVideoRef],
      () => {
        void rebuild();
      },
      { immediate: true, flush: "post", deep: true }
    );
    onBeforeUnmount(() => {
      buildToken += 1;
      teardown();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["region-preview", { "is-recording": __props.recording }])
      }, [
        createElementVNode("video", {
          ref_key: "sourceVideoRef",
          ref: sourceVideoRef,
          class: "source-video",
          muted: "",
          playsinline: "",
          autoplay: ""
        }, null, 512),
        createElementVNode("div", _hoisted_1$4, [
          !__props.region || __props.region.width < 8 ? (openBlock(), createElementBlock("div", _hoisted_2$4, [
            createVNode(UiIcon, {
              name: "region",
              class: "ph-icon"
            }),
            _cache[0] || (_cache[0] = createElementVNode("p", { class: "ph-title" }, "还没有框选区域", -1)),
            _cache[1] || (_cache[1] = createElementVNode("p", { class: "ph-desc" }, "点「在屏幕上框选」，在真实桌面上拖出要录制的范围", -1))
          ])) : (openBlock(), createElementBlock("div", {
            key: 1,
            ref_key: "holderRef",
            ref: holderRef,
            class: "crop-holder"
          }, null, 512)),
          __props.recording ? (openBlock(), createElementBlock("span", _hoisted_3$4, [..._cache[2] || (_cache[2] = [
            createElementVNode("span", { class: "dot" }, null, -1),
            createTextVNode(" 录制中 ", -1)
          ])])) : createCommentVNode("", true)
        ]),
        __props.region && __props.region.width >= 8 ? (openBlock(), createElementBlock("p", _hoisted_4$4, [
          createVNode(UiIcon, {
            name: "info",
            class: "cap-icon"
          }),
          _cache[3] || (_cache[3] = createElementVNode("span", null, "红框内为录制范围", -1)),
          createElementVNode("span", _hoisted_5$4, toDisplayString(Math.round(__props.region.width)) + " × " + toDisplayString(Math.round(__props.region.height)), 1)
        ])) : createCommentVNode("", true)
      ], 2);
    };
  }
});
const RegionPreview = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-96e4419f"]]);
const _hoisted_1$3 = { class: "region" };
const _hoisted_2$3 = {
  key: 0,
  class: "pick-empty"
};
const _hoisted_3$3 = { class: "pick-title" };
const _hoisted_4$3 = { class: "pick-desc" };
const _hoisted_5$3 = {
  key: 1,
  class: "pick-done"
};
const _hoisted_6$3 = { class: "pick-title" };
const _hoisted_7$3 = { class: "pick-desc" };
const _hoisted_8$3 = { key: 0 };
const _hoisted_9$2 = { class: "pick-actions" };
const _hoisted_10$2 = ["disabled"];
const _hoisted_11$2 = ["disabled"];
const _hoisted_12$1 = { class: "pick-hint" };
const _hoisted_13$1 = {
  key: 1,
  class: "float-bar"
};
const _hoisted_14$1 = { class: "float-inner" };
const _hoisted_15$1 = { class: "float-group" };
const _hoisted_16 = { class: "float-group" };
const _hoisted_17 = ["disabled"];
const _sfc_main$3 = /* @__PURE__ */ Object.assign({ name: "RegionPick" }, {
  __name: "RegionPick",
  props: {
    /** 框选结果（DIP 屏幕坐标）；未框选时为 null。 */
    rect: { type: Object, default: null },
    /** 选区所在的显示器（用于显示是第几块屏）。 */
    display: { type: Object, default: null },
    /** 该显示器在 getAllDisplays 里的序号（0 起），仅用于「屏幕 N」文案。 */
    displayIndex: { type: Number, default: 0 },
    /** 选区在采集流里的像素矩形（录制真正裁剪用的范围）。 */
    pixel: { type: Object, default: null },
    /** 目标屏幕的实时流：框选完成后用它渲染红框内的预览。 */
    stream: { type: Object, default: null },
    /** 当前偏好。 */
    prefs: { type: Object, required: true },
    /** 是否正在准备录制。 */
    busy: { type: Boolean, default: false },
    /** 是否正在框选中。 */
    picking: { type: Boolean, default: false },
    /** 是否正在录制。 */
    recording: { type: Boolean, default: false },
    /**
     * 是否显示底部悬浮控制栏。
     * 框选完成后右侧配置面板会自动出现（用户要求），两者都摆一份勾选项既冗余又挤占预览，
     * 所以面板出现时由 App 把这里关掉。
     */
    showFloatBar: { type: Boolean, default: true }
  },
  emits: ["pick", "clear", "update:audio", "update:ops", "start"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const ops = computed(() => opsForMode("region"));
    const OP_META = {
      pointer: { label: "鼠标指针", icon: "pointer" },
      click: { label: "点击", icon: "click" },
      key: { label: "按键", icon: "keyboard" }
    };
    const hasRect = computed(() => Boolean(props.rect && props.rect.width > 1 && props.rect.height > 1));
    const sizeText = computed(() => {
      if (!hasRect.value) return "";
      const px = props.pixel;
      if (px && px.width > 0 && px.height > 0) return `${px.width} × ${px.height}`;
      return `${Math.round(props.rect.width)} × ${Math.round(props.rect.height)}`;
    });
    const posText = computed(() => {
      if (!hasRect.value) return "";
      const r = props.rect;
      return `屏幕坐标 ${Math.round(r.x)}, ${Math.round(r.y)}`;
    });
    const pickLabel = computed(() => {
      if (props.picking) return "正在框选…";
      return hasRect.value ? "重新框选" : "在屏幕上框选";
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$3, [
        createElementVNode("div", {
          class: normalizeClass(["pick-stage", { "has-rect": hasRect.value, picking: __props.picking }])
        }, [
          !hasRect.value ? (openBlock(), createElementBlock("div", _hoisted_2$3, [
            createVNode(UiIcon, {
              name: "region",
              class: "pick-icon"
            }),
            createElementVNode("p", _hoisted_3$3, toDisplayString(__props.picking ? "请在弹出的覆盖层上拖拽" : "在真实屏幕上框选要录制的区域"), 1),
            createElementVNode("p", _hoisted_4$3, toDisplayString(__props.picking ? "拖动鼠标画出范围，按 Esc 取消" : "点击下方按钮后，桌面上会盖一层半透明遮罩，直接对着屏幕拖出范围"), 1)
          ])) : (openBlock(), createElementBlock("div", _hoisted_5$3, [
            createVNode(UiIcon, {
              name: "check",
              class: "pick-done-icon"
            }),
            createElementVNode("p", _hoisted_6$3, "已框选 " + toDisplayString(sizeText.value), 1),
            createElementVNode("p", _hoisted_7$3, [
              createTextVNode(toDisplayString(posText.value), 1),
              __props.display ? (openBlock(), createElementBlock("span", _hoisted_8$3, " · 屏幕 " + toDisplayString(__props.displayIndex + 1), 1)) : createCommentVNode("", true)
            ])
          ]))
        ], 2),
        hasRect.value ? (openBlock(), createBlock(RegionPreview, {
          key: 0,
          class: "pick-live",
          stream: __props.stream,
          region: __props.pixel,
          recording: __props.recording
        }, null, 8, ["stream", "region", "recording"])) : createCommentVNode("", true),
        createElementVNode("div", _hoisted_9$2, [
          createElementVNode("button", {
            type: "button",
            class: "pick-btn",
            disabled: __props.busy || __props.picking,
            onClick: _cache[0] || (_cache[0] = ($event) => emit("pick"))
          }, [
            createVNode(UiIcon, {
              name: "region",
              class: "pick-btn-icon"
            }),
            createElementVNode("span", null, toDisplayString(pickLabel.value), 1)
          ], 8, _hoisted_10$2),
          hasRect.value ? (openBlock(), createElementBlock("button", {
            key: 0,
            type: "button",
            class: "pick-clear",
            disabled: __props.busy || __props.picking,
            onClick: _cache[1] || (_cache[1] = ($event) => emit("clear"))
          }, " 清除 ", 8, _hoisted_11$2)) : createCommentVNode("", true),
          createElementVNode("p", _hoisted_12$1, [
            createVNode(UiIcon, {
              name: "info",
              class: "pick-hint-icon"
            }),
            _cache[5] || (_cache[5] = createElementVNode("span", null, "遮罩覆盖全部显示器，跨屏也能一次画完；录制时取选区主要所在的那块屏幕", -1))
          ])
        ]),
        __props.showFloatBar ? (openBlock(), createElementBlock("div", _hoisted_13$1, [
          createElementVNode("div", _hoisted_14$1, [
            createElementVNode("div", _hoisted_15$1, [
              _cache[6] || (_cache[6] = createElementVNode("span", { class: "float-label" }, "声音录制", -1)),
              createVNode(UiCheck, {
                "model-value": __props.prefs.audio.speaker,
                label: "扬声器",
                icon: "speaker",
                disabled: __props.busy,
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => emit("update:audio", { ...__props.prefs.audio, speaker: !__props.prefs.audio.speaker }))
              }, null, 8, ["model-value", "disabled"]),
              createVNode(UiCheck, {
                "model-value": __props.prefs.audio.microphone,
                label: "麦克风",
                icon: "mic",
                disabled: __props.busy,
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => emit("update:audio", { ...__props.prefs.audio, microphone: !__props.prefs.audio.microphone }))
              }, null, 8, ["model-value", "disabled"])
            ]),
            _cache[8] || (_cache[8] = createElementVNode("span", { class: "divider" }, null, -1)),
            createElementVNode("div", _hoisted_16, [
              _cache[7] || (_cache[7] = createElementVNode("span", { class: "float-label" }, "操作录制", -1)),
              (openBlock(true), createElementBlock(Fragment, null, renderList(ops.value, (key) => {
                return openBlock(), createBlock(UiCheck, {
                  key,
                  "model-value": __props.prefs.ops[key],
                  label: OP_META[key].label,
                  icon: OP_META[key].icon,
                  disabled: __props.busy,
                  "onUpdate:modelValue": ($event) => emit("update:ops", { ...__props.prefs.ops, [key]: !__props.prefs.ops[key] })
                }, null, 8, ["model-value", "label", "icon", "disabled", "onUpdate:modelValue"]);
              }), 128))
            ]),
            createElementVNode("button", {
              type: "button",
              class: "float-start",
              disabled: __props.busy || !hasRect.value || __props.picking,
              onClick: _cache[4] || (_cache[4] = ($event) => emit("start"))
            }, [
              createVNode(UiIcon, {
                name: "play",
                class: "float-start-icon"
              }),
              createElementVNode("span", null, toDisplayString(__props.busy ? "准备中…" : "开始录制"), 1)
            ], 8, _hoisted_17)
          ])
        ])) : createCommentVNode("", true)
      ]);
    };
  }
});
const RegionPick = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-2ba11464"]]);
const ID_SEGMENT = 408125543;
const ID_INFO = 357149030;
const ID_TIMECODESCALE = 2807729;
const ID_DURATION = 17545;
function vintLength(byte) {
  if (byte === 0) return 0;
  let length = 1;
  let mask = 128;
  while (!(byte & mask)) {
    mask >>= 1;
    length++;
  }
  return length;
}
function readVint(bytes, offset, isId) {
  const first = bytes[offset];
  const length = vintLength(first);
  if (!length || offset + length > bytes.length) return null;
  if (isId) {
    let value2 = 0;
    for (let i = 0; i < length; i++) value2 = value2 * 256 + bytes[offset + i];
    return { length, value: value2 };
  }
  let value = first & 255 >> length;
  for (let i = 1; i < length; i++) value = value * 256 + bytes[offset + i];
  const isUnknown = value === Math.pow(2, 7 * length) - 1;
  return { length, value, isUnknown };
}
function encodeSize(value) {
  for (let length = 1; length <= 8; length++) {
    if (value <= Math.pow(2, 7 * length) - 2) {
      const out = new Uint8Array(length);
      let rest = value;
      for (let i = length - 1; i >= 0; i--) {
        out[i] = rest % 256;
        rest = Math.floor(rest / 256);
      }
      out[0] |= 128 >> length - 1;
      return out;
    }
  }
  throw new Error("EBML 大小超出可编码范围");
}
function encodeId(id) {
  const bytes = [];
  let value = id;
  while (value > 0) {
    bytes.unshift(value % 256);
    value = Math.floor(value / 256);
  }
  return new Uint8Array(bytes);
}
function eachElement(bytes, start, end, visit) {
  let offset = start;
  while (offset < end) {
    const elementStart = offset;
    const id = readVint(bytes, offset, true);
    if (!id) return;
    const size = readVint(bytes, offset + id.length, false);
    if (!size) return;
    const sizeFieldStart = offset + id.length;
    const dataStart = sizeFieldStart + size.length;
    const dataEnd = size.isUnknown ? end : Math.min(dataStart + size.value, end);
    const stop = visit({
      elementStart,
      id: id.value,
      idLength: id.length,
      dataStart,
      dataEnd,
      sizeFieldStart,
      sizeFieldLength: size.length,
      sizeValue: size.value,
      isUnknown: size.isUnknown
    });
    if (stop === false) return;
    offset = dataEnd;
  }
}
function inspectInfo(bytes, start, end) {
  let scaleNs = 1e6;
  let durationRange = null;
  eachElement(bytes, start, end, (el) => {
    if (el.id === ID_TIMECODESCALE) {
      let value = 0;
      for (let i = el.dataStart; i < el.dataEnd; i++) value = value * 256 + bytes[i];
      if (value > 0) scaleNs = value;
    } else if (el.id === ID_DURATION) {
      durationRange = { start: el.elementStart, end: el.dataEnd };
    }
  });
  return { scaleNs, durationRange };
}
async function patchWebmDuration(blob, durationMs) {
  if (!blob || !(durationMs > 0)) return blob;
  try {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (bytes.length < 32) return blob;
    let segment = null;
    eachElement(bytes, 0, bytes.length, (el) => {
      if (el.id === ID_SEGMENT) {
        segment = el;
        return false;
      }
      return true;
    });
    if (!segment) return blob;
    let info = null;
    eachElement(bytes, segment.dataStart, segment.dataEnd, (el) => {
      if (el.id === ID_INFO) {
        info = el;
        return false;
      }
      return true;
    });
    if (!info) return blob;
    const { scaleNs, durationRange } = inspectInfo(bytes, info.dataStart, info.dataEnd);
    const durationInScale = durationMs * 1e6 / scaleNs;
    if (!Number.isFinite(durationInScale) || durationInScale <= 0) return blob;
    const durationId = encodeId(ID_DURATION);
    const durationPayload = new Uint8Array(8);
    new DataView(durationPayload.buffer).setFloat64(0, durationInScale, false);
    const durationSize = encodeSize(durationPayload.length);
    const durationElement = new Uint8Array(durationId.length + durationSize.length + durationPayload.length);
    durationElement.set(durationId, 0);
    durationElement.set(durationSize, durationId.length);
    durationElement.set(durationPayload, durationId.length + durationSize.length);
    const infoData = bytes.subarray(info.dataStart, info.dataEnd);
    const keepFrom = durationRange ? durationRange.start - info.dataStart : infoData.length;
    const keepTo = durationRange ? durationRange.end - info.dataStart : infoData.length;
    const infoDataNew = new Uint8Array(keepFrom + (infoData.length - keepTo) + durationElement.length);
    infoDataNew.set(infoData.subarray(0, keepFrom), 0);
    infoDataNew.set(infoData.subarray(keepTo), keepFrom);
    infoDataNew.set(durationElement, keepFrom + (infoData.length - keepTo));
    const infoId = encodeId(ID_INFO);
    const infoSize = encodeSize(infoDataNew.length);
    const infoElement = new Uint8Array(infoId.length + infoSize.length + infoDataNew.length);
    infoElement.set(infoId, 0);
    infoElement.set(infoSize, infoId.length);
    infoElement.set(infoDataNew, infoId.length + infoSize.length);
    const before = bytes.subarray(0, info.sizeFieldStart - infoId.length);
    const after = bytes.subarray(info.dataEnd);
    const delta = infoElement.length - (info.dataEnd - (info.sizeFieldStart - infoId.length));
    let rebuilt;
    if (!segment.isUnknown && segment.sizeValue >= 0) {
      const newSegmentSize = segment.sizeValue + delta;
      const segmentSize = encodeSize(newSegmentSize);
      const segmentId = encodeId(ID_SEGMENT);
      const headEnd = segment.sizeFieldStart - segmentId.length;
      const segmentHead = new Uint8Array(segmentId.length + segmentSize.length);
      segmentHead.set(segmentId, 0);
      segmentHead.set(segmentSize, segmentId.length);
      rebuilt = new Uint8Array(headEnd + segmentHead.length + (bytes.length - segment.dataStart) + delta);
      rebuilt.set(bytes.subarray(0, headEnd), 0);
      rebuilt.set(segmentHead, headEnd);
      rebuilt.set(bytes.subarray(segment.dataStart, info.sizeFieldStart - segmentId.length), headEnd + segmentHead.length);
      rebuilt.set(infoElement, headEnd + segmentHead.length + (info.sizeFieldStart - segmentId.length - segment.dataStart));
      rebuilt.set(after, headEnd + segmentHead.length + (info.sizeFieldStart - segmentId.length - segment.dataStart) + infoElement.length);
    } else {
      rebuilt = new Uint8Array(before.length + infoElement.length + after.length);
      rebuilt.set(before, 0);
      rebuilt.set(infoElement, before.length);
      rebuilt.set(after, before.length + infoElement.length);
    }
    return new Blob([rebuilt], { type: blob.type || "video/webm" });
  } catch (error) {
    if (typeof console !== "undefined") console.warn("[屏幕录制] 写入 WebM 时长失败，保留原始文件", error);
    return blob;
  }
}
const MIME_CANDIDATES = [
  { mimeType: "video/mp4;codecs=avc1.640028,mp4a.40.2", ext: "mp4", label: "MP4 (H.264 High + AAC)" },
  { mimeType: "video/mp4;codecs=avc1.4d002a,mp4a.40.2", ext: "mp4", label: "MP4 (H.264 Main + AAC)" },
  { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4", label: "MP4 (H.264 Baseline + AAC)" },
  // MP4 完全不可用时才退 WebM：能录，但兼容性不如 MP4。
  { mimeType: "video/webm;codecs=vp9,opus", ext: "webm", label: "WebM (VP9 + Opus)" },
  { mimeType: "video/webm;codecs=vp8,opus", ext: "webm", label: "WebM (VP8 + Opus)" },
  { mimeType: "video/webm", ext: "webm", label: "WebM" }
];
function pickMimeType() {
  if (typeof window === "undefined" || typeof window.MediaRecorder !== "function") return null;
  const supports = typeof window.MediaRecorder.isTypeSupported === "function" ? (type) => window.MediaRecorder.isTypeSupported(type) : () => false;
  for (const candidate of MIME_CANDIDATES) {
    if (supports(candidate.mimeType)) return candidate;
  }
  return { mimeType: "", ext: "webm", label: "默认格式" };
}
function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1e3));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const seconds = total % 60;
  const pad = (value) => String(value).padStart(2, "0");
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
function formatSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index++;
  }
  return `${value < 10 && index > 0 ? value.toFixed(1) : Math.round(value)} ${units[index]}`;
}
function defaultFileName(ext = "mp4", mode = "fullscreen") {
  const now = /* @__PURE__ */ new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const label = { fullscreen: "全屏", window: "窗口", region: "区域" }[mode] || "录制";
  return `录屏-${label}-${stamp}.${ext}`;
}
function mergeStreams(videoStream, microphoneStream) {
  if (!microphoneStream || !microphoneStream.getAudioTracks().length) return videoStream;
  const merged = new MediaStream();
  for (const track of videoStream.getVideoTracks()) merged.addTrack(track);
  const screenAudio = videoStream.getAudioTracks();
  for (const track of screenAudio) merged.addTrack(track);
  for (const track of microphoneStream.getAudioTracks()) merged.addTrack(track);
  return merged;
}
function waitForCaptureSettled(video, options = {}) {
  const minDelayMs = Math.max(0, Number(options.minDelayMs ?? 100));
  const wantFrames = Math.max(1, Number(options.frames ?? 2));
  const extraBudgetMs = Math.max(0, Number(options.extraBudgetMs ?? 200));
  const totalBudgetMs = minDelayMs + extraBudgetMs;
  const canWatchFrames = Boolean(video && typeof video.requestVideoFrameCallback === "function");
  return new Promise((resolve) => {
    const startedAt = Date.now();
    let frames = 0;
    let settled = false;
    let frameHandle = null;
    const finish = (timedOut) => {
      if (settled) return;
      settled = true;
      if (frameHandle !== null && canWatchFrames) {
        try {
          video.cancelVideoFrameCallback(frameHandle);
        } catch {
        }
      }
      clearTimeout(budgetTimer);
      resolve({ frames, waitedMs: Date.now() - startedAt, timedOut });
    };
    const check = () => {
      if (settled) return;
      const timeReady = Date.now() - startedAt >= minDelayMs;
      const framesReady = !canWatchFrames || frames >= wantFrames;
      if (timeReady && framesReady) {
        finish(false);
        return;
      }
      if (canWatchFrames) frameHandle = video.requestVideoFrameCallback(onFrame);
      else setTimeout(check, 20);
    };
    const onFrame = () => {
      frames += 1;
      check();
    };
    const budgetTimer = setTimeout(() => finish(true), totalBudgetMs);
    check();
  });
}
function stopStream(stream) {
  if (!stream) return;
  try {
    for (const track of stream.getTracks()) track.stop();
  } catch {
  }
}
function createRecordingSession(options = {}) {
  const { stream, fps = 30, videoBitsPerSecond, audioBitsPerSecond } = options;
  const format = pickMimeType();
  let recorder = null;
  let chunks = [];
  let startedAt = 0;
  let stoppedAt = 0;
  let timer = null;
  const listeners = { tick: [], stop: [], error: [] };
  function emit(type, payload) {
    for (const handler of listeners[type] || []) {
      try {
        handler(payload);
      } catch (error) {
        if (typeof console !== "undefined") console.error("[屏幕录制] 监听器异常", error);
      }
    }
  }
  const session = {
    /** 本次使用的编码格式信息。 */
    format,
    /** 录制是否进行中。 */
    get active() {
      return Boolean(recorder && recorder.state === "recording");
    },
    /** 已录制毫秒数。 */
    get elapsed() {
      if (!startedAt) return 0;
      return (stoppedAt || Date.now()) - startedAt;
    },
    /**
     * 已落到分片里的字节数。
     *
     * 悬浮控制条要显示「录了多大」，让用户对磁盘占用有个感觉（录 4K 时尤其需要）。
     * MediaRecorder 每秒切一次分片（见 start(1000)），所以这个值是滞后的但够用；
     * 不要为了精确去读 recorder 内部状态 —— 那是没有公开接口的。
     */
    get bytes() {
      let total = 0;
      for (const chunk of chunks) total += chunk.size || 0;
      return total;
    },
    /** 注册监听，返回取消函数。 */
    on(type, handler) {
      if (!listeners[type]) return () => {
      };
      listeners[type].push(handler);
      return () => {
        const index = listeners[type].indexOf(handler);
        if (index >= 0) listeners[type].splice(index, 1);
      };
    },
    /** 开始录制。 */
    start() {
      if (typeof window === "undefined" || typeof window.MediaRecorder !== "function") {
        return { ok: false, code: "NOT_SUPPORTED", message: "当前环境不支持 MediaRecorder" };
      }
      if (!stream) return { ok: false, code: "NO_STREAM", message: "没有可录制的流" };
      try {
        const recorderOptions = { videoBitsPerSecond, audioBitsPerSecond };
        if (format && format.mimeType) recorderOptions.mimeType = format.mimeType;
        recorder = new window.MediaRecorder(stream, recorderOptions);
      } catch (error) {
        return { ok: false, code: "INTERNAL", message: error == null ? void 0 : error.message };
      }
      chunks = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = (event) => {
        emit("error", (event == null ? void 0 : event.error) || event);
      };
      recorder.onstop = async () => {
        stoppedAt = Date.now();
        const type = recorder && recorder.mimeType || format && format.mimeType || "video/webm";
        const raw = new Blob(chunks, { type });
        const duration = session.elapsed;
        let blob = raw;
        if (/webm/i.test(type)) {
          try {
            blob = await patchWebmDuration(raw, duration);
          } catch {
            blob = raw;
          }
        }
        emit("stop", { blob, duration, format });
      };
      try {
        recorder.start(1e3);
      } catch (error) {
        return { ok: false, code: "INTERNAL", message: error == null ? void 0 : error.message };
      }
      startedAt = Date.now();
      stoppedAt = 0;
      timer = setInterval(() => emit("tick", { elapsed: session.elapsed, bytes: session.bytes }), 250);
      return { ok: true, format };
    },
    /** 结束录制；返回的 Promise 在数据封装完成后兑现。 */
    stop() {
      return new Promise((resolve) => {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        if (!recorder || recorder.state === "inactive") {
          resolve(null);
          return;
        }
        const done = session.on("stop", (payload) => {
          done();
          resolve(payload);
        });
        try {
          recorder.stop();
        } catch {
          done();
          resolve(null);
        }
      });
    },
    /** 立刻丢弃录制（出错清理用）。 */
    abort() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      try {
        if (recorder && recorder.state !== "inactive") recorder.stop();
      } catch {
      }
      chunks = [];
      startedAt = 0;
      stoppedAt = 0;
    }
  };
  return session;
}
function runCountdown(seconds, { onTick, onDone } = {}) {
  const total = Math.max(0, Number(seconds) || 0);
  if (total <= 0) {
    if (onDone) onDone();
    return () => {
    };
  }
  const endAt = Date.now() + total * 1e3;
  let raf = null;
  let finished = false;
  const step = () => {
    const remain = endAt - Date.now();
    if (remain <= 0) {
      if (!finished) {
        finished = true;
        if (onDone) onDone();
      }
      return;
    }
    if (onTick) onTick({ remain, remainingSeconds: Math.ceil(remain / 1e3) });
    raf = requestAnimationFrame(step);
  };
  if (typeof requestAnimationFrame === "function") raf = requestAnimationFrame(step);
  else raf = setTimeout(step, 100);
  return () => {
    finished = true;
    if (typeof cancelAnimationFrame === "function" && raf) cancelAnimationFrame(raf);
    else if (raf) clearTimeout(raf);
  };
}
const _hoisted_1$2 = ["role", "aria-label"];
const _hoisted_2$2 = { class: "clock" };
const _hoisted_3$2 = {
  key: 0,
  class: "size"
};
const _hoisted_4$2 = { class: "mode" };
const _hoisted_5$2 = {
  key: 1,
  class: "offline"
};
const _hoisted_6$2 = {
  key: 2,
  class: "hint"
};
const _hoisted_7$2 = ["disabled", "aria-label"];
const _hoisted_8$2 = { class: "stop-text" };
const _sfc_main$2 = /* @__PURE__ */ Object.assign({ name: "RecordingBar" }, {
  __name: "RecordingBar",
  props: {
    /** 已录制毫秒数。 */
    elapsed: { type: Number, default: 0 },
    /** 当前模式。 */
    mode: { type: String, default: "fullscreen" },
    /** 是否正在收尾保存。 */
    saving: { type: Boolean, default: false },
    /** 保存进度文案。 */
    savingText: { type: String, default: "" },
    /** 当前录到的容量（字节）。 */
    size: { type: Number, default: 0 },
    /** 是否渲染为置顶悬浮窗的形态。 */
    floating: { type: Boolean, default: false },
    /** 是否允许按住拖动（只有置顶悬浮窗能拖）。 */
    draggable: { type: Boolean, default: false },
    /** 与主窗口的信令是否仍然连通；断了要如实说，而不是假装还在录。 */
    connected: { type: Boolean, default: true }
  },
  emits: ["stop", "dragstart", "dragmove", "dragend"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const modeLabel = computed(() => ({
      fullscreen: "全屏录制",
      window: "窗口录制",
      region: "区域录制"
    })[props.mode] || "录制");
    const clock = computed(() => formatDuration(props.elapsed));
    const sizeText = computed(() => props.size > 0 ? formatSize(props.size) : "");
    const dragging = ref(false);
    let activePointer = null;
    function onPointerDown(event) {
      var _a, _b;
      if (!props.draggable || activePointer !== null) return;
      if (event.button !== 0 || !event.isPrimary) return;
      if ((_b = (_a = event.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, 'button, a, input, [role="button"]')) return;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        return;
      }
      activePointer = event.pointerId;
      dragging.value = true;
      emit("dragstart");
    }
    function onPointerMove(event) {
      if (activePointer !== event.pointerId) return;
      emit("dragmove");
    }
    function onPointerUp(event) {
      if (activePointer !== event.pointerId) return;
      activePointer = null;
      dragging.value = false;
      emit("dragend");
    }
    onBeforeUnmount(() => {
      if (activePointer !== null) {
        activePointer = null;
        dragging.value = false;
        emit("dragend");
      }
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["rec-bar", { "is-saving": __props.saving, "is-floating": __props.floating, "is-dragging": dragging.value, "is-disconnected": !__props.connected }]),
        role: __props.floating ? "toolbar" : "status",
        "aria-label": `${modeLabel.value}进行中，已录制 ${clock.value}`,
        onPointerdown: onPointerDown,
        onPointermove: onPointerMove,
        onPointerup: onPointerUp,
        onPointercancel: onPointerUp,
        onLostpointercapture: onPointerUp
      }, [
        _cache[1] || (_cache[1] = createElementVNode("span", {
          class: "pulse",
          "aria-hidden": "true"
        }, [
          createElementVNode("span", { class: "ring" }),
          createElementVNode("span", { class: "core" })
        ], -1)),
        createElementVNode("span", _hoisted_2$2, toDisplayString(clock.value), 1),
        sizeText.value ? (openBlock(), createElementBlock("span", _hoisted_3$2, toDisplayString(sizeText.value), 1)) : createCommentVNode("", true),
        _cache[2] || (_cache[2] = createElementVNode("span", {
          class: "sep",
          "aria-hidden": "true"
        }, null, -1)),
        createElementVNode("span", _hoisted_4$2, toDisplayString(modeLabel.value), 1),
        !__props.connected ? (openBlock(), createElementBlock("span", _hoisted_5$2, "与录制窗口失联")) : (openBlock(), createElementBlock("span", _hoisted_6$2, "按 F10 结束")),
        createElementVNode("button", {
          type: "button",
          class: "stop",
          disabled: __props.saving,
          "aria-label": __props.saving ? __props.savingText || "保存中" : "结束录制",
          onClick: _cache[0] || (_cache[0] = ($event) => emit("stop"))
        }, [
          createVNode(UiIcon, {
            name: "stop",
            class: "stop-icon"
          }),
          createElementVNode("span", _hoisted_8$2, toDisplayString(__props.saving ? __props.savingText || "保存中…" : "结束"), 1)
        ], 8, _hoisted_7$2)
      ], 42, _hoisted_1$2);
    };
  }
});
const RecordingBar = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-93ecb76d"]]);
const _hoisted_1$1 = { class: "result" };
const _hoisted_2$1 = { class: "stage" };
const _hoisted_3$1 = ["src"];
const _hoisted_4$1 = {
  key: 1,
  class: "empty"
};
const _hoisted_5$1 = { class: "meta" };
const _hoisted_6$1 = { class: "stats" };
const _hoisted_7$1 = { class: "stat" };
const _hoisted_8$1 = { class: "stat" };
const _hoisted_9$1 = { class: "stat" };
const _hoisted_10$1 = {
  key: 0,
  class: "saved"
};
const _hoisted_11$1 = {
  key: 1,
  class: "unsaved"
};
const _hoisted_12 = {
  key: 2,
  class: "unsaved"
};
const _hoisted_13 = {
  key: 3,
  class: "unsaved"
};
const _hoisted_14 = { class: "buttons" };
const _hoisted_15 = ["disabled"];
const _sfc_main$1 = /* @__PURE__ */ Object.assign({ name: "ResultPanel" }, {
  __name: "ResultPanel",
  props: {
    /** 录制结果，null 表示未生成。 */
    result: { type: Object, default: null },
    /** 是否正在保存。 */
    saving: { type: Boolean, default: false },
    /** 是否已保存到磁盘。 */
    saved: { type: Boolean, default: false },
    /** 保存后的真实路径。 */
    savedPath: { type: String, default: "" },
    /** 保存方式说明。 */
    savedVia: { type: String, default: "" },
    /** 自动保存的说明（失败原因 / 未找到目录等）；空串表示没有要说的话。 */
    autoSaveNote: { type: String, default: "" },
    /** 是否开启了自动保存。 */
    autoSave: { type: Boolean, default: false }
  },
  emits: ["save", "discard", "reveal", "copy-path"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const videoRef = ref(null);
    const url = computed(() => {
      var _a;
      return ((_a = props.result) == null ? void 0 : _a.blob) ? URL.createObjectURL(props.result.blob) : "";
    });
    watch(url, (next, previous) => {
      const video = videoRef.value;
      if (video) {
        video.src = next || "";
        video.load();
      }
      if (previous) URL.revokeObjectURL(previous);
    });
    const viaText = computed(() => ({
      "host-file-write": "已写入指定位置",
      "browser-download": "已通过保存对话框保存",
      none: "保存失败"
    })[props.savedVia] || "");
    const durationText = computed(() => {
      var _a;
      return formatDuration(((_a = props.result) == null ? void 0 : _a.duration) || 0);
    });
    const sizeText = computed(() => {
      var _a, _b;
      return formatSize(((_b = (_a = props.result) == null ? void 0 : _a.blob) == null ? void 0 : _b.size) || 0);
    });
    return (_ctx, _cache) => {
      var _a, _b, _c;
      return openBlock(), createElementBlock("div", _hoisted_1$1, [
        createElementVNode("div", _hoisted_2$1, [
          url.value ? (openBlock(), createElementBlock("video", {
            key: 0,
            ref_key: "videoRef",
            ref: videoRef,
            class: "video",
            src: url.value,
            controls: "",
            playsinline: ""
          }, null, 8, _hoisted_3$1)) : (openBlock(), createElementBlock("div", _hoisted_4$1, [
            createVNode(UiIcon, {
              name: "info",
              class: "empty-icon"
            }),
            _cache[4] || (_cache[4] = createElementVNode("p", { class: "empty-text" }, "还没有录制结果", -1))
          ]))
        ]),
        createElementVNode("div", _hoisted_5$1, [
          createElementVNode("div", _hoisted_6$1, [
            createElementVNode("span", _hoisted_7$1, [
              createElementVNode("b", null, toDisplayString(durationText.value), 1),
              _cache[5] || (_cache[5] = createTextVNode(" 时长", -1))
            ]),
            createElementVNode("span", _hoisted_8$1, [
              createElementVNode("b", null, toDisplayString(sizeText.value), 1),
              _cache[6] || (_cache[6] = createTextVNode(" 容量", -1))
            ]),
            createElementVNode("span", _hoisted_9$1, [
              createElementVNode("b", null, toDisplayString(((_c = (_b = (_a = __props.result) == null ? void 0 : _a.format) == null ? void 0 : _b.ext) == null ? void 0 : _c.toUpperCase()) || "MP4"), 1),
              _cache[7] || (_cache[7] = createTextVNode(" 格式", -1))
            ])
          ]),
          __props.saved ? (openBlock(), createElementBlock("p", _hoisted_10$1, [
            createVNode(UiIcon, {
              name: "check",
              stroke: 3,
              class: "saved-icon"
            }),
            createElementVNode("span", null, [
              createTextVNode(toDisplayString(viaText.value), 1),
              __props.savedPath ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createTextVNode("：" + toDisplayString(__props.savedPath), 1)
              ], 64)) : createCommentVNode("", true)
            ])
          ])) : __props.autoSaveNote ? (openBlock(), createElementBlock("p", _hoisted_11$1, [
            createVNode(UiIcon, {
              name: "alert",
              class: "unsaved-icon"
            }),
            createElementVNode("span", null, toDisplayString(__props.autoSaveNote), 1)
          ])) : __props.autoSave && __props.saving ? (openBlock(), createElementBlock("p", _hoisted_12, [
            createVNode(UiIcon, {
              name: "folder",
              class: "unsaved-icon"
            }),
            _cache[8] || (_cache[8] = createElementVNode("span", null, "正在自动保存到系统视频目录…", -1))
          ])) : (openBlock(), createElementBlock("p", _hoisted_13, [
            createVNode(UiIcon, {
              name: "alert",
              class: "unsaved-icon"
            }),
            _cache[9] || (_cache[9] = createElementVNode("span", null, "录像还在内存里，请点击「保存录像」写入磁盘。", -1))
          ])),
          createElementVNode("div", _hoisted_14, [
            createElementVNode("button", {
              type: "button",
              class: "primary",
              disabled: __props.saving,
              onClick: _cache[0] || (_cache[0] = ($event) => emit("save"))
            }, [
              createVNode(UiIcon, {
                name: "folder",
                class: "btn-icon"
              }),
              createElementVNode("span", null, toDisplayString(__props.saving ? "保存中…" : __props.saved ? "另存为" : "保存录像"), 1)
            ], 8, _hoisted_15),
            __props.savedPath ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "ghost",
              onClick: _cache[1] || (_cache[1] = ($event) => emit("reveal"))
            }, [
              createVNode(UiIcon, {
                name: "folder",
                class: "btn-icon"
              }),
              _cache[10] || (_cache[10] = createElementVNode("span", null, "打开位置", -1))
            ])) : createCommentVNode("", true),
            __props.savedPath ? (openBlock(), createElementBlock("button", {
              key: 1,
              type: "button",
              class: "ghost",
              onClick: _cache[2] || (_cache[2] = ($event) => emit("copy-path"))
            }, [
              createVNode(UiIcon, {
                name: "copy",
                class: "btn-icon"
              }),
              _cache[11] || (_cache[11] = createElementVNode("span", null, "复制路径", -1))
            ])) : createCommentVNode("", true),
            createElementVNode("button", {
              type: "button",
              class: "ghost",
              onClick: _cache[3] || (_cache[3] = ($event) => emit("discard"))
            }, [
              createVNode(UiIcon, {
                name: "close",
                class: "btn-icon"
              }),
              _cache[12] || (_cache[12] = createElementVNode("span", null, "重新录制", -1))
            ])
          ])
        ])
      ]);
    };
  }
});
const ResultPanel = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-06878d16"]]);
function physicalSizeOf(display) {
  const bounds = (display == null ? void 0 : display.bounds) || (display == null ? void 0 : display.workArea) || null;
  if (!bounds) return null;
  const factor = Number(display == null ? void 0 : display.scaleFactor) > 0 ? Number(display.scaleFactor) : 1;
  const width = Math.round(Number(bounds.width) * factor);
  const height = Math.round(Number(bounds.height) * factor);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
  return { width, height };
}
function buildScreenIdMap(displays) {
  const map = {};
  const list = Array.isArray(displays) ? displays : [];
  list.forEach((display, index) => {
    map[String(index)] = `screen:${index}:0`;
  });
  return map;
}
function isPrimaryDisplay(display, primaryId, index, displays) {
  if (primaryId !== void 0 && primaryId !== null && display) {
    return String(display.id) === String(primaryId);
  }
  const origin = display == null ? void 0 : display.bounds;
  if (origin && Number(origin.x) === 0 && Number(origin.y) === 0) return true;
  return !display && index === 0 && displays.length > 0;
}
function findDisplay(displays, displayId, index) {
  if (displayId !== void 0 && displayId !== null && displayId !== "") {
    const matched = displays.find((item) => String(item.id) === String(displayId));
    if (matched) return matched;
  }
  return displays[index] || null;
}
function buildScreenCatalog(options = {}) {
  const displays = Array.isArray(options.displays) ? options.displays : [];
  const enumerated = Array.isArray(options.enumerated) ? options.enumerated : [];
  const idMap = options.idMap || {};
  const canCaptureById = Boolean(options.canCaptureById);
  const primaryId = options.primaryId;
  const makeItem = (id, index, display, thumbnail, source) => {
    const size = physicalSizeOf(display);
    return {
      id: String(id || ""),
      index,
      /*
       * 这块屏幕对应的显示器 id。
       *
       * 区域模式要靠它把「框选结果在哪块屏」反查成采集源 id，
       * 所以必须显式带上，而不是让调用方再按下标猜一次。
       */
      displayId: display && display.id !== void 0 && display.id !== null ? String(display.id) : "",
      label: `屏幕 ${index + 1}`,
      size: size ? `${size.width}×${size.height}` : "",
      width: size ? size.width : 0,
      height: size ? size.height : 0,
      thumbnail: thumbnail || "",
      isPrimary: isPrimaryDisplay(display, primaryId, index, displays),
      source
    };
  };
  if (enumerated.length) {
    return enumerated.map((item, index) => makeItem(item.id, index, findDisplay(displays, item.displayId, index), item.thumbnail, "enumerated")).filter((item) => item.id);
  }
  if (!canCaptureById || !displays.length) return [];
  return displays.map((display, index) => {
    const id = idMap[String(index)] || `screen:${index}:0`;
    return makeItem(id, index, display, "", "synthesized");
  });
}
function matchScreenBySize(catalog, width, height) {
  const w = Math.round(Number(width) || 0);
  const h = Math.round(Number(height) || 0);
  if (!w || !h) return null;
  const matched = (Array.isArray(catalog) ? catalog : []).filter((item) => item.width === w && item.height === h);
  return matched.length === 1 ? matched[0] : null;
}
function reconcileScreenIdMap(catalog, idMap, selectedId, width, height) {
  const actual = matchScreenBySize(catalog, width, height);
  if (!actual) return { corrected: false, actual: null };
  if (actual.id === selectedId) return { corrected: false, actual };
  const selected = catalog.find((item) => item.id === selectedId) || null;
  if (!selected) return { corrected: false, actual };
  const selectedKey = String(selected.index);
  const actualKey = String(actual.index);
  const selectedSource = idMap[selectedKey];
  const actualSource = idMap[actualKey];
  const idMapOwnsCatalog = catalog.every((item) => idMap[String(item.index)] === item.id);
  if (!idMapOwnsCatalog) return { corrected: false, actual };
  if (selectedSource && actualSource) {
    idMap[selectedKey] = actualSource;
    idMap[actualKey] = selectedSource;
    return { corrected: true, actual };
  }
  return { corrected: false, actual };
}
const NOT_SUPPORTED = "NOT_SUPPORTED";
function hostBridge() {
  return typeof window === "undefined" ? null : window.toolzen || null;
}
function detectElectron() {
  if (typeof navigator === "undefined") return false;
  return /Electron\/\d+/i.test(navigator.userAgent || "");
}
function pickMethod(candidates) {
  for (const [owner, fn] of candidates) {
    if (owner && typeof fn === "function") return [owner, fn];
  }
  return [null, null];
}
function createBridge(api) {
  const bridge = hostBridge();
  const isBrowserPreview = !api;
  const [sourcesOwner, getSourcesFn] = pickMethod([
    [api && api.desktopCapturer, api && api.desktopCapturer && api.desktopCapturer.getSources],
    [api && api.screen, api && api.screen && api.screen.getSources],
    [api, api && api.getSources],
    [api, api && api.getDesktopSources],
    [bridge, bridge && bridge.getSources],
    [bridge, bridge && bridge.desktopCapturer && bridge.desktopCapturer.getSources]
  ]);
  const [streamOwner, getStreamFn] = pickMethod([
    [api, api && api.getDisplayMediaStream],
    [api && api.screen, api && api.screen && api.screen.getStream],
    [api && api.capture, api && api.capture && api.capture.getStream],
    [bridge, bridge && bridge.getDisplayMediaStream]
  ]);
  const hasSourcesApi = Boolean(getSourcesFn);
  const hasStreamApi = Boolean(getStreamFn);
  const [displayOwner, getDisplaysFn] = pickMethod([
    [api && api.screen, api && api.screen && api.screen.getAllDisplays],
    [api, api && api.getAllDisplays],
    [bridge, bridge && bridge.getAllDisplays]
  ]);
  const hasDisplayListApi = Boolean(getDisplaysFn);
  const [regionOwner, selectRegionFn] = pickMethod([
    [api && api.overlay, api && api.overlay && api.overlay.selectRegion],
    [api && api.capture, api && api.capture && api.capture.pickRegion],
    [api, api && api.selectRegion]
  ]);
  const hasRegionOverlay = Boolean(selectRegionFn);
  const floatOwner = api && api.floatWindow || api && api.overlay && api.overlay.floatWindow || null;
  const hasFloatControl = Boolean(floatOwner && typeof floatOwner.open === "function");
  const [windowTypeOwner, getWindowTypeFn] = pickMethod([[api, api && api.getWindowType]]);
  const [floatPostOwner, floatPostFn] = pickMethod([
    [floatOwner, floatOwner && floatOwner.post],
    [api, api && api.postFloatMessage]
  ]);
  const [floatEventOwner, onFloatMessageFn] = pickMethod([
    [api, api && api.onFloatMessage]
  ]);
  const [mediaStatusOwner, mediaStatusFn] = pickMethod([
    [api && api.systemPreferences, api && api.systemPreferences && api.systemPreferences.getMediaAccessStatus],
    [api, api && api.getMediaAccessStatus]
  ]);
  const hasMediaAccessStatus = Boolean(mediaStatusFn);
  const holdSessionResetFn = api && typeof api.holdSessionReset === "function" ? api.holdSessionReset : null;
  const hasBrowserDisplayMedia = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  const hasUserMedia = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const hasMediaRecorder = typeof window !== "undefined" && typeof window.MediaRecorder === "function";
  const isElectron = detectElectron();
  const hasLegacyDesktop = hasUserMedia && isElectron;
  const hasLoopbackAudio = hasStreamApi || hasSourcesApi || hasLegacyDesktop;
  const [fileWriteOwner, fileWriteFn] = pickMethod([
    [api && api.file, api && api.file && api.file.write],
    [api, api && api.saveFile],
    [bridge, bridge && bridge.writeFile]
  ]);
  const hasSaveDialog = Boolean(api && typeof api.showSaveDialog === "function");
  const hasFileWriteApi = Boolean(fileWriteFn);
  const [standardPathsOwner, getStandardPathsFn] = pickMethod([
    [api && api.paths, api && api.paths && api.paths.getStandardPaths],
    [api && api.system, api && api.system && api.system.getPaths],
    [api, api && api.getStandardPaths],
    [bridge, bridge && bridge.getStandardPaths]
  ]);
  const hasStandardPaths = Boolean(getStandardPathsFn);
  const [grantOwner, grantFn] = pickMethod([
    [api && api.file, api && api.file && api.file.grant],
    [api, api && api.grantFilePaths],
    [bridge, bridge && bridge.fileGrant]
  ]);
  const hasFileGrant = Boolean(grantFn);
  const [shortcutRegisterOwner, shortcutRegisterFn] = pickMethod([[api, api && api.registerShortcut]]);
  const [shortcutUnregisterOwner, shortcutUnregisterFn] = pickMethod([[api, api && api.unregisterShortcut]]);
  function toast(message, duration = 2600) {
    if (api && typeof api.toast === "function") {
      api.toast(String(message), duration);
      return;
    }
    if (typeof console !== "undefined") console.info(`[屏幕录制] ${message}`);
  }
  async function listSources(options = {}) {
    const types = options.types || ["screen", "window"];
    const thumbnailSize = options.thumbnailSize || { width: 320, height: 200 };
    if (!hasSourcesApi) {
      return { ok: false, code: NOT_SUPPORTED, sources: [] };
    }
    try {
      const result = await getSourcesFn.call(sourcesOwner, { types, thumbnailSize, fetchWindowIcons: true });
      const rawList = Array.isArray(result) ? result : Array.isArray(result == null ? void 0 : result.sources) ? result.sources : [];
      if (result && result.ok === false) {
        return { ok: false, code: result.code || "INTERNAL", sources: [], message: result.message };
      }
      const sources = rawList.map((item) => ({
        id: String(item.id || item.sourceId || ""),
        name: String(item.name || item.title || "未命名"),
        kind: item.kind === "screen" || String(item.id || "").startsWith("screen") ? "screen" : "window",
        displayId: item.display_id || item.displayId || "",
        thumbnail: item.thumbnail || item.thumbnailDataUrl || "",
        appIcon: item.appIcon || item.appIconDataUrl || "",
        raw: item
      })).filter((item) => item.id);
      return { ok: true, sources };
    } catch (error) {
      return { ok: false, code: "INTERNAL", sources: [], message: error == null ? void 0 : error.message };
    }
  }
  async function acquireLegacyDesktop(options = {}) {
    if (!hasLegacyDesktop) return { ok: false, code: NOT_SUPPORTED, stream: null };
    const { sourceId, wantSpeaker = false, fps = 30, width, height } = options;
    try {
      const mandatory = { chromeMediaSource: "desktop" };
      if (sourceId) mandatory.chromeMediaSourceId = sourceId;
      if (fps) mandatory.maxFrameRate = fps;
      if (width) mandatory.minWidth = width;
      if (height) mandatory.minHeight = height;
      const constraints = { video: { mandatory } };
      if (wantSpeaker) constraints.audio = { mandatory: { chromeMediaSource: "desktop" } };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      return { ok: true, stream, via: "legacy-desktop" };
    } catch (error) {
      return { ok: false, code: (error == null ? void 0 : error.name) || "INTERNAL", message: error == null ? void 0 : error.message, stream: null };
    }
  }
  async function acquireStream(options = {}) {
    const {
      sourceId,
      kind = "screen",
      audio = {},
      fps = 30,
      width,
      height,
      allowFullScreenFallback = true
    } = options;
    const wantSpeaker = Boolean(audio.speaker);
    const failures = [];
    if (hasStreamApi) {
      try {
        const stream = await getStreamFn.call(streamOwner, {
          sourceId,
          kind,
          audio: { speaker: wantSpeaker, microphone: Boolean(audio.microphone) },
          fps,
          width,
          height
        });
        const resolved = stream && stream.stream ? stream.stream : stream;
        if (resolved && typeof resolved.getTracks === "function") {
          return { ok: true, stream: resolved, via: "host-stream", failures };
        }
        failures.push({ via: "host-stream", code: "EMPTY" });
      } catch (error) {
        failures.push({ via: "host-stream", code: error == null ? void 0 : error.name, message: error == null ? void 0 : error.message });
      }
    }
    if (sourceId && hasLegacyDesktop) {
      const result = await acquireLegacyDesktop({ sourceId, wantSpeaker, fps, width, height });
      if (result.ok) return { ...result, failures };
      failures.push({ via: "legacy-desktop:source", code: result.code, message: result.message });
    }
    if (!sourceId && allowFullScreenFallback && hasLegacyDesktop) {
      const result = await acquireLegacyDesktop({ wantSpeaker, fps, width, height });
      if (result.ok) return { ...result, failures };
      failures.push({ via: "legacy-desktop:fullscreen", code: result.code, message: result.message });
    }
    if (hasBrowserDisplayMedia) {
      try {
        const video = { frameRate: fps };
        if (width && height) {
          video.width = { ideal: width };
          video.height = { ideal: height };
        }
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video,
          audio: wantSpeaker,
          // 非标准但被 Electron 识别，用于请求系统回环音频。
          ...wantSpeaker ? { systemAudio: "include" } : {}
        });
        return { ok: true, stream, via: "getDisplayMedia", failures };
      } catch (error) {
        failures.push({ via: "getDisplayMedia", code: error == null ? void 0 : error.name, message: error == null ? void 0 : error.message });
      }
    }
    const primary = failures.find((item) => item.via.startsWith("legacy-desktop")) || failures[0];
    return {
      ok: false,
      code: (primary == null ? void 0 : primary.code) || NOT_SUPPORTED,
      message: primary == null ? void 0 : primary.message,
      stream: null,
      failures
    };
  }
  async function acquireMicrophone() {
    if (!hasUserMedia) return { ok: false, code: NOT_SUPPORTED, stream: null };
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return { ok: true, stream };
    } catch (error) {
      return { ok: false, code: (error == null ? void 0 : error.name) || "INTERNAL", message: error == null ? void 0 : error.message, stream: null };
    }
  }
  async function listAudioInputs() {
    var _a;
    if (typeof navigator === "undefined" || !((_a = navigator.mediaDevices) == null ? void 0 : _a.enumerateDevices)) return [];
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter((device) => device.kind === "audioinput");
    } catch {
      return [];
    }
  }
  async function pickSavePath(defaultName) {
    if (!hasSaveDialog) return "";
    try {
      const result = await api.showSaveDialog({
        title: "保存录屏文件",
        defaultPath: defaultName,
        buttonLabel: "保存",
        filters: [
          { name: "MP4 视频", extensions: ["mp4"] },
          { name: "WebM 视频", extensions: ["webm"] }
        ]
      });
      return typeof result === "string" ? result : "";
    } catch {
      return "";
    }
  }
  async function pickSaveDir(defaultPath) {
    if (!api || typeof api.showOpenDialog !== "function") return "";
    try {
      const result = await api.showOpenDialog({
        title: "选择录屏保存目录",
        defaultPath: String(defaultPath || ""),
        buttonLabel: "选择此目录",
        properties: ["openDirectory", "createDirectory"]
      });
      const list = Array.isArray(result) ? result : [];
      return String(list[0] || "");
    } catch {
      return "";
    }
  }
  async function getStandardPaths() {
    if (!getStandardPathsFn) return null;
    try {
      const result = await getStandardPathsFn.call(standardPathsOwner);
      if (!result || typeof result !== "object") return null;
      const pick = (...keys) => {
        for (const key of keys) {
          const value = result[key];
          if (typeof value === "string" && value.trim()) return value.trim();
        }
        return "";
      };
      return {
        videos: pick("videos", "video", "movies"),
        downloads: pick("downloads", "download"),
        desktop: pick("desktop"),
        documents: pick("documents"),
        pictures: pick("pictures"),
        home: pick("home")
      };
    } catch {
      return null;
    }
  }
  async function grantPath(paths) {
    const list = (Array.isArray(paths) ? paths : [paths]).map((item) => String(item || "").trim()).filter(Boolean);
    if (!list.length) return false;
    if (!grantFn) return false;
    try {
      const result = await grantFn.call(grantOwner, list);
      if (!result || typeof result !== "object") return false;
      return Array.isArray(result.granted) ? result.granted.length > 0 : result.ok === true;
    } catch {
      return false;
    }
  }
  async function saveRecording(blob, options = {}) {
    const fileName = options.fileName || "screen-recording.mp4";
    if (hasFileWriteApi) {
      try {
        const buffer = await blob.arrayBuffer();
        const targetPath = options.targetPath || "";
        if (targetPath && options.grantDir) {
          const granted = await grantPath([targetPath, options.grantDir]);
          if (!granted && typeof console !== "undefined") {
            console.warn("[屏幕录制] 目标目录授权失败，写入可能被宿主拒绝", options.grantDir);
          }
        }
        const result = await fileWriteFn.call(fileWriteOwner, {
          path: targetPath,
          name: fileName,
          data: buffer,
          mimeType: blob.type
        });
        const ok = Array.isArray(result) ? result.length > 0 : result ? result.ok !== false : false;
        if (ok) {
          const path = Array.isArray(result) ? result[0] : (result == null ? void 0 : result.path) || (result == null ? void 0 : result.filePath) || targetPath;
          return { ok: true, via: "host-file-write", path: path || "" };
        }
        const code = result && typeof result === "object" ? result.code || "" : "";
        const message = result && typeof result === "object" ? result.message || "" : "";
        if (options.requireHostWrite) {
          return { ok: false, via: "host-file-write", code: code || "failed", message };
        }
      } catch (error) {
        if (typeof console !== "undefined") console.warn("[屏幕录制] 宿主写入失败，改用浏览器下载", error);
        if (options.requireHostWrite) {
          return { ok: false, via: "host-file-write", code: "INTERNAL", message: error == null ? void 0 : error.message };
        }
      }
    } else if (options.requireHostWrite) {
      return { ok: false, via: "none", code: NOT_SUPPORTED, message: "宿主未开放文件写入能力" };
    }
    try {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 6e4);
      return { ok: true, via: "browser-download", path: "" };
    } catch (error) {
      return { ok: false, via: "none", message: error == null ? void 0 : error.message };
    }
  }
  async function registerShortcut(accelerator, callback) {
    if (!shortcutRegisterFn) return false;
    try {
      return Boolean(await shortcutRegisterFn.call(shortcutRegisterOwner, accelerator, callback));
    } catch {
      return false;
    }
  }
  async function unregisterShortcut(accelerator) {
    if (!shortcutUnregisterFn) return false;
    try {
      return Boolean(accelerator ? await shortcutUnregisterFn.call(shortcutUnregisterOwner, accelerator) : await shortcutUnregisterFn.call(shortcutUnregisterOwner));
    } catch {
      return false;
    }
  }
  function hideMainWindow() {
    if (api && typeof api.hideMainWindow === "function") {
      api.hideMainWindow();
      return true;
    }
    return false;
  }
  async function detachWindow(options = {}) {
    if (!api || typeof api.detachWindow !== "function") return false;
    try {
      return Boolean(await api.detachWindow(options));
    } catch {
      return false;
    }
  }
  async function setExpendHeight(height, options = {}) {
    if (!api || typeof api.setExpendHeight !== "function") return 0;
    try {
      return Number(await api.setExpendHeight(height, options)) || 0;
    } catch {
      return 0;
    }
  }
  function isDarkColors() {
    return Boolean(api && typeof api.isDarkColors === "function" && api.isDarkColors());
  }
  function getPlatform() {
    const [owner, fn] = pickMethod([
      [api, api && api.getPlatform],
      [bridge, bridge && bridge.getPlatform]
    ]);
    if (fn) {
      try {
        const value = fn.call(owner);
        if (value) return String(value);
      } catch {
      }
    }
    if (typeof navigator !== "undefined") return String(navigator.platform || "");
    return "";
  }
  async function getPrimaryDisplay() {
    const [owner, fn] = pickMethod([
      [api && api.screen, api && api.screen && api.screen.getPrimaryDisplay],
      [api, api && api.getPrimaryDisplay],
      [bridge, bridge && bridge.getPrimaryDisplay]
    ]);
    if (!fn) return null;
    try {
      const display = await fn.call(owner);
      return display || null;
    } catch {
      return null;
    }
  }
  async function getAllDisplays() {
    const [owner, fn] = pickMethod([
      [api && api.screen, api && api.screen && api.screen.getAllDisplays],
      [api, api && api.getAllDisplays],
      [bridge, bridge && bridge.getAllDisplays]
    ]);
    if (!fn) return [];
    try {
      const displays = await fn.call(owner);
      return Array.isArray(displays) ? displays : [];
    } catch {
      return [];
    }
  }
  async function listScreens() {
    const [displays, primary] = await Promise.all([getAllDisplays(), getPrimaryDisplay()]);
    const primaryId = primary ? primary.id : null;
    const idMap = buildScreenIdMap(displays);
    if (hasSourcesApi) {
      const result = await listSources({ types: ["screen"] });
      const enumerated = result.ok ? result.sources.filter((item) => item.kind === "screen") : [];
      if (enumerated.length) {
        return {
          ok: true,
          items: buildScreenCatalog({ displays, primaryId, enumerated, idMap, canCaptureById }),
          displays,
          primaryId,
          idMap,
          via: "enumerated"
        };
      }
    }
    const items = buildScreenCatalog({
      displays,
      primaryId,
      enumerated: [],
      idMap,
      // 合成 id 只有在「能按 id 精确采集」时才有意义。
      canCaptureById: canCaptureById()
    });
    return { ok: items.length > 0, items, displays, primaryId, idMap, via: items.length ? "synthesized" : "none" };
  }
  function canCaptureById() {
    return hasStreamApi || hasLegacyDesktop;
  }
  async function selectRegion() {
    if (!selectRegionFn) return { ok: false, code: NOT_SUPPORTED, rect: null };
    try {
      const rect = await selectRegionFn.call(regionOwner);
      if (!rect || typeof rect !== "object") return { ok: false, code: "CANCELED", rect: null };
      const x = Number(rect.x);
      const y = Number(rect.y);
      const width = Number(rect.width);
      const height = Number(rect.height);
      if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
        return { ok: false, code: "CANCELED", rect: null };
      }
      return { ok: true, rect: { x, y, width, height } };
    } catch (error) {
      return { ok: false, code: (error == null ? void 0 : error.name) || "INTERNAL", message: error == null ? void 0 : error.message, rect: null };
    }
  }
  async function getMediaAccessStatus(type = "screen") {
    if (!mediaStatusFn) return "unknown";
    try {
      const status = String(await mediaStatusFn.call(mediaStatusOwner, type) || "");
      const allowed = ["not-determined", "granted", "denied", "restricted", "unknown"];
      return allowed.includes(status) ? status : "unknown";
    } catch {
      return "unknown";
    }
  }
  function windowType() {
    if (!getWindowTypeFn) return "main";
    try {
      return String(getWindowTypeFn.call(windowTypeOwner) || "main");
    } catch {
      return "main";
    }
  }
  function isFloatWindow() {
    return windowType() === "float";
  }
  async function openFloatControl(options = {}) {
    if (!hasFloatControl) return { ok: false, code: NOT_SUPPORTED };
    try {
      const result = await floatOwner.open({
        width: options.width,
        height: options.height,
        // 内容保护：不让控制器被自己的采集录进去（宿主侧映射 setContentProtection）。
        excludeFromCapture: options.excludeFromCapture !== false,
        // 无焦点显示：弹出时不抢走用户正在操作的窗口焦点。
        showInactive: options.showInactive !== false,
        // 记住上次落点，避免每次录制都跳回默认位置。
        persistPosition: options.persistPosition !== false
      });
      const ok = result === true || result && result.ok !== false;
      return { ok: Boolean(ok), code: ok ? "" : (result == null ? void 0 : result.code) || "INTERNAL" };
    } catch (error) {
      return { ok: false, code: (error == null ? void 0 : error.name) || "INTERNAL", message: error == null ? void 0 : error.message };
    }
  }
  async function closeFloatControl() {
    if (!hasFloatControl || typeof floatOwner.close !== "function") return false;
    try {
      return Boolean(await floatOwner.close());
    } catch {
      return false;
    }
  }
  async function postToFloat(payload) {
    if (!floatPostFn) return false;
    try {
      return Boolean(await floatPostFn.call(floatPostOwner, payload));
    } catch {
      return false;
    }
  }
  function onFloatMessage(callback) {
    if (!onFloatMessageFn || typeof callback !== "function") return () => {
    };
    try {
      const off = onFloatMessageFn.call(floatEventOwner, callback);
      return typeof off === "function" ? off : () => {
      };
    } catch {
      return () => {
      };
    }
  }
  function beginFloatDrag() {
    if (floatOwner && typeof floatOwner.beginDrag === "function") {
      try {
        floatOwner.beginDrag();
      } catch {
      }
    }
  }
  function updateFloatDrag() {
    if (floatOwner && typeof floatOwner.updateDrag === "function") {
      try {
        floatOwner.updateDrag();
      } catch {
      }
    }
  }
  function endFloatDrag() {
    if (floatOwner && typeof floatOwner.endDrag === "function") {
      try {
        floatOwner.endDrag();
      } catch {
      }
    }
  }
  async function resizeFloatControl(size = {}) {
    if (!floatOwner || typeof floatOwner.resize !== "function") return false;
    try {
      return Boolean(await floatOwner.resize({ width: size.width, height: size.height }));
    } catch {
      return false;
    }
  }
  async function holdSessionReset(held) {
    if (!holdSessionResetFn) return false;
    try {
      return Boolean(await holdSessionResetFn.call(api, Boolean(held)));
    } catch {
      return false;
    }
  }
  function hideMainWindowKeepAlive(hold = true) {
    if (api && typeof api.hideMainWindowKeepAlive === "function") {
      api.hideMainWindowKeepAlive(Boolean(hold));
      return true;
    }
    void holdSessionReset(hold);
    if (api && typeof api.hideMainWindow === "function") {
      api.hideMainWindow();
      return false;
    }
    if (bridge && typeof bridge.minimizeWindow === "function") {
      void bridge.minimizeWindow();
      return false;
    }
    return false;
  }
  const hasKeepAliveHide = Boolean(api && typeof api.hideMainWindowKeepAlive === "function");
  const hasHideWindow = Boolean(
    api && typeof api.hideMainWindow === "function" || bridge && typeof bridge.minimizeWindow === "function"
  );
  const canMinimizeOwnWindow = Boolean(bridge && typeof bridge.minimizePluginWindow === "function");
  const canRestoreOwnWindow = Boolean(bridge && typeof bridge.enterPluginWindow === "function");
  function pluginCode() {
    var _a;
    try {
      return String(((_a = api == null ? void 0 : api.getPluginInfo) == null ? void 0 : _a.call(api).code) || "");
    } catch {
      return "";
    }
  }
  function hideSelfWindow(hold = true) {
    if (isFloatWindow()) return "";
    if (windowType() === "detach") {
      if (!canMinimizeOwnWindow) return "";
      void holdSessionReset(hold);
      try {
        bridge.minimizePluginWindow();
        return "detach";
      } catch {
        return "";
      }
    }
    if (hideMainWindowKeepAlive(hold)) return "main";
    return hasHideWindow ? "main" : "";
  }
  async function restoreSelfWindow(kind) {
    if (kind === "detach") {
      if (!canRestoreOwnWindow) return false;
      const code = pluginCode();
      if (!code) return false;
      try {
        return Boolean(await bridge.enterPluginWindow({ pluginCode: code }));
      } catch {
        return false;
      }
    }
    return showMainWindow();
  }
  async function showMainWindow() {
    if (api && typeof api.showMainWindow === "function") {
      try {
        return Boolean(await api.showMainWindow());
      } catch {
        return false;
      }
    }
    if (bridge && typeof bridge.showMainWindow === "function") {
      try {
        return Boolean(await bridge.showMainWindow());
      } catch {
        return false;
      }
    }
    return false;
  }
  async function getCursorScreenPoint() {
    const [owner, fn] = pickMethod([
      [api && api.screen, api && api.screen && api.screen.getCursorScreenPoint],
      [api, api && api.getCursorScreenPoint],
      [bridge, bridge && bridge.getCursorScreenPoint]
    ]);
    if (!fn) return null;
    try {
      return await fn.call(owner) || null;
    } catch {
      return null;
    }
  }
  function getPluginConfig() {
    if (api && typeof api.getPluginConfig === "function") {
      try {
        return api.getPluginConfig() || {};
      } catch {
        return {};
      }
    }
    return {};
  }
  function readStore(key) {
    if (api && api.db && typeof api.db.get === "function") {
      try {
        return api.db.get(key);
      } catch {
        return null;
      }
    }
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(`screen_recorder:${key}`) : null;
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  function writeStore(key, value) {
    if (api && api.db && typeof api.db.put === "function") {
      try {
        return Boolean(api.db.put(key, value));
      } catch {
        return false;
      }
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(`screen_recorder:${key}`, JSON.stringify(value));
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }
  async function copyText(text) {
    var _a;
    if (api && typeof api.copyText === "function") {
      try {
        return Boolean(await api.copyText(String(text)));
      } catch {
        return false;
      }
    }
    try {
      if (typeof navigator !== "undefined" && ((_a = navigator.clipboard) == null ? void 0 : _a.writeText)) {
        await navigator.clipboard.writeText(String(text));
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }
  async function reveal(path) {
    if (!api || !api.file || typeof api.file.reveal !== "function" || !path) return false;
    try {
      return Boolean(await api.file.reveal(path));
    } catch {
      return false;
    }
  }
  const canRecord = hasMediaRecorder && (hasStreamApi || hasLegacyDesktop || hasBrowserDisplayMedia);
  const canPickWindow = hasSourcesApi || hasStreamApi;
  const canPickScreen = (hasSourcesApi || hasDisplayListApi) && canCaptureById();
  const canSelectRegion = hasSourcesApi || hasStreamApi;
  return {
    isBrowserPreview,
    hasSourcesApi,
    hasStreamApi,
    hasLegacyDesktop,
    hasBrowserDisplayMedia,
    hasUserMedia,
    hasMediaRecorder,
    hasLoopbackAudio,
    hasSaveDialog,
    hasFileWriteApi,
    hasStandardPaths,
    hasFileGrant,
    hasDisplayListApi,
    hasRegionOverlay,
    hasFloatControl,
    hasMediaAccessStatus,
    hasKeepAliveHide,
    hasHideWindow,
    canMinimizeOwnWindow,
    canRestoreOwnWindow,
    hideSelfWindow,
    restoreSelfWindow,
    canRecord,
    canPickWindow,
    canPickScreen,
    canSelectRegion,
    canCaptureById,
    toast,
    listSources,
    listScreens,
    selectRegion,
    windowType,
    isFloatWindow,
    openFloatControl,
    closeFloatControl,
    postToFloat,
    onFloatMessage,
    beginFloatDrag,
    updateFloatDrag,
    endFloatDrag,
    resizeFloatControl,
    getMediaAccessStatus,
    holdSessionReset,
    hideMainWindowKeepAlive,
    showMainWindow,
    acquireStream,
    acquireMicrophone,
    listAudioInputs,
    pickSavePath,
    pickSaveDir,
    getStandardPaths,
    grantPath,
    saveRecording,
    registerShortcut,
    unregisterShortcut,
    hideMainWindow,
    detachWindow,
    setExpendHeight,
    isDarkColors,
    getPlatform,
    getPrimaryDisplay,
    getAllDisplays,
    getCursorScreenPoint,
    readStore,
    writeStore,
    copyText,
    reveal,
    getPluginConfig
  };
}
function intersectionArea(a, b) {
  const left = Math.max(a.x, b.x);
  const top = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.width, b.x + b.width);
  const bottom = Math.min(a.y + a.height, b.y + b.height);
  if (right <= left || bottom <= top) return 0;
  return (right - left) * (bottom - top);
}
function chooseDisplayForRect(displays, rect, primaryId) {
  const list = Array.isArray(displays) ? displays : [];
  if (!list.length) return null;
  if (!rect) {
    return list.find((item) => String(item.id) === String(primaryId)) || list[0];
  }
  let best = null;
  let bestArea = 0;
  for (const display of list) {
    const bounds = display == null ? void 0 : display.bounds;
    if (!bounds) continue;
    const area = intersectionArea(rect, bounds);
    if (area > bestArea) {
      bestArea = area;
      best = display;
    }
  }
  return best || list.find((item) => String(item.id) === String(primaryId)) || list[0];
}
function regionToVideoRect(display, rect, videoSize) {
  const bounds = display == null ? void 0 : display.bounds;
  const factor = Number(display == null ? void 0 : display.scaleFactor) > 0 ? Number(display.scaleFactor) : 1;
  if (!bounds || !rect) return { x: 0, y: 0, width: 0, height: 0, clamped: false };
  const localX = (Number(rect.x) - Number(bounds.x)) * factor;
  const localY = (Number(rect.y) - Number(bounds.y)) * factor;
  const localW = Number(rect.width) * factor;
  const localH = Number(rect.height) * factor;
  const maxW = Number(videoSize == null ? void 0 : videoSize.width) || 0;
  const maxH = Number(videoSize == null ? void 0 : videoSize.height) || 0;
  let x = Math.round(localX);
  let y = Math.round(localY);
  let width = Math.round(localW);
  let height = Math.round(localH);
  let clamped = false;
  if (maxW > 0 && maxH > 0) {
    if (x < 0) {
      width += x;
      x = 0;
      clamped = true;
    }
    if (y < 0) {
      height += y;
      y = 0;
      clamped = true;
    }
    if (x + width > maxW) {
      width = maxW - x;
      clamped = true;
    }
    if (y + height > maxH) {
      height = maxH - y;
      clamped = true;
    }
    const scaleX = maxW / (Number(bounds.width) * factor || maxW);
    const scaleY = maxH / (Number(bounds.height) * factor || maxH);
    if (Math.abs(scaleX - 1) > 0.01 || Math.abs(scaleY - 1) > 0.01) {
      x = Math.round(x * scaleX);
      y = Math.round(y * scaleY);
      width = Math.round(width * scaleX);
      height = Math.round(height * scaleY);
      clamped = true;
    }
  }
  width = Math.max(0, width);
  height = Math.max(0, height);
  return { x, y, width, height, clamped };
}
function describe(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return {
    tag: el.tagName.toLowerCase(),
    cls: typeof el.className === "string" ? el.className.trim() : "",
    left: Math.round(r.left),
    right: Math.round(r.right),
    width: Math.round(r.width),
    // 内容实际需要多宽（超过 width 就是溢出）
    scrollW: el.scrollWidth,
    clientW: el.clientWidth,
    overflowsX: el.scrollWidth > el.clientWidth + 1,
    display: cs.display,
    gridTemplateColumns: cs.gridTemplateColumns,
    flex: cs.flex,
    minWidth: cs.minWidth,
    maxWidth: cs.maxWidth,
    overflowX: cs.overflowX,
    position: cs.position
  };
}
function diagnoseLayout() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const root = document.querySelector(".sr-root");
  const panel = document.querySelector(".settings-panel");
  const content = document.querySelector(".sr-content");
  const workspace = document.querySelector(".sr-workspace");
  const list = document.querySelector(".window-list");
  const start = document.querySelector(".actions .start") || document.querySelector(".start");
  const chain = [];
  let node = root;
  while (node && node !== document.documentElement) {
    chain.push(describe(node));
    node = node.parentElement;
  }
  const pr = panel ? panel.getBoundingClientRect() : null;
  const sr = start ? start.getBoundingClientRect() : null;
  const vr = root ? root.getBoundingClientRect() : null;
  return {
    视口: { width: vw, height: vh, devicePixelRatio: window.devicePixelRatio },
    判定: {
      配置栏右边缘越出视口: pr ? Math.round(pr.right) > vw + 1 : null,
      开始按钮右边缘越出视口: sr ? Math.round(sr.right) > vw + 1 : null,
      插件根越出视口: vr ? Math.round(vr.right) > vw + 1 : null,
      配置栏实际宽度: pr ? Math.round(pr.width) : null,
      左内容实际宽度: content ? Math.round(content.getBoundingClientRect().width) : null
    },
    关键元素: {
      插件根: describe(root),
      工作区: describe(workspace),
      左内容: describe(content),
      窗口列表: describe(list),
      配置栏: describe(panel),
      开始按钮: sr ? { left: Math.round(sr.left), right: Math.round(sr.right), width: Math.round(sr.width) } : null
    },
    祖先链: chain
  };
}
function printLayoutDiagnosis() {
  const result = diagnoseLayout();
  console.group("%c[屏幕录制] 布局诊断", "color:#e58f54;font-weight:bold");
  console.log("视口:", result.视口);
  console.log("判定:", result.判定);
  console.log("关键元素:");
  console.table(result.关键元素);
  console.log("祖先链（从插件根往上）:");
  console.table(result.祖先链);
  console.groupEnd();
  return result;
}
if (typeof window !== "undefined") {
  window.__screenRecorderLayout = printLayoutDiagnosis;
}
const _hoisted_1 = ["data-stage"];
const _hoisted_2 = {
  key: 0,
  class: "recording-shell"
};
const _hoisted_3 = {
  key: 1,
  class: "floating-note"
};
const _hoisted_4 = {
  key: 2,
  class: "sr-workspace"
};
const _hoisted_5 = { class: "sr-content" };
const _hoisted_6 = {
  key: 0,
  class: "notice"
};
const _hoisted_7 = { class: "notice-text" };
const _hoisted_8 = {
  key: 1,
  class: "sr-window-mode"
};
const _hoisted_9 = {
  key: 2,
  class: "countdown"
};
const _hoisted_10 = { class: "countdown-card" };
const _hoisted_11 = { class: "countdown-num" };
const STORE_KEY = "prefs";
const _sfc_main = {
  __name: "App",
  props: {
    /** Manifest 配置副本。 */
    config: { type: Object, default: () => ({}) },
    /** 打开插件时由宿主传入的文本。 */
    initialText: { type: String, default: "" },
    /** 当前进入动作。 */
    enterAction: { type: Object, default: null },
    /** 宿主公开插件 API。 */
    api: { type: Object, default: null }
  },
  setup(__props) {
    const props = __props;
    const bridge = createBridge(props.api);
    const isFloatWindow = ref(bridge.isFloatWindow());
    const floatState = reactive({ elapsed: 0, size: 0, mode: "fullscreen", saving: false, savingText: "" });
    const floatConnected = ref(true);
    let removeFloatMessage = null;
    let floatHeartbeat = null;
    let floatWatchdog = null;
    let floatLastSeenAt = 0;
    const mode = ref("fullscreen");
    const settingsOpen = ref(false);
    const stage = ref("idle");
    const prefs = reactive(defaultPrefs());
    const sources = ref([]);
    const sourcesLoading = ref(false);
    const sourcesError = ref("");
    const selectedSourceId = ref("");
    const primaryDisplay = ref(null);
    const displays = ref([]);
    const screenCatalog = ref([]);
    const screenIdMap = ref({});
    const screenCatalogVia = ref("none");
    const previewStream = shallowRef(null);
    const captureStream = shallowRef(null);
    const region = reactive({ x: 0, y: 0, width: 0, height: 0 });
    const sourceSize = reactive({ width: 0, height: 0 });
    const pickedRect = ref(null);
    const picking = ref(false);
    const useDesktopRegion = computed(() => bridge.hasRegionOverlay);
    const countdownLeft = ref(0);
    const elapsed = ref(0);
    const recordedBytes = ref(0);
    const result = shallowRef(null);
    const busy = ref(false);
    const saving = ref(false);
    const savingText = ref("");
    const saved = ref(false);
    const savedPath = ref("");
    const savedVia = ref("");
    const autoSaveNote = ref("");
    const shortcutReady = ref(false);
    const notice = ref("");
    const captureVideo = ref(null);
    let session = null;
    let disposed = false;
    let compositor = null;
    let relay = null;
    let preRelayStream = null;
    let micStream = null;
    let cancelCountdown = null;
    let removeEnter = null;
    let removeTheme = null;
    let removeOut = null;
    let localStopHandler = null;
    let sessionHidden = false;
    let hiddenWindowKind = "";
    const floatWindowActive = ref(false);
    let startGate = null;
    const modeSources = computed(() => {
      if (mode.value === "window") return sources.value.filter((item) => item.kind === "window");
      if (mode.value === "fullscreen") return sources.value.filter((item) => item.kind === "screen");
      return sources.value;
    });
    const selectedSource = computed(() => sources.value.find((item) => item.id === selectedSourceId.value) || null);
    const screenOptions = computed(
      () => screenCatalog.value.map((item) => ({
        id: item.id,
        label: item.size || item.label || `屏幕 ${item.index + 1}`,
        thumbnail: item.thumbnail || "",
        isPrimary: item.isPrimary
      }))
    );
    const showScreenPicker = computed(() => mode.value === "fullscreen" && screenCatalog.value.length > 1);
    const showRegion = computed(() => mode.value === "region" && !settingsOpen.value);
    const regionPanelOpen = ref(false);
    const showSettingsPanel = computed(() => mode.value === "region" ? regionPanelOpen.value : true);
    function showNotice(text) {
      notice.value = text;
    }
    function clearNotice() {
      notice.value = "";
    }
    function loadPrefs() {
      const stored = bridge.readStore(STORE_KEY);
      const merged = normalizePrefs(stored);
      delete merged.mode;
      const cfg = bridge.getPluginConfig();
      merged.mode = cfg.defaultMode ? normalizePrefs({ mode: cfg.defaultMode }).mode : defaultPrefs().mode;
      if (!stored) {
        if (cfg.countdown) merged.countdown = normalizePrefs({ countdown: cfg.countdown }).countdown;
        if (cfg.fps) merged.fps = normalizePrefs({ fps: cfg.fps }).fps;
        if (cfg.quality) merged.quality = normalizePrefs({ quality: cfg.quality }).quality;
      }
      Object.assign(prefs, merged);
      mode.value = merged.mode;
    }
    function persistPrefs() {
      bridge.writeStore(STORE_KEY, {
        countdown: prefs.countdown,
        audio: { ...prefs.audio },
        ops: { ...prefs.ops },
        fps: prefs.fps,
        quality: prefs.quality,
        autoSave: prefs.autoSave,
        saveDir: prefs.saveDir
      });
    }
    function sourcesForMode() {
      if (mode.value === "window") return sources.value.filter((item) => item.kind === "window");
      if (mode.value === "fullscreen") {
        return screenCatalog.value.map((item) => ({ id: item.id, kind: "screen", name: item.label }));
      }
      return sources.value;
    }
    function ensureSelection() {
      const list = sourcesForMode();
      if (!list.length) return;
      if (list.some((item) => item.id === selectedSourceId.value)) return;
      if (mode.value === "fullscreen") {
        const primary = screenCatalog.value.find((item) => item.isPrimary);
        selectedSourceId.value = (primary || screenCatalog.value[0]).id;
        return;
      }
      selectedSourceId.value = list[0].id;
    }
    async function loadSources() {
      sourcesLoading.value = true;
      sourcesError.value = "";
      const result2 = await bridge.listSources({ types: ["screen", "window"] });
      sourcesLoading.value = false;
      if (!result2.ok) {
        sources.value = [];
        sourcesError.value = result2.message || (result2.code === "NOT_SUPPORTED" ? "宿主未开放窗口枚举能力" : `扫描失败（${result2.code}）`);
        return;
      }
      sources.value = result2.sources;
      ensureSelection();
    }
    async function loadDisplay() {
      const result2 = await bridge.listScreens();
      primaryDisplay.value = result2.displays.find((item) => String(item.id) === String(result2.primaryId)) || result2.displays[0] || null;
      displays.value = result2.displays;
      screenCatalog.value = result2.items;
      screenIdMap.value = { ...result2.idMap };
      screenCatalogVia.value = result2.via;
      if (mode.value === "fullscreen") ensureSelection();
    }
    function currentCaptureSourceId() {
      var _a;
      if (mode.value === "window" || mode.value === "fullscreen") return selectedSourceId.value;
      if (mode.value === "region" && pickedRect.value) {
        return ((_a = screenCatalog.value.find(
          (item) => {
            var _a2;
            return String(item.displayId) === String((_a2 = pickedDisplay.value) == null ? void 0 : _a2.id);
          }
        )) == null ? void 0 : _a.id) || "";
      }
      return "";
    }
    async function ensurePreviewStream() {
      if (previewStream.value && previewStream.value.getVideoTracks().some((track) => track.readyState === "live")) return true;
      let sourceId = currentCaptureSourceId();
      if (mode.value === "window" && !sourceId) return false;
      if (mode.value === "fullscreen" && !sourceId && bridge.canPickScreen) return false;
      clearNotice();
      for (let attempt = 0; attempt < 2; attempt++) {
        const acquired = await bridge.acquireStream({
          sourceId,
          kind: mode.value === "window" ? "window" : "screen",
          // 预览阶段不带声音，避免占用麦克风与系统音频。
          audio: { speaker: false, microphone: false },
          fps: prefs.fps
        });
        if (!acquired.ok) {
          showNotice(describeAcquireFailure(acquired));
          return false;
        }
        stopStream(previewStream.value);
        previewStream.value = acquired.stream;
        captureStream.value = acquired.stream;
        const attached = await attachStreamToVideo(captureVideo.value, acquired.stream);
        if (attached && captureVideo.value) {
          sourceSize.width = captureVideo.value.videoWidth;
          sourceSize.height = captureVideo.value.videoHeight;
        }
        if (mode.value === "region") syncPickedRegion();
        if (mode.value !== "fullscreen") return true;
        const verdict = verifyCapturedScreen(selectedSourceId.value);
        if (!verdict.retry) return true;
        sourceId = verdict.sourceId;
        stopStream(previewStream.value);
        previewStream.value = null;
        captureStream.value = null;
        if (captureVideo.value) captureVideo.value.srcObject = null;
      }
      return true;
    }
    function verifyCapturedScreen(selectedId) {
      var _a, _b;
      const catalog = screenCatalog.value;
      if (catalog.length < 2) return { retry: false, sourceId: "", actual: null };
      const width = ((_a = captureVideo.value) == null ? void 0 : _a.videoWidth) || sourceSize.width;
      const height = ((_b = captureVideo.value) == null ? void 0 : _b.videoHeight) || sourceSize.height;
      if (!width || !height) return { retry: false, sourceId: "", actual: null };
      const selected = catalog.find((item) => item.id === selectedId) || null;
      const actual = matchScreenBySize(catalog, width, height);
      if (!actual || !selected || actual.id === selected.id) {
        return { retry: false, sourceId: "", actual };
      }
      const corrected = { ...screenIdMap.value };
      const swapped = reconcileScreenIdMap(catalog, corrected, selected.id, width, height);
      if (!swapped.corrected) return { retry: false, sourceId: "", actual };
      screenIdMap.value = corrected;
      screenCatalog.value = catalog.map((item) => ({
        ...item,
        id: corrected[String(item.index)] || item.id
      }));
      const nextId = corrected[String(selected.index)] || selected.id;
      if (!nextId || nextId === selected.id) return { retry: false, sourceId: "", actual };
      return { retry: true, sourceId: nextId, actual };
    }
    function describeAcquireFailure(acquired) {
      const codes = (acquired.failures || []).map((item) => item.code).filter(Boolean);
      if (acquired.code === "NotAllowedError" || codes.includes("NotAllowedError")) {
        return "宿主拒绝了屏幕采集授权，请检查客户端的屏幕录制权限。";
      }
      if (acquired.code === "NotSupportedError" || codes.includes("NotSupportedError")) {
        return "宿主未安装屏幕采集处理器（setDisplayMediaRequestHandler），且旧式整屏采集不可用。需要宿主开放屏幕采集能力。";
      }
      if (acquired.code === "NOT_SUPPORTED") {
        return "当前环境不支持屏幕采集，需要宿主开放录屏相关接口。";
      }
      return `取流失败${acquired.code ? `（${acquired.code}）` : ""}${acquired.message ? `：${acquired.message}` : ""}`;
    }
    function releasePreviewStream() {
      stopStream(previewStream.value);
      previewStream.value = null;
      captureStream.value = null;
      if (captureVideo.value) captureVideo.value.srcObject = null;
    }
    async function restorePreview() {
      if (!bridge.canRecord) return false;
      if (mode.value === "window" && !selectedSourceId.value) return false;
      if (mode.value === "fullscreen" && !selectedSourceId.value && bridge.canPickScreen) return false;
      return ensurePreviewStream();
    }
    async function handleStart() {
      if (busy.value || stage.value !== "idle") return;
      busy.value = true;
      clearNotice();
      if (!bridge.canRecord) {
        busy.value = false;
        showNotice("当前宿主没有开放屏幕采集能力，无法录制。请把客户端更新到支持屏幕采集的版本。");
        return;
      }
      if (mode.value === "window" && !selectedSourceId.value) {
        busy.value = false;
        showNotice("请先在左侧列表中选择要录制的窗口。");
        return;
      }
      const ok = await ensurePreviewStream();
      if (!ok) {
        busy.value = false;
        return;
      }
      busy.value = false;
      if (modeHasCountdown(mode.value) && prefs.countdown > 0) {
        stage.value = "countdown";
        countdownLeft.value = prefs.countdown;
        cancelCountdown = runCountdown(prefs.countdown, {
          onTick: ({ remainingSeconds }) => {
            countdownLeft.value = remainingSeconds;
          },
          onDone: () => {
            cancelCountdown = null;
            beginRecording();
          }
        });
      } else {
        beginRecording();
      }
    }
    function cancelCountdownRun() {
      if (cancelCountdown) {
        cancelCountdown();
        cancelCountdown = null;
      }
      countdownLeft.value = 0;
      if (stage.value === "countdown") stage.value = "idle";
    }
    async function relayStillAlive(budgetMs) {
      if (!relay) return false;
      const target = relay;
      const before = target.pushedFrames;
      const deadline = Date.now() + Math.max(0, budgetMs);
      while (Date.now() <= deadline) {
        if (relay !== target) return false;
        if (target.pushedFrames > before) return true;
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      return relay === target && target.pushedFrames > before;
    }
    async function beginRecording() {
      const base = captureStream.value;
      if (!base) {
        stage.value = "idle";
        showNotice("没有可录制的画面，请重试。");
        return;
      }
      busy.value = true;
      clearNotice();
      saved.value = false;
      savedPath.value = "";
      savedVia.value = "";
      autoSaveNote.value = "";
      result.value = null;
      elapsed.value = 0;
      let recordStream = base;
      if (prefs.audio.speaker && bridge.canRecord) {
        const withAudio = await bridge.acquireStream({
          sourceId: currentCaptureSourceId(),
          kind: mode.value === "window" ? "window" : "screen",
          audio: { speaker: true, microphone: false },
          fps: prefs.fps
        });
        if (withAudio.ok && withAudio.stream.getAudioTracks().length > 0) {
          stopStream(base);
          recordStream = withAudio.stream;
          captureStream.value = withAudio.stream;
          previewStream.value = withAudio.stream;
          await attachStreamToVideo(captureVideo.value, withAudio.stream);
        } else {
          const warning = "扬声器声音不可用（Linux 不支持系统回环；macOS 需系统授权），本次录制将只有画面。";
          showNotice(warning);
          bridge.toast(warning, 4200);
        }
      }
      if (mode.value === "region") {
        const px = { ...region };
        if (px.width < 8 || px.height < 8) {
          busy.value = false;
          stage.value = "idle";
          showNotice("选区太小，请重新拖拽出要录制的区域。");
          return;
        }
        compositor = createRegionCompositor(captureVideo.value, px, {
          fps: prefs.fps,
          pointer: prefs.ops.pointer,
          click: prefs.ops.click,
          key: prefs.ops.key
        });
        compositor.start();
        const canvasStream = compositor.captureStream();
        for (const track of recordStream.getAudioTracks()) canvasStream.addTrack(track);
        recordStream = canvasStream;
      } else {
        relay = createFrameRelay(captureVideo.value, {
          fps: prefs.fps,
          pointer: prefs.ops.pointer,
          click: prefs.ops.click,
          key: prefs.ops.key
        });
        const relayReady = await relay.start();
        if (relayReady) {
          const relayStream = relay.captureStream();
          for (const track of recordStream.getAudioTracks()) relayStream.addTrack(track);
          preRelayStream = recordStream;
          recordStream = relayStream;
        } else {
          relay.stop();
          relay = null;
          if (typeof console !== "undefined") {
            console.warn("[屏幕录制] 中转画布未就绪（拿不到源画面尺寸），本次直录源流");
          }
        }
      }
      if (prefs.audio.microphone) {
        const mic = await bridge.acquireMicrophone();
        if (mic.ok) {
          micStream = mic.stream;
          recordStream = mergeStreams(recordStream, micStream);
          if (preRelayStream) preRelayStream = mergeStreams(preRelayStream, micStream);
        } else {
          showNotice("麦克风不可用，本次录制将不包含麦克风声音。");
        }
      }
      await registerGlobalStop();
      const floated = await openFloatControl();
      if (floated || shortcutReady.value) {
        hiddenWindowKind = bridge.hideSelfWindow(true);
        sessionHidden = Boolean(hiddenWindowKind);
      } else {
        await bridge.setExpendHeight(96, { minimumHeight: 96, animate: true });
      }
      stage.value = "recording";
      let releaseStartGate;
      startGate = new Promise((resolve) => {
        releaseStartGate = resolve;
      });
      try {
        if (sessionHidden) {
          const settled = await waitForCaptureSettled(captureVideo.value, {
            // 100ms ≈ 30fps 下 3 帧，与用户要求的量级一致；再确认 2 帧新画面。
            minDelayMs: 100,
            frames: 2,
            extraBudgetMs: 200
          });
          if (settled.timedOut) {
            console.warn("[录屏] 等待画面稳定超时，按时间放行", settled);
          }
        }
        if (relay && !await relayStillAlive(300)) {
          if (typeof console !== "undefined") {
            console.warn("[屏幕录制] 窗口收起后中转画布停止出画，本次退回直录；帧率可能不准、改窗口尺寸可能卡顿");
          }
          relay.stop();
          relay = null;
          recordStream = preRelayStream || recordStream;
        }
        if (disposed || stage.value !== "recording") {
          if (sessionHidden) await releaseSessionHold();
          return;
        }
        session = createRecordingSession({
          stream: recordStream,
          fps: prefs.fps,
          videoBitsPerSecond: bitrateFor(prefs.quality)
        });
        session.on("tick", ({ elapsed: ms, bytes }) => {
          elapsed.value = ms;
          recordedBytes.value = bytes || 0;
          pushFloatState();
        });
        if (!session || disposed || stage.value !== "recording") {
          if (sessionHidden) await releaseSessionHold();
          return;
        }
        const started = session.start();
        if (!started.ok) {
          stage.value = "idle";
          busy.value = false;
          stopCapture();
          await releaseSessionHold();
          await restorePreview();
          showNotice(`无法开始录制：${started.message || started.code}`);
          return;
        }
      } finally {
        releaseStartGate();
        startGate = null;
      }
      busy.value = false;
      pushFloatState();
    }
    async function handleStop() {
      if (stage.value !== "recording" || saving.value) return;
      if (startGate) await startGate;
      if (stage.value !== "recording" || saving.value) return;
      saving.value = true;
      savingText.value = "正在封装…";
      pushFloatState();
      unregisterGlobalStop();
      const payload = session ? await session.stop() : null;
      stopCapture();
      await closeFloatControl();
      await releaseSessionHold();
      saving.value = false;
      savingText.value = "";
      if (payload && payload.blob && payload.blob.size > 0) {
        result.value = payload;
        stage.value = "result";
        void autoSaveResult();
      } else {
        stage.value = "idle";
        await restorePreview();
        showNotice("录制没有产生数据，可能是采集被中断了。");
      }
    }
    async function resolveAutoSaveTarget() {
      const standard = bridge.hasStandardPaths ? await bridge.getStandardPaths() : null;
      const resolved = resolveSaveDir({
        hostVideoDir: standard ? standard.videos : "",
        configuredDir: prefs.saveDir,
        platform: bridge.getPlatform()
      });
      return resolved;
    }
    const settingsTargetDir = ref({ dir: "", source: "none", subfolder: "录屏", label: "视频" });
    async function refreshSettingsTargetDir() {
      settingsTargetDir.value = await resolveAutoSaveTarget();
    }
    async function openSettings() {
      settingsOpen.value = true;
      await refreshSettingsTargetDir();
    }
    async function handlePickSaveDir() {
      const picked = await bridge.pickSaveDir(prefs.saveDir || settingsTargetDir.value.dir);
      if (!picked) return;
      prefs.saveDir = picked;
      persistPrefs();
      await refreshSettingsTargetDir();
      bridge.toast(`已设置保存目录：${picked}`);
    }
    async function autoSaveResult() {
      var _a;
      const current = result.value;
      if (!current || !prefs.autoSave || saving.value) return;
      const ext = ((_a = current.format) == null ? void 0 : _a.ext) || "mp4";
      const fileName = defaultFileName(ext, mode.value);
      const target = await resolveAutoSaveTarget();
      if (!target.dir) {
        autoSaveNote.value = "未找到系统视频目录，请点「保存录像」选择位置。";
        return;
      }
      if (!bridge.hasFileWriteApi) {
        autoSaveNote.value = "当前宿主未开放文件写入，请点「保存录像」手动保存。";
        return;
      }
      const targetPath = buildSavePath(target.dir, fileName, target.subfolder);
      saving.value = true;
      savingText.value = "正在保存…";
      pushFloatState();
      let outcome;
      try {
        outcome = await bridge.saveRecording(current.blob, {
          fileName,
          targetPath,
          // 自动保存必须真落盘：失败就如实报，不要偷偷改成浏览器下载。
          requireHostWrite: true,
          // 目标目录是插件自己拼的，先补一次会话授权（宿主重启后授权会清空）。
          grantDir: target.dir
        });
      } finally {
        saving.value = false;
        savingText.value = "";
      }
      if (outcome.ok) {
        saved.value = true;
        savedVia.value = outcome.via;
        savedPath.value = outcome.path || targetPath;
        autoSaveNote.value = "";
        bridge.toast(`已自动保存：${savedPath.value}`);
      } else {
        autoSaveNote.value = `自动保存失败${outcome.message ? `（${outcome.message}）` : ""}，录像还在内存里，请点「保存录像」。`;
        if (typeof console !== "undefined") console.warn("[屏幕录制] 自动保存失败", outcome);
      }
    }
    async function openFloatControl() {
      if (!bridge.hasFloatControl) return false;
      const result2 = await bridge.openFloatControl({ width: 392, height: 60 });
      if (!result2.ok) {
        if (result2.code !== "NOT_SUPPORTED") {
          bridge.toast(`置顶控制器打开失败（${result2.code}），已改用窗口内控制条`);
        }
        return false;
      }
      floatWindowActive.value = true;
      if (!removeFloatMessage) {
        removeFloatMessage = bridge.onFloatMessage((payload) => {
          const type = payload == null ? void 0 : payload.type;
          if (type === "stop") handleStop();
          else if (type === "drag-start") bridge.beginFloatDrag();
          else if (type === "drag-move") bridge.updateFloatDrag();
          else if (type === "drag-end") bridge.endFloatDrag();
          else if (type === "ready") {
            pushFloatState();
            startFloatHeartbeat();
          }
        });
      }
      return true;
    }
    function pushFloatState() {
      if (!floatWindowActive.value) return;
      bridge.postToFloat({
        type: "state",
        elapsed: elapsed.value,
        size: recordedBytes.value,
        mode: mode.value,
        saving: saving.value,
        savingText: savingText.value
      });
    }
    function emitFloatStop() {
      bridge.postToFloat({ type: "stop" });
    }
    function emitFloatDrag(phase) {
      bridge.postToFloat({ type: phase });
    }
    function startFloatHeartbeat() {
      stopFloatHeartbeat();
      floatHeartbeat = window.setInterval(() => {
        bridge.postToFloat({ type: "ping", at: Date.now() });
      }, 2e3);
    }
    function stopFloatHeartbeat() {
      if (floatHeartbeat) {
        window.clearInterval(floatHeartbeat);
        floatHeartbeat = null;
      }
    }
    async function closeFloatControl() {
      if (!floatWindowActive.value) return;
      floatWindowActive.value = false;
      stopFloatHeartbeat();
      if (removeFloatMessage) {
        removeFloatMessage();
        removeFloatMessage = null;
      }
      await bridge.closeFloatControl();
    }
    async function releaseSessionHold() {
      await closeFloatControl();
      await bridge.holdSessionReset(false);
      if (sessionHidden) {
        sessionHidden = false;
        const kind = hiddenWindowKind;
        hiddenWindowKind = "";
        await bridge.restoreSelfWindow(kind);
      } else {
        await bridge.setExpendHeight(560, { minimumHeight: 460, animate: true });
      }
    }
    function stopCapture() {
      if (compositor) {
        compositor.stop();
        compositor = null;
      }
      if (relay) {
        relay.stop();
        relay = null;
      }
      preRelayStream = null;
      stopStream(micStream);
      micStream = null;
      if (session) {
        session.abort();
        session = null;
      }
      releasePreviewStream();
    }
    async function handleSave() {
      var _a;
      const current = result.value;
      if (!current || saving.value) return;
      saving.value = true;
      savingText.value = "保存中…";
      const ext = ((_a = current.format) == null ? void 0 : _a.ext) || "mp4";
      const fileName = defaultFileName(ext, mode.value);
      let targetPath = "";
      if (bridge.hasSaveDialog) {
        targetPath = await bridge.pickSavePath(fileName);
      }
      const outcome = await bridge.saveRecording(current.blob, { fileName, targetPath });
      saving.value = false;
      savingText.value = "";
      if (outcome.ok) {
        saved.value = true;
        savedVia.value = outcome.via;
        savedPath.value = outcome.path || targetPath || "";
        autoSaveNote.value = "";
        bridge.toast(savedPath.value ? `已保存：${savedPath.value}` : "录像已保存");
      } else {
        showNotice(`保存失败${outcome.message ? `：${outcome.message}` : ""}`);
      }
    }
    async function handleDiscard() {
      result.value = null;
      saved.value = false;
      savedPath.value = "";
      savedVia.value = "";
      autoSaveNote.value = "";
      stage.value = "idle";
      clearNotice();
      await restorePreview();
    }
    async function handleReveal() {
      if (!savedPath.value) return;
      const ok = await bridge.reveal(savedPath.value);
      if (!ok) bridge.toast("无法定位该文件，可能宿主未开放 file:read");
    }
    async function handleCopyPath() {
      if (!savedPath.value) return;
      const ok = await bridge.copyText(savedPath.value);
      bridge.toast(ok ? "已复制路径" : "复制失败");
    }
    function onWindowKeydown(event) {
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.key === "F10") {
        event.preventDefault();
        if (stage.value === "recording") handleStop();
        else if (stage.value === "countdown") cancelCountdownRun();
        return;
      }
      if (event.key === "Escape" && stage.value === "countdown") {
        event.preventDefault();
        cancelCountdownRun();
      }
    }
    function installKeyHandler() {
      if (localStopHandler) return;
      localStopHandler = onWindowKeydown;
      window.addEventListener("keydown", localStopHandler);
    }
    function removeKeyHandler() {
      if (!localStopHandler) return;
      window.removeEventListener("keydown", localStopHandler);
      localStopHandler = null;
    }
    async function registerGlobalStop() {
      shortcutReady.value = await bridge.registerShortcut("F10", () => {
        if (stage.value === "recording") handleStop();
      });
    }
    function unregisterGlobalStop() {
      if (shortcutReady.value) {
        bridge.unregisterShortcut("F10");
        shortcutReady.value = false;
      }
    }
    onMounted(async () => {
      if (isFloatWindow.value) {
        document.documentElement.dataset.theme = bridge.isDarkColors() ? "dark" : "light";
        removeFloatMessage = bridge.onFloatMessage((payload) => {
          const type = payload == null ? void 0 : payload.type;
          floatLastSeenAt = Date.now();
          floatConnected.value = true;
          if (type === "state") {
            floatState.elapsed = Number(payload.elapsed) || 0;
            floatState.size = Number(payload.size) || 0;
            floatState.mode = String(payload.mode || "fullscreen");
            floatState.saving = Boolean(payload.saving);
            floatState.savingText = String(payload.savingText || "");
          }
        });
        floatLastSeenAt = Date.now();
        floatWatchdog = window.setInterval(() => {
          if (Date.now() - floatLastSeenAt > 6e3) floatConnected.value = false;
        }, 2e3);
        bridge.postToFloat({ type: "ready" });
        return;
      }
      loadPrefs();
      installKeyHandler();
      await loadDisplay();
      await loadSources();
      if (!bridge.canRecord) {
        showNotice("当前环境没有可用的屏幕采集通道，暂时无法录制。请把客户端更新到支持屏幕采集的版本。");
      }
      if (bridge.canRecord && mode.value !== "window") await ensurePreviewStream();
      if (props.api && typeof props.api.onThemeChange === "function") {
        removeTheme = props.api.onThemeChange((theme) => {
          document.documentElement.dataset.theme = theme;
        });
      } else if (bridge.isDarkColors()) {
        document.documentElement.dataset.theme = "dark";
      }
      if (props.api && typeof props.api.onPluginEnter === "function") {
        removeEnter = props.api.onPluginEnter(async () => {
          if (stage.value !== "idle") return;
          await Promise.all([loadSources(), loadDisplay()]);
          if (mode.value === "fullscreen" && bridge.canRecord) {
            releasePreviewStream();
            await ensurePreviewStream();
          }
        });
      }
      if (props.api && typeof props.api.onPluginOut === "function") {
        removeOut = props.api.onPluginOut(() => {
          disposed = true;
          unregisterGlobalStop();
          if (cancelCountdown) cancelCountdown();
          stopCapture();
          void releaseSessionHold();
        });
      }
      window.setTimeout(() => {
        var _a, _b;
        try {
          const result2 = printLayoutDiagnosis();
          const broken = ((_a = result2 == null ? void 0 : result2.判定) == null ? void 0 : _a.配置栏右边缘越出视口) || ((_b = result2 == null ? void 0 : result2.判定) == null ? void 0 : _b.开始按钮右边缘越出视口);
          if (!broken) {
            if (typeof console !== "undefined") {
              console.info("[屏幕录制] 布局自检通过：配置栏未溢出。需要详情可在控制台执行 __screenRecorderLayout()");
            }
          }
        } catch (error) {
          if (typeof console !== "undefined") console.warn("[屏幕录制] 布局自检失败", error);
        }
      }, 1200);
    });
    onBeforeUnmount(() => {
      disposed = true;
      removeKeyHandler();
      unregisterGlobalStop();
      if (cancelCountdown) cancelCountdown();
      if (removeEnter) removeEnter();
      if (removeTheme) removeTheme();
      if (removeOut) removeOut();
      stopFloatHeartbeat();
      if (floatWatchdog) {
        window.clearInterval(floatWatchdog);
        floatWatchdog = null;
      }
      if (removeFloatMessage) {
        removeFloatMessage();
        removeFloatMessage = null;
      }
      stopCapture();
      void releaseSessionHold();
    });
    async function handleModeChange(next) {
      if (stage.value !== "idle") return;
      if (next === mode.value && !settingsOpen.value) return;
      mode.value = next;
      settingsOpen.value = false;
      regionPanelOpen.value = false;
      clearNotice();
      releasePreviewStream();
      persistPrefs();
      if (next === "window") {
        if (!sources.value.length) await loadSources();
        ensureSelection();
        if (bridge.canRecord && selectedSourceId.value) await ensurePreviewStream();
      } else {
        if (next === "fullscreen" && !screenCatalog.value.length) await loadDisplay();
        ensureSelection();
        if (bridge.canRecord) await ensurePreviewStream();
      }
    }
    async function handleSelectSource(id) {
      if (stage.value !== "idle") return;
      const sameSource = id === selectedSourceId.value;
      const hasLiveStream = Boolean(
        previewStream.value && previewStream.value.getVideoTracks().some((track) => track.readyState === "live")
      );
      if (sameSource && hasLiveStream) return;
      selectedSourceId.value = id;
      if (mode.value === "window" || mode.value === "fullscreen") {
        releasePreviewStream();
        await ensurePreviewStream();
      }
    }
    function handleRegionChange(next) {
      Object.assign(region, next);
    }
    const pickedDisplay = computed(() => {
      var _a;
      if (!pickedRect.value) return null;
      return chooseDisplayForRect(displays.value, pickedRect.value, (_a = primaryDisplay.value) == null ? void 0 : _a.id);
    });
    const pickedDisplayIndex = computed(() => {
      const target = pickedDisplay.value;
      if (!target) return 0;
      const index = displays.value.findIndex((item) => String(item.id) === String(target.id));
      return index >= 0 ? index : 0;
    });
    const pickedPixelRect = computed(() => {
      if (!pickedRect.value) return null;
      return regionToVideoRect(pickedDisplay.value, pickedRect.value, sourceSize);
    });
    async function handlePickRegion() {
      if (picking.value || busy.value) return;
      picking.value = true;
      clearNotice();
      try {
        const result2 = await bridge.selectRegion();
        if (!result2.ok) {
          if (result2.code === "CANCELED") return;
          if (result2.code === "NOT_SUPPORTED") {
            showNotice("当前宿主未开放桌面级区域选区，已退回「在插件窗口内框选」。");
            return;
          }
          showNotice(`框选失败${result2.message ? `：${result2.message}` : ""}`);
          return;
        }
        pickedRect.value = result2.rect;
        releasePreviewStream();
        if (bridge.canRecord) await ensurePreviewStream();
        syncPickedRegion();
        regionPanelOpen.value = true;
      } finally {
        picking.value = false;
      }
    }
    function syncPickedRegion() {
      const px = pickedPixelRect.value;
      if (!px || px.width < 8 || px.height < 8) return false;
      Object.assign(region, px);
      return true;
    }
    function clearPickedRegion() {
      pickedRect.value = null;
      Object.assign(region, { x: 0, y: 0, width: 0, height: 0 });
      regionPanelOpen.value = false;
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "sr-root",
        "data-stage": isFloatWindow.value ? "float" : stage.value
      }, [
        isFloatWindow.value ? (openBlock(), createBlock(RecordingBar, {
          key: 0,
          class: "float-control",
          floating: "",
          draggable: "",
          connected: floatConnected.value,
          elapsed: floatState.elapsed,
          size: floatState.size,
          mode: floatState.mode,
          saving: floatState.saving,
          "saving-text": floatState.savingText,
          onStop: emitFloatStop,
          onDragstart: _cache[0] || (_cache[0] = ($event) => emitFloatDrag("drag-start")),
          onDragmove: _cache[1] || (_cache[1] = ($event) => emitFloatDrag("drag-move")),
          onDragend: _cache[2] || (_cache[2] = ($event) => emitFloatDrag("drag-end"))
        }, null, 8, ["connected", "elapsed", "size", "mode", "saving", "saving-text"])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
          createElementVNode("video", {
            ref_key: "captureVideo",
            ref: captureVideo,
            class: "capture-video",
            muted: "",
            playsinline: "",
            autoplay: ""
          }, null, 512),
          stage.value === "recording" ? (openBlock(), createElementBlock("div", _hoisted_2, [
            !floatWindowActive.value ? (openBlock(), createBlock(RecordingBar, {
              key: 0,
              elapsed: elapsed.value,
              size: recordedBytes.value,
              mode: mode.value,
              saving: saving.value,
              "saving-text": savingText.value,
              onStop: handleStop
            }, null, 8, ["elapsed", "size", "mode", "saving", "saving-text"])) : (openBlock(), createElementBlock("p", _hoisted_3, [..._cache[13] || (_cache[13] = [
              createTextVNode(" 录像控制器已浮在桌面最上层，可在任意应用中操作；按 ", -1),
              createElementVNode("kbd", null, "F10", -1),
              createTextVNode(" 或点控制器上的「结束」停止录制。 ", -1)
            ])]))
          ])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
            createVNode(AppHeader, {
              mode: mode.value,
              "settings-open": settingsOpen.value,
              disabled: stage.value === "result",
              "onUpdate:mode": handleModeChange,
              onOpenSettings: openSettings
            }, null, 8, ["mode", "settings-open", "disabled"]),
            settingsOpen.value ? (openBlock(), createBlock(SettingsPage, {
              key: 0,
              prefs,
              host: {
                hasFileWriteApi: unref(bridge).hasFileWriteApi,
                hasSaveDialog: unref(bridge).hasSaveDialog,
                hasStandardPaths: unref(bridge).hasStandardPaths,
                hasFileGrant: unref(bridge).hasFileGrant
              },
              "target-dir": settingsTargetDir.value.dir,
              "target-dir-source": settingsTargetDir.value.source,
              platform: unref(bridge).getPlatform(),
              "onUpdate:prefs": _cache[3] || (_cache[3] = ($event) => {
                Object.assign(prefs, $event);
                persistPrefs();
              }),
              onClose: _cache[4] || (_cache[4] = ($event) => settingsOpen.value = false),
              onPickDir: handlePickSaveDir
            }, null, 8, ["prefs", "host", "target-dir", "target-dir-source", "platform"])) : stage.value === "result" ? (openBlock(), createBlock(ResultPanel, {
              key: 1,
              result: result.value,
              saving: saving.value,
              saved: saved.value,
              "saved-path": savedPath.value,
              "saved-via": savedVia.value,
              "auto-save-note": autoSaveNote.value,
              "auto-save": prefs.autoSave,
              onSave: handleSave,
              onDiscard: handleDiscard,
              onReveal: handleReveal,
              onCopyPath: handleCopyPath
            }, null, 8, ["result", "saving", "saved", "saved-path", "saved-via", "auto-save-note", "auto-save"])) : (openBlock(), createElementBlock("div", _hoisted_4, [
              createElementVNode("main", _hoisted_5, [
                notice.value ? (openBlock(), createElementBlock("p", _hoisted_6, [
                  createElementVNode("span", _hoisted_7, toDisplayString(notice.value), 1),
                  createElementVNode("button", {
                    type: "button",
                    class: "notice-close",
                    onClick: clearNotice
                  }, "知道了")
                ])) : createCommentVNode("", true),
                mode.value === "window" ? (openBlock(), createElementBlock("div", _hoisted_8, [
                  createVNode(WindowList, {
                    sources: modeSources.value,
                    "selected-id": selectedSourceId.value,
                    loading: sourcesLoading.value,
                    available: unref(bridge).canPickWindow,
                    error: sourcesError.value,
                    onSelect: handleSelectSource,
                    onRefresh: loadSources
                  }, null, 8, ["sources", "selected-id", "loading", "available", "error"]),
                  createVNode(WindowPreview, {
                    class: "sr-window-preview",
                    stream: previewStream.value,
                    source: selectedSource.value,
                    available: unref(bridge).canPickWindow,
                    recording: stage.value === "recording"
                  }, null, 8, ["stream", "source", "available", "recording"])
                ])) : (openBlock(), createElementBlock(Fragment, { key: 2 }, [
                  showRegion.value && useDesktopRegion.value ? (openBlock(), createBlock(RegionPick, {
                    key: 0,
                    rect: pickedRect.value,
                    display: pickedDisplay.value,
                    "display-index": pickedDisplayIndex.value,
                    pixel: pickedPixelRect.value,
                    stream: previewStream.value,
                    prefs,
                    busy: busy.value,
                    picking: picking.value,
                    recording: stage.value === "recording",
                    "show-float-bar": !regionPanelOpen.value,
                    onPick: handlePickRegion,
                    onClear: clearPickedRegion,
                    "onUpdate:audio": _cache[5] || (_cache[5] = ($event) => {
                      prefs.audio = $event;
                      persistPrefs();
                    }),
                    "onUpdate:ops": _cache[6] || (_cache[6] = ($event) => {
                      prefs.ops = $event;
                      persistPrefs();
                    }),
                    onStart: handleStart
                  }, null, 8, ["rect", "display", "display-index", "pixel", "stream", "prefs", "busy", "picking", "recording", "show-float-bar"])) : showRegion.value ? (openBlock(), createBlock(RegionOverlay, {
                    key: 1,
                    stream: previewStream.value,
                    "source-size": sourceSize,
                    prefs,
                    busy: busy.value,
                    "onUpdate:region": handleRegionChange,
                    "onUpdate:audio": _cache[7] || (_cache[7] = ($event) => {
                      prefs.audio = $event;
                      persistPrefs();
                    }),
                    "onUpdate:ops": _cache[8] || (_cache[8] = ($event) => {
                      prefs.ops = $event;
                      persistPrefs();
                    }),
                    onStart: handleStart
                  }, null, 8, ["stream", "source-size", "prefs", "busy"])) : (openBlock(), createBlock(ScreenPreview, {
                    key: 2,
                    stream: previewStream.value,
                    display: primaryDisplay.value
                  }, null, 8, ["stream", "display"]))
                ], 64)),
                showScreenPicker.value ? (openBlock(), createBlock(ScreenPicker, {
                  key: 3,
                  class: "content-picker",
                  screens: screenOptions.value,
                  "selected-id": selectedSourceId.value,
                  disabled: busy.value || stage.value !== "idle",
                  onSelect: handleSelectSource
                }, null, 8, ["screens", "selected-id", "disabled"])) : createCommentVNode("", true)
              ]),
              showSettingsPanel.value ? (openBlock(), createBlock(SettingsPanel, {
                key: 0,
                mode: mode.value,
                prefs,
                busy: busy.value || stage.value === "countdown",
                "can-record": unref(bridge).canRecord,
                "can-pick-window": unref(bridge).canPickWindow,
                "onUpdate:countdown": _cache[9] || (_cache[9] = ($event) => {
                  prefs.countdown = $event;
                  persistPrefs();
                }),
                "onUpdate:audio": _cache[10] || (_cache[10] = ($event) => {
                  prefs.audio = $event;
                  persistPrefs();
                }),
                "onUpdate:ops": _cache[11] || (_cache[11] = ($event) => {
                  prefs.ops = $event;
                  persistPrefs();
                }),
                "onUpdate:quality": _cache[12] || (_cache[12] = ($event) => {
                  prefs.quality = $event;
                  persistPrefs();
                }),
                onStart: handleStart
              }, null, 8, ["mode", "prefs", "busy", "can-record", "can-pick-window"])) : createCommentVNode("", true)
            ]))
          ], 64)),
          stage.value === "countdown" ? (openBlock(), createElementBlock("div", _hoisted_9, [
            createElementVNode("div", _hoisted_10, [
              createElementVNode("span", _hoisted_11, toDisplayString(countdownLeft.value), 1),
              _cache[14] || (_cache[14] = createElementVNode("p", { class: "countdown-tip" }, "即将开始录制，按 Esc 或 F10 取消", -1)),
              createElementVNode("button", {
                type: "button",
                class: "countdown-cancel",
                onClick: cancelCountdownRun
              }, "取消")
            ])
          ])) : createCommentVNode("", true)
        ], 64))
      ], 8, _hoisted_1);
    };
  }
};
const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-62688972"]]);
export {
  App as default
};
