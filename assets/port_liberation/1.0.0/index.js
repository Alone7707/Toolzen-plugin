if (typeof document !== 'undefined') {
  const pluginStyleId = "toolzen-plugin-style-port_liberation"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = "\n.table-wrap[data-v-50a96a39] {\n  position: relative;\n  align-self: stretch;\n  min-height: 0;\n  overflow: auto;\n  border-top: 1px solid #eef0f2;\n}\n.port-table[data-v-50a96a39] {\n  width: 100%;\n  border-collapse: collapse;\n  table-layout: fixed;\n  font-size: 12.5px;\n}\n.port-table thead th[data-v-50a96a39] {\n  position: sticky;\n  top: 0;\n  z-index: 1;\n  padding: 9px 12px;\n  color: #667085;\n  background: #fbfbfc;\n  font-size: 11.5px;\n  font-weight: 550;\n  text-align: left;\n  white-space: nowrap;\n  user-select: none;\n}\n.port-table thead th.sortable[data-v-50a96a39] {\n  cursor: pointer;\n}\n.port-table thead th.sortable[data-v-50a96a39]:hover {\n  color: #1d2939;\n  background: #f4f5f7;\n}\n.port-table thead th.active[data-v-50a96a39] {\n  color: #1d4ed8;\n}\n.th-inner[data-v-50a96a39] {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n}\n.sort-mark[data-v-50a96a39] {\n  color: #b6bcc5;\n  font-size: 10px;\n}\n.port-table thead th.active .sort-mark[data-v-50a96a39] {\n  color: #1d4ed8;\n}\n.port-table tbody td[data-v-50a96a39] {\n  height: 40px;\n  padding: 0 12px;\n  border-top: 1px solid #f4f5f7;\n  color: #344054;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.port-table tbody tr[data-v-50a96a39] {\n  transition: background-color 0.12s ease;\n}\n.port-table tbody tr[data-v-50a96a39]:hover {\n  background: #fafbfc;\n}\n.port-table tbody tr.killing[data-v-50a96a39] {\n  background: #fff8f7;\n  opacity: 0.72;\n}\n.col-process[data-v-50a96a39] {\n  padding-left: 16px !important;\n}\n.col-port[data-v-50a96a39] {\n  font-variant-numeric: tabular-nums;\n}\n.col-pid[data-v-50a96a39],\n.col-cpu[data-v-50a96a39],\n.col-memory[data-v-50a96a39],\n.col-started[data-v-50a96a39] {\n  color: #667085 !important;\n  font-variant-numeric: tabular-nums;\n}\n.port-number[data-v-50a96a39] {\n  color: #1d2939;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n}\n.process-cell[data-v-50a96a39] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n.process-avatar[data-v-50a96a39] {\n  display: grid;\n  flex: none;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  border-radius: 7px;\n  color: hsl(var(--hue) 52% 32%);\n  background: hsl(var(--hue) 76% 93%);\n  font-size: 11px;\n  font-weight: 650;\n}\n.process-name[data-v-50a96a39] {\n  overflow: hidden;\n  color: #1d2939;\n  font-weight: 550;\n  text-overflow: ellipsis;\n}\n.tag[data-v-50a96a39] {\n  flex: none;\n  padding: 1px 5px;\n  border-radius: 4px;\n  font-size: 10px;\n  font-weight: 500;\n}\n.tag-system[data-v-50a96a39] {\n  color: #475467;\n  background: #f2f4f7;\n}\n.tag-dev[data-v-50a96a39] {\n  color: #175cd3;\n  background: #eff8ff;\n}\n.protocol[data-v-50a96a39] {\n  display: inline-block;\n  min-width: 34px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  font-size: 10.5px;\n  font-weight: 550;\n  text-align: center;\n}\n.protocol-tcp[data-v-50a96a39] {\n  color: #175cd3;\n  background: #eff8ff;\n}\n.protocol-udp[data-v-50a96a39] {\n  color: #7a5af8;\n  background: #f4f3ff;\n}\n.address[data-v-50a96a39] {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 100%;\n  overflow: hidden;\n  color: #475467;\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11.5px;\n  text-overflow: ellipsis;\n}\n.address.exposed[data-v-50a96a39] {\n  color: #b54708;\n}\n.exposed-dot[data-v-50a96a39] {\n  flex: none;\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: #f79009;\n}\n.release-btn[data-v-50a96a39] {\n  min-width: 56px;\n  height: 26px;\n  padding: 0 9px;\n  border: 1px solid #e4e7ec;\n  border-radius: 6px;\n  color: #475467;\n  background: #ffffff;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.release-btn[data-v-50a96a39]:not(:disabled):hover {\n  color: #b42318;\n  border-color: #fda29b;\n  background: #fffbfa;\n}\n.release-btn[data-v-50a96a39]:disabled {\n  color: #b6bcc5;\n  border-color: #f0f1f3;\n  background: #fafbfc;\n  cursor: not-allowed;\n}\n.mini-spinner[data-v-50a96a39] {\n  display: inline-block;\n  width: 9px;\n  height: 9px;\n  margin-right: 3px;\n  border: 1.5px solid #e4e7ec;\n  border-top-color: #d92d20;\n  border-radius: 50%;\n  vertical-align: -1px;\n  animation: spin-50a96a39 0.7s linear infinite;\n}\n@keyframes spin-50a96a39 {\nto {\n    transform: rotate(360deg);\n}\n}\n.empty-state[data-v-50a96a39] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  padding: 54px 24px;\n  text-align: center;\n}\n.empty-icon[data-v-50a96a39] {\n  display: grid;\n  place-items: center;\n  width: 46px;\n  height: 46px;\n  margin-bottom: 12px;\n  border-radius: 13px;\n  color: #98a2b3;\n  background: #f4f5f7;\n}\n.empty-state strong[data-v-50a96a39] {\n  color: #344054;\n  font-size: 13px;\n  font-weight: 600;\n}\n.empty-state p[data-v-50a96a39] {\n  max-width: 360px;\n  margin: 5px 0 0;\n  color: #98a2b3;\n  font-size: 12px;\n  line-height: 1.65;\n}\n\n.release-mask[data-v-6e7874ad] {\n  position: fixed;\n  inset: 0;\n  z-index: 60;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 24px;\n  background: rgba(12, 14, 17, 0.52);\n  backdrop-filter: blur(3px);\n}\n.release-panel[data-v-6e7874ad] {\n  width: min(440px, 100%);\n  padding: 22px 22px 18px;\n  border: 1px solid #e6e8eb;\n  border-radius: 16px;\n  background: #ffffff;\n  box-shadow: 0 24px 64px rgba(16, 24, 40, 0.24);\n  outline: none;\n}\n.release-head[data-v-6e7874ad] {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}\n.release-avatar[data-v-6e7874ad] {\n  display: grid;\n  flex: none;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  border-radius: 11px;\n  color: hsl(var(--hue) 52% 32%);\n  background: hsl(var(--hue) 76% 93%);\n  font-size: 17px;\n  font-weight: 700;\n}\n.release-heading[data-v-6e7874ad] {\n  min-width: 0;\n}\n.release-heading h2[data-v-6e7874ad] {\n  margin: 0;\n  color: #101828;\n  font-size: 16px;\n  font-weight: 650;\n}\n.release-heading p[data-v-6e7874ad] {\n  margin: 3px 0 0;\n  color: #667085;\n  font-size: 12px;\n}\n.release-grid[data-v-6e7874ad] {\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 8px;\n  margin: 16px 0 0;\n  padding: 12px;\n  border-radius: 11px;\n  background: #f7f8fa;\n}\n.release-grid div[data-v-6e7874ad] {\n  min-width: 0;\n}\n.release-grid dt[data-v-6e7874ad] {\n  color: #98a2b3;\n  font-size: 11px;\n}\n.release-grid dd[data-v-6e7874ad] {\n  overflow: hidden;\n  margin: 3px 0 0;\n  color: #1d2939;\n  font-size: 13px;\n  font-weight: 600;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.release-path[data-v-6e7874ad] {\n  overflow: hidden;\n  margin: 10px 0 0;\n  padding: 7px 9px;\n  border-radius: 7px;\n  color: #475467;\n  background: #f9fafb;\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11px;\n  line-height: 1.5;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.release-warning[data-v-6e7874ad],\n.release-affected[data-v-6e7874ad],\n.release-hint[data-v-6e7874ad] {\n  margin: 12px 0 0;\n  color: #475467;\n  font-size: 12px;\n  line-height: 1.65;\n}\n.release-warning--strong[data-v-6e7874ad] {\n  padding: 8px 10px;\n  border: 1px solid #fedf89;\n  border-radius: 8px;\n  color: #93370d;\n  background: #fffaeb;\n}\n.release-affected strong[data-v-6e7874ad] {\n  color: #b42318;\n}\n.release-hint[data-v-6e7874ad] {\n  color: #667085;\n}\n.release-error[data-v-6e7874ad] {\n  margin: 12px 0 0;\n  padding: 8px 10px;\n  border: 1px solid #fecdca;\n  border-radius: 8px;\n  color: #b42318;\n  background: #fef3f2;\n  font-size: 12px;\n  line-height: 1.6;\n}\n.release-actions[data-v-6e7874ad] {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 18px;\n}\n.btn[data-v-6e7874ad] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-height: 34px;\n  padding: 0 15px;\n  border: 1px solid transparent;\n  border-radius: 9px;\n  font-size: 13px;\n  font-weight: 550;\n  cursor: pointer;\n}\n.btn[data-v-6e7874ad]:disabled {\n  cursor: not-allowed;\n  opacity: 0.55;\n}\n.btn-ghost[data-v-6e7874ad] {\n  color: #475467;\n  border-color: #e4e7ec;\n  background: #ffffff;\n}\n.btn-ghost[data-v-6e7874ad]:not(:disabled):hover {\n  background: #f9fafb;\n}\n.btn-danger[data-v-6e7874ad] {\n  color: #ffffff;\n  background: #d92d20;\n}\n.btn-danger[data-v-6e7874ad]:not(:disabled):hover {\n  background: #b42318;\n}\n.spinner[data-v-6e7874ad] {\n  width: 12px;\n  height: 12px;\n  border: 2px solid rgba(255, 255, 255, 0.4);\n  border-top-color: #ffffff;\n  border-radius: 50%;\n  animation: spin-6e7874ad 0.7s linear infinite;\n}\n@keyframes spin-6e7874ad {\nto {\n    transform: rotate(360deg);\n}\n}\n\n.ai-mask[data-v-11e39b47] {\n  position: fixed;\n  inset: 0;\n  z-index: 55;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 24px;\n  background: rgba(12, 14, 17, 0.5);\n  backdrop-filter: blur(3px);\n}\n.ai-panel[data-v-11e39b47] {\n  display: flex;\n  flex-direction: column;\n  width: min(620px, 100%);\n  max-height: min(640px, calc(100vh - 48px));\n  overflow: hidden;\n  border: 1px solid #e6e8eb;\n  border-radius: 16px;\n  background: #ffffff;\n  box-shadow: 0 24px 64px rgba(16, 24, 40, 0.24);\n}\n.ai-head[data-v-11e39b47] {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 18px 20px 14px;\n  border-bottom: 1px solid #f0f1f3;\n}\n.ai-title[data-v-11e39b47] {\n  display: flex;\n  gap: 11px;\n  align-items: center;\n}\n.ai-mark[data-v-11e39b47] {\n  display: grid;\n  flex: none;\n  place-items: center;\n  width: 36px;\n  height: 36px;\n  border-radius: 10px;\n  color: #ffffff;\n  background: linear-gradient(140deg, #2f6bff, #7a4dff);\n  font-size: 12px;\n  font-weight: 700;\n  letter-spacing: 0.02em;\n}\n.ai-title h2[data-v-11e39b47] {\n  margin: 0;\n  color: #101828;\n  font-size: 15px;\n  font-weight: 650;\n}\n.ai-title p[data-v-11e39b47] {\n  margin: 3px 0 0;\n  color: #667085;\n  font-size: 12px;\n}\n.ai-close[data-v-11e39b47] {\n  flex: none;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: 0;\n  border-radius: 7px;\n  color: #98a2b3;\n  background: transparent;\n  font-size: 20px;\n  line-height: 1;\n  cursor: pointer;\n}\n.ai-close[data-v-11e39b47]:hover {\n  color: #475467;\n  background: #f4f5f7;\n}\n.ai-body[data-v-11e39b47] {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 16px 20px;\n}\n.ai-body h3[data-v-11e39b47] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin: 0 0 8px;\n  color: #1d2939;\n  font-size: 12px;\n  font-weight: 600;\n  letter-spacing: 0.02em;\n}\n.risk-block ul[data-v-11e39b47] {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.risk-block li[data-v-11e39b47] {\n  display: flex;\n  gap: 9px;\n  padding: 9px 11px;\n  border: 1px solid #eef0f2;\n  border-radius: 9px;\n  background: #fafbfc;\n}\n.risk-block li + li[data-v-11e39b47] {\n  margin-top: 7px;\n}\n.risk-dot[data-v-11e39b47] {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  margin-top: 5px;\n  border-radius: 50%;\n  background: #98a2b3;\n}\n.level-high .risk-dot[data-v-11e39b47] {\n  background: #d92d20;\n}\n.level-medium .risk-dot[data-v-11e39b47] {\n  background: #f79009;\n}\n.level-low .risk-dot[data-v-11e39b47] {\n  background: #667085;\n}\n.risk-block li div[data-v-11e39b47] {\n  min-width: 0;\n}\n.risk-block strong[data-v-11e39b47] {\n  color: #1d2939;\n  font-size: 12.5px;\n  font-weight: 600;\n}\n.risk-ports[data-v-11e39b47] {\n  margin-left: 7px;\n  color: #b42318;\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11px;\n}\n.risk-block p[data-v-11e39b47] {\n  margin: 3px 0 0;\n  color: #667085;\n  font-size: 12px;\n  line-height: 1.6;\n}\n.answer-block[data-v-11e39b47] {\n  margin-top: 18px;\n}\n.ai-answer[data-v-11e39b47] {\n  max-height: 300px;\n  overflow: auto;\n  padding: 12px 14px;\n  border: 1px solid #eef0f2;\n  border-radius: 10px;\n  color: #344054;\n  background: #f9fafb;\n  font-size: 12.5px;\n  line-height: 1.75;\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n.ai-loading[data-v-11e39b47],\n.ai-empty[data-v-11e39b47] {\n  padding: 16px;\n  border: 1px dashed #e4e7ec;\n  border-radius: 10px;\n  color: #98a2b3;\n  font-size: 12px;\n  text-align: center;\n}\n.ai-error[data-v-11e39b47] {\n  padding: 10px 12px;\n  border: 1px solid #fecdca;\n  border-radius: 9px;\n  color: #b42318;\n  background: #fef3f2;\n  font-size: 12px;\n  line-height: 1.6;\n}\n.typing[data-v-11e39b47] {\n  display: inline-flex;\n  gap: 3px;\n  align-items: center;\n}\n.typing i[data-v-11e39b47] {\n  width: 4px;\n  height: 4px;\n  border-radius: 50%;\n  background: #667085;\n  animation: blink-11e39b47 1s infinite ease-in-out;\n}\n.typing i[data-v-11e39b47]:nth-child(2) {\n  animation-delay: 0.15s;\n}\n.typing i[data-v-11e39b47]:nth-child(3) {\n  animation-delay: 0.3s;\n}\n@keyframes blink-11e39b47 {\n0%, 80%, 100% { opacity: 0.25;\n}\n40% { opacity: 1;\n}\n}\n.ai-disclaimer[data-v-11e39b47] {\n  margin: 14px 0 0;\n  color: #98a2b3;\n  font-size: 11px;\n  line-height: 1.6;\n}\n.ai-actions[data-v-11e39b47] {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  padding: 12px 20px 16px;\n  border-top: 1px solid #f0f1f3;\n}\n.btn[data-v-11e39b47] {\n  min-height: 32px;\n  padding: 0 14px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  font-size: 12.5px;\n  font-weight: 550;\n  cursor: pointer;\n}\n.btn[data-v-11e39b47]:disabled {\n  cursor: not-allowed;\n  opacity: 0.5;\n}\n.btn-ghost[data-v-11e39b47] {\n  color: #475467;\n  border-color: #e4e7ec;\n  background: #ffffff;\n}\n.btn-ghost[data-v-11e39b47]:not(:disabled):hover {\n  background: #f9fafb;\n}\n.btn-primary[data-v-11e39b47] {\n  color: #ffffff;\n  background: #1d4ed8;\n}\n.btn-primary[data-v-11e39b47]:hover {\n  background: #1e40af;\n}\n\n.drawer[data-v-433bf30d] {\n  position: fixed;\n  top: 0;\n  right: 0;\n  bottom: 0;\n  z-index: 40;\n  display: flex;\n  flex-direction: column;\n  width: min(380px, 92vw);\n  border-left: 1px solid #e9ebee;\n  background: #ffffff;\n  box-shadow: -12px 0 36px rgba(16, 24, 40, 0.12);\n  animation: slide-in-433bf30d 0.18s ease-out;\n}\n@keyframes slide-in-433bf30d {\nfrom { transform: translateX(16px); opacity: 0.4;\n}\nto { transform: translateX(0); opacity: 1;\n}\n}\n.drawer-head[data-v-433bf30d] {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  padding: 16px 16px 14px;\n  border-bottom: 1px solid #f0f1f3;\n}\n.drawer-avatar[data-v-433bf30d] {\n  display: grid;\n  flex: none;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  overflow: hidden;\n  border-radius: 11px;\n  color: hsl(var(--hue) 52% 32%);\n  background: hsl(var(--hue) 76% 93%);\n  font-size: 15px;\n  font-weight: 650;\n}\n.drawer-avatar img[data-v-433bf30d] {\n  width: 28px;\n  height: 28px;\n  object-fit: contain;\n}\n.drawer-title[data-v-433bf30d] {\n  flex: 1;\n  min-width: 0;\n}\n.drawer-title h2[data-v-433bf30d] {\n  overflow: hidden;\n  margin: 0;\n  color: #101828;\n  font-size: 14px;\n  font-weight: 650;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.drawer-title p[data-v-433bf30d] {\n  margin: 2px 0 0;\n  color: #98a2b3;\n  font-size: 11.5px;\n}\n.drawer-close[data-v-433bf30d] {\n  flex: none;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  color: #98a2b3;\n  background: transparent;\n  font-size: 19px;\n  line-height: 1;\n  cursor: pointer;\n}\n.drawer-close[data-v-433bf30d]:hover {\n  color: #475467;\n  background: #f4f5f7;\n}\n.drawer-body[data-v-433bf30d] {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 14px 16px 16px;\n}\n.facts[data-v-433bf30d] {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 10px 14px;\n  margin: 0;\n}\n.facts dt[data-v-433bf30d] {\n  color: #98a2b3;\n  font-size: 11px;\n}\n.facts dd[data-v-433bf30d] {\n  margin: 2px 0 0;\n  overflow: hidden;\n  color: #344054;\n  font-size: 12.5px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.facts dd.warning[data-v-433bf30d] {\n  color: #b54708;\n}\n.mono[data-v-433bf30d] {\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11.5px !important;\n}\n.block[data-v-433bf30d] {\n  margin-top: 18px;\n}\n.block h3[data-v-433bf30d] {\n  margin: 0 0 7px;\n  color: #1d2939;\n  font-size: 12px;\n  font-weight: 600;\n}\n.command[data-v-433bf30d] {\n  margin: 0;\n  padding: 8px 10px;\n  border-radius: 8px;\n  color: #475467;\n  background: #f8f9fa;\n  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;\n  font-size: 11px;\n  line-height: 1.6;\n  word-break: break-all;\n}\n.muted[data-v-433bf30d] {\n  margin: 0;\n  color: #98a2b3;\n  font-size: 12px;\n}\n.block-actions[data-v-433bf30d] {\n  display: flex;\n  gap: 12px;\n  margin-top: 7px;\n}\n.link-btn[data-v-433bf30d] {\n  padding: 0;\n  border: 0;\n  color: #175cd3;\n  background: transparent;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.link-btn[data-v-433bf30d]:hover {\n  text-decoration: underline;\n}\n.sibling-list[data-v-433bf30d] {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.sibling-list li[data-v-433bf30d] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 9px;\n  border-radius: 7px;\n  background: #f9fafb;\n  font-size: 11.5px;\n}\n.sibling-list li + li[data-v-433bf30d] {\n  margin-top: 5px;\n}\n.sibling-host[data-v-433bf30d] {\n  flex: 1;\n  overflow: hidden;\n  color: #667085;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.sibling-tag[data-v-433bf30d] {\n  color: #175cd3;\n  font-size: 10px;\n}\n.notice[data-v-433bf30d] {\n  margin: 18px 0 0;\n  padding: 9px 11px;\n  border-radius: 8px;\n  color: #667085;\n  background: #f8f9fa;\n  font-size: 11.5px;\n  line-height: 1.65;\n}\n.notice-warning[data-v-433bf30d] {\n  color: #93370d;\n  background: #fffaeb;\n}\n.drawer-actions[data-v-433bf30d] {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  padding: 12px 16px 14px;\n  border-top: 1px solid #f0f1f3;\n}\n.btn[data-v-433bf30d] {\n  min-height: 32px;\n  padding: 0 14px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  font-size: 12.5px;\n  font-weight: 550;\n  cursor: pointer;\n}\n.btn[data-v-433bf30d]:disabled {\n  cursor: not-allowed;\n  opacity: 0.5;\n}\n.btn-ghost[data-v-433bf30d] {\n  color: #475467;\n  border-color: #e4e7ec;\n  background: #ffffff;\n}\n.btn-ghost[data-v-433bf30d]:hover {\n  background: #f9fafb;\n}\n.btn-danger[data-v-433bf30d] {\n  color: #ffffff;\n  background: #d92d20;\n}\n.btn-danger[data-v-433bf30d]:not(:disabled):hover {\n  background: #b42318;\n}\n\n.pl-root[data-v-9e953f55] {\n  --bg: #ffffff;\n  --bg-subtle: #f8f9fa;\n  --bg-hover: #f4f5f7;\n  --border: #e9ebee;\n  --border-subtle: #f0f1f3;\n  --text: #101828;\n  --text-secondary: #475467;\n  --text-muted: #98a2b3;\n  --accent: #1d4ed8;\n  --accent-soft: #eff4ff;\n  --danger: #d92d20;\n  --warning: #b54708;\n  display: flex;\n  flex-direction: column;\n  box-sizing: border-box;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  padding: 0 18px 10px;\n  color: var(--text);\n  background: var(--bg);\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n}\n.pl-root[data-theme='dark'][data-v-9e953f55] {\n  --bg: #16181c;\n  --bg-subtle: #1d2025;\n  --bg-hover: #23262c;\n  --border: #2c3037;\n  --border-subtle: #24272d;\n  --text: #e7e9ec;\n  --text-secondary: #aeb4bd;\n  --text-muted: #7b828c;\n  --accent: #7aa2ff;\n  --accent-soft: #1d2738;\n  --danger: #ff7a70;\n  --warning: #f5b064;\n}\n.pl-header[data-v-9e953f55] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 12px 2px 10px;\n}\n.brand[data-v-9e953f55] {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  min-width: 0;\n}\n.brand-icon[data-v-9e953f55] {\n  display: grid;\n  flex: none;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  border-radius: 12px;\n  color: #ffffff;\n  background: linear-gradient(140deg, #ff8a3d, #f4650f);\n  box-shadow: 0 6px 16px rgba(244, 101, 15, 0.22);\n}\n.brand-text[data-v-9e953f55] {\n  min-width: 0;\n}\n.brand-text h1[data-v-9e953f55] {\n  margin: 0;\n  font-size: 17px;\n  font-weight: 650;\n  letter-spacing: -0.01em;\n}\n.brand-text p[data-v-9e953f55] {\n  margin: 3px 0 0;\n  overflow: hidden;\n  color: var(--text-muted);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.header-actions[data-v-9e953f55] {\n  display: flex;\n  flex: none;\n  gap: 8px;\n}\n.action-btn[data-v-9e953f55] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 32px;\n  padding: 0 13px;\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  color: var(--text-secondary);\n  background: var(--bg);\n  font-size: 12.5px;\n  font-weight: 550;\n  cursor: pointer;\n  transition: background-color 0.12s ease, border-color 0.12s ease;\n}\n.action-btn[data-v-9e953f55]:not(:disabled):hover {\n  border-color: #d0d5dd;\n  background: var(--bg-subtle);\n}\n.action-btn[data-v-9e953f55]:disabled {\n  cursor: not-allowed;\n  opacity: 0.6;\n}\n.ai-btn[data-v-9e953f55] {\n  color: #ffffff;\n  border-color: transparent;\n  background: linear-gradient(120deg, #2f6bff, #7a4dff);\n}\n.ai-btn[data-v-9e953f55]:hover {\n  border-color: transparent !important;\n  background: linear-gradient(120deg, #2559e0, #6a3ef0) !important;\n}\n.ai-spark[data-v-9e953f55] {\n  font-size: 12px;\n}\n.refresh-icon.spinning[data-v-9e953f55] {\n  animation: spin-9e953f55 0.9s linear infinite;\n}\n@keyframes spin-9e953f55 {\nto { transform: rotate(360deg);\n}\n}\n.stats[data-v-9e953f55] {\n  display: grid;\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n  gap: 10px;\n  margin-bottom: 10px;\n}\n.stat[data-v-9e953f55] {\n  position: relative;\n  padding: 8px 12px;\n  border: 1px solid var(--border-subtle);\n  border-radius: 10px;\n  background: var(--bg-subtle);\n}\n.stat-label[data-v-9e953f55] {\n  display: block;\n  color: var(--text-muted);\n  font-size: 11px;\n}\n.stat strong[data-v-9e953f55] {\n  display: block;\n  margin-top: 3px;\n  color: var(--text);\n  font-size: 18px;\n  font-weight: 650;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: -0.01em;\n}\n.stat strong em[data-v-9e953f55] {\n  color: var(--text-muted);\n  font-size: 13px;\n  font-style: normal;\n  font-weight: 500;\n}\n.stat-risk.warned strong[data-v-9e953f55] {\n  color: var(--warning);\n}\n.stat-badge[data-v-9e953f55] {\n  position: absolute;\n  top: 9px;\n  right: 11px;\n  padding: 1px 6px;\n  border-radius: 999px;\n  color: var(--warning);\n  background: #fff4e5;\n  font-size: 10px;\n}\n[data-theme='dark'] .stat-badge[data-v-9e953f55] {\n  background: #33281b;\n}\n.notice-bar[data-v-9e953f55] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-bottom: 8px;\n  padding: 7px 11px;\n  border: 1px solid #fedf89;\n  border-radius: 9px;\n  color: #93370d;\n  background: #fffaeb;\n  font-size: 12px;\n  line-height: 1.55;\n}\n[data-theme='dark'] .notice-bar[data-v-9e953f55] {\n  color: #f5c177;\n  border-color: #4a3a20;\n  background: #2a2418;\n}\n.notice-bar.danger[data-v-9e953f55] {\n  color: #b42318;\n  border-color: #fecdca;\n  background: #fef3f2;\n}\n[data-theme='dark'] .notice-bar.danger[data-v-9e953f55] {\n  color: #ff9b92;\n  border-color: #4d2725;\n  background: #2a1b1a;\n}\n.notice-bar p[data-v-9e953f55] {\n  flex: 1;\n  margin: 0;\n}\n.notice-icon[data-v-9e953f55] {\n  display: grid;\n  flex: none;\n  place-items: center;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  color: #ffffff;\n  background: #f79009;\n  font-size: 10px;\n  font-weight: 700;\n}\n.notice-bar.danger .notice-icon[data-v-9e953f55] {\n  background: #d92d20;\n}\n.notice-action[data-v-9e953f55] {\n  flex: none;\n  padding: 2px 9px;\n  border: 1px solid currentColor;\n  border-radius: 6px;\n  color: inherit;\n  background: transparent;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.toolbar[data-v-9e953f55] {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  margin-bottom: 8px;\n}\n.search[data-v-9e953f55] {\n  display: flex;\n  flex: 1 1 220px;\n  align-items: center;\n  gap: 7px;\n  min-width: 180px;\n  height: 32px;\n  padding: 0 10px;\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  color: var(--text-muted);\n  background: var(--bg);\n  transition: border-color 0.12s ease, box-shadow 0.12s ease;\n}\n.search[data-v-9e953f55]:focus-within {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.1);\n}\n.search input[data-v-9e953f55] {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  outline: 0;\n  color: var(--text);\n  background: transparent;\n  font-size: 12.5px;\n}\n.search input[data-v-9e953f55]::placeholder {\n  color: var(--text-muted);\n}\n.search input[data-v-9e953f55]::-webkit-search-cancel-button {\n  display: none;\n}\n.clear-search[data-v-9e953f55] {\n  flex: none;\n  width: 18px;\n  height: 18px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  color: var(--text-muted);\n  background: var(--bg-hover);\n  font-size: 13px;\n  line-height: 1;\n  cursor: pointer;\n}\n.filter-group[data-v-9e953f55] {\n  display: flex;\n  gap: 2px;\n  padding: 2px;\n  border: 1px solid var(--border-subtle);\n  border-radius: 8px;\n  background: var(--bg-subtle);\n}\n.filter-group button[data-v-9e953f55] {\n  height: 26px;\n  padding: 0 9px;\n  border: 0;\n  border-radius: 6px;\n  color: var(--text-muted);\n  background: transparent;\n  font-size: 11.5px;\n  cursor: pointer;\n  white-space: nowrap;\n}\n.filter-group button[data-v-9e953f55]:hover {\n  color: var(--text-secondary);\n}\n.filter-group button.active[data-v-9e953f55] {\n  color: var(--text);\n  background: var(--bg);\n  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.08);\n  font-weight: 550;\n}\n[data-theme='dark'] .filter-group button.active[data-v-9e953f55] {\n  background: #30343b;\n}\n.sort-select[data-v-9e953f55] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--text-muted);\n  font-size: 11.5px;\n}\n.sort-select select[data-v-9e953f55],\n.page-size select[data-v-9e953f55] {\n  height: 30px;\n  padding: 0 6px;\n  border: 1px solid var(--border);\n  border-radius: 7px;\n  outline: 0;\n  color: var(--text-secondary);\n  background: var(--bg);\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.auto-refresh[data-v-9e953f55] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 30px;\n  padding: 0 8px;\n  border: 1px solid transparent;\n  border-radius: 7px;\n  color: var(--text-muted);\n  background: transparent;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n.auto-refresh.active[data-v-9e953f55] {\n  color: var(--text-secondary);\n}\n.switch[data-v-9e953f55] {\n  position: relative;\n  display: inline-block;\n  width: 26px;\n  height: 15px;\n  border-radius: 999px;\n  background: #d0d5dd;\n  transition: background-color 0.15s ease;\n}\n.switch i[data-v-9e953f55] {\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 11px;\n  height: 11px;\n  border-radius: 50%;\n  background: #ffffff;\n  transition: transform 0.15s ease;\n}\n.auto-refresh.active .switch[data-v-9e953f55] {\n  background: #17b26a;\n}\n.auto-refresh.active .switch i[data-v-9e953f55] {\n  transform: translateX(11px);\n}\n.table-card[data-v-9e953f55] {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  min-height: 220px;\n  overflow: hidden;\n  border: 1px solid var(--border);\n  border-radius: 12px;\n  background: var(--bg);\n}\n.table-card[data-v-9e953f55] .table-wrap {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  min-height: 0;\n}\n.table-card[data-v-9e953f55] .port-table {\n  flex: none;\n}\n.table-foot[data-v-9e953f55] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 8px 12px;\n  border-top: 1px solid var(--border-subtle);\n  background: var(--bg-subtle);\n}\n.foot-summary[data-v-9e953f55] {\n  color: var(--text-secondary);\n  font-size: 11.5px;\n  font-variant-numeric: tabular-nums;\n}\n.foot-updated[data-v-9e953f55] {\n  color: var(--text-muted);\n  font-size: 11px;\n}\n.pager[data-v-9e953f55] {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  margin-left: auto;\n}\n.pager-btn[data-v-9e953f55] {\n  min-width: 24px;\n  height: 24px;\n  padding: 0 5px;\n  border: 1px solid transparent;\n  border-radius: 6px;\n  color: var(--text-secondary);\n  background: transparent;\n  font-size: 11.5px;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n}\n.pager-btn[data-v-9e953f55]:not(:disabled):hover {\n  background: var(--bg-hover);\n}\n.pager-btn[data-v-9e953f55]:disabled {\n  color: var(--text-muted);\n  cursor: not-allowed;\n  opacity: 0.5;\n}\n.pager-btn.current[data-v-9e953f55] {\n  color: #ffffff;\n  background: var(--accent);\n  font-weight: 600;\n}\n.pager-gap[data-v-9e953f55] {\n  padding: 0 3px;\n  color: var(--text-muted);\n  font-size: 11px;\n}\n.page-size[data-v-9e953f55] {\n  margin-left: 4px;\n}\n.footer-hint[data-v-9e953f55] {\n  margin: 8px 2px 0;\n  color: var(--text-muted);\n  font-size: 11px;\n  line-height: 1.5;\n}\n.toast[data-v-9e953f55] {\n  position: fixed;\n  bottom: 22px;\n  left: 50%;\n  z-index: 80;\n  max-width: min(560px, calc(100vw - 48px));\n  padding: 9px 16px;\n  border-radius: 9px;\n  color: #ffffff;\n  background: rgba(23, 25, 29, 0.92);\n  box-shadow: 0 10px 30px rgba(16, 24, 40, 0.24);\n  font-size: 12.5px;\n  line-height: 1.5;\n  transform: translateX(-50%);\n}\n.toast-enter-active[data-v-9e953f55],\n.toast-leave-active[data-v-9e953f55] {\n  transition: opacity 0.18s ease, transform 0.18s ease;\n}\n.toast-enter-from[data-v-9e953f55],\n.toast-leave-to[data-v-9e953f55] {\n  opacity: 0;\n  transform: translate(-50%, 6px);\n}\n@media (max-width: 860px) {\n.stats[data-v-9e953f55] {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n}\n.stat-risk[data-v-9e953f55] {\n    grid-column: span 2;\n}\n.foot-updated[data-v-9e953f55] {\n    display: none;\n}\n}\n@media (max-width: 640px) {\n.pl-root[data-v-9e953f55] {\n    padding: 0 10px 10px;\n}\n.pl-header[data-v-9e953f55] {\n    align-items: flex-start;\n}\n.brand-text p[data-v-9e953f55] {\n    display: none;\n}\n.stats[data-v-9e953f55] {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.stat-risk[data-v-9e953f55] {\n    grid-column: span 2;\n}\n.filter-group[data-v-9e953f55]:nth-of-type(2) {\n    order: 3;\n}\n.sort-select[data-v-9e953f55] {\n    margin-left: auto;\n}\n.table-foot[data-v-9e953f55] {\n    flex-wrap: wrap;\n}\n.pager[data-v-9e953f55] {\n    order: 3;\n    width: 100%;\n    justify-content: center;\n    margin-left: 0;\n}\n}\n"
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
VueRuntime.vModelCheckbox;
VueRuntime.vModelDynamic;
VueRuntime.vModelRadio;
const vModelSelect = VueRuntime.vModelSelect;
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
const BYTE_UNITS = {
  b: 1,
  kb: 1024,
  kib: 1024,
  mb: 1024 ** 2,
  mib: 1024 ** 2,
  gb: 1024 ** 3,
  gib: 1024 ** 3,
  tb: 1024 ** 4,
  tib: 1024 ** 4
};
function toFiniteNumber(value) {
  if (value === null || value === void 0 || value === "") return null;
  const number = typeof value === "number" ? value : Number(String(value).replace(/%$/, "").trim());
  return Number.isFinite(number) ? number : null;
}
function parseBytes(value) {
  if (value === null || value === void 0 || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const match = String(value).trim().match(/^([\d.]+)\s*(b|kb|kib|mb|mib|gb|gib|tb|tib)?$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;
  return amount * (BYTE_UNITS[(match[2] || "b").toLowerCase()] || 1);
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}
function formatPercent(value) {
  if (!Number.isFinite(value)) return "—";
  if (value > 0 && value < 0.05) return "<0.1%";
  return `${value.toFixed(value < 10 ? 1 : 0)}%`;
}
function pad(value) {
  return String(value).padStart(2, "0");
}
function formatClock(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
function formatRelative(timestamp, now = Date.now()) {
  const delta = Math.max(0, Math.floor((now - timestamp) / 1e3));
  if (delta < 5) return "刚刚";
  if (delta < 60) return `${delta} 秒前`;
  if (delta < 3600) return `${Math.floor(delta / 60)} 分钟前`;
  return formatClock(timestamp);
}
function hueFromText(value) {
  const text = String(value || "");
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = hash * 31 + text.charCodeAt(index) >>> 0;
  }
  return hash % 360;
}
function truncate(value, limit) {
  const text = String(value || "");
  if (text.length <= limit) return text;
  return `${text.slice(0, Math.max(0, limit - 1))}…`;
}
const WILDCARD_HOSTS = /* @__PURE__ */ new Set(["*", "0.0.0.0", "::", "[::]", ":::", "any"]);
const PROTOCOL_ORDER = { TCP: 0, UDP: 1 };
function normalizeProtocol(value) {
  const text = String(value || "").trim().toUpperCase();
  if (text.startsWith("UDP")) return "UDP";
  if (text.startsWith("TCP")) return "TCP";
  return text || "TCP";
}
function isWildcardHost(host) {
  return WILDCARD_HOSTS.has(String(host || "").trim().toLowerCase());
}
function normalizeHost(host) {
  const text = String(host || "").trim();
  if (!text) return "*";
  if (text.startsWith("[") && text.endsWith("]")) return text.slice(1, -1);
  return text;
}
function pickPort(record) {
  const direct = toFiniteNumber(record.port);
  if (direct !== null) return direct;
  const local = String(record.localAddress || record.address || record.local || "");
  const match = local.match(/:(\d+)$/);
  return match ? Number(match[1]) : null;
}
function pickHost(record) {
  if (record.address && record.port !== void 0) return normalizeHost(record.address);
  if (record.host) return normalizeHost(record.host);
  const local = String(record.localAddress || record.local || "");
  const match = local.match(/^(.*):\d+$/);
  if (match) return normalizeHost(match[1]);
  return "*";
}
function pickProcessName(record) {
  return String(record.name || record.processName || record.process || record.exe || record.command || "").trim();
}
function pickCpu(record) {
  const value = toFiniteNumber(record.cpu ?? record.cpuPercent ?? record.cpuUsage);
  if (value === null) return null;
  const isRatio = record.cpuUnit === "ratio" || record.cpuRatio === true;
  return isRatio ? value * 100 : value;
}
function pickMemory(record) {
  const candidates = [record.memoryBytes, record.memBytes, record.memory, record.mem, record.memoryUsage, record.rss];
  for (const candidate of candidates) {
    const bytes = parseBytes(candidate);
    if (bytes !== null) return bytes;
  }
  return null;
}
function pickStartedAt(record) {
  const raw = record.startedAt ?? record.startTime ?? record.started;
  if (raw === null || raw === void 0 || raw === "") return null;
  if (typeof raw === "number" || /^\d+$/.test(String(raw))) {
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) return null;
    return numeric < 1e12 ? numeric * 1e3 : numeric;
  }
  const parsed = Date.parse(String(raw));
  return Number.isNaN(parsed) ? null : parsed;
}
function normalizeEntry(record, index) {
  const port = pickPort(record);
  const protocol = normalizeProtocol(record.protocol || record.proto || record.type);
  const pid = toFiniteNumber(record.pid ?? record.processId);
  const processName = pickProcessName(record);
  const host = pickHost(record);
  const key = [
    protocol,
    host,
    port ?? "x",
    pid ?? "x",
    processName || index
  ].join("|");
  return {
    key,
    port,
    protocol,
    host,
    wildcard: isWildcardHost(host),
    pid: pid !== null && pid >= 0 ? Math.round(pid) : null,
    processName: processName || (pid === 0 ? "System Idle Process" : "未知进程"),
    command: String(record.command || record.cmd || record.path || record.executablePath || "").trim(),
    cpu: pickCpu(record),
    memory: pickMemory(record),
    startedAt: pickStartedAt(record),
    status: String(record.status || record.state || "").trim(),
    protected: Boolean(record.protected) || pid === 0
  };
}
function normalizeEntries(records) {
  if (!Array.isArray(records)) return [];
  const seen = /* @__PURE__ */ new Set();
  const entries = [];
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    if (!record || typeof record !== "object") continue;
    const entry = normalizeEntry(record, index);
    if (entry.port === null) continue;
    if (seen.has(entry.key)) continue;
    seen.add(entry.key);
    entries.push(entry);
  }
  return entries;
}
function sortEntries(entries, sortKey, direction) {
  const factor = direction === "desc" ? -1 : 1;
  const compareText = (left, right) => String(left || "").localeCompare(String(right || ""), "zh-Hans-CN");
  const compareNumber = (left, right) => {
    const a = Number.isFinite(left) ? left : Number.POSITIVE_INFINITY;
    const b = Number.isFinite(right) ? right : Number.POSITIVE_INFINITY;
    return a - b;
  };
  return [...entries].sort((left, right) => {
    let result = 0;
    switch (sortKey) {
      case "process":
        result = compareText(left.processName, right.processName);
        break;
      case "protocol":
        result = (PROTOCOL_ORDER[left.protocol] ?? 9) - (PROTOCOL_ORDER[right.protocol] ?? 9);
        break;
      case "pid":
        result = compareNumber(left.pid, right.pid);
        break;
      case "cpu":
        result = compareNumber(left.cpu, right.cpu);
        break;
      case "memory":
        result = compareNumber(left.memory, right.memory);
        break;
      case "port":
      default:
        result = compareNumber(left.port, right.port);
        break;
    }
    if (result === 0) result = (PROTOCOL_ORDER[left.protocol] ?? 9) - (PROTOCOL_ORDER[right.protocol] ?? 9);
    if (result === 0) result = compareNumber(left.port, right.port);
    if (result === 0) result = compareText(left.processName, right.processName);
    return result * factor;
  });
}
function filterEntries(entries, keyword) {
  const query = String(keyword || "").trim().toLowerCase();
  if (!query) return entries;
  return entries.filter((entry) => {
    return entry.port !== null && (String(entry.port).includes(query) || String(entry.pid ?? "").includes(query) || entry.processName.toLowerCase().includes(query) || entry.command.toLowerCase().includes(query) || entry.host.toLowerCase().includes(query) || entry.protocol.toLowerCase().includes(query));
  });
}
function paginate(entries, page, pageSize) {
  const size = Math.max(1, Math.floor(pageSize) || 10);
  const total = entries.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (current - 1) * size;
  return {
    items: entries.slice(start, start + size),
    page: current,
    pageSize: size,
    total,
    totalPages,
    rangeStart: total ? start + 1 : 0,
    rangeEnd: Math.min(start + size, total)
  };
}
function pageNumbers(current, totalPages, maxButtons = 7) {
  if (totalPages <= maxButtons) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages = /* @__PURE__ */ new Set([1, totalPages, current]);
  pages.add(current - 1);
  pages.add(current + 1);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
  }
  if (current >= totalPages - 2) {
    pages.add(totalPages - 1);
    pages.add(totalPages - 2);
  }
  const sorted = [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  const result = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) result.push(`gap-${page}`);
    result.push(page);
    previous = page;
  }
  return result;
}
function summarize(entries) {
  const ports = /* @__PURE__ */ new Set();
  const processes = /* @__PURE__ */ new Set();
  const protocols = { TCP: 0, UDP: 0 };
  let publicCount = 0;
  let highRiskCount = 0;
  for (const entry of entries) {
    if (entry.port !== null) ports.add(entry.port);
    if (entry.pid !== null) processes.add(entry.pid);
    if (entry.protocol === "UDP") protocols.UDP += 1;
    else protocols.TCP += 1;
    if (!entry.wildcard) continue;
    publicCount += 1;
    const riskyHost = entry.host === "0.0.0.0" || entry.host === "::" || entry.host === "*";
    if (riskyHost && !entry.protected) highRiskCount += 1;
  }
  return {
    total: entries.length,
    ports: ports.size,
    processes: processes.size,
    tcp: protocols.TCP,
    udp: protocols.UDP,
    publicCount,
    highRiskCount
  };
}
const DEV_PORTS = /* @__PURE__ */ new Set([
  3e3,
  3001,
  4200,
  5173,
  5174,
  5500,
  5555,
  7e3,
  7070,
  8e3,
  8001,
  8080,
  8081,
  8088,
  8090,
  8443,
  8888,
  9e3,
  9090,
  9229,
  3e4,
  5e4
]);
function isDevPort(port) {
  return DEV_PORTS.has(port);
}
function describeHost(host) {
  const text = String(host || "");
  if (text === "*" || text === "0.0.0.0") return "全部 IPv4 网卡";
  if (text === "::" || text === "[::]") return "全部 IPv6 网卡";
  if (text === "127.0.0.1" || text === "::1" || text === "localhost") return "仅本机";
  return text;
}
function buildAnalysisRows(entries, limit = 60) {
  return entries.slice(0, limit).map((entry) => ({
    port: entry.port,
    protocol: entry.protocol,
    address: entry.host,
    pid: entry.pid,
    process: entry.processName,
    command: entry.command || void 0,
    cpu: entry.cpu ?? void 0,
    memory: entry.memory ?? void 0,
    devPort: isDevPort(entry.port) || void 0,
    exposed: entry.wildcard || void 0
  }));
}
function localFindings(entries) {
  const findings = [];
  const seen = /* @__PURE__ */ new Set();
  const push = (id, level, title, detail, ports) => {
    if (seen.has(id)) return;
    seen.add(id);
    findings.push({ id, level, title, detail, ports });
  };
  const publicEntries = entries.filter((entry) => entry.wildcard && entry.host !== "127.0.0.1" && entry.host !== "::1");
  const databasePorts = publicEntries.filter((entry) => [3306, 5432, 6379, 27017, 1433, 1521, 9200, 11211].includes(entry.port));
  if (databasePorts.length) {
    push(
      "database-exposed",
      "high",
      "数据库端口对全部网卡开放",
      "MySQL、PostgreSQL、Redis、MongoDB 等数据库端口不应直接暴露在所有网卡上，建议改为只监听 127.0.0.1 或加访问控制。",
      databasePorts.map((entry) => entry.port)
    );
  }
  const devPublic = publicEntries.filter((entry) => isDevPort(entry.port));
  if (devPublic.length) {
    push(
      "dev-exposed",
      "medium",
      "开发服务监听全部网卡",
      "本地开发服务器（Vite、Webpack、Node 等）默认应只绑定本机；对局域网开放后，同网段设备可以直接访问到你的调试接口。",
      devPublic.map((entry) => entry.port)
    );
  }
  const remoteShells = entries.filter((entry) => [22, 23, 3389, 5900].includes(entry.port) && entry.wildcard);
  if (remoteShells.length) {
    push(
      "remote-shell",
      "high",
      "远程管理端口对外开放",
      "SSH、Telnet、RDP、VNC 对外监听时容易被暴力破解或扫描，请确认确有需要并做好强密码/密钥与防火墙限制。",
      remoteShells.map((entry) => entry.port)
    );
  }
  const systemPorts = entries.filter((entry) => entry.port < 1024 && !entry.protected);
  if (systemPorts.length) {
    push(
      "system-port",
      "low",
      "普通进程占用了系统端口",
      "1024 以下的端口通常属于系统服务；如果不是你主动启动的服务，值得确认一下它的来源。",
      systemPorts.map((entry) => entry.port)
    );
  }
  const duplicated = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    const list = duplicated.get(entry.port) || [];
    list.push(entry);
    duplicated.set(entry.port, list);
  }
  const shared = [...duplicated.entries()].filter(([, list]) => {
    return list.length > 1 && new Set(list.map((entry) => entry.protocol)).size > 1;
  });
  if (shared.length) {
    push(
      "tcp-udp-shared",
      "low",
      "同一端口同时被 TCP 与 UDP 占用",
      "这通常是正常的双协议服务；如果某个应用启动时报端口占用，先确认是否真的需要两个协议同时监听。",
      shared.map(([port]) => port)
    );
  }
  return findings;
}
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _hoisted_1$4 = { class: "table-wrap" };
const _hoisted_2$4 = {
  class: "port-table",
  role: "grid"
};
const _hoisted_3$4 = ["aria-sort", "onClick"];
const _hoisted_4$4 = { class: "th-inner" };
const _hoisted_5$4 = {
  key: 0,
  class: "sort-mark",
  "aria-hidden": "true"
};
const _hoisted_6$4 = { key: 0 };
const _hoisted_7$4 = ["onDblclick"];
const _hoisted_8$4 = { class: "col-process" };
const _hoisted_9$4 = { class: "process-cell" };
const _hoisted_10$4 = ["title"];
const _hoisted_11$4 = {
  key: 0,
  class: "tag tag-system"
};
const _hoisted_12$4 = {
  key: 1,
  class: "tag tag-dev"
};
const _hoisted_13$4 = { class: "col-port" };
const _hoisted_14$3 = { class: "port-number" };
const _hoisted_15$3 = { class: "col-protocol" };
const _hoisted_16$2 = { class: "col-address" };
const _hoisted_17$2 = ["title"];
const _hoisted_18$2 = {
  key: 0,
  class: "exposed-dot",
  "aria-hidden": "true"
};
const _hoisted_19$2 = { class: "col-pid" };
const _hoisted_20$2 = { class: "col-cpu" };
const _hoisted_21$2 = { class: "col-memory" };
const _hoisted_22$2 = { class: "col-started" };
const _hoisted_23$1 = { class: "col-actions" };
const _hoisted_24$1 = ["disabled", "title", "onClick"];
const _hoisted_25$1 = {
  key: 0,
  class: "mini-spinner",
  "aria-hidden": "true"
};
const _hoisted_26$1 = {
  key: 0,
  class: "empty-state"
};
const _sfc_main$4 = {
  __name: "PortTable",
  props: {
    /** 当前页的记录。 */
    entries: { type: Array, default: () => [] },
    /** 排序字段。 */
    sortKey: { type: String, default: "port" },
    /** 排序方向。 */
    sortDirection: { type: String, default: "asc" },
    /** 正在释放的进程号。 */
    killingPid: { type: Number, default: null },
    /** 是否支持结束进程。 */
    canKill: { type: Boolean, default: true },
    /** 空状态类型：empty | no-result | unsupported。 */
    emptyKind: { type: String, default: "empty" },
    /** 空状态提示。 */
    emptyText: { type: String, default: "" }
  },
  emits: ["sort", "release", "inspect"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const columns = [
      { key: "process", label: "进程名", sortable: true, width: "27%" },
      { key: "port", label: "端口", sortable: true, width: "7%" },
      { key: "protocol", label: "协议", sortable: true, width: "7%" },
      { key: "address", label: "地址", sortable: false, width: "23%" },
      { key: "pid", label: "PID", sortable: true, width: "7%" },
      { key: "cpu", label: "CPU", sortable: true, width: "7%" },
      { key: "memory", label: "内存", sortable: true, width: "8%" },
      { key: "started", label: "启动时间", sortable: false, width: "9%" },
      { key: "actions", label: "操作", sortable: false, width: "9%" }
    ];
    function sortState(key) {
      return props.sortKey === key ? props.sortDirection : "";
    }
    function onSort(column) {
      if (!column.sortable) return;
      const next = props.sortKey === column.key && props.sortDirection === "asc" ? "desc" : "asc";
      emit("sort", { key: column.key, direction: next });
    }
    function canRelease(entry) {
      return props.canKill && !entry.protected && Number.isInteger(entry.pid) && entry.pid > 0;
    }
    function isKilling(entry) {
      return props.killingPid !== null && entry.pid === props.killingPid;
    }
    function avatarStyle(entry) {
      return { "--hue": hueFromText(entry.processName) };
    }
    function addressLabel(entry) {
      return entry.wildcard ? describeHost(entry.host) : entry.host;
    }
    const emptyTitle = computed(() => {
      if (props.emptyKind === "unsupported") return "宿主缺少端口能力";
      if (props.emptyKind === "no-result") return "没有匹配的端口";
      return "暂时没有监听记录";
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$4, [
        createElementVNode("table", _hoisted_2$4, [
          createElementVNode("colgroup", null, [
            (openBlock(), createElementBlock(Fragment, null, renderList(columns, (column) => {
              return createElementVNode("col", {
                key: column.key,
                style: normalizeStyle({ width: column.width })
              }, null, 4);
            }), 64))
          ]),
          createElementVNode("thead", null, [
            createElementVNode("tr", null, [
              (openBlock(), createElementBlock(Fragment, null, renderList(columns, (column) => {
                return createElementVNode("th", {
                  key: column.key,
                  scope: "col",
                  class: normalizeClass([`col-${column.key}`, { sortable: column.sortable, active: sortState(column.key) }]),
                  "aria-sort": sortState(column.key) === "asc" ? "ascending" : sortState(column.key) === "desc" ? "descending" : void 0,
                  onClick: ($event) => onSort(column)
                }, [
                  createElementVNode("span", _hoisted_4$4, [
                    createTextVNode(toDisplayString(column.label) + " ", 1),
                    column.sortable ? (openBlock(), createElementBlock("span", _hoisted_5$4, toDisplayString(sortState(column.key) === "asc" ? "↑" : sortState(column.key) === "desc" ? "↓" : "↕"), 1)) : createCommentVNode("", true)
                  ])
                ], 10, _hoisted_3$4);
              }), 64))
            ])
          ]),
          __props.entries.length ? (openBlock(), createElementBlock("tbody", _hoisted_6$4, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(__props.entries, (entry) => {
              return openBlock(), createElementBlock("tr", {
                key: entry.key,
                class: normalizeClass({ killing: isKilling(entry) }),
                onDblclick: ($event) => emit("inspect", entry)
              }, [
                createElementVNode("td", _hoisted_8$4, [
                  createElementVNode("div", _hoisted_9$4, [
                    createElementVNode("span", {
                      class: "process-avatar",
                      style: normalizeStyle(avatarStyle(entry)),
                      "aria-hidden": "true"
                    }, toDisplayString((entry.processName || "?").slice(0, 1).toUpperCase()), 5),
                    createElementVNode("span", {
                      class: "process-name",
                      title: entry.command || entry.processName
                    }, toDisplayString(entry.processName), 9, _hoisted_10$4),
                    entry.protected ? (openBlock(), createElementBlock("span", _hoisted_11$4, "系统")) : unref(isDevPort)(entry.port) ? (openBlock(), createElementBlock("span", _hoisted_12$4, "开发")) : createCommentVNode("", true)
                  ])
                ]),
                createElementVNode("td", _hoisted_13$4, [
                  createElementVNode("span", _hoisted_14$3, toDisplayString(entry.port), 1)
                ]),
                createElementVNode("td", _hoisted_15$3, [
                  createElementVNode("span", {
                    class: normalizeClass(["protocol", `protocol-${entry.protocol.toLowerCase()}`])
                  }, toDisplayString(entry.protocol), 3)
                ]),
                createElementVNode("td", _hoisted_16$2, [
                  createElementVNode("span", {
                    class: normalizeClass(["address", { exposed: entry.wildcard }]),
                    title: entry.host
                  }, [
                    entry.wildcard ? (openBlock(), createElementBlock("i", _hoisted_18$2)) : createCommentVNode("", true),
                    createTextVNode(" " + toDisplayString(addressLabel(entry)), 1)
                  ], 10, _hoisted_17$2)
                ]),
                createElementVNode("td", _hoisted_19$2, toDisplayString(entry.pid ?? "—"), 1),
                createElementVNode("td", _hoisted_20$2, toDisplayString(unref(formatPercent)(entry.cpu)), 1),
                createElementVNode("td", _hoisted_21$2, toDisplayString(unref(formatBytes)(entry.memory)), 1),
                createElementVNode("td", _hoisted_22$2, toDisplayString(entry.startedAt ? unref(formatRelative)(entry.startedAt) : "—"), 1),
                createElementVNode("td", _hoisted_23$1, [
                  createElementVNode("button", {
                    type: "button",
                    class: "release-btn",
                    disabled: !canRelease(entry) || isKilling(entry),
                    title: entry.protected ? "受保护的系统进程，不能从插件释放" : canRelease(entry) ? "结束该进程并释放端口" : "当前宿主不支持结束进程",
                    onClick: withModifiers(($event) => emit("release", entry), ["stop"])
                  }, [
                    isKilling(entry) ? (openBlock(), createElementBlock("span", _hoisted_25$1)) : createCommentVNode("", true),
                    createTextVNode(" " + toDisplayString(isKilling(entry) ? "释放中" : "释放"), 1)
                  ], 8, _hoisted_24$1)
                ])
              ], 42, _hoisted_7$4);
            }), 128))
          ])) : createCommentVNode("", true)
        ]),
        !__props.entries.length ? (openBlock(), createElementBlock("div", _hoisted_26$1, [
          _cache[0] || (_cache[0] = createElementVNode("div", {
            class: "empty-icon",
            "aria-hidden": "true"
          }, [
            createElementVNode("svg", {
              viewBox: "0 0 24 24",
              width: "26",
              height: "26",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "1.6"
            }, [
              createElementVNode("path", {
                d: "M4 8h16M4 16h16M8 4v16M16 4v16",
                "stroke-linecap": "round"
              })
            ])
          ], -1)),
          createElementVNode("strong", null, toDisplayString(emptyTitle.value), 1),
          createElementVNode("p", null, toDisplayString(__props.emptyText || (__props.emptyKind === "unsupported" ? "当前宿主未提供端口枚举接口，界面使用演示数据展示。" : "换个关键词，或刷新后再试一次。")), 1)
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
const PortTable = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-50a96a39"]]);
const _hoisted_1$3 = { class: "release-head" };
const _hoisted_2$3 = { class: "release-heading" };
const _hoisted_3$3 = { id: "release-title" };
const _hoisted_4$3 = { class: "release-grid" };
const _hoisted_5$3 = ["title"];
const _hoisted_6$3 = ["title"];
const _hoisted_7$3 = {
  key: 1,
  class: "release-warning release-warning--strong"
};
const _hoisted_8$3 = {
  key: 2,
  class: "release-warning"
};
const _hoisted_9$3 = {
  key: 3,
  class: "release-affected"
};
const _hoisted_10$3 = {
  key: 4,
  class: "release-hint"
};
const _hoisted_11$3 = {
  key: 5,
  class: "release-error",
  role: "alert"
};
const _hoisted_12$3 = { class: "release-actions" };
const _hoisted_13$3 = ["disabled"];
const _hoisted_14$2 = ["disabled"];
const _hoisted_15$2 = {
  key: 0,
  class: "spinner",
  "aria-hidden": "true"
};
const _sfc_main$3 = {
  __name: "ReleaseDialog",
  props: {
    /** 待释放的记录。 */
    entry: { type: Object, required: true },
    /** 同端口的其他监听记录，用于提示会一并消失的服务。 */
    siblings: { type: Array, default: () => [] },
    /** 正在执行释放。 */
    busy: { type: Boolean, default: false },
    /** 最近一次失败信息。 */
    error: { type: String, default: "" }
  },
  emits: ["cancel", "confirm"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const panel = ref(null);
    const isProtected = computed(() => Boolean(props.entry.protected || props.entry.pid === 0));
    const affected = computed(() => {
      const pid = props.entry.pid;
      if (pid === null) return [];
      return props.siblings.filter((item) => item.pid === pid && item.key !== props.entry.key);
    });
    const hue = computed(() => hueFromText(props.entry.processName));
    const portTitle = computed(() => props.entry.port ?? "未知");
    onMounted(async () => {
      var _a;
      await nextTick();
      (_a = panel.value) == null ? void 0 : _a.focus();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "release-mask",
        role: "presentation",
        onMousedown: _cache[2] || (_cache[2] = withModifiers(($event) => !__props.busy && emit("cancel"), ["self"])),
        onKeydown: _cache[3] || (_cache[3] = withKeys(($event) => !__props.busy && emit("cancel"), ["esc"]))
      }, [
        createElementVNode("section", {
          ref_key: "panel",
          ref: panel,
          class: "release-panel",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "release-title",
          tabindex: "-1"
        }, [
          createElementVNode("header", _hoisted_1$3, [
            createElementVNode("div", {
              class: "release-avatar",
              style: normalizeStyle({ "--hue": hue.value }),
              "aria-hidden": "true"
            }, toDisplayString((__props.entry.processName || "?").slice(0, 1).toUpperCase()), 5),
            createElementVNode("div", _hoisted_2$3, [
              createElementVNode("h2", _hoisted_3$3, "释放端口 " + toDisplayString(portTitle.value), 1),
              createElementVNode("p", null, toDisplayString(__props.entry.protocol) + " · " + toDisplayString(unref(describeHost)(__props.entry.host)), 1)
            ])
          ]),
          createElementVNode("dl", _hoisted_4$3, [
            createElementVNode("div", null, [
              _cache[4] || (_cache[4] = createElementVNode("dt", null, "进程", -1)),
              createElementVNode("dd", {
                title: __props.entry.processName
              }, toDisplayString(__props.entry.processName), 9, _hoisted_5$3)
            ]),
            createElementVNode("div", null, [
              _cache[5] || (_cache[5] = createElementVNode("dt", null, "PID", -1)),
              createElementVNode("dd", null, toDisplayString(__props.entry.pid ?? "—"), 1)
            ]),
            createElementVNode("div", null, [
              _cache[6] || (_cache[6] = createElementVNode("dt", null, "CPU", -1)),
              createElementVNode("dd", null, toDisplayString(unref(formatPercent)(__props.entry.cpu)), 1)
            ]),
            createElementVNode("div", null, [
              _cache[7] || (_cache[7] = createElementVNode("dt", null, "内存", -1)),
              createElementVNode("dd", null, toDisplayString(unref(formatBytes)(__props.entry.memory)), 1)
            ])
          ]),
          __props.entry.command ? (openBlock(), createElementBlock("p", {
            key: 0,
            class: "release-path",
            title: __props.entry.command
          }, toDisplayString(__props.entry.command), 9, _hoisted_6$3)) : createCommentVNode("", true),
          isProtected.value ? (openBlock(), createElementBlock("p", _hoisted_7$3, " 这是系统进程或受保护进程，结束它可能导致系统功能异常，插件不允许释放，请在系统服务中处理。 ")) : (openBlock(), createElementBlock("p", _hoisted_8$3, " 结束进程会让它正在处理的所有连接立即中断，未保存的数据可能丢失。请确认该进程可以重启。 ")),
          affected.value.length ? (openBlock(), createElementBlock("p", _hoisted_9$3, [
            _cache[8] || (_cache[8] = createTextVNode(" 该进程还占用了 ", -1)),
            createElementVNode("strong", null, toDisplayString(affected.value.map((item) => `${item.port}/${item.protocol}`).join("、")), 1),
            _cache[9] || (_cache[9] = createTextVNode(" ，一并释放。 ", -1))
          ])) : createCommentVNode("", true),
          unref(isDevPort)(__props.entry.port) ? (openBlock(), createElementBlock("p", _hoisted_10$3, toDisplayString(__props.entry.port) + " 是常见开发端口，若是你的本地开发服务，下次启动前可以换一个端口。 ", 1)) : createCommentVNode("", true),
          __props.error ? (openBlock(), createElementBlock("p", _hoisted_11$3, toDisplayString(__props.error), 1)) : createCommentVNode("", true),
          createElementVNode("div", _hoisted_12$3, [
            createElementVNode("button", {
              type: "button",
              class: "btn btn-ghost",
              disabled: __props.busy,
              onClick: _cache[0] || (_cache[0] = ($event) => emit("cancel"))
            }, toDisplayString(isProtected.value ? "知道了" : "取消"), 9, _hoisted_13$3),
            !isProtected.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "btn btn-danger",
              disabled: __props.busy,
              onClick: _cache[1] || (_cache[1] = ($event) => emit("confirm", { force: true }))
            }, [
              __props.busy ? (openBlock(), createElementBlock("span", _hoisted_15$2)) : createCommentVNode("", true),
              createTextVNode(" " + toDisplayString(__props.busy ? "正在结束…" : "结束进程并释放"), 1)
            ], 8, _hoisted_14$2)) : createCommentVNode("", true)
          ])
        ], 512)
      ], 32);
    };
  }
};
const ReleaseDialog = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-6e7874ad"]]);
const CALL_TIMEOUT_MS = 15e3;
class PortApiError extends Error {
  constructor(message, code = "failed") {
    super(message);
    this.name = "PortApiError";
    this.code = code;
  }
}
const ERROR_TEXT = {
  unsupported: "当前宿主版本不支持该端口能力",
  "not-supported": "当前宿主版本不支持该端口能力",
  denied: "权限不足，宿主拒绝执行",
  "permission-denied": "权限不足，宿主拒绝执行",
  elevated: "需要管理员权限才能执行",
  "elevated-required": "需要管理员权限才能执行，请以管理员身份运行 ToolZen",
  "not-found": "进程不存在或已经退出",
  notfound: "进程不存在或已经退出",
  protected: "这是受保护的系统进程，不能结束",
  invalid: "请求参数无效",
  timeout: "宿主响应超时，请稍后重试",
  failed: "操作失败"
};
function describeError(error) {
  if (!error) return "操作失败";
  if (error.code && ERROR_TEXT[error.code]) {
    const base = ERROR_TEXT[error.code];
    if (error.message && !base.includes(error.message)) return `${base}（${error.message}）`;
    return base;
  }
  return error.message || String(error);
}
function withTimeout(promise, label, timeoutMs = CALL_TIMEOUT_MS) {
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new PortApiError(`${label}超时，宿主 ${Math.round(timeoutMs / 1e3)} 秒内没有响应`, "timeout"));
    }, timeoutMs);
  });
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}
function hasCapability(api, name) {
  if (!api || typeof api.hasCapability !== "function") return false;
  try {
    return Boolean(api.hasCapability(name));
  } catch {
    return false;
  }
}
function resolvePortMethods(api) {
  if (!api) return { list: null, kill: null };
  const list = pickFunction(api, ["ports.list", "listPorts", "system.listPorts"]);
  const kill = pickFunction(api, ["ports.kill", "killProcess", "system.killProcess"]);
  return { list, kill };
}
function pickFunction(api, paths) {
  for (const path of paths) {
    const parts = path.split(".");
    let owner = null;
    let current = api;
    for (const part of parts) {
      if (current === null || current === void 0) break;
      owner = current;
      current = current[part];
    }
    if (typeof current === "function") return current.bind(owner);
  }
  return null;
}
function getPortSupport(api) {
  const { list, kill } = resolvePortMethods(api);
  return {
    list: Boolean(list),
    kill: Boolean(kill),
    declaredList: hasCapability(api, "ports:list"),
    declaredKill: hasCapability(api, "ports:kill")
  };
}
async function listPorts(api) {
  const { list } = resolvePortMethods(api);
  if (!list) {
    throw new PortApiError(
      "宿主尚未开放端口枚举能力。插件需要 api.ports.list()，详见 README 的能力清单。",
      "unsupported"
    );
  }
  let result;
  try {
    result = await withTimeout(list(), "读取端口列表");
  } catch (error) {
    if (error instanceof PortApiError) throw error;
    throw new PortApiError(describeError(error), (error == null ? void 0 : error.code) || "failed");
  }
  if (result && result.ok === false) {
    throw new PortApiError(result.message || describeError(result), result.code || "failed");
  }
  const records = Array.isArray(result) ? result : (result == null ? void 0 : result.ports) || (result == null ? void 0 : result.entries) || (result == null ? void 0 : result.data) || (result == null ? void 0 : result.list) || null;
  if (!Array.isArray(records)) {
    throw new PortApiError("宿主返回的端口数据格式不正确，需要数组或 { ok, ports } 结构", "invalid");
  }
  return normalizeEntries(records);
}
async function killPortProcess(api, entry, options = {}) {
  const { kill } = resolvePortMethods(api);
  if (!kill) {
    throw new PortApiError(
      "宿主尚未开放结束进程能力。插件需要 api.ports.kill()，详见 README 的能力清单。",
      "unsupported"
    );
  }
  if (!entry || !Number.isInteger(entry.pid) || entry.pid <= 0) {
    throw new PortApiError("没有可结束的进程号", "invalid");
  }
  const request = {
    pid: entry.pid,
    port: entry.port,
    protocol: entry.protocol,
    force: Boolean(options.force),
    confirmed: true
  };
  let result;
  try {
    result = await withTimeout(kill(request), "结束进程");
  } catch (error) {
    if (error instanceof PortApiError) throw error;
    throw new PortApiError(describeError(error), (error == null ? void 0 : error.code) || "failed");
  }
  if (result === false) {
    throw new PortApiError("宿主未能结束该进程，可能是权限不足或进程已退出", "failed");
  }
  if (result && typeof result === "object" && result.ok === false) {
    throw new PortApiError(result.message || describeError(result), result.code || "failed");
  }
  return {
    ok: true,
    message: result && typeof result === "object" && result.message || "进程已结束，端口已释放",
    code: result && typeof result === "object" && result.code || "ok"
  };
}
function getPlatform(api) {
  if (api && typeof api.getPlatform === "function") {
    try {
      return String(api.getPlatform() || "");
    } catch {
      return "";
    }
  }
  if (typeof navigator !== "undefined" && /Win/i.test(navigator.userAgent)) return "win32";
  if (typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent)) return "darwin";
  return "linux";
}
function isAiAvailable(api) {
  if (!api || typeof api.ai !== "function") return false;
  if (typeof api.hasCapability === "function" && !hasCapability(api, "ai:chat")) return false;
  return true;
}
function createAiRequest(api, messages, onDelta) {
  if (!isAiAvailable(api)) {
    throw new PortApiError("宿主未开放 AI 能力（ai:chat），无法进行智能分析", "unsupported");
  }
  let deltaCount = 0;
  const call = api.ai(
    { messages, stream: true, reasoningEffort: "low" },
    (chunk) => {
      const delta = String((chunk == null ? void 0 : chunk.delta) || "");
      if (!delta) return;
      deltaCount += delta.length;
      onDelta(delta);
    }
  );
  return {
    promise: call,
    abort: () => {
      var _a;
      try {
        (_a = call == null ? void 0 : call.abort) == null ? void 0 : _a.call(call);
      } catch {
      }
    },
    get length() {
      return deltaCount;
    }
  };
}
function watchTheme(api, onChange) {
  if (!api || typeof api.onThemeChange !== "function") return () => {
  };
  const off = api.onThemeChange((theme) => onChange(theme === "dark"));
  return typeof off === "function" ? off : () => {
  };
}
function isDark(api) {
  if (!api || typeof api.isDarkColors !== "function") return false;
  try {
    return Boolean(api.isDarkColors());
  } catch {
    return false;
  }
}
async function setWindowHeight(api, height, minimumHeight) {
  if (!api || typeof api.setExpendHeight !== "function") return;
  try {
    const type = typeof api.getWindowType === "function" ? api.getWindowType() : "main";
    if (type !== "main") return;
    await api.setExpendHeight(height, { minimumHeight, animate: false });
  } catch {
  }
}
function setSubtitle(api, text) {
  if (!api || typeof api.setSubtitle !== "function") return;
  try {
    api.setSubtitle(text);
  } catch {
  }
}
async function copyText(api, text) {
  if (api && typeof api.copyText === "function") {
    try {
      const ok = await api.copyText(String(text));
      if (ok !== false) return true;
    } catch {
    }
  }
  try {
    await navigator.clipboard.writeText(String(text));
    return true;
  } catch {
    return false;
  }
}
async function openPath(api, path) {
  if (!api || typeof api.shellOpenPath !== "function" || !path) return false;
  try {
    return Boolean(await api.shellOpenPath(path));
  } catch {
    return false;
  }
}
async function getFileIcon(api, path, size = 32) {
  if (!api || typeof api.getFileIcon !== "function" || !path) return "";
  try {
    return String(await api.getFileIcon(path, size) || "");
  } catch {
    return "";
  }
}
function dirname(path) {
  const text = String(path || "");
  const index = Math.max(text.lastIndexOf("\\"), text.lastIndexOf("/"));
  return index > 0 ? text.slice(0, index) : "";
}
function readPreferences(api) {
  if (!api || !api.db || typeof api.db.get !== "function") return null;
  try {
    const value = api.db.get("preferences");
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}
function writePreferences(api, value) {
  if (!api || !api.db || typeof api.db.put !== "function") return;
  try {
    api.db.put("preferences", value);
  } catch {
  }
}
function createDemoEntries() {
  const now = Date.now();
  const rows = [
    { pid: 4, name: "System", port: 445, protocol: "TCP", host: "0.0.0.0", cpu: 0, mem: 188 * 1024, start: 3 * 864e5, command: "C:\\Windows\\System32\\ntoskrnl.exe", protected: true },
    { pid: 1164, name: "svchost.exe", port: 135, protocol: "TCP", host: "0.0.0.0", cpu: 0.1, mem: 18.6 * 1024 ** 2, start: 3 * 864e5, command: "C:\\Windows\\System32\\svchost.exe -k RPCSS", protected: true },
    { pid: 20984, name: "node.exe", port: 5173, protocol: "TCP", host: "0.0.0.0", cpu: 1.8, mem: 246.4 * 1024 ** 2, start: 42 * 6e4, command: "C:\\Program Files\\nodejs\\node.exe D:\\work\\toolzen\\node_modules\\vite\\bin\\vite.js" },
    { pid: 20984, name: "node.exe", port: 9229, protocol: "TCP", host: "127.0.0.1", cpu: 1.8, mem: 246.4 * 1024 ** 2, start: 42 * 6e4, command: "C:\\Program Files\\nodejs\\node.exe --inspect D:\\work\\toolzen\\dev-server.js" },
    { pid: 10232, name: "node.exe", port: 3e3, protocol: "TCP", host: "127.0.0.1", cpu: 0.4, mem: 88.1 * 1024 ** 2, start: 2 * 36e5, command: "C:\\Program Files\\nodejs\\node.exe D:\\work\\api\\server.js" },
    { pid: 15208, name: "Code.exe", port: 8080, protocol: "TCP", host: "127.0.0.1", cpu: 4.6, mem: 512.7 * 1024 ** 2, start: 5 * 36e5, command: "C:\\Users\\dev\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe" },
    { pid: 7712, name: "redis-server.exe", port: 6379, protocol: "TCP", host: "0.0.0.0", cpu: 0.2, mem: 12.3 * 1024 ** 2, start: 26 * 36e5, command: "D:\\tools\\redis\\redis-server.exe redis.windows.conf" },
    { pid: 8736, name: "mysqld.exe", port: 3306, protocol: "TCP", host: "0.0.0.0", cpu: 0.7, mem: 386.2 * 1024 ** 2, start: 2 * 864e5, command: "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqld.exe" },
    { pid: 11440, name: "postgres.exe", port: 5432, protocol: "TCP", host: "127.0.0.1", cpu: 0.3, mem: 42.8 * 1024 ** 2, start: 3 * 864e5, command: "C:\\Program Files\\PostgreSQL\\16\\bin\\postgres.exe" },
    { pid: 18804, name: "javaw.exe", port: 8081, protocol: "TCP", host: "0.0.0.0", cpu: 2.1, mem: 712.5 * 1024 ** 2, start: 8 * 36e5, command: "C:\\Program Files\\Java\\jdk-21\\bin\\javaw.exe -jar D:\\work\\gateway.jar" },
    { pid: 23112, name: "python.exe", port: 8e3, protocol: "TCP", host: "0.0.0.0", cpu: 0.9, mem: 61.4 * 1024 ** 2, start: 15 * 6e4, command: "C:\\Python312\\python.exe -m http.server 8000" },
    { pid: 16560, name: "Docker Desktop.exe", port: 2375, protocol: "TCP", host: "127.0.0.1", cpu: 0.5, mem: 154.2 * 1024 ** 2, start: 4 * 36e5, command: "C:\\Program Files\\Docker\\Docker\\Docker Desktop.exe" },
    { pid: 3160, name: "chrome.exe", port: 5353, protocol: "UDP", host: "0.0.0.0", cpu: 0.1, mem: 92.6 * 1024 ** 2, start: 6 * 36e5, command: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" },
    { pid: 688, name: "sshd.exe", port: 22, protocol: "TCP", host: "0.0.0.0", cpu: 0, mem: 8.4 * 1024 ** 2, start: 9 * 864e5, command: "C:\\Windows\\System32\\OpenSSH\\sshd.exe" },
    { pid: 12876, name: "nginx.exe", port: 80, protocol: "TCP", host: "0.0.0.0", cpu: 0.2, mem: 7.9 * 1024 ** 2, start: 9 * 864e5, command: "D:\\tools\\nginx\\nginx.exe" },
    { pid: 24300, name: "WeChat.exe", port: 49664, protocol: "TCP", host: "127.0.0.1", cpu: 0.4, mem: 246.1 * 1024 ** 2, start: 7 * 36e5, command: "C:\\Program Files\\Tencent\\WeChat\\WeChat.exe" },
    { pid: 4800, name: "explorer.exe", port: 5040, protocol: "TCP", host: "127.0.0.1", cpu: 0.3, mem: 118.3 * 1024 ** 2, start: 3 * 864e5, command: "C:\\Windows\\explorer.exe" },
    { pid: 16324, name: "mDNSResponder.exe", port: 5353, protocol: "UDP", host: "::", cpu: 0, mem: 5.2 * 1024 ** 2, start: 9 * 864e5, command: "C:\\Windows\\System32\\mDNSResponder.exe" }
  ];
  return normalizeEntries(rows.map((row) => ({
    pid: row.pid,
    name: row.name,
    port: row.port,
    protocol: row.protocol,
    host: row.host,
    cpu: row.cpu,
    memoryBytes: row.mem,
    startedAt: now - row.start,
    command: row.command,
    protected: row.protected
  })));
}
const SYSTEM_PROMPT = `你是桌面端口排查助手，运行在 ToolZen 的「端口释放大师」插件中。
用户会给你一份本机正在监听的端口列表（JSON）。请：
1. 先用一到两句话概括整体情况。
2. 按风险从高到低列出值得注意的条目，说明端口、进程、监听范围与风险原因。
3. 给出可以执行的处理建议，例如释放端口、改成只监听 127.0.0.1、改用其他端口。
4. 不要编造列表里不存在的进程、端口或文件路径。
5. 使用简体中文，条目式输出，总长度控制在 350 字以内。
如果列表为空或没有明显风险，直接说明「当前端口没有发现明显风险」。`;
function describeRow(row) {
  const parts = [`端口 ${row.port}/${row.protocol}`];
  if (row.process) parts.push(`进程 ${row.process}`);
  if (row.pid !== null && row.pid !== void 0) parts.push(`PID ${row.pid}`);
  parts.push(`监听 ${row.address}`);
  if (row.cpu !== null && row.cpu !== void 0) parts.push(`CPU ${formatPercent(row.cpu)}`);
  if (row.memory !== null && row.memory !== void 0) parts.push(`内存 ${formatBytes(row.memory)}`);
  if (row.devPort) parts.push("常见开发端口");
  if (row.exposed) parts.push("对所有网卡开放");
  if (row.command) parts.push(`路径 ${truncate(row.command, 120)}`);
  return parts.join(" · ");
}
function buildAnalysisPrompt(entries, context = {}) {
  const findings = localFindings(entries);
  const rows = buildAnalysisRows(entries);
  const lines = [];
  lines.push(`当前共 ${entries.length} 条监听记录，关键词${context.keyword ? `「${context.keyword}」` : "未设置"}。`);
  if (findings.length) {
    lines.push("本地规则命中的风险：");
    for (const finding of findings) {
      lines.push(`- [${finding.level}] ${finding.title}：${finding.detail}（端口 ${finding.ports.join("、")}）`);
    }
  } else {
    lines.push("本地规则未命中风险。");
  }
  lines.push("端口列表：");
  for (const row of rows) lines.push(`- ${describeRow(row)}`);
  if (entries.length > rows.length) lines.push(`（列表过长，仅提供前 ${rows.length} 条）`);
  return lines.join("\n");
}
function analyzePorts(api, entries, context = {}) {
  if (!isAiAvailable(api)) {
    const error = new Error("宿主未开放 AI 能力（ai:chat），无法进行智能分析");
    error.code = "unsupported";
    return {
      promise: Promise.reject(error),
      abort: () => {
      }
    };
  }
  const prompt = buildAnalysisPrompt(entries, { keyword: context.keyword });
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: truncate(prompt, 24e3) }
  ];
  const request = createAiRequest(api, messages, context.onDelta || (() => {
  }));
  return {
    promise: request.promise.then((result) => ({
      content: String((result == null ? void 0 : result.content) || "").trim(),
      model: (result == null ? void 0 : result.model) || "",
      rounds: (result == null ? void 0 : result.rounds) || 0,
      request
    })),
    abort: request.abort
  };
}
function describeAnalysisError(error) {
  if (!error) return "分析失败";
  if (error.code === "AbortError" || error.name === "AbortError") return "分析已取消";
  if (error.code === "unsupported") return error.message;
  return describeError(error);
}
const _hoisted_1$2 = {
  class: "ai-panel",
  role: "dialog",
  "aria-modal": "true",
  "aria-labelledby": "ai-title"
};
const _hoisted_2$2 = { class: "ai-head" };
const _hoisted_3$2 = { class: "ai-title" };
const _hoisted_4$2 = { class: "ai-body" };
const _hoisted_5$2 = {
  key: 0,
  class: "risk-block"
};
const _hoisted_6$2 = { class: "risk-ports" };
const _hoisted_7$2 = { class: "answer-block" };
const _hoisted_8$2 = {
  key: 0,
  class: "typing"
};
const _hoisted_9$2 = {
  key: 0,
  class: "ai-error",
  role: "alert"
};
const _hoisted_10$2 = {
  key: 1,
  class: "ai-loading"
};
const _hoisted_11$2 = {
  key: 2,
  class: "ai-empty"
};
const _hoisted_12$2 = { class: "ai-actions" };
const _hoisted_13$2 = ["disabled"];
const _sfc_main$2 = {
  __name: "AiDialog",
  props: {
    /** 宿主 API。 */
    api: { type: Object, default: null },
    /** 参与分析的条目。 */
    entries: { type: Array, default: () => [] },
    /** 当前搜索关键词，一并交给模型。 */
    keyword: { type: String, default: "" },
    /** 本地规则命中的问题。 */
    findings: { type: Array, default: () => [] },
    /** 是否支持 AI。 */
    available: { type: Boolean, default: true }
  },
  emits: ["close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const answer = ref("");
    const status = ref("idle");
    const errorText = ref("");
    const copied = ref(false);
    const output = ref(null);
    let request = null;
    let copyTimer = null;
    const running = computed(() => status.value === "running");
    const done = computed(() => status.value === "done" && Boolean(answer.value.trim()));
    const riskRows = computed(() => {
      return props.findings.map((finding) => ({
        ...finding,
        portText: [...new Set(finding.ports)].sort((a, b) => a - b).join("、")
      }));
    });
    async function start() {
      if (running.value) return;
      answer.value = "";
      errorText.value = "";
      copied.value = false;
      status.value = "running";
      if (!props.available) {
        status.value = "error";
        errorText.value = "宿主未开放 AI 能力（ai:chat），当前只能查看下方本地规则分析。";
        return;
      }
      request = analyzePorts(props.api, props.entries, {
        keyword: props.keyword,
        onDelta: (delta) => {
          answer.value += delta;
          scrollToBottom();
        }
      });
      try {
        const result = await request.promise;
        answer.value = result.content || answer.value;
        status.value = "done";
      } catch (error) {
        if ((error == null ? void 0 : error.name) === "AbortError" || (error == null ? void 0 : error.code) === "AbortError") {
          status.value = answer.value ? "done" : "idle";
          return;
        }
        status.value = "error";
        errorText.value = describeAnalysisError(error);
      } finally {
        request = null;
      }
    }
    function stop() {
      request == null ? void 0 : request.abort();
    }
    async function copyAnswer() {
      if (!answer.value) return;
      const ok = await copyText(props.api, answer.value);
      copied.value = ok;
      if (!ok) return;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copied.value = false;
      }, 1600);
    }
    function scrollToBottom() {
      nextTick(() => {
        const element = output.value;
        if (element) element.scrollTop = element.scrollHeight;
      });
    }
    function onKeydown(event) {
      if (event.key === "Escape") {
        stop();
        emit("close");
      }
    }
    onMounted(() => {
      window.addEventListener("keydown", onKeydown);
      start();
    });
    onBeforeUnmount(() => {
      window.removeEventListener("keydown", onKeydown);
      if (copyTimer) clearTimeout(copyTimer);
      request == null ? void 0 : request.abort();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "ai-mask",
        role: "presentation",
        onMousedown: _cache[2] || (_cache[2] = withModifiers(($event) => emit("close"), ["self"]))
      }, [
        createElementVNode("section", _hoisted_1$2, [
          createElementVNode("header", _hoisted_2$2, [
            createElementVNode("div", _hoisted_3$2, [
              _cache[4] || (_cache[4] = createElementVNode("span", {
                class: "ai-mark",
                "aria-hidden": "true"
              }, "AI", -1)),
              createElementVNode("div", null, [
                _cache[3] || (_cache[3] = createElementVNode("h2", { id: "ai-title" }, "端口智能分析", -1)),
                createElementVNode("p", null, "基于当前 " + toDisplayString(__props.entries.length) + " 条监听记录给出风险与处理建议", 1)
              ])
            ]),
            createElementVNode("button", {
              type: "button",
              class: "ai-close",
              "aria-label": "关闭",
              onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
            }, "×")
          ]),
          createElementVNode("div", _hoisted_4$2, [
            riskRows.value.length ? (openBlock(), createElementBlock("section", _hoisted_5$2, [
              _cache[6] || (_cache[6] = createElementVNode("h3", null, "本地规则命中", -1)),
              createElementVNode("ul", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(riskRows.value, (row) => {
                  return openBlock(), createElementBlock("li", {
                    key: row.id,
                    class: normalizeClass(`level-${row.level}`)
                  }, [
                    _cache[5] || (_cache[5] = createElementVNode("span", {
                      class: "risk-dot",
                      "aria-hidden": "true"
                    }, null, -1)),
                    createElementVNode("div", null, [
                      createElementVNode("strong", null, toDisplayString(row.title), 1),
                      createElementVNode("span", _hoisted_6$2, toDisplayString(row.portText), 1),
                      createElementVNode("p", null, toDisplayString(row.detail), 1)
                    ])
                  ], 2);
                }), 128))
              ])
            ])) : createCommentVNode("", true),
            createElementVNode("section", _hoisted_7$2, [
              createElementVNode("h3", null, [
                _cache[8] || (_cache[8] = createTextVNode(" AI 建议 ", -1)),
                running.value ? (openBlock(), createElementBlock("span", _hoisted_8$2, [..._cache[7] || (_cache[7] = [
                  createElementVNode("i", null, null, -1),
                  createElementVNode("i", null, null, -1),
                  createElementVNode("i", null, null, -1)
                ])])) : createCommentVNode("", true)
              ]),
              status.value === "error" ? (openBlock(), createElementBlock("div", _hoisted_9$2, toDisplayString(errorText.value), 1)) : !answer.value && running.value ? (openBlock(), createElementBlock("div", _hoisted_10$2, " 正在整理端口列表并请求模型… ")) : !answer.value ? (openBlock(), createElementBlock("div", _hoisted_11$2, "还没有分析结果。")) : (openBlock(), createElementBlock("div", {
                key: 3,
                ref_key: "output",
                ref: output,
                class: "ai-answer"
              }, toDisplayString(answer.value), 513))
            ]),
            _cache[9] || (_cache[9] = createElementVNode("p", { class: "ai-disclaimer" }, "分析由 AI 生成，结束进程前请自行确认目标进程可以安全重启。", -1))
          ]),
          createElementVNode("footer", _hoisted_12$2, [
            running.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "btn btn-ghost",
              onClick: stop
            }, "停止")) : (openBlock(), createElementBlock("button", {
              key: 1,
              type: "button",
              class: "btn btn-ghost",
              onClick: start
            }, "重新分析")),
            createElementVNode("button", {
              type: "button",
              class: "btn btn-ghost",
              disabled: !answer.value,
              onClick: copyAnswer
            }, toDisplayString(copied.value ? "已复制" : "复制结果"), 9, _hoisted_13$2),
            createElementVNode("button", {
              type: "button",
              class: "btn btn-primary",
              onClick: _cache[1] || (_cache[1] = ($event) => emit("close"))
            }, toDisplayString(done.value ? "完成" : "关闭"), 1)
          ])
        ])
      ], 32);
    };
  }
};
const AiDialog = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-11e39b47"]]);
const _hoisted_1$1 = {
  class: "drawer",
  role: "dialog",
  "aria-modal": "false",
  "aria-label": "端口详情"
};
const _hoisted_2$1 = { class: "drawer-head" };
const _hoisted_3$1 = ["src"];
const _hoisted_4$1 = { class: "drawer-title" };
const _hoisted_5$1 = ["title"];
const _hoisted_6$1 = { class: "drawer-body" };
const _hoisted_7$1 = { class: "facts" };
const _hoisted_8$1 = { class: "mono" };
const _hoisted_9$1 = ["title"];
const _hoisted_10$1 = { class: "block" };
const _hoisted_11$1 = {
  key: 0,
  class: "command"
};
const _hoisted_12$1 = {
  key: 1,
  class: "muted"
};
const _hoisted_13$1 = {
  key: 2,
  class: "block-actions"
};
const _hoisted_14$1 = {
  key: 0,
  class: "block"
};
const _hoisted_15$1 = { class: "sibling-list" };
const _hoisted_16$1 = { class: "mono" };
const _hoisted_17$1 = ["title"];
const _hoisted_18$1 = {
  key: 0,
  class: "sibling-tag"
};
const _hoisted_19$1 = {
  key: 1,
  class: "notice notice-warning"
};
const _hoisted_20$1 = {
  key: 2,
  class: "notice"
};
const _hoisted_21$1 = { class: "drawer-actions" };
const _hoisted_22$1 = ["disabled"];
const _sfc_main$1 = {
  __name: "DetailDrawer",
  props: {
    /** 要展示的记录。 */
    entry: { type: Object, required: true },
    /** 同一进程的其他监听记录。 */
    processEntries: { type: Array, default: () => [] },
    /** 宿主 API。 */
    api: { type: Object, default: null },
    /** 是否支持结束进程。 */
    canKill: { type: Boolean, default: false }
  },
  emits: ["release", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const icon = ref("");
    const iconLoading = ref(false);
    const revealState = ref("");
    let revealTimer = null;
    const hue = computed(() => hueFromText(props.entry.processName));
    const hasCommand = computed(() => Boolean(props.entry.command));
    const commandDir = computed(() => dirname(props.entry.command));
    async function loadIcon() {
      if (icon.value || iconLoading.value || !props.entry.command) return;
      iconLoading.value = true;
      try {
        icon.value = await getFileIcon(props.api, props.entry.command, 48);
      } finally {
        iconLoading.value = false;
      }
    }
    async function reveal() {
      const directory = commandDir.value;
      if (!directory) return;
      revealState.value = "opening";
      const ok = await openPath(props.api, directory);
      revealState.value = ok ? "done" : "failed";
      if (revealTimer) clearTimeout(revealTimer);
      revealTimer = setTimeout(() => {
        revealState.value = "";
      }, 2400);
    }
    const canRelease = computed(() => {
      return props.canKill && !props.entry.protected && Number.isInteger(props.entry.pid) && props.entry.pid > 0;
    });
    onBeforeUnmount(() => {
      if (revealTimer) clearTimeout(revealTimer);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("aside", _hoisted_1$1, [
        createElementVNode("header", _hoisted_2$1, [
          createElementVNode("span", {
            class: "drawer-avatar",
            style: normalizeStyle({ "--hue": hue.value }),
            "aria-hidden": "true"
          }, [
            icon.value ? (openBlock(), createElementBlock("img", {
              key: 0,
              src: icon.value,
              alt: "",
              onLoad: _cache[0] || (_cache[0] = ($event) => icon.value = icon.value)
            }, null, 40, _hoisted_3$1)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              createTextVNode(toDisplayString((__props.entry.processName || "?").slice(0, 1).toUpperCase()), 1)
            ], 64))
          ], 4),
          createElementVNode("div", _hoisted_4$1, [
            createElementVNode("h2", {
              title: __props.entry.processName
            }, toDisplayString(__props.entry.processName), 9, _hoisted_5$1),
            createElementVNode("p", null, "PID " + toDisplayString(__props.entry.pid ?? "未知"), 1)
          ]),
          createElementVNode("button", {
            type: "button",
            class: "drawer-close",
            "aria-label": "关闭详情",
            onClick: _cache[1] || (_cache[1] = ($event) => emit("close"))
          }, "×")
        ]),
        createElementVNode("div", _hoisted_6$1, [
          createElementVNode("dl", _hoisted_7$1, [
            createElementVNode("div", null, [
              _cache[4] || (_cache[4] = createElementVNode("dt", null, "端口", -1)),
              createElementVNode("dd", _hoisted_8$1, toDisplayString(__props.entry.port), 1)
            ]),
            createElementVNode("div", null, [
              _cache[5] || (_cache[5] = createElementVNode("dt", null, "协议", -1)),
              createElementVNode("dd", null, toDisplayString(__props.entry.protocol), 1)
            ]),
            createElementVNode("div", null, [
              _cache[6] || (_cache[6] = createElementVNode("dt", null, "监听地址", -1)),
              createElementVNode("dd", {
                class: "mono",
                title: __props.entry.host
              }, toDisplayString(__props.entry.host), 9, _hoisted_9$1)
            ]),
            createElementVNode("div", null, [
              _cache[7] || (_cache[7] = createElementVNode("dt", null, "访问范围", -1)),
              createElementVNode("dd", {
                class: normalizeClass({ warning: __props.entry.wildcard })
              }, toDisplayString(unref(describeHost)(__props.entry.host)), 3)
            ]),
            createElementVNode("div", null, [
              _cache[8] || (_cache[8] = createElementVNode("dt", null, "CPU", -1)),
              createElementVNode("dd", null, toDisplayString(unref(formatPercent)(__props.entry.cpu)), 1)
            ]),
            createElementVNode("div", null, [
              _cache[9] || (_cache[9] = createElementVNode("dt", null, "内存", -1)),
              createElementVNode("dd", null, toDisplayString(unref(formatBytes)(__props.entry.memory)), 1)
            ]),
            createElementVNode("div", null, [
              _cache[10] || (_cache[10] = createElementVNode("dt", null, "启动时间", -1)),
              createElementVNode("dd", null, toDisplayString(__props.entry.startedAt ? `${unref(formatClock)(__props.entry.startedAt)} · ${unref(formatRelative)(__props.entry.startedAt)}` : "—"), 1)
            ]),
            createElementVNode("div", null, [
              _cache[11] || (_cache[11] = createElementVNode("dt", null, "状态", -1)),
              createElementVNode("dd", null, toDisplayString(__props.entry.status || (__props.entry.protected ? "系统进程" : "运行中")), 1)
            ])
          ]),
          createElementVNode("section", _hoisted_10$1, [
            _cache[12] || (_cache[12] = createElementVNode("h3", null, "程序路径", -1)),
            hasCommand.value ? (openBlock(), createElementBlock("p", _hoisted_11$1, toDisplayString(__props.entry.command), 1)) : (openBlock(), createElementBlock("p", _hoisted_12$1, "宿主没有返回可执行文件路径。")),
            hasCommand.value ? (openBlock(), createElementBlock("div", _hoisted_13$1, [
              createElementVNode("button", {
                type: "button",
                class: "link-btn",
                onClick: loadIcon
              }, toDisplayString(iconLoading.value ? "读取图标…" : icon.value ? "已读取图标" : "读取文件图标"), 1),
              commandDir.value ? (openBlock(), createElementBlock("button", {
                key: 0,
                type: "button",
                class: "link-btn",
                onClick: reveal
              }, toDisplayString(revealState.value === "opening" ? "正在打开…" : revealState.value === "failed" ? "打开失败" : revealState.value === "done" ? "已打开" : "打开所在目录"), 1)) : createCommentVNode("", true)
            ])) : createCommentVNode("", true)
          ]),
          __props.processEntries.length ? (openBlock(), createElementBlock("section", _hoisted_14$1, [
            _cache[13] || (_cache[13] = createElementVNode("h3", null, "该进程的其他监听", -1)),
            createElementVNode("ul", _hoisted_15$1, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(__props.processEntries, (item) => {
                return openBlock(), createElementBlock("li", {
                  key: item.key
                }, [
                  createElementVNode("span", _hoisted_16$1, toDisplayString(item.port) + "/" + toDisplayString(item.protocol), 1),
                  createElementVNode("span", {
                    class: "sibling-host",
                    title: item.host
                  }, toDisplayString(item.host), 9, _hoisted_17$1),
                  unref(isDevPort)(item.port) ? (openBlock(), createElementBlock("span", _hoisted_18$1, "开发端口")) : createCommentVNode("", true)
                ]);
              }), 128))
            ])
          ])) : createCommentVNode("", true),
          __props.entry.protected ? (openBlock(), createElementBlock("p", _hoisted_19$1, " 系统进程受保护，释放可能导致系统异常，插件不允许直接结束。 ")) : !__props.canKill ? (openBlock(), createElementBlock("p", _hoisted_20$1, " 当前宿主未开放结束进程能力，只能查看端口信息。 ")) : createCommentVNode("", true)
        ]),
        createElementVNode("footer", _hoisted_21$1, [
          createElementVNode("button", {
            type: "button",
            class: "btn btn-ghost",
            onClick: _cache[2] || (_cache[2] = ($event) => emit("close"))
          }, "关闭"),
          createElementVNode("button", {
            type: "button",
            class: "btn btn-danger",
            disabled: !canRelease.value,
            onClick: _cache[3] || (_cache[3] = ($event) => emit("release", __props.entry))
          }, " 释放该端口 ", 8, _hoisted_22$1)
        ])
      ]);
    };
  }
};
const DetailDrawer = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-433bf30d"]]);
const _hoisted_1 = ["data-theme"];
const _hoisted_2 = { class: "pl-header" };
const _hoisted_3 = { class: "header-actions" };
const _hoisted_4 = ["disabled", "title"];
const _hoisted_5 = {
  class: "stats",
  "aria-label": "端口概览"
};
const _hoisted_6 = { class: "stat" };
const _hoisted_7 = { class: "stat" };
const _hoisted_8 = { class: "stat" };
const _hoisted_9 = { class: "stat" };
const _hoisted_10 = {
  key: 0,
  class: "stat-badge"
};
const _hoisted_11 = {
  class: "notice-icon",
  "aria-hidden": "true"
};
const _hoisted_12 = { key: 0 };
const _hoisted_13 = { key: 1 };
const _hoisted_14 = { key: 2 };
const _hoisted_15 = { class: "toolbar" };
const _hoisted_16 = {
  class: "filter-group",
  role: "group",
  "aria-label": "协议筛选"
};
const _hoisted_17 = {
  class: "filter-group",
  role: "group",
  "aria-label": "监听范围筛选"
};
const _hoisted_18 = { class: "sort-select" };
const _hoisted_19 = ["title"];
const _hoisted_20 = { class: "table-card" };
const _hoisted_21 = { class: "table-foot" };
const _hoisted_22 = { class: "foot-summary" };
const _hoisted_23 = { class: "foot-updated" };
const _hoisted_24 = { class: "pager" };
const _hoisted_25 = ["disabled"];
const _hoisted_26 = {
  key: 0,
  class: "pager-gap"
};
const _hoisted_27 = ["aria-current", "onClick"];
const _hoisted_28 = ["disabled"];
const _hoisted_29 = { class: "page-size" };
const _hoisted_30 = {
  key: 1,
  class: "footer-hint"
};
const _hoisted_31 = { key: 0 };
const _hoisted_32 = {
  key: 2,
  class: "footer-hint"
};
const _hoisted_33 = {
  key: 3,
  class: "footer-hint"
};
const _hoisted_34 = { key: 0 };
const _hoisted_35 = {
  key: 0,
  class: "toast",
  role: "status"
};
const _sfc_main = /* @__PURE__ */ Object.assign({ name: "PortLiberation" }, {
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
    const searchInput = ref(null);
    const theme = ref("light");
    const support = ref({ list: false, kill: false });
    const aiAvailable = ref(false);
    const platform = ref("");
    const state = reactive({
      entries: [],
      loading: false,
      refreshing: false,
      error: "",
      keyword: "",
      protocol: "all",
      exposure: "all",
      sortKey: "port",
      sortDirection: "asc",
      page: 1,
      pageSize: 10,
      lastUpdated: 0,
      autoRefresh: true,
      demo: false,
      toast: "",
      releaseTarget: null,
      releaseBusy: false,
      releaseError: "",
      killingPid: null,
      detailKey: "",
      aiOpen: false
    });
    let removeTheme = () => {
    };
    let refreshTimer = null;
    let toastTimer = null;
    let alive = true;
    const filteredEntries = computed(() => {
      let list = filterEntries(state.entries, state.keyword);
      if (state.protocol !== "all") {
        list = list.filter((entry) => entry.protocol === state.protocol);
      }
      if (state.exposure === "exposed") {
        list = list.filter((entry) => entry.wildcard);
      } else if (state.exposure === "local") {
        list = list.filter((entry) => !entry.wildcard);
      } else if (state.exposure === "dev") {
        list = list.filter((entry) => [3e3, 3001, 4200, 5173, 5174, 5500, 7e3, 8e3, 8080, 8081, 8888, 9e3, 9229].includes(entry.port));
      }
      return sortEntries(list, state.sortKey, state.sortDirection);
    });
    const view = computed(() => paginate(filteredEntries.value, state.page, state.pageSize));
    const stats = computed(() => summarize(state.entries));
    const findings = computed(() => localFindings(state.entries));
    const filteredFindings = computed(() => localFindings(filteredEntries.value));
    const pagination = computed(() => pageNumbers(view.value.page, view.value.totalPages));
    const releaseEntry = computed(() => state.releaseTarget);
    const releaseSiblings = computed(() => {
      const target = state.releaseTarget;
      if (!target) return [];
      return state.entries.filter((entry) => entry.pid === target.pid);
    });
    const detailEntry = computed(() => {
      return state.entries.find((entry) => entry.key === state.detailKey) || null;
    });
    const detailSiblings = computed(() => {
      if (!detailEntry.value) return [];
      return state.entries.filter((entry) => entry.pid === detailEntry.value.pid && entry.key !== detailEntry.value.key);
    });
    const emptyKind = computed(() => {
      if (state.demo) return "unsupported";
      if (state.keyword || state.protocol !== "all" || state.exposure !== "all") return "no-result";
      return "empty";
    });
    const emptyText = computed(() => {
      if (state.error) return state.error;
      if (state.demo) return "宿主未提供 api.ports.list()，当前显示演示数据，功能与真实数据一致。";
      if (state.loading) return "正在读取系统监听端口…";
      if (emptyKind.value === "no-result") return "调整关键词或筛选条件后重试。";
      return "点击右上角刷新重新扫描。";
    });
    const footerSummary = computed(() => {
      if (!view.value.total) return "共 0 条";
      return `第 ${view.value.rangeStart}–${view.value.rangeEnd} 条，共 ${view.value.total} 条`;
    });
    const updatedText = computed(() => {
      if (!state.lastUpdated) return "尚未刷新";
      return `更新于 ${formatClock(state.lastUpdated)}`;
    });
    const sortValue = computed({
      get: () => `${state.sortKey}-${state.sortDirection}`,
      set: (value) => {
        const [key, direction] = String(value).split("-");
        state.sortKey = key;
        state.sortDirection = direction;
      }
    });
    function showToast(message) {
      state.toast = message;
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        state.toast = "";
      }, 2600);
      if (props.api && typeof props.api.toast === "function") {
        try {
          props.api.toast(message, 2400);
        } catch {
        }
      }
    }
    async function refresh(options = {}) {
      if (state.loading || state.refreshing) return;
      const silent = Boolean(options.silent);
      if (silent) state.refreshing = true;
      else state.loading = true;
      state.error = "";
      support.value = getPortSupport(props.api);
      if (!support.value.list) {
        if (alive) {
          if (!state.entries.length) state.entries = createDemoEntries();
          state.demo = true;
          state.lastUpdated = Date.now();
          state.loading = false;
          state.refreshing = false;
        }
        return;
      }
      try {
        const entries = await listPorts(props.api);
        if (!alive) return;
        state.entries = entries;
        state.demo = false;
        state.lastUpdated = Date.now();
        const totalPages = Math.max(1, Math.ceil(filterEntries(entries, state.keyword).length / state.pageSize));
        if (state.page > totalPages) state.page = totalPages;
      } catch (error) {
        if (!alive) return;
        state.error = describeError(error);
        if (!state.entries.length) state.entries = createDemoEntries();
        state.demo = true;
        state.lastUpdated = Date.now();
        showToast(state.error);
      } finally {
        if (alive) {
          state.loading = false;
          state.refreshing = false;
        }
      }
    }
    function requestRelease(entry) {
      state.releaseTarget = entry;
      state.releaseError = "";
    }
    function cancelRelease() {
      if (state.releaseBusy) return;
      state.releaseTarget = null;
      state.releaseError = "";
    }
    async function confirmRelease() {
      const target = state.releaseTarget;
      if (!target || state.releaseBusy) return;
      state.releaseBusy = true;
      state.releaseError = "";
      state.killingPid = target.pid;
      try {
        const result = await killPortProcess(props.api, target, { force: true });
        if (!alive) return;
        state.releaseTarget = null;
        state.detailKey = "";
        showToast(result.message || `已结束 ${target.processName}，端口 ${target.port} 已释放`);
        await refresh({ silent: true });
      } catch (error) {
        if (!alive) return;
        state.releaseError = describeError(error);
      } finally {
        if (alive) {
          state.releaseBusy = false;
          state.killingPid = null;
        }
      }
    }
    function openDetail(entry) {
      state.detailKey = entry.key;
    }
    function closeDetail() {
      state.detailKey = "";
    }
    function handleSort({ key, direction }) {
      state.sortKey = key;
      state.sortDirection = direction;
    }
    function goPage(page) {
      const target = Math.min(Math.max(1, page), view.value.totalPages);
      if (target === state.page) return;
      state.page = target;
    }
    function toggleAutoRefresh() {
      state.autoRefresh = !state.autoRefresh;
    }
    function clearSearch() {
      var _a;
      state.keyword = "";
      (_a = searchInput.value) == null ? void 0 : _a.focus();
    }
    function onKeydown(event) {
      var _a, _b, _c;
      const tag = (_a = event.target) == null ? void 0 : _a.tagName;
      const editing = tag === "INPUT" || tag === "TEXTAREA" || ((_b = event.target) == null ? void 0 : _b.isContentEditable);
      if (event.key === "/" && !editing) {
        event.preventDefault();
        (_c = searchInput.value) == null ? void 0 : _c.focus();
        return;
      }
      if (event.key === "Escape" && state.detailKey) closeDetail();
    }
    function applyTheme() {
      theme.value = isDark(props.api) ? "dark" : "light";
      document.documentElement.dataset.theme = theme.value;
    }
    function scheduleRefresh() {
      var _a;
      if (refreshTimer) {
        clearInterval(refreshTimer);
        refreshTimer = null;
      }
      if (!state.autoRefresh || state.demo || !support.value.list) return;
      const interval = Number((_a = props.config) == null ? void 0 : _a.refreshInterval) || 8e3;
      refreshTimer = setInterval(() => {
        if (document.visibilityState === "hidden") return;
        if (state.loading || state.refreshing || state.releaseBusy) return;
        refresh({ silent: true });
      }, Math.max(3e3, interval));
    }
    const SORT_KEYS = /* @__PURE__ */ new Set(["port", "process", "protocol", "pid", "cpu", "memory"]);
    function restorePreferences() {
      const saved = readPreferences(props.api);
      if (!saved) return;
      if ([10, 20, 50].includes(saved.pageSize)) state.pageSize = saved.pageSize;
      if (typeof saved.autoRefresh === "boolean") state.autoRefresh = saved.autoRefresh;
      if (SORT_KEYS.has(saved.sortKey)) state.sortKey = saved.sortKey;
      if (saved.sortDirection === "desc" || saved.sortDirection === "asc") state.sortDirection = saved.sortDirection;
    }
    function persistPreferences() {
      writePreferences(props.api, {
        pageSize: state.pageSize,
        autoRefresh: state.autoRefresh,
        sortKey: state.sortKey,
        sortDirection: state.sortDirection
      });
    }
    watch(() => [state.keyword, state.protocol, state.exposure, state.pageSize], () => {
      state.page = 1;
    });
    watch(() => filteredEntries.value.length, (total, previous) => {
      if (previous !== void 0 && total < previous && state.page > view.value.totalPages) {
        state.page = view.value.totalPages;
      }
    });
    watch(() => state.releaseTarget, (value) => {
      if (!value) state.releaseError = "";
    });
    watch(() => [state.pageSize, state.autoRefresh, state.sortKey, state.sortDirection], persistPreferences);
    watch(() => state.autoRefresh, scheduleRefresh);
    watch(() => state.demo, scheduleRefresh);
    onMounted(() => {
      platform.value = getPlatform(props.api);
      support.value = getPortSupport(props.api);
      aiAvailable.value = isAiAvailable(props.api);
      applyTheme();
      removeTheme = watchTheme(props.api, () => applyTheme());
      restorePreferences();
      setSubtitle(props.api, "查看并释放被占用的端口");
      setWindowHeight(props.api, 780, 520);
      window.addEventListener("keydown", onKeydown);
      refresh().then(() => {
        scheduleRefresh();
        if (state.demo && !support.value.list) {
          showToast("宿主未开放端口能力，当前显示演示数据");
        }
      });
    });
    onBeforeUnmount(() => {
      alive = false;
      removeTheme();
      window.removeEventListener("keydown", onKeydown);
      if (refreshTimer) clearInterval(refreshTimer);
      if (toastTimer) clearTimeout(toastTimer);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("main", {
        class: "pl-root",
        "data-theme": theme.value
      }, [
        createElementVNode("header", _hoisted_2, [
          _cache[18] || (_cache[18] = createStaticVNode('<div class="brand" data-v-9e953f55><div class="brand-icon" aria-hidden="true" data-v-9e953f55><svg viewBox="0 0 32 32" width="24" height="24" fill="none" data-v-9e953f55><path d="M11 5v5M21 5v5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" data-v-9e953f55></path><path d="M7.5 10h17v6.5a8.5 8.5 0 0 1-17 0V10Z" fill="currentColor" opacity=".92" data-v-9e953f55></path><path d="M16 25v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" data-v-9e953f55></path></svg></div><div class="brand-text" data-v-9e953f55><h1 data-v-9e953f55>端口释放大师</h1><p data-v-9e953f55>扫描本机监听端口，定位占用进程，一键释放</p></div></div>', 1)),
          createElementVNode("div", _hoisted_3, [
            aiAvailable.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "action-btn ai-btn",
              title: "让 AI 分析当前端口占用与风险",
              onClick: _cache[0] || (_cache[0] = ($event) => state.aiOpen = true)
            }, [..._cache[16] || (_cache[16] = [
              createElementVNode("span", {
                class: "ai-spark",
                "aria-hidden": "true"
              }, "✦", -1),
              createTextVNode(" AI 分析 ", -1)
            ])])) : createCommentVNode("", true),
            createElementVNode("button", {
              type: "button",
              class: "action-btn",
              disabled: state.loading || state.refreshing,
              title: support.value.list ? "重新扫描系统端口" : "宿主缺少端口能力",
              onClick: _cache[1] || (_cache[1] = ($event) => refresh())
            }, [
              (openBlock(), createElementBlock("svg", {
                class: normalizeClass(["refresh-icon", { spinning: state.loading || state.refreshing }]),
                viewBox: "0 0 20 20",
                width: "14",
                height: "14",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.7",
                "aria-hidden": "true"
              }, [..._cache[17] || (_cache[17] = [
                createElementVNode("path", {
                  d: "M16 10a6 6 0 1 1-1.8-4.3",
                  "stroke-linecap": "round"
                }, null, -1),
                createElementVNode("path", {
                  d: "M16 3v4h-4",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                }, null, -1)
              ])], 2)),
              createTextVNode(" " + toDisplayString(state.loading ? "扫描中" : "刷新"), 1)
            ], 8, _hoisted_4)
          ])
        ]),
        createElementVNode("section", _hoisted_5, [
          createElementVNode("div", _hoisted_6, [
            _cache[19] || (_cache[19] = createElementVNode("span", { class: "stat-label" }, "监听记录", -1)),
            createElementVNode("strong", null, toDisplayString(stats.value.total), 1)
          ]),
          createElementVNode("div", _hoisted_7, [
            _cache[20] || (_cache[20] = createElementVNode("span", { class: "stat-label" }, "端口", -1)),
            createElementVNode("strong", null, toDisplayString(stats.value.ports), 1)
          ]),
          createElementVNode("div", _hoisted_8, [
            _cache[21] || (_cache[21] = createElementVNode("span", { class: "stat-label" }, "进程", -1)),
            createElementVNode("strong", null, toDisplayString(stats.value.processes), 1)
          ]),
          createElementVNode("div", _hoisted_9, [
            _cache[23] || (_cache[23] = createElementVNode("span", { class: "stat-label" }, "TCP / UDP", -1)),
            createElementVNode("strong", null, [
              createTextVNode(toDisplayString(stats.value.tcp) + " ", 1),
              _cache[22] || (_cache[22] = createElementVNode("em", null, "/", -1)),
              createTextVNode(" " + toDisplayString(stats.value.udp), 1)
            ])
          ]),
          createElementVNode("div", {
            class: normalizeClass(["stat stat-risk", { warned: stats.value.highRiskCount > 0 }])
          }, [
            _cache[24] || (_cache[24] = createElementVNode("span", { class: "stat-label" }, "对外暴露", -1)),
            createElementVNode("strong", null, toDisplayString(stats.value.publicCount), 1),
            stats.value.highRiskCount ? (openBlock(), createElementBlock("span", _hoisted_10, toDisplayString(stats.value.highRiskCount) + " 条有风险", 1)) : createCommentVNode("", true)
          ], 2)
        ]),
        state.demo || state.error || findings.value.length ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: normalizeClass(["notice-bar", { danger: state.error }])
        }, [
          createElementVNode("span", _hoisted_11, toDisplayString(state.error ? "!" : "ⓘ"), 1),
          state.error ? (openBlock(), createElementBlock("p", _hoisted_12, [
            createTextVNode(toDisplayString(state.error), 1),
            state.demo ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createTextVNode(" · 当前展示演示数据，可先体验界面。")
            ], 64)) : createCommentVNode("", true)
          ])) : state.demo ? (openBlock(), createElementBlock("p", _hoisted_13, " 当前宿主未开放端口枚举能力，正在展示演示数据。开放后插件会自动切换到真实端口。 ")) : (openBlock(), createElementBlock("p", _hoisted_14, " 检测到 " + toDisplayString(findings.value.length) + " 项值得关注的端口配置，可点击「AI 分析」查看详细建议。 ", 1)),
          state.error ? (openBlock(), createElementBlock("button", {
            key: 3,
            type: "button",
            class: "notice-action",
            onClick: _cache[2] || (_cache[2] = ($event) => refresh())
          }, "重试")) : createCommentVNode("", true)
        ], 2)) : createCommentVNode("", true),
        createElementVNode("section", _hoisted_15, [
          createElementVNode("div", {
            class: normalizeClass(["search", { filled: state.keyword }])
          }, [
            _cache[25] || (_cache[25] = createElementVNode("svg", {
              viewBox: "0 0 20 20",
              width: "14",
              height: "14",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "1.7",
              "aria-hidden": "true"
            }, [
              createElementVNode("circle", {
                cx: "9",
                cy: "9",
                r: "5.5"
              }),
              createElementVNode("path", {
                d: "m13.5 13.5 3 3",
                "stroke-linecap": "round"
              })
            ], -1)),
            withDirectives(createElementVNode("input", {
              ref_key: "searchInput",
              ref: searchInput,
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => state.keyword = $event),
              type: "search",
              placeholder: "搜索进程名、端口、PID、地址…（按 / 聚焦）",
              "aria-label": "搜索端口记录",
              onKeydown: withKeys(clearSearch, ["esc"])
            }, null, 544), [
              [
                vModelText,
                state.keyword,
                void 0,
                { trim: true }
              ]
            ]),
            state.keyword ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              class: "clear-search",
              "aria-label": "清空搜索",
              onClick: clearSearch
            }, "×")) : createCommentVNode("", true)
          ], 2),
          createElementVNode("div", _hoisted_16, [
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.protocol === "all" }),
              onClick: _cache[4] || (_cache[4] = ($event) => state.protocol = "all")
            }, "全部", 2),
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.protocol === "TCP" }),
              onClick: _cache[5] || (_cache[5] = ($event) => state.protocol = "TCP")
            }, "TCP", 2),
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.protocol === "UDP" }),
              onClick: _cache[6] || (_cache[6] = ($event) => state.protocol = "UDP")
            }, "UDP", 2)
          ]),
          createElementVNode("div", _hoisted_17, [
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.exposure === "all" }),
              onClick: _cache[7] || (_cache[7] = ($event) => state.exposure = "all")
            }, "全部范围", 2),
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.exposure === "exposed" }),
              onClick: _cache[8] || (_cache[8] = ($event) => state.exposure = "exposed")
            }, "对外暴露", 2),
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.exposure === "local" }),
              onClick: _cache[9] || (_cache[9] = ($event) => state.exposure = "local")
            }, "仅本机", 2),
            createElementVNode("button", {
              type: "button",
              class: normalizeClass({ active: state.exposure === "dev" }),
              onClick: _cache[10] || (_cache[10] = ($event) => state.exposure = "dev")
            }, "开发端口", 2)
          ]),
          createElementVNode("label", _hoisted_18, [
            _cache[27] || (_cache[27] = createElementVNode("span", null, "排序", -1)),
            withDirectives(createElementVNode("select", {
              "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => sortValue.value = $event),
              "aria-label": "排序方式"
            }, [..._cache[26] || (_cache[26] = [
              createStaticVNode('<option value="port-asc" data-v-9e953f55>端口升序</option><option value="port-desc" data-v-9e953f55>端口降序</option><option value="cpu-desc" data-v-9e953f55>CPU 降序</option><option value="memory-desc" data-v-9e953f55>内存降序</option><option value="process-asc" data-v-9e953f55>进程名</option><option value="pid-asc" data-v-9e953f55>PID</option>', 6)
            ])], 512), [
              [vModelSelect, sortValue.value]
            ])
          ]),
          createElementVNode("button", {
            type: "button",
            class: normalizeClass(["auto-refresh", { active: state.autoRefresh }]),
            title: state.autoRefresh ? "每 8 秒自动刷新，点击关闭" : "点击开启自动刷新",
            onClick: toggleAutoRefresh
          }, [..._cache[28] || (_cache[28] = [
            createElementVNode("span", {
              class: "switch",
              "aria-hidden": "true"
            }, [
              createElementVNode("i")
            ], -1),
            createTextVNode(" 自动刷新 ", -1)
          ])], 10, _hoisted_19)
        ]),
        createElementVNode("section", _hoisted_20, [
          createVNode(PortTable, {
            entries: view.value.items,
            "sort-key": state.sortKey,
            "sort-direction": state.sortDirection,
            "killing-pid": state.killingPid,
            "can-kill": support.value.kill,
            "empty-kind": emptyKind.value,
            "empty-text": emptyText.value,
            onSort: handleSort,
            onRelease: requestRelease,
            onInspect: openDetail
          }, null, 8, ["entries", "sort-key", "sort-direction", "killing-pid", "can-kill", "empty-kind", "empty-text"]),
          createElementVNode("footer", _hoisted_21, [
            createElementVNode("span", _hoisted_22, toDisplayString(footerSummary.value), 1),
            createElementVNode("span", _hoisted_23, toDisplayString(updatedText.value), 1),
            createElementVNode("div", _hoisted_24, [
              createElementVNode("button", {
                type: "button",
                class: "pager-btn",
                disabled: view.value.page <= 1,
                "aria-label": "上一页",
                onClick: _cache[12] || (_cache[12] = ($event) => goPage(view.value.page - 1))
              }, "‹", 8, _hoisted_25),
              (openBlock(true), createElementBlock(Fragment, null, renderList(pagination.value, (item) => {
                return openBlock(), createElementBlock(Fragment, { key: item }, [
                  typeof item === "string" ? (openBlock(), createElementBlock("span", _hoisted_26, "…")) : (openBlock(), createElementBlock("button", {
                    key: 1,
                    type: "button",
                    class: normalizeClass(["pager-btn", { current: item === view.value.page }]),
                    "aria-current": item === view.value.page ? "page" : void 0,
                    onClick: ($event) => goPage(item)
                  }, toDisplayString(item), 11, _hoisted_27))
                ], 64);
              }), 128)),
              createElementVNode("button", {
                type: "button",
                class: "pager-btn",
                disabled: view.value.page >= view.value.totalPages,
                "aria-label": "下一页",
                onClick: _cache[13] || (_cache[13] = ($event) => goPage(view.value.page + 1))
              }, "›", 8, _hoisted_28)
            ]),
            createElementVNode("label", _hoisted_29, [
              withDirectives(createElementVNode("select", {
                "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => state.pageSize = $event),
                "aria-label": "每页条数"
              }, [..._cache[29] || (_cache[29] = [
                createElementVNode("option", { value: 10 }, "10 条/页", -1),
                createElementVNode("option", { value: 20 }, "20 条/页", -1),
                createElementVNode("option", { value: 50 }, "50 条/页", -1)
              ])], 512), [
                [
                  vModelSelect,
                  state.pageSize,
                  void 0,
                  { number: true }
                ]
              ])
            ])
          ])
        ]),
        state.demo ? (openBlock(), createElementBlock("p", _hoisted_30, [
          _cache[30] || (_cache[30] = createTextVNode(" 演示数据仅用于预览界面，不会读写任何真实进程。 ", -1)),
          platform.value ? (openBlock(), createElementBlock("span", _hoisted_31, " · " + toDisplayString(platform.value), 1)) : createCommentVNode("", true)
        ])) : !support.value.kill ? (openBlock(), createElementBlock("p", _hoisted_32, " 当前宿主未开放结束进程能力，列表仅供查看。插件所需的接口契约见 README。 ")) : (openBlock(), createElementBlock("p", _hoisted_33, [
          _cache[31] || (_cache[31] = createTextVNode(" 双击任意一行查看进程详情；结束进程前请确认它可以安全重启。 ", -1)),
          platform.value ? (openBlock(), createElementBlock("span", _hoisted_34, " · " + toDisplayString(platform.value), 1)) : createCommentVNode("", true)
        ])),
        detailEntry.value ? (openBlock(), createBlock(DetailDrawer, {
          key: 4,
          entry: detailEntry.value,
          "process-entries": detailSiblings.value,
          api: props.api,
          "can-kill": support.value.kill,
          onRelease: requestRelease,
          onClose: closeDetail
        }, null, 8, ["entry", "process-entries", "api", "can-kill"])) : createCommentVNode("", true),
        releaseEntry.value ? (openBlock(), createBlock(ReleaseDialog, {
          key: 5,
          entry: releaseEntry.value,
          siblings: releaseSiblings.value,
          busy: state.releaseBusy,
          error: state.releaseError,
          onCancel: cancelRelease,
          onConfirm: confirmRelease
        }, null, 8, ["entry", "siblings", "busy", "error"])) : createCommentVNode("", true),
        state.aiOpen ? (openBlock(), createBlock(AiDialog, {
          key: 6,
          api: props.api,
          entries: filteredEntries.value,
          keyword: state.keyword,
          findings: filteredFindings.value,
          available: aiAvailable.value,
          onClose: _cache[15] || (_cache[15] = ($event) => state.aiOpen = false)
        }, null, 8, ["api", "entries", "keyword", "findings", "available"])) : createCommentVNode("", true),
        createVNode(Transition, { name: "toast" }, {
          default: withCtx(() => [
            state.toast ? (openBlock(), createElementBlock("div", _hoisted_35, toDisplayString(state.toast), 1)) : createCommentVNode("", true)
          ]),
          _: 1
        })
      ], 8, _hoisted_1);
    };
  }
});
const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-9e953f55"]]);
export {
  App as default
};
