if (typeof document !== 'undefined') {
  const pluginStyleId = "toolzen-plugin-style-bulk_rename"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = "\n.tzr-icon {\n  flex: none;\n  fill: none;\n  stroke: currentColor;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n.tzr-icon.is-filled {\n  fill: currentColor;\n  stroke: none;\n}\n\n.tzr-head[data-v-0bfc37d3] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  /* 真实客户端窗口只有 ~751px 宽：放不下时右侧一组整体换行，绝不挤压模式胶囊。 */\n  flex-wrap: wrap;\n  gap: 6px 16px;\n  flex: none;\n  padding: 8px 14px 6px;\n}\n.tzr-brand[data-v-0bfc37d3] {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  flex: none;\n  color: var(--tzr-text);\n  font-size: 15px;\n}\n.tzr-brand b[data-v-0bfc37d3] {\n  font-weight: 600;\n  letter-spacing: 0.2px;\n}\n.tzr-modes[data-v-0bfc37d3] {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex: none;\n  padding: 3px;\n  border-radius: 10px;\n  background: var(--tzr-fill-soft);\n}\n.tzr-mode-chip[data-v-0bfc37d3] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  /* 关键：不参与收缩、不换行，否则窗口一窄就变成一字一行。 */\n  flex: none;\n  white-space: nowrap;\n  height: 32px;\n  padding: 0 12px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--tzr-text-2);\n  font-family: inherit;\n  font-size: 13.5px;\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;\n}\n.tzr-mode-chip[data-v-0bfc37d3]:hover {\n  color: var(--tzr-text);\n}\n.tzr-mode-chip.is-active[data-v-0bfc37d3] {\n  background: var(--tzr-panel);\n  color: var(--tzr-accent);\n  font-weight: 600;\n  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);\n}\n.tzr-head-tools[data-v-0bfc37d3] {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex: 0 0 auto;\n  margin-left: auto;\n}\n\n/*\n * 窄窗口（真实客户端约 751px）：三个工具按钮只留图标，靠 title 悬停说明来源与用途，\n * 这样头部永远只有一行，不再把来源与诊断挤到第二行。\n */\n@media (max-width: 1100px) {\n.tzr-tool-label[data-v-0bfc37d3] {\n    display: none;\n}\n.tzr-text-btn[data-v-0bfc37d3] {\n    padding: 0 6px;\n}\n.tzr-mode-chip[data-v-0bfc37d3] {\n    padding: 0 10px;\n    font-size: 13px;\n}\n}\n@media (max-width: 700px) {\n.tzr-mode-chip[data-v-0bfc37d3] {\n    gap: 4px;\n    padding: 0 8px;\n    font-size: 12.5px;\n}\n.tzr-brand b[data-v-0bfc37d3] {\n    font-size: 14px;\n}\n}\n.tzr-text-btn[data-v-0bfc37d3] {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.tzr-text-btn[data-v-0bfc37d3]:disabled {\n  opacity: 0.55;\n  cursor: default;\n}\n\n.tzr-field[data-v-a8427982] {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  gap: 2px;\n  box-sizing: border-box;\n  min-height: 46px;\n  padding: 6px 14px;\n  border: 1px solid transparent;\n  border-bottom: 1px solid var(--tzr-line-strong);\n  border-radius: 6px 6px 0 0;\n  background: var(--tzr-fill);\n  transition: background 0.16s ease, border-color 0.16s ease;\n}\n.tzr-field.is-block[data-v-a8427982] {\n  width: 100%;\n}\n.tzr-field.is-lg[data-v-a8427982] {\n  min-height: 54px;\n  padding: 8px 16px;\n}\n.tzr-field[data-v-a8427982]:focus-within {\n  background: var(--tzr-fill-focus);\n  border-bottom-color: var(--tzr-accent);\n}\n.tzr-field.is-disabled[data-v-a8427982] {\n  opacity: 0.55;\n}\n.tzr-field-label[data-v-a8427982] {\n  color: var(--tzr-text-3);\n  font-size: 12px;\n  line-height: 1.2;\n}\n.tzr-field-input[data-v-a8427982] {\n  width: 100%;\n  min-width: 0;\n  padding: 0;\n  border: 0;\n  outline: none;\n  background: transparent;\n  color: var(--tzr-text);\n  font-family: inherit;\n  font-size: 15px;\n  line-height: 1.5;\n  resize: none;\n}\n.tzr-field.is-lg .tzr-field-input[data-v-a8427982] {\n  font-size: 17px;\n}\n.tzr-field-input[data-v-a8427982]::placeholder {\n  color: var(--tzr-text-3);\n}\n.tzr-field-input.is-select[data-v-a8427982] {\n  appearance: none;\n  padding-right: 22px;\n  cursor: pointer;\n}\n.tzr-field-caret[data-v-a8427982] {\n  position: absolute;\n  right: 12px;\n  top: 50%;\n  display: flex;\n  color: var(--tzr-text-2);\n  transform: translateY(-50%);\n  pointer-events: none;\n}\n.tzr-field-clear[data-v-a8427982] {\n  position: absolute;\n  right: 10px;\n  top: 50%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 20px;\n  height: 20px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: var(--tzr-line);\n  color: var(--tzr-text-2);\n  cursor: pointer;\n  transform: translateY(-50%);\n}\n.tzr-field-suffix[data-v-a8427982] {\n  position: absolute;\n  right: 34px;\n  top: 50%;\n  color: var(--tzr-text-3);\n  font-size: 13px;\n  transform: translateY(-50%);\n}\n\n.tzr-bar-wrap[data-v-ed9968ca] {\n  flex: none;\n  border-top: 1px solid var(--tzr-line);\n  background: var(--tzr-panel);\n}\n.tzr-filter-bar[data-v-ed9968ca] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 10px 18px;\n  border-bottom: 1px solid var(--tzr-line-soft);\n  background: var(--tzr-fill-soft);\n}\n.tzr-bar[data-v-ed9968ca] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 62px;\n  padding: 0 18px;\n}\n.tzr-bar-btn[data-v-ed9968ca] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 36px;\n  height: 36px;\n  padding: 0;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--tzr-text-2);\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease;\n}\n.tzr-bar-btn[data-v-ed9968ca]:hover,\n.tzr-bar-btn.is-active[data-v-ed9968ca] {\n  background: var(--tzr-fill);\n  color: var(--tzr-text);\n}\n.tzr-bar-divider[data-v-ed9968ca] {\n  width: 1px;\n  height: 22px;\n  background: var(--tzr-line);\n}\n.tzr-sort[data-v-ed9968ca] {\n  position: relative;\n}\n.tzr-sort-chip[data-v-ed9968ca] {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  height: 40px;\n  padding: 0 16px;\n  border: 1px dashed var(--tzr-line-strong);\n  border-radius: 8px;\n  background: transparent;\n  color: var(--tzr-text);\n  font-family: inherit;\n  font-size: 14px;\n  cursor: pointer;\n}\n.tzr-sort-chip[data-v-ed9968ca]:hover {\n  background: var(--tzr-fill);\n}\n.tzr-sort-menu[data-v-ed9968ca] {\n  position: absolute;\n  z-index: 8;\n  bottom: calc(100% + 8px);\n  left: 0;\n  min-width: 190px;\n  padding: 6px;\n  border: 1px solid var(--tzr-line);\n  border-radius: 10px;\n  background: var(--tzr-panel);\n  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);\n}\n.tzr-sort-item[data-v-ed9968ca] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  width: 100%;\n  padding: 8px 10px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--tzr-text);\n  font-family: inherit;\n  font-size: 13px;\n  text-align: left;\n  cursor: pointer;\n}\n.tzr-sort-item[data-v-ed9968ca]:hover {\n  background: var(--tzr-fill);\n}\n.tzr-sort-item.is-active[data-v-ed9968ca] {\n  color: var(--tzr-accent);\n  font-weight: 600;\n}\n.tzr-sort-sep[data-v-ed9968ca] {\n  height: 1px;\n  margin: 4px 6px;\n  background: var(--tzr-line-soft);\n}\n.tzr-bar-count[data-v-ed9968ca] {\n  color: var(--tzr-text-2);\n  font-size: 14px;\n}\n.tzr-bar-problem[data-v-ed9968ca] {\n  color: var(--tzr-warn);\n  font-size: 12px;\n}\n.tzr-spacer[data-v-ed9968ca] {\n  flex: 1 1 auto;\n}\n.tzr-check[data-v-ed9968ca] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tzr-text-2);\n  font-size: 13px;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.tzr-check input[data-v-ed9968ca] {\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--tzr-accent);\n  cursor: pointer;\n}\n\n.tzr-list[data-v-e1486c66] {\n  display: flex;\n  flex: 1 1 auto;\n  flex-direction: column;\n  min-height: 0;\n  outline: none;\n}\n.tzr-list-state[data-v-e1486c66] {\n  display: flex;\n  flex: 1 1 auto;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  color: var(--tzr-text-3);\n}\n.tzr-empty-icon[data-v-e1486c66] {\n  color: var(--tzr-line-strong);\n}\n.tzr-empty-text[data-v-e1486c66] {\n  margin: 0;\n  color: var(--tzr-text-3);\n  font-size: 17px;\n}\n.tzr-empty-hint[data-v-e1486c66] {\n  margin: 0;\n  font-size: 13px;\n  line-height: 1.8;\n  text-align: center;\n}\n.tzr-empty-actions[data-v-e1486c66] {\n  display: flex;\n  gap: 10px;\n  margin-top: 4px;\n}\n.tzr-empty-actions[data-v-e1486c66]:empty {\n  display: none;\n}\n.tzr-list-head[data-v-e1486c66],\n.tzr-row[data-v-e1486c66] {\n  display: grid;\n  grid-template-columns: 38px minmax(0, 1.1fr) 30px minmax(0, 1.1fr) 84px 132px 108px 64px;\n  align-items: center;\n  gap: 8px;\n  padding: 0 18px;\n}\n\n/*\n * 真实客户端窗口只有 ~751px 宽（截图 2×）。此时 8 条轨道里固定的\n * 「大小 + 修改时间 + 状态 + 操作」会吃掉 456px，把两列文件名压到 ~100px。\n * 收起「修改时间」轨道（保留 0 宽轨道占位，网格不错位），文件名各翻一倍。\n */\n@media (max-width: 980px) {\n.tzr-list-head[data-v-e1486c66],\n  .tzr-row[data-v-e1486c66] {\n    grid-template-columns: 34px minmax(0, 1fr) 24px minmax(0, 1fr) 68px 0px 92px 56px;\n    gap: 8px;\n    padding: 0 12px;\n}\n.tzr-cell-time[data-v-e1486c66] {\n    overflow: hidden;\n    visibility: hidden;\n}\n.tzr-cell-size[data-v-e1486c66] {\n    font-size: 11.5px;\n}\n}\n.tzr-list-head[data-v-e1486c66] {\n  height: 34px;\n  border-bottom: 1px solid var(--tzr-line);\n  color: var(--tzr-text-3);\n  font-size: 12px;\n}\n.tzr-list-body[data-v-e1486c66] {\n  flex: 1 1 auto;\n  overflow: auto;\n}\n.tzr-row[data-v-e1486c66] {\n  height: 44px;\n  border-bottom: 1px solid var(--tzr-line-soft);\n  color: var(--tzr-text);\n  font-size: 14px;\n}\n.tzr-row[data-v-e1486c66]:hover {\n  background: var(--tzr-fill-row);\n}\n.tzr-row.is-selected[data-v-e1486c66] {\n  background: var(--tzr-row-selected);\n}\n.tzr-cell-check[data-v-e1486c66] {\n  display: flex;\n  align-items: center;\n}\n.tzr-cell-check input[data-v-e1486c66] {\n  width: 15px;\n  height: 15px;\n  margin: 0;\n  accent-color: var(--tzr-accent);\n  cursor: pointer;\n}\n.tzr-cell-origin[data-v-e1486c66] {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  line-height: 1.25;\n}\n.tzr-name[data-v-e1486c66],\n.tzr-target-text[data-v-e1486c66] {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tzr-dir[data-v-e1486c66] {\n  overflow: hidden;\n  color: var(--tzr-text-3);\n  font-size: 11px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tzr-cell-arrow[data-v-e1486c66] {\n  display: flex;\n  justify-content: center;\n  color: var(--tzr-text-3);\n}\n.tzr-cell-target[data-v-e1486c66] {\n  min-width: 0;\n}\n.tzr-target-text .is-changed[data-v-e1486c66] {\n  border-radius: 3px;\n  background: var(--tzr-diff-bg);\n  color: var(--tzr-diff-text);\n  font-weight: 600;\n}\n.tzr-manual-input[data-v-e1486c66] {\n  box-sizing: border-box;\n  width: 100%;\n  height: 30px;\n  padding: 0 8px;\n  border: 1px solid transparent;\n  border-bottom-color: var(--tzr-line-strong);\n  border-radius: 4px 4px 0 0;\n  outline: none;\n  background: var(--tzr-fill);\n  color: var(--tzr-text);\n  font-family: inherit;\n  font-size: 14px;\n}\n.tzr-manual-input[data-v-e1486c66]:focus {\n  border-bottom-color: var(--tzr-accent);\n  background: var(--tzr-fill-focus);\n}\n.tzr-cell-size[data-v-e1486c66],\n.tzr-cell-time[data-v-e1486c66] {\n  color: var(--tzr-text-2);\n  font-size: 12px;\n  white-space: nowrap;\n}\n.tzr-status[data-v-e1486c66] {\n  display: inline-flex;\n  align-items: center;\n  height: 22px;\n  padding: 0 8px;\n  border-radius: 999px;\n  background: var(--tzr-fill);\n  color: var(--tzr-text-3);\n  font-size: 11px;\n}\n.tzr-status.is-ready[data-v-e1486c66] {\n  background: var(--tzr-ok-soft);\n  color: var(--tzr-ok);\n}\n.tzr-status.is-invalid[data-v-e1486c66] {\n  background: var(--tzr-danger-soft);\n  color: var(--tzr-danger);\n}\n.tzr-status.is-dup[data-v-e1486c66],\n.tzr-status.is-exists[data-v-e1486c66] {\n  background: var(--tzr-warn-soft);\n  color: var(--tzr-warn);\n}\n.tzr-cell-actions[data-v-e1486c66] {\n  display: flex;\n  gap: 2px;\n  justify-content: flex-end;\n}\n.tzr-list-more[data-v-e1486c66] {\n  padding: 10px 18px;\n  color: var(--tzr-text-3);\n  font-size: 12px;\n}\n\n.tzr-chip[data-v-6fe0bc87] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 34px;\n  padding: 0 14px;\n  border: 1px solid var(--tzr-line-chip);\n  border-radius: 999px;\n  background: var(--tzr-chip-bg);\n  color: var(--tzr-text-2);\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;\n}\n.tzr-chip[data-v-6fe0bc87]:hover:not(.is-disabled) {\n  border-color: var(--tzr-line-strong);\n  color: var(--tzr-text);\n}\n.tzr-chip.is-active.is-blue[data-v-6fe0bc87] {\n  border-color: transparent;\n  background: var(--tzr-accent-soft);\n  color: var(--tzr-accent);\n  font-weight: 600;\n}\n.tzr-chip.is-active.is-pink[data-v-6fe0bc87] {\n  border-color: transparent;\n  background: var(--tzr-pink-soft);\n  color: var(--tzr-pink);\n  font-weight: 600;\n}\n.tzr-chip.is-active.is-plain[data-v-6fe0bc87] {\n  border-color: var(--tzr-accent);\n  background: var(--tzr-accent-soft);\n  color: var(--tzr-accent);\n}\n.tzr-chip.is-disabled[data-v-6fe0bc87] {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n\n.tzr-seq-card[data-v-c422d918] {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  width: 100%;\n}\n\n/*\n * 浮起卡片（自动编号 / 插入内容的序号）：四个字段两列排布，效果行压到同一行内，\n * 高度从 267px 降到约 130px —— 这是「别占太大位置」的量化目标。\n */\n.tzr-seq-card.is-floating[data-v-c422d918] {\n  box-sizing: border-box;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px 10px;\n  width: min(340px, 100%);\n  padding: 10px 12px;\n  border: 1px solid var(--tzr-line);\n  border-radius: 10px;\n  background: var(--tzr-panel);\n  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);\n}\n\n/* 字段本身压矮一档：标签 + 输入挤在同一行，省掉每行约 16px。 */\n.tzr-seq-card.is-floating[data-v-c422d918] .tzr-field {\n  flex-direction: row;\n  align-items: center;\n  gap: 8px;\n  min-height: 34px;\n  padding: 0 10px;\n}\n.tzr-seq-card.is-floating[data-v-c422d918] .tzr-field-label {\n  flex: none;\n  font-size: 12px;\n}\n\n/*\n * 输入框改成弹性项、宽度自适应：标签与后缀都排在同一行里，\n * 不再让绝对定位的「不足补 0」压在数字上面。\n */\n.tzr-seq-card.is-floating[data-v-c422d918] .tzr-field-input {\n  flex: 1 1 auto;\n  width: auto;\n  min-width: 0;\n  font-size: 14px;\n  text-align: right;\n}\n.tzr-seq-card.is-floating[data-v-c422d918] .tzr-field-suffix {\n  position: static;\n  flex: none;\n  font-size: 11px;\n  white-space: nowrap;\n  transform: none;\n}\n\n/* 效果行跨两列，做成卡片底部的一条说明。 */\n.tzr-seq-card.is-floating .tzr-seq-sample[data-v-c422d918] {\n  grid-column: 1 / -1;\n  padding-top: 2px;\n  border-top: 1px dashed var(--tzr-line);\n}\n.tzr-seq-sample[data-v-c422d918] {\n  color: var(--tzr-text-3);\n  font-size: 12px;\n  line-height: 1.4;\n}\n\n.tzr-mode[data-v-540e1b71] {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  padding: 14px 18px 12px;\n}\n\n/*\n * 主行：前面字符 / 编号卡片 / 后面字符。\n * 卡片是固定的两列设置块，两侧输入各占剩余空间；窄窗口下整体换行，\n * 避免卡片被压扁成一条。\n */\n.tzr-number-row[data-v-540e1b71] {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 12px 16px;\n}\n.tzr-number-row[data-v-540e1b71] .tzr-field {\n  flex: 1 1 120px;\n  min-width: 0;\n}\n.tzr-number-row[data-v-540e1b71] .tzr-seq-card {\n  flex: none;\n}\n.tzr-mode-footer[data-v-540e1b71] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  min-height: 20px;\n}\n.tzr-check[data-v-540e1b71] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tzr-text-2);\n  font-size: 13px;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.tzr-check input[data-v-540e1b71] {\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--tzr-accent);\n  cursor: pointer;\n}\n\n.tzr-mode[data-v-d8460334] {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  padding: 22px 24px 18px;\n}\n.tzr-find-row[data-v-d8460334] {\n  display: flex;\n  align-items: center;\n  gap: 22px;\n}\n.tzr-find-wrap[data-v-d8460334] {\n  position: relative;\n  flex: 1 1 0;\n  min-width: 0;\n}\n.tzr-find-row[data-v-d8460334] >  .tzr-field {\n  flex: 1 1 0;\n  min-width: 0;\n}\n.tzr-find-history[data-v-d8460334] {\n  position: absolute;\n  right: 14px;\n  top: 50%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: var(--tzr-text-2);\n  color: #fff;\n  cursor: pointer;\n  transform: translateY(-50%);\n}\n.tzr-find-arrow[data-v-d8460334] {\n  flex: none;\n  color: var(--tzr-text-3);\n}\n.tzr-rule-list[data-v-d8460334] {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.tzr-rule-row[data-v-d8460334] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.tzr-rule-index[data-v-d8460334] {\n  flex: none;\n  width: 18px;\n  color: var(--tzr-text-3);\n  font-size: 12px;\n  text-align: right;\n}\n.tzr-rule-arrow[data-v-d8460334] {\n  flex: none;\n  color: var(--tzr-text-3);\n}\n.tzr-rule-row[data-v-d8460334] .tzr-field {\n  flex: 1 1 0;\n  min-width: 0;\n}\n.tzr-check[data-v-d8460334] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tzr-text-2);\n  font-size: 13px;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.tzr-check input[data-v-d8460334] {\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--tzr-accent);\n  cursor: pointer;\n}\n.tzr-mode-footer[data-v-d8460334] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  padding-top: 2px;\n}\n.tzr-history-pop[data-v-d8460334] {\n  position: absolute;\n  z-index: 6;\n  top: calc(100% + 4px);\n  left: 0;\n  right: 0;\n  max-height: 220px;\n  overflow: auto;\n  padding: 6px;\n  border: 1px solid var(--tzr-line);\n  border-radius: 8px;\n  background: var(--tzr-panel);\n  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.14);\n}\n.tzr-history-item[data-v-d8460334] {\n  display: block;\n  width: 100%;\n  padding: 7px 10px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--tzr-text);\n  font-family: inherit;\n  font-size: 14px;\n  text-align: left;\n  cursor: pointer;\n}\n.tzr-history-item[data-v-d8460334]:hover {\n  background: var(--tzr-fill);\n}\n\n.tzr-mode[data-v-9c0d759f] {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: 20px 24px 18px;\n}\n.tzr-insert-head[data-v-9c0d759f] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.tzr-spacer[data-v-9c0d759f] {\n  flex: 1 1 auto;\n}\n.tzr-insert-body[data-v-9c0d759f] {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.tzr-insert-sequence[data-v-9c0d759f] {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n}\n.tzr-insert-info[data-v-9c0d759f] {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.tzr-chip-row[data-v-9c0d759f] {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.tzr-mode-footer[data-v-9c0d759f] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}\n.tzr-check[data-v-9c0d759f] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tzr-text-2);\n  font-size: 13px;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.tzr-check input[data-v-9c0d759f] {\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--tzr-accent);\n  cursor: pointer;\n}\n\n.tzr-mode.is-manual[data-v-755f727e] {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 16px 24px 14px;\n}\n.tzr-manual-tip[data-v-755f727e] {\n  margin: 0;\n  color: var(--tzr-text-3);\n  font-size: 14px;\n  line-height: 1.6;\n  text-align: center;\n}\n.tzr-manual-bar[data-v-755f727e] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}\n.tzr-manual-count[data-v-755f727e] {\n  color: var(--tzr-text-3);\n  font-size: 12px;\n}\n.tzr-spacer[data-v-755f727e] {\n  flex: 1 1 auto;\n}\n.tzr-template[data-v-755f727e] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\r\n/* 主题变量与跨组件复用的通用类。 */\n.tzr {\r\n  --tzr-page: #ffffff;\r\n  --tzr-panel: #ffffff;\r\n  --tzr-fill: #f1f3f6;\r\n  --tzr-fill-soft: #f7f8fa;\r\n  --tzr-fill-focus: #eaedf2;\r\n  --tzr-fill-row: #f7f8fa;\r\n  --tzr-row-selected: #f5f8ff;\r\n  --tzr-line: #e6e8ec;\r\n  --tzr-line-soft: #f0f1f4;\r\n  --tzr-line-strong: #c8ccd4;\r\n  --tzr-line-chip: #dfe2e8;\r\n  --tzr-chip-bg: #ffffff;\r\n  --tzr-text: #1f2328;\r\n  --tzr-text-2: #626b78;\r\n  --tzr-text-3: #9aa1ab;\r\n  --tzr-accent: #2f6bff;\r\n  --tzr-accent-soft: #e9f0ff;\r\n  --tzr-pink: #e8477c;\r\n  --tzr-pink-soft: #ffecf3;\r\n  --tzr-ok: #128a4b;\r\n  --tzr-ok-soft: #e8f6ee;\r\n  --tzr-warn: #a86a10;\r\n  --tzr-warn-soft: #fdf3e2;\r\n  --tzr-danger: #d23b3f;\r\n  --tzr-danger-soft: #fdecec;\r\n  --tzr-diff-bg: #fff3d6;\r\n  --tzr-diff-text: #8a5a00;\r\n\r\n  display: flex;\r\n  flex-direction: column;\r\n  position: relative;\r\n  box-sizing: border-box;\r\n  width: 100%;\r\n  height: 100%;\r\n  min-height: 0;\r\n  color: var(--tzr-text);\r\n  background: var(--tzr-page);\r\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\r\n  font-size: 14px;\r\n  line-height: 1.5;\n}\n.tzr.tzr-dark {\r\n  --tzr-page: #17191d;\r\n  --tzr-panel: #1d2025;\r\n  --tzr-fill: #24272d;\r\n  --tzr-fill-soft: #1f2227;\r\n  --tzr-fill-focus: #2b2f36;\r\n  --tzr-fill-row: #202329;\r\n  --tzr-row-selected: #232b3d;\r\n  --tzr-line: #2c3037;\r\n  --tzr-line-soft: #24272c;\r\n  --tzr-line-strong: #454b55;\r\n  --tzr-line-chip: #363b43;\r\n  --tzr-chip-bg: #22252a;\r\n  --tzr-text: #e8eaed;\r\n  --tzr-text-2: #a4abb6;\r\n  --tzr-text-3: #757d88;\r\n  --tzr-accent: #6f97ff;\r\n  --tzr-accent-soft: #23304f;\r\n  --tzr-pink: #ff7fae;\r\n  --tzr-pink-soft: #3a2130;\r\n  --tzr-ok: #5ed08a;\r\n  --tzr-ok-soft: #1e3327;\r\n  --tzr-warn: #e2b26a;\r\n  --tzr-warn-soft: #38301d;\r\n  --tzr-danger: #ff8b8e;\r\n  --tzr-danger-soft: #3a2325;\r\n  --tzr-diff-bg: #4a3a12;\r\n  --tzr-diff-text: #ffd77a;\n}\n.tzr * {\r\n  box-sizing: border-box;\n}\n.tzr-panel {\r\n  /* 规则区随窗口收缩：窗口特别矮时自己滚动，而不是把底部栏顶出可视区。 */\r\n  flex: 0 1 auto;\r\n  min-height: 0;\r\n  overflow: auto;\r\n  border-bottom: 1px solid var(--tzr-line);\n}\n.tzr-inline-label {\r\n  color: var(--tzr-text-2);\r\n  font-size: 14px;\r\n  white-space: nowrap;\n}\n.tzr-inline-group {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 8px;\r\n  flex-wrap: wrap;\n}\n.tzr-chip-row {\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  gap: 8px;\n}\n.tzr-sample {\r\n  flex: 0 1 auto;\r\n  max-width: 46%;\r\n  color: var(--tzr-text-3);\r\n  font-size: 12px;\r\n  white-space: nowrap;\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\n}\n.tzr-sample.is-right {\r\n  text-align: right;\n}\n.tzr-spacer {\r\n  flex: 1 1 auto;\n}\n.tzr-hint {\r\n  color: var(--tzr-text-3);\r\n  font-size: 12px;\n}\n.tzr-hint.is-warn {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 6px;\r\n  color: var(--tzr-warn);\n}\n.tzr-text-btn {\r\n  padding: 4px 8px;\r\n  border: 0;\r\n  border-radius: 6px;\r\n  background: transparent;\r\n  color: var(--tzr-text-2);\r\n  font-family: inherit;\r\n  font-size: 13px;\r\n  cursor: pointer;\n}\n.tzr-text-btn:hover {\r\n  background: var(--tzr-fill);\r\n  color: var(--tzr-text);\n}\n.tzr-text-btn.is-danger:hover {\r\n  color: var(--tzr-danger);\n}\n.tzr-outline-btn {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 6px;\r\n  height: 34px;\r\n  padding: 0 14px;\r\n  border: 1px solid var(--tzr-line-chip);\r\n  border-radius: 8px;\r\n  background: var(--tzr-chip-bg);\r\n  color: var(--tzr-accent);\r\n  font-family: inherit;\r\n  font-size: 14px;\r\n  cursor: pointer;\r\n  transition: background 0.15s ease, border-color 0.15s ease;\n}\n.tzr-outline-btn:hover {\r\n  border-color: var(--tzr-accent);\r\n  background: var(--tzr-accent-soft);\n}\n.tzr-outline-btn.is-small {\r\n  height: 30px;\r\n  padding: 0 10px;\r\n  font-size: 13px;\n}\n.tzr-primary-btn {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 8px;\r\n  height: 42px;\r\n  padding: 0 22px;\r\n  border: 0;\r\n  border-radius: 10px;\r\n  background: var(--tzr-accent);\r\n  color: #fff;\r\n  font-family: inherit;\r\n  font-size: 15px;\r\n  font-weight: 600;\r\n  cursor: pointer;\r\n  transition: filter 0.15s ease;\n}\n.tzr-primary-btn:hover:not(:disabled) {\r\n  filter: brightness(1.06);\n}\n.tzr-primary-btn:disabled {\r\n  background: var(--tzr-fill);\r\n  color: var(--tzr-text-3);\r\n  cursor: not-allowed;\n}\n.tzr-icon-btn {\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  width: 28px;\r\n  height: 28px;\r\n  padding: 0;\r\n  border: 0;\r\n  border-radius: 6px;\r\n  background: transparent;\r\n  color: var(--tzr-text-3);\r\n  cursor: pointer;\n}\n.tzr-icon-btn:hover {\r\n  background: var(--tzr-fill);\r\n  color: var(--tzr-text);\n}\n.tzr-drop-mask {\r\n  position: absolute;\r\n  z-index: 20;\r\n  inset: 8px;\r\n  display: flex;\r\n  flex-direction: column;\r\n  align-items: center;\r\n  justify-content: center;\r\n  gap: 8px;\r\n  border: 2px dashed var(--tzr-accent);\r\n  border-radius: 14px;\r\n  background: var(--tzr-accent-soft);\r\n  color: var(--tzr-accent);\r\n  pointer-events: none;\n}\n.tzr-drop-mask p {\r\n  margin: 0;\r\n  font-size: 15px;\n}\n.tzr-toast {\r\n  position: absolute;\r\n  z-index: 30;\r\n  bottom: 116px;\r\n  left: 50%;\r\n  padding: 10px 18px;\r\n  border-radius: 10px;\r\n  background: rgba(23, 25, 29, 0.92);\r\n  color: #fff;\r\n  font-size: 13px;\r\n  transform: translateX(-50%);\n}\n.tzr-fade-enter-active,\r\n.tzr-fade-leave-active {\r\n  transition: opacity 0.18s ease;\n}\n.tzr-fade-enter-from,\r\n.tzr-fade-leave-to {\r\n  opacity: 0;\n}\n.tzr-mask {\r\n  position: absolute;\r\n  z-index: 40;\r\n  inset: 0;\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  background: rgba(15, 23, 42, 0.35);\n}\n.tzr-sheet {\r\n  display: flex;\r\n  flex-direction: column;\r\n  width: min(560px, 88%);\r\n  /* 长弹层只让正文滚动，标题与按钮始终可见。*/\r\n  max-height: calc(100% - 32px);\r\n  overflow: hidden;\r\n  border-radius: 14px;\r\n  background: var(--tzr-panel);\r\n  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.3);\n}\n.tzr-sheet-head {\r\n  display: flex;\r\n  flex: none;\r\n  align-items: center;\r\n  justify-content: space-between;\r\n  padding: 16px 20px 10px;\n}\n.tzr-sheet-head h2 {\r\n  margin: 0;\r\n  font-size: 16px;\n}\n.tzr-sheet-body {\r\n  flex: 1 1 auto;\r\n  min-height: 0;\r\n  overflow: auto;\r\n  padding: 0 20px 12px;\r\n  color: var(--tzr-text-2);\r\n  font-size: 13px;\n}\n.tzr-sheet-line {\r\n  margin: 0 0 8px;\n}\n.tzr-sheet-list {\r\n  margin: 0;\r\n  padding: 0;\r\n  list-style: none;\n}\n.tzr-sheet-list li {\r\n  display: flex;\r\n  align-items: baseline;\r\n  justify-content: space-between;\r\n  gap: 12px;\r\n  padding: 6px 0;\r\n  border-bottom: 1px solid var(--tzr-line-soft);\n}\n.tzr-sheet-name {\r\n  overflow: hidden;\r\n  color: var(--tzr-text);\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\n}\n.tzr-sheet-reason {\r\n  flex: none;\r\n  color: var(--tzr-warn);\r\n  font-size: 12px;\n}\n.tzr-sheet-more {\r\n  color: var(--tzr-text-3);\r\n  justify-content: flex-start;\n}\n.tzr-sheet-foot {\r\n  display: flex;\r\n  flex: none;\r\n  justify-content: flex-end;\r\n  gap: 10px;\r\n  padding: 14px 20px 18px;\r\n  border-top: 1px solid var(--tzr-line-soft);\n}\n.is-warn {\r\n  color: var(--tzr-warn);\n}\r\n"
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
VueRuntime.nextTick;
VueRuntime.nodeOps;
const normalizeClass = VueRuntime.normalizeClass;
VueRuntime.normalizeProps;
VueRuntime.normalizeStyle;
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
const renderSlot = VueRuntime.renderSlot;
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
VueRuntime.vModelText;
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
const _hoisted_1$b = ["width", "height", "stroke-width", "innerHTML"];
const _sfc_main$b = {
  __name: "UiIcon",
  props: {
    /** 图标名。 */
    name: { type: String, required: true },
    /** 尺寸（像素）。 */
    size: { type: [Number, String], default: 20 },
    /** 线宽。 */
    width: { type: [Number, String], default: 1.7 }
  },
  setup(__props) {
    const props = __props;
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
    };
    const icon = () => ICONS[props.name] || ICONS.docLine;
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("svg", {
        class: normalizeClass(["tzr-icon", { "is-filled": icon().filled }]),
        width: __props.size,
        height: __props.size,
        viewBox: "0 0 24 24",
        "stroke-width": __props.width,
        "aria-hidden": "true",
        innerHTML: icon().body
      }, null, 10, _hoisted_1$b);
    };
  }
};
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _hoisted_1$a = ["data-source", "data-count"];
const _hoisted_2$8 = { class: "tzr-brand" };
const _hoisted_3$8 = { class: "tzr-modes" };
const _hoisted_4$8 = ["onClick"];
const _hoisted_5$8 = { class: "tzr-head-tools" };
const _hoisted_6$7 = ["title", "disabled"];
const _hoisted_7$6 = { class: "tzr-tool-label" };
const _sfc_main$a = {
  __name: "AppHeader",
  props: {
    /** 当前模式。 */
    mode: { type: String, default: "find" },
    /** 模式列表。 */
    modes: { type: Array, default: () => [] },
    /** 来源描述对象 { kind, label, detail }。 */
    source: { type: Object, default: null },
    /** 列表里的文件数。 */
    count: { type: Number, default: 0 },
    /** 是否正在读取。 */
    busy: { type: Boolean, default: false }
  },
  emits: ["set-mode", "refresh-source"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const sourceHint = computed(() => {
      var _a;
      const label = ((_a = props.source) == null ? void 0 : _a.label) || "还没有文件";
      const count = props.count ? ` · ${props.count} 个` : "";
      return `当前来源：${label}${count}`;
    });
    return (_ctx, _cache) => {
      var _a;
      return openBlock(), createElementBlock("header", {
        class: "tzr-head",
        "data-source": ((_a = __props.source) == null ? void 0 : _a.label) || "",
        "data-count": __props.count
      }, [
        createElementVNode("span", _hoisted_2$8, [
          createVNode(_sfc_main$b, {
            name: "tag",
            size: 18
          }),
          _cache[1] || (_cache[1] = createElementVNode("b", null, "批量重命名", -1))
        ]),
        createElementVNode("nav", _hoisted_3$8, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(__props.modes, (item) => {
            return openBlock(), createElementBlock("button", {
              key: item.value,
              class: normalizeClass(["tzr-mode-chip", { "is-active": __props.mode === item.value }]),
              type: "button",
              onClick: ($event) => emit("set-mode", item.value)
            }, [
              createVNode(_sfc_main$b, {
                name: item.icon,
                size: 16
              }, null, 8, ["name"]),
              createElementVNode("span", null, toDisplayString(item.label), 1)
            ], 10, _hoisted_4$8);
          }), 128))
        ]),
        createElementVNode("div", _hoisted_5$8, [
          createElementVNode("button", {
            class: "tzr-text-btn",
            type: "button",
            title: `${sourceHint.value}；点这里重新识别`,
            disabled: __props.busy,
            onClick: _cache[0] || (_cache[0] = ($event) => emit("refresh-source"))
          }, [
            createVNode(_sfc_main$b, {
              name: "refresh",
              size: 16
            }),
            createElementVNode("span", _hoisted_7$6, toDisplayString(__props.busy ? "读取中…" : "重新识别"), 1)
          ], 8, _hoisted_6$7)
        ])
      ], 8, _hoisted_1$a);
    };
  }
};
const AppHeader = /* @__PURE__ */ _export_sfc(_sfc_main$a, [["__scopeId", "data-v-0bfc37d3"]]);
const _hoisted_1$9 = {
  key: 0,
  class: "tzr-field-label"
};
const _hoisted_2$7 = ["rows", "value", "placeholder", "disabled"];
const _hoisted_3$7 = ["value", "disabled"];
const _hoisted_4$7 = ["value"];
const _hoisted_5$7 = ["type", "value", "placeholder", "disabled"];
const _hoisted_6$6 = {
  key: 5,
  class: "tzr-field-caret"
};
const _hoisted_7$5 = {
  key: 6,
  class: "tzr-field-suffix"
};
const _sfc_main$9 = {
  __name: "UiField",
  props: {
    /** 绑定值。 */
    modelValue: { type: [String, Number], default: "" },
    /** 占位文字。 */
    placeholder: { type: String, default: "" },
    /** 字段标签，显示在值上方。 */
    label: { type: String, default: "" },
    /** 原生 type。 */
    type: { type: String, default: "text" },
    /** 是否多行。 */
    multiline: { type: Boolean, default: false },
    /** 多行行数。 */
    rows: { type: [Number, String], default: 2 },
    /** 下拉选项，传入后渲染为 select。 */
    options: { type: Array, default: null },
    /** 尺寸：lg 用于主要输入框。 */
    size: { type: String, default: "md" },
    /** 是否禁用。 */
    disabled: { type: Boolean, default: false },
    /** 是否铺满宽度。 */
    block: { type: Boolean, default: true },
    /** 后缀附加文字。 */
    suffix: { type: String, default: "" },
    /** 输入框后是否显示清除按钮。 */
    clearable: { type: Boolean, default: false }
  },
  emits: ["update:modelValue", "change", "enter"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const isSelect = computed(() => Array.isArray(props.options));
    function onInput(event) {
      emit("update:modelValue", event.target.value);
    }
    function onChange(event) {
      emit("update:modelValue", event.target.value);
      emit("change", event.target.value);
    }
    function onEnter() {
      emit("enter");
    }
    function clear() {
      emit("update:modelValue", "");
      emit("change", "");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("label", {
        class: normalizeClass(["tzr-field", [`is-${__props.size}`, { "is-multiline": __props.multiline, "is-disabled": __props.disabled, "is-block": __props.block, "has-suffix": __props.suffix }]])
      }, [
        __props.label ? (openBlock(), createElementBlock("span", _hoisted_1$9, toDisplayString(__props.label), 1)) : createCommentVNode("", true),
        __props.multiline ? (openBlock(), createElementBlock("textarea", {
          key: 1,
          class: "tzr-field-input",
          rows: __props.rows,
          value: __props.modelValue,
          placeholder: __props.placeholder,
          disabled: __props.disabled,
          onInput
        }, null, 40, _hoisted_2$7)) : isSelect.value ? (openBlock(), createElementBlock("select", {
          key: 2,
          class: "tzr-field-input is-select",
          value: __props.modelValue,
          disabled: __props.disabled,
          onChange
        }, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(__props.options, (option) => {
            return openBlock(), createElementBlock("option", {
              key: option.value,
              value: option.value
            }, toDisplayString(option.label), 9, _hoisted_4$7);
          }), 128))
        ], 40, _hoisted_3$7)) : (openBlock(), createElementBlock("input", {
          key: 3,
          class: "tzr-field-input",
          type: __props.type,
          value: __props.modelValue,
          placeholder: __props.placeholder,
          disabled: __props.disabled,
          onInput,
          onKeyup: withKeys(onEnter, ["enter"])
        }, null, 40, _hoisted_5$7)),
        __props.clearable && __props.modelValue ? (openBlock(), createElementBlock("button", {
          key: 4,
          class: "tzr-field-clear",
          type: "button",
          title: "清空",
          onClick: withModifiers(clear, ["prevent"])
        }, [
          createVNode(_sfc_main$b, {
            name: "close",
            size: 14
          })
        ])) : createCommentVNode("", true),
        isSelect.value ? (openBlock(), createElementBlock("span", _hoisted_6$6, [
          createVNode(_sfc_main$b, {
            name: "chevronDown",
            size: 18
          })
        ])) : createCommentVNode("", true),
        __props.suffix ? (openBlock(), createElementBlock("span", _hoisted_7$5, toDisplayString(__props.suffix), 1)) : createCommentVNode("", true)
      ], 2);
    };
  }
};
const UiField = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["__scopeId", "data-v-a8427982"]]);
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;
const INVALID_CHARS = /[\\/:*?"<>|\u0000-\u001f]/;
const WINDOWS_MAX_NAME = 255;
function splitName(name) {
  const text = String(name ?? "");
  const dot = text.lastIndexOf(".");
  if (dot <= 0) return { stem: text, extension: "" };
  return { stem: text.slice(0, dot), extension: text.slice(dot) };
}
function dirnameOf(path) {
  const text = String(path ?? "");
  const index = Math.max(text.lastIndexOf("\\"), text.lastIndexOf("/"));
  return index <= 0 ? text.slice(0, index + 1) || "" : text.slice(0, index);
}
function basenameOf(path) {
  const text = String(path ?? "");
  const index = Math.max(text.lastIndexOf("\\"), text.lastIndexOf("/"));
  return index < 0 ? text : text.slice(index + 1);
}
function joinPath(directory, name) {
  const dir = String(directory ?? "");
  if (!dir) return String(name ?? "");
  const separator = dir.includes("\\") ? "\\" : "/";
  return dir.endsWith(separator) ? `${dir}${name}` : `${dir}${separator}${name}`;
}
function pathKeyOf(path) {
  return String(path ?? "").replace(/\//g, "\\").toLowerCase();
}
function isAbsolutePathLine(line) {
  const text = String(line ?? "").trim();
  if (!text) return false;
  if (/^[a-zA-Z]:[\\/]/.test(text)) return true;
  if (/^\\\\[^\\/]/.test(text)) return true;
  return /^\/(?!\/)/.test(text);
}
function splitPathCandidates(line) {
  const text = line.trim();
  if (!text) return [];
  const quoted = text.match(/"[^"]+"/g);
  if (quoted && quoted.length > 1) return quoted;
  return [text];
}
function normalizePathText(raw) {
  let line = String(raw ?? "").trim().replace(/^"|"$/g, "");
  if (/^file:\/\//i.test(line)) {
    try {
      line = decodeURIComponent(line.replace(/^file:\/\//i, "").replace(/^\/([a-zA-Z]:)/, "$1"));
    } catch {
      line = line.replace(/^file:\/\//i, "");
    }
  }
  return line.trim();
}
function parsePathList(text) {
  if (typeof text !== "string" || !text.trim()) return [];
  const seen = /* @__PURE__ */ new Set();
  const paths = [];
  for (const rawLine of text.replace(/\r/g, "").split("\n")) {
    if (/^\s*#/.test(rawLine)) continue;
    for (const candidate of splitPathCandidates(rawLine)) {
      const line = normalizePathText(candidate);
      if (!isAbsolutePathLine(line)) continue;
      const key = pathKeyOf(line);
      if (seen.has(key)) continue;
      seen.add(key);
      paths.push(line);
    }
  }
  return paths;
}
function normalizeEntry(raw, index = 0) {
  const path = String((raw == null ? void 0 : raw.path) ?? "");
  const name = String((raw == null ? void 0 : raw.name) || basenameOf(path) || "");
  const parts = splitName(name);
  const key = (raw == null ? void 0 : raw.key) || (path ? `p:${pathKeyOf(path)}` : `n:${index}:${name}`);
  return {
    key,
    path,
    hasPath: Boolean(path),
    directory: String((raw == null ? void 0 : raw.directory) ?? dirnameOf(path)),
    name,
    stem: String((raw == null ? void 0 : raw.stem) ?? parts.stem),
    extension: String((raw == null ? void 0 : raw.extension) ?? parts.extension),
    isDirectory: Boolean(raw == null ? void 0 : raw.isDirectory),
    size: Number(raw == null ? void 0 : raw.size) || 0,
    modifiedAt: Number(raw == null ? void 0 : raw.modifiedAt) || 0,
    createdAt: Number(raw == null ? void 0 : raw.createdAt) || Number(raw == null ? void 0 : raw.modifiedAt) || 0,
    hidden: Boolean(raw == null ? void 0 : raw.hidden)
  };
}
function naturalCompare(left, right) {
  const a = String(left ?? "");
  const b = String(right ?? "");
  const chunk = /(\d+)|(\D+)/g;
  const leftParts = a.match(chunk) || [];
  const rightParts = b.match(chunk) || [];
  for (let index = 0; index < Math.max(leftParts.length, rightParts.length); index += 1) {
    const leftPart = leftParts[index];
    const rightPart = rightParts[index];
    if (leftPart === void 0) return -1;
    if (rightPart === void 0) return 1;
    const leftNumber = Number(leftPart);
    const rightNumber = Number(rightPart);
    if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber) && /^\d/.test(leftPart) && /^\d/.test(rightPart)) {
      if (leftNumber !== rightNumber) return leftNumber - rightNumber;
      continue;
    }
    const result = leftPart.localeCompare(rightPart, "zh-Hans-CN", { sensitivity: "base" });
    if (result) return result;
  }
  return 0;
}
const SORT_OPTIONS = [
  { value: "name", label: "按名称" },
  { value: "path", label: "按完整路径" },
  { value: "modified", label: "按修改时间" },
  { value: "created", label: "按创建时间" },
  { value: "size", label: "按文件大小" },
  { value: "extension", label: "按扩展名" },
  { value: "manual", label: "按自定义顺序" }
];
function sortEntries(entries, key, direction = "asc") {
  const sign = direction === "desc" ? -1 : 1;
  const sorted = [...entries];
  if (key === "manual") return sorted;
  sorted.sort((left, right) => {
    switch (key) {
      case "path":
        return sign * naturalCompare(left.path, right.path);
      case "modified":
        return sign * (left.modifiedAt - right.modifiedAt) || naturalCompare(left.name, right.name);
      case "created":
        return sign * (left.createdAt - right.createdAt) || naturalCompare(left.name, right.name);
      case "size":
        return sign * (left.size - right.size) || naturalCompare(left.name, right.name);
      case "extension":
        return sign * naturalCompare(left.extension, right.extension) || naturalCompare(left.name, right.name);
      default:
        return sign * naturalCompare(left.name, right.name);
    }
  });
  return sorted;
}
function filterEntries(entries, filter = {}) {
  const keyword = String(filter.keyword || "").trim().toLowerCase();
  const extension = String(filter.extension || "").trim().toLowerCase().replace(/^\./, "");
  return entries.filter((entry) => {
    var _a;
    if (filter.onlySelected && !((_a = filter.isSelected) == null ? void 0 : _a.call(filter, entry))) return false;
    if (extension && entry.extension.replace(/^\./, "").toLowerCase() !== extension) return false;
    if (keyword && !entry.name.toLowerCase().includes(keyword)) return false;
    return true;
  });
}
function validateName(name) {
  const text = String(name ?? "");
  const issues = [];
  if (!text.trim()) issues.push({ code: "empty", message: "名称为空" });
  if (INVALID_CHARS.test(text)) issues.push({ code: "invalid-char", message: '包含 \\ / : * ? " < > | 等非法字符' });
  if (/[. ]$/.test(text)) issues.push({ code: "trailing", message: "不能以点或空格结尾" });
  if (WINDOWS_RESERVED.test(text)) issues.push({ code: "reserved", message: "与系统保留名冲突" });
  if (text.length > WINDOWS_MAX_NAME) issues.push({ code: "too-long", message: `名称超过 ${WINDOWS_MAX_NAME} 个字符` });
  const parts = splitName(text);
  if (/^[. ]+$/.test(parts.stem)) issues.push({ code: "invalid-char", message: "主名不能只有点或空格" });
  return issues;
}
function diffName(before, after) {
  const left = String(before ?? "");
  const right = String(after ?? "");
  if (left === right) return [{ text: right, changed: false }];
  let prefix = 0;
  while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) prefix += 1;
  let suffix = 0;
  while (suffix < left.length - prefix && suffix < right.length - prefix && left[left.length - 1 - suffix] === right[right.length - 1 - suffix]) suffix += 1;
  const segments = [];
  if (prefix) segments.push({ text: right.slice(0, prefix), changed: false });
  const middle = right.slice(prefix, right.length - suffix);
  if (middle) segments.push({ text: middle, changed: true });
  if (suffix) segments.push({ text: right.slice(right.length - suffix), changed: false });
  return segments.length ? segments : [{ text: right, changed: true }];
}
function planRenameOrder(items) {
  const byFrom = new Map(items.map((item) => [pathKeyOf(item.from), item]));
  const targets = new Set(items.map((item) => pathKeyOf(item.to)));
  const steps = [];
  const done = /* @__PURE__ */ new Set();
  let progressed = true;
  const pending = new Set(items.map((item) => pathKeyOf(item.from)));
  while (pending.size && progressed) {
    progressed = false;
    for (const key of [...pending]) {
      const item = byFrom.get(key);
      if (!item) {
        pending.delete(key);
        continue;
      }
      const occupies = targets.has(pathKeyOf(item.to)) && pending.has(pathKeyOf(item.to));
      if (occupies) continue;
      steps.push({ from: item.from, to: item.to });
      pending.delete(key);
      done.add(key);
      progressed = true;
    }
  }
  const cycling = [...pending].map((key) => byFrom.get(key));
  const temporary = [];
  cycling.forEach((item, index) => {
    const temp = `${item.from}.toolzen-tmp-${index + 1}`;
    temporary.push(temp);
    steps.push({ from: item.from, to: temp });
  });
  cycling.forEach((item, index) => {
    steps.push({ from: temporary[index], to: item.to });
  });
  return steps;
}
function buildPowerShellScript(items) {
  const steps = planRenameOrder(items);
  const lines = [
    "# ToolZen 批量重命名脚本（由插件生成，请先确认内容再执行）",
    "$ErrorActionPreference = 'Stop'",
    `# 共 ${steps.length} 步`
  ];
  for (const step of steps) {
    const quote = (value) => `'${String(value).replace(/'/g, "''")}'`;
    lines.push(`Rename-Item -LiteralPath ${quote(step.from)} -NewName ${quote(basenameOf(step.to))}`);
  }
  return lines.join("\r\n");
}
const DEMO_ENTRIES = [
  { name: "【官网】2023年度产品设计规范 V2.0（最终版）.pdf", size: 4831e3, modifiedAt: 17055648e5 },
  { name: "IMG_20240118_093012.jpg", size: 2451e3, modifiedAt: 17055432e5 },
  { name: "会议纪要-2024-03-05.docx", size: 38100, modifiedAt: 17095968e5 },
  { name: "项目源码备份 (1).zip", size: 15872e3, modifiedAt: 17092512e5 },
  { name: "屏幕截图 2024-02-11 155501.png", size: 892e3, modifiedAt: 17076384e5 },
  { name: "第03集 产品介绍.mp4", size: 268435e3, modifiedAt: 170712e7 },
  { name: "广告投放数据_2023.xlsx", size: 156e3, modifiedAt: 17040672e5 },
  { name: "Screenshot_2024-01-05_at_10.32.44.png", size: 654e3, modifiedAt: 17044128e5 }
].map((item, index) => normalizeEntry({
  path: `C:\\示例\\下载\\${item.name}`,
  directory: "C:\\示例\\下载",
  name: item.name,
  size: item.size,
  modifiedAt: item.modifiedAt,
  createdAt: item.modifiedAt - 864e5
}, index));
const _hoisted_1$8 = { class: "tzr-bar-wrap" };
const _hoisted_2$6 = {
  key: 0,
  class: "tzr-filter-bar"
};
const _hoisted_3$6 = { class: "tzr-check" };
const _hoisted_4$6 = { class: "tzr-bar" };
const _hoisted_5$6 = { class: "tzr-sort" };
const _hoisted_6$5 = {
  key: 0,
  class: "tzr-sort-menu"
};
const _hoisted_7$4 = ["onClick"];
const _hoisted_8$4 = { class: "tzr-bar-count" };
const _hoisted_9$4 = {
  key: 0,
  class: "tzr-bar-problem"
};
const _hoisted_10$4 = ["disabled"];
const _sfc_main$8 = {
  __name: "BottomBar",
  props: {
    /** 过滤条件对象（直接改属性）。 */
    filter: { type: Object, required: true },
    /** 是否展开过滤栏。 */
    filterOpen: { type: Boolean, default: false },
    /** 排序字段。 */
    sortKey: { type: String, default: "name" },
    /** 排序方向。 */
    sortDir: { type: String, default: "asc" },
    /** 已选条目数。 */
    selectedCount: { type: Number, default: 0 },
    /** 列表条目总数。 */
    totalCount: { type: Number, default: 0 },
    /** 会被改名的条目数。 */
    changedCount: { type: Number, default: 0 },
    /** 存在问题的条目数。 */
    problemCount: { type: Number, default: 0 },
    /** 是否存在可撤销的批次。 */
    hasUndo: { type: Boolean, default: false },
    /** 宿主是否提供文件写入能力。 */
    hasFileApi: { type: Boolean, default: false },
    /** 是否正在执行。 */
    executing: { type: Boolean, default: false },
    /** 是否全部勾选。 */
    allSelected: { type: Boolean, default: false }
  },
  emits: ["add-files", "add-folder", "toggle-filter", "set-sort", "execute", "undo", "toggle-all"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const menuOpen = ref(false);
    const sortLabel = computed(() => {
      const option = SORT_OPTIONS.find((item) => item.value === props.sortKey);
      const name = option ? option.label : "按名称";
      return `${name}${props.sortDir === "desc" ? "降序" : "升序"}`;
    });
    const primaryLabel = computed(() => {
      if (!props.hasFileApi) return "复制重命名脚本";
      return props.changedCount > 0 ? `执行重命名（${props.changedCount}）` : "执行重命名";
    });
    const canExecute = computed(() => props.totalCount > 0 && (props.changedCount > 0 || props.problemCount > 0) && !props.executing);
    function chooseSort(key) {
      if (key === props.sortKey) emit("set-sort", { key, dir: props.sortDir === "asc" ? "desc" : "asc" });
      else emit("set-sort", { key, dir: "asc" });
      menuOpen.value = false;
    }
    function onDocumentPointerDown(event) {
      var _a, _b;
      if (!menuOpen.value) return;
      if ((_b = (_a = event.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, ".tzr-sort")) return;
      menuOpen.value = false;
    }
    function onKeydown(event) {
      if (event.key === "Escape") menuOpen.value = false;
    }
    onMounted(() => {
      document.addEventListener("pointerdown", onDocumentPointerDown);
      document.addEventListener("keydown", onKeydown);
    });
    onBeforeUnmount(() => {
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      document.removeEventListener("keydown", onKeydown);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$8, [
        __props.filterOpen ? (openBlock(), createElementBlock("div", _hoisted_2$6, [
          _cache[12] || (_cache[12] = createElementVNode("span", { class: "tzr-inline-label" }, "名称包含", -1)),
          createVNode(UiField, {
            modelValue: __props.filter.keyword,
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => __props.filter.keyword = $event),
            block: false,
            placeholder: "关键字",
            clearable: ""
          }, null, 8, ["modelValue"]),
          _cache[13] || (_cache[13] = createElementVNode("span", { class: "tzr-inline-label" }, "扩展名", -1)),
          createVNode(UiField, {
            modelValue: __props.filter.extension,
            "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => __props.filter.extension = $event),
            block: false,
            placeholder: "如 jpg",
            clearable: ""
          }, null, 8, ["modelValue"]),
          createElementVNode("label", _hoisted_3$6, [
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => __props.filter.onlySelected = $event),
              type: "checkbox"
            }, null, 512), [
              [vModelCheckbox, __props.filter.onlySelected]
            ]),
            _cache[11] || (_cache[11] = createTextVNode(" 只看勾选项", -1))
          ]),
          _cache[14] || (_cache[14] = createElementVNode("span", { class: "tzr-spacer" }, null, -1)),
          _cache[15] || (_cache[15] = createElementVNode("span", { class: "tzr-hint" }, "过滤只影响显示与编号顺序，执行时按显示顺序处理勾选项", -1))
        ])) : createCommentVNode("", true),
        createElementVNode("footer", _hoisted_4$6, [
          createElementVNode("button", {
            class: "tzr-bar-btn",
            type: "button",
            title: "导入文件夹",
            onClick: _cache[3] || (_cache[3] = ($event) => emit("add-folder"))
          }, [
            createVNode(_sfc_main$b, {
              name: "folderIn",
              size: 21
            })
          ]),
          _cache[18] || (_cache[18] = createElementVNode("span", { class: "tzr-bar-divider" }, null, -1)),
          createElementVNode("button", {
            class: "tzr-bar-btn",
            type: "button",
            title: "添加文件",
            onClick: _cache[4] || (_cache[4] = ($event) => emit("add-files"))
          }, [
            createVNode(_sfc_main$b, {
              name: "fileAdd",
              size: 21
            })
          ]),
          _cache[19] || (_cache[19] = createElementVNode("span", { class: "tzr-bar-divider" }, null, -1)),
          createElementVNode("button", {
            class: normalizeClass(["tzr-bar-btn", { "is-active": __props.filterOpen }]),
            type: "button",
            title: "过滤与筛选",
            onClick: _cache[5] || (_cache[5] = ($event) => emit("toggle-filter"))
          }, [
            createVNode(_sfc_main$b, {
              name: "filter",
              size: 21
            })
          ], 2),
          _cache[20] || (_cache[20] = createElementVNode("span", { class: "tzr-bar-divider" }, null, -1)),
          createElementVNode("div", _hoisted_5$6, [
            createElementVNode("button", {
              class: "tzr-sort-chip",
              type: "button",
              onClick: _cache[6] || (_cache[6] = ($event) => menuOpen.value = !menuOpen.value)
            }, [
              createVNode(_sfc_main$b, {
                name: "sort",
                size: 18
              }),
              createElementVNode("span", null, "排序 · " + toDisplayString(sortLabel.value), 1)
            ]),
            menuOpen.value ? (openBlock(), createElementBlock("div", _hoisted_6$5, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(unref(SORT_OPTIONS), (option) => {
                return openBlock(), createElementBlock("button", {
                  key: option.value,
                  type: "button",
                  class: normalizeClass(["tzr-sort-item", { "is-active": option.value === __props.sortKey }]),
                  onClick: ($event) => chooseSort(option.value)
                }, [
                  createElementVNode("span", null, toDisplayString(option.label), 1),
                  option.value === __props.sortKey ? (openBlock(), createBlock(_sfc_main$b, {
                    key: 0,
                    name: __props.sortDir === "asc" ? "arrowUp" : "arrowDown",
                    size: 14
                  }, null, 8, ["name"])) : createCommentVNode("", true)
                ], 10, _hoisted_7$4);
              }), 128)),
              _cache[16] || (_cache[16] = createElementVNode("div", { class: "tzr-sort-sep" }, null, -1)),
              createElementVNode("button", {
                type: "button",
                class: "tzr-sort-item",
                onClick: _cache[7] || (_cache[7] = ($event) => {
                  emit("set-sort", { key: __props.sortKey, dir: __props.sortDir === "asc" ? "desc" : "asc" });
                  menuOpen.value = false;
                })
              }, [
                createElementVNode("span", null, "切换为" + toDisplayString(__props.sortDir === "asc" ? "降序" : "升序"), 1)
              ])
            ])) : createCommentVNode("", true)
          ]),
          createElementVNode("button", {
            class: "tzr-text-btn",
            type: "button",
            onClick: _cache[8] || (_cache[8] = ($event) => emit("toggle-all"))
          }, toDisplayString(__props.allSelected ? "取消全选" : "全选"), 1),
          createElementVNode("span", _hoisted_8$4, "已选 " + toDisplayString(__props.selectedCount) + " 个文件", 1),
          __props.problemCount ? (openBlock(), createElementBlock("span", _hoisted_9$4, "其中 " + toDisplayString(__props.problemCount) + " 项有问题", 1)) : createCommentVNode("", true),
          _cache[21] || (_cache[21] = createElementVNode("span", { class: "tzr-spacer" }, null, -1)),
          __props.hasUndo ? (openBlock(), createElementBlock("button", {
            key: 1,
            class: "tzr-outline-btn",
            type: "button",
            onClick: _cache[9] || (_cache[9] = ($event) => emit("undo"))
          }, [
            createVNode(_sfc_main$b, {
              name: "undo",
              size: 16
            }),
            _cache[17] || (_cache[17] = createElementVNode("span", null, "撤销上次重命名", -1))
          ])) : createCommentVNode("", true),
          createElementVNode("button", {
            class: "tzr-primary-btn",
            type: "button",
            disabled: !canExecute.value,
            onClick: _cache[10] || (_cache[10] = ($event) => emit("execute"))
          }, [
            createVNode(_sfc_main$b, {
              name: __props.hasFileApi ? "play" : "clipboard",
              size: 17
            }, null, 8, ["name"]),
            createElementVNode("span", null, toDisplayString(__props.executing ? "执行中…" : primaryLabel.value), 1)
          ], 8, _hoisted_10$4)
        ])
      ]);
    };
  }
};
const BottomBar = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["__scopeId", "data-v-ed9968ca"]]);
const CN_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const CN_UPPER_DIGITS = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
const CN_UNITS = ["", "十", "百", "千"];
const CN_UPPER_UNITS = ["", "拾", "佰", "仟"];
const CN_SECTIONS = ["", "万", "亿", "万亿"];
const ROMAN_TABLE = [
  [1e3, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"]
];
const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟㊱㊲㊳㊴㊵㊶㊷㊸㊹㊺㊻㊼㊽㊾㊿";
const NUMBER_TYPES = [
  { value: "arabic", label: "阿拉伯数字", sample: "1 2 3" },
  { value: "arabicFull", label: "全角数字", sample: "１ ２ ３" },
  { value: "chinese", label: "中文数字", sample: "一 二 三" },
  { value: "chineseUpper", label: "中文大写", sample: "壹 贰 叁" },
  { value: "roman", label: "罗马数字", sample: "I II III" },
  { value: "romanLower", label: "罗马小写", sample: "i ii iii" },
  { value: "alphaUpper", label: "大写字母", sample: "A B C" },
  { value: "alphaLower", label: "小写字母", sample: "a b c" },
  { value: "circled", label: "带圈数字", sample: "① ② ③" }
];
const DATE_FORMATS = [
  "YYYY-MM-DD",
  "YYYYMMDD",
  "YYYY.MM.DD",
  "YYYY年MM月DD日",
  "MM-DD",
  "YYYY-MM-DD_HH-mm-ss",
  "YYYYMMDD-HHmmss",
  "HH-mm-ss"
];
const SEQUENCE_VALUE_LIMIT = 1e15;
const MAX_SEQUENCE_SECTIONS = 8;
const MAX_SEQUENCE_CHARS = 32;
function normalizeSequenceValue(value) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return 1;
  if (numeric > SEQUENCE_VALUE_LIMIT) return SEQUENCE_VALUE_LIMIT;
  if (numeric < -SEQUENCE_VALUE_LIMIT) return -SEQUENCE_VALUE_LIMIT;
  return numeric;
}
function toSequenceNumber(value, fallback = 1) {
  const numeric = Number(value);
  if (!numeric) return fallback;
  if (!Number.isFinite(numeric)) return fallback;
  return numeric;
}
function toChineseNumber(value, upper) {
  const digits = upper ? CN_UPPER_DIGITS : CN_DIGITS;
  const units = upper ? CN_UPPER_UNITS : CN_UNITS;
  if (value === 0) return digits[0];
  if (value < 0) return `负${toChineseNumber(-value, upper)}`;
  if (!Number.isFinite(value)) return String(value);
  const sections = [];
  let rest = value;
  while (rest > 0 && sections.length < MAX_SEQUENCE_SECTIONS) {
    sections.push(rest % 1e4);
    rest = Math.floor(rest / 1e4);
  }
  let output = "";
  for (let index = sections.length - 1; index >= 0; index -= 1) {
    const section = sections[index];
    if (!section) {
      if (output && !output.endsWith(digits[0])) output += digits[0];
      continue;
    }
    let text = "";
    let zeroPending = false;
    for (let position = 3; position >= 0; position -= 1) {
      const digit = Math.floor(section / 10 ** position) % 10;
      if (!digit) {
        if (text) zeroPending = true;
        continue;
      }
      if (zeroPending) {
        text += digits[0];
        zeroPending = false;
      }
      text += digits[digit] + units[position];
    }
    output += text + CN_SECTIONS[index];
  }
  return output.replace(/^一十/, "十");
}
function toRomanNumber(value, lower) {
  if (value <= 0 || value > 3999) return String(value);
  let rest = value;
  let output = "";
  for (const [weight, symbol] of ROMAN_TABLE) {
    while (rest >= weight) {
      output += symbol;
      rest -= weight;
    }
  }
  return lower ? output.toLowerCase() : output;
}
function toAlphaNumber(value, upper) {
  if (!Number.isFinite(value)) return String(value);
  let rest = Math.max(1, Math.floor(value));
  let output = "";
  while (rest > 0 && output.length < MAX_SEQUENCE_CHARS) {
    const remainder = (rest - 1) % 26;
    output = String.fromCharCode(97 + remainder) + output;
    rest = Math.floor((rest - 1) / 26);
  }
  return upper ? output.toUpperCase() : output;
}
function formatNumber(value, options = {}) {
  const type = options.type || "arabic";
  const rawWidth = Math.floor(Number(options.pad) || 0);
  const width = Number.isFinite(rawWidth) ? Math.min(Math.max(0, rawWidth), 64) : 0;
  const padChar = options.padChar || "0";
  const safeValue = normalizeSequenceValue(value);
  switch (type) {
    case "arabicFull":
      return String(safeValue).padStart(width, padChar).replace(/[0-9]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 65248));
    case "chinese":
      return toChineseNumber(safeValue, false);
    case "chineseUpper":
      return toChineseNumber(safeValue, true);
    case "roman":
      return toRomanNumber(safeValue, false);
    case "romanLower":
      return toRomanNumber(safeValue, true);
    case "alphaUpper":
      return toAlphaNumber(safeValue, true);
    case "alphaLower":
      return toAlphaNumber(safeValue, false);
    case "circled":
      return safeValue >= 1 && safeValue <= CIRCLED.length ? CIRCLED[safeValue - 1] : `(${safeValue})`;
    default:
      return String(safeValue).padStart(width, padChar);
  }
}
function supportsPadding(type) {
  return type === "arabic" || type === "arabicFull";
}
function formatDate(input, pattern = "YYYY-MM-DD") {
  const date = input instanceof Date ? input : new Date(Number(input) || 0);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value, length = 2) => String(value).padStart(length, "0");
  const tokens = {
    YYYY: String(date.getFullYear()),
    YY: pad(date.getFullYear() % 100),
    MM: pad(date.getMonth() + 1),
    M: String(date.getMonth() + 1),
    DD: pad(date.getDate()),
    D: String(date.getDate()),
    HH: pad(date.getHours()),
    H: String(date.getHours()),
    mm: pad(date.getMinutes()),
    m: String(date.getMinutes()),
    ss: pad(date.getSeconds()),
    s: String(date.getSeconds()),
    SSS: pad(date.getMilliseconds(), 3)
  };
  return String(pattern).replace(/YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s|SSS/g, (token) => tokens[token] ?? token);
}
function formatSize(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value < 0) return "—";
  if (value < 1024) return `${value} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let size = value / 1024;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  return `${size < 10 ? size.toFixed(1) : Math.round(size)} ${units[index]}`;
}
const _hoisted_1$7 = {
  key: 0,
  class: "tzr-list-state"
};
const _hoisted_2$5 = {
  key: 1,
  class: "tzr-list-state is-empty"
};
const _hoisted_3$5 = { class: "tzr-empty-actions" };
const _hoisted_4$5 = { class: "tzr-list-head" };
const _hoisted_5$5 = { class: "tzr-cell-check" };
const _hoisted_6$4 = ["checked"];
const _hoisted_7$3 = { class: "tzr-list-body" };
const _hoisted_8$3 = ["onClick"];
const _hoisted_9$3 = ["checked", "onChange"];
const _hoisted_10$3 = ["title"];
const _hoisted_11$3 = { class: "tzr-name" };
const _hoisted_12$3 = {
  key: 0,
  class: "tzr-dir"
};
const _hoisted_13$3 = { class: "tzr-cell-arrow" };
const _hoisted_14$2 = { class: "tzr-cell-target" };
const _hoisted_15$2 = ["value", "onFocus", "onInput", "onPaste"];
const _hoisted_16$2 = {
  key: 1,
  class: "tzr-target-text"
};
const _hoisted_17$2 = { class: "tzr-cell-size" };
const _hoisted_18$1 = { class: "tzr-cell-time" };
const _hoisted_19$1 = { class: "tzr-cell-status" };
const _hoisted_20$1 = ["title"];
const _hoisted_21$1 = { class: "tzr-cell-actions" };
const _hoisted_22 = ["onClick"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = {
  key: 0,
  class: "tzr-list-more"
};
const RENDER_LIMIT = 400;
const _sfc_main$7 = {
  __name: "FileList",
  props: {
    /** 带目标名称与状态的列表行。 */
    rows: { type: Array, default: () => [] },
    /** 当前模式。 */
    mode: { type: String, default: "find" },
    /** 是否选中。 */
    isSelected: { type: Function, required: true },
    /** 已选数量。 */
    selectedCount: { type: Number, default: 0 },
    /** 当前可见行是否全部选中（由外层按可见列表计算）。 */
    allSelected: { type: Boolean, default: false },
    /** 是否有文件写入能力（决定是否显示「定位」按钮）。 */
    canReveal: { type: Boolean, default: false },
    /** 是否浏览器预览（显示载入示例入口）。 */
    previewMode: { type: Boolean, default: false },
    /** 是否正在读取。 */
    loading: { type: Boolean, default: false }
  },
  emits: ["toggle", "toggle-all", "remove", "set-manual", "paste-lines", "reveal", "load-demo", "read-clipboard"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const anchor = ref(0);
    const visibleRows = computed(() => props.rows.slice(0, RENDER_LIMIT));
    const STATUS_TEXT = {
      ready: "就绪",
      same: "未变化",
      invalid: "名称无效",
      dup: "列表内重名",
      exists: "已存在同名",
      skipped: "已跳过"
    };
    function segments(row) {
      return diffName(row.entry.name, row.target);
    }
    function statusText(row) {
      var _a;
      if (row.status === "invalid" && ((_a = row.issues) == null ? void 0 : _a.length)) return row.issues[0].message;
      return STATUS_TEXT[row.status] || "就绪";
    }
    function onManualInput(row, event) {
      emit("set-manual", { entry: row.entry, value: event.target.value });
    }
    function onManualPaste(row, index, event) {
      var _a;
      const text = ((_a = event.clipboardData) == null ? void 0 : _a.getData("text/plain")) || "";
      if (!/[\r\n]/.test(text)) return;
      event.preventDefault();
      emit("paste-lines", { lines: text.replace(/\r/g, "").split("\n"), start: index });
    }
    function setAnchor(index) {
      anchor.value = index;
    }
    function onListPaste(event) {
      var _a;
      if (props.mode !== "manual") return;
      const text = ((_a = event.clipboardData) == null ? void 0 : _a.getData("text/plain")) || "";
      if (!text.trim()) return;
      event.preventDefault();
      emit("paste-lines", { lines: text.replace(/\r/g, "").split("\n"), start: anchor.value });
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["tzr-list", { "is-manual": __props.mode === "manual" }]),
        onPaste: onListPaste
      }, [
        __props.loading ? (openBlock(), createElementBlock("div", _hoisted_1$7, "正在读取文件信息…")) : !__props.rows.length ? (openBlock(), createElementBlock("div", _hoisted_2$5, [
          createVNode(_sfc_main$b, {
            name: "doc",
            size: 52,
            class: "tzr-empty-icon"
          }),
          _cache[7] || (_cache[7] = createElementVNode("p", { class: "tzr-empty-text" }, "没有识别到文件", -1)),
          _cache[8] || (_cache[8] = createElementVNode("p", { class: "tzr-empty-hint" }, [
            createTextVNode(" 复制文件后用快捷键呼出主窗体即可自动识别；也可以把文件（夹）拖到这里，或复制后在这里按 Ctrl+V， "),
            createElementVNode("br"),
            createTextVNode(" 粘贴一串绝对路径，或用左下角的按钮选择文件与文件夹 ")
          ], -1)),
          createElementVNode("div", _hoisted_3$5, [
            createElementVNode("button", {
              class: "tzr-outline-btn",
              type: "button",
              onClick: _cache[0] || (_cache[0] = ($event) => emit("read-clipboard"))
            }, [
              createVNode(_sfc_main$b, {
                name: "clipboard",
                size: 16
              }),
              _cache[5] || (_cache[5] = createElementVNode("span", null, "读取剪贴板", -1))
            ]),
            __props.previewMode ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "tzr-outline-btn",
              type: "button",
              onClick: _cache[1] || (_cache[1] = ($event) => emit("load-demo"))
            }, [
              createVNode(_sfc_main$b, {
                name: "layers",
                size: 16
              }),
              _cache[6] || (_cache[6] = createElementVNode("span", null, "载入示例数据", -1))
            ])) : createCommentVNode("", true)
          ])
        ])) : (openBlock(), createElementBlock(Fragment, { key: 2 }, [
          createElementVNode("div", _hoisted_4$5, [
            createElementVNode("label", _hoisted_5$5, [
              createElementVNode("input", {
                type: "checkbox",
                checked: __props.allSelected,
                onChange: _cache[2] || (_cache[2] = ($event) => emit("toggle-all", !__props.allSelected))
              }, null, 40, _hoisted_6$4)
            ]),
            _cache[9] || (_cache[9] = createStaticVNode('<span class="tzr-cell-origin" data-v-e1486c66>原名称</span><span class="tzr-cell-arrow" data-v-e1486c66></span><span class="tzr-cell-target" data-v-e1486c66>重命名后</span><span class="tzr-cell-size" data-v-e1486c66>大小</span><span class="tzr-cell-time" data-v-e1486c66>修改时间</span><span class="tzr-cell-status" data-v-e1486c66>状态</span><span class="tzr-cell-actions" data-v-e1486c66></span>', 7))
          ]),
          createElementVNode("div", _hoisted_7$3, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(visibleRows.value, (row, index) => {
              return openBlock(), createElementBlock("div", {
                key: row.entry.key,
                class: normalizeClass(["tzr-row", [`is-${row.status}`, { "is-selected": __props.isSelected(row.entry) }]]),
                onClick: ($event) => setAnchor(index)
              }, [
                createElementVNode("label", {
                  class: "tzr-cell-check",
                  onClick: _cache[3] || (_cache[3] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  createElementVNode("input", {
                    type: "checkbox",
                    checked: __props.isSelected(row.entry),
                    onChange: ($event) => emit("toggle", row.entry)
                  }, null, 40, _hoisted_9$3)
                ]),
                createElementVNode("div", {
                  class: "tzr-cell-origin",
                  title: row.entry.path || row.entry.name
                }, [
                  createElementVNode("span", _hoisted_11$3, toDisplayString(row.entry.name), 1),
                  row.entry.path ? (openBlock(), createElementBlock("span", _hoisted_12$3, toDisplayString(row.entry.directory), 1)) : createCommentVNode("", true)
                ], 8, _hoisted_10$3),
                createElementVNode("span", _hoisted_13$3, [
                  createVNode(_sfc_main$b, {
                    name: "arrowRight",
                    size: 16
                  })
                ]),
                createElementVNode("div", _hoisted_14$2, [
                  __props.mode === "manual" ? (openBlock(), createElementBlock("input", {
                    key: 0,
                    class: "tzr-manual-input",
                    value: row.target,
                    spellcheck: "false",
                    onClick: _cache[4] || (_cache[4] = withModifiers(() => {
                    }, ["stop"])),
                    onFocus: ($event) => setAnchor(index),
                    onInput: ($event) => onManualInput(row, $event),
                    onPaste: ($event) => onManualPaste(row, index, $event)
                  }, null, 40, _hoisted_15$2)) : (openBlock(), createElementBlock("span", _hoisted_16$2, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(segments(row), (segment, segmentIndex) => {
                      return openBlock(), createElementBlock("span", {
                        key: segmentIndex,
                        class: normalizeClass({ "is-changed": segment.changed })
                      }, toDisplayString(segment.text), 3);
                    }), 128))
                  ]))
                ]),
                createElementVNode("span", _hoisted_17$2, toDisplayString(row.entry.isDirectory ? "—" : unref(formatSize)(row.entry.size)), 1),
                createElementVNode("span", _hoisted_18$1, toDisplayString(unref(formatDate)(row.entry.modifiedAt, "YYYY-MM-DD HH:mm") || "—"), 1),
                createElementVNode("span", _hoisted_19$1, [
                  createElementVNode("span", {
                    class: normalizeClass(["tzr-status", `is-${row.status}`]),
                    title: statusText(row)
                  }, toDisplayString(statusText(row)), 11, _hoisted_20$1)
                ]),
                createElementVNode("span", _hoisted_21$1, [
                  __props.canReveal && row.entry.path ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    class: "tzr-icon-btn",
                    type: "button",
                    title: "在文件夹中显示",
                    onClick: withModifiers(($event) => emit("reveal", row.entry), ["stop"])
                  }, [
                    createVNode(_sfc_main$b, {
                      name: "reveal",
                      size: 16
                    })
                  ], 8, _hoisted_22)) : createCommentVNode("", true),
                  createElementVNode("button", {
                    class: "tzr-icon-btn",
                    type: "button",
                    title: "从列表移除",
                    onClick: withModifiers(($event) => emit("remove", row.entry), ["stop"])
                  }, [
                    createVNode(_sfc_main$b, {
                      name: "close",
                      size: 16
                    })
                  ], 8, _hoisted_23)
                ])
              ], 10, _hoisted_8$3);
            }), 128)),
            __props.rows.length > visibleRows.value.length ? (openBlock(), createElementBlock("div", _hoisted_24, " 还有 " + toDisplayString(__props.rows.length - visibleRows.value.length) + " 项未显示，执行时会一并处理 ", 1)) : createCommentVNode("", true)
          ])
        ], 64))
      ], 34);
    };
  }
};
const FileList = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["__scopeId", "data-v-e1486c66"]]);
const _hoisted_1$6 = ["title", "disabled"];
const _sfc_main$6 = {
  __name: "SegChip",
  props: {
    /** 显示文字。 */
    label: { type: String, default: "" },
    /** 是否选中。 */
    active: { type: Boolean, default: false },
    /** 选中配色：blue 用于内容类，pink 用于位置类，plain 用于普通开关。 */
    tone: { type: String, default: "blue" },
    /** 是否禁用。 */
    disabled: { type: Boolean, default: false },
    /** 提示文字。 */
    title: { type: String, default: "" }
  },
  emits: ["click"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("button", {
        class: normalizeClass(["tzr-chip", [`is-${__props.tone}`, { "is-active": __props.active, "is-disabled": __props.disabled }]]),
        type: "button",
        title: __props.title,
        disabled: __props.disabled,
        onClick: _cache[0] || (_cache[0] = ($event) => emit("click"))
      }, [
        renderSlot(_ctx.$slots, "default", {}, () => [
          createTextVNode(toDisplayString(__props.label), 1)
        ], true)
      ], 10, _hoisted_1$6);
    };
  }
};
const SegChip = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["__scopeId", "data-v-6fe0bc87"]]);
const _hoisted_1$5 = { class: "tzr-seq-sample" };
const _sfc_main$5 = {
  __name: "SequenceCard",
  props: {
    /** 编号配置对象。 */
    model: { type: Object, required: true },
    /** 是否使用浮起卡片外观。 */
    floating: { type: Boolean, default: false }
  },
  setup(__props) {
    const props = __props;
    const sample = computed(() => {
      const start = toSequenceNumber(props.model.start, 1);
      const step = toSequenceNumber(props.model.step, 1);
      return [0, 1, 2].map((offset) => formatNumber(start + offset * step, props.model)).join("、");
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["tzr-seq-card", { "is-floating": __props.floating }])
      }, [
        createVNode(UiField, {
          modelValue: __props.model.start,
          "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => __props.model.start = $event),
          label: "开始序号",
          type: "number",
          placeholder: "1"
        }, null, 8, ["modelValue"]),
        createVNode(UiField, {
          modelValue: __props.model.type,
          "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => __props.model.type = $event),
          label: "序号类型",
          options: unref(NUMBER_TYPES)
        }, null, 8, ["modelValue", "options"]),
        createVNode(UiField, {
          modelValue: __props.model.pad,
          "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => __props.model.pad = $event),
          label: "固定位数",
          type: "number",
          placeholder: "0",
          disabled: !unref(supportsPadding)(__props.model.type),
          suffix: "不足补 0"
        }, null, 8, ["modelValue", "disabled"]),
        createVNode(UiField, {
          modelValue: __props.model.step,
          "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => __props.model.step = $event),
          label: "步长",
          type: "number",
          placeholder: "1"
        }, null, 8, ["modelValue"]),
        createElementVNode("div", _hoisted_1$5, "效果：" + toDisplayString(sample.value), 1)
      ], 2);
    };
  }
};
const SequenceCard = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["__scopeId", "data-v-c422d918"]]);
const _hoisted_1$4 = { class: "tzr-mode" };
const _hoisted_2$4 = { class: "tzr-number-row" };
const _hoisted_3$4 = { class: "tzr-mode-footer" };
const _hoisted_4$4 = { class: "tzr-inline-group" };
const _hoisted_5$4 = { class: "tzr-check" };
const _hoisted_6$3 = {
  key: 0,
  class: "tzr-sample"
};
const _sfc_main$4 = {
  __name: "ModeAutoNumber",
  props: {
    /** 自动编号规则对象。 */
    model: { type: Object, required: true },
    /** 首个文件的预览结果。 */
    sample: { type: String, default: "" }
  },
  setup(__props) {
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$4, [
        createElementVNode("div", _hoisted_2$4, [
          createVNode(UiField, {
            modelValue: __props.model.prefix,
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => __props.model.prefix = $event),
            size: "lg",
            placeholder: "序号前面字符",
            clearable: ""
          }, null, 8, ["modelValue"]),
          createVNode(SequenceCard, {
            model: __props.model.sequence,
            floating: ""
          }, null, 8, ["model"]),
          createVNode(UiField, {
            modelValue: __props.model.suffix,
            "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => __props.model.suffix = $event),
            size: "lg",
            placeholder: "序号后面字符",
            clearable: ""
          }, null, 8, ["modelValue"])
        ]),
        createElementVNode("div", _hoisted_3$4, [
          createElementVNode("div", _hoisted_4$4, [
            createElementVNode("label", _hoisted_5$4, [
              withDirectives(createElementVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => __props.model.keepOriginal = $event),
                type: "checkbox"
              }, null, 512), [
                [vModelCheckbox, __props.model.keepOriginal]
              ]),
              _cache[3] || (_cache[3] = createTextVNode(" 保留原文件名", -1))
            ]),
            __props.model.keepOriginal ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              _cache[4] || (_cache[4] = createElementVNode("span", { class: "tzr-inline-label" }, "编号位置", -1)),
              (openBlock(), createElementBlock(Fragment, null, renderList([{ value: "start", label: "开头" }, { value: "end", label: "末尾" }], (option) => {
                return createVNode(SegChip, {
                  key: option.value,
                  label: option.label,
                  tone: "pink",
                  active: __props.model.originalPosition === option.value,
                  onClick: ($event) => __props.model.originalPosition = option.value
                }, null, 8, ["label", "active", "onClick"]);
              }), 64))
            ], 64)) : createCommentVNode("", true)
          ]),
          __props.sample ? (openBlock(), createElementBlock("span", _hoisted_6$3, "示例：" + toDisplayString(__props.sample), 1)) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
const ModeAutoNumber = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-540e1b71"]]);
function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isValidRegex(pattern) {
  if (!pattern) return true;
  try {
    new RegExp(pattern);
    return true;
  } catch {
    return false;
  }
}
function regexMatchesEmpty(pattern) {
  try {
    return new RegExp(pattern).test("");
  } catch {
    return false;
  }
}
function applyFindReplace(name, options = {}) {
  const includeExtension = Boolean(options.includeExtension);
  const parts = splitName(name);
  let target = includeExtension ? String(name) : parts.stem;
  for (const rule of options.rules || []) {
    if (rule.enabled === false) continue;
    const find = String(rule.find ?? "");
    if (!find) continue;
    const replacement = String(rule.replace ?? "");
    try {
      if (rule.regex) {
        target = target.replace(new RegExp(find, rule.caseSensitive ? "g" : "gi"), replacement);
      } else if (rule.caseSensitive) {
        target = target.split(find).join(replacement);
      } else {
        target = target.replace(new RegExp(escapeRegExp(find), "gi"), () => replacement);
      }
    } catch {
    }
  }
  const result = includeExtension ? target : target + parts.extension;
  return { name: result, changed: result !== name };
}
const INFO_FIELDS = [
  { value: "name", label: "原文件名" },
  { value: "extension", label: "扩展名" },
  { value: "index", label: "序号" },
  { value: "size", label: "文件大小" },
  { value: "modified", label: "修改时间" },
  { value: "created", label: "创建时间" },
  { value: "folder", label: "所在文件夹" },
  { value: "parent", label: "上级文件夹" },
  { value: "path", label: "完整路径" },
  { value: "length", label: "名称长度" }
];
const POSITIONS = [
  { value: "start", label: "开头" },
  { value: "index", label: "指定位置" },
  { value: "end", label: "末尾" }
];
function infoValue(entry, field, index, options) {
  const parts = splitName(entry.name);
  switch (field) {
    case "name":
      return parts.stem;
    case "extension":
      return options.keepExtensionDot ? parts.extension : parts.extension.replace(/^\./, "");
    case "index":
      return formatNumber(index + 1, { type: "arabic", pad: options.indexPad || 0 });
    case "size":
      return String(entry.size);
    case "modified":
      return formatDate(entry.modifiedAt, options.dateFormat);
    case "created":
      return formatDate(entry.createdAt, options.dateFormat);
    case "folder": {
      const segments = String(entry.directory).split(/[\\/]/).filter(Boolean);
      return segments[segments.length - 1] || "";
    }
    case "parent": {
      const segments = String(entry.directory).split(/[\\/]/).filter(Boolean);
      return segments[segments.length - 2] || "";
    }
    case "path":
      return entry.directory;
    case "length":
      return String(entry.name.length);
    default:
      return "";
  }
}
function buildInsertContent(entry, index, options = {}) {
  const type = options.contentType || "text";
  if (type === "text") {
    const text = String(options.text ?? "").replace(/[\r\n]+/g, " ");
    return text || null;
  }
  if (type === "sequence") {
    const sequence = options.sequence || {};
    return formatNumber(toSequenceNumber(sequence.start, 1) + index * toSequenceNumber(sequence.step, 1), sequence);
  }
  const fields = Array.isArray(options.infoFields) ? options.infoFields : [];
  const values = fields.map((field) => infoValue(entry, field, index, options)).filter((value) => value !== "");
  if (!values.length) return null;
  const separator = options.infoSeparator ?? "_";
  return values.join(separator);
}
function applyInsert(entry, index, options = {}) {
  const content = buildInsertContent(entry, index, options);
  if (content === null) return { name: entry.name, changed: false, empty: true };
  const parts = splitName(entry.name);
  let target;
  if (options.position === "start") target = content + parts.stem;
  else if (options.position === "index") {
    const position = Math.max(0, Math.min(Number(options.positionIndex) || 0, parts.stem.length));
    target = parts.stem.slice(0, position) + content + parts.stem.slice(position);
  } else target = parts.stem + content;
  const name = target + parts.extension;
  return { name, changed: name !== entry.name };
}
function applyAutoNumber(entry, index, options = {}) {
  const parts = splitName(entry.name);
  const sequence = options.sequence || {};
  const start = toSequenceNumber(sequence.start, 1);
  const step = toSequenceNumber(sequence.step, 1);
  const number = formatNumber(start + index * step, sequence);
  const body = `${options.prefix ?? ""}${number}${options.suffix ?? ""}`;
  if (!options.keepOriginal) {
    const name2 = body + parts.extension;
    return { name: name2, changed: name2 !== entry.name };
  }
  const name = options.originalPosition === "start" ? body + entry.name : parts.stem + body + parts.extension;
  return { name, changed: name !== entry.name };
}
function computeTargetName(entry, index, mode, rules) {
  var _a, _b;
  switch (mode) {
    case "find":
      return applyFindReplace(entry.name, rules.find).name;
    case "insert":
      return applyInsert(entry, index, rules.insert).name;
    case "number":
      return applyAutoNumber(entry, index, rules.number).name;
    case "manual": {
      const value = (_b = (_a = rules.manual) == null ? void 0 : _a.map) == null ? void 0 : _b[entry.key];
      return typeof value === "string" && value !== "" ? value : entry.name;
    }
    default:
      return entry.name;
  }
}
function createDefaultRules() {
  return {
    find: {
      includeExtension: false,
      rules: [{ id: "rule-1", find: "", replace: "", regex: false, caseSensitive: false, enabled: true }]
    },
    insert: {
      contentType: "text",
      position: "end",
      positionIndex: 0,
      text: "",
      infoFields: [],
      infoSeparator: "_",
      keepExtensionDot: false,
      dateFormat: "YYYY-MM-DD",
      indexPad: 0,
      sequence: { start: 1, step: 1, type: "arabic", pad: 0, padChar: "0" }
    },
    number: {
      prefix: "",
      suffix: "",
      keepOriginal: false,
      originalPosition: "end",
      sequence: { start: 1, step: 1, type: "arabic", pad: 3, padChar: "0" }
    },
    manual: { map: {} }
  };
}
const _hoisted_1$3 = { class: "tzr-mode" };
const _hoisted_2$3 = { class: "tzr-find-row" };
const _hoisted_3$3 = { class: "tzr-find-wrap" };
const _hoisted_4$3 = {
  key: 1,
  class: "tzr-history-pop"
};
const _hoisted_5$3 = ["onClick"];
const _hoisted_6$2 = { class: "tzr-find-arrow" };
const _hoisted_7$2 = {
  key: 0,
  class: "tzr-rule-list"
};
const _hoisted_8$2 = { class: "tzr-rule-index" };
const _hoisted_9$2 = { class: "tzr-rule-arrow" };
const _hoisted_10$2 = {
  class: "tzr-check",
  title: "把查找内容当作正则表达式"
};
const _hoisted_11$2 = ["onUpdate:modelValue"];
const _hoisted_12$2 = {
  class: "tzr-check",
  title: "区分大小写"
};
const _hoisted_13$2 = ["onUpdate:modelValue"];
const _hoisted_14$1 = ["onClick"];
const _hoisted_15$1 = {
  key: 1,
  class: "tzr-hint is-warn"
};
const _hoisted_16$1 = { class: "tzr-mode-footer" };
const _hoisted_17$1 = { class: "tzr-check" };
const _sfc_main$3 = {
  __name: "ModeFindReplace",
  props: {
    /** 查找替换规则对象（来自 App 的响应式状态）。 */
    model: { type: Object, required: true },
    /** 历史查找词。 */
    history: { type: Array, default: () => [] }
  },
  setup(__props) {
    const props = __props;
    const primary = computed(() => props.model.rules[0]);
    const extraRules = computed(() => props.model.rules.slice(1));
    const historyOpen = ref(false);
    const ruleWarnings = computed(() => props.model.rules.map((rule, index) => {
      if (rule.enabled === false || !rule.find || !rule.regex) return null;
      if (!isValidRegex(rule.find)) return { index, text: `第 ${index + 1} 条规则的正则无法编译` };
      if (regexMatchesEmpty(rule.find)) return { index, text: `第 ${index + 1} 条规则可以匹配空串，替换结果会插入字符` };
      return null;
    }).filter(Boolean));
    function addRule() {
      props.model.rules.push({
        id: `rule-${Date.now()}`,
        find: "",
        replace: "",
        regex: false,
        caseSensitive: false,
        enabled: true
      });
    }
    function removeRule(rule) {
      const index = props.model.rules.indexOf(rule);
      if (index > 0) props.model.rules.splice(index, 1);
    }
    function useHistory(word) {
      primary.value.find = word;
      historyOpen.value = false;
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$3, [
        createElementVNode("div", _hoisted_2$3, [
          createElementVNode("div", _hoisted_3$3, [
            createVNode(UiField, {
              modelValue: primary.value.find,
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => primary.value.find = $event),
              size: "lg",
              placeholder: "查找",
              clearable: ""
            }, null, 8, ["modelValue"]),
            __props.history.length ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "tzr-find-history",
              type: "button",
              title: "最近使用",
              onClick: _cache[1] || (_cache[1] = ($event) => historyOpen.value = !historyOpen.value)
            }, [
              createVNode(_sfc_main$b, {
                name: "chevronDown",
                size: 16,
                width: 2.2
              })
            ])) : createCommentVNode("", true),
            historyOpen.value && __props.history.length ? (openBlock(), createElementBlock("div", _hoisted_4$3, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(__props.history, (word) => {
                return openBlock(), createElementBlock("button", {
                  key: word,
                  type: "button",
                  class: "tzr-history-item",
                  onClick: ($event) => useHistory(word)
                }, toDisplayString(word), 9, _hoisted_5$3);
              }), 128))
            ])) : createCommentVNode("", true)
          ]),
          createElementVNode("div", _hoisted_6$2, [
            createVNode(_sfc_main$b, {
              name: "arrowRight",
              size: 26,
              width: 1.9
            })
          ]),
          createVNode(UiField, {
            modelValue: primary.value.replace,
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => primary.value.replace = $event),
            size: "lg",
            placeholder: "替换成",
            clearable: ""
          }, null, 8, ["modelValue"])
        ]),
        extraRules.value.length ? (openBlock(), createElementBlock("div", _hoisted_7$2, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(extraRules.value, (rule, index) => {
            return openBlock(), createElementBlock("div", {
              key: rule.id,
              class: "tzr-rule-row"
            }, [
              createElementVNode("span", _hoisted_8$2, toDisplayString(index + 2), 1),
              createVNode(UiField, {
                modelValue: rule.find,
                "onUpdate:modelValue": ($event) => rule.find = $event,
                placeholder: "查找",
                clearable: ""
              }, null, 8, ["modelValue", "onUpdate:modelValue"]),
              createElementVNode("div", _hoisted_9$2, [
                createVNode(_sfc_main$b, {
                  name: "arrowRight",
                  size: 18
                })
              ]),
              createVNode(UiField, {
                modelValue: rule.replace,
                "onUpdate:modelValue": ($event) => rule.replace = $event,
                placeholder: "替换成",
                clearable: ""
              }, null, 8, ["modelValue", "onUpdate:modelValue"]),
              createElementVNode("label", _hoisted_10$2, [
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": ($event) => rule.regex = $event,
                  type: "checkbox"
                }, null, 8, _hoisted_11$2), [
                  [vModelCheckbox, rule.regex]
                ]),
                _cache[4] || (_cache[4] = createTextVNode(" 正则 ", -1))
              ]),
              createElementVNode("label", _hoisted_12$2, [
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": ($event) => rule.caseSensitive = $event,
                  type: "checkbox"
                }, null, 8, _hoisted_13$2), [
                  [vModelCheckbox, rule.caseSensitive]
                ]),
                _cache[5] || (_cache[5] = createTextVNode(" 区分大小写 ", -1))
              ]),
              createElementVNode("button", {
                class: "tzr-icon-btn",
                type: "button",
                title: "删除该规则",
                onClick: ($event) => removeRule(rule)
              }, [
                createVNode(_sfc_main$b, {
                  name: "trash",
                  size: 17
                })
              ], 8, _hoisted_14$1)
            ]);
          }), 128))
        ])) : createCommentVNode("", true),
        ruleWarnings.value.length ? (openBlock(), createElementBlock("div", _hoisted_15$1, [
          createVNode(_sfc_main$b, {
            name: "warning",
            size: 15
          }),
          createElementVNode("span", null, toDisplayString(ruleWarnings.value.map((item) => item.text).join("；")), 1)
        ])) : createCommentVNode("", true),
        createElementVNode("div", _hoisted_16$1, [
          createElementVNode("label", _hoisted_17$1, [
            withDirectives(createElementVNode("input", {
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => __props.model.includeExtension = $event),
              type: "checkbox"
            }, null, 512), [
              [vModelCheckbox, __props.model.includeExtension]
            ]),
            _cache[6] || (_cache[6] = createTextVNode(" 替换文件扩展名", -1))
          ]),
          createElementVNode("button", {
            class: "tzr-outline-btn",
            type: "button",
            onClick: addRule
          }, [
            createVNode(_sfc_main$b, {
              name: "plus",
              size: 16,
              width: 2
            }),
            _cache[7] || (_cache[7] = createElementVNode("span", null, "添加替换规则", -1))
          ])
        ])
      ]);
    };
  }
};
const ModeFindReplace = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-d8460334"]]);
const _hoisted_1$2 = { class: "tzr-mode" };
const _hoisted_2$2 = { class: "tzr-insert-head" };
const _hoisted_3$2 = { class: "tzr-insert-body" };
const _hoisted_4$2 = {
  key: 1,
  class: "tzr-insert-sequence"
};
const _hoisted_5$2 = {
  key: 2,
  class: "tzr-insert-info"
};
const _hoisted_6$1 = { class: "tzr-chip-row" };
const _hoisted_7$1 = {
  key: 0,
  class: "tzr-hint"
};
const _hoisted_8$1 = { class: "tzr-inline-group" };
const _hoisted_9$1 = { class: "tzr-check" };
const _hoisted_10$1 = { class: "tzr-mode-footer" };
const _hoisted_11$1 = { class: "tzr-inline-group" };
const _hoisted_12$1 = {
  key: 1,
  class: "tzr-hint"
};
const _hoisted_13$1 = {
  key: 0,
  class: "tzr-sample"
};
const _sfc_main$2 = {
  __name: "ModeInsert",
  props: {
    /** 插入规则对象。 */
    model: { type: Object, required: true },
    /** 编号配置（与自动编号共用）。 */
    sequence: { type: Object, required: true },
    /** 首个文件的预览结果。 */
    sample: { type: String, default: "" }
  },
  setup(__props) {
    const props = __props;
    const CONTENT_TYPES = [
      { value: "text", label: "文本" },
      { value: "sequence", label: "序号" },
      { value: "fileInfo", label: "文件信息" }
    ];
    function hasField(field) {
      return (props.model.infoFields || []).includes(field);
    }
    function toggleField(field) {
      const fields = props.model.infoFields || [];
      const index = fields.indexOf(field);
      if (index >= 0) fields.splice(index, 1);
      else fields.push(field);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$2, [
        createElementVNode("div", _hoisted_2$2, [
          _cache[5] || (_cache[5] = createElementVNode("span", { class: "tzr-inline-label" }, "内容：", -1)),
          (openBlock(), createElementBlock(Fragment, null, renderList(CONTENT_TYPES, (option) => {
            return createVNode(SegChip, {
              key: option.value,
              label: option.label,
              tone: "blue",
              active: __props.model.contentType === option.value,
              onClick: ($event) => __props.model.contentType = option.value
            }, null, 8, ["label", "active", "onClick"]);
          }), 64)),
          _cache[6] || (_cache[6] = createElementVNode("span", { class: "tzr-spacer" }, null, -1)),
          _cache[7] || (_cache[7] = createElementVNode("span", { class: "tzr-inline-label" }, "位置：", -1)),
          (openBlock(true), createElementBlock(Fragment, null, renderList(unref(POSITIONS), (option) => {
            return openBlock(), createBlock(SegChip, {
              key: option.value,
              label: option.label,
              tone: "pink",
              active: __props.model.position === option.value,
              onClick: ($event) => __props.model.position = option.value
            }, null, 8, ["label", "active", "onClick"]);
          }), 128))
        ]),
        createElementVNode("div", _hoisted_3$2, [
          __props.model.contentType === "text" ? (openBlock(), createBlock(UiField, {
            key: 0,
            modelValue: __props.model.text,
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => __props.model.text = $event),
            multiline: "",
            rows: 1,
            size: "lg",
            placeholder: "固定文本"
          }, null, 8, ["modelValue"])) : __props.model.contentType === "sequence" ? (openBlock(), createElementBlock("div", _hoisted_4$2, [
            createVNode(SequenceCard, {
              model: __props.sequence,
              floating: ""
            }, null, 8, ["model"]),
            _cache[8] || (_cache[8] = createElementVNode("p", { class: "tzr-hint" }, "序号会按列表当前顺序依次递增，设置与「自动编号」共用。", -1))
          ])) : (openBlock(), createElementBlock("div", _hoisted_5$2, [
            createElementVNode("div", _hoisted_6$1, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(unref(INFO_FIELDS), (field) => {
                return openBlock(), createBlock(SegChip, {
                  key: field.value,
                  label: field.label,
                  tone: "plain",
                  active: hasField(field.value),
                  onClick: ($event) => toggleField(field.value)
                }, null, 8, ["label", "active", "onClick"]);
              }), 128))
            ]),
            !(__props.model.infoFields || []).length ? (openBlock(), createElementBlock("p", _hoisted_7$1, "请选择要插入的信息字段，可多选")) : createCommentVNode("", true),
            createElementVNode("div", _hoisted_8$1, [
              _cache[10] || (_cache[10] = createElementVNode("span", { class: "tzr-inline-label" }, "连接符", -1)),
              createVNode(UiField, {
                modelValue: __props.model.infoSeparator,
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => __props.model.infoSeparator = $event),
                block: false,
                placeholder: "—"
              }, null, 8, ["modelValue"]),
              _cache[11] || (_cache[11] = createElementVNode("span", { class: "tzr-inline-label" }, "日期格式", -1)),
              createVNode(UiField, {
                modelValue: __props.model.dateFormat,
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => __props.model.dateFormat = $event),
                options: unref(DATE_FORMATS).map((item) => ({ value: item, label: item })),
                block: false
              }, null, 8, ["modelValue", "options"]),
              _cache[12] || (_cache[12] = createElementVNode("span", { class: "tzr-inline-label" }, "扩展名", -1)),
              createElementVNode("label", _hoisted_9$1, [
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => __props.model.keepExtensionDot = $event),
                  type: "checkbox"
                }, null, 512), [
                  [vModelCheckbox, __props.model.keepExtensionDot]
                ]),
                _cache[9] || (_cache[9] = createTextVNode(" 带点", -1))
              ])
            ])
          ]))
        ]),
        createElementVNode("div", _hoisted_10$1, [
          createElementVNode("div", _hoisted_11$1, [
            __props.model.position === "index" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              _cache[13] || (_cache[13] = createElementVNode("span", { class: "tzr-inline-label" }, "插到第", -1)),
              createVNode(UiField, {
                modelValue: __props.model.positionIndex,
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => __props.model.positionIndex = $event),
                type: "number",
                block: false,
                placeholder: "0"
              }, null, 8, ["modelValue"]),
              _cache[14] || (_cache[14] = createElementVNode("span", { class: "tzr-inline-label" }, "个字符之后", -1))
            ], 64)) : (openBlock(), createElementBlock("span", _hoisted_12$1, "插入完成后会自动清理名称首尾多余的分隔符。"))
          ]),
          __props.sample ? (openBlock(), createElementBlock("span", _hoisted_13$1, "示例：" + toDisplayString(__props.sample), 1)) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
const ModeInsert = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-9c0d759f"]]);
const _hoisted_1$1 = { class: "tzr-mode is-manual" };
const _hoisted_2$1 = { class: "tzr-manual-bar" };
const _hoisted_3$1 = { class: "tzr-manual-count" };
const _hoisted_4$1 = { class: "tzr-template" };
const _hoisted_5$1 = {
  key: 0,
  class: "tzr-sample is-right"
};
const _sfc_main$1 = {
  __name: "ModeManual",
  props: {
    /** 手动编辑规则对象。 */
    model: { type: Object, required: true },
    /** 当前列表条目数。 */
    entryCount: { type: Number, default: 0 },
    /** 首个文件的预览结果。 */
    sample: { type: String, default: "" }
  },
  emits: ["apply-template", "fill-sequence", "clear", "read-clipboard"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    const TEMPLATES = [
      { value: "{name}_{index}", label: "原名 + 序号" },
      { value: "{index}_{name}", label: "序号 + 原名" },
      { value: "{name}_{date}", label: "原名 + 修改日期" },
      { value: "{index}", label: "仅序号" },
      { value: "custom", label: "自定义模板…" }
    ];
    const template = ref("{name}_{index}");
    const customTemplate = ref("{name}_{index}");
    function apply() {
      const pattern = template.value === "custom" ? customTemplate.value : template.value;
      if (!pattern.trim()) return;
      emit("apply-template", pattern);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$1, [
        createElementVNode("div", _hoisted_2$1, [
          createElementVNode("span", _hoisted_3$1, "可编辑 " + toDisplayString(__props.entryCount) + " 个名称", 1),
          _cache[6] || (_cache[6] = createElementVNode("span", { class: "tzr-spacer" }, null, -1)),
          createElementVNode("button", {
            class: "tzr-text-btn",
            type: "button",
            onClick: _cache[0] || (_cache[0] = ($event) => emit("read-clipboard"))
          }, "从剪贴板粘贴"),
          createElementVNode("button", {
            class: "tzr-text-btn",
            type: "button",
            onClick: _cache[1] || (_cache[1] = ($event) => emit("fill-sequence"))
          }, "序号填充"),
          createElementVNode("div", _hoisted_4$1, [
            createVNode(UiField, {
              modelValue: template.value,
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => template.value = $event),
              options: TEMPLATES,
              block: false
            }, null, 8, ["modelValue"]),
            template.value === "custom" ? (openBlock(), createBlock(UiField, {
              key: 0,
              modelValue: customTemplate.value,
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => customTemplate.value = $event),
              block: false,
              placeholder: "{name}_{index}"
            }, null, 8, ["modelValue"])) : createCommentVNode("", true),
            createElementVNode("button", {
              class: "tzr-outline-btn is-small",
              type: "button",
              onClick: apply
            }, [
              createVNode(_sfc_main$b, {
                name: "layers",
                size: 15
              }),
              _cache[5] || (_cache[5] = createElementVNode("span", null, "套用模板", -1))
            ])
          ]),
          createElementVNode("button", {
            class: "tzr-text-btn is-danger",
            type: "button",
            onClick: _cache[4] || (_cache[4] = ($event) => emit("clear"))
          }, "清空手动修改")
        ]),
        __props.sample ? (openBlock(), createElementBlock("p", _hoisted_5$1, "示例：" + toDisplayString(__props.sample), 1)) : createCommentVNode("", true)
      ]);
    };
  }
};
const ModeManual = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-755f727e"]]);
const NOT_SUPPORTED = "NOT_SUPPORTED";
function hostBridge() {
  return typeof window === "undefined" ? null : window.toolzen || null;
}
function createBridge(api) {
  const fileApi = api && api.file ? api.file : null;
  const hasScanApi = Boolean(fileApi && typeof fileApi.scan === "function");
  const hasRenameApi = Boolean(fileApi && typeof fileApi.rename === "function");
  const hasFileApi = hasScanApi && hasRenameApi;
  const hasExistsApi = Boolean(fileApi && typeof fileApi.exists === "function");
  const hasClipboardFilesApi = Boolean(api && typeof api.readClipboardFiles === "function");
  const isBrowserPreview = !api;
  function toast(message, duration = 2600) {
    if (api && typeof api.toast === "function") {
      api.toast(String(message), duration);
      return;
    }
    if (typeof console !== "undefined") console.info(`[批量重命名] ${message}`);
  }
  async function pickFiles() {
    if (!api || typeof api.showOpenDialog !== "function") return [];
    try {
      const result = await api.showOpenDialog({
        title: "选择要重命名的文件",
        buttonLabel: "添加",
        properties: ["openFile", "multiSelections"]
      });
      return Array.isArray(result) ? result : [];
    } catch {
      return [];
    }
  }
  async function pickFolders() {
    if (!api || typeof api.showOpenDialog !== "function") return [];
    try {
      const result = await api.showOpenDialog({
        title: "选择要重命名的文件夹",
        buttonLabel: "添加",
        properties: ["openDirectory", "multiSelections"]
      });
      return Array.isArray(result) ? result : [];
    } catch {
      return [];
    }
  }
  function resolveDroppedPaths(files) {
    const bridge = hostBridge();
    const paths = [];
    for (const file of files || []) {
      let resolved = "";
      try {
        if (api && typeof api.getPathForFile === "function") resolved = String(api.getPathForFile(file) || "");
        else if (bridge && typeof bridge.getDroppedPath === "function") resolved = String(bridge.getDroppedPath(file) || "");
        else if (file && typeof file.path === "string") resolved = file.path;
      } catch {
        resolved = "";
      }
      if (resolved) paths.push(resolved);
    }
    return paths;
  }
  async function grantPaths(paths) {
    if (!hasFileApi || typeof fileApi.grant !== "function" || !paths.length) return { ok: true, rejected: [] };
    try {
      const result = await fileApi.grant(paths);
      return {
        ok: result ? result.ok !== false : true,
        granted: Array.isArray(result == null ? void 0 : result.granted) ? result.granted : [],
        rejected: Array.isArray(result == null ? void 0 : result.rejected) ? result.rejected : []
      };
    } catch {
      return { ok: false, rejected: [] };
    }
  }
  async function scanPaths(paths, options = {}) {
    if (!hasScanApi || !paths.length) return { ok: false, code: NOT_SUPPORTED, entries: [], errors: [] };
    try {
      const result = await fileApi.scan(paths, options);
      if (!result || result.ok === false) return { ok: false, code: (result == null ? void 0 : result.code) || "INTERNAL", entries: [], errors: (result == null ? void 0 : result.errors) || [] };
      return {
        ok: true,
        entries: Array.isArray(result.entries) ? result.entries : [],
        errors: Array.isArray(result.errors) ? result.errors : [],
        truncated: Boolean(result.truncated)
      };
    } catch (error) {
      return { ok: false, code: "INTERNAL", message: error == null ? void 0 : error.message, entries: [], errors: [] };
    }
  }
  async function existingPaths(paths) {
    if (!hasExistsApi || !paths.length) return null;
    try {
      const result = await fileApi.exists(paths);
      if (!result || result.ok === false || !Array.isArray(result.exists)) return null;
      return result.exists;
    } catch {
      return null;
    }
  }
  async function renameBatch(items, options = {}) {
    if (!hasRenameApi) return { ok: false, code: NOT_SUPPORTED, results: [], items: [], succeeded: 0, failed: items.length, applied: [] };
    try {
      const sources = [...new Set(items.map((item) => item == null ? void 0 : item.from).filter((value) => typeof value === "string" && value))];
      const granted = await grantPaths(sources);
      const result = await fileApi.rename({ items, continueOnError: true, ...options });
      if (!result) {
        return { ok: false, code: "INTERNAL", results: [], items: [], succeeded: 0, failed: items.length, applied: [], rejected: granted.rejected };
      }
      return {
        ok: result.ok !== false,
        code: result.code,
        dryRun: Boolean(result.dryRun),
        results: Array.isArray(result.results) ? result.results : [],
        items: Array.isArray(result.items) ? result.items : [],
        succeeded: Number(result.succeeded) || 0,
        failed: Number(result.failed) || 0,
        applied: Array.isArray(result.applied) ? result.applied : [],
        rejected: granted.rejected
      };
    } catch (error) {
      return { ok: false, code: "INTERNAL", message: error == null ? void 0 : error.message, results: [], items: [], succeeded: 0, failed: items.length, applied: [] };
    }
  }
  async function reveal(path) {
    if (!fileApi || typeof fileApi.reveal !== "function") return false;
    try {
      return Boolean(await fileApi.reveal(path));
    } catch {
      return false;
    }
  }
  async function copyText(text) {
    if (!api || typeof api.copyText !== "function") return false;
    try {
      return Boolean(await api.copyText(String(text)));
    } catch {
      return false;
    }
  }
  async function readClipboard() {
    if (!api || typeof api.readClipboardText !== "function") return "";
    try {
      return String(await api.readClipboardText() || "");
    } catch {
      return "";
    }
  }
  async function readClipboardFiles() {
    const bridge = hostBridge();
    const sources = [
      [api, api && api.readClipboardFiles],
      // 历史/内部命名兜底。
      [api && api.file, api && api.file && (api.file.fromClipboard || api.file.readClipboard)],
      [bridge, bridge && (bridge.readClipboardFiles || bridge.getClipboardFiles)]
    ];
    for (const [owner, fn] of sources) {
      if (typeof fn !== "function") continue;
      try {
        const result = await fn.call(owner);
        const list = Array.isArray(result) ? result : Array.isArray(result == null ? void 0 : result.files) ? result.files : Array.isArray(result == null ? void 0 : result.paths) ? result.paths : [];
        const paths = list.map((item) => typeof item === "string" ? item : item == null ? void 0 : item.path).filter((item) => typeof item === "string" && item.trim());
        if (paths.length) return paths;
      } catch {
      }
    }
    return [];
  }
  async function openExternal(url) {
    if (!api || typeof api.shellOpenExternal !== "function") return false;
    try {
      return Boolean(await api.shellOpenExternal(String(url)));
    } catch {
      return false;
    }
  }
  async function readWebClipboard() {
    var _a;
    if (api) return "";
    try {
      if (typeof navigator === "undefined" || !((_a = navigator.clipboard) == null ? void 0 : _a.readText)) return "";
      return String(await navigator.clipboard.readText() || "");
    } catch {
      return "";
    }
  }
  return {
    isBrowserPreview,
    hasFileApi,
    hasScanApi,
    hasRenameApi,
    hasExistsApi,
    hasClipboardFilesApi,
    getPathForFile: (file) => {
      try {
        return api && typeof api.getPathForFile === "function" ? String(api.getPathForFile(file) || "") : "";
      } catch {
        return "";
      }
    },
    toast,
    pickFiles,
    pickFolders,
    resolveDroppedPaths,
    grantPaths,
    scanPaths,
    existingPaths,
    renameBatch,
    reveal,
    copyText,
    readClipboard,
    readClipboardFiles,
    readWebClipboard,
    openExternal
  };
}
const _hoisted_1 = { class: "tzr-panel" };
const _hoisted_2 = {
  key: 0,
  class: "tzr-drop-mask"
};
const _hoisted_3 = {
  key: 0,
  class: "tzr-toast"
};
const _hoisted_4 = { class: "tzr-sheet" };
const _hoisted_5 = { class: "tzr-sheet-head" };
const _hoisted_6 = {
  key: 0,
  class: "tzr-sheet-body"
};
const _hoisted_7 = { class: "tzr-sheet-line" };
const _hoisted_8 = { class: "is-warn" };
const _hoisted_9 = {
  key: 0,
  class: "tzr-sheet-list"
};
const _hoisted_10 = { class: "tzr-sheet-name" };
const _hoisted_11 = { class: "tzr-sheet-reason" };
const _hoisted_12 = {
  key: 0,
  class: "tzr-sheet-more"
};
const _hoisted_13 = {
  key: 1,
  class: "tzr-sheet-list"
};
const _hoisted_14 = { class: "tzr-sheet-name" };
const _hoisted_15 = { class: "tzr-sheet-reason" };
const _hoisted_16 = {
  key: 1,
  class: "tzr-sheet-body"
};
const _hoisted_17 = { class: "tzr-sheet-list" };
const _hoisted_18 = { class: "tzr-sheet-name" };
const _hoisted_19 = { class: "tzr-sheet-reason" };
const _hoisted_20 = { class: "tzr-sheet-foot" };
const _hoisted_21 = ["disabled"];
const RENAME_LIMIT = 5e3;
const _sfc_main = /* @__PURE__ */ Object.assign({ name: "ToolZenBulkRename" }, {
  __name: "App",
  props: {
    /** Manifest 配置副本。 */
    config: { type: Object, default: () => ({}) },
    /** 进入插件时携带的文本。 */
    initialText: { type: String, default: "" },
    /** 进入动作。 */
    enterAction: { type: Object, default: null },
    /** 宿主公开插件 API。 */
    api: { type: Object, default: null }
  },
  setup(__props) {
    const props = __props;
    const MODES = [
      { value: "find", label: "查找替换", icon: "find" },
      { value: "insert", label: "插入内容", icon: "insert" },
      { value: "number", label: "自动编号", icon: "listNumber" },
      { value: "manual", label: "手动编辑", icon: "pencil" }
    ];
    const bridge = createBridge(props.api);
    const state = reactive({
      mode: "find",
      entries: [],
      selectedKeys: [],
      rules: createDefaultRules(),
      sortKey: "name",
      sortDir: "asc",
      filter: { keyword: "", extension: "", onlySelected: false },
      filterOpen: false,
      dragging: false,
      loading: false,
      executing: false,
      history: [],
      diskConflicts: [],
      undo: null,
      toast: "",
      sheet: null,
      /** 文件从哪里来：剪贴板文件 / 剪贴板路径文本 / 拖放 / 选择 / 示例。*/
      source: null
    });
    const dark = ref(false);
    let toastTimer = null;
    let conflictTimer = null;
    let saveTimer = null;
    let removeThemeListener = null;
    let removeEnterListener = null;
    let dragDepth = 0;
    function isSelected(entry) {
      return state.selectedKeys.includes(entry.key);
    }
    const demoAvailable = computed(() => !bridge.hasFileApi);
    const visibleEntries = computed(() => {
      const filtered = filterEntries(state.entries, {
        ...state.filter,
        isSelected: (entry) => isSelected(entry)
      });
      return sortEntries(filtered, state.sortKey, state.sortDir);
    });
    const rows = computed(() => {
      const list = visibleEntries.value;
      const targets = list.map((entry, index) => computeTargetName(entry, index, state.mode, state.rules));
      const targetKeys = targets.map((name, index) => pathKeyOf(joinPath(list[index].directory, name)));
      const counts = /* @__PURE__ */ new Map();
      for (const key of targetKeys) counts.set(key, (counts.get(key) || 0) + 1);
      const sourceKeys = new Set(list.map((entry) => pathKeyOf(entry.path)));
      const disk = new Set(state.diskConflicts);
      return list.map((entry, index) => {
        const target = targets[index];
        const targetKey = targetKeys[index];
        const issues = validateName(target);
        let status = "ready";
        if (issues.length) status = "invalid";
        else if (target === entry.name) status = "same";
        else if (counts.get(targetKey) > 1) status = "dup";
        else if (disk.has(targetKey) && !sourceKeys.has(targetKey)) status = "exists";
        return { entry, index, target, issues, status };
      });
    });
    const executableRows = computed(() => {
      const scoped = state.selectedKeys.length ? rows.value.filter((row) => isSelected(row.entry)) : rows.value;
      return scoped.filter((row) => row.status === "ready");
    });
    const problemRows = computed(() => rows.value.filter((row) => row.status === "invalid" || row.status === "dup" || row.status === "exists"));
    const selectedCount = computed(() => state.selectedKeys.length);
    const allSelected = computed(() => {
      const keys = rows.value.map((row) => row.entry.key);
      return keys.length > 0 && keys.every((key) => state.selectedKeys.includes(key));
    });
    const sample = computed(() => {
      var _a;
      return ((_a = rows.value[0]) == null ? void 0 : _a.target) || "";
    });
    watch(
      () => rows.value.map((row) => pathKeyOf(joinPath(row.entry.directory, row.target))).join("|"),
      () => {
        if (!bridge.hasExistsApi) return;
        if (conflictTimer) clearTimeout(conflictTimer);
        conflictTimer = setTimeout(refreshDiskConflicts, 320);
      }
    );
    watch(
      () => [state.mode, state.sortKey, state.sortDir, JSON.stringify(state.rules)],
      () => {
        var _a;
        if (((_a = props.config) == null ? void 0 : _a.rememberRules) === false) return;
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(saveRules, 400);
      }
    );
    async function refreshDiskConflicts() {
      const paths = rows.value.filter((row) => row.status !== "invalid" && row.target !== row.entry.name).map((row) => joinPath(row.entry.directory, row.target));
      if (!paths.length) {
        state.diskConflicts = [];
        return;
      }
      const result = await bridge.existingPaths(paths);
      if (!result) return;
      state.diskConflicts = paths.filter((path, index) => result[index] && !state.entries.some((entry) => pathKeyOf(entry.path) === pathKeyOf(path)));
    }
    function saveRules() {
      var _a, _b;
      if (!((_b = (_a = props.api) == null ? void 0 : _a.db) == null ? void 0 : _b.put)) return;
      props.api.db.put("rules", {
        mode: state.mode,
        sortKey: state.sortKey,
        sortDir: state.sortDir,
        rules: state.rules,
        history: state.history.slice(0, 12)
      });
    }
    function loadRules() {
      var _a, _b, _c;
      if (((_a = props.config) == null ? void 0 : _a.rememberRules) === false) return;
      if (!((_c = (_b = props.api) == null ? void 0 : _b.db) == null ? void 0 : _c.get)) return;
      const saved = props.api.db.get("rules");
      if (!saved || typeof saved !== "object") return;
      if (saved.rules) {
        const defaults = createDefaultRules();
        for (const key of Object.keys(defaults)) {
          if (saved.rules[key]) state.rules[key] = { ...defaults[key], ...saved.rules[key] };
        }
      }
      if (typeof saved.mode === "string" && MODES.some((item) => item.value === saved.mode)) state.mode = saved.mode;
      if (typeof saved.sortKey === "string") state.sortKey = saved.sortKey;
      if (typeof saved.sortDir === "string") state.sortDir = saved.sortDir;
      if (Array.isArray(saved.history)) state.history = saved.history.filter((item) => typeof item === "string");
    }
    const SORT_KEYS = ["name", "path", "modified", "created", "size", "extension", "manual"];
    function applyConfigDefaults() {
      var _a, _b, _c, _d;
      if ((_c = (_b = (_a = props.api) == null ? void 0 : _a.db) == null ? void 0 : _b.get) == null ? void 0 : _c.call(_b, "rules")) return;
      const [key, dir] = String(((_d = props.config) == null ? void 0 : _d.defaultSort) || "").split("-");
      if (!SORT_KEYS.includes(key) || !["asc", "desc"].includes(dir)) return;
      state.sortKey = key;
      state.sortDir = dir;
    }
    function showToast(message) {
      state.toast = String(message);
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        state.toast = "";
      }, 2800);
    }
    function applyTheme() {
      if (props.api && typeof props.api.isDarkColors === "function") {
        dark.value = Boolean(props.api.isDarkColors());
        return;
      }
      const media = typeof window !== "undefined" && window.matchMedia;
      dark.value = media ? window.matchMedia("(prefers-color-scheme: dark)").matches : false;
    }
    function setMode(mode) {
      state.mode = mode;
    }
    function toggleEntry(entry) {
      const index = state.selectedKeys.indexOf(entry.key);
      if (index >= 0) state.selectedKeys.splice(index, 1);
      else state.selectedKeys.push(entry.key);
    }
    function toggleAll(flag) {
      const next = typeof flag === "boolean" ? flag : !allSelected.value;
      const keys = rows.value.map((row) => row.entry.key);
      if (next) state.selectedKeys = [.../* @__PURE__ */ new Set([...state.selectedKeys, ...keys])];
      else state.selectedKeys = state.selectedKeys.filter((key) => !keys.includes(key));
    }
    function mergeEntries(list) {
      const known = new Set(state.entries.map((entry) => entry.key));
      const added = [];
      for (const raw of list) {
        const entry = normalizeEntry(raw, state.entries.length + added.length);
        if (known.has(entry.key)) continue;
        known.add(entry.key);
        added.push(entry);
      }
      if (!added.length) return 0;
      state.entries = [...state.entries, ...added];
      state.selectedKeys = [...state.selectedKeys, ...added.map((entry) => entry.key)];
      return added.length;
    }
    async function ingestPaths(paths, source = null) {
      var _a, _b, _c;
      const list = (paths || []).filter((item) => typeof item === "string" && item.trim());
      if (!list.length) return;
      if (source) state.source = source;
      if (!bridge.hasScanApi) {
        showToast("当前宿主未提供文件读取能力，无法读取文件信息");
        return;
      }
      state.loading = true;
      try {
        const granted = await bridge.grantPaths(list);
        if ((_a = granted.rejected) == null ? void 0 : _a.length) showToast(`${granted.rejected.length} 个路径没有拿到写入授权`);
        const result = await bridge.scanPaths(list, { recursive: false, includeDirectories: false });
        if (!result.ok) {
          showToast(errorText(result.code));
          return;
        }
        const count = mergeEntries(result.entries);
        if (!count) showToast("这些路径已经在列表里了");
        else showToast(`已添加 ${count} 个文件`);
        if ((_b = result.errors) == null ? void 0 : _b.length) showToast(`${result.errors.length} 个路径读取失败：${errorText((_c = result.errors[0]) == null ? void 0 : _c.code)}`);
        if (result.truncated) showToast("结果被截断，请缩小范围");
      } finally {
        state.loading = false;
      }
    }
    function errorText(code) {
      const map = {
        NOT_SUPPORTED: "当前宿主版本未提供该能力，请升级客户端",
        ENOT_ALLOWED: "路径不在本次会话的授权范围内（重新复制这些文件交给插件即可重新授权）",
        ENOENT: "文件或目录不存在",
        EEXIST: "目标已存在同名文件",
        EACCES: "没有访问权限",
        EPERM: "操作被系统拒绝",
        EBUSY: "文件被其他程序占用",
        EINVAL: "名称不合法",
        ENAMETOOLONG: "名称或路径太长",
        EROFS: "只读文件系统",
        ENOSPC: "磁盘空间不足",
        INTERNAL: "宿主内部错误"
      };
      return map[code] || "操作失败，请重试";
    }
    function reasonOfDry(item) {
      var _a, _b;
      const reason = (_b = (_a = state.sheet) == null ? void 0 : _a.dryReasons) == null ? void 0 : _b[pathKeyOf(item.from)];
      return reason || item.message || errorText(item.code);
    }
    function reasonText(reason) {
      const map = {
        "permission-denied": "插件没有 file:write 权限",
        invalid: "路径不合法",
        missing: "源文件不存在",
        "not-granted": "源路径不在本次会话的授权范围内",
        "cross-directory": "不允许跨目录移动",
        "same-path": "新旧名称相同",
        "target-exists": "目标已存在同名文件",
        "target-directory": "目标是目录，不能覆盖",
        failed: "操作系统拒绝了这次操作"
      };
      return map[reason] || reason || "";
    }
    async function addFiles() {
      const paths = await bridge.pickFiles();
      if (!paths.length) return;
      await ingestPaths(paths, { kind: "dialog", label: "手动选择的文件" });
    }
    async function addFolder() {
      const paths = await bridge.pickFolders();
      if (!paths.length) return;
      await ingestPaths(paths, { kind: "dialog", label: "手动选择的文件夹" });
    }
    function loadDemo() {
      mergeEntries(DEMO_ENTRIES.map((entry) => ({ ...entry })));
      state.source = { kind: "demo", label: "示例数据（仅预览）" };
      showToast("已载入示例数据，仅用于预览界面");
    }
    function transferFiles(transfer) {
      if (!transfer) return [];
      const files = transfer.files ? [...transfer.files] : [];
      if (files.length) return files;
      return [...transfer.items || []].filter((item) => item.kind === "file").map((item) => item.getAsFile()).filter(Boolean);
    }
    function droppedFiles(event) {
      return transferFiles(event.dataTransfer);
    }
    function onDragEnter(event) {
      if (!event.dataTransfer) return;
      dragDepth += 1;
      state.dragging = true;
    }
    function onDragLeave() {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) state.dragging = false;
    }
    async function onDrop(event) {
      var _a;
      dragDepth = 0;
      state.dragging = false;
      const files = droppedFiles(event);
      if (files.length) {
        const paths = bridge.resolveDroppedPaths(files);
        if (paths.length) {
          await ingestPaths(paths, { kind: "drop", label: "拖入的文件" });
          return;
        }
        showToast("读不到拖入项的本地路径，请改用左下的「添加文件」");
        return;
      }
      const text = ((_a = event.dataTransfer) == null ? void 0 : _a.getData("text")) || "";
      if (text.trim()) await ingestPathText(text);
    }
    async function onRootPaste(event) {
      const transfer = event.clipboardData;
      const files = transferFiles(transfer);
      if (!files.length) return;
      event.preventDefault();
      const paths = bridge.resolveDroppedPaths(files);
      if (paths.length) {
        await ingestPaths(paths, { kind: "paste", label: "粘贴进来的文件" });
        return;
      }
      const text = (transfer == null ? void 0 : transfer.getData("text")) || (transfer == null ? void 0 : transfer.getData("text/uri-list")) || "";
      if (text.trim() && parsePathList(text).length) {
        await ingestPathText(text, true);
        return;
      }
      showToast("宿主没有把文件路径交给插件；可以改用拖放或左下角的「添加文件」");
    }
    async function ingestPathText(text, silent = false) {
      const paths = parsePathList(text);
      if (!paths.length) {
        if (!silent) showToast("这段文本里没有绝对路径");
        return 0;
      }
      await ingestPaths(paths, { kind: "clipboard-text", label: "剪贴板里的路径文本" });
      return paths.length;
    }
    let recognizedSignature = "";
    function signatureOf(paths) {
      return paths.map((path) => pathKeyOf(path)).sort().join("\n");
    }
    async function ingestRecognized(paths, source) {
      const signature = signatureOf(paths);
      if (signature && signature === recognizedSignature && state.entries.length) return false;
      recognizedSignature = signature;
      await ingestPaths(paths, source);
      return true;
    }
    async function recognizeFiles({ silent = false } = {}) {
      var _a, _b;
      const fromAction = Array.isArray((_a = props.enterAction) == null ? void 0 : _a.files) ? props.enterAction.files.filter((item) => typeof item === "string" && item.trim()) : [];
      if (fromAction.length) {
        await ingestRecognized(fromAction, { kind: "clipboard-files", label: "进入动作带来的文件" });
        return;
      }
      const payload = [props.initialText, (_b = props.enterAction) == null ? void 0 : _b.payload].filter((item) => typeof item === "string").join("\n");
      const fromPayload = payload ? parsePathList(payload) : [];
      if (fromPayload.length) {
        await ingestRecognized(fromPayload, { kind: "clipboard-text", label: "进入动作里的文件路径" });
        return;
      }
      const fromClipboardFiles = await bridge.readClipboardFiles();
      if (fromClipboardFiles.length) {
        await ingestRecognized(fromClipboardFiles, { kind: "clipboard-files", label: "剪贴板里复制的文件" });
        return;
      }
      const text = await bridge.readClipboard() || await bridge.readWebClipboard();
      const fromText = text ? parsePathList(text) : [];
      if (fromText.length) {
        await ingestRecognized(fromText, { kind: "clipboard-text", label: "剪贴板里的路径文本" });
        return;
      }
      if (!silent && !state.entries.length) {
        showToast("没有识别到文件：当前宿主读不到剪贴板里的文件，请用「添加文件」或拖放");
      }
    }
    async function refreshSource() {
      if (state.loading) return;
      await recognizeFiles();
    }
    function removeEntry(entry) {
      state.entries = state.entries.filter((item) => item.key !== entry.key);
      state.selectedKeys = state.selectedKeys.filter((key) => key !== entry.key);
      delete state.rules.manual.map[entry.key];
    }
    function setManualName({ entry, value }) {
      state.rules.manual.map[entry.key] = value;
    }
    function applyPasteLines({ lines, start }) {
      const list = lines.map((line) => line.replace(/\t/g, " ").trim());
      const targets = visibleEntries.value;
      let applied = 0;
      for (let index = 0; index < targets.length; index += 1) {
        if (index < start) continue;
        const value = list[index - start];
        if (value === void 0) break;
        if (value === "") continue;
        state.rules.manual.map[targets[index].key] = value;
        applied += 1;
      }
      state.mode = "manual";
      showToast(applied ? `已粘贴 ${applied} 个名称` : "没有可用的粘贴内容");
    }
    function applyTemplate(pattern) {
      const list = visibleEntries.value;
      if (!list.length) {
        showToast("列表为空");
        return;
      }
      const tokens = String(pattern);
      const withExtension = tokens.includes("{ext}");
      list.forEach((entry, index) => {
        const parts = splitName(entry.name);
        const value = tokens.replace(/\{name\}/g, parts.stem).replace(/\{ext\}/g, parts.extension.replace(/^\./, "")).replace(/\{index\}/g, formatNumber(index + 1, state.rules.number.sequence)).replace(/\{date\}/g, formatDate(entry.modifiedAt, "YYYY-MM-DD")).replace(/\{time\}/g, formatDate(entry.modifiedAt, "HH-mm-ss")).replace(/\{folder\}/g, entry.directory.split(/[\\/]/).filter(Boolean).pop() || "").replace(/\{size\}/g, String(entry.size));
        state.rules.manual.map[entry.key] = withExtension || value.includes(".") ? value : value + parts.extension;
      });
      state.mode = "manual";
      showToast(`已按模板生成 ${list.length} 个名称`);
    }
    function fillSequence() {
      const list = visibleEntries.value;
      if (!list.length) {
        showToast("列表为空");
        return;
      }
      const sequence = state.rules.number.sequence;
      list.forEach((entry, index) => {
        const parts = splitName(entry.name);
        const number = formatNumber(toSequenceNumber(sequence.start, 1) + index * toSequenceNumber(sequence.step, 1), sequence);
        state.rules.manual.map[entry.key] = number + parts.extension;
      });
      state.mode = "manual";
      showToast(`已生成 ${list.length} 个序号`);
    }
    function clearManual() {
      state.rules.manual.map = {};
      showToast("已清空手动修改");
    }
    async function readClipboardColumn() {
      const text = await bridge.readClipboard();
      if (!text.trim()) {
        showToast("剪贴板里没有文本");
        return;
      }
      applyPasteLines({ lines: text.replace(/\r/g, "").split("\n"), start: 0 });
    }
    function dedupedItems() {
      const taken = new Set(state.diskConflicts.map((item) => pathKeyOf(item)));
      for (const row of rows.value) {
        if (row.status === "ready" || row.status === "same") taken.add(pathKeyOf(joinPath(row.entry.directory, row.target)));
      }
      const items = [];
      for (const row of rows.value) {
        if (row.status !== "dup" && row.status !== "exists") continue;
        const parts = splitName(row.target);
        let candidate = row.target;
        let counter = 1;
        while (taken.has(pathKeyOf(joinPath(row.entry.directory, candidate)))) {
          candidate = `${parts.stem} (${counter})${parts.extension}`;
          counter += 1;
        }
        taken.add(pathKeyOf(joinPath(row.entry.directory, candidate)));
        items.push({ name: candidate, entry: row.entry });
      }
      return items;
    }
    function buildItems(list) {
      return list.map((item) => ({
        from: item.entry.path,
        to: joinPath(item.entry.directory, item.name)
      }));
    }
    async function execute() {
      if (state.executing) return;
      if (!bridge.hasFileApi) {
        await copyScript();
        return;
      }
      const pool = executableRows.value;
      const problems = problemRows.value;
      if (!pool.length && !problems.length) {
        showToast("没有需要重命名的文件");
        return;
      }
      const items = buildItems(pool);
      if (items.length + problems.length > RENAME_LIMIT) {
        showToast(`一次最多 ${RENAME_LIMIT} 项，请分批处理`);
        return;
      }
      state.executing = true;
      const dry = items.length ? await bridge.renameBatch(items, { dryRun: true }) : { results: [] };
      state.executing = false;
      const failed = (dry.results || []).filter((item) => !item.ok);
      if (failed.length || problems.length) {
        state.sheet = { kind: "confirm", dryFailed: failed, dryReasons: reasonMapOf(dry.items || []), problems, items: items.length };
        return;
      }
      await runRename([...pool.map((row) => ({ name: row.target, entry: row.entry }))]);
    }
    async function runRename(list) {
      var _a, _b, _c, _d;
      const items = buildItems(list);
      if (!items.length) {
        showToast("没有需要重命名的文件");
        return;
      }
      if (items.length > RENAME_LIMIT) {
        showToast(`一次最多 ${RENAME_LIMIT} 项，请分批处理`);
        return;
      }
      state.executing = true;
      const result = await bridge.renameBatch(items);
      state.executing = false;
      const applied = ((_a = result.applied) == null ? void 0 : _a.length) ? result.applied : (result.results || []).filter((item) => item.ok).map((item) => ({ from: item.from, to: item.to }));
      if (applied.length) applyRenamed(applied);
      if (applied.length) {
        state.undo = { items: applied, at: Date.now() };
        if (state.mode === "find" && ((_b = state.rules.find.rules[0]) == null ? void 0 : _b.find)) {
          const word = state.rules.find.rules[0].find;
          state.history = [word, ...state.history.filter((item) => item !== word)].slice(0, 12);
        }
      }
      const failedItems = (result.results || []).filter((item) => !item.ok);
      const reasons = reasonMapOf(result.items || []);
      const firstWhy = reasons[pathKeyOf((_c = failedItems[0]) == null ? void 0 : _c.from)] || ((_d = failedItems[0]) == null ? void 0 : _d.message) || errorText(result.code);
      if (applied.length && !failedItems.length) showToast(`已重命名 ${applied.length} 个文件`);
      else if (applied.length) showToast(`成功 ${applied.length} 个，失败 ${failedItems.length} 个：${firstWhy}`);
      else showToast(`重命名失败：${firstWhy}`);
      state.sheet = failedItems.length ? { kind: "result", failed: failedItems, reasons } : null;
    }
    function reasonMapOf(items) {
      const map = {};
      for (const item of items || []) {
        if ((item == null ? void 0 : item.status) === "skipped" || (item == null ? void 0 : item.status) === "failed") map[pathKeyOf(item.from)] = reasonText(item.reason || item.error);
      }
      return map;
    }
    function applyRenamed(items) {
      const map = new Map(items.map((item) => [pathKeyOf(item.from), item.to]));
      const keyMap = /* @__PURE__ */ new Map();
      state.entries = state.entries.map((entry) => {
        const next = map.get(pathKeyOf(entry.path));
        if (!next) return entry;
        const name = basenameOf(next);
        const parts = splitName(name);
        const updated = normalizeEntry({
          path: next,
          directory: dirnameOf(next),
          name,
          stem: parts.stem,
          extension: parts.extension,
          size: entry.size,
          // 改名不会改变修改时间与创建时间，保持原值。
          modifiedAt: entry.modifiedAt,
          createdAt: entry.createdAt
        });
        keyMap.set(entry.key, updated.key);
        return updated;
      });
      const validKeys = new Set(state.entries.map((entry) => entry.key));
      state.selectedKeys = state.selectedKeys.map((key) => keyMap.get(key) || key).filter((key) => validKeys.has(key));
      state.rules.manual.map = {};
    }
    async function undoLast() {
      var _a, _b;
      const batch = state.undo;
      if (!batch || state.executing) return;
      const reversed = [...batch.items].reverse().map((item) => ({ from: item.to, to: item.from }));
      state.executing = true;
      const result = await bridge.renameBatch(reversed);
      state.executing = false;
      const done = ((_a = result.applied) == null ? void 0 : _a.length) ? result.applied : (result.results || []).filter((item) => item.ok).map((item) => ({ from: item.from, to: item.to }));
      if (done.length) applyRenamed(done);
      const failedItems = (result.results || []).filter((item) => !item.ok);
      if (!failedItems.length) {
        state.undo = null;
        showToast(`已还原 ${done.length} 个文件`);
        return;
      }
      const failedKeys = new Set(failedItems.map((item) => pathKeyOf(item.from)));
      const rest = batch.items.filter((item) => failedKeys.has(pathKeyOf(item.to)));
      state.undo = rest.length ? { items: rest, at: batch.at } : null;
      const reasons = reasonMapOf(result.items || []);
      const first = failedItems[0];
      const why = reasons[pathKeyOf(first == null ? void 0 : first.from)] || (first == null ? void 0 : first.message) || errorText(first == null ? void 0 : first.code);
      const notGranted = (result.items || []).some((item) => item.reason === "not-granted") || (((_b = result.rejected) == null ? void 0 : _b.length) || 0) > 0;
      const hint = notGranted ? "；宿主没有接受「改名后的新路径」的授权，重新复制这些文件交给插件即可" : "";
      showToast(done.length ? `已还原 ${done.length} 个，${failedItems.length} 个失败：${why}${hint}` : `撤销失败：${why}${hint}`);
    }
    async function copyScript() {
      const pool = executableRows.value;
      if (!pool.length) {
        showToast("没有需要重命名的文件");
        return;
      }
      const script = buildPowerShellScript(buildItems(pool));
      const copied = await bridge.copyText(script);
      showToast(copied ? `已复制 ${pool.length} 条重命名命令到剪贴板` : "复制失败，请检查剪贴板权限");
    }
    function setSort({ key, dir }) {
      state.sortKey = key;
      state.sortDir = dir;
    }
    function setupHost() {
      if (!props.api) return;
      if (typeof props.api.setSubtitle === "function") props.api.setSubtitle("批量重命名");
      if (typeof props.api.setDetachPayload === "function") {
        props.api.setDetachPayload(() => ({ title: "批量重命名", featureCode: "main", width: 1280, height: 880 }));
      }
      if (typeof props.api.getWindowType === "function" && props.api.getWindowType() === "main" && typeof props.api.setExpendHeight === "function") {
        props.api.setExpendHeight(780, { minimumHeight: 520 });
      }
      if (typeof props.api.onThemeChange === "function") {
        removeThemeListener = props.api.onThemeChange(() => applyTheme());
      }
      if (typeof props.api.onPluginEnter === "function") {
        removeEnterListener = props.api.onPluginEnter((action) => {
          if (!action) return;
          if (Array.isArray(action.files) && action.files.length) {
            void ingestRecognized(action.files, { kind: "clipboard-files", label: "进入动作带来的文件" });
            return;
          }
          if (typeof action.payload === "string" && parsePathList(action.payload).length) {
            void ingestRecognized(parsePathList(action.payload), { kind: "clipboard-text", label: "进入动作里的文件路径" });
            return;
          }
          void recognizeFiles({ silent: true });
        });
      }
    }
    onMounted(() => {
      applyTheme();
      loadRules();
      applyConfigDefaults();
      setupHost();
      void recognizeFiles({ silent: true });
    });
    onBeforeUnmount(() => {
      if (toastTimer) clearTimeout(toastTimer);
      if (conflictTimer) clearTimeout(conflictTimer);
      if (saveTimer) clearTimeout(saveTimer);
      if (typeof removeThemeListener === "function") removeThemeListener();
      if (typeof removeEnterListener === "function") removeEnterListener();
    });
    return (_ctx, _cache) => {
      var _a;
      return openBlock(), createElementBlock("main", {
        class: normalizeClass(["tzr", { "tzr-dark": dark.value }]),
        onDragenter: withModifiers(onDragEnter, ["prevent"]),
        onDragover: _cache[8] || (_cache[8] = withModifiers(() => {
        }, ["prevent"])),
        onDragleave: withModifiers(onDragLeave, ["prevent"]),
        onDrop: withModifiers(onDrop, ["prevent"]),
        onPaste: onRootPaste
      }, [
        createVNode(AppHeader, {
          mode: state.mode,
          modes: MODES,
          source: state.source,
          count: state.entries.length,
          busy: state.loading,
          onSetMode: setMode,
          onRefreshSource: refreshSource
        }, null, 8, ["mode", "source", "count", "busy"]),
        createElementVNode("section", _hoisted_1, [
          state.mode === "find" ? (openBlock(), createBlock(ModeFindReplace, {
            key: 0,
            model: state.rules.find,
            history: state.history
          }, null, 8, ["model", "history"])) : state.mode === "insert" ? (openBlock(), createBlock(ModeInsert, {
            key: 1,
            model: state.rules.insert,
            sequence: state.rules.number.sequence,
            sample: sample.value
          }, null, 8, ["model", "sequence", "sample"])) : state.mode === "number" ? (openBlock(), createBlock(ModeAutoNumber, {
            key: 2,
            model: state.rules.number,
            sample: sample.value
          }, null, 8, ["model", "sample"])) : (openBlock(), createBlock(ModeManual, {
            key: 3,
            model: state.rules.manual,
            "entry-count": rows.value.length,
            sample: sample.value,
            onApplyTemplate: applyTemplate,
            onFillSequence: fillSequence,
            onClear: clearManual,
            onReadClipboard: readClipboardColumn
          }, null, 8, ["model", "entry-count", "sample"]))
        ]),
        createVNode(FileList, {
          rows: rows.value,
          mode: state.mode,
          "is-selected": isSelected,
          "all-selected": allSelected.value,
          "selected-count": selectedCount.value,
          "can-reveal": unref(bridge).hasFileApi,
          "preview-mode": demoAvailable.value,
          loading: state.loading,
          onToggle: toggleEntry,
          onToggleAll: toggleAll,
          onRemove: removeEntry,
          onSetManual: setManualName,
          onPasteLines: applyPasteLines,
          onReveal: _cache[0] || (_cache[0] = (entry) => unref(bridge).reveal(entry.path)),
          onLoadDemo: loadDemo,
          onReadClipboard: refreshSource
        }, null, 8, ["rows", "mode", "all-selected", "selected-count", "can-reveal", "preview-mode", "loading"]),
        createVNode(BottomBar, {
          filter: state.filter,
          "filter-open": state.filterOpen,
          "sort-key": state.sortKey,
          "sort-dir": state.sortDir,
          "selected-count": selectedCount.value,
          "total-count": rows.value.length,
          "changed-count": executableRows.value.length,
          "problem-count": problemRows.value.length,
          "has-undo": Boolean(state.undo),
          "has-file-api": unref(bridge).hasFileApi,
          executing: state.executing,
          "all-selected": allSelected.value,
          onAddFiles: addFiles,
          onAddFolder: addFolder,
          onToggleFilter: _cache[1] || (_cache[1] = ($event) => state.filterOpen = !state.filterOpen),
          onSetSort: setSort,
          onToggleAll: toggleAll,
          onExecute: execute,
          onUndo: undoLast
        }, null, 8, ["filter", "filter-open", "sort-key", "sort-dir", "selected-count", "total-count", "changed-count", "problem-count", "has-undo", "has-file-api", "executing", "all-selected"]),
        state.dragging ? (openBlock(), createElementBlock("div", _hoisted_2, [
          createVNode(_sfc_main$b, {
            name: "fileAdd",
            size: 34
          }),
          _cache[9] || (_cache[9] = createElementVNode("p", null, "松手即可把文件或文件夹加入列表", -1))
        ])) : createCommentVNode("", true),
        createVNode(Transition, { name: "tzr-fade" }, {
          default: withCtx(() => [
            state.toast ? (openBlock(), createElementBlock("div", _hoisted_3, toDisplayString(state.toast), 1)) : createCommentVNode("", true)
          ]),
          _: 1
        }),
        state.sheet ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "tzr-mask",
          onClick: _cache[7] || (_cache[7] = withModifiers(($event) => state.sheet = null, ["self"]))
        }, [
          createElementVNode("div", _hoisted_4, [
            createElementVNode("header", _hoisted_5, [
              createElementVNode("h2", null, toDisplayString(state.sheet.kind === "confirm" ? "执行前确认" : "执行结果"), 1),
              createElementVNode("button", {
                class: "tzr-icon-btn",
                type: "button",
                onClick: _cache[2] || (_cache[2] = ($event) => state.sheet = null)
              }, [
                createVNode(_sfc_main$b, {
                  name: "close",
                  size: 18
                })
              ])
            ]),
            state.sheet.kind === "confirm" ? (openBlock(), createElementBlock("div", _hoisted_6, [
              createElementVNode("p", _hoisted_7, [
                _cache[12] || (_cache[12] = createTextVNode(" 将重命名 ", -1)),
                createElementVNode("b", null, toDisplayString(state.sheet.items), 1),
                _cache[13] || (_cache[13] = createTextVNode(" 个文件； ", -1)),
                state.sheet.problems.length ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                  _cache[10] || (_cache[10] = createTextVNode(" 其中 ", -1)),
                  createElementVNode("b", _hoisted_8, toDisplayString(state.sheet.problems.length), 1),
                  _cache[11] || (_cache[11] = createTextVNode(" 项存在问题，默认跳过。 ", -1))
                ], 64)) : createCommentVNode("", true)
              ]),
              state.sheet.problems.length ? (openBlock(), createElementBlock("ul", _hoisted_9, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(state.sheet.problems.slice(0, 6), (row) => {
                  var _a2;
                  return openBlock(), createElementBlock("li", {
                    key: row.entry.key
                  }, [
                    createElementVNode("span", _hoisted_10, toDisplayString(row.entry.name), 1),
                    createElementVNode("span", _hoisted_11, toDisplayString(row.status === "invalid" ? (_a2 = row.issues[0]) == null ? void 0 : _a2.message : row.status === "dup" ? "与列表中其它文件重名" : "目录中已存在同名文件"), 1)
                  ]);
                }), 128)),
                state.sheet.problems.length > 6 ? (openBlock(), createElementBlock("li", _hoisted_12, "还有 " + toDisplayString(state.sheet.problems.length - 6) + " 项未显示，执行时会一并处理", 1)) : createCommentVNode("", true)
              ])) : createCommentVNode("", true),
              ((_a = state.sheet.dryFailed) == null ? void 0 : _a.length) ? (openBlock(), createElementBlock("ul", _hoisted_13, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(state.sheet.dryFailed.slice(0, 6), (item) => {
                  return openBlock(), createElementBlock("li", {
                    key: item.from
                  }, [
                    createElementVNode("span", _hoisted_14, toDisplayString(item.from), 1),
                    createElementVNode("span", _hoisted_15, toDisplayString(reasonOfDry(item)), 1)
                  ]);
                }), 128))
              ])) : createCommentVNode("", true)
            ])) : (openBlock(), createElementBlock("div", _hoisted_16, [
              createElementVNode("ul", _hoisted_17, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(state.sheet.failed.slice(0, 10), (item) => {
                  var _a2;
                  return openBlock(), createElementBlock("li", {
                    key: item.from
                  }, [
                    createElementVNode("span", _hoisted_18, toDisplayString(item.from), 1),
                    createElementVNode("span", _hoisted_19, toDisplayString(((_a2 = state.sheet.reasons) == null ? void 0 : _a2[unref(pathKeyOf)(item.from)]) || item.message || errorText(item.code)), 1)
                  ]);
                }), 128))
              ])
            ])),
            createElementVNode("footer", _hoisted_20, [
              createElementVNode("button", {
                class: "tzr-outline-btn",
                type: "button",
                onClick: _cache[3] || (_cache[3] = ($event) => state.sheet = null)
              }, toDisplayString(state.sheet.kind === "confirm" || state.sheet.kind === "result" ? "取消" : "关闭"), 1),
              state.sheet.kind === "confirm" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                state.sheet.problems.length ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "tzr-outline-btn",
                  type: "button",
                  onClick: _cache[4] || (_cache[4] = ($event) => runRename([...executableRows.value.map((row) => ({ name: row.target, entry: row.entry })), ...dedupedItems()]))
                }, " 自动去重后执行 ")) : createCommentVNode("", true),
                createElementVNode("button", {
                  class: "tzr-primary-btn",
                  type: "button",
                  disabled: !state.sheet.items,
                  onClick: _cache[5] || (_cache[5] = ($event) => runRename(executableRows.value.map((row) => ({ name: row.target, entry: row.entry }))))
                }, " 跳过问题项执行 ", 8, _hoisted_21)
              ], 64)) : state.sheet.kind === "result" ? (openBlock(), createElementBlock("button", {
                key: 1,
                class: "tzr-primary-btn",
                type: "button",
                onClick: _cache[6] || (_cache[6] = ($event) => state.sheet = null)
              }, "知道了")) : createCommentVNode("", true)
            ])
          ])
        ])) : createCommentVNode("", true)
      ], 34);
    };
  }
});
export {
  _sfc_main as default
};
