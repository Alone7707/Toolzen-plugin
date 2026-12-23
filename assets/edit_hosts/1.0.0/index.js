if (typeof document !== 'undefined') {
  const pluginStyleId = "toolzen-plugin-style-edit_hosts"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = "\n.ui-icon[data-v-32125fc3] {\n  display: block;\n  flex: none;\n}\n\n.hsx-rail[data-v-3932969f] {\r\n  display: flex;\r\n  align-items: flex-end;\r\n  min-width: 0;\r\n  padding: 8px 14px 0;\r\n  border-bottom: 1px solid var(--sep);\r\n  background: var(--bg);\n}\n.hsx-rail__scroll[data-v-3932969f] {\r\n  display: flex;\r\n  align-items: flex-end;\r\n  gap: 2px;\r\n  min-width: 0;\r\n  overflow-x: auto;\r\n  scrollbar-width: none;\n}\n.hsx-rail__scroll[data-v-3932969f]::-webkit-scrollbar {\r\n  display: none;\n}\n.hsx-rail__rule[data-v-3932969f] {\r\n  flex: none;\r\n  width: 1px;\r\n  height: 16px;\r\n  margin: 0 8px 9px;\r\n  background: var(--sep);\n}\n.hsx-tab[data-v-3932969f] {\r\n  position: relative;\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 7px;\r\n  flex: none;\r\n  min-height: 32px;\r\n  margin-bottom: -1px;\r\n  padding: 0 13px;\r\n  border: 1px solid transparent;\r\n  border-radius: 7px 7px 0 0;\r\n  background: transparent;\r\n  color: var(--text-2);\r\n  font-size: 12.5px;\r\n  white-space: nowrap;\r\n  cursor: pointer;\n}\n.hsx-tab[data-v-3932969f]:hover {\r\n  background: var(--hover);\r\n  color: var(--text);\n}\n.hsx-tab.is-active[data-v-3932969f] {\r\n  border-color: var(--sep);\r\n  border-bottom-color: var(--surface);\r\n  background: var(--surface);\r\n  color: var(--text);\r\n  font-weight: 600;\n}\n.hsx-tab--system[data-v-3932969f] {\r\n  padding-left: 11px;\n}\n.hsx-tab__count[data-v-3932969f] {\r\n  color: var(--text-3);\r\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\r\n  font-size: 11px;\r\n  font-weight: 400;\r\n  font-variant-numeric: tabular-nums;\n}\n.hsx-tab__live[data-v-3932969f] {\r\n  width: 6px;\r\n  height: 6px;\r\n  border-radius: 50%;\r\n  background: var(--green);\n}\n.hsx-rail__add[data-v-3932969f] {\r\n  display: grid;\r\n  place-items: center;\r\n  flex: none;\r\n  width: 30px;\r\n  height: 30px;\r\n  margin: 0 0 1px 4px;\r\n  padding: 0;\r\n  border: 0;\r\n  border-radius: 6px;\r\n  background: transparent;\r\n  color: var(--text-3);\r\n  cursor: pointer;\n}\n.hsx-rail__add[data-v-3932969f]:hover {\r\n  background: var(--hover);\r\n  color: var(--text);\n}\n@media (max-width: 720px) {\n.hsx-rail[data-v-3932969f] {\r\n    padding: 6px 8px 0;\n}\n.hsx-tab[data-v-3932969f] {\r\n    padding: 0 10px;\r\n    font-size: 12px;\n}\n}\r\n\n.dialog[data-v-68620bcb] {\n  position: absolute;\n  inset: 0;\n  z-index: 40;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n}\n.dialog__mask[data-v-68620bcb] {\n  position: absolute;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n}\n.dialog__panel[data-v-68620bcb] {\n  position: relative;\n  width: min(360px, 100%);\n  padding: 20px 20px 16px;\n  border-radius: 12px;\n  background: var(--surface);\n  box-shadow: var(--shadow-pop);\n}\n.dialog__title[data-v-68620bcb] {\n  margin: 0 0 14px;\n  font-size: 15px;\n  font-weight: 600;\n}\n.dialog__field[data-v-68620bcb] {\n  display: grid;\n  gap: 6px;\n}\n.dialog__label[data-v-68620bcb] {\n  color: var(--text-2);\n  font-size: 12px;\n}\n.dialog__field input[data-v-68620bcb] {\n  width: 100%;\n  min-height: 30px;\n  padding: 5px 9px;\n  border: 1px solid var(--sep);\n  border-radius: var(--radius-sm);\n  background: var(--field);\n  color: var(--text);\n  font-size: 12.5px;\n  outline: none;\n}\n.dialog__field input[data-v-68620bcb]:focus {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px var(--focus);\n}\n.dialog__error[data-v-68620bcb] {\n  margin: 8px 0 0;\n  color: var(--danger);\n  font-size: 12px;\n}\n.dialog__foot[data-v-68620bcb] {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 16px;\n}\n.dialog__ghost[data-v-68620bcb],\n.dialog__primary[data-v-68620bcb] {\n  min-height: 28px;\n  padding: 4px 16px;\n  border-radius: var(--radius-sm);\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.dialog__ghost[data-v-68620bcb] {\n  border: 1px solid var(--sep);\n  background: var(--surface);\n  color: var(--text);\n}\n.dialog__ghost[data-v-68620bcb]:hover {\n  background: var(--surface-2);\n}\n.dialog__primary[data-v-68620bcb] {\n  border: 0;\n  background: var(--accent);\n  color: #fff;\n  font-weight: 600;\n}\n.dialog__primary[data-v-68620bcb]:hover {\n  filter: brightness(1.08);\n}\n\n.help[data-v-88edea49] {\n  position: absolute;\n  inset: 0;\n  z-index: 30;\n  display: grid;\n  place-items: center;\n  padding: 28px;\n}\n.help__mask[data-v-88edea49] {\n  position: absolute;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n}\n.help__panel[data-v-88edea49] {\n  position: relative;\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr) auto;\n  width: min(520px, 100%);\n  max-height: 100%;\n  overflow: hidden;\n  border-radius: 12px;\n  background: var(--surface);\n  box-shadow: var(--shadow-pop);\n  outline: none;\n}\n.help__head[data-v-88edea49] {\n  display: flex;\n  align-items: center;\n  padding: 16px 18px 10px;\n}\n.help__title[data-v-88edea49] {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 600;\n}\n.help__icon[data-v-88edea49] {\n  display: grid;\n  place-items: center;\n  width: 26px;\n  height: 26px;\n  margin-left: auto;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: var(--pressed);\n  color: var(--text-2);\n  cursor: pointer;\n}\n.help__icon[data-v-88edea49]:hover {\n  color: var(--text);\n}\n.help__body[data-v-88edea49] {\n  min-height: 0;\n  padding: 0 18px 4px;\n  overflow-y: auto;\n}\n.help__item[data-v-88edea49] {\n  padding: 12px;\n  margin: 0 -12px;\n  border-radius: var(--radius);\n}\n.help__item + .help__item[data-v-88edea49] {\n  margin-top: 4px;\n}\n.help__item.is-focus[data-v-88edea49] {\n  background: var(--accent-soft);\n}\n.help__q[data-v-88edea49] {\n  margin: 0 0 4px;\n  font-size: 13px;\n  font-weight: 600;\n  line-height: 1.5;\n}\n.help__a[data-v-88edea49] {\n  margin: 0;\n  color: var(--text-2);\n  font-size: 12.5px;\n  line-height: 1.7;\n}\n.help__link[data-v-88edea49] {\n  margin-top: 6px;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--accent);\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.help__link[data-v-88edea49]:hover:not(:disabled) {\n  text-decoration: underline;\n}\n.help__link[data-v-88edea49]:disabled {\n  color: var(--text-3);\n  cursor: default;\n}\n\n/* 终端命令：等宽、可整段选中复制。 */\n.help__code[data-v-88edea49] {\n  display: block;\n  margin: 4px 0 0;\n  padding: 7px 9px;\n  border-radius: var(--radius-sm);\n  background: var(--surface-sunken);\n  color: var(--text);\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\n  font-size: 11.5px;\n  line-height: 1.6;\n  user-select: all;\n  word-break: break-all;\n}\n.help__foot[data-v-88edea49] {\n  display: flex;\n  justify-content: flex-end;\n  padding: 10px 18px 14px;\n}\n.help__ok[data-v-88edea49] {\n  min-height: 28px;\n  padding: 4px 16px;\n  border: 0;\n  border-radius: var(--radius-sm);\n  background: var(--accent);\n  color: #fff;\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n}\n.help__ok[data-v-88edea49]:hover {\n  filter: brightness(1.08);\n}\n@media (max-width: 720px) {\n.help[data-v-88edea49] {\n    padding: 12px;\n}\n.help__panel[data-v-88edea49] {\n    max-height: 100%;\n}\n}\n\n.hsx-code[data-v-21c07062] {\r\n  position: relative;\r\n  height: 100%;\r\n  min-height: 0;\r\n  overflow: hidden;\r\n  background: var(--surface);\r\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", \"Cascadia Code\", Consolas, monospace;\r\n  font-size: 12.5px;\r\n  line-height: 22px;\n}\r\n\r\n/* 代码区撑满容器宽度，长行只在超宽时横向滚动。 */\n.hsx-code__pane[data-v-21c07062] {\r\n  display: flex;\r\n  align-items: flex-start;\r\n  width: 100%;\r\n  height: 100%;\r\n  min-width: 0;\r\n  overflow: auto;\r\n  scrollbar-width: thin;\r\n  scrollbar-color: var(--sep) transparent;\n}\n.hsx-code__state[data-v-21c07062] {\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  gap: 9px;\r\n  height: 100%;\r\n  color: var(--text-2);\r\n  font-family: inherit;\r\n  font-size: 13px;\n}\n.hsx-code__spinner[data-v-21c07062] {\r\n  width: 13px;\r\n  height: 13px;\r\n  border: 1.5px solid var(--sep);\r\n  border-top-color: var(--accent);\r\n  border-radius: 50%;\r\n  animation: spin-21c07062 0.8s linear infinite;\n}\n@keyframes spin-21c07062 {\nto {\r\n    transform: rotate(360deg);\n}\n}\n.hsx-gutter[data-v-21c07062] {\r\n  position: sticky;\r\n  left: 0;\r\n  z-index: 1;\r\n  flex: none;\r\n  min-width: 52px;\r\n  padding: 14px 12px 24px 16px;\r\n  background: var(--surface);\r\n  color: var(--text-3);\r\n  font-size: 11.5px;\r\n  text-align: right;\r\n  user-select: none;\r\n  font-variant-numeric: tabular-nums;\n}\n.hsx-gutter__line[data-v-21c07062] {\r\n  height: 22px;\n}\n.hsx-gutter__line.is-invalid[data-v-21c07062] {\r\n  color: var(--danger);\r\n  font-weight: 700;\n}\r\n\r\n/* 至少占满剩余宽度，内容更宽时随内容伸展。 */\n.hsx-code__code[data-v-21c07062] {\r\n  flex: 1 0 auto;\r\n  min-width: max-content;\r\n  margin: 0;\r\n  padding: 14px 28px 24px 0;\r\n  font: inherit;\r\n  line-height: inherit;\r\n  white-space: pre;\r\n  tab-size: 4;\n}\n.hsx-code__code code[data-v-21c07062] {\r\n  font: inherit;\n}\n.hsx-line[data-v-21c07062] {\r\n  min-height: 22px;\r\n  white-space: pre;\n}\r\n\r\n/* 行号栏与正文之间的细分隔线，让代码区像一个整体。 */\n.hsx-gutter[data-v-21c07062]::after {\r\n  content: \"\";\r\n  position: absolute;\r\n  top: 0;\r\n  right: 0;\r\n  bottom: 0;\r\n  width: 1px;\r\n  background: var(--sep-soft);\n}\n[data-v-21c07062] .tok-comment {\r\n  color: var(--code-comment);\n}\n[data-v-21c07062] .tok-address {\r\n  color: var(--code-address);\n}\n[data-v-21c07062] .tok-host {\r\n  color: var(--code-host);\n}\n[data-v-21c07062] .tok-invalid {\r\n  color: var(--code-invalid);\r\n  text-decoration: wavy underline;\r\n  text-decoration-color: var(--code-invalid);\n}\r\n\r\n/* 编辑区与只读区共用同一套内边距与行高，切换时不跳动。 */\n.hsx-code__textarea[data-v-21c07062] {\r\n  flex: 1 1 auto;\r\n  width: 100%;\r\n  min-width: 0;\r\n  height: 100%;\r\n  margin: 0;\r\n  padding: 14px 28px 24px 0;\r\n  border: 0;\r\n  outline: none;\r\n  resize: none;\r\n  background: transparent;\r\n  color: var(--text);\r\n  font: inherit;\r\n  line-height: inherit;\r\n  white-space: pre;\r\n  overflow: auto;\r\n  tab-size: 4;\r\n  caret-color: var(--accent);\n}\n@media (max-width: 760px) {\n.hsx-gutter[data-v-21c07062] {\r\n    min-width: 40px;\r\n    padding-right: 8px;\n}\n.hsx-code__code[data-v-21c07062],\r\n  .hsx-code__textarea[data-v-21c07062] {\r\n    padding-right: 14px;\n}\n}\r\n\n.hsx-mapdialog[data-v-ae4bf7e4] {\n  position: absolute;\n  inset: 0;\n  z-index: 42;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n}\n.hsx-mapdialog__mask[data-v-ae4bf7e4] {\n  position: absolute;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n}\n.hsx-mapdialog__panel[data-v-ae4bf7e4] {\n  position: relative;\n  box-sizing: border-box;\n  width: min(440px, 100%);\n  padding: 20px 20px 16px;\n  border-radius: 12px;\n  background: var(--surface);\n  box-shadow: var(--shadow-pop);\n}\n.hsx-mapdialog__title[data-v-ae4bf7e4] {\n  margin: 0 0 16px;\n  font-size: 15px;\n  font-weight: 600;\n}\n.hsx-mapdialog__field[data-v-ae4bf7e4] {\n  display: grid;\n  gap: 6px;\n}\n.hsx-mapdialog__field + .hsx-mapdialog__field[data-v-ae4bf7e4] {\n  margin-top: 14px;\n}\n.hsx-mapdialog__label[data-v-ae4bf7e4] {\n  color: var(--text-2);\n  font-size: 12px;\n}\n.hsx-mapdialog__field input[data-v-ae4bf7e4] {\n  box-sizing: border-box;\n  width: 100%;\n  min-height: 30px;\n  padding: 5px 9px;\n  border: 1px solid var(--sep);\n  border-radius: var(--radius-sm);\n  background: var(--field);\n  color: var(--text);\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\n  font-size: 12.5px;\n  outline: none;\n}\n.hsx-mapdialog__field input[data-v-ae4bf7e4]:focus {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px var(--focus);\n}\n.hsx-mapdialog__hint[data-v-ae4bf7e4] {\n  color: var(--text-3);\n  font-size: 11.5px;\n}\n.hsx-mapdialog__error[data-v-ae4bf7e4] {\n  margin: 10px 0 0;\n  color: var(--danger);\n  font-size: 12px;\n}\n.hsx-mapdialog__foot[data-v-ae4bf7e4] {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 20px;\n}\n.hsx-mapdialog__ghost[data-v-ae4bf7e4],\n.hsx-mapdialog__primary[data-v-ae4bf7e4] {\n  min-height: 28px;\n  padding: 4px 16px;\n  border-radius: var(--radius-sm);\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.hsx-mapdialog__ghost[data-v-ae4bf7e4] {\n  border: 1px solid var(--sep);\n  background: var(--surface);\n  color: var(--text);\n}\n.hsx-mapdialog__ghost[data-v-ae4bf7e4]:hover {\n  background: var(--surface-2);\n}\n.hsx-mapdialog__primary[data-v-ae4bf7e4] {\n  border: 0;\n  background: var(--accent);\n  color: #fff;\n  font-weight: 600;\n}\n.hsx-mapdialog__primary[data-v-ae4bf7e4]:hover {\n  filter: brightness(1.08);\n}\n\n.mapping[data-v-4ab42b0c] {\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr);\n  min-height: 0;\n  height: 100%;\n}\n.mapping__toolbar[data-v-4ab42b0c] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 8px 16px;\n  border-bottom: 1px solid var(--sep-soft);\n}\n.mapping__search[data-v-4ab42b0c] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  width: min(280px, 55%);\n  min-height: 28px;\n  padding: 0 8px;\n  border: 1px solid var(--sep);\n  border-radius: var(--radius-sm);\n  background: var(--field);\n  color: var(--text-3);\n}\n.mapping__search[data-v-4ab42b0c]:focus-within {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px var(--focus);\n}\n.mapping__search input[data-v-4ab42b0c] {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  outline: none;\n  background: transparent;\n  color: var(--text);\n  font: inherit;\n  font-size: 12px;\n}\n.mapping__search input[data-v-4ab42b0c]::placeholder {\n  color: var(--text-3);\n}\n.mapping__search input[data-v-4ab42b0c]::-webkit-search-cancel-button {\n  display: none;\n}\n.mapping__clear[data-v-4ab42b0c] {\n  display: grid;\n  place-items: center;\n  width: 18px;\n  height: 18px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: var(--pressed);\n  color: var(--text-2);\n  cursor: pointer;\n}\n.mapping__count[data-v-4ab42b0c] {\n  margin-left: auto;\n  color: var(--text-2);\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n}\n.mapping__add[data-v-4ab42b0c] {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  flex: none;\n  min-height: 26px;\n  padding: 3px 10px;\n  border: 1px solid var(--sep);\n  border-radius: var(--radius-sm);\n  background: var(--surface);\n  color: var(--text);\n  font-size: 12px;\n  cursor: pointer;\n}\n.mapping__add[data-v-4ab42b0c]:hover {\n  background: var(--surface-2);\n}\n\n/* 行操作：默认低调，悬停或聚焦时显现。 */\n.mapping__th--ops[data-v-4ab42b0c] {\n  width: 64px;\n}\n\n/* 去掉纵向内边距，让 24px 的操作按钮不把行高撑得比只读视图更高。 */\n.mapping__td.mapping__td--ops[data-v-4ab42b0c] {\n  padding-top: 0;\n  padding-bottom: 0;\n  text-align: right;\n  white-space: nowrap;\n}\n.mapping__op[data-v-4ab42b0c] {\n  display: inline-grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: 5px;\n  background: transparent;\n  color: var(--text-3);\n  cursor: pointer;\n  opacity: 0;\n  transition: opacity 0.12s ease;\n}\n.mapping__row:hover .mapping__op[data-v-4ab42b0c],\n.mapping__op[data-v-4ab42b0c]:focus-visible {\n  opacity: 1;\n}\n.mapping__op[data-v-4ab42b0c]:hover {\n  background: var(--pressed);\n  color: var(--text);\n}\n.mapping__op--danger[data-v-4ab42b0c]:hover {\n  color: var(--danger);\n}\n.mapping__row.is-editable[data-v-4ab42b0c] {\n  cursor: default;\n}\n.mapping__row[data-v-4ab42b0c]:focus-visible {\n  outline: 2px solid var(--accent);\n  outline-offset: -2px;\n}\n\n/* 右键菜单固定在窗口坐标上。 */\n.mapping__menu[data-v-4ab42b0c] {\n  position: fixed;\n  z-index: 60;\n  display: grid;\n  min-width: 132px;\n  padding: 4px;\n  border: 1px solid var(--sep-soft);\n  border-radius: 8px;\n  background: var(--surface);\n  box-shadow: var(--shadow-pop);\n}\n.mapping__menu-item[data-v-4ab42b0c] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-height: 28px;\n  padding: 4px 9px;\n  border: 0;\n  border-radius: 5px;\n  background: transparent;\n  color: var(--text);\n  font-size: 12.5px;\n  text-align: left;\n  cursor: pointer;\n}\n.mapping__menu-item[data-v-4ab42b0c]:hover {\n  background: var(--hover);\n}\n.mapping__menu-item--danger[data-v-4ab42b0c] {\n  color: var(--danger);\n}\n.mapping__menu-item--danger[data-v-4ab42b0c]:hover {\n  background: var(--danger-soft);\n}\n.mapping__scroll[data-v-4ab42b0c] {\n  min-height: 0;\n  padding: 4px 16px 24px;\n  overflow-y: auto;\n}\n.mapping__table[data-v-4ab42b0c] {\n  width: 100%;\n  border-collapse: collapse;\n  table-layout: fixed;\n}\n.mapping__th[data-v-4ab42b0c] {\n  position: sticky;\n  top: 0;\n  z-index: 1;\n  padding: 9px 10px;\n  border-bottom: 1px solid var(--sep);\n  background: var(--surface);\n  color: var(--text-2);\n  font-size: 11px;\n  font-weight: 600;\n  text-align: left;\n}\n.mapping__th--ip[data-v-4ab42b0c] {\n  width: 34%;\n}\n.mapping__th--note[data-v-4ab42b0c] {\n  width: 26%;\n}\n.mapping__row[data-v-4ab42b0c]:hover {\n  background: var(--hover);\n}\n.mapping__td[data-v-4ab42b0c] {\n  padding: 9px 10px;\n  border-bottom: 1px solid var(--sep-soft);\n  vertical-align: middle;\n  word-break: break-word;\n}\n\n/* 必须是 table-cell，改成 flex 会让这一格脱离行高，导致底边错位。 */\n.mapping__td--ip[data-v-4ab42b0c] {\n  display: table-cell;\n  white-space: nowrap;\n}\n.mapping__ipwrap[data-v-4ab42b0c] {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  vertical-align: middle;\n}\n.mapping__ip[data-v-4ab42b0c] {\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\n  font-size: 12.5px;\n  font-variant-numeric: tabular-nums;\n}\n.mapping__kind[data-v-4ab42b0c] {\n  padding: 1px 5px;\n  border-radius: 4px;\n  background: var(--surface-sunken);\n  color: var(--text-3);\n  font-size: 10px;\n  font-weight: 600;\n}\n.mapping__host[data-v-4ab42b0c] {\n  display: inline-block;\n  margin: 0 10px 0 0;\n  color: var(--code-host);\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\n  font-size: 12.5px;\n}\n.mapping__note[data-v-4ab42b0c] {\n  display: block;\n  color: var(--text-2);\n  font-size: 12px;\n}\n.mapping__dash[data-v-4ab42b0c] {\n  color: var(--text-3);\n  font-size: 12px;\n}\n.mapping__empty[data-v-4ab42b0c] {\n  display: grid;\n  justify-items: center;\n  gap: 6px;\n  padding: 64px 24px;\n  color: var(--text-3);\n  text-align: center;\n}\n.mapping__empty-title[data-v-4ab42b0c] {\n  margin: 4px 0 0;\n  color: var(--text-2);\n  font-size: 13px;\n  font-weight: 600;\n}\n.mapping__empty-body[data-v-4ab42b0c] {\n  max-width: 360px;\n  margin: 0;\n  color: var(--text-3);\n  font-size: 12px;\n  line-height: 1.6;\n}\n.mapping__empty-action[data-v-4ab42b0c] {\n  margin-top: 8px;\n  padding: 5px 12px;\n  border: 1px solid var(--sep);\n  border-radius: var(--radius-sm);\n  background: var(--surface);\n  color: var(--accent);\n  font-size: 12px;\n  cursor: pointer;\n}\n.mapping__empty-action[data-v-4ab42b0c]:hover {\n  background: var(--surface-2);\n}\n.mapping__invalid[data-v-4ab42b0c] {\n  margin-top: 20px;\n  padding: 10px 12px;\n  border: 1px solid var(--sep-soft);\n  border-radius: var(--radius);\n  background: var(--orange-soft);\n}\n.mapping__invalid-head[data-v-4ab42b0c] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--orange);\n  font-size: 12px;\n  font-weight: 600;\n}\n.mapping__invalid-list[data-v-4ab42b0c] {\n  margin: 8px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.mapping__invalid-list li[data-v-4ab42b0c] {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  padding: 3px 0;\n  font-size: 11px;\n}\n.mapping__invalid-line[data-v-4ab42b0c] {\n  flex: none;\n  color: var(--text-2);\n  font-variant-numeric: tabular-nums;\n}\n.mapping__invalid-reason[data-v-4ab42b0c] {\n  flex: none;\n  color: var(--orange);\n}\n.mapping__invalid-list code[data-v-4ab42b0c] {\n  overflow: hidden;\n  color: var(--text-2);\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n@media (max-width: 760px) {\n.mapping__toolbar[data-v-4ab42b0c] {\n    padding: 6px 10px;\n}\n.mapping__search[data-v-4ab42b0c] {\n    width: 100%;\n}\n.mapping__count[data-v-4ab42b0c] {\n    display: none;\n}\n.mapping__scroll[data-v-4ab42b0c] {\n    padding: 4px 10px 20px;\n}\n.mapping__th--note[data-v-4ab42b0c],\n  .mapping__td--note[data-v-4ab42b0c] {\n    display: none;\n}\n.mapping__th--ip[data-v-4ab42b0c] {\n    width: 42%;\n}\n}\n\n.settings[data-v-23979f08] {\n  position: absolute;\n  inset: 0;\n  z-index: 35;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n}\n.settings__mask[data-v-23979f08] {\n  position: absolute;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n}\n.settings__panel[data-v-23979f08] {\n  position: relative;\n  display: grid;\n  width: min(480px, 100%);\n  border-radius: 12px;\n  background: var(--surface);\n  box-shadow: var(--shadow-pop);\n}\n.settings__head[data-v-23979f08] {\n  display: flex;\n  align-items: center;\n  padding: 16px 18px 8px;\n}\n.settings__title[data-v-23979f08] {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 600;\n}\n.settings__icon[data-v-23979f08] {\n  display: grid;\n  place-items: center;\n  width: 26px;\n  height: 26px;\n  margin-left: auto;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: var(--pressed);\n  color: var(--text-2);\n  cursor: pointer;\n}\n.settings__icon[data-v-23979f08]:hover {\n  color: var(--text);\n}\n.settings__body[data-v-23979f08] {\n  display: grid;\n  gap: 16px;\n  padding: 4px 18px 8px;\n}\n.settings__field[data-v-23979f08] {\n  display: grid;\n  gap: 6px;\n}\n.settings__label[data-v-23979f08] {\n  color: var(--text-2);\n  font-size: 12px;\n}\n.settings__field input[data-v-23979f08] {\n  width: 100%;\n  min-height: 30px;\n  padding: 5px 9px;\n  border: 1px solid var(--sep);\n  border-radius: var(--radius-sm);\n  background: var(--field);\n  color: var(--text);\n  font-family: \"SF Mono\", ui-monospace, Consolas, monospace;\n  font-size: 12px;\n  outline: none;\n}\n.settings__field input[data-v-23979f08]:focus {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px var(--focus);\n}\n.settings__hint[data-v-23979f08] {\n  color: var(--text-3);\n  font-size: 11.5px;\n  line-height: 1.6;\n}\n.settings__inline[data-v-23979f08] {\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--accent);\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.settings__inline[data-v-23979f08]:hover {\n  text-decoration: underline;\n}\n.settings__check[data-v-23979f08] {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  color: var(--text);\n  font-size: 12.5px;\n  line-height: 1.5;\n  cursor: pointer;\n}\n.settings__check input[data-v-23979f08] {\n  margin: 2px 0 0;\n  accent-color: var(--accent);\n}\n.settings__check small[data-v-23979f08] {\n  display: block;\n  margin-top: 1px;\n  color: var(--text-3);\n  font-size: 11.5px;\n}\n.settings__note[data-v-23979f08] {\n  margin: 0;\n  padding: 8px 10px;\n  border-radius: var(--radius-sm);\n  background: var(--surface-sunken);\n  color: var(--text-2);\n  font-size: 11.5px;\n  line-height: 1.7;\n}\n.settings__note code[data-v-23979f08] {\n  padding: 1px 4px;\n  border-radius: 3px;\n  background: var(--pressed);\n  font-family: \"SF Mono\", ui-monospace, Consolas, monospace;\n  font-size: 11px;\n  word-break: break-all;\n}\n.settings__error[data-v-23979f08] {\n  margin: 0;\n  color: var(--danger);\n  font-size: 12px;\n}\n.settings__foot[data-v-23979f08] {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  padding: 10px 18px 14px;\n}\n.settings__ghost[data-v-23979f08],\n.settings__primary[data-v-23979f08] {\n  min-height: 28px;\n  padding: 4px 16px;\n  border-radius: var(--radius-sm);\n  font-size: 12.5px;\n  cursor: pointer;\n}\n.settings__ghost[data-v-23979f08] {\n  border: 1px solid var(--sep);\n  background: var(--surface);\n  color: var(--text);\n}\n.settings__ghost[data-v-23979f08]:hover {\n  background: var(--surface-2);\n}\n.settings__primary[data-v-23979f08] {\n  border: 0;\n  background: var(--accent);\n  color: #fff;\n  font-weight: 600;\n}\n.settings__primary[data-v-23979f08]:hover {\n  filter: brightness(1.08);\n}\n\r\n/* 单列布局：顶部是环境标签，内容区占满宽度，不再挤占编辑器。 */\n.hsx-root[data-v-d282e382] {\r\n  position: relative;\r\n  display: grid;\r\n  grid-template-rows: auto auto auto minmax(0, 1fr) auto;\r\n  width: 100%;\r\n  height: 100%;\r\n  min-height: 0;\r\n  overflow: hidden;\r\n  background: var(--bg);\r\n  color: var(--text);\r\n  outline: none;\n}\r\n\r\n/* 顶栏：当前对象 + 路径 + 主操作。 */\n.hsx-head[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 16px;\r\n  min-height: 50px;\r\n  padding: 9px 16px 8px;\r\n  background: var(--bg);\n}\n.hsx-head__id[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: baseline;\r\n  gap: 10px;\r\n  min-width: 0;\n}\n.hsx-head__title[data-v-d282e382] {\r\n  margin: 0;\r\n  font-size: 15px;\r\n  font-weight: 600;\r\n  letter-spacing: -0.01em;\r\n  white-space: nowrap;\n}\n.hsx-head__path[data-v-d282e382] {\r\n  overflow: hidden;\r\n  padding: 1px 6px;\r\n  border-radius: 4px;\r\n  background: var(--chip);\r\n  color: var(--text-2);\r\n  font-family: \"SF Mono\", ui-monospace, \"Cascadia Mono\", Consolas, monospace;\r\n  font-size: 11px;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\n}\n.hsx-head__actions[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 6px;\r\n  margin-left: auto;\n}\n.hsx-head__saved[data-v-d282e382] {\r\n  margin-right: 4px;\r\n  color: var(--green);\r\n  font-size: 12px;\n}\n.hsx-iconbtn[data-v-d282e382] {\r\n  display: grid;\r\n  place-items: center;\r\n  width: 30px;\r\n  height: 30px;\r\n  padding: 0;\r\n  border: 0;\r\n  border-radius: 6px;\r\n  background: transparent;\r\n  color: var(--text-2);\r\n  cursor: pointer;\n}\n.hsx-iconbtn[data-v-d282e382]:hover {\r\n  background: var(--hover);\r\n  color: var(--text);\n}\r\n\r\n/* 状态行：一句话回答「现在哪套配置生效」。 */\n.hsx-status[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 8px;\r\n  min-height: 36px;\r\n  padding: 0 16px;\r\n  border-bottom: 1px solid var(--sep);\r\n  background: var(--surface);\r\n  font-size: 12px;\n}\n.hsx-status__dot[data-v-d282e382] {\r\n  flex: none;\r\n  width: 7px;\r\n  height: 7px;\r\n  border-radius: 50%;\r\n  background: var(--text-3);\n}\n.hsx-status.is-live .hsx-status__dot[data-v-d282e382] {\r\n  background: var(--green);\r\n  box-shadow: 0 0 0 3px var(--green-soft);\n}\n.hsx-status.is-pending .hsx-status__dot[data-v-d282e382] {\r\n  background: var(--orange);\r\n  box-shadow: 0 0 0 3px var(--orange-soft);\n}\n.hsx-status.is-error .hsx-status__dot[data-v-d282e382] {\r\n  background: var(--danger);\r\n  box-shadow: 0 0 0 3px var(--danger-soft);\n}\n.hsx-status__title[data-v-d282e382] {\r\n  flex: none;\r\n  font-weight: 600;\n}\n.hsx-status__detail[data-v-d282e382] {\r\n  overflow: hidden;\r\n  color: var(--text-2);\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\n}\n.hsx-status__spacer[data-v-d282e382] {\r\n  flex: 1;\n}\n.hsx-status__copy[data-v-d282e382] {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 5px;\r\n  flex: none;\r\n  min-height: 24px;\r\n  padding: 2px 8px;\r\n  border: 0;\r\n  border-radius: 5px;\r\n  background: transparent;\r\n  color: var(--text-2);\r\n  font-size: 11.5px;\r\n  cursor: pointer;\n}\n.hsx-status__copy[data-v-d282e382]:hover {\r\n  background: var(--hover);\r\n  color: var(--text);\n}\r\n\r\n/* 映射 / 源文件切换。 */\n.hsx-seg[data-v-d282e382] {\r\n  display: flex;\r\n  flex: none;\r\n  padding: 2px;\r\n  border-radius: 6px;\r\n  background: var(--pressed);\n}\n.hsx-seg__item[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 5px;\r\n  min-height: 22px;\r\n  padding: 1px 9px;\r\n  border: 0;\r\n  border-radius: 4px;\r\n  background: transparent;\r\n  color: var(--text-2);\r\n  font-size: 11.5px;\r\n  font-weight: 500;\r\n  cursor: pointer;\n}\n.hsx-seg__item.is-on[data-v-d282e382] {\r\n  background: var(--surface);\r\n  color: var(--text);\r\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.09);\n}\n.hsx-seg__count[data-v-d282e382] {\r\n  color: var(--text-3);\r\n  font-family: \"SF Mono\", ui-monospace, Consolas, monospace;\r\n  font-size: 10.5px;\r\n  font-variant-numeric: tabular-nums;\n}\r\n\r\n/* 内容区：直接贴边，让编辑器拿到全部宽度。 */\n.hsx-body[data-v-d282e382] {\r\n  display: grid;\r\n  grid-template-rows: minmax(0, 1fr) auto;\r\n  min-height: 0;\r\n  overflow: hidden;\r\n  background: var(--surface);\n}\n.hsx-editbar[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 8px;\r\n  padding: 6px 16px;\r\n  border-top: 1px solid var(--sep-soft);\r\n  background: var(--surface-2);\r\n  color: var(--text-2);\r\n  font-size: 11.5px;\n}\n.hsx-editbar__spacer[data-v-d282e382] {\r\n  flex: 1;\n}\n.hsx-editbar__keys[data-v-d282e382] {\r\n  color: var(--text-3);\r\n  font-family: \"SF Mono\", ui-monospace, Consolas, monospace;\r\n  font-size: 10.5px;\r\n  white-space: nowrap;\n}\r\n\r\n/* 底栏：只放导航与状态，主操作留在顶栏。 */\n.hsx-foot[data-v-d282e382] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 14px;\r\n  min-height: 42px;\r\n  padding: 0 16px;\r\n  border-top: 1px solid var(--sep);\r\n  background: var(--bg);\n}\n.hsx-foot__link[data-v-d282e382] {\r\n  padding: 0;\r\n  border: 0;\r\n  background: transparent;\r\n  color: var(--accent);\r\n  font-size: 12.5px;\r\n  cursor: pointer;\n}\n.hsx-foot__link[data-v-d282e382]:hover {\r\n  text-decoration: underline;\n}\n.hsx-foot__link--quiet[data-v-d282e382] {\r\n  color: var(--text-2);\n}\n.hsx-foot__link--danger[data-v-d282e382] {\r\n  color: var(--danger);\n}\n.hsx-foot__spacer[data-v-d282e382] {\r\n  flex: 1;\n}\n.hsx-foot__note[data-v-d282e382] {\r\n  color: var(--text-3);\r\n  font-size: 11.5px;\n}\n.hsx-foot__note--live[data-v-d282e382] {\r\n  color: var(--green);\n}\r\n\r\n/* 按钮：主操作实心，其余描边或纯文字。 */\n.hsx-btn[data-v-d282e382] {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 5px;\r\n  min-height: 28px;\r\n  padding: 4px 11px;\r\n  border: 1px solid var(--sep);\r\n  border-radius: 6px;\r\n  background: var(--surface);\r\n  color: var(--text);\r\n  font-size: 12px;\r\n  white-space: nowrap;\r\n  cursor: pointer;\n}\n.hsx-btn[data-v-d282e382]:hover:not(:disabled) {\r\n  background: var(--surface-2);\n}\n.hsx-btn[data-v-d282e382]:disabled {\r\n  opacity: 0.45;\r\n  cursor: default;\n}\n.btn--small[data-v-d282e382] {\r\n  min-height: 24px;\r\n  padding: 2px 9px;\r\n  font-size: 11.5px;\n}\n.hsx-btn--solid[data-v-d282e382] {\r\n  border-color: transparent;\r\n  background: var(--ink);\r\n  color: var(--ink-text);\r\n  font-weight: 600;\n}\n.hsx-btn--solid[data-v-d282e382]:hover:not(:disabled) {\r\n  filter: brightness(1.12);\n}\r\n\r\n/* 错误状态。 */\n.hsx-error[data-v-d282e382] {\r\n  display: grid;\r\n  justify-items: start;\r\n  gap: 6px;\r\n  padding: 32px 24px;\r\n  overflow-y: auto;\n}\n.hsx-error__icon[data-v-d282e382] {\r\n  display: grid;\r\n  place-items: center;\r\n  width: 38px;\r\n  height: 38px;\r\n  margin-bottom: 4px;\r\n  border-radius: 50%;\r\n  background: var(--danger-soft);\r\n  color: var(--danger);\n}\n.hsx-error__title[data-v-d282e382] {\r\n  margin: 0;\r\n  font-size: 15px;\r\n  font-weight: 600;\n}\n.hsx-error__body[data-v-d282e382] {\r\n  max-width: 460px;\r\n  margin: 0;\r\n  color: var(--text-2);\r\n  font-size: 12.5px;\r\n  line-height: 1.6;\n}\n.hsx-error__path[data-v-d282e382] {\r\n  padding: 5px 8px;\r\n  border-radius: 5px;\r\n  background: var(--surface-sunken);\r\n  color: var(--text-2);\r\n  font-family: \"SF Mono\", ui-monospace, Consolas, monospace;\r\n  font-size: 11.5px;\r\n  word-break: break-all;\n}\n.hsx-error__actions[data-v-d282e382] {\r\n  display: flex;\r\n  gap: 8px;\r\n  margin-top: 10px;\n}\n.hsx-toast[data-v-d282e382] {\r\n  position: absolute;\r\n  left: 50%;\r\n  bottom: 56px;\r\n  z-index: 40;\r\n  max-width: 76%;\r\n  padding: 8px 14px;\r\n  border-radius: 8px;\r\n  background: rgba(29, 29, 31, 0.92);\r\n  color: #fff;\r\n  font-size: 12.5px;\r\n  transform: translateX(-50%);\r\n  box-shadow: var(--shadow-pop);\n}\n.is-dark .hsx-toast[data-v-d282e382] {\r\n  background: rgba(242, 242, 247, 0.94);\r\n  color: #1d1d1f;\n}\n.toast-enter-active[data-v-d282e382],\r\n.toast-leave-active[data-v-d282e382] {\r\n  transition: opacity 0.16s ease, transform 0.16s ease;\n}\n.toast-enter-from[data-v-d282e382],\r\n.toast-leave-to[data-v-d282e382] {\r\n  opacity: 0;\r\n  transform: translate(-50%, 4px);\n}\n.hsx-modal[data-v-d282e382] {\r\n  position: absolute;\r\n  inset: 0;\r\n  z-index: 45;\r\n  display: grid;\r\n  place-items: center;\r\n  padding: 24px;\n}\n.hsx-modal__mask[data-v-d282e382] {\r\n  position: absolute;\r\n  inset: 0;\r\n  background: rgba(0, 0, 0, 0.32);\n}\n.hsx-modal__panel[data-v-d282e382] {\r\n  position: relative;\r\n  width: min(440px, 100%);\r\n  padding: 22px 24px 18px;\r\n  border-radius: 12px;\r\n  background: var(--surface);\r\n  box-shadow: var(--shadow-pop);\n}\n.hsx-modal__title[data-v-d282e382] {\r\n  margin: 0 0 7px;\r\n  font-size: 15px;\r\n  font-weight: 600;\n}\n.hsx-modal__body[data-v-d282e382] {\r\n  margin: 0 0 10px;\r\n  color: var(--text-2);\r\n  font-size: 12.5px;\r\n  line-height: 1.65;\n}\n.hsx-modal__code[data-v-d282e382] {\r\n  display: block;\r\n  padding: 6px 9px;\r\n  border-radius: 5px;\r\n  background: var(--surface-sunken);\r\n  color: var(--text-2);\r\n  font-family: \"SF Mono\", ui-monospace, Consolas, monospace;\r\n  font-size: 11.5px;\r\n  word-break: break-all;\n}\n.hsx-modal__actions[data-v-d282e382] {\r\n  display: flex;\r\n  justify-content: flex-end;\r\n  gap: 8px;\r\n  margin-top: 18px;\n}\n@media (max-width: 720px) {\n.hsx-head[data-v-d282e382] {\r\n    flex-wrap: wrap;\r\n    gap: 8px;\r\n    padding: 8px 10px;\n}\n.hsx-head__path[data-v-d282e382] {\r\n    display: none;\n}\n.hsx-status[data-v-d282e382] {\r\n    gap: 6px;\r\n    padding: 0 10px;\n}\n.hsx-status__detail[data-v-d282e382] {\r\n    display: none;\n}\n.hsx-status__copy[data-v-d282e382] {\r\n    display: none;\n}\n.hsx-foot[data-v-d282e382] {\r\n    gap: 10px;\r\n    padding: 0 10px;\n}\n.hsx-foot__link--quiet[data-v-d282e382],\r\n  .hsx-foot__link--danger[data-v-d282e382] {\r\n    display: none;\n}\n}\r\n/* 设计 token：语义色 + 字号 + 控件尺寸。浅/深色两套值都由宿主主题驱动。 */\r\n\r\n.hsx-root {\r\n  --bg: #f2f2f4;\r\n  --surface: #ffffff;\r\n  --surface-2: #fafafa;\r\n  --surface-sunken: #f5f5f7;\r\n  --text: #1d1d1f;\r\n  --text-2: #6e6e73;\r\n  --text-3: #86868b;\r\n  --sep: #d9d9de;\r\n  --sep-soft: #ebebef;\r\n  --accent: #0066cc;\r\n  --accent-soft: rgba(0, 102, 204, 0.1);\r\n  --green: #1a7f37;\r\n  --green-soft: rgba(26, 127, 55, 0.12);\r\n  --orange: #9a4d00;\r\n  --orange-soft: rgba(154, 77, 0, 0.1);\r\n  --danger: #b42318;\r\n  --danger-soft: rgba(180, 35, 24, 0.09);\r\n  --hover: rgba(0, 0, 0, 0.045);\r\n  --pressed: rgba(0, 0, 0, 0.08);\r\n  --field: #ffffff;\r\n  --focus: rgba(0, 102, 204, 0.35);\r\n  --chip: #ececef;\r\n  --ink: #1d1d1f;\r\n  --ink-text: #ffffff;\r\n  --shadow-pop: 0 12px 32px rgba(0, 0, 0, 0.16), 0 1px 3px rgba(0, 0, 0, 0.08);\r\n  --code-comment: #6e6e73;\r\n  --code-address: #1d1d1f;\r\n  --code-host: #0b4f9c;\r\n  --code-invalid: #b42318;\r\n  --radius: 8px;\r\n  --radius-sm: 6px;\r\n}\r\n\r\n.hsx-root.is-dark {\r\n  --bg: #1c1c1e;\r\n  --surface: #242426;\r\n  --surface-2: #2a2a2d;\r\n  --surface-sunken: #1f1f21;\r\n  --text: #f2f2f7;\r\n  --text-2: #a1a1a6;\r\n  --text-3: #8e8e93;\r\n  --sep: #3a3a3c;\r\n  --sep-soft: #2e2e31;\r\n  --accent: #6cb2ff;\r\n  --accent-soft: rgba(108, 178, 255, 0.16);\r\n  --green: #3dd68c;\r\n  --green-soft: rgba(61, 214, 140, 0.14);\r\n  --orange: #f0b45e;\r\n  --orange-soft: rgba(240, 180, 94, 0.14);\r\n  --danger: #ff8177;\r\n  --danger-soft: rgba(255, 129, 119, 0.14);\r\n  --hover: rgba(255, 255, 255, 0.06);\r\n  --pressed: rgba(255, 255, 255, 0.1);\r\n  --field: #1d1d1f;\r\n  --focus: rgba(108, 178, 255, 0.45);\r\n  --chip: #303033;\r\n  --ink: #f2f2f7;\r\n  --ink-text: #1d1d1f;\r\n  --shadow-pop: 0 12px 32px rgba(0, 0, 0, 0.5), 0 1px 3px rgba(0, 0, 0, 0.4);\r\n  --code-comment: #a1a1a6;\r\n  --code-address: #f2f2f7;\r\n  --code-host: #8ec5ff;\r\n  --code-invalid: #ff8177;\r\n}\r\n\r\n.hsx-root,\r\n.hsx-root * {\r\n  box-sizing: border-box;\r\n}\r\n\r\n.hsx-root {\r\n  font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Segoe UI Variable Text\",\r\n    \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei UI\", system-ui, sans-serif;\r\n  font-size: 13px;\r\n  line-height: 1.5;\r\n}\r\n\r\n/* 键盘焦点统一可见；鼠标点击不显示焦点环。 */\r\n.hsx-root :focus-visible {\r\n  outline: 2px solid var(--accent);\r\n  outline-offset: 2px;\r\n}\r\n\r\n/* 编辑区自身就是焦点所在，不再额外套一圈描边。 */\r\n.hsx-root .hsx-code__textarea:focus-visible {\r\n  outline: none;\r\n}\r\n\r\n/* 宿主与插件共用一个文档，客户端那些无作用域的 pre / textarea 规则会落到代码区上，这里显式复位。 */\r\n.hsx-root pre.hsx-code__code {\r\n  min-height: 0;\r\n  overflow: visible;\r\n  background: transparent;\r\n  border-radius: 0;\r\n  white-space: pre;\r\n}\r\n\r\n.hsx-root textarea.hsx-code__textarea {\r\n  min-height: 0;\r\n  padding: 14px 28px 24px 0;\r\n  background: transparent;\r\n  border: 0;\r\n  border-radius: 0;\r\n  resize: none;\r\n}\r\n\r\n.hsx-root button {\r\n  font: inherit;\r\n  color: inherit;\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .hsx-root *,\r\n  .hsx-root *::before,\r\n  .hsx-root *::after {\r\n    transition-duration: 0.01ms !important;\r\n    animation-duration: 0.01ms !important;\r\n  }\r\n}\r\n"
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
const Transition = VueRuntime.Transition;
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
VueRuntime.createStaticVNode;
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
const nextTick = VueRuntime.nextTick;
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
VueRuntime.shallowRef;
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
const vModelCheckbox = VueRuntime.vModelCheckbox;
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
const withCtx = VueRuntime.withCtx;
VueRuntime.withDefaults;
const withDirectives = VueRuntime.withDirectives;
const withKeys = VueRuntime.withKeys;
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
const _hoisted_1$8 = ["width", "height"];
const _hoisted_2$8 = {
  key: 0,
  cx: "8",
  cy: "8",
  r: "2.1"
};
const _hoisted_3$8 = {
  key: 1,
  cx: "8",
  cy: "8",
  r: "5.6"
};
const _hoisted_4$8 = ["d"];
const _sfc_main$8 = /* @__PURE__ */ Object.assign({ name: "UiIcon" }, {
  __name: "UiIcon",
  props: {
    /** 图标名。 */
    name: { type: String, required: true },
    /** 尺寸（px）。 */
    size: { type: [Number, String], default: 16 }
  },
  setup(__props) {
    const PATHS = {
      plus: "M8 3.5v9M3.5 8h9",
      gear: "M6.75 2.4h2.5l.3 1.55 1.05.61 1.5-.52 1.25 2.16-1.1 1.13v1.22l1.1 1.13-1.25 2.16-1.5-.52-1.05.61-.3 1.55h-2.5l-.3-1.55-1.05-.61-1.5.52-1.25-2.16 1.1-1.13V7.33L2.85 6.2 4.1 4.04l1.5.52 1.05-.61.3-1.55Z",
      help: "M5.9 6.1a2.1 2.1 0 1 1 2.7 2c-.5.2-.6.6-.6 1v.3M8 11.6h.01",
      layers: "M8 2.6 2.8 5.3 8 8l5.2-2.7L8 2.6ZM2.8 8 8 10.7 13.2 8M2.8 10.7 8 13.4l5.2-2.7",
      file: "M4.5 2.5h4l3 3v8h-7v-11ZM8.5 2.5v3h3",
      table: "M2.8 3.5h10.4v9H2.8v-9ZM2.8 6.5h10.4M6.6 6.5v6",
      check: "M3.4 8.3 6.4 11.3 12.6 5",
      close: "M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2",
      chevron: "M6.2 3.8 10.4 8l-4.2 4.2",
      refresh: "M13 8a5 5 0 1 1-1.6-3.7M13 2.8v2.4h-2.4",
      external: "M9.2 2.8h4v4M13.2 2.8 7.6 8.4M12.4 9.6v3.6h-10V3.2h3.6",
      folder: "M2.6 4.6h4l1.2 1.4h5.6v7H2.6v-8.4Z",
      search: "M7.2 2.8a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8ZM10.5 10.5 13.2 13.2",
      trash: "M3.4 4.6h9.2M6.4 4.6V3.2h3.2v1.4M4.6 4.6l.6 9h5.6l.6-9",
      info: "M8 7.2v4M8 5.2h.01",
      warning: "M8 2.6 14 13H2L8 2.6ZM8 6.6v2.8M8 11.3h.01",
      shield: "M8 2.4 13 4.2v3.6c0 2.9-2 4.9-5 5.8-3-.9-5-2.9-5-5.8V4.2L8 2.4Z",
      more: "M3.6 8h.01M8 8h.01M12.4 8h.01",
      copy: "M5.6 5.6h7.2v7.2H5.6V5.6ZM10.8 5.6V3.2H3.2v7.6h2.4",
      eye: "M1.8 8s2.2-3.8 6.2-3.8S14.2 8 14.2 8 12 11.8 8 11.8 1.8 8 1.8 8ZM8 6.3a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Z",
      edit: "M9.6 3.4l3 3M3 13l.7-3.2 6.9-6.9 3 3-6.9 6.9L3 13Z"
    };
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("svg", {
        class: "ui-icon",
        viewBox: "0 0 16 16",
        width: __props.size,
        height: __props.size,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
        focusable: "false"
      }, [
        __props.name === "gear" ? (openBlock(), createElementBlock("circle", _hoisted_2$8)) : __props.name === "help" ? (openBlock(), createElementBlock("circle", _hoisted_3$8)) : createCommentVNode("", true),
        createElementVNode("path", {
          d: PATHS[__props.name] || PATHS.info
        }, null, 8, _hoisted_4$8)
      ], 8, _hoisted_1$8);
    };
  }
});
const UiIcon = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["__scopeId", "data-v-32125fc3"]]);
const _hoisted_1$7 = { class: "hsx-rail" };
const _hoisted_2$7 = {
  class: "hsx-rail__scroll",
  role: "tablist",
  "aria-label": "hosts 配置"
};
const _hoisted_3$7 = ["aria-selected"];
const _hoisted_4$7 = ["aria-selected", "onClick"];
const _hoisted_5$7 = { class: "hsx-tab__name" };
const _hoisted_6$7 = {
  key: 0,
  class: "hsx-tab__live",
  title: "与系统 hosts 内容一致"
};
const _hoisted_7$6 = {
  key: 1,
  class: "hsx-tab__count"
};
const _hoisted_8$6 = {
  key: 0,
  class: "hsx-rail__rule",
  "aria-hidden": "true"
};
const _hoisted_9$4 = ["aria-selected", "onClick"];
const _hoisted_10$2 = { class: "hsx-tab__name" };
const _hoisted_11$2 = {
  key: 0,
  class: "hsx-tab__live",
  title: "与系统 hosts 内容一致"
};
const _hoisted_12$2 = {
  key: 1,
  class: "hsx-tab__count"
};
const _sfc_main$7 = /* @__PURE__ */ Object.assign({ name: "HostsEnvRail" }, {
  __name: "EnvRail",
  props: {
    /** 配置分组列表。 */
    groups: { type: Array, default: () => [] },
    /** 当前选中的分组 ID，系统视图为空串。 */
    activeId: { type: String, default: "" },
    /** 与系统 hosts 内容一致的分组 ID。 */
    matchedId: { type: String, default: "" },
    /** 系统视图是否打开。 */
    systemActive: { type: Boolean, default: false }
  },
  emits: ["select", "system", "add"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const publicGroups = computed(() => props.groups.filter((group) => group.source !== "custom"));
    const customGroups = computed(() => props.groups.filter((group) => group.source === "custom"));
    function ruleCount(group) {
      return (group.entries || []).filter((line) => {
        const value = line.trim();
        return value && !value.startsWith("#");
      }).length;
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$7, [
        createElementVNode("div", _hoisted_2$7, [
          createElementVNode("button", {
            type: "button",
            role: "tab",
            class: normalizeClass(["hsx-tab hsx-tab--system", { "is-active": __props.systemActive }]),
            "aria-selected": __props.systemActive,
            onClick: _cache[0] || (_cache[0] = ($event) => emit("system"))
          }, [
            createVNode(UiIcon, {
              name: "shield",
              size: 14
            }),
            _cache[2] || (_cache[2] = createElementVNode("span", null, "系统 hosts", -1))
          ], 10, _hoisted_3$7),
          _cache[3] || (_cache[3] = createElementVNode("span", {
            class: "hsx-rail__rule",
            "aria-hidden": "true"
          }, null, -1)),
          (openBlock(true), createElementBlock(Fragment, null, renderList(publicGroups.value, (group) => {
            return openBlock(), createElementBlock("button", {
              key: group.id,
              type: "button",
              role: "tab",
              class: normalizeClass(["hsx-tab", { "is-active": group.id === __props.activeId }]),
              "aria-selected": group.id === __props.activeId,
              onClick: ($event) => emit("select", group.id)
            }, [
              createElementVNode("span", _hoisted_5$7, toDisplayString(group.name), 1),
              group.id === __props.matchedId ? (openBlock(), createElementBlock("span", _hoisted_6$7)) : ruleCount(group) ? (openBlock(), createElementBlock("span", _hoisted_7$6, toDisplayString(ruleCount(group)), 1)) : createCommentVNode("", true)
            ], 10, _hoisted_4$7);
          }), 128)),
          customGroups.value.length ? (openBlock(), createElementBlock("span", _hoisted_8$6)) : createCommentVNode("", true),
          (openBlock(true), createElementBlock(Fragment, null, renderList(customGroups.value, (group) => {
            return openBlock(), createElementBlock("button", {
              key: group.id,
              type: "button",
              role: "tab",
              class: normalizeClass(["hsx-tab", { "is-active": group.id === __props.activeId }]),
              "aria-selected": group.id === __props.activeId,
              onClick: ($event) => emit("select", group.id)
            }, [
              createElementVNode("span", _hoisted_10$2, toDisplayString(group.name), 1),
              group.id === __props.matchedId ? (openBlock(), createElementBlock("span", _hoisted_11$2)) : ruleCount(group) ? (openBlock(), createElementBlock("span", _hoisted_12$2, toDisplayString(ruleCount(group)), 1)) : createCommentVNode("", true)
            ], 10, _hoisted_9$4);
          }), 128)),
          createElementVNode("button", {
            type: "button",
            class: "hsx-rail__add",
            title: "新建分组",
            "aria-label": "新建分组",
            onClick: _cache[1] || (_cache[1] = ($event) => emit("add"))
          }, [
            createVNode(UiIcon, {
              name: "plus",
              size: 15
            })
          ])
        ])
      ]);
    };
  }
});
const EnvRail = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["__scopeId", "data-v-3932969f"]]);
const _hoisted_1$6 = ["aria-label"];
const _hoisted_2$6 = { class: "dialog__title" };
const _hoisted_3$6 = { class: "dialog__field" };
const _hoisted_4$6 = {
  key: 0,
  class: "dialog__error",
  role: "alert"
};
const _hoisted_5$6 = { class: "dialog__foot" };
const _hoisted_6$6 = {
  type: "submit",
  class: "dialog__primary"
};
const _sfc_main$6 = /* @__PURE__ */ Object.assign({ name: "HostsGroupDialog" }, {
  __name: "GroupDialog",
  props: {
    /** 弹层标题。 */
    title: { type: String, default: "新建分组" },
    /** 初始名称。 */
    value: { type: String, default: "" },
    /** 确认按钮文案。 */
    confirmText: { type: String, default: "创建" }
  },
  emits: ["confirm", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const inputRef = ref(null);
    const name = ref(props.value);
    const error = ref("");
    onMounted(async () => {
      var _a, _b;
      await nextTick();
      (_a = inputRef.value) == null ? void 0 : _a.focus();
      (_b = inputRef.value) == null ? void 0 : _b.select();
    });
    function submit() {
      const value = name.value.trim();
      if (!value) {
        error.value = "请输入分组名称";
        return;
      }
      if (value.length > 30) {
        error.value = "分组名称最多 30 个字符";
        return;
      }
      emit("confirm", value);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "dialog",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": __props.title,
        onKeydown: _cache[4] || (_cache[4] = withKeys(($event) => emit("close"), ["esc"]))
      }, [
        createElementVNode("div", {
          class: "dialog__mask",
          onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
        }),
        createElementVNode("form", {
          class: "dialog__panel",
          onSubmit: withModifiers(submit, ["prevent"])
        }, [
          createElementVNode("h2", _hoisted_2$6, toDisplayString(__props.title), 1),
          createElementVNode("label", _hoisted_3$6, [
            _cache[5] || (_cache[5] = createElementVNode("span", { class: "dialog__label" }, "分组名称", -1)),
            withDirectives(createElementVNode("input", {
              ref_key: "inputRef",
              ref: inputRef,
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => name.value = $event),
              type: "text",
              maxlength: "30",
              placeholder: "例如：预发布环境",
              onInput: _cache[2] || (_cache[2] = ($event) => error.value = "")
            }, null, 544), [
              [vModelText, name.value]
            ])
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_4$6, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          createElementVNode("footer", _hoisted_5$6, [
            createElementVNode("button", {
              type: "button",
              class: "dialog__ghost",
              onClick: _cache[3] || (_cache[3] = ($event) => emit("close"))
            }, "取消"),
            createElementVNode("button", _hoisted_6$6, toDisplayString(__props.confirmText), 1)
          ])
        ], 32)
      ], 40, _hoisted_1$6);
    };
  }
});
const GroupDialog = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["__scopeId", "data-v-68620bcb"]]);
const WIN_HOSTS_PATH = "C:\\Windows\\System32\\drivers\\etc\\hosts";
const UNIX_HOSTS_PATH = "/etc/hosts";
function detectPlatform(api) {
  if (typeof (api == null ? void 0 : api.getPlatform) === "function") {
    try {
      const platform = api.getPlatform();
      if (platform) return platform;
    } catch {
    }
  }
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  if (/Windows/i.test(ua)) return "win32";
  if (/Mac OS X|Macintosh/i.test(ua)) return "darwin";
  return "linux";
}
function defaultHostsPath(api) {
  return detectPlatform(api) === "win32" ? WIN_HOSTS_PATH : UNIX_HOSTS_PATH;
}
function platformDefaultPathLabel(api) {
  return detectPlatform(api) === "win32" ? WIN_HOSTS_PATH : UNIX_HOSTS_PATH;
}
function unixElevationHint(api) {
  const platform = detectPlatform(api);
  if (platform === "win32") return "";
  if (platform === "darwin") {
    return "macOS 的 /etc/hosts 归 root 所有。若写入被拒绝，可在终端执行：sudo chown $USER /etc/hosts，之后本插件即可直接写入。";
  }
  return "Linux 的 /etc/hosts 归 root 所有。若写入被拒绝，可在终端执行：sudo chown $USER /etc/hosts，之后本插件即可直接写入。";
}
function hostsDirectory(path) {
  const value = String(path || "");
  const index = Math.max(value.lastIndexOf("\\"), value.lastIndexOf("/"));
  if (index <= 0) return value;
  return value.slice(0, index);
}
async function ensureGranted(api, path) {
  var _a;
  if (typeof ((_a = api == null ? void 0 : api.file) == null ? void 0 : _a.grant) !== "function") return { ok: true, skipped: true };
  try {
    const result = await api.file.grant([path]);
    const rejected = Array.isArray(result == null ? void 0 : result.rejected) ? result.rejected.find((item) => samePath(item == null ? void 0 : item.path, path)) : null;
    if (rejected) return { ok: false, reason: rejected.reason || "invalid" };
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: "failed", message: String((error == null ? void 0 : error.message) || error) };
  }
}
function samePath(a, b) {
  const normalize = (value) => String(value || "").replace(/\//g, "\\").toLowerCase();
  return normalize(a) === normalize(b);
}
function detectNewline(text) {
  const crlf = (text.match(/\r\n/g) || []).length;
  const lf = (text.match(/\n/g) || []).length - crlf;
  return crlf > lf ? "\r\n" : "\n";
}
function decodeBytes(bytes) {
  let encoding = "utf-8";
  let text;
  if (bytes.length >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191) {
    encoding = "utf-8-bom";
    text = new TextDecoder("utf-8").decode(bytes.subarray(3));
  } else {
    text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    if (text.includes("�")) {
      try {
        const gbk = new TextDecoder("gbk", { fatal: false }).decode(bytes);
        if (!gbk.includes("�")) {
          text = gbk;
          encoding = "gbk";
        }
      } catch {
      }
    }
  }
  return { text, encoding, newline: detectNewline(text) };
}
function toBytes(data) {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  return new Uint8Array(0);
}
async function readHostsRaw(api, path) {
  var _a;
  if (typeof ((_a = api == null ? void 0 : api.file) == null ? void 0 : _a.read) !== "function") {
    return { ok: false, code: "NOT_SUPPORTED", message: "当前客户端不支持读取文件内容，请升级 ToolZen 客户端" };
  }
  const grant = await ensureGranted(api, path);
  if (!grant.ok) {
    return { ok: false, code: "not-granted", message: "无法获得 hosts 文件的读取授权", reason: grant.reason };
  }
  let result;
  try {
    result = await api.file.read({ path });
  } catch (error) {
    return { ok: false, code: "failed", message: String((error == null ? void 0 : error.message) || error) };
  }
  if (!(result == null ? void 0 : result.ok)) {
    const code = /权限|permission/i.test(String((result == null ? void 0 : result.message) || "")) ? "NOT_SUPPORTED" : (result == null ? void 0 : result.code) || "failed";
    return { ok: false, code, message: (result == null ? void 0 : result.message) || "" };
  }
  const bytes = toBytes(result.data);
  return { ok: true, bytes, size: bytes.byteLength };
}
async function readHosts(api, path) {
  const raw = await readHostsRaw(api, path);
  if (!raw.ok) return raw;
  return { ok: true, bytes: raw.bytes, size: raw.size, ...decodeBytes(raw.bytes) };
}
async function writeHostsBytes(api, path, bytes) {
  var _a;
  if (typeof ((_a = api == null ? void 0 : api.file) == null ? void 0 : _a.write) !== "function") {
    return { ok: false, code: "NOT_SUPPORTED", message: "当前客户端不支持写入文件，请升级 ToolZen 客户端" };
  }
  const grant = await ensureGranted(api, path);
  if (!grant.ok) {
    return { ok: false, code: "not-granted", message: "无法获得 hosts 文件的写入授权", reason: grant.reason };
  }
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  try {
    const result = await api.file.write({ path, data: buffer, mimeType: "text/plain" });
    if (!(result == null ? void 0 : result.ok)) {
      return { ok: false, code: (result == null ? void 0 : result.code) || "failed", message: (result == null ? void 0 : result.message) || "" };
    }
    return { ok: true, path: result.path || path, bytes: bytes.byteLength };
  } catch (error) {
    return { ok: false, code: "failed", message: String((error == null ? void 0 : error.message) || error) };
  }
}
const READ_ERROR_TEXT = {
  NOT_SUPPORTED: ["当前客户端不支持读取文件", "请升级到支持文件能力的 ToolZen 客户端。"],
  "not-granted": ["无法读取 hosts 文件", "宿主没有授予该路径的读取权限，请确认客户端版本后重试。"],
  ENOENT: ["hosts 文件不存在", "请检查文件路径是否正确，可在设置中修改 hosts 文件路径。"],
  EACCES: ["没有读取权限", "当前用户无权读取该文件，请检查文件属性与安全权限。"],
  EISDIR: ["路径指向的是文件夹", "请检查 hosts 文件路径是否配置正确。"],
  failed: ["读取 hosts 文件失败", "系统拒绝了这次读取，请稍后重试。"]
};
function describeReadError(result, path) {
  const [title, fallback] = READ_ERROR_TEXT[result == null ? void 0 : result.code] || READ_ERROR_TEXT.failed;
  return {
    title,
    message: (result == null ? void 0 : result.message) || fallback,
    detail: path,
    helpIndex: (result == null ? void 0 : result.code) === "EACCES" || (result == null ? void 0 : result.code) === "not-granted" ? 1 : 0
  };
}
function describeWriteError(result, path, api) {
  if ((result == null ? void 0 : result.code) === "NOT_SUPPORTED") {
    return { title: "当前客户端不支持写入文件", message: "请升级到支持文件能力的 ToolZen 客户端。", helpIndex: 0 };
  }
  if ((result == null ? void 0 : result.code) === "not-granted") {
    return { title: "宿主拒绝了写入授权", message: "hosts 文件不在本会话的授权集合里，请重试或检查客户端版本。", helpIndex: 0 };
  }
  if ((result == null ? void 0 : result.code) === "EFBIG") {
    return { title: "内容过大", message: "hosts 内容超过单次写入上限。", helpIndex: 0 };
  }
  const raw = String((result == null ? void 0 : result.message) || "");
  if (/EACCES|EPERM|permission|denied|拒绝|只读/i.test(raw)) {
    const hint = unixElevationHint(api);
    return {
      title: "hosts 文件不可写",
      message: hint || "系统拒绝了写入。请取消 hosts 文件的只读属性，或为当前用户添加写入权限。",
      detail: path,
      helpIndex: hint ? 1 : 0
    };
  }
  return { title: "写入 hosts 失败", message: raw || "系统拒绝了这次写入，请稍后重试。", detail: path, helpIndex: 0 };
}
const _hoisted_1$5 = { class: "help__head" };
const _hoisted_2$5 = { class: "help__body" };
const _hoisted_3$5 = { class: "help__a" };
const _hoisted_4$5 = ["disabled"];
const _hoisted_5$5 = { class: "help__a" };
const _hoisted_6$5 = { class: "help__code" };
const _hoisted_7$5 = { class: "help__code" };
const _hoisted_8$5 = ["disabled"];
const _hoisted_9$3 = { class: "help__foot" };
const _sfc_main$5 = /* @__PURE__ */ Object.assign({ name: "HostsHelpDialog" }, {
  __name: "HelpDialog",
  props: {
    /** 是否有可打开的 hosts 所在目录。 */
    canOpenDirectory: { type: Boolean, default: true },
    /** 打开时高亮的条目序号，-1 表示不强调。 */
    focusIndex: { type: Number, default: -1 },
    /** 宿主 API，用于判断平台。 */
    api: { type: Object, default: null }
  },
  emits: ["close", "open-directory"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const isWindows = computed(() => detectPlatform(props.api) === "win32");
    const hostsPath = computed(() => platformDefaultPathLabel(props.api));
    const emit = __emit;
    const panelRef = ref(null);
    onMounted(async () => {
      var _a;
      await nextTick();
      (_a = panelRef.value) == null ? void 0 : _a.focus();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "help",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "help-title",
        onKeydown: _cache[5] || (_cache[5] = withKeys(($event) => emit("close"), ["esc"]))
      }, [
        createElementVNode("div", {
          class: "help__mask",
          onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
        }),
        createElementVNode("div", {
          ref_key: "panelRef",
          ref: panelRef,
          class: "help__panel",
          tabindex: "-1"
        }, [
          createElementVNode("header", _hoisted_1$5, [
            _cache[6] || (_cache[6] = createElementVNode("h2", {
              id: "help-title",
              class: "help__title"
            }, "帮助", -1)),
            createElementVNode("button", {
              type: "button",
              class: "help__icon",
              "aria-label": "关闭",
              onClick: _cache[1] || (_cache[1] = ($event) => emit("close"))
            }, [
              createVNode(UiIcon, {
                name: "close",
                size: 14
              })
            ])
          ]),
          createElementVNode("div", _hoisted_2$5, [
            isWindows.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createElementVNode("section", {
                class: normalizeClass(["help__item", { "is-focus": __props.focusIndex === 0 }])
              }, [
                _cache[7] || (_cache[7] = createElementVNode("h3", { class: "help__q" }, "提示 hosts 文件不可写？", -1)),
                createElementVNode("p", _hoisted_3$5, " 找到 hosts 文件（通常在 " + toDisplayString(hostsPath.value) + "），右键查看属性，取消「只读」。 ", 1)
              ], 2),
              createElementVNode("section", {
                class: normalizeClass(["help__item", { "is-focus": __props.focusIndex === 1 }])
              }, [
                _cache[8] || (_cache[8] = createElementVNode("h3", { class: "help__q" }, "每次都弹出授权窗口，或被安全软件拦截？", -1)),
                _cache[9] || (_cache[9] = createElementVNode("p", { class: "help__a" }, " 在文件属性的「安全」标签中点击「编辑」，选中当前登录用户，勾选「写入」后保存。 ", -1)),
                createElementVNode("button", {
                  type: "button",
                  class: "help__link",
                  disabled: !__props.canOpenDirectory,
                  onClick: _cache[2] || (_cache[2] = ($event) => emit("open-directory"))
                }, " 打开 hosts 所在目录 ", 8, _hoisted_4$5)
              ], 2)
            ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              createElementVNode("section", {
                class: normalizeClass(["help__item", { "is-focus": __props.focusIndex === 0 }])
              }, [
                _cache[10] || (_cache[10] = createElementVNode("h3", { class: "help__q" }, "提示 hosts 文件不可写？", -1)),
                createElementVNode("p", _hoisted_5$5, toDisplayString(hostsPath.value) + " 默认归 root 所有，普通用户没有写权限。在终端执行一次下面的命令，把所有者改成当前用户，之后插件就能直接写入： ", 1),
                createElementVNode("code", _hoisted_6$5, "sudo chown $USER " + toDisplayString(hostsPath.value), 1)
              ], 2),
              createElementVNode("section", {
                class: normalizeClass(["help__item", { "is-focus": __props.focusIndex === 1 }])
              }, [
                _cache[11] || (_cache[11] = createElementVNode("h3", { class: "help__q" }, "想改回系统管理？", -1)),
                _cache[12] || (_cache[12] = createElementVNode("p", { class: "help__a" }, " 在终端执行下面的命令，把所有者恢复为 root。之后每次写入仍需要在终端手动完成。 ", -1)),
                createElementVNode("code", _hoisted_7$5, "sudo chown root " + toDisplayString(hostsPath.value), 1),
                createElementVNode("button", {
                  type: "button",
                  class: "help__link",
                  disabled: !__props.canOpenDirectory,
                  onClick: _cache[3] || (_cache[3] = ($event) => emit("open-directory"))
                }, " 打开 hosts 所在目录 ", 8, _hoisted_8$5)
              ], 2)
            ], 64)),
            _cache[13] || (_cache[13] = createElementVNode("section", { class: "help__item" }, [
              createElementVNode("h3", { class: "help__q" }, "怎么把配置分享给团队？"),
              createElementVNode("p", { class: "help__a" }, " 分组内容保存在本机。把分组里的内容复制给同事，对方粘贴进同名分组后点「写入系统 hosts」即可。 ")
            ], -1))
          ]),
          createElementVNode("footer", _hoisted_9$3, [
            createElementVNode("button", {
              type: "button",
              class: "help__ok",
              onClick: _cache[4] || (_cache[4] = ($event) => emit("close"))
            }, "知道了")
          ])
        ], 512)
      ], 32);
    };
  }
});
const HelpDialog = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["__scopeId", "data-v-88edea49"]]);
const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
function ipKind(token) {
  const value = String(token || "").trim();
  if (!value) return null;
  if (!value.includes(":")) {
    const match = value.match(IPV4);
    if (!match) return null;
    const valid = match.slice(1).every((part) => Number(part) <= 255);
    return valid ? "IPv4" : null;
  }
  if (/^[0-9a-fA-F:.]+$/.test(value) && (value.match(/:/g) || []).length >= 2) return "IPv6";
  return null;
}
function parseLine(line) {
  const raw = String(line ?? "");
  const trimmed = raw.trim();
  if (!trimmed) return { type: "blank", raw };
  if (trimmed.startsWith("#")) return { type: "comment", raw, comment: trimmed };
  const hashMatch = raw.match(/\s#(.*)$/);
  const comment = hashMatch ? hashMatch[1].trim() : "";
  const body = hashMatch ? raw.slice(0, hashMatch.index) : raw;
  const tokens = body.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return { type: "blank", raw };
  const kind = ipKind(tokens[0]);
  if (!kind) {
    return { type: "invalid", raw, address: tokens[0], comment, reason: "第一列不是合法 IP 地址" };
  }
  const hosts = tokens.slice(1);
  if (!hosts.length) {
    return { type: "invalid", raw, address: tokens[0], comment, reason: "缺少主机名" };
  }
  return { type: "mapping", raw, address: tokens[0], kind, hosts, comment };
}
function parseHosts(text) {
  const lines = String(text ?? "").replace(/\r\n/g, "\n").split("\n");
  const entries = lines.map((line, index) => ({ line: index + 1, ...parseLine(line) }));
  const mappings = entries.filter((entry) => entry.type === "mapping");
  const invalid = entries.filter((entry) => entry.type === "invalid");
  const comments = entries.filter((entry) => entry.type === "comment");
  return {
    lines,
    entries,
    mappings,
    invalid,
    stats: {
      lines: lines.length,
      mappings: mappings.length,
      comments: comments.length,
      invalid: invalid.length,
      hosts: new Set(mappings.flatMap((entry) => entry.hosts)).size
    }
  };
}
function normalizeText(text) {
  return String(text ?? "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").split("\n").map((line) => line.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "").trim();
}
function findMatchingGroup(systemText, groups) {
  const target = normalizeText(systemText);
  if (!target) return "";
  const hit = (groups || []).find((group) => normalizeText((group.entries || []).join("\n")) === target);
  return hit ? hit.id : "";
}
const _hoisted_1$4 = {
  key: 0,
  class: "hsx-code__state"
};
const _hoisted_2$4 = {
  key: 1,
  class: "hsx-code__pane"
};
const _hoisted_3$4 = ["value"];
const _hoisted_4$4 = {
  key: 2,
  class: "hsx-code__pane"
};
const _hoisted_5$4 = {
  class: "hsx-gutter",
  "aria-hidden": "true"
};
const _hoisted_6$4 = { class: "hsx-code__code" };
const _hoisted_7$4 = ["innerHTML"];
const _hoisted_8$4 = {
  key: 1,
  class: "hsx-line"
};
const _sfc_main$4 = /* @__PURE__ */ Object.assign({ name: "HostsEditor" }, {
  __name: "HostsEditor",
  props: {
    /** 只读展示的文本。 */
    text: { type: String, default: "" },
    /** 编辑模式下绑定的文本。 */
    modelValue: { type: String, default: "" },
    /** 是否处于编辑模式。 */
    editing: { type: Boolean, default: false },
    /** 文件加载中的占位状态。 */
    loading: { type: Boolean, default: false }
  },
  emits: ["update:modelValue", "edit", "save", "cancel"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const textareaRef = ref(null);
    const gutterRef = ref(null);
    const lines = computed(() => props.text.split("\n"));
    const viewLineCount = computed(() => props.text ? props.text.split("\n").length : 1);
    const editLineCount = computed(() => {
      const value = String(props.modelValue);
      if (!value) return 1;
      return value.split("\n").length;
    });
    const invalidLines = computed(() => {
      const set = /* @__PURE__ */ new Set();
      String(props.modelValue).replace(/\r\n/g, "\n").split("\n").forEach((line, index) => {
        if (parseLine(line).type === "invalid") set.add(index + 1);
      });
      return set;
    });
    function escapeHtml(value) {
      return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function highlightLine(line) {
      const parsed = parseLine(line);
      const leading = (line.match(/^\s*/) || [""])[0];
      const rest = line.slice(leading.length);
      if (parsed.type === "blank") return escapeHtml(line);
      if (parsed.type === "comment") {
        return `${escapeHtml(leading)}<span class="tok-comment">${escapeHtml(rest)}</span>`;
      }
      if (parsed.type === "invalid") {
        return `${escapeHtml(leading)}<span class="tok-invalid">${escapeHtml(rest)}</span>`;
      }
      const hashIndex = rest.indexOf("#");
      const body = hashIndex >= 0 ? rest.slice(0, hashIndex) : rest;
      const comment = hashIndex >= 0 ? rest.slice(hashIndex) : "";
      const tokens = body.match(/\s+|\S+/g) || [];
      let html = escapeHtml(leading);
      let addressSeen = false;
      for (const token of tokens) {
        if (/^\s+$/.test(token)) {
          html += token;
          continue;
        }
        if (!addressSeen) {
          addressSeen = true;
          html += `<span class="tok-address">${escapeHtml(token)}</span>`;
        } else {
          html += `<span class="tok-host">${escapeHtml(token)}</span>`;
        }
      }
      if (comment) html += `<span class="tok-comment">${escapeHtml(comment)}</span>`;
      return html;
    }
    function syncGutter(event) {
      if (!gutterRef.value) return;
      gutterRef.value.style.transform = `translateY(${-event.target.scrollTop}px)`;
    }
    function handleInput(event) {
      emit("update:modelValue", event.target.value);
    }
    function handleKeydown(event) {
      if (event.key === "Tab") {
        event.preventDefault();
        const element = event.target;
        const start = element.selectionStart;
        const end = element.selectionEnd;
        const value = `${element.value.slice(0, start)}  ${element.value.slice(end)}`;
        emit("update:modelValue", value);
        nextTick(() => {
          element.selectionStart = start + 2;
          element.selectionEnd = start + 2;
        });
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        event.stopPropagation();
        emit("save");
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        emit("cancel");
      }
    }
    watch(
      () => props.editing,
      async (editing) => {
        var _a, _b;
        if (!editing) return;
        await nextTick();
        (_a = textareaRef.value) == null ? void 0 : _a.focus();
        (_b = textareaRef.value) == null ? void 0 : _b.setSelectionRange(0, 0);
      }
    );
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["hsx-code", { "is-editing": __props.editing }])
      }, [
        __props.loading ? (openBlock(), createElementBlock("div", _hoisted_1$4, [..._cache[0] || (_cache[0] = [
          createElementVNode("span", {
            class: "hsx-code__spinner",
            "aria-hidden": "true"
          }, null, -1),
          createTextVNode(" 正在读取 hosts 文件… ", -1)
        ])])) : __props.editing ? (openBlock(), createElementBlock("div", _hoisted_2$4, [
          createElementVNode("div", {
            ref_key: "gutterRef",
            ref: gutterRef,
            class: "hsx-gutter",
            "aria-hidden": "true"
          }, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(editLineCount.value, (number) => {
              return openBlock(), createElementBlock("div", {
                key: number,
                class: normalizeClass(["hsx-gutter__line", { "is-invalid": invalidLines.value.has(number) }])
              }, toDisplayString(number), 3);
            }), 128))
          ], 512),
          createElementVNode("textarea", {
            ref_key: "textareaRef",
            ref: textareaRef,
            class: "hsx-code__textarea",
            value: __props.modelValue,
            spellcheck: "false",
            wrap: "off",
            "aria-label": "hosts 内容编辑区",
            onInput: handleInput,
            onScroll: syncGutter,
            onKeydown: handleKeydown
          }, null, 40, _hoisted_3$4)
        ])) : (openBlock(), createElementBlock("div", _hoisted_4$4, [
          createElementVNode("div", _hoisted_5$4, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(viewLineCount.value, (number) => {
              return openBlock(), createElementBlock("div", {
                key: number,
                class: "hsx-gutter__line"
              }, toDisplayString(number), 1);
            }), 128))
          ]),
          createElementVNode("pre", _hoisted_6$4, [
            createElementVNode("code", null, [
              __props.text ? (openBlock(true), createElementBlock(Fragment, { key: 0 }, renderList(lines.value, (line, index) => {
                return openBlock(), createElementBlock("div", {
                  key: index,
                  class: "hsx-line",
                  innerHTML: highlightLine(line)
                }, null, 8, _hoisted_7$4);
              }), 128)) : (openBlock(), createElementBlock("div", _hoisted_8$4, " "))
            ])
          ])
        ]))
      ], 2);
    };
  }
});
const HostsEditor = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-21c07062"]]);
const _hoisted_1$3 = ["aria-label"];
const _hoisted_2$3 = { class: "hsx-mapdialog__title" };
const _hoisted_3$3 = { class: "hsx-mapdialog__field" };
const _hoisted_4$3 = { class: "hsx-mapdialog__field" };
const _hoisted_5$3 = { class: "hsx-mapdialog__field" };
const _hoisted_6$3 = {
  key: 0,
  class: "hsx-mapdialog__error",
  role: "alert"
};
const _hoisted_7$3 = { class: "hsx-mapdialog__foot" };
const _hoisted_8$3 = {
  type: "submit",
  class: "hsx-mapdialog__primary"
};
const _sfc_main$3 = /* @__PURE__ */ Object.assign({ name: "HostsMappingDialog" }, {
  __name: "MappingDialog",
  props: {
    /** 编辑时传入的原始行，新增时为 null。 */
    row: { type: Object, default: null }
  },
  emits: ["save", "close"],
  setup(__props, { emit: __emit }) {
    var _a, _b, _c;
    const props = __props;
    const emit = __emit;
    const addressRef = ref(null);
    const address = ref(((_a = props.row) == null ? void 0 : _a.address) || "");
    const hostText = ref((((_b = props.row) == null ? void 0 : _b.hosts) || []).join(" "));
    const comment = ref(((_c = props.row) == null ? void 0 : _c.comment) || "");
    const error = ref("");
    const title = computed(() => props.row ? "编辑映射" : "新增映射");
    onMounted(async () => {
      var _a2, _b2;
      await nextTick();
      (_a2 = addressRef.value) == null ? void 0 : _a2.focus();
      (_b2 = addressRef.value) == null ? void 0 : _b2.select();
    });
    function splitHosts(value) {
      return String(value).split(/[\s,;，；]+/).map((item) => item.trim()).filter(Boolean);
    }
    function submit() {
      const ip = address.value.trim();
      if (!ip) {
        error.value = "请填写 IP 地址";
        return;
      }
      if (!ipKind(ip)) {
        error.value = "IP 地址格式不正确，例如 127.0.0.1";
        return;
      }
      const hosts = splitHosts(hostText.value);
      if (!hosts.length) {
        error.value = "请至少填写一个主机名";
        return;
      }
      if (hosts.some((host) => host.includes("#"))) {
        error.value = "主机名里不能包含 # 号";
        return;
      }
      const note = comment.value.trim().replace(/#/g, "").trim();
      emit("save", { address: ip, hosts, comment: note });
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "hsx-mapdialog",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": title.value,
        onKeydown: _cache[8] || (_cache[8] = withKeys(($event) => emit("close"), ["esc"]))
      }, [
        createElementVNode("div", {
          class: "hsx-mapdialog__mask",
          onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
        }),
        createElementVNode("form", {
          class: "hsx-mapdialog__panel",
          onSubmit: withModifiers(submit, ["prevent"])
        }, [
          createElementVNode("h2", _hoisted_2$3, toDisplayString(title.value), 1),
          createElementVNode("label", _hoisted_3$3, [
            _cache[9] || (_cache[9] = createElementVNode("span", { class: "hsx-mapdialog__label" }, "IP 地址", -1)),
            withDirectives(createElementVNode("input", {
              ref_key: "addressRef",
              ref: addressRef,
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => address.value = $event),
              type: "text",
              spellcheck: "false",
              placeholder: "127.0.0.1",
              onInput: _cache[2] || (_cache[2] = ($event) => error.value = "")
            }, null, 544), [
              [vModelText, address.value]
            ])
          ]),
          createElementVNode("label", _hoisted_4$3, [
            _cache[10] || (_cache[10] = createElementVNode("span", { class: "hsx-mapdialog__label" }, "主机名", -1)),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => hostText.value = $event),
              type: "text",
              spellcheck: "false",
              placeholder: "dev.example.com api.dev.example.com",
              onInput: _cache[4] || (_cache[4] = ($event) => error.value = "")
            }, null, 544), [
              [vModelText, hostText.value]
            ]),
            _cache[11] || (_cache[11] = createElementVNode("span", { class: "hsx-mapdialog__hint" }, "多个主机名用空格分隔，可写在同一行", -1))
          ]),
          createElementVNode("label", _hoisted_5$3, [
            _cache[12] || (_cache[12] = createElementVNode("span", { class: "hsx-mapdialog__label" }, "备注（可选）", -1)),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => comment.value = $event),
              type: "text",
              placeholder: "本地接口",
              onInput: _cache[6] || (_cache[6] = ($event) => error.value = "")
            }, null, 544), [
              [vModelText, comment.value]
            ])
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_6$3, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          createElementVNode("footer", _hoisted_7$3, [
            createElementVNode("button", {
              type: "button",
              class: "hsx-mapdialog__ghost",
              onClick: _cache[7] || (_cache[7] = ($event) => emit("close"))
            }, "取消"),
            createElementVNode("button", _hoisted_8$3, toDisplayString(__props.row ? "保存" : "添加"), 1)
          ])
        ], 32)
      ], 40, _hoisted_1$3);
    };
  }
});
const MappingDialog = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-ae4bf7e4"]]);
const _hoisted_1$2 = { class: "mapping" };
const _hoisted_2$2 = { class: "mapping__toolbar" };
const _hoisted_3$2 = { class: "mapping__search" };
const _hoisted_4$2 = { class: "mapping__count" };
const _hoisted_5$2 = { class: "mapping__scroll" };
const _hoisted_6$2 = {
  key: 0,
  class: "mapping__table"
};
const _hoisted_7$2 = {
  key: 0,
  scope: "col",
  class: "mapping__th mapping__th--ops",
  "aria-label": "操作"
};
const _hoisted_8$2 = ["tabindex", "onContextmenu", "onKeydown"];
const _hoisted_9$2 = { class: "mapping__td mapping__td--ip" };
const _hoisted_10$1 = { class: "mapping__ipwrap" };
const _hoisted_11$1 = { class: "mapping__ip" };
const _hoisted_12$1 = { class: "mapping__kind" };
const _hoisted_13$1 = { class: "mapping__td" };
const _hoisted_14$1 = { class: "mapping__td mapping__td--note" };
const _hoisted_15$1 = {
  key: 0,
  class: "mapping__note"
};
const _hoisted_16$1 = {
  key: 1,
  class: "mapping__dash"
};
const _hoisted_17$1 = {
  key: 0,
  class: "mapping__td mapping__td--ops"
};
const _hoisted_18$1 = ["onClick"];
const _hoisted_19$1 = ["onClick"];
const _hoisted_20$1 = {
  key: 1,
  class: "mapping__empty"
};
const _hoisted_21$1 = { class: "mapping__empty-title" };
const _hoisted_22$1 = {
  key: 2,
  class: "mapping__empty"
};
const _hoisted_23$1 = { class: "mapping__empty-title" };
const _hoisted_24$1 = { class: "mapping__empty-body" };
const _hoisted_25$1 = {
  key: 4,
  class: "mapping__invalid"
};
const _hoisted_26$1 = { class: "mapping__invalid-head" };
const _hoisted_27$1 = { class: "mapping__invalid-list" };
const _hoisted_28$1 = { class: "mapping__invalid-line" };
const _hoisted_29$1 = { class: "mapping__invalid-reason" };
const _sfc_main$2 = /* @__PURE__ */ Object.assign({ name: "HostsMappingTable" }, {
  __name: "MappingTable",
  props: {
    /** hosts 原文。 */
    text: { type: String, default: "" },
    /** 只读时不可编辑。 */
    readonly: { type: Boolean, default: false }
  },
  emits: ["edit", "update", "remove", "add"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const query = ref("");
    const menu = ref(null);
    const menuRow = ref(null);
    const parsed = computed(() => parseHosts(props.text));
    const rows = computed(() => {
      const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length) return parsed.value.mappings;
      return parsed.value.mappings.filter((row) => {
        const haystack = `${row.address} ${row.hosts.join(" ")} ${row.comment}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      });
    });
    const groupedRows = computed(() => {
      const map = /* @__PURE__ */ new Map();
      for (const row of rows.value) {
        const key = `${row.address}\0${row.comment}`;
        const hit = map.get(key);
        if (hit) {
          hit.hosts.push(...row.hosts);
          hit.lines.push(row.line);
        } else {
          map.set(key, {
            address: row.address,
            kind: row.kind,
            comment: row.comment,
            hosts: row.hosts.slice(),
            lines: [row.line]
          });
        }
      }
      return [...map.values()];
    });
    const noResults = computed(() => Boolean(query.value.trim()) && groupedRows.value.length === 0);
    const menuOpen = computed(() => Boolean(menu.value));
    function openMenu(event, row) {
      if (props.readonly) return;
      event.preventDefault();
      menuRow.value = row;
      const width = 150;
      const height = 78;
      menu.value = {
        x: Math.min(event.clientX, window.innerWidth - width - 8),
        y: Math.min(event.clientY, window.innerHeight - height - 8)
      };
    }
    function closeMenu() {
      menu.value = null;
      menuRow.value = null;
    }
    function editRow() {
      const row = menuRow.value;
      closeMenu();
      if (row) emit("update", row);
    }
    function removeRow() {
      const row = menuRow.value;
      closeMenu();
      if (row) emit("remove", row);
    }
    function handleRowKey(event, row) {
      if (props.readonly) return;
      if (event.key === "Enter") emit("update", row);
      if (event.key === "Delete" || event.key === "Backspace") emit("remove", row);
    }
    onMounted(() => {
      window.addEventListener("click", closeMenu);
      window.addEventListener("scroll", closeMenu, true);
      window.addEventListener("resize", closeMenu);
    });
    onBeforeUnmount(() => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("resize", closeMenu);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$2, [
        createElementVNode("div", _hoisted_2$2, [
          createElementVNode("label", _hoisted_3$2, [
            createVNode(UiIcon, {
              name: "search",
              size: 14
            }),
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => query.value = $event),
              type: "search",
              placeholder: "筛选 IP 或主机名",
              spellcheck: "false",
              "aria-label": "筛选 IP 或主机名"
            }, null, 512), [
              [vModelText, query.value]
            ]),
            query.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mapping__clear",
              "aria-label": "清除筛选",
              onClick: _cache[1] || (_cache[1] = ($event) => query.value = "")
            }, [
              createVNode(UiIcon, {
                name: "close",
                size: 12
              })
            ])) : createCommentVNode("", true)
          ]),
          createElementVNode("span", _hoisted_4$2, toDisplayString(query.value ? `${groupedRows.value.length} / ${parsed.value.mappings.length}` : parsed.value.mappings.length) + " 条映射 ", 1),
          !__props.readonly ? (openBlock(), createElementBlock("button", {
            key: 0,
            type: "button",
            class: "mapping__add",
            onClick: _cache[2] || (_cache[2] = ($event) => emit("add"))
          }, [
            createVNode(UiIcon, {
              name: "plus",
              size: 13
            }),
            _cache[6] || (_cache[6] = createTextVNode(" 新增映射 ", -1))
          ])) : createCommentVNode("", true)
        ]),
        createElementVNode("div", _hoisted_5$2, [
          groupedRows.value.length ? (openBlock(), createElementBlock("table", _hoisted_6$2, [
            createElementVNode("thead", null, [
              createElementVNode("tr", null, [
                _cache[7] || (_cache[7] = createElementVNode("th", {
                  scope: "col",
                  class: "mapping__th mapping__th--ip"
                }, "IP 地址", -1)),
                _cache[8] || (_cache[8] = createElementVNode("th", {
                  scope: "col",
                  class: "mapping__th"
                }, "主机名", -1)),
                _cache[9] || (_cache[9] = createElementVNode("th", {
                  scope: "col",
                  class: "mapping__th mapping__th--note"
                }, "备注", -1)),
                !__props.readonly ? (openBlock(), createElementBlock("th", _hoisted_7$2)) : createCommentVNode("", true)
              ])
            ]),
            createElementVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(groupedRows.value, (row) => {
                return openBlock(), createElementBlock("tr", {
                  key: `${row.address}-${row.comment}`,
                  class: normalizeClass(["mapping__row", { "is-editable": !__props.readonly }]),
                  tabindex: __props.readonly ? void 0 : 0,
                  onContextmenu: ($event) => openMenu($event, row),
                  onKeydown: ($event) => handleRowKey($event, row)
                }, [
                  createElementVNode("td", _hoisted_9$2, [
                    createElementVNode("span", _hoisted_10$1, [
                      createElementVNode("span", _hoisted_11$1, toDisplayString(row.address), 1),
                      createElementVNode("span", _hoisted_12$1, toDisplayString(row.kind), 1)
                    ])
                  ]),
                  createElementVNode("td", _hoisted_13$1, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(row.hosts, (host) => {
                      return openBlock(), createElementBlock("span", {
                        key: host,
                        class: "mapping__host"
                      }, toDisplayString(host), 1);
                    }), 128))
                  ]),
                  createElementVNode("td", _hoisted_14$1, [
                    row.comment ? (openBlock(), createElementBlock("span", _hoisted_15$1, toDisplayString(row.comment), 1)) : (openBlock(), createElementBlock("span", _hoisted_16$1, "—"))
                  ]),
                  !__props.readonly ? (openBlock(), createElementBlock("td", _hoisted_17$1, [
                    createElementVNode("button", {
                      type: "button",
                      class: "mapping__op",
                      "aria-label": "编辑该映射",
                      title: "编辑",
                      onClick: withModifiers(($event) => emit("update", row), ["stop"])
                    }, [
                      createVNode(UiIcon, {
                        name: "edit",
                        size: 13
                      })
                    ], 8, _hoisted_18$1),
                    createElementVNode("button", {
                      type: "button",
                      class: "mapping__op mapping__op--danger",
                      "aria-label": "删除该映射",
                      title: "删除",
                      onClick: withModifiers(($event) => emit("remove", row), ["stop"])
                    }, [
                      createVNode(UiIcon, {
                        name: "trash",
                        size: 13
                      })
                    ], 8, _hoisted_19$1)
                  ])) : createCommentVNode("", true)
                ], 42, _hoisted_8$2);
              }), 128))
            ])
          ])) : noResults.value ? (openBlock(), createElementBlock("div", _hoisted_20$1, [
            createVNode(UiIcon, {
              name: "search",
              size: 20
            }),
            createElementVNode("p", _hoisted_21$1, "没有匹配「" + toDisplayString(query.value) + "」的映射", 1),
            createElementVNode("button", {
              type: "button",
              class: "mapping__empty-action",
              onClick: _cache[3] || (_cache[3] = ($event) => query.value = "")
            }, "清除筛选")
          ])) : (openBlock(), createElementBlock("div", _hoisted_22$1, [
            createVNode(UiIcon, {
              name: "table",
              size: 20
            }),
            createElementVNode("p", _hoisted_23$1, toDisplayString(__props.readonly ? "系统 hosts 里还没有 IP 映射" : "还没有 IP 映射"), 1),
            createElementVNode("p", _hoisted_24$1, toDisplayString(__props.readonly ? "这个文件目前只有注释。切换到分组后编辑，即可写入你自己的映射。" : "每行一条，格式为「IP 地址 主机名」，例如 127.0.0.1 dev.example.com"), 1),
            !__props.readonly ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "mapping__empty-action",
              onClick: _cache[4] || (_cache[4] = ($event) => emit("add"))
            }, "开始添加")) : createCommentVNode("", true)
          ])),
          menuOpen.value ? (openBlock(), createElementBlock("div", {
            key: 3,
            class: "mapping__menu",
            role: "menu",
            style: normalizeStyle({ left: `${menu.value.x}px`, top: `${menu.value.y}px` }),
            onClick: _cache[5] || (_cache[5] = withModifiers(() => {
            }, ["stop"]))
          }, [
            createElementVNode("button", {
              type: "button",
              class: "mapping__menu-item",
              role: "menuitem",
              onClick: editRow
            }, [
              createVNode(UiIcon, {
                name: "edit",
                size: 13
              }),
              _cache[10] || (_cache[10] = createTextVNode(" 编辑 ", -1))
            ]),
            createElementVNode("button", {
              type: "button",
              class: "mapping__menu-item mapping__menu-item--danger",
              role: "menuitem",
              onClick: removeRow
            }, [
              createVNode(UiIcon, {
                name: "trash",
                size: 13
              }),
              _cache[11] || (_cache[11] = createTextVNode(" 删除 ", -1))
            ])
          ], 4)) : createCommentVNode("", true),
          parsed.value.invalid.length ? (openBlock(), createElementBlock("div", _hoisted_25$1, [
            createElementVNode("div", _hoisted_26$1, [
              createVNode(UiIcon, {
                name: "warning",
                size: 14
              }),
              createElementVNode("span", null, toDisplayString(parsed.value.invalid.length) + " 行无法识别，写入系统后不会生效", 1)
            ]),
            createElementVNode("ul", _hoisted_27$1, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(parsed.value.invalid, (row) => {
                return openBlock(), createElementBlock("li", {
                  key: row.line
                }, [
                  createElementVNode("span", _hoisted_28$1, "第 " + toDisplayString(row.line) + " 行", 1),
                  createElementVNode("span", _hoisted_29$1, toDisplayString(row.reason), 1),
                  createElementVNode("code", null, toDisplayString(row.raw.trim()), 1)
                ]);
              }), 128))
            ])
          ])) : createCommentVNode("", true)
        ])
      ]);
    };
  }
});
const MappingTable = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-4ab42b0c"]]);
const _hoisted_1$1 = { class: "settings__head" };
const _hoisted_2$1 = { class: "settings__body" };
const _hoisted_3$1 = { class: "settings__field" };
const _hoisted_4$1 = ["placeholder"];
const _hoisted_5$1 = { class: "settings__hint" };
const _hoisted_6$1 = { class: "settings__check" };
const _hoisted_7$1 = {
  key: 0,
  class: "settings__note"
};
const _hoisted_8$1 = {
  key: 1,
  class: "settings__error",
  role: "alert"
};
const _hoisted_9$1 = { class: "settings__foot" };
const _sfc_main$1 = /* @__PURE__ */ Object.assign({ name: "HostsSettingsPanel" }, {
  __name: "SettingsPanel",
  props: {
    /** 当前 hosts 路径。 */
    hostsPath: { type: String, default: "" },
    /** 写入时是否在末尾补换行。 */
    appendBlankLine: { type: Boolean, default: true },
    /** 是否为默认路径。 */
    isDefaultPath: { type: Boolean, default: true },
    /** 宿主 API，用于判断平台。 */
    api: { type: Object, default: null }
  },
  emits: ["save", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const isWindows = computed(() => detectPlatform(props.api) === "win32");
    const defaultPath = computed(() => platformDefaultPathLabel(props.api));
    const emit = __emit;
    const pathRef = ref(null);
    const draftPath = ref(props.hostsPath);
    const appendBlankLine = ref(props.appendBlankLine);
    const error = ref("");
    onMounted(async () => {
      var _a;
      await nextTick();
      (_a = pathRef.value) == null ? void 0 : _a.focus();
    });
    function isAbsolute(path) {
      return /^[a-zA-Z]:[\\/]/.test(path) || /^\\\\/.test(path) || path.startsWith("/");
    }
    function submit() {
      const path = draftPath.value.trim();
      if (!path) {
        error.value = "hosts 文件路径不能为空";
        return;
      }
      if (!isAbsolute(path)) {
        error.value = `请输入绝对路径，例如 ${defaultPath.value}`;
        return;
      }
      emit("save", { hostsPath: path, appendBlankLine: appendBlankLine.value });
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "settings",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "settings-title",
        onKeydown: _cache[7] || (_cache[7] = withKeys(($event) => emit("close"), ["esc"]))
      }, [
        createElementVNode("div", {
          class: "settings__mask",
          onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
        }),
        createElementVNode("form", {
          class: "settings__panel",
          onSubmit: withModifiers(submit, ["prevent"])
        }, [
          createElementVNode("header", _hoisted_1$1, [
            _cache[8] || (_cache[8] = createElementVNode("h2", {
              id: "settings-title",
              class: "settings__title"
            }, "设置", -1)),
            createElementVNode("button", {
              type: "button",
              class: "settings__icon",
              "aria-label": "关闭",
              onClick: _cache[1] || (_cache[1] = ($event) => emit("close"))
            }, [
              createVNode(UiIcon, {
                name: "close",
                size: 14
              })
            ])
          ]),
          createElementVNode("div", _hoisted_2$1, [
            createElementVNode("label", _hoisted_3$1, [
              _cache[9] || (_cache[9] = createElementVNode("span", { class: "settings__label" }, "hosts 文件路径", -1)),
              withDirectives(createElementVNode("input", {
                ref_key: "pathRef",
                ref: pathRef,
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => draftPath.value = $event),
                type: "text",
                spellcheck: "false",
                placeholder: defaultPath.value,
                onInput: _cache[3] || (_cache[3] = ($event) => error.value = "")
              }, null, 40, _hoisted_4$1), [
                [vModelText, draftPath.value]
              ]),
              createElementVNode("span", _hoisted_5$1, [
                createTextVNode(toDisplayString(__props.isDefaultPath ? "当前为系统默认路径" : "当前为自定义路径") + "。 ", 1),
                createElementVNode("button", {
                  type: "button",
                  class: "settings__inline",
                  onClick: _cache[4] || (_cache[4] = ($event) => draftPath.value = defaultPath.value)
                }, " 恢复默认路径 ")
              ])
            ]),
            createElementVNode("label", _hoisted_6$1, [
              withDirectives(createElementVNode("input", {
                "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => appendBlankLine.value = $event),
                type: "checkbox"
              }, null, 512), [
                [vModelCheckbox, appendBlankLine.value]
              ]),
              _cache[10] || (_cache[10] = createElementVNode("span", null, [
                createTextVNode(" 写入时在文件末尾补一个换行 "),
                createElementVNode("small", null, "避免后续手工追加的内容与最后一行粘连")
              ], -1))
            ]),
            !isWindows.value ? (openBlock(), createElementBlock("p", _hoisted_7$1, [
              createTextVNode(toDisplayString(defaultPath.value) + " 归 root 所有。若写入时提示权限不足，在终端执行一次 ", 1),
              createElementVNode("code", null, "sudo chown $USER " + toDisplayString(defaultPath.value), 1),
              _cache[11] || (_cache[11] = createTextVNode(" 后即可直接写入。 ", -1))
            ])) : createCommentVNode("", true),
            error.value ? (openBlock(), createElementBlock("p", _hoisted_8$1, toDisplayString(error.value), 1)) : createCommentVNode("", true)
          ]),
          createElementVNode("footer", _hoisted_9$1, [
            createElementVNode("button", {
              type: "button",
              class: "settings__ghost",
              onClick: _cache[6] || (_cache[6] = ($event) => emit("close"))
            }, "取消"),
            _cache[12] || (_cache[12] = createElementVNode("button", {
              type: "submit",
              class: "settings__primary"
            }, "保存", -1))
          ])
        ], 32)
      ], 32);
    };
  }
});
const SettingsPanel = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-23979f08"]]);
const STORAGE_KEY = "edit_hosts_config";
const SOURCE = {
  PUBLIC: "public",
  CUSTOM: "custom",
  SYSTEM: "system"
};
function createGroup({ id, name, source = SOURCE.CUSTOM, entries = [], builtin = false }) {
  return { id, name, source, entries: entries.slice(), builtin };
}
function nextGroupName(groups, base = "新建分组") {
  const used = new Set(groups.map((group) => group.name));
  if (!used.has(base)) return base;
  for (let index = 2; index < 999; index += 1) {
    const name = `${base} ${index}`;
    if (!used.has(name)) return name;
  }
  return `${base} ${Date.now()}`;
}
function createId(prefix = "g") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
function createDefaultState() {
  return {
    hostsPath: "",
    activeGroupId: "",
    groups: [
      createGroup({
        id: "public",
        name: "公共配置",
        source: SOURCE.PUBLIC,
        builtin: true,
        entries: [
          "# 公共 hosts 配置，团队成员共用（团队版）",
          "# 示例：",
          "# 127.0.0.1   localhost",
          "# ::1         localhost"
        ]
      }),
      createGroup({ id: "dev", name: "开发环境", builtin: true, entries: [] }),
      createGroup({ id: "test", name: "测试环境", builtin: true, entries: [] }),
      createGroup({ id: "prod", name: "生产环境", builtin: true, entries: [] })
    ],
    settings: {
      /** 写入时在文件末尾补一个换行，避免后续手工追加与最后一行粘连。 */
      appendBlankLine: true
    }
  };
}
function normalizeState(raw, api) {
  const fallback = createDefaultState();
  const value = raw && typeof raw === "object" ? raw : {};
  const groups = Array.isArray(value.groups) ? value.groups.map((group) => {
    if (!group || typeof group !== "object") return null;
    const entries = Array.isArray(group.entries) ? group.entries.filter((line) => typeof line === "string") : [];
    return createGroup({
      id: String(group.id || createId()),
      name: String(group.name || "未命名分组").slice(0, 30),
      source: Object.values(SOURCE).includes(group.source) ? group.source : SOURCE.CUSTOM,
      entries,
      builtin: Boolean(group.builtin)
    });
  }).filter(Boolean) : [];
  const state = {
    hostsPath: typeof value.hostsPath === "string" && value.hostsPath.trim() ? value.hostsPath.trim() : defaultHostsPath(api),
    activeGroupId: String(value.activeGroupId || ""),
    groups: groups.length ? groups : fallback.groups,
    settings: { ...fallback.settings, ...value.settings || {} }
  };
  if (!state.groups.some((group) => group.id === state.activeGroupId)) {
    state.activeGroupId = state.groups[0].id;
  }
  return state;
}
function loadState(api, manifestConfig) {
  var _a, _b;
  let stored = null;
  try {
    stored = ((_b = (_a = api == null ? void 0 : api.db) == null ? void 0 : _a.get) == null ? void 0 : _b.call(_a, STORAGE_KEY)) ?? null;
  } catch {
    stored = null;
  }
  const state = normalizeState(stored, api);
  const manifestPath = manifestConfig && typeof manifestConfig.hostsPath === "string" ? manifestConfig.hostsPath.trim() : "";
  if (!stored && manifestPath) state.hostsPath = manifestPath;
  return state;
}
function saveState(api, state) {
  var _a, _b;
  try {
    (_b = (_a = api == null ? void 0 : api.db) == null ? void 0 : _a.put) == null ? void 0 : _b.call(_a, STORAGE_KEY, {
      hostsPath: state.hostsPath,
      activeGroupId: state.activeGroupId,
      groups: state.groups,
      settings: state.settings
    });
    return true;
  } catch {
    return false;
  }
}
function useHostTheme(api) {
  const dark = ref(false);
  let removeListener = null;
  let media = null;
  function syncFromSystem() {
    var _a;
    if (typeof window === "undefined" || !window.matchMedia) return;
    media = window.matchMedia("(prefers-color-scheme: dark)");
    dark.value = media.matches;
    (_a = media.addEventListener) == null ? void 0 : _a.call(media, "change", handleMedia);
  }
  function handleMedia(event) {
    dark.value = event.matches;
  }
  if (api && typeof api.isDarkColors === "function") {
    try {
      dark.value = Boolean(api.isDarkColors());
    } catch {
      syncFromSystem();
    }
  } else {
    syncFromSystem();
  }
  if (api && typeof api.onThemeChange === "function") {
    removeListener = api.onThemeChange((theme) => {
      dark.value = theme === "dark";
    });
  }
  onBeforeUnmount(() => {
    var _a;
    if (typeof removeListener === "function") removeListener();
    (_a = media == null ? void 0 : media.removeEventListener) == null ? void 0 : _a.call(media, "change", handleMedia);
  });
  return { dark };
}
const _hoisted_1 = { class: "hsx-head" };
const _hoisted_2 = { class: "hsx-head__id" };
const _hoisted_3 = { class: "hsx-head__title" };
const _hoisted_4 = ["title"];
const _hoisted_5 = { class: "hsx-head__actions" };
const _hoisted_6 = {
  key: 0,
  class: "hsx-head__saved",
  role: "status"
};
const _hoisted_7 = ["disabled", "title"];
const _hoisted_8 = { class: "hsx-status__title" };
const _hoisted_9 = { class: "hsx-status__detail" };
const _hoisted_10 = {
  class: "hsx-seg",
  role: "tablist",
  "aria-label": "内容视图"
};
const _hoisted_11 = ["aria-selected"];
const _hoisted_12 = { class: "hsx-seg__count" };
const _hoisted_13 = ["aria-selected"];
const _hoisted_14 = { class: "hsx-body" };
const _hoisted_15 = {
  key: 0,
  class: "hsx-error"
};
const _hoisted_16 = { class: "hsx-error__icon" };
const _hoisted_17 = { class: "hsx-error__title" };
const _hoisted_18 = { class: "hsx-error__body" };
const _hoisted_19 = { class: "hsx-error__path" };
const _hoisted_20 = { class: "hsx-error__actions" };
const _hoisted_21 = { class: "hsx-editbar" };
const _hoisted_22 = { class: "hsx-editbar__hint" };
const _hoisted_23 = { class: "hsx-foot" };
const _hoisted_24 = {
  key: 2,
  class: "hsx-foot__note hsx-foot__note--live"
};
const _hoisted_25 = {
  key: 3,
  class: "hsx-foot__note"
};
const _hoisted_26 = {
  key: 0,
  class: "hsx-toast",
  role: "status"
};
const _hoisted_27 = {
  key: 4,
  class: "hsx-modal",
  role: "alertdialog",
  "aria-modal": "true"
};
const _hoisted_28 = { class: "hsx-modal__panel" };
const _hoisted_29 = { class: "hsx-modal__title" };
const _hoisted_30 = { class: "hsx-modal__body" };
const _hoisted_31 = {
  key: 0,
  class: "hsx-modal__code"
};
const _hoisted_32 = { class: "hsx-modal__actions" };
const _sfc_main = /* @__PURE__ */ Object.assign({ name: "ToolZenEditHosts" }, {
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
    const { dark } = useHostTheme(props.api);
    const state = reactive(loadState(props.api, props.config));
    const systemText = ref("");
    const systemBytes = ref(null);
    const loadStatus = ref("idle");
    const loadError = ref(null);
    const view = ref("system");
    const mode = ref("mapping");
    const editing = ref(false);
    const draft = ref("");
    const saving = ref(false);
    const savedTip = ref("");
    const dialog = ref(null);
    const helpFocus = ref(-1);
    const toast = ref("");
    const loadedAt = ref("");
    let toastTimer = null;
    let savedTimer = null;
    let removeEnterListener = null;
    const activeGroup = computed(() => state.groups.find((group) => group.id === view.value) || null);
    const isSystemView = computed(() => !activeGroup.value);
    const currentText = computed(() => {
      if (isSystemView.value) return systemText.value;
      return editing.value ? draft.value : groupText(activeGroup.value);
    });
    const parsed = computed(() => parseHosts(currentText.value));
    const systemParsed = computed(() => parseHosts(systemText.value));
    const matchedGroupId = computed(() => findMatchingGroup(systemText.value, state.groups));
    const dirty = computed(() => {
      if (!activeGroup.value || !editing.value) return false;
      return normalizeText(draft.value) !== normalizeText(groupText(activeGroup.value));
    });
    const alreadyApplied = computed(() => {
      if (!activeGroup.value) return false;
      return normalizeText(currentText.value) === normalizeText(systemText.value);
    });
    const title = computed(() => isSystemView.value ? "系统 hosts" : activeGroup.value.name);
    const statusTone = computed(() => {
      if (loadStatus.value === "error") return "is-error";
      if (isSystemView.value) return "is-live";
      if (editing.value && dirty.value) return "is-pending";
      return alreadyApplied.value ? "is-live" : "is-pending";
    });
    const statusTitle = computed(() => {
      if (loadStatus.value === "error") return "无法读取系统 hosts";
      if (isSystemView.value) return "正在查看系统 hosts";
      if (editing.value && dirty.value) return "有未保存的修改";
      return alreadyApplied.value ? "当前配置已生效" : "当前配置未生效";
    });
    const statusDetail = computed(() => {
      var _a, _b;
      if (loadStatus.value === "error") return ((_a = loadError.value) == null ? void 0 : _a.title) || "请检查文件路径与权限";
      if (isSystemView.value) {
        const stats2 = systemParsed.value.stats;
        return loadStatus.value === "loading" ? "正在读取…" : `${stats2.mappings} 条映射 · ${stats2.hosts} 个主机名${loadedAt.value ? ` · 读取于 ${loadedAt.value}` : ""}`;
      }
      if (editing.value && dirty.value) return "保存后即可写入系统";
      if (alreadyApplied.value) return "与系统 hosts 内容一致";
      return `系统当前不是「${((_b = activeGroup.value) == null ? void 0 : _b.name) || ""}」`;
    });
    const stats = computed(() => isSystemView.value ? systemParsed.value.stats : parsed.value.stats);
    function groupText(group) {
      return group ? (group.entries || []).join("\n") : "";
    }
    function showToast(message, duration = 2400) {
      toast.value = message;
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.value = "";
        toastTimer = null;
      }, duration);
    }
    function showSaved(message = "已保存") {
      savedTip.value = message;
      if (savedTimer) clearTimeout(savedTimer);
      savedTimer = setTimeout(() => {
        savedTip.value = "";
        savedTimer = null;
      }, 2400);
    }
    function persist() {
      if (!saveState(props.api, state)) showToast("配置未能保存，本次改动只在当前窗口有效");
    }
    async function loadSystemHosts({ silent = false } = {}) {
      if (!silent) loadStatus.value = "loading";
      loadError.value = null;
      const result = await readHosts(props.api, state.hostsPath);
      if (!result.ok) {
        loadStatus.value = "error";
        systemText.value = "";
        systemBytes.value = null;
        loadError.value = describeReadError(result, state.hostsPath);
        return;
      }
      systemText.value = result.text;
      systemBytes.value = result.bytes;
      loadStatus.value = "ready";
      loadedAt.value = nowLabel();
    }
    function nowLabel() {
      const now = /* @__PURE__ */ new Date();
      const pad = (value) => String(value).padStart(2, "0");
      return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    }
    function selectGroup(id) {
      if (editing.value && dirty.value && !window.confirm("当前分组有未保存的修改，确定要离开吗？")) return;
      editing.value = false;
      draft.value = "";
      view.value = id;
    }
    function selectSystem() {
      selectGroup("system");
      if (loadStatus.value !== "loading") loadSystemHosts({ silent: true });
    }
    function startEdit() {
      if (!activeGroup.value) return;
      draft.value = groupText(activeGroup.value);
      editing.value = true;
      mode.value = "source";
    }
    function cancelEdit() {
      if (dirty.value && !window.confirm("放弃当前未保存的修改？")) return;
      editing.value = false;
      draft.value = "";
    }
    function openMapping(row) {
      if (!activeGroup.value) return;
      dialog.value = { type: "mapping", row };
    }
    function mappingLine({ address, hosts, comment }) {
      const base = `${address}  ${hosts.join(" ")}`;
      return comment ? `${base}  # ${comment}` : base;
    }
    function saveMapping(values) {
      var _a;
      const group = activeGroup.value;
      const row = (_a = dialog.value) == null ? void 0 : _a.row;
      if (!group) return;
      const lines = groupText(group).split("\n");
      const line = mappingLine(values);
      if (row) {
        const targets = row.lines || [];
        if (targets.length) {
          lines[targets[0] - 1] = line;
          for (const index of targets.slice(1).sort((a, b) => b - a)) lines.splice(index - 1, 1);
        } else {
          lines.push(line);
        }
      } else {
        while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
        lines.push(line);
      }
      group.entries = lines;
      dialog.value = null;
      persist();
      showSaved(row ? "映射已更新" : "映射已添加");
      showToast(row ? "映射已更新" : "映射已添加");
    }
    function removeMapping(row) {
      const group = activeGroup.value;
      if (!group) return;
      const targets = row.lines || [];
      if (!targets.length) return;
      const lines = groupText(group).split("\n");
      for (const index of [...targets].sort((a, b) => b - a)) lines.splice(index - 1, 1);
      group.entries = lines;
      persist();
      showSaved("映射已删除");
      showToast("映射已删除");
    }
    function saveDraft() {
      const group = activeGroup.value;
      if (!group) return;
      group.entries = draft.value.split("\n");
      editing.value = false;
      draft.value = "";
      persist();
      showSaved("分组已保存");
    }
    function prependBom(bytes) {
      const output = new Uint8Array(bytes.length + 3);
      output.set([239, 187, 191], 0);
      output.set(bytes, 3);
      return output;
    }
    async function applyToSystem() {
      const target = activeGroup.value;
      if (!target || saving.value) return;
      const text = editing.value ? draft.value : groupText(target);
      saving.value = true;
      const newline = detectNewline(systemText.value);
      const body = state.settings.appendBlankLine && text && !text.endsWith("\n") ? `${text}
` : text;
      const normalized = String(body).replace(/\r\n/g, "\n").replace(/\n/g, newline);
      const encoded = new TextEncoder().encode(normalized);
      const hadBom = Boolean(
        systemBytes.value && systemBytes.value[0] === 239 && systemBytes.value[1] === 187 && systemBytes.value[2] === 191
      );
      const result = await writeHostsBytes(props.api, state.hostsPath, hadBom ? prependBom(encoded) : encoded);
      saving.value = false;
      if (!result.ok) {
        dialog.value = { type: "write-error", payload: describeWriteError(result, state.hostsPath, props.api) };
        return;
      }
      target.entries = body.split("\n");
      editing.value = false;
      draft.value = "";
      persist();
      await loadSystemHosts({ silent: true });
      showSaved("已写入系统 hosts");
      showToast(`「${target.name}」已生效`);
    }
    async function loadSystemIntoGroup() {
      const group = activeGroup.value;
      if (!group) return;
      if (editing.value && dirty.value && !window.confirm("当前有未保存的修改，载入系统内容会替换草稿，继续？")) return;
      if (loadStatus.value !== "ready") await loadSystemHosts({ silent: true });
      if (loadStatus.value !== "ready") {
        showToast("读取系统 hosts 失败，请先到系统 hosts 视图排查");
        return;
      }
      if (!window.confirm(`用系统 hosts 的当前内容替换「${group.name}」？`)) return;
      if (editing.value) {
        draft.value = systemText.value;
        return;
      }
      group.entries = systemText.value.split("\n");
      persist();
      showSaved("已载入系统内容");
    }
    async function openDirectory() {
      var _a, _b, _c, _d;
      const directory = hostsDirectory(state.hostsPath);
      if (typeof ((_b = (_a = props.api) == null ? void 0 : _a.file) == null ? void 0 : _b.reveal) === "function") {
        const ok = await props.api.file.reveal(state.hostsPath);
        if (ok) return;
      }
      const opened = await ((_d = (_c = props.api) == null ? void 0 : _c.shellOpenPath) == null ? void 0 : _d.call(_c, directory));
      if (!opened) showToast(`无法打开目录，请手动前往：${directory}`);
    }
    async function copyContent() {
      var _a;
      const text = currentText.value;
      try {
        if (typeof ((_a = props.api) == null ? void 0 : _a.copyText) === "function") {
          const ok = await props.api.copyText(text);
          if (ok) {
            showToast("已复制 hosts 内容");
            return;
          }
        }
        await navigator.clipboard.writeText(text);
        showToast("已复制 hosts 内容");
      } catch {
        showToast("复制失败，请手动选择文本");
      }
    }
    function createNewGroup(name) {
      const group = createGroup({ id: createId("group"), name });
      state.groups.push(group);
      persist();
      dialog.value = null;
      view.value = group.id;
      editing.value = true;
      mode.value = "source";
      draft.value = "";
      showToast(`已创建「${name}」`);
    }
    function removeGroup() {
      var _a;
      const group = activeGroup.value;
      if (!group) return;
      if (!window.confirm(`删除分组「${group.name}」？该操作不可撤销。`)) return;
      const index = state.groups.indexOf(group);
      if (index >= 0) state.groups.splice(index, 1);
      if (view.value === group.id) view.value = ((_a = state.groups[0]) == null ? void 0 : _a.id) || "system";
      editing.value = false;
      draft.value = "";
      persist();
      showToast("分组已删除");
    }
    function openSettings() {
      dialog.value = { type: "settings" };
    }
    async function saveSettings(values) {
      state.hostsPath = values.hostsPath;
      state.settings.appendBlankLine = values.appendBlankLine;
      dialog.value = null;
      persist();
      await loadSystemHosts();
      showToast("设置已保存");
    }
    function openHelp(index = -1) {
      helpFocus.value = index;
      dialog.value = { type: "help" };
    }
    function openAddGroup() {
      dialog.value = { type: "group" };
    }
    function handleEnter(action) {
      const payload = String((action == null ? void 0 : action.payload) || props.initialText || "").trim();
      if (!payload || !payload.includes("\n")) return;
      if (!/^\s*(#|[0-9a-fA-F:.]+)\s/m.test(payload)) return;
      const target = activeGroup.value || state.groups[0];
      if (!target) return;
      target.entries = payload.split("\n");
      view.value = target.id;
      persist();
      showToast(`已载入进入内容到「${target.name}」`);
    }
    function handleKeydown(event) {
      if (event.defaultPrevented) return;
      if (event.key === "Escape" && !dialog.value && editing.value) cancelEdit();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s" && !editing.value && activeGroup.value) {
        event.preventDefault();
        startEdit();
      }
    }
    onMounted(() => {
      state.hostsPath = state.hostsPath || defaultHostsPath(props.api);
      loadSystemHosts();
      const api = props.api;
      if (api) {
        if (typeof api.onPluginEnter === "function") {
          removeEnterListener = api.onPluginEnter((action) => handleEnter(action));
        }
        if (typeof api.setExpendHeight === "function" && typeof api.getWindowType === "function" && api.getWindowType() === "main") {
          api.setExpendHeight(760, { minimumHeight: 520 });
        }
      }
    });
    onBeforeUnmount(() => {
      if (typeof removeEnterListener === "function") removeEnterListener();
      if (toastTimer) clearTimeout(toastTimer);
      if (savedTimer) clearTimeout(savedTimer);
    });
    watch(view, () => {
      if (!editing.value) draft.value = "";
    });
    return (_ctx, _cache) => {
      var _a, _b, _c, _d, _e;
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["hsx-root", { "is-dark": unref(dark) }]),
        tabindex: "-1",
        onKeydown: handleKeydown
      }, [
        createElementVNode("header", _hoisted_1, [
          createElementVNode("div", _hoisted_2, [
            createElementVNode("h1", _hoisted_3, toDisplayString(title.value), 1),
            createElementVNode("span", {
              class: "hsx-head__path",
              title: state.hostsPath
            }, toDisplayString(state.hostsPath), 9, _hoisted_4)
          ]),
          createElementVNode("div", _hoisted_5, [
            savedTip.value ? (openBlock(), createElementBlock("span", _hoisted_6, toDisplayString(savedTip.value), 1)) : createCommentVNode("", true),
            !isSystemView.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              editing.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createElementVNode("button", {
                  type: "button",
                  class: "hsx-btn",
                  onClick: cancelEdit
                }, "取消"),
                createElementVNode("button", {
                  type: "button",
                  class: "hsx-btn hsx-btn--solid",
                  onClick: saveDraft
                }, "保存分组")
              ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                createElementVNode("button", {
                  type: "button",
                  class: "hsx-btn",
                  onClick: startEdit
                }, [
                  createVNode(UiIcon, {
                    name: "edit",
                    size: 14
                  }),
                  _cache[15] || (_cache[15] = createTextVNode(" 编辑 ", -1))
                ]),
                createElementVNode("button", {
                  type: "button",
                  class: "hsx-btn hsx-btn--solid",
                  disabled: saving.value || alreadyApplied.value,
                  title: alreadyApplied.value ? "当前内容与系统 hosts 一致" : "写入系统 hosts",
                  onClick: applyToSystem
                }, toDisplayString(saving.value ? "写入中…" : alreadyApplied.value ? "已生效" : "写入系统 hosts"), 9, _hoisted_7)
              ], 64))
            ], 64)) : createCommentVNode("", true),
            createElementVNode("button", {
              type: "button",
              class: "hsx-iconbtn",
              title: "设置",
              "aria-label": "设置",
              onClick: openSettings
            }, [
              createVNode(UiIcon, {
                name: "gear",
                size: 16
              })
            ]),
            createElementVNode("button", {
              type: "button",
              class: "hsx-iconbtn",
              title: "帮助",
              "aria-label": "帮助",
              onClick: _cache[0] || (_cache[0] = ($event) => openHelp())
            }, [
              createVNode(UiIcon, {
                name: "help",
                size: 16
              })
            ])
          ])
        ]),
        createVNode(EnvRail, {
          groups: state.groups,
          "active-id": view.value,
          "matched-id": matchedGroupId.value,
          "system-active": isSystemView.value,
          onSelect: selectGroup,
          onSystem: selectSystem,
          onAdd: openAddGroup
        }, null, 8, ["groups", "active-id", "matched-id", "system-active"]),
        createElementVNode("div", {
          class: normalizeClass(["hsx-status", statusTone.value]),
          "aria-live": "polite"
        }, [
          _cache[18] || (_cache[18] = createElementVNode("span", {
            class: "hsx-status__dot",
            "aria-hidden": "true"
          }, null, -1)),
          createElementVNode("strong", _hoisted_8, toDisplayString(statusTitle.value), 1),
          createElementVNode("span", _hoisted_9, toDisplayString(statusDetail.value), 1),
          _cache[19] || (_cache[19] = createElementVNode("span", { class: "hsx-status__spacer" }, null, -1)),
          createElementVNode("div", _hoisted_10, [
            createElementVNode("button", {
              type: "button",
              role: "tab",
              class: normalizeClass(["hsx-seg__item", { "is-on": mode.value === "mapping" }]),
              "aria-selected": mode.value === "mapping",
              onClick: _cache[1] || (_cache[1] = ($event) => mode.value = "mapping")
            }, [
              _cache[16] || (_cache[16] = createTextVNode(" 映射 ", -1)),
              createElementVNode("span", _hoisted_12, toDisplayString(stats.value.mappings), 1)
            ], 10, _hoisted_11),
            createElementVNode("button", {
              type: "button",
              role: "tab",
              class: normalizeClass(["hsx-seg__item", { "is-on": mode.value === "source" }]),
              "aria-selected": mode.value === "source",
              onClick: _cache[2] || (_cache[2] = ($event) => mode.value = "source")
            }, " 源文件 ", 10, _hoisted_13)
          ]),
          createElementVNode("button", {
            type: "button",
            class: "hsx-status__copy",
            title: "复制内容",
            onClick: copyContent
          }, [
            createVNode(UiIcon, {
              name: "copy",
              size: 14
            }),
            _cache[17] || (_cache[17] = createTextVNode(" 复制 ", -1))
          ])
        ], 2),
        createElementVNode("main", _hoisted_14, [
          loadStatus.value === "error" && isSystemView.value ? (openBlock(), createElementBlock("div", _hoisted_15, [
            createElementVNode("span", _hoisted_16, [
              createVNode(UiIcon, {
                name: "warning",
                size: 20
              })
            ]),
            createElementVNode("h2", _hoisted_17, toDisplayString(loadError.value.title), 1),
            createElementVNode("p", _hoisted_18, toDisplayString(loadError.value.message), 1),
            createElementVNode("code", _hoisted_19, toDisplayString(loadError.value.detail), 1),
            createElementVNode("div", _hoisted_20, [
              createElementVNode("button", {
                type: "button",
                class: "hsx-btn hsx-btn--solid",
                onClick: _cache[3] || (_cache[3] = ($event) => loadSystemHosts())
              }, "重试"),
              createElementVNode("button", {
                type: "button",
                class: "hsx-btn",
                onClick: openSettings
              }, "修改路径"),
              createElementVNode("button", {
                type: "button",
                class: "hsx-btn",
                onClick: _cache[4] || (_cache[4] = ($event) => openHelp(loadError.value.helpIndex))
              }, "查看帮助")
            ])
          ])) : editing.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
            createVNode(HostsEditor, {
              text: currentText.value,
              "model-value": draft.value,
              editing: true,
              "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => draft.value = $event),
              onSave: saveDraft,
              onCancel: cancelEdit
            }, null, 8, ["text", "model-value"]),
            createElementVNode("div", _hoisted_21, [
              createElementVNode("span", _hoisted_22, [
                createTextVNode(toDisplayString(draft.value.split("\n").length) + " 行 · " + toDisplayString(parsed.value.stats.mappings) + " 条映射 ", 1),
                dirty.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                  createTextVNode(" · 未保存")
                ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                  createTextVNode(" · 已保存")
                ], 64))
              ]),
              _cache[20] || (_cache[20] = createElementVNode("span", { class: "hsx-editbar__spacer" }, null, -1)),
              _cache[21] || (_cache[21] = createElementVNode("span", { class: "hsx-editbar__keys" }, "Ctrl+S 保存 · Esc 取消", -1))
            ])
          ], 64)) : mode.value === "mapping" ? (openBlock(), createBlock(MappingTable, {
            key: 2,
            text: currentText.value,
            readonly: isSystemView.value,
            onEdit: startEdit,
            onAdd: _cache[6] || (_cache[6] = ($event) => openMapping(null)),
            onUpdate: openMapping,
            onRemove: removeMapping
          }, null, 8, ["text", "readonly"])) : (openBlock(), createBlock(HostsEditor, {
            key: 3,
            text: currentText.value,
            loading: isSystemView.value && loadStatus.value === "loading"
          }, null, 8, ["text", "loading"]))
        ]),
        createElementVNode("footer", _hoisted_23, [
          createElementVNode("button", {
            type: "button",
            class: "hsx-foot__link",
            onClick: openDirectory
          }, "打开 hosts 文件"),
          !isSystemView.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
            createElementVNode("button", {
              type: "button",
              class: "hsx-foot__link hsx-foot__link--quiet",
              onClick: loadSystemIntoGroup
            }, "载入系统内容"),
            createElementVNode("button", {
              type: "button",
              class: "hsx-foot__link hsx-foot__link--danger",
              onClick: removeGroup
            }, "删除分组")
          ], 64)) : createCommentVNode("", true),
          _cache[24] || (_cache[24] = createElementVNode("span", { class: "hsx-foot__spacer" }, null, -1)),
          isSystemView.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
            _cache[23] || (_cache[23] = createElementVNode("span", { class: "hsx-foot__note" }, "只读", -1)),
            createElementVNode("button", {
              type: "button",
              class: "hsx-btn btn--small",
              onClick: _cache[7] || (_cache[7] = ($event) => loadSystemHosts())
            }, [
              createVNode(UiIcon, {
                name: "refresh",
                size: 13
              }),
              _cache[22] || (_cache[22] = createTextVNode(" 重新读取 ", -1))
            ])
          ], 64)) : alreadyApplied.value ? (openBlock(), createElementBlock("span", _hoisted_24, "已与系统一致")) : (openBlock(), createElementBlock("span", _hoisted_25, "分组配置保存在本机"))
        ]),
        createVNode(Transition, { name: "toast" }, {
          default: withCtx(() => [
            toast.value ? (openBlock(), createElementBlock("div", _hoisted_26, toDisplayString(toast.value), 1)) : createCommentVNode("", true)
          ]),
          _: 1
        }),
        ((_a = dialog.value) == null ? void 0 : _a.type) === "help" ? (openBlock(), createBlock(HelpDialog, {
          key: 0,
          "focus-index": helpFocus.value,
          "can-open-directory": Boolean(state.hostsPath),
          api: props.api,
          onClose: _cache[8] || (_cache[8] = ($event) => dialog.value = null),
          onOpenDirectory: openDirectory
        }, null, 8, ["focus-index", "can-open-directory", "api"])) : ((_b = dialog.value) == null ? void 0 : _b.type) === "settings" ? (openBlock(), createBlock(SettingsPanel, {
          key: 1,
          "hosts-path": state.hostsPath,
          "append-blank-line": state.settings.appendBlankLine,
          "is-default-path": state.hostsPath === unref(defaultHostsPath)(props.api),
          api: props.api,
          onSave: saveSettings,
          onClose: _cache[9] || (_cache[9] = ($event) => dialog.value = null)
        }, null, 8, ["hosts-path", "append-blank-line", "is-default-path", "api"])) : ((_c = dialog.value) == null ? void 0 : _c.type) === "group" ? (openBlock(), createBlock(GroupDialog, {
          key: 2,
          title: "新建分组",
          value: unref(nextGroupName)(state.groups),
          "confirm-text": "创建",
          onConfirm: createNewGroup,
          onClose: _cache[10] || (_cache[10] = ($event) => dialog.value = null)
        }, null, 8, ["value"])) : ((_d = dialog.value) == null ? void 0 : _d.type) === "mapping" ? (openBlock(), createBlock(MappingDialog, {
          key: 3,
          row: dialog.value.row,
          onSave: saveMapping,
          onClose: _cache[11] || (_cache[11] = ($event) => dialog.value = null)
        }, null, 8, ["row"])) : ((_e = dialog.value) == null ? void 0 : _e.type) === "write-error" ? (openBlock(), createElementBlock("div", _hoisted_27, [
          createElementVNode("div", {
            class: "hsx-modal__mask",
            onClick: _cache[12] || (_cache[12] = ($event) => dialog.value = null)
          }),
          createElementVNode("div", _hoisted_28, [
            createElementVNode("h2", _hoisted_29, toDisplayString(dialog.value.payload.title), 1),
            createElementVNode("p", _hoisted_30, toDisplayString(dialog.value.payload.message), 1),
            dialog.value.payload.detail ? (openBlock(), createElementBlock("code", _hoisted_31, toDisplayString(dialog.value.payload.detail), 1)) : createCommentVNode("", true),
            createElementVNode("div", _hoisted_32, [
              createElementVNode("button", {
                type: "button",
                class: "hsx-btn",
                onClick: _cache[13] || (_cache[13] = ($event) => dialog.value = null)
              }, "关闭"),
              createElementVNode("button", {
                type: "button",
                class: "hsx-btn hsx-btn--solid",
                onClick: _cache[14] || (_cache[14] = ($event) => openHelp(dialog.value.payload.helpIndex))
              }, "查看帮助")
            ])
          ])
        ])) : createCommentVNode("", true)
      ], 34);
    };
  }
});
const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d282e382"]]);
export {
  App as default
};
