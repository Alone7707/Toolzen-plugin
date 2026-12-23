if (typeof document !== 'undefined') {
  const pluginStyleId = "toolzen-plugin-style-markdown_editor"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = ".tzmd-icon[data-v-9df2d7c6]{flex:none;display:block}.tb[data-v-39f4ca00]{position:relative;display:flex;align-items:center;gap:2px;height:46px;padding:0 10px;background:var(--surface);border-bottom:1px solid var(--sep);flex:none;-webkit-user-select:none;user-select:none}.tb__group[data-v-39f4ca00]{display:flex;align-items:center;gap:1px}.tb__group--file[data-v-39f4ca00]{gap:3px;padding-right:2px}.tb__spacer[data-v-39f4ca00]{flex:1;min-width:8px}.tb__divider[data-v-39f4ca00]{width:1px;height:18px;margin:0 6px;background:var(--sep);flex:none}.tb__btn[data-v-39f4ca00]{display:inline-flex;align-items:center;justify-content:center;gap:2px;min-width:30px;height:30px;padding:0 5px;border:none;border-radius:7px;background:transparent;color:var(--text-2);cursor:pointer;transition:background-color .12s ease,color .12s ease}.tb__btn[data-v-39f4ca00]:hover:not(:disabled){background:var(--hover);color:var(--text)}.tb__btn[data-v-39f4ca00]:active:not(:disabled){background:var(--pressed)}.tb__btn[data-v-39f4ca00]:disabled{opacity:.38;cursor:default}.tb__btn.is-on[data-v-39f4ca00]{background:var(--accent-soft);color:var(--accent)}.tb__btn--wide[data-v-39f4ca00]{min-width:36px}.tb__dot[data-v-39f4ca00]{width:6px;height:6px;margin-left:-2px;border-radius:50%;background:var(--warning);flex:none}.tb__seg[data-v-39f4ca00]{display:flex;align-items:center;gap:2px;margin:0 6px;padding:2px;background:var(--surface-sunken);border-radius:8px}.tb__seg-btn[data-v-39f4ca00]{display:inline-flex;align-items:center;justify-content:center;width:26px;height:24px;border:none;border-radius:6px;background:transparent;color:var(--text-3);cursor:pointer;transition:background-color .12s ease,color .12s ease}.tb__seg-btn[data-v-39f4ca00]:hover{color:var(--text)}.tb__seg-btn.is-on[data-v-39f4ca00]{background:var(--surface);color:var(--accent);box-shadow:0 1px 2px #0000001f}.tb__menu-wrap[data-v-39f4ca00]{position:relative}.tb__menu[data-v-39f4ca00]{position:absolute;top:calc(100% + 6px);right:0;z-index:40;min-width:210px;padding:5px;background:var(--surface);border:1px solid var(--sep);border-radius:var(--radius);box-shadow:var(--shadow-pop)}.tb__menu--small[data-v-39f4ca00]{left:0;right:auto;min-width:190px}.tb__menu-item[data-v-39f4ca00]{display:flex;align-items:center;gap:8px;width:100%;padding:7px 9px;border:none;border-radius:6px;background:transparent;color:var(--text);font-size:13px;text-align:left;cursor:pointer}.tb__menu-item[data-v-39f4ca00]:hover{background:var(--hover)}.tb__menu-label[data-v-39f4ca00]{flex:1}.tb__menu-hint[data-v-39f4ca00]{color:var(--text-3);font-size:11.5px;font-variant-numeric:tabular-nums}.tb__menu-rank[data-v-39f4ca00]{width:24px;color:var(--text-3);font-family:var(--mono);font-size:11px}.tb__menu-sep[data-v-39f4ca00]{height:1px;margin:4px 6px;background:var(--sep)}.tb__title[data-v-39f4ca00]{display:flex;align-items:baseline;gap:6px;min-width:0;max-width:260px;margin-left:6px;padding-left:10px;border-left:1px solid var(--sep)}.tb__name[data-v-39f4ca00]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-2);font-size:12.5px}.tb__name--editable[data-v-39f4ca00]{max-width:260px;padding:2px 5px;border:1px solid transparent;border-radius:5px;background:transparent;font-family:inherit;line-height:1.4;text-align:left;cursor:text}.tb__name--editable[data-v-39f4ca00]:hover{border-color:var(--sep);background:var(--hover);color:var(--text)}.tb__name--editable[data-v-39f4ca00]:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}.tb__name-input[data-v-39f4ca00]{width:220px;max-width:40vw;height:24px;padding:0 6px;border:1px solid var(--accent);border-radius:5px;background:var(--field);color:var(--text);font-family:inherit;font-size:12.5px;outline:none;box-shadow:0 0 0 3px var(--focus)}.tb__star[data-v-39f4ca00]{color:var(--warning);font-weight:700}.tb__mode[data-v-39f4ca00]{flex:none;color:var(--text-3);font-size:11.5px}@media (max-width: 1080px){.tb__title[data-v-39f4ca00]{display:none}}@media (max-width: 900px){.tb__group[data-v-39f4ca00]:nth-of-type(4),.tb__group[data-v-39f4ca00]:nth-of-type(5){display:none}}.ol[data-v-7453740b]{display:flex;flex-direction:column;width:232px;flex:none;background:var(--surface-2);border-right:1px solid var(--sep);overflow:hidden}.ol__head[data-v-7453740b]{display:flex;align-items:center;gap:6px;height:38px;padding:0 8px 0 14px;border-bottom:1px solid var(--sep-soft);flex:none}.ol__title[data-v-7453740b]{font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--text-2)}.ol__count[data-v-7453740b]{min-width:18px;padding:0 5px;border-radius:9px;background:var(--surface-sunken);color:var(--text-3);font-size:10.5px;line-height:17px;text-align:center}.ol__close[data-v-7453740b]{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin-left:auto;border:none;border-radius:6px;background:transparent;color:var(--text-3);cursor:pointer}.ol__close[data-v-7453740b]:hover{background:var(--hover);color:var(--text)}.ol__scroll[data-v-7453740b]{flex:1;min-height:0;padding:6px 6px 12px;overflow-y:auto}.ol__empty[data-v-7453740b]{padding:18px 12px;color:var(--text-3);font-size:12px;line-height:1.7}.ol__empty p[data-v-7453740b]{margin:0 0 8px}.ol__empty-hint code[data-v-7453740b],.ol__empty-hint kbd[data-v-7453740b]{padding:1px 4px;border-radius:4px;background:var(--surface-sunken);font-family:var(--mono);font-size:11px}.ol__item[data-v-7453740b]{position:relative;display:block;width:100%;padding:5px 8px;border:none;border-radius:6px;background:transparent;color:var(--text-2);font-size:12.5px;line-height:1.45;text-align:left;cursor:pointer;overflow:hidden}.ol__item[data-v-7453740b]:hover{background:var(--hover);color:var(--text)}.ol__item.is-active[data-v-7453740b]{background:var(--accent-soft);color:var(--accent)}.ol__item.is-h1[data-v-7453740b]{font-weight:650;color:var(--text)}.ol__item.is-h1.is-active[data-v-7453740b]{color:var(--accent)}.ol__item.is-h3[data-v-7453740b],.ol__item.is-h4[data-v-7453740b],.ol__item.is-h5[data-v-7453740b],.ol__item.is-h6[data-v-7453740b]{font-size:12px;color:var(--text-3)}.ol__text[data-v-7453740b]{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ol__foot[data-v-7453740b]{display:flex;align-items:center;gap:14px;height:40px;padding:0 14px;border-top:1px solid var(--sep-soft);flex:none}.ol__stat[data-v-7453740b]{display:flex;align-items:baseline;gap:3px}.ol__stat-value[data-v-7453740b]{color:var(--text-2);font-size:11.5px;font-variant-numeric:tabular-nums}.ol__stat-label[data-v-7453740b]{color:var(--text-3);font-size:10.5px}.ol__save[data-v-7453740b]{display:flex;align-items:center;gap:5px;margin-left:auto;color:var(--text-3);font-size:10.5px}.ol__save-dot[data-v-7453740b]{width:5px;height:5px;border-radius:50%;background:var(--success)}.ol__save.is-dirty .ol__save-dot[data-v-7453740b]{background:var(--warning)}.ol__save.is-dirty .ol__save-text[data-v-7453740b]{color:var(--warning)}.sb[data-v-1b9a9f19]{display:flex;align-items:center;gap:4px;height:28px;padding:0 12px;background:var(--surface);border-top:1px solid var(--sep);color:var(--text-3);font-size:11px;flex:none;-webkit-user-select:none;user-select:none}.sb__group[data-v-1b9a9f19]{display:flex;align-items:center;gap:4px;min-width:0}.sb__spacer[data-v-1b9a9f19]{flex:1}.sb__item[data-v-1b9a9f19]{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;font-variant-numeric:tabular-nums}.sb__item--soft[data-v-1b9a9f19]{opacity:.75}.sb__item.is-dirty[data-v-1b9a9f19]{color:var(--warning)}.sb__item.is-saved[data-v-1b9a9f19]{color:var(--success)}.sb__dot[data-v-1b9a9f19]{width:5px;height:5px;border-radius:50%;background:currentColor}.sb__sep[data-v-1b9a9f19]{width:1px;height:10px;background:var(--sep)}.sb__btn[data-v-1b9a9f19]{display:inline-flex;align-items:center;justify-content:center;width:22px;height:20px;margin-left:4px;border:none;border-radius:5px;background:transparent;color:var(--text-3);cursor:pointer}.sb__btn[data-v-1b9a9f19]:hover{background:var(--hover);color:var(--text)}@media (max-width: 720px){.sb__group--stats .sb__item[data-v-1b9a9f19]:nth-of-type(1),.sb__group--stats .sb__sep[data-v-1b9a9f19]:first-of-type{display:none}}.fb[data-v-7e036c59]{position:absolute;top:10px;right:22px;z-index:30;width:min(460px,calc(100% - 44px));padding:7px;background:var(--surface);border:1px solid var(--sep);border-radius:var(--radius);box-shadow:var(--shadow-pop);font-size:12.5px}.fb__row[data-v-7e036c59]{display:flex;align-items:center;gap:4px}.fb__row--replace[data-v-7e036c59]{margin-top:5px}.fb__toggle[data-v-7e036c59],.fb__btn[data-v-7e036c59]{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;flex:none;border:none;border-radius:6px;background:transparent;color:var(--text-3);cursor:pointer}.fb__toggle svg[data-v-7e036c59]{transition:transform .14s ease}.fb__toggle.is-on svg[data-v-7e036c59]{transform:rotate(90deg)}.fb__btn[data-v-7e036c59]:hover,.fb__toggle[data-v-7e036c59]:hover{background:var(--hover);color:var(--text)}.fb__flip[data-v-7e036c59]{transform:rotate(180deg)}.fb__toggle-spacer[data-v-7e036c59]{width:26px;flex:none}.fb__field[data-v-7e036c59]{display:flex;align-items:center;gap:2px;flex:1;min-width:0;height:28px;padding:0 4px 0 8px;background:var(--field);border:1px solid var(--sep);border-radius:7px;transition:border-color .12s ease,box-shadow .12s ease}.fb__field[data-v-7e036c59]:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--focus)}.fb__input[data-v-7e036c59]{flex:1;min-width:0;height:100%;border:none;background:transparent;color:var(--text);font-size:12.5px;outline:none}.fb__input[data-v-7e036c59]::placeholder{color:var(--text-3)}.fb__count[data-v-7e036c59]{flex:none;padding:0 3px;color:var(--text-3);font-size:11px;font-variant-numeric:tabular-nums}.fb__opt[data-v-7e036c59]{width:22px;height:20px;flex:none;border:none;border-radius:4px;background:transparent;color:var(--text-3);font-size:10.5px;cursor:pointer}.fb__opt--mono[data-v-7e036c59]{font-family:var(--mono)}.fb__opt.is-on[data-v-7e036c59]{background:var(--accent-soft);color:var(--accent)}.fb__text-btn[data-v-7e036c59]{flex:none;height:26px;padding:0 9px;border:1px solid var(--sep);border-radius:6px;background:var(--surface);color:var(--text-2);font-size:12px;cursor:pointer}.fb__text-btn[data-v-7e036c59]:hover{background:var(--hover);color:var(--text)}.wp[data-v-b8b2c9e5]{position:absolute;top:0;right:0;bottom:0;left:0;z-index:5;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:7vh 28px 60px;background:var(--surface)}.wp__inner[data-v-b8b2c9e5]{width:min(640px,100%)}.wp__mark[data-v-b8b2c9e5]{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:var(--text);color:var(--surface);font-family:var(--serif);font-size:25px;font-weight:700;letter-spacing:-.02em}.wp__title[data-v-b8b2c9e5]{margin:18px 0 6px;font-family:var(--serif);font-size:30px;font-weight:700;letter-spacing:-.02em}.wp__lead[data-v-b8b2c9e5]{max-width:520px;margin:0 0 28px;color:var(--text-2);font-size:14px;line-height:1.8}.wp__actions[data-v-b8b2c9e5]{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wp__action[data-v-b8b2c9e5]{display:flex;align-items:center;gap:11px;padding:12px 14px;border:1px solid var(--sep);border-radius:var(--radius);background:var(--surface);color:var(--text);text-align:left;cursor:pointer;transition:border-color .13s ease,background-color .13s ease,transform .13s ease}.wp__action[data-v-b8b2c9e5]:hover{border-color:var(--accent-line);background:var(--surface-2)}.wp__action[data-v-b8b2c9e5]:active{transform:translateY(1px)}.wp__action--primary[data-v-b8b2c9e5]{border-color:var(--accent-line);background:var(--accent-soft);color:var(--accent)}.wp__action span[data-v-b8b2c9e5]{display:flex;flex-direction:column;gap:2px;min-width:0}.wp__action strong[data-v-b8b2c9e5]{font-size:13px;font-weight:600}.wp__action small[data-v-b8b2c9e5]{color:var(--text-3);font-size:11px}.wp__keys[data-v-b8b2c9e5]{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px 18px;margin:30px 0 0;padding-top:20px;border-top:1px solid var(--sep-soft)}.wp__key[data-v-b8b2c9e5]{display:flex;flex-direction:column;gap:3px;margin:0}.wp__key dt[data-v-b8b2c9e5]{color:var(--text-2);font-size:11.5px}.wp__key dd[data-v-b8b2c9e5]{margin:0;color:var(--text-3);font-size:10.5px}.wp__key kbd[data-v-b8b2c9e5]{font-family:var(--mono);font-size:10.5px}@media (max-width: 720px){.wp__actions[data-v-b8b2c9e5],.wp__keys[data-v-b8b2c9e5]{grid-template-columns:1fr}}.dlg[data-v-5f057574]{position:fixed;top:0;right:0;bottom:0;left:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f111557;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}.dlg__panel[data-v-5f057574]{display:flex;flex-direction:column;width:min(460px,100%);max-height:86vh;background:var(--surface);border:1px solid var(--sep);border-radius:14px;box-shadow:var(--shadow-pop);overflow:hidden}.dlg__head[data-v-5f057574]{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 12px;border-bottom:1px solid var(--sep-soft)}.dlg__title[data-v-5f057574]{margin:0;font-size:15px;font-weight:650}.dlg__close[data-v-5f057574]{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:none;border-radius:6px;background:transparent;color:var(--text-3);cursor:pointer}.dlg__close[data-v-5f057574]:hover{background:var(--hover);color:var(--text)}.dlg__body[data-v-5f057574]{padding:4px 18px 16px;overflow-y:auto}.dlg__section[data-v-5f057574]{padding:14px 0;border-bottom:1px solid var(--sep-soft)}.dlg__section--hint[data-v-5f057574]{border-bottom:none;padding-bottom:0}.dlg__label[data-v-5f057574]{margin:0 0 10px;color:var(--text-3);font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}.dlg__row[data-v-5f057574]{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 0}.dlg__row-label[data-v-5f057574]{color:var(--text-2);font-size:13px}.dlg__seg[data-v-5f057574]{display:flex;gap:2px;padding:2px;background:var(--surface-sunken);border-radius:7px}.dlg__seg-btn[data-v-5f057574]{min-width:46px;height:24px;padding:0 9px;border:none;border-radius:5px;background:transparent;color:var(--text-2);font-size:12px;cursor:pointer}.dlg__seg-btn.is-on[data-v-5f057574]{background:var(--surface);color:var(--accent);box-shadow:0 1px 2px #0000001f}.dlg__check[data-v-5f057574]{display:flex;align-items:flex-start;gap:10px;padding:7px 0;cursor:pointer}.dlg__check input[data-v-5f057574]{margin:3px 0 0;accent-color:var(--accent)}.dlg__check span[data-v-5f057574]{display:flex;flex-direction:column;gap:2px}.dlg__check strong[data-v-5f057574]{font-size:13px;font-weight:550}.dlg__check small[data-v-5f057574]{color:var(--text-3);font-size:11.5px;line-height:1.6}.dlg__hint[data-v-5f057574]{margin:0;color:var(--text-3);font-size:11.5px;line-height:1.75}.dlg__foot[data-v-5f057574]{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--sep-soft)}.dlg__btn[data-v-5f057574]{height:30px;padding:0 16px;border:1px solid var(--sep);border-radius:7px;background:var(--surface);color:var(--text);font-size:12.5px;cursor:pointer}.dlg__btn[data-v-5f057574]:hover{background:var(--hover)}.cf[data-v-9c1a43e7]{position:fixed;top:0;right:0;bottom:0;left:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f111557;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}.cf__panel[data-v-9c1a43e7]{width:min(380px,100%);padding:20px 20px 16px;border:1px solid var(--sep);border-radius:14px;background:var(--surface);box-shadow:var(--shadow-pop)}.cf__title[data-v-9c1a43e7]{margin:0 0 8px;font-size:15px;font-weight:650}.cf__body[data-v-9c1a43e7]{margin:0 0 18px;color:var(--text-2);font-size:12.5px;line-height:1.75}.cf__actions[data-v-9c1a43e7]{display:flex;justify-content:flex-end;gap:8px}.cf__btn[data-v-9c1a43e7]{height:30px;padding:0 15px;border:1px solid var(--sep);border-radius:7px;background:var(--surface);color:var(--text);font-size:12.5px;cursor:pointer}.cf__btn[data-v-9c1a43e7]:hover{background:var(--hover)}.cf__btn--primary[data-v-9c1a43e7]{border-color:transparent;background:var(--accent);color:#fff}.cf__btn--primary[data-v-9c1a43e7]:hover{background:var(--accent);filter:brightness(1.06)}.cf__btn--primary.is-danger[data-v-9c1a43e7]{background:var(--danger);color:#fff}.ctx[data-v-b22c17a6]{position:fixed;z-index:200;width:196px;padding:4px;background:var(--surface);border:1px solid var(--sep);border-radius:7px;box-shadow:var(--shadow-pop);font-size:12.5px;line-height:1.35;color:var(--text);-webkit-user-select:none;user-select:none}.ctx__group[data-v-b22c17a6]{display:grid;gap:2px}.ctx__group--icons[data-v-b22c17a6],.ctx__group--format[data-v-b22c17a6]{grid-template-columns:repeat(4,1fr);padding:1px 1px 2px}.ctx__icon[data-v-b22c17a6],.ctx__format[data-v-b22c17a6]{display:flex;align-items:center;justify-content:center;height:26px;border:none;border-radius:5px;background:transparent;color:var(--text-2);cursor:pointer;transition:background-color 90ms ease,color 90ms ease}.ctx__icon[data-v-b22c17a6]:hover:not(:disabled),.ctx__format[data-v-b22c17a6]:hover:not(:disabled){background:var(--hover);color:var(--text)}.ctx__icon[data-v-b22c17a6]:active:not(:disabled),.ctx__format[data-v-b22c17a6]:active:not(:disabled){background:var(--pressed)}.ctx__icon[data-v-b22c17a6]:disabled,.ctx__format[data-v-b22c17a6]:disabled{opacity:.32;cursor:default}.ctx__icon[data-v-b22c17a6]:focus-visible,.ctx__format[data-v-b22c17a6]:focus-visible,.ctx__row[data-v-b22c17a6]:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}.ctx__row[data-v-b22c17a6]{display:flex;align-items:center;gap:6px;width:100%;height:24px;padding:0 8px;border:none;border-radius:5px;background:transparent;color:var(--text);font-size:12.5px;text-align:left;cursor:pointer}.ctx__row[data-v-b22c17a6]:hover:not(:disabled),.ctx__row.is-open[data-v-b22c17a6]{background:var(--accent-soft);color:var(--text)}.ctx__row[data-v-b22c17a6]:active:not(:disabled){background:var(--pressed)}.ctx__row[data-v-b22c17a6]:disabled{opacity:.36;cursor:default}.ctx__row.is-destructive[data-v-b22c17a6]{color:var(--danger)}.ctx__label[data-v-b22c17a6]{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ctx__chevron[data-v-b22c17a6]{color:var(--text-3);transform:rotate(0)}.ctx__sep[data-v-b22c17a6]{height:1px;margin:3px 4px;background:var(--sep-soft)}.ctx__sub-wrap[data-v-b22c17a6]{position:relative}.ctx__sub[data-v-b22c17a6]{position:absolute;top:-5px;left:calc(100% + 2px);min-width:148px;padding:4px;background:var(--surface);border:1px solid var(--sep);border-radius:7px;box-shadow:var(--shadow-pop)}.ctx__sub.is-flip[data-v-b22c17a6]{left:auto;right:calc(100% + 2px)}.nt[data-v-ee993f22]{position:fixed;top:0;right:0;bottom:0;left:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f111557;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}.nt__panel[data-v-ee993f22]{display:flex;flex-direction:column;width:min(470px,100%);max-height:86vh;background:var(--surface);border:1px solid var(--sep);border-radius:14px;box-shadow:var(--shadow-pop);overflow:hidden}.nt__head[data-v-ee993f22]{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 12px;border-bottom:1px solid var(--sep-soft)}.nt__title[data-v-ee993f22]{margin:0;font-size:15px;font-weight:650}.nt__close[data-v-ee993f22]{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:none;border-radius:6px;background:transparent;color:var(--text-3);cursor:pointer}.nt__close[data-v-ee993f22]:hover{background:var(--hover);color:var(--text)}.nt__body[data-v-ee993f22]{padding:4px 18px 16px;overflow-y:auto}.nt__pane[data-v-ee993f22]{padding-top:12px}.nt__accounts[data-v-ee993f22]{display:flex;gap:2px;margin:12px 0 0;padding:2px;border-radius:8px;background:var(--hover);overflow-x:auto}.nt__account[data-v-ee993f22]{position:relative;display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;height:26px;padding:0 10px;border:none;border-radius:6px;background:transparent;color:var(--text-3);font-size:12px;cursor:pointer;white-space:nowrap}.nt__account[data-v-ee993f22]:hover{color:var(--text)}.nt__account[aria-selected=true][data-v-ee993f22]{background:var(--surface);color:var(--text);box-shadow:0 1px 2px #0f111514}.nt__account-dot[data-v-ee993f22]{width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.45}.nt__account[aria-selected=true] .nt__account-dot[data-v-ee993f22]{background:var(--accent, #2f6fed);opacity:1}.nt__account-name[data-v-ee993f22]{max-width:120px;overflow:hidden;text-overflow:ellipsis}.nt__status-ws[data-v-ee993f22]{color:var(--text-3);font-size:11.5px}.nt__input--alone[data-v-ee993f22]{width:100%;margin-bottom:14px}.nt__more[data-v-ee993f22]{display:block;width:100%;margin-top:6px;padding:7px;border:none;border-radius:6px;background:transparent;color:var(--text-3);font-size:12px;cursor:pointer}.nt__more[data-v-ee993f22]:hover:not(:disabled){background:var(--hover);color:var(--text)}.nt__more[data-v-ee993f22]:disabled{cursor:default;opacity:.6}.nt__add[data-v-ee993f22]{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;height:30px;padding:0 12px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--text-3);font-size:12.5px;cursor:pointer}.nt__add[data-v-ee993f22]:hover:not(:disabled){background:var(--hover);color:var(--text)}.nt__add[data-v-ee993f22]:disabled{cursor:default;opacity:.45}.nt__lead[data-v-ee993f22]{margin:0 0 14px;color:var(--text-2);font-size:12.5px;line-height:1.75}.nt__field-label[data-v-ee993f22]{display:block;margin-bottom:6px;color:var(--text-3);font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}.nt__field[data-v-ee993f22]{display:flex;align-items:center;gap:6px;height:34px;padding:0 6px 0 10px;background:var(--field);border:1px solid var(--sep);border-radius:7px;transition:border-color .12s ease,box-shadow .12s ease}.nt__field[data-v-ee993f22]:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--focus)}.nt__input[data-v-ee993f22]{flex:1;min-width:0;height:100%;border:none;background:transparent;color:var(--text);font-size:12.5px;outline:none}.nt__input[data-v-ee993f22]::placeholder{color:var(--text-3)}.nt__reveal[data-v-ee993f22]{flex:none;height:24px;padding:0 8px;border:none;border-radius:5px;background:transparent;color:var(--text-3);font-size:11.5px;cursor:pointer}.nt__reveal[data-v-ee993f22]:hover{background:var(--hover);color:var(--text)}.nt__primary[data-v-ee993f22]{width:100%;height:32px;margin-top:12px;border:1px solid transparent;border-radius:7px;background:var(--accent);color:var(--surface);font-size:12.5px;font-weight:550;cursor:pointer}.nt__primary[data-v-ee993f22]:hover:not(:disabled){filter:brightness(1.06)}.nt__primary[data-v-ee993f22]:disabled{opacity:.45;cursor:default}.nt__notice[data-v-ee993f22]{margin:10px 0 0;color:var(--warning);font-size:11.5px;line-height:1.6}.nt__safe[data-v-ee993f22]{display:flex;align-items:center;gap:6px;margin:12px 0 0;color:var(--text-3);font-size:11.5px}.nt__safe svg[data-v-ee993f22]{flex:none;color:var(--success)}.nt__help[data-v-ee993f22]{margin-top:14px;padding-top:12px;border-top:1px solid var(--sep-soft)}.nt__help summary[data-v-ee993f22]{display:flex;align-items:center;gap:6px;color:var(--text-2);font-size:12px;list-style:none;cursor:pointer}.nt__help summary[data-v-ee993f22]::-webkit-details-marker{display:none}.nt__help-icon[data-v-ee993f22]{color:var(--text-3);transition:transform .14s ease}.nt__help[open] .nt__help-icon[data-v-ee993f22]{transform:rotate(90deg)}.nt__steps[data-v-ee993f22]{margin:10px 0 0;padding-left:18px;color:var(--text-2);font-size:11.5px;line-height:1.8}.nt__steps li+li[data-v-ee993f22]{margin-top:4px}.nt__steps code[data-v-ee993f22]{padding:1px 4px;border-radius:4px;background:var(--surface-sunken);color:var(--text);font-family:var(--mono);font-size:10.5px}.nt__help-note[data-v-ee993f22]{margin:8px 0 0;color:var(--text-3);font-size:11px;line-height:1.6}.nt__status[data-v-ee993f22]{display:flex;align-items:center;gap:7px;padding:0 0 10px}.nt__dot[data-v-ee993f22]{width:7px;height:7px;flex:none;border-radius:50%;background:var(--success);box-shadow:0 0 0 3px var(--success-soft)}.nt__status-label[data-v-ee993f22]{flex:1;color:var(--text-2);font-size:12px}.nt__refresh[data-v-ee993f22]{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;flex:none;padding:0;border:none;border-radius:5px;background:transparent;color:var(--text-3);cursor:pointer;transition:background-color 90ms ease,color 90ms ease}.nt__refresh[data-v-ee993f22]:hover{background:var(--hover);color:var(--text)}.nt__refresh.is-busy[data-v-ee993f22]{cursor:default;opacity:.55}.nt__refresh.is-busy[data-v-ee993f22] svg{animation:nt-spin-ee993f22 .8s linear infinite}@keyframes nt-spin-ee993f22{to{transform:rotate(360deg)}}.nt__link[data-v-ee993f22]{height:24px;padding:0 8px;border:none;border-radius:5px;background:transparent;color:var(--text-3);font-size:11.5px;cursor:pointer}.nt__link[data-v-ee993f22]:hover{background:var(--hover);color:var(--danger)}.nt__confirm[data-v-ee993f22]{display:flex;align-items:center;gap:10px;margin-bottom:10px;padding:8px 10px;background:var(--surface-sunken);border-radius:8px}.nt__confirm--row[data-v-ee993f22]{width:100%;margin-bottom:0}.nt__confirm-text[data-v-ee993f22]{flex:1;min-width:0;color:var(--text-2);font-size:11.5px;line-height:1.5}.nt__confirm-actions[data-v-ee993f22]{display:flex;flex:none;gap:6px}.nt__small[data-v-ee993f22]{height:24px;padding:0 9px;border:1px solid var(--sep);border-radius:5px;background:var(--surface);color:var(--text-2);font-size:11.5px;cursor:pointer}.nt__small[data-v-ee993f22]:hover{background:var(--hover);color:var(--text)}.nt__small--danger[data-v-ee993f22]{border-color:transparent;background:var(--danger);color:var(--surface)}.nt__small--danger[data-v-ee993f22]:hover{background:var(--danger);color:var(--surface);filter:brightness(1.06)}.nt__search[data-v-ee993f22]{display:flex;align-items:center;gap:6px;height:32px;padding:0 6px 0 9px;background:var(--field);border:1px solid var(--sep);border-radius:7px;transition:border-color .12s ease,box-shadow .12s ease}.nt__search[data-v-ee993f22]:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--focus)}.nt__search-icon[data-v-ee993f22]{flex:none;color:var(--text-3)}.nt__search-input[data-v-ee993f22]{flex:1;min-width:0;height:100%;border:none;background:transparent;color:var(--text);font-size:12.5px;outline:none}.nt__search-input[data-v-ee993f22]::placeholder{color:var(--text-3)}.nt__search-clear[data-v-ee993f22]{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;flex:none;border:none;border-radius:4px;background:transparent;color:var(--text-3);cursor:pointer}.nt__search-clear[data-v-ee993f22]:hover{background:var(--hover);color:var(--text)}.nt__list[data-v-ee993f22]{margin-top:8px;min-height:120px;max-height:min(340px,42vh);overflow-y:auto}.nt__list-head[data-v-ee993f22]{display:flex;align-items:center;justify-content:space-between;padding:4px 8px 6px;color:var(--text-3);font-size:10.5px;letter-spacing:.05em}.nt__count[data-v-ee993f22]{font-variant-numeric:tabular-nums}.nt__items[data-v-ee993f22]{margin:0;padding:0;list-style:none}.nt__item[data-v-ee993f22]{display:flex;align-items:center;border-radius:8px}.nt__item[data-v-ee993f22]:hover{background:var(--hover)}.nt__item-main[data-v-ee993f22]{display:flex;flex:1;align-items:center;gap:10px;min-width:0;padding:7px 8px;border:none;border-radius:8px;background:transparent;text-align:left;cursor:pointer}.nt__item-text[data-v-ee993f22]{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0}.nt__item-title[data-v-ee993f22]{overflow:hidden;color:var(--text);font-size:12.5px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}.nt__item-meta[data-v-ee993f22]{color:var(--text-3);font-size:10.5px}.nt__item-del[data-v-ee993f22]{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:5px;flex:none;border:none;border-radius:5px;background:transparent;color:var(--text-3);opacity:.55;cursor:pointer;transition:opacity 90ms ease,background-color 90ms ease,color 90ms ease}.nt__item:hover .nt__item-del[data-v-ee993f22],.nt__item-del[data-v-ee993f22]:focus-visible{opacity:1}.nt__item-del[data-v-ee993f22]:hover{background:var(--danger-soft);color:var(--danger)}.nt__icon[data-v-ee993f22]{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;flex:none;border-radius:7px;background:var(--surface-sunken);font-size:15px;line-height:1}.nt__icon--blank[data-v-ee993f22]{background:var(--surface-2);border:1px solid var(--sep-soft)}.nt__empty[data-v-ee993f22]{margin:0;padding:28px 12px;color:var(--text-3);font-size:12px;line-height:1.7;text-align:center}.nt__skeleton[data-v-ee993f22]{position:relative;display:flex;flex-direction:column;gap:2px;padding:2px 0}.nt__sk-row[data-v-ee993f22]{display:flex;align-items:center;gap:10px;padding:7px 8px}.nt__sk-icon[data-v-ee993f22]{width:26px;height:26px;flex:none;border-radius:7px;background:var(--surface-sunken)}.nt__sk-lines[data-v-ee993f22]{display:flex;flex:1;flex-direction:column;gap:6px}.nt__sk-line[data-v-ee993f22]{height:10px;border-radius:4px;background:var(--surface-sunken)}.nt__sk-line--short[data-v-ee993f22]{width:32%;height:8px}.nt__sr[data-v-ee993f22]{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}.nt__error[data-v-ee993f22]{display:flex;align-items:flex-start;gap:7px;margin:10px 0 0;padding:8px 10px;border-radius:8px;background:var(--danger-soft);color:var(--danger);font-size:11.5px;line-height:1.6}.nt__error svg[data-v-ee993f22]{flex:none;margin-top:1px}.nt__foot[data-v-ee993f22]{display:flex;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid var(--sep-soft)}.nt__new[data-v-ee993f22]{display:flex;align-items:center;justify-content:center;gap:6px;flex:1;height:30px;border:1px solid var(--sep);border-radius:7px;background:var(--surface);color:var(--text-2);font-size:12.5px;cursor:pointer}.nt__new[data-v-ee993f22]:hover{background:var(--hover);color:var(--text)}.nt__close[data-v-ee993f22]:focus-visible,.nt__reveal[data-v-ee993f22]:focus-visible,.nt__primary[data-v-ee993f22]:focus-visible,.nt__link[data-v-ee993f22]:focus-visible,.nt__refresh[data-v-ee993f22]:focus-visible,.nt__small[data-v-ee993f22]:focus-visible,.nt__search-clear[data-v-ee993f22]:focus-visible,.nt__item-main[data-v-ee993f22]:focus-visible,.nt__item-del[data-v-ee993f22]:focus-visible,.nt__new[data-v-ee993f22]:focus-visible,.nt__help summary[data-v-ee993f22]:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}.nd[data-v-c552425a]{position:relative;flex:0 0 24px;width:24px;align-self:stretch;background:transparent;z-index:32}.nd__handle[data-v-c552425a]{position:absolute;top:50%;left:0;z-index:2;width:24px;height:84px;padding:0;border:none;background:transparent;transform:translateY(-50%);cursor:pointer}.nd__tab[data-v-c552425a]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;height:100%;border:1px solid var(--accent-line);border-left:none;border-radius:0 9px 9px 0;background:var(--accent-soft);color:var(--accent);box-shadow:1px 0 6px #0f111512;transition:background-color .12s ease,border-color .12s ease,color .12s ease,box-shadow .12s ease}.nd__tab-logo[data-v-c552425a]{opacity:.9}.nd__tab-arrow[data-v-c552425a]{opacity:.75;transition:transform .16s ease}.nd__handle:hover .nd__tab[data-v-c552425a],.nd__handle:focus-visible .nd__tab[data-v-c552425a],.nd.is-open .nd__tab[data-v-c552425a]{border-color:var(--accent);background:var(--accent);color:var(--surface);box-shadow:1px 0 10px #0f111524}.nd.is-open .nd__handle[data-v-c552425a]{left:260px;z-index:3}.nd.is-open .nd__tab[data-v-c552425a]{border-radius:9px;border-left:1px solid var(--accent);box-shadow:2px 0 10px #0f111524}.nd__handle:hover .nd__tab-logo[data-v-c552425a],.nd__handle:hover .nd__tab-arrow[data-v-c552425a],.nd.is-open .nd__tab-logo[data-v-c552425a],.nd.is-open .nd__tab-arrow[data-v-c552425a]{opacity:1}.nd__handle[data-v-c552425a]:focus-visible{outline:none}.nd__handle:focus-visible .nd__tab[data-v-c552425a]{outline:2px solid var(--accent);outline-offset:-2px}.nd.is-open .nd__tab-arrow[data-v-c552425a]{transform:rotate(180deg)}.nd__panel[data-v-c552425a]{position:absolute;top:12px;bottom:12px;left:0;z-index:1;display:flex;flex-direction:column;width:260px;background:var(--surface);border:1px solid var(--sep);border-left:none;border-radius:0 12px 12px 0;box-shadow:var(--shadow-pop);overflow:hidden}.nd__head[data-v-c552425a]{flex:none;padding:12px 12px 10px;border-bottom:1px solid var(--sep-soft)}.nd__head-row[data-v-c552425a]{display:flex;align-items:center;gap:8px}.nd__head-title[data-v-c552425a]{flex:none;color:var(--text);font-size:12px;font-weight:650;letter-spacing:.02em}.nd__account[data-v-c552425a]{flex:1;min-width:0;overflow:hidden;color:var(--text-3);font-size:11px;text-align:right;text-overflow:ellipsis;white-space:nowrap}.nd__refresh[data-v-c552425a]{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;flex:none;padding:0;border:none;border-radius:5px;background:transparent;color:var(--text-3);cursor:pointer;transition:background-color 90ms ease,color 90ms ease}.nd__refresh[data-v-c552425a]:hover{background:var(--hover);color:var(--text)}.nd__refresh.is-busy[data-v-c552425a]{cursor:default;opacity:.55}.nd__refresh.is-busy[data-v-c552425a] svg{animation:nd-spin-c552425a .8s linear infinite}@keyframes nd-spin-c552425a{to{transform:rotate(360deg)}}.nd__seg[data-v-c552425a]{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.nd__seg-btn[data-v-c552425a]{max-width:100%;height:24px;padding:0 8px;border:1px solid var(--sep);border-radius:6px;background:var(--surface);color:var(--text-2);font-size:11px;font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;transition:background-color 90ms ease,border-color 90ms ease,color 90ms ease}.nd__seg-btn[data-v-c552425a]:hover{background:var(--hover);color:var(--text)}.nd__seg-btn.is-active[data-v-c552425a]{border-color:var(--accent-line);background:var(--accent-soft);color:var(--accent)}.nd__error[data-v-c552425a]{display:flex;align-items:flex-start;gap:6px;margin-top:8px;padding:6px 8px;border-radius:6px;background:var(--danger-soft);color:var(--danger);font-size:11px;line-height:1.5}.nd__error svg[data-v-c552425a]{flex:none;margin-top:1px}.nd__list[data-v-c552425a]{flex:1;min-height:0;padding:6px 6px 8px;overflow-y:auto}.nd__list-head[data-v-c552425a]{display:flex;align-items:center;justify-content:space-between;padding:2px 6px 6px;color:var(--text-3);font-size:10.5px;letter-spacing:.05em}.nd__count[data-v-c552425a]{font-variant-numeric:tabular-nums}.nd__items[data-v-c552425a]{margin:0;padding:0;list-style:none}.nd__item[data-v-c552425a]{border-radius:7px}.nd__item[data-v-c552425a]:hover{background:var(--hover)}.nd__page[data-v-c552425a]{display:flex;align-items:center;gap:9px;width:100%;min-width:0;padding:6px;border:none;border-radius:7px;background:transparent;text-align:left;cursor:pointer}.nd__page-text[data-v-c552425a]{display:flex;flex:1;flex-direction:column;gap:1px;min-width:0}.nd__page-title[data-v-c552425a]{overflow:hidden;color:var(--text);font-size:12px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}.nd__page-meta[data-v-c552425a]{color:var(--text-3);font-size:10px}.nd__icon[data-v-c552425a]{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;flex:none;border-radius:6px;background:var(--surface-sunken);font-size:14px;line-height:1}.nd__icon--blank[data-v-c552425a]{background:var(--surface-2);border:1px solid var(--sep-soft)}.nd__empty[data-v-c552425a]{margin:0;padding:30px 14px;color:var(--text-3);font-size:11.5px;line-height:1.7;text-align:center}.nd__skeleton[data-v-c552425a]{display:flex;flex-direction:column;gap:2px;padding:2px 0}.nd__sk-row[data-v-c552425a]{display:flex;align-items:center;gap:9px;padding:6px}.nd__sk-icon[data-v-c552425a]{width:24px;height:24px;flex:none;border-radius:6px;background:var(--surface-sunken)}.nd__sk-lines[data-v-c552425a]{display:flex;flex:1;flex-direction:column;gap:6px}.nd__sk-line[data-v-c552425a]{height:10px;border-radius:4px;background:var(--surface-sunken)}.nd__sk-line--short[data-v-c552425a]{width:32%;height:8px}.nd__sr[data-v-c552425a]{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}.nd__more[data-v-c552425a]{padding:6px 4px 2px;text-align:center}.nd__more-btn[data-v-c552425a]{width:100%;height:26px;border:1px solid var(--sep);border-radius:6px;background:var(--surface);color:var(--text-2);font-size:11.5px;cursor:pointer}.nd__more-btn[data-v-c552425a]:hover{background:var(--hover);color:var(--text)}.nd__more-loading[data-v-c552425a]{color:var(--text-3);font-size:11px}.nd__foot[data-v-c552425a]{display:flex;flex:none;gap:6px;padding:10px 12px;border-top:1px solid var(--sep-soft)}.nd__btn[data-v-c552425a]{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:28px;padding:0 10px;border:1px solid var(--sep);border-radius:7px;background:var(--surface);color:var(--text-2);font-size:11.5px;white-space:nowrap;cursor:pointer}.nd__btn[data-v-c552425a]:hover{background:var(--hover);color:var(--text)}.nd__btn--primary[data-v-c552425a]{flex:1;border-color:transparent;background:var(--accent);color:var(--surface);font-weight:550}.nd__btn--primary[data-v-c552425a]:hover{background:var(--accent);color:var(--surface);filter:brightness(1.06)}.nd__seg-btn[data-v-c552425a]:focus-visible,.nd__page[data-v-c552425a]:focus-visible,.nd__more-btn[data-v-c552425a]:focus-visible,.nd__refresh[data-v-c552425a]:focus-visible,.nd__btn[data-v-c552425a]:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}.nd-slide-enter-active[data-v-c552425a],.nd-slide-leave-active[data-v-c552425a]{transition:transform .16s ease,opacity .16s ease}.nd-slide-enter-from[data-v-c552425a],.nd-slide-leave-to[data-v-c552425a]{opacity:0;transform:translate(-100%)}.tzmd{--bg: #f7f7f5;--surface: #ffffff;--surface-2: #fbfbfa;--surface-sunken: #f0f0ee;--text: #23272f;--text-2: #5c6370;--text-3: #666c78;--sep: #e2e2df;--sep-soft: #ececea;--accent: #2f6feb;--accent-soft: rgba(47, 111, 235, .09);--accent-line: rgba(47, 111, 235, .18);--selection: rgba(47, 111, 235, .2);--danger: #c0392b;--danger-soft: rgba(192, 57, 43, .09);--warning: #9a6700;--warning-soft: rgba(154, 103, 0, .1);--success: #1a7f45;--success-soft: rgba(26, 127, 69, .1);--hover: rgba(0, 0, 0, .045);--pressed: rgba(0, 0, 0, .08);--field: #ffffff;--focus: rgba(47, 111, 235, .3);--shadow-pop: 0 14px 38px rgba(20, 24, 32, .16), 0 2px 6px rgba(20, 24, 32, .06);--radius: 10px;--radius-sm: 7px;--mono: \"SFMono-Regular\", \"Cascadia Code\", \"JetBrains Mono\", Consolas, \"Liberation Mono\", monospace;--sans: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif;--serif: \"Iowan Old Style\", \"Source Serif Pro\", Georgia, \"Songti SC\", \"Noto Serif SC\", \"SimSun\", serif;--doc-width: 780px;--doc-pad-x: 56px;--doc-pad-y: 40px;color-scheme:light}.tzmd.is-dark{--bg: #1b1c1e;--surface: #232427;--surface-2: #26272b;--surface-sunken: #1e1f22;--text: #e6e7ea;--text-2: #a8adb7;--text-3: #9298a5;--sep: #35373c;--sep-soft: #2c2e32;--accent: #6ba6ff;--accent-soft: rgba(107, 166, 255, .14);--accent-line: rgba(107, 166, 255, .26);--selection: rgba(107, 166, 255, .28);--danger: #ff8078;--danger-soft: rgba(255, 128, 120, .14);--warning: #e5b85c;--warning-soft: rgba(229, 184, 92, .14);--success: #5fd38d;--success-soft: rgba(95, 211, 141, .14);--hover: rgba(255, 255, 255, .06);--pressed: rgba(255, 255, 255, .1);--field: #1a1b1d;--focus: rgba(107, 166, 255, .4);--shadow-pop: 0 16px 44px rgba(0, 0, 0, .5), 0 2px 8px rgba(0, 0, 0, .3);color-scheme:dark}*{box-sizing:border-box}.tzmd,.tzmd button,.tzmd input,.tzmd textarea,.tzmd select{font-family:var(--sans)}.tzmd .doc-body{font-family:var(--serif);font-size:16.5px;line-height:1.75;color:var(--text);letter-spacing:.006em;word-wrap:break-word;overflow-wrap:break-word}.tzmd ::-webkit-scrollbar{width:10px;height:10px}.tzmd ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--text-3) 34%,transparent);border:3px solid transparent;border-radius:8px;background-clip:content-box}.tzmd ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--text-3) 55%,transparent);background-clip:content-box;border:3px solid transparent}.tzmd ::-webkit-scrollbar-track{background:transparent}.tzmd .cm-h1{font-size:2em;font-weight:700;line-height:1.3;padding-top:.9em;letter-spacing:-.01em}.tzmd .cm-h2{font-size:1.55em;font-weight:700;line-height:1.35;padding-top:1.1em;letter-spacing:-.008em}.tzmd .cm-h3{font-size:1.28em;font-weight:650;line-height:1.4;padding-top:1.1em}.tzmd .cm-h4{font-size:1.1em;font-weight:650;padding-top:1em}.tzmd .cm-h5,.tzmd .cm-h6{font-size:1em;font-weight:650;color:var(--text-2);padding-top:1em}.tzmd .cm-h1-line{border-bottom:1px solid var(--sep-soft);padding-bottom:.22em}.tzmd .cm-hide-syntax{display:none}.tzmd .cm-md-mark{color:var(--text-3);font-weight:400}.tzmd .cm-strong{font-weight:700}.tzmd .cm-em{font-style:italic}.tzmd .cm-strike{text-decoration:line-through;color:var(--text-2)}.tzmd .cm-inline-code{font-family:var(--mono);font-size:.88em;background:var(--surface-sunken);border-radius:4px;padding:.1em .28em}.tzmd .cm-quote-line{border-left:3px solid var(--sep);padding-left:.9em;color:var(--text-2)}.tzmd .cm-list-line{padding-left:.15em}.tzmd .cm-list-bullet{color:var(--accent);font-weight:600}.tzmd .cm-list-dot{color:var(--accent);font-weight:700;display:inline-block;width:.5em;margin-right:.28em}.tzmd .cm-list-number{color:var(--text-2);font-variant-numeric:tabular-nums}.tzmd .cm-task-checkbox{display:inline-block;vertical-align:-.06em;margin-right:.45em;width:1em;height:1em;border:1.5px solid var(--text-3);border-radius:4px;cursor:pointer;position:relative;top:.02em}.tzmd .cm-task-checkbox.is-checked{background:var(--accent);border-color:var(--accent)}.tzmd .cm-task-checkbox.is-checked:after{content:\"\";position:absolute;left:.26em;top:.06em;width:.3em;height:.6em;border:solid #fff;border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}.tzmd .cm-task-line.is-checked{color:var(--text-3);text-decoration:line-through;text-decoration-color:var(--text-3)}.tzmd .cm-hr-line{position:relative;height:1.2em;color:transparent}.tzmd .cm-hr-line:after{content:\"\";position:absolute;left:0;right:0;top:50%;border-top:1px solid var(--sep)}.tzmd .cm-codeblock-line{background:var(--surface-sunken);font-family:var(--mono);font-size:.88em;line-height:1.6}.tzmd .cm-codeblock-start{border-radius:8px 8px 0 0;padding-top:.5em;padding-left:.9em!important;padding-right:.9em!important;color:var(--text-3);font-size:.8em;font-family:var(--sans)}.tzmd .cm-codeblock-middle{padding-left:.9em!important;padding-right:.9em!important}.tzmd .cm-codeblock-end{border-radius:0 0 8px 8px;padding-bottom:.5em;padding-left:.9em!important;padding-right:.9em!important;color:transparent}.tzmd .cm-codeblock-middle.cm-codeblock-only,.tzmd .cm-codeblock-start.cm-codeblock-only{border-radius:8px}.tzmd .cm-inline-code-block,.tzmd .cm-codeblock-line .cm-line{font-family:var(--mono)}.tzmd .tok-keyword{color:#a626a4}.tzmd .tok-string{color:#50a14f}.tzmd .tok-number{color:#986801}.tzmd .tok-comment{color:var(--text-3);font-style:italic}.tzmd .tok-function{color:#4078f2}.tzmd .tok-tag{color:#e45649}.tzmd .tok-attr{color:#986801}.tzmd .tok-punct{color:var(--text-2)}.tzmd.is-dark .tok-keyword{color:#c678dd}.tzmd.is-dark .tok-string{color:#98c379}.tzmd.is-dark .tok-number{color:#d19a66}.tzmd.is-dark .tok-function{color:#61afef}.tzmd.is-dark .tok-tag{color:#e06c75}.tzmd.is-dark .tok-attr{color:#d19a66}.tzmd .cm-tr{display:grid;align-items:stretch;font-family:var(--sans);font-size:15.5px;line-height:1.65;background:var(--surface);border-bottom:1px solid var(--sep)}.tzmd .cm-line.cm-table-rendered{line-height:0;font-size:0}.tzmd .cm-tr-head{background:var(--surface-2);font-weight:700;border-bottom:1px solid var(--sep)}.tzmd .cm-tr-sep{height:0;border:none;background:none}.tzmd .cm-tr .cm-td{padding:9px 16px;min-width:0;overflow-wrap:break-word;word-break:break-word}.tzmd .cm-tr .cm-td+.cm-td{border-left:1px solid var(--sep-soft)}.tzmd .cm-tr .cm-td:focus{outline:none;background:var(--accent-soft);box-shadow:inset 0 0 0 1.5px var(--accent-line);border-radius:3px}.tzmd .cm-tr .cm-td:empty:after{content:\" \"}.tzmd .cm-table-line{font-family:var(--sans);font-size:.94em}.tzmd .cm-table-pipe{color:var(--text-3)}.tzmd .cm-table-header{font-weight:650;background:var(--surface-2)}.tzmd .cm-table-row{border-bottom:1px solid var(--sep-soft)}.tzmd .cm-table-sep{color:var(--text-3);font-family:var(--mono);font-size:.8em}.tzmd .cm-link-text{color:var(--accent);text-decoration:underline;text-decoration-color:var(--accent-line);text-underline-offset:2px;cursor:pointer}.tzmd .cm-url-text{color:var(--text-3);font-size:.85em;font-family:var(--mono)}.tzmd .cm-image-widget{display:inline-block;max-width:100%;vertical-align:bottom;padding:.35em 0}.tzmd .cm-image-widget img{max-width:100%;max-height:520px;border-radius:6px;display:block}.tzmd .cm-image-widget.is-broken{display:inline-block;max-width:100%;padding:.4em .6em;border:1px dashed var(--sep);border-radius:6px;color:var(--text-3);font-family:var(--mono);font-size:.78em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tzmd .cm-math-block{font-family:var(--mono);background:var(--surface-sunken);border-radius:6px;padding:.4em .7em}.tzmd .cm-activeLine .cm-hide-syntax{display:inline;color:var(--text-3);font-weight:400;font-size:.72em;opacity:.72}.tzmd .cm-activeLine .cm-md-mark,.tzmd .cm-activeLine .cm-list-bullet,.tzmd .cm-activeLine .cm-list-number{color:var(--text-3)}.tzmd .doc-body{font-family:var(--serif);font-size:var(--doc-font-size, 16.5px);line-height:1.75;color:var(--text);letter-spacing:.006em}.tzmd .markdown-body>:first-child{margin-top:0}.tzmd .markdown-body h1,.tzmd .markdown-body h2,.tzmd .markdown-body h3,.tzmd .markdown-body h4,.tzmd .markdown-body h5,.tzmd .markdown-body h6{margin:1.3em 0 .55em;font-weight:700;line-height:1.35;letter-spacing:-.008em}.tzmd .markdown-body h1{font-size:2em;border-bottom:1px solid var(--sep-soft);padding-bottom:.22em}.tzmd .markdown-body h2{font-size:1.55em}.tzmd .markdown-body h3{font-size:1.28em;font-weight:650}.tzmd .markdown-body h4{font-size:1.1em;font-weight:650}.tzmd .markdown-body h5,.tzmd .markdown-body h6{font-size:1em;font-weight:650;color:var(--text-2)}.tzmd .markdown-body p{margin:1em 0}.tzmd .markdown-body a{color:var(--accent);text-decoration:underline;text-underline-offset:2px;text-decoration-color:var(--accent-line)}.tzmd .markdown-body a:hover{text-decoration-color:var(--accent)}.tzmd .markdown-body strong{font-weight:700}.tzmd .markdown-body mark{background:color-mix(in srgb,var(--warning) 28%,transparent);color:inherit;padding:.05em .16em;border-radius:3px}.tzmd .markdown-body blockquote{margin:1.2em 0;padding:.1em 0 .1em 1em;border-left:3px solid var(--sep);color:var(--text-2)}.tzmd .markdown-body blockquote>:first-child{margin-top:0}.tzmd .markdown-body blockquote>:last-child{margin-bottom:0}.tzmd .markdown-body ul,.tzmd .markdown-body ol{margin:.9em 0;padding-left:1.6em}.tzmd .markdown-body li{margin:.3em 0}.tzmd .markdown-body li::marker{color:var(--accent)}.tzmd .markdown-body ol>li::marker{color:var(--text-2);font-variant-numeric:tabular-nums}.tzmd .markdown-body li>input[type=checkbox]{margin-right:.45em;accent-color:var(--accent)}.tzmd .markdown-body ul:has(>li.task-list-item),.tzmd .markdown-body ol:has(>li.task-list-item){padding-left:.4em;list-style:none}.tzmd .markdown-body li.task-list-item{list-style:none}.tzmd .markdown-body li.task-list-item.is-checked{color:var(--text-3);text-decoration:line-through;text-decoration-color:var(--text-3)}.tzmd .markdown-body .task-checkbox{width:.95em;height:.95em;margin-right:.5em;vertical-align:-.06em;accent-color:var(--accent)}.tzmd .markdown-body code{font-family:var(--mono);font-size:.88em;background:var(--surface-sunken);border-radius:4px;padding:.12em .3em}.tzmd .markdown-body pre{margin:1.1em 0;padding:14px 16px;background:var(--surface-sunken);border-radius:8px;overflow-x:auto;line-height:1.6}.tzmd .markdown-body pre code{background:none;padding:0;font-size:.88em;border-radius:0}.tzmd .hljs-comment,.tzmd .hljs-quote{color:var(--text-3);font-style:italic}.tzmd .hljs-keyword,.tzmd .hljs-selector-tag,.tzmd .hljs-literal{color:#a626a4}.tzmd .hljs-string,.tzmd .hljs-regexp,.tzmd .hljs-addition{color:#50a14f}.tzmd .hljs-number,.tzmd .hljs-attr,.tzmd .hljs-variable,.tzmd .hljs-template-variable{color:#986801}.tzmd .hljs-title,.tzmd .hljs-section,.tzmd .hljs-function .hljs-title{color:#4078f2}.tzmd .hljs-tag .hljs-name{color:#e45649}.tzmd .hljs-built_in,.tzmd .hljs-type{color:#c18401}.tzmd .hljs-symbol,.tzmd .hljs-bullet,.tzmd .hljs-link{color:#4078f2}.tzmd .hljs-emphasis{font-style:italic}.tzmd .hljs-strong{font-weight:700}.tzmd.is-dark .hljs-comment,.tzmd.is-dark .hljs-quote{color:#7c828e}.tzmd.is-dark .hljs-keyword,.tzmd.is-dark .hljs-selector-tag,.tzmd.is-dark .hljs-literal{color:#c678dd}.tzmd.is-dark .hljs-string,.tzmd.is-dark .hljs-regexp,.tzmd.is-dark .hljs-addition{color:#98c379}.tzmd.is-dark .hljs-number,.tzmd.is-dark .hljs-attr,.tzmd.is-dark .hljs-variable,.tzmd.is-dark .hljs-template-variable{color:#d19a66}.tzmd.is-dark .hljs-title,.tzmd.is-dark .hljs-section,.tzmd.is-dark .hljs-function .hljs-title{color:#61afef}.tzmd.is-dark .hljs-tag .hljs-name{color:#e06c75}.tzmd.is-dark .hljs-built_in,.tzmd.is-dark .hljs-type{color:#e5c07b}.tzmd.is-dark .hljs-symbol,.tzmd.is-dark .hljs-bullet,.tzmd.is-dark .hljs-link{color:#61afef}.tzmd .markdown-body hr{margin:2em 0;border:none;border-top:1px solid var(--sep)}.tzmd .markdown-body img{max-width:100%;height:auto;border-radius:6px}.tzmd .markdown-body .table-wrap{overflow-x:auto;margin:1.2em 0}.tzmd .markdown-body table{border-collapse:collapse;width:100%;font-family:var(--sans);font-size:.94em}.tzmd .markdown-body th,.tzmd .markdown-body td{padding:7px 12px;border:1px solid var(--sep);text-align:left}.tzmd .markdown-body th{background:var(--surface-2);font-weight:650}.tzmd .markdown-body tr:nth-child(2n) td{background:color-mix(in srgb,var(--surface-2) 60%,transparent)}.tzmd .markdown-body kbd{display:inline-block;padding:1px 5px;border:1px solid var(--sep);border-bottom-width:2px;border-radius:4px;background:var(--surface-2);font-family:var(--mono);font-size:.82em}.tzmd .markdown-body dl{margin:1em 0}.tzmd .markdown-body dt{font-weight:650}.tzmd .markdown-body dd{margin:0 0 .6em 1.2em;color:var(--text-2)}.tzmd[data-v-71149ec9]{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;background:var(--bg);color:var(--text);overflow:hidden;font-size:13px}.tzmd__body[data-v-71149ec9]{position:relative;display:flex;flex:1;min-height:0;overflow:hidden}.tzmd__busy[data-v-71149ec9]{position:absolute;top:0;right:0;bottom:0;left:0;z-index:40;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--surface) 62%,transparent);-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px);cursor:progress}.tzmd__busy-card[data-v-71149ec9]{display:flex;align-items:center;gap:10px;padding:10px 16px;border:1px solid var(--sep);border-radius:10px;background:var(--surface);box-shadow:var(--shadow-pop);color:var(--text-2);font-size:12.5px}.tzmd__busy-spinner[data-v-71149ec9]{width:13px;height:13px;flex:none;border:2px solid var(--sep);border-top-color:var(--accent);border-radius:50%;animation:tzmd-busy-spin-71149ec9 .7s linear infinite}@keyframes tzmd-busy-spin-71149ec9{to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.tzmd__busy-spinner[data-v-71149ec9]{animation-duration:2s}}.tzmd__workspace[data-v-71149ec9]{position:relative;display:flex;flex:1;min-width:0;min-height:0;background:var(--surface)}.tzmd__workspace.is-wysiwyg[data-v-71149ec9],.tzmd__workspace.is-source[data-v-71149ec9]{display:block}.tzmd__editor-wrap[data-v-71149ec9]{position:relative;flex:1;min-width:0;min-height:0;height:100%;display:flex;flex-direction:column}.tzmd__workspace.is-split .tzmd__editor-wrap[data-v-71149ec9]{flex:1 1 50%;border-right:1px solid var(--sep)}.tzmd__editor[data-v-71149ec9]{flex:1;min-height:0;overflow:hidden}.tzmd__editor[data-v-71149ec9] .cm-editor{height:100%}.tzmd__editor[data-v-71149ec9] .cm-content{font-size:var(--doc-font-size, 16.5px)}.tzmd__preview[data-v-71149ec9]{flex:1 1 50%;min-width:0;overflow-y:auto;padding:32px 0 96px;background:var(--surface)}.tzmd__preview.is-full[data-v-71149ec9]{flex:1 1 100%;padding-top:38px}.tzmd__preview[data-v-71149ec9] .markdown-body{width:min(100%,var(--doc-width, 780px));margin:0 auto;padding:0 var(--doc-pad-x, 56px)}.tzmd.is-focus .tzmd__workspace[data-v-71149ec9]{background:var(--bg)}.tzmd.is-focus .tzmd__editor-wrap[data-v-71149ec9]{background:var(--surface);max-width:980px;margin:0 auto;width:100%;box-shadow:0 0 0 1px var(--sep-soft)}.tzmd.is-focus .tzmd__preview[data-v-71149ec9]{background:var(--surface)}.tzmd__exit-focus[data-v-71149ec9]{position:absolute;right:16px;bottom:16px;z-index:25;height:28px;padding:0 12px;border:1px solid var(--sep);border-radius:14px;background:var(--surface);color:var(--text-3);font-size:11.5px;cursor:pointer;opacity:.5;transition:opacity .14s ease}.tzmd__exit-focus[data-v-71149ec9]:hover{opacity:1;color:var(--text)}.tzmd__drop[data-v-71149ec9]{position:absolute;top:0;right:0;bottom:0;left:0;z-index:50;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--accent) 8%,transparent);border:2px dashed var(--accent);border-radius:4px;pointer-events:none}.tzmd__drop-card[data-v-71149ec9]{display:flex;flex-direction:column;gap:6px;padding:18px 26px;border-radius:12px;background:var(--surface);box-shadow:var(--shadow-pop);text-align:center}.tzmd__drop-card strong[data-v-71149ec9]{font-size:14px;color:var(--accent)}.tzmd__drop-card span[data-v-71149ec9]{color:var(--text-3);font-size:12px}.tzmd__toast[data-v-71149ec9]{position:absolute;left:50%;bottom:48px;z-index:70;transform:translate(-50%);max-width:min(520px,calc(100% - 48px));padding:8px 16px;border-radius:18px;background:var(--text);color:var(--surface);font-size:12.5px;line-height:1.5;box-shadow:var(--shadow-pop);text-align:center}.tzmd__toast.is-success[data-v-71149ec9]{background:var(--success);color:#fff}.tzmd__toast.is-warning[data-v-71149ec9]{background:var(--warning);color:#fff}.tzmd__toast.is-error[data-v-71149ec9]{background:var(--danger);color:#fff}.tzmd__error[data-v-71149ec9]{position:absolute;bottom:44px;left:50%;transform:translate(-50%);z-index:65;display:flex;flex-direction:column;gap:3px;max-width:min(560px,calc(100% - 40px));padding:11px 46px 11px 14px;border:1px solid color-mix(in srgb,var(--danger) 34%,var(--sep));border-radius:var(--radius);background:var(--danger-soft);color:var(--danger);box-shadow:var(--shadow-pop)}.tzmd__error-main[data-v-71149ec9]{font-size:12.5px;font-weight:600}.tzmd__error-detail[data-v-71149ec9]{color:var(--text-2);font-size:11.5px;line-height:1.6}.tzmd__error-close[data-v-71149ec9]{position:absolute;top:9px;right:9px;height:22px;padding:0 8px;border:1px solid color-mix(in srgb,var(--danger) 30%,transparent);border-radius:5px;background:transparent;color:var(--danger);font-size:11px;cursor:pointer}.tzmd__loading[data-v-71149ec9],.tzmd__saving[data-v-71149ec9]{position:absolute;top:56px;right:16px;z-index:40;padding:5px 10px;border-radius:6px;background:var(--surface);border:1px solid var(--sep);color:var(--text-3);font-size:11.5px;box-shadow:0 2px 8px #00000014}.tzmd-fade-enter-active[data-v-71149ec9],.tzmd-fade-leave-active[data-v-71149ec9]{transition:opacity .16s ease,transform .16s ease}.tzmd-fade-enter-from[data-v-71149ec9],.tzmd-fade-leave-to[data-v-71149ec9]{opacity:0;transform:translate(-50%,6px)}@media (max-width: 860px){.tzmd__workspace.is-split[data-v-71149ec9]{display:block}.tzmd__workspace.is-split .tzmd__preview[data-v-71149ec9]{display:none}}\n"
}

import { E as Le, D as $e, S as Mr, a as Qo, V as es, W as on, b as nt, c as xt, d as Ar, h as Tr, k as Nr, p as Er, C as Ao } from "./editor.js";
import { M as Dr, h as Or, e as Lr } from "./render.js";
const m = window.Vue;
if (!m) throw new Error("未找到 window.Vue，请通过 ToolZen 客户端加载插件");
m.BaseTransition;
m.BaseTransitionPropsValidators;
m.Comment;
m.DeprecationTypes;
m.EffectScope;
m.ErrorCodes;
m.ErrorTypeStrings;
const he = m.Fragment;
m.KeepAlive;
m.ReactiveEffect;
m.Static;
m.Suspense;
m.Teleport;
m.Text;
m.TrackOpTypes;
const Rn = m.Transition;
m.TransitionGroup;
m.TriggerOpTypes;
m.VueElement;
m.__esModule;
m.assertNumber;
m.callWithAsyncErrorHandling;
m.callWithErrorHandling;
m.camelize;
m.capitalize;
m.cloneVNode;
m.compatUtils;
m.compile;
const se = m.computed;
m.createApp;
const ut = m.createBlock, Y = m.createCommentVNode, b = m.createElementBlock, c = m.createElementVNode;
m.createHydrationRenderer;
m.createPropsRestProxy;
m.createRenderer;
m.createSSRApp;
m.createSlots;
m.createStaticVNode;
const Se = m.createTextVNode, G = m.createVNode;
m.customRef;
m.defineAsyncComponent;
m.defineComponent;
m.defineCustomElement;
m.defineEmits;
m.defineExpose;
m.defineModel;
m.defineOptions;
m.defineProps;
m.defineSSRCustomElement;
m.defineSlots;
m.devtools;
m.effect;
m.effectScope;
m.getCurrentInstance;
m.getCurrentScope;
m.getCurrentWatcher;
m.getTransitionRawChildren;
m.guardReactiveProps;
m.h;
m.handleError;
m.hasInjectionContext;
m.hydrate;
m.hydrateOnIdle;
m.hydrateOnInteraction;
m.hydrateOnMediaQuery;
m.hydrateOnVisible;
m.initCustomFormatter;
m.initDirectivesForSSR;
m.inject;
m.isMemoSame;
m.isProxy;
m.isReactive;
m.isReadonly;
m.isRef;
m.isRuntimeOnly;
m.isShallow;
m.isVNode;
m.markRaw;
m.mergeDefaults;
m.mergeModels;
m.mergeProps;
const me = m.nextTick;
m.nodeOps;
const fe = m.normalizeClass;
m.normalizeProps;
const ts = m.normalizeStyle;
m.onActivated;
m.onBeforeMount;
const At = m.onBeforeUnmount;
m.onBeforeUpdate;
m.onDeactivated;
m.onErrorCaptured;
const sn = m.onMounted;
m.onRenderTracked;
m.onRenderTriggered;
m.onScopeDispose;
m.onServerPrefetch;
m.onUnmounted;
m.onUpdated;
m.onWatcherCleanup;
const v = m.openBlock;
m.patchProp;
m.popScopeId;
m.provide;
m.proxyRefs;
m.pushScopeId;
m.queuePostFlushCb;
const Mn = m.reactive;
m.readonly;
const I = m.ref;
m.registerRuntimeCompiler;
m.render;
const ge = m.renderList;
m.renderSlot;
m.resolveComponent;
m.resolveDirective;
m.resolveDynamicComponent;
m.resolveFilter;
m.resolveTransitionHooks;
m.setBlockTracking;
m.setDevtoolsHook;
m.setTransitionHooks;
m.shallowReactive;
m.shallowReadonly;
const Ir = m.shallowRef;
m.ssrContextKey;
m.ssrUtils;
m.stop;
const H = m.toDisplayString;
m.toHandlerKey;
m.toHandlers;
m.toRaw;
m.toRef;
m.toRefs;
m.toValue;
m.transformVNodeArgs;
m.triggerRef;
const Rr = m.unref;
m.useAttrs;
m.useCssModule;
m.useCssVars;
m.useHost;
m.useId;
m.useModel;
m.useSSRContext;
m.useShadowRoot;
m.useSlots;
m.useTemplateRef;
m.useTransitionState;
m.vModelCheckbox;
const zr = m.vModelDynamic;
m.vModelRadio;
m.vModelSelect;
const Mt = m.vModelText, An = m.vShow;
m.version;
m.warn;
const Ie = m.watch;
m.watchEffect;
m.watchPostEffect;
m.watchSyncEffect;
m.withAsyncContext;
const zn = m.withCtx;
m.withDefaults;
const Fe = m.withDirectives, Pr = m.withKeys;
m.withMemo;
const et = m.withModifiers;
m.withScopeId;
const jr = 200, Br = 500;
function Fr() {
  const e = [], t = [];
  let n = 0, o = !1;
  function s(u, h, { merge: _ = !1 } = {}) {
    if (o) return;
    const p = Date.now(), R = {
      doc: u,
      selection: h,
      time: p
    }, V = e[e.length - 1];
    if (_ && V && p - n < Br) {
      n = p, t.length = 0;
      return;
    }
    e.push(R), e.length > jr && e.shift(), t.length = 0, n = p;
  }
  function l(u, h) {
    o = !0, u.dispatch({
      changes: { from: 0, to: u.state.doc.length, insert: h.doc },
      selection: { anchor: Math.min(h.selection.anchor, h.doc.length), head: Math.min(h.selection.head, h.doc.length) },
      scrollIntoView: !0
    }), o = !1;
  }
  function a(u) {
    if (!e.length) return !1;
    const h = {
      doc: u.state.doc.toString(),
      selection: { anchor: u.state.selection.main.anchor, head: u.state.selection.main.head },
      time: Date.now()
    };
    t.push(h);
    const _ = e.pop();
    return l(u, _), n = 0, !0;
  }
  function d(u) {
    if (!t.length) return !1;
    const h = {
      doc: u.state.doc.toString(),
      selection: { anchor: u.state.selection.main.anchor, head: u.state.selection.main.head },
      time: Date.now()
    };
    e.push(h);
    const _ = t.pop();
    return l(u, _), n = 0, !0;
  }
  return {
    record: s,
    undo: a,
    redo: d,
    canUndo: () => e.length > 0,
    canRedo: () => t.length > 0,
    clear: () => {
      e.length = 0, t.length = 0, n = 0;
    }
  };
}
function Hr(e, t) {
  return Le.updateListener.of((n) => {
    if (n.docChanged) {
      const o = n.transactions.some(
        (l) => l.isUserEvent("input.type") || l.isUserEvent("delete")
      ), s = n.startState;
      e.record(
        s.doc.toString(),
        { anchor: s.selection.main.anchor, head: s.selection.main.head },
        { merge: o }
      );
    }
    n.docChanged && t && t(e.canUndo(), e.canRedo());
  });
}
const Ur = $e.mark({ class: "cm-searchMatch" }), Kr = $e.mark({ class: "cm-searchMatch cm-searchMatch-selected" }), Pn = Mr.define(), Jt = Qo.define({
  create() {
    return { query: "", caseSensitive: !1, regex: !1, current: 0, count: 0 };
  },
  update(e, t) {
    for (const n of t.effects)
      if (n.is(Pn)) {
        const o = n.value, s = Wr(t.state.doc.toString(), o);
        return { ...o, count: s };
      }
    return e;
  }
});
function ns({ query: e, caseSensitive: t, regex: n }) {
  if (!e) return null;
  try {
    const o = n ? e : Vr(e);
    return new RegExp(o, t ? "g" : "gi");
  } catch {
    return null;
  }
}
function Vr(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Wr(e, t) {
  if (!(t != null && t.query)) return 0;
  const n = ns(t);
  if (!n) return 0;
  let o = 0;
  try {
    for (const s of e.matchAll(n))
      if (o += 1, o > 5e3) break;
  } catch {
    return 0;
  }
  return o;
}
function jn(e, t) {
  if (!(t != null && t.query)) return [];
  const n = ns(t);
  if (!n) return [];
  const o = [];
  try {
    for (const s of e.matchAll(n))
      if (!s[0].length || (o.push({ from: s.index, to: s.index + s[0].length }), o.length >= 5e3)) break;
  } catch {
    return [];
  }
  return o;
}
const qr = es.fromClass(
  class {
    constructor(e) {
      this.decorations = this.build(e), this.options = e.state.field(Jt, !1);
    }
    update(e) {
      const t = e.state.field(Jt, !1), n = t !== this.options;
      this.options = t, (e.docChanged || e.selectionSet || n || e.viewportChanged) && (this.decorations = this.build(e.view));
    }
    build(e) {
      const t = e.state.field(Jt, !1);
      if (!(t != null && t.query)) return $e.none;
      const { state: n } = e, { from: o, to: s } = e.visibleRanges.length ? { from: e.visibleRanges[0].from, to: e.visibleRanges[e.visibleRanges.length - 1].to } : { from: 0, to: n.doc.length }, l = jn(n.doc.toString(), t), a = [];
      for (let d = 0; d < l.length; d += 1) {
        const u = l[d];
        u.to < o || u.from > s || a.push((d === t.current ? Kr : Ur).range(u.from, u.to));
      }
      return $e.set(a, !0);
    }
  },
  { decorations: (e) => e.decorations }
), Ce = (e, t) => {
  const n = e.__vccOpts || e;
  for (const [o, s] of t)
    n[o] = s;
  return n;
}, Xr = ["width", "height"], Gr = ["d"], Yr = /* @__PURE__ */ Object.assign({ name: "TzmdIcon" }, {
  __name: "Icon",
  props: {
    /** 图标名称。 */
    name: { type: String, required: !0 },
    /** 视觉尺寸，单位 px。 */
    size: { type: Number, default: 16 }
  },
  setup(e) {
    const t = {
      bold: "M7 5h6.2a4 4 0 0 1 0 8H7zm0 8h7a4 4 0 0 1 0 8H7z",
      italic: "M15 4h-4M13 20H9M14 4 10 20",
      strike: "M4 12h16M8.5 7.5A3.5 3.5 0 0 1 12 5c2 0 3.5.9 4 2.5M15.5 16.5A3.5 3.5 0 0 1 12 19c-2 0-3.5-.9-4-2.5",
      code: "m9 8-4 4 4 4m6-8 4 4-4 4",
      quote: "M7 7h4v4c0 2.5-1.5 4-4 4.5M15 7h4v4c0 2.5-1.5 4-4 4.5",
      bulletList: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01",
      orderedList: "M10 7h10M10 12h10M10 17h10M4 6h2v4M4 10h2M4 14h2v3H4M4 17h2",
      task: "M4 6h6v6H4zm10 1h6M14 15h6M4 15l2 2 4-4",
      link: "M10 14a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.4 7M14 10a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7L12.6 17",
      image: "M4 5h16v14H4zM4 15l4.5-4.5 4 4L16 11l4 4M9 9.5h.01",
      table: "M4 5h16v14H4zM4 10h16M10 10v9M15 10v9",
      hr: "M4 12h16",
      heading: "M6 5v14M18 5v14M6 12h12",
      undo: "M9 7 4 12l5 5M4 12h9a6 6 0 0 1 0 12",
      redo: "M15 7l5 5-5 5M20 12h-9a6 6 0 0 0 0 12",
      search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5 21 21",
      // 顺时针循环箭头，用于刷新列表。
      refresh: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5",
      folder: "M3 6h6l2 2h10v11H3z",
      save: "M5 4h11l3 3v13H5zM8 4v6h8V4M8 20v-6h8v6",
      filePlus: "M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6",
      sidebar: "M4 4h16v16H4zM10 4v16",
      eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
      codeMode: "M9 6 3 12l6 6M15 6l6 6-6 6",
      split: "M4 4h16v16H4zM12 4v16",
      more: "M6 12h.01M12 12h.01M18 12h.01",
      settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 7 2.6h.1A1.7 1.7 0 0 0 8.3 1V1a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 15 2.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1.2H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.2z",
      close: "M6 6l12 12M18 6 6 18",
      copy: "M9 9h11v11H9zM5 15V4h11",
      download: "M12 4v11M8 11l4 4 4-4M4 20h16",
      focus: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
      sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
      moon: "M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z",
      chevron: "m9 6 6 6-6 6",
      check: "m5 12 5 5 9-9",
      minus: "M5 12h14",
      plus: "M12 5v14M5 12h14",
      external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
      // Notion：书页轮廓加左侧折角，比通用文档图标更易辨认。
      notion: "M5 4.5 16 3l3 2.2v13L8 19.5l-3-1.8zM8 6.5v10M8 6.5l8-1.2M16 5.3v10.4"
    };
    return (n, o) => (v(), b("svg", {
      class: "tzmd-icon",
      width: e.size,
      height: e.size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.7",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    }, [
      c("path", {
        d: t[e.name] || t.more
      }, null, 8, Gr)
    ], 8, Xr));
  }
}), Q = /* @__PURE__ */ Ce(Yr, [["__scopeId", "data-v-9df2d7c6"]]), Zr = { class: "tb" }, Jr = { class: "tb__group tb__group--file" }, Qr = {
  key: 0,
  class: "tb__dot",
  title: "有未保存的修改"
}, el = { class: "tb__group" }, tl = ["disabled"], nl = ["disabled"], ol = { class: "tb__group" }, sl = { class: "tb__menu-wrap" }, rl = {
  key: 0,
  class: "tb__menu tb__menu--small"
}, ll = ["onClick"], il = { class: "tb__menu-rank" }, al = { class: "tb__menu-label" }, cl = { class: "tb__menu-hint" }, ul = ["title", "onClick"], dl = { class: "tb__group" }, fl = ["title", "onClick"], hl = { class: "tb__group tb__group--view" }, ml = { class: "tb__seg" }, pl = ["title", "onClick"], gl = { class: "tb__menu-wrap" }, vl = {
  key: 0,
  class: "tb__menu"
}, yl = {
  key: 0,
  class: "tb__menu-sep"
}, bl = ["onClick"], _l = { class: "tb__menu-label" }, kl = {
  key: 0,
  class: "tb__menu-hint"
}, wl = ["title"], xl = {
  key: 2,
  class: "tb__star",
  title: "未保存"
}, $l = { class: "tb__mode" }, Sl = /* @__PURE__ */ Object.assign({ name: "TzmdToolbar" }, {
  __name: "Toolbar",
  props: {
    /** 文档标题。 */
    title: { type: String, default: "未命名" },
    /** 是否有未保存修改。 */
    dirty: { type: Boolean, default: !1 },
    /** 当前保存路径。 */
    path: { type: String, default: "" },
    /** 视图模式：wysiwyg / source / preview / split。 */
    mode: { type: String, default: "wysiwyg" },
    /** 侧栏是否展开。 */
    sidebar: { type: Boolean, default: !0 },
    /** 是否专注模式。 */
    focus: { type: Boolean, default: !1 },
    /** 是否可撤销。 */
    canUndo: { type: Boolean, default: !1 },
    /** 是否可重做。 */
    canRedo: { type: Boolean, default: !1 },
    /** 当前文档是否关联了 Notion 页面。 */
    notionActive: { type: Boolean, default: !1 }
  },
  emits: [
    "new",
    "open",
    "save",
    "save-as",
    "export-html",
    "copy",
    "format",
    "heading",
    "mode",
    "toggle-sidebar",
    "toggle-focus",
    "undo",
    "redo",
    "find",
    "settings",
    "notion",
    "rename"
  ],
  setup(e, { emit: t }) {
    const n = e, o = t, s = I(!1), l = I(!1), a = [
      { value: "wysiwyg", icon: "eye", label: "所见即所得" },
      { value: "source", icon: "codeMode", label: "源码" },
      { value: "split", icon: "split", label: "分栏" },
      { value: "preview", icon: "filePlus", label: "预览" }
    ], d = [
      { key: "new", icon: "filePlus", label: "新建", hint: "Ctrl+N" },
      { key: "open", icon: "folder", label: "打开…", hint: "Ctrl+O" },
      { key: "save", icon: "save", label: "保存", hint: "Ctrl+S" },
      { key: "save-as", icon: "download", label: "另存为…", hint: "Ctrl+Shift+S" },
      { key: "sep" },
      { key: "export-html", icon: "external", label: "导出 HTML" },
      { key: "copy", icon: "copy", label: "复制为 Markdown" }
    ], u = [
      { key: "bold", icon: "bold", label: "加粗 (Ctrl+B)" },
      { key: "italic", icon: "italic", label: "斜体 (Ctrl+I)" },
      { key: "strike", icon: "strike", label: "删除线 (Ctrl+Shift+X)" },
      { key: "code", icon: "code", label: "行内代码 (Ctrl+E)" },
      { key: "link", icon: "link", label: "链接 (Ctrl+K)" },
      { key: "image", icon: "image", label: "图片 (Ctrl+Shift+I)" }
    ], h = [
      { key: "quote", icon: "quote", label: "引用 (Ctrl+Shift+Q)" },
      { key: "bulletList", icon: "bulletList", label: "无序列表 (Ctrl+Shift+8)" },
      { key: "orderedList", icon: "orderedList", label: "有序列表 (Ctrl+Shift+7)" },
      { key: "task", icon: "task", label: "任务列表 (Ctrl+Shift+9)" },
      { key: "table", icon: "table", label: "表格 (Ctrl+Alt+T)" },
      { key: "hr", icon: "hr", label: "分隔线 (Ctrl+Alt+H)" }
    ], _ = [1, 2, 3, 4, 5, 6], p = se(() => {
      var L;
      return ((L = a.find((T) => T.value === n.mode)) == null ? void 0 : L.label) || "";
    }), R = se(() => n.path || "尚未保存到文件");
    function V() {
      s.value = !1, l.value = !1;
    }
    function ne(L) {
      var T, k;
      (k = (T = L.target).closest) != null && k.call(T, ".tb__menu-wrap") || V();
    }
    function K() {
      s.value = !s.value, l.value = !1;
    }
    document.addEventListener("pointerdown", ne), At(() => document.removeEventListener("pointerdown", ne));
    function P(L) {
      o("format", L);
    }
    function S(L) {
      V(), o(L);
    }
    function z(L) {
      V(), o("heading", L);
    }
    const $ = I(!1), W = I(""), Z = I(null);
    async function M() {
      var L, T;
      $.value || (V(), W.value = n.title, $.value = !0, await me(), (L = Z.value) == null || L.focus(), (T = Z.value) == null || T.select());
    }
    function A() {
      if (!$.value) return;
      const L = W.value.replace(/\s+/g, " ").trim();
      $.value = !1, !(!L || L === n.title) && o("rename", L);
    }
    function w() {
      $.value = !1, W.value = "";
    }
    function E(L) {
      L.isComposing || (L.key === "Enter" ? (L.preventDefault(), A()) : L.key === "Escape" && (L.preventDefault(), L.stopPropagation(), w()));
    }
    return (L, T) => (v(), b("header", Zr, [
      c("div", Jr, [
        c("button", {
          class: "tb__btn",
          type: "button",
          title: "新建 (Ctrl+N)",
          onClick: T[0] || (T[0] = (k) => o("new"))
        }, [
          G(Q, { name: "filePlus" })
        ]),
        c("button", {
          class: "tb__btn",
          type: "button",
          title: "打开 (Ctrl+O)",
          onClick: T[1] || (T[1] = (k) => o("open"))
        }, [
          G(Q, { name: "folder" })
        ]),
        c("button", {
          class: "tb__btn",
          type: "button",
          title: "保存 (Ctrl+S)",
          onClick: T[2] || (T[2] = (k) => o("save"))
        }, [
          G(Q, { name: "save" })
        ]),
        e.dirty ? (v(), b("span", Qr)) : Y("", !0)
      ]),
      T[17] || (T[17] = c("div", { class: "tb__divider" }, null, -1)),
      c("div", el, [
        c("button", {
          class: "tb__btn",
          type: "button",
          title: "撤销 (Ctrl+Z)",
          disabled: !e.canUndo,
          onClick: T[3] || (T[3] = (k) => o("undo"))
        }, [
          G(Q, { name: "undo" })
        ], 8, tl),
        c("button", {
          class: "tb__btn",
          type: "button",
          title: "重做 (Ctrl+Shift+Z)",
          disabled: !e.canRedo,
          onClick: T[4] || (T[4] = (k) => o("redo"))
        }, [
          G(Q, { name: "redo" })
        ], 8, nl)
      ]),
      T[18] || (T[18] = c("div", { class: "tb__divider" }, null, -1)),
      c("div", ol, [
        c("div", sl, [
          c("button", {
            class: "tb__btn tb__btn--wide",
            type: "button",
            title: "标题级别",
            onClick: T[5] || (T[5] = et((k) => l.value = !l.value, ["stop"]))
          }, [
            G(Q, { name: "heading" }),
            G(Q, {
              name: "chevron",
              size: 11
            })
          ]),
          l.value ? (v(), b("div", rl, [
            (v(), b(he, null, ge(_, (k) => c("button", {
              key: k,
              class: "tb__menu-item",
              type: "button",
              onClick: (N) => z(k)
            }, [
              c("span", il, "H" + H(k), 1),
              c("span", al, "标题 " + H(k), 1),
              c("span", cl, "Ctrl+Alt+" + H(k), 1)
            ], 8, ll)), 64)),
            T[14] || (T[14] = c("div", { class: "tb__menu-sep" }, null, -1)),
            c("button", {
              class: "tb__menu-item",
              type: "button",
              onClick: T[6] || (T[6] = (k) => z(0))
            }, [...T[13] || (T[13] = [
              c("span", { class: "tb__menu-rank" }, "¶", -1),
              c("span", { class: "tb__menu-label" }, "正文", -1),
              c("span", { class: "tb__menu-hint" }, "Ctrl+Alt+0", -1)
            ])])
          ])) : Y("", !0)
        ]),
        (v(), b(he, null, ge(u, (k) => c("button", {
          key: k.key,
          class: "tb__btn",
          type: "button",
          title: k.label,
          onClick: (N) => P(k.key)
        }, [
          G(Q, {
            name: k.icon
          }, null, 8, ["name"])
        ], 8, ul)), 64))
      ]),
      T[19] || (T[19] = c("div", { class: "tb__divider" }, null, -1)),
      c("div", dl, [
        (v(), b(he, null, ge(h, (k) => c("button", {
          key: k.key,
          class: "tb__btn",
          type: "button",
          title: k.label,
          onClick: (N) => P(k.key)
        }, [
          G(Q, {
            name: k.icon
          }, null, 8, ["name"])
        ], 8, fl)), 64))
      ]),
      T[20] || (T[20] = c("div", { class: "tb__spacer" }, null, -1)),
      c("div", hl, [
        c("button", {
          class: fe(["tb__btn", { "is-on": e.notionActive }]),
          type: "button",
          title: "Notion",
          onClick: T[7] || (T[7] = (k) => o("notion"))
        }, [
          G(Q, { name: "notion" })
        ], 2),
        c("button", {
          class: "tb__btn",
          type: "button",
          title: "查找 / 替换 (Ctrl+F)",
          onClick: T[8] || (T[8] = (k) => o("find"))
        }, [
          G(Q, { name: "search" })
        ]),
        c("button", {
          class: fe(["tb__btn", { "is-on": e.sidebar }]),
          type: "button",
          title: "大纲侧栏",
          onClick: T[9] || (T[9] = (k) => o("toggle-sidebar"))
        }, [
          G(Q, { name: "sidebar" })
        ], 2),
        c("button", {
          class: fe(["tb__btn", { "is-on": e.focus }]),
          type: "button",
          title: "专注模式",
          onClick: T[10] || (T[10] = (k) => o("toggle-focus"))
        }, [
          G(Q, { name: "focus" })
        ], 2),
        c("div", ml, [
          (v(), b(he, null, ge(a, (k) => c("button", {
            key: k.value,
            class: fe(["tb__seg-btn", { "is-on": e.mode === k.value }]),
            type: "button",
            title: k.label,
            onClick: (N) => o("mode", k.value)
          }, [
            G(Q, {
              name: k.icon,
              size: 15
            }, null, 8, ["name"])
          ], 10, pl)), 64))
        ]),
        c("div", gl, [
          c("button", {
            class: "tb__btn",
            type: "button",
            title: "更多",
            onClick: et(K, ["stop"])
          }, [
            G(Q, { name: "more" })
          ]),
          s.value ? (v(), b("div", vl, [
            (v(), b(he, null, ge(d, (k) => (v(), b(he, {
              key: k.key || "sep"
            }, [
              k.key === "sep" ? (v(), b("div", yl)) : (v(), b("button", {
                key: 1,
                class: "tb__menu-item",
                type: "button",
                onClick: (N) => S(k.key)
              }, [
                G(Q, {
                  name: k.icon,
                  size: 15
                }, null, 8, ["name"]),
                c("span", _l, H(k.label), 1),
                k.hint ? (v(), b("span", kl, H(k.hint), 1)) : Y("", !0)
              ], 8, bl))
            ], 64))), 64)),
            T[16] || (T[16] = c("div", { class: "tb__menu-sep" }, null, -1)),
            c("button", {
              class: "tb__menu-item",
              type: "button",
              onClick: T[11] || (T[11] = (k) => S("settings"))
            }, [
              G(Q, {
                name: "settings",
                size: 15
              }),
              T[15] || (T[15] = c("span", { class: "tb__menu-label" }, "偏好设置", -1))
            ])
          ])) : Y("", !0)
        ])
      ]),
      c("div", {
        class: "tb__title",
        title: $.value ? "回车确认，Esc 取消" : `${R.value}（点击可改标题）`
      }, [
        $.value ? Fe((v(), b("input", {
          key: 0,
          ref_key: "titleInput",
          ref: Z,
          "onUpdate:modelValue": T[12] || (T[12] = (k) => W.value = k),
          class: "tb__name-input",
          type: "text",
          "aria-label": "文档标题",
          spellcheck: "false",
          onKeydown: E,
          onBlur: A
        }, null, 544)), [
          [Mt, W.value]
        ]) : (v(), b("button", {
          key: 1,
          class: "tb__name tb__name--editable",
          type: "button",
          title: "点击修改标题",
          onClick: M
        }, H(e.title), 1)),
        e.dirty ? (v(), b("span", xl, "•")) : Y("", !0),
        c("span", $l, H(p.value), 1)
      ], 8, wl)
    ]));
  }
}), Cl = /* @__PURE__ */ Ce(Sl, [["__scopeId", "data-v-39f4ca00"]]), Ml = { class: "ol" }, Al = { class: "ol__head" }, Tl = { class: "ol__count" }, Nl = { class: "ol__scroll" }, El = {
  key: 0,
  class: "ol__empty"
}, Dl = ["title", "onClick"], Ol = { class: "ol__text" }, Ll = { class: "ol__foot" }, Il = { class: "ol__stat" }, Rl = { class: "ol__stat-value" }, zl = { class: "ol__stat" }, Pl = { class: "ol__stat-value" }, jl = { class: "ol__save-text" }, Bl = /* @__PURE__ */ Object.assign({ name: "TzmdOutlinePanel" }, {
  __name: "OutlinePanel",
  props: {
    /** 标题列表。 */
    items: { type: Array, default: () => [] },
    /** 当前活动标题索引。 */
    activeIndex: { type: Number, default: -1 },
    /** 文档统计。 */
    stats: { type: Object, default: () => ({ words: 0, characters: 0 }) },
    /** 是否有未保存修改。 */
    dirty: { type: Boolean, default: !1 },
    /** 当前文件路径。 */
    path: { type: String, default: "" }
  },
  emits: ["jump", "close"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = se(() => n.items.length === 0);
    function l(d) {
      return { paddingLeft: `${8 + Math.min(d.level - 1, 5) * 12}px` };
    }
    function a(d) {
      o("jump", d);
    }
    return (d, u) => (v(), b("aside", Ml, [
      c("div", Al, [
        u[1] || (u[1] = c("span", { class: "ol__title" }, "大纲", -1)),
        c("span", Tl, H(e.items.length), 1),
        c("button", {
          class: "ol__close",
          type: "button",
          title: "收起侧栏",
          onClick: u[0] || (u[0] = (h) => o("close"))
        }, [
          G(Q, {
            name: "close",
            size: 14
          })
        ])
      ]),
      c("div", Nl, [
        s.value ? (v(), b("div", El, [...u[2] || (u[2] = [
          c("p", null, "这篇文章还没有标题。", -1),
          c("p", { class: "ol__empty-hint" }, [
            Se("输入 "),
            c("code", null, "# 标题"),
            Se(" 或按 "),
            c("kbd", null, "Ctrl+Alt+1"),
            Se(" 创建。")
          ], -1)
        ])])) : Y("", !0),
        (v(!0), b(he, null, ge(e.items, (h) => (v(), b("button", {
          key: `${h.line}-${h.text}`,
          class: fe(["ol__item", {
            "is-active": h.index === e.activeIndex,
            [`is-h${h.level}`]: !0
          }]),
          style: ts(l(h)),
          type: "button",
          title: h.text,
          onClick: (_) => a(h)
        }, [
          c("span", Ol, H(h.text), 1)
        ], 14, Dl))), 128))
      ]),
      c("div", Ll, [
        c("div", Il, [
          c("span", Rl, H(e.stats.words.toLocaleString()), 1),
          u[3] || (u[3] = c("span", { class: "ol__stat-label" }, "字", -1))
        ]),
        c("div", zl, [
          c("span", Pl, H(e.stats.characters.toLocaleString()), 1),
          u[4] || (u[4] = c("span", { class: "ol__stat-label" }, "字符", -1))
        ]),
        c("div", {
          class: fe(["ol__save", { "is-dirty": e.dirty }])
        }, [
          u[5] || (u[5] = c("span", { class: "ol__save-dot" }, null, -1)),
          c("span", jl, H(e.dirty ? "未保存" : e.path ? "已保存" : "草稿"), 1)
        ], 2)
      ])
    ]));
  }
}), Fl = /* @__PURE__ */ Ce(Bl, [["__scopeId", "data-v-7453740b"]]), Hl = { class: "sb" }, Ul = { class: "sb__group sb__group--stats" }, Kl = {
  class: "sb__item",
  title: "字数（中文按字，西文按词）"
}, Vl = { class: "sb__item" }, Wl = {
  class: "sb__item",
  title: "光标位置"
}, ql = { class: "sb__group" }, Xl = { class: "sb__item sb__item--soft" }, Gl = { class: "sb__item sb__item--soft" }, Yl = { class: "sb__item sb__item--soft" }, Zl = ["title"], Jl = {
  width: "13",
  height: "13",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "1.8",
  "stroke-linecap": "round"
}, Ql = {
  key: 1,
  d: "M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"
}, ei = /* @__PURE__ */ Object.assign({ name: "TzmdStatusBar" }, {
  __name: "StatusBar",
  props: {
    /** 统计信息。 */
    stats: { type: Object, default: () => ({ words: 0, characters: 0, lines: 0 }) },
    /** 光标所在行。 */
    line: { type: Number, default: 1 },
    /** 光标所在列。 */
    column: { type: Number, default: 1 },
    /** 文件编码。 */
    encoding: { type: String, default: "utf-8" },
    /** 换行符。 */
    eol: { type: String, default: "LF" },
    /** 是否有未保存修改。 */
    dirty: { type: Boolean, default: !1 },
    /** 保存路径。 */
    path: { type: String, default: "" },
    /** 关联的 Notion 页面标题；为空表示未关联。 */
    notionTitle: { type: String, default: "" },
    /** 当前视图模式。 */
    mode: { type: String, default: "wysiwyg" },
    /** 主题是否为深色。 */
    dark: { type: Boolean, default: !1 }
  },
  emits: ["toggle-theme", "toggle-focus", "mode"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = se(() => n.encoding === "utf-8-bom" ? "UTF-8 BOM" : n.encoding.toUpperCase()), l = se(() => !n.dirty && n.notionTitle && !n.path ? "已同步到 Notion" : n.dirty ? "未保存" : n.path ? "已保存" : "草稿"), a = se(() => ({ wysiwyg: "所见即所得", source: "源码", split: "分栏", preview: "预览" })[n.mode] || "");
    return (d, u) => (v(), b("footer", Hl, [
      c("div", Ul, [
        c("span", Kl, H(e.stats.words.toLocaleString()) + " 字", 1),
        u[1] || (u[1] = c("span", { class: "sb__sep" }, null, -1)),
        c("span", Vl, H(e.stats.lines.toLocaleString()) + " 行", 1),
        u[2] || (u[2] = c("span", { class: "sb__sep" }, null, -1)),
        c("span", Wl, "行 " + H(e.line) + "，列 " + H(e.column), 1)
      ]),
      u[9] || (u[9] = c("div", { class: "sb__spacer" }, null, -1)),
      c("div", ql, [
        c("span", Xl, H(s.value), 1),
        u[6] || (u[6] = c("span", { class: "sb__sep" }, null, -1)),
        c("span", Gl, H(e.eol), 1),
        u[7] || (u[7] = c("span", { class: "sb__sep" }, null, -1)),
        c("span", Yl, H(a.value), 1),
        u[8] || (u[8] = c("span", { class: "sb__sep" }, null, -1)),
        c("span", {
          class: fe(["sb__item", e.dirty ? "is-dirty" : "is-saved"])
        }, [
          u[3] || (u[3] = c("span", { class: "sb__dot" }, null, -1)),
          Se(" " + H(l.value), 1)
        ], 2),
        c("button", {
          class: "sb__btn",
          type: "button",
          title: e.dark ? "切换到浅色" : "切换到深色",
          onClick: u[0] || (u[0] = (h) => o("toggle-theme"))
        }, [
          (v(), b("svg", Jl, [
            e.dark ? (v(), b(he, { key: 0 }, [
              u[4] || (u[4] = c("circle", {
                cx: "12",
                cy: "12",
                r: "4"
              }, null, -1)),
              u[5] || (u[5] = c("path", { d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" }, null, -1))
            ], 64)) : (v(), b("path", Ql))
          ]))
        ], 8, Zl)
      ])
    ]));
  }
}), ti = /* @__PURE__ */ Ce(ei, [["__scopeId", "data-v-1b9a9f19"]]), ni = { class: "fb" }, oi = { class: "fb__row" }, si = { class: "fb__field" }, ri = { class: "fb__count" }, li = {
  key: 0,
  class: "fb__row fb__row--replace"
}, ii = { class: "fb__field" }, ai = ["onKeydown"], ci = /* @__PURE__ */ Object.assign({ name: "TzmdFindBar" }, {
  __name: "FindBar",
  props: {
    /** 是否显示替换输入。 */
    replaceVisible: { type: Boolean, default: !1 },
    /** 命中数量。 */
    matchCount: { type: Number, default: 0 },
    /** 当前命中序号，从 1 开始；0 表示未定位。 */
    matchIndex: { type: Number, default: 0 }
  },
  emits: [
    "search",
    "next",
    "prev",
    "replace",
    "replace-all",
    "close",
    "update:replaceVisible"
  ],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, l = I(null), a = I(""), d = I(""), u = I(!1), h = I(!1);
    Ie([a, u, h], () => {
      s("search", {
        query: a.value,
        caseSensitive: u.value,
        regex: h.value
      });
    });
    function _() {
      me(() => {
        var K, P;
        (K = l.value) == null || K.focus(), (P = l.value) == null || P.select();
      });
    }
    function p(K) {
      K.key === "Enter" ? (K.preventDefault(), K.shiftKey ? s("prev") : s("next")) : K.key === "Escape" && (K.preventDefault(), s("close"));
    }
    function R() {
      s("replace", { query: a.value, replacement: d.value, caseSensitive: u.value, regex: h.value });
    }
    function V() {
      s("replace-all", { query: a.value, replacement: d.value, caseSensitive: u.value, regex: h.value });
    }
    function ne() {
      s("update:replaceVisible", !o.replaceVisible);
    }
    return t({ focusInput: _ }), (K, P) => (v(), b("div", ni, [
      c("div", oi, [
        c("button", {
          class: fe(["fb__toggle", { "is-on": e.replaceVisible }]),
          type: "button",
          title: "显示替换",
          onClick: ne
        }, [
          G(Q, {
            name: "chevron",
            size: 12
          })
        ], 2),
        c("div", si, [
          Fe(c("input", {
            ref_key: "searchInput",
            ref: l,
            "onUpdate:modelValue": P[0] || (P[0] = (S) => a.value = S),
            class: "fb__input",
            type: "text",
            placeholder: "查找",
            spellcheck: "false",
            onKeydown: p
          }, null, 544), [
            [Mt, a.value]
          ]),
          c("span", ri, H(a.value ? `${e.matchIndex}/${e.matchCount}` : ""), 1),
          c("button", {
            class: fe(["fb__opt", { "is-on": u.value }]),
            type: "button",
            title: "区分大小写",
            onClick: P[1] || (P[1] = (S) => u.value = !u.value)
          }, " Aa ", 2),
          c("button", {
            class: fe(["fb__opt fb__opt--mono", { "is-on": h.value }]),
            type: "button",
            title: "正则表达式",
            onClick: P[2] || (P[2] = (S) => h.value = !h.value)
          }, " .* ", 2)
        ]),
        c("button", {
          class: "fb__btn",
          type: "button",
          title: "上一个 (Shift+Enter)",
          onClick: P[3] || (P[3] = (S) => s("prev"))
        }, [
          G(Q, {
            name: "chevron",
            size: 13,
            class: "fb__flip"
          })
        ]),
        c("button", {
          class: "fb__btn",
          type: "button",
          title: "下一个 (Enter)",
          onClick: P[4] || (P[4] = (S) => s("next"))
        }, [
          G(Q, {
            name: "chevron",
            size: 13
          })
        ]),
        c("button", {
          class: "fb__btn",
          type: "button",
          title: "关闭 (Esc)",
          onClick: P[5] || (P[5] = (S) => s("close"))
        }, [
          G(Q, {
            name: "close",
            size: 13
          })
        ])
      ]),
      e.replaceVisible ? (v(), b("div", li, [
        P[7] || (P[7] = c("span", { class: "fb__toggle-spacer" }, null, -1)),
        c("div", ii, [
          Fe(c("input", {
            "onUpdate:modelValue": P[6] || (P[6] = (S) => d.value = S),
            class: "fb__input",
            type: "text",
            placeholder: "替换为",
            spellcheck: "false",
            onKeydown: Pr(et(R, ["prevent"]), ["enter"])
          }, null, 40, ai), [
            [Mt, d.value]
          ])
        ]),
        c("button", {
          class: "fb__text-btn",
          type: "button",
          onClick: R
        }, "替换"),
        c("button", {
          class: "fb__text-btn",
          type: "button",
          onClick: V
        }, "全部替换")
      ])) : Y("", !0)
    ]));
  }
}), ui = /* @__PURE__ */ Ce(ci, [["__scopeId", "data-v-7e036c59"]]), di = { class: "wp" }, fi = { class: "wp__inner" }, hi = { class: "wp__actions" }, mi = { class: "wp__keys" }, pi = /* @__PURE__ */ Object.assign({ name: "TzmdWelcomePane" }, {
  __name: "WelcomePane",
  props: {
    /** 最近草稿摘要。 */
    recent: { type: Object, default: null }
  },
  emits: ["new", "open", "restore", "sample"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = [
      ["加粗 / 斜体", "Ctrl+B / Ctrl+I"],
      ["标题", "Ctrl+Alt+1–6"],
      ["行内代码", "Ctrl+E"],
      ["链接", "Ctrl+K"],
      ["代码块", "Ctrl+Shift+K"],
      ["查找", "Ctrl+F"]
    ];
    function l() {
      n.recent && o("restore", n.recent);
    }
    return (a, d) => (v(), b("div", di, [
      c("div", fi, [
        d[7] || (d[7] = c("div", { class: "wp__mark" }, "M", -1)),
        d[8] || (d[8] = c("h1", { class: "wp__title" }, "Markdown", -1)),
        d[9] || (d[9] = c("p", { class: "wp__lead" }, " 像 Typora 一样书写：输入 Markdown 语法，排版即时呈现。 语法标记只在光标所在行显示，其余位置保持阅读状态。 ", -1)),
        c("div", hi, [
          c("button", {
            class: "wp__action wp__action--primary",
            type: "button",
            onClick: d[0] || (d[0] = (u) => o("new"))
          }, [
            G(Q, {
              name: "filePlus",
              size: 17
            }),
            d[3] || (d[3] = c("span", null, [
              c("strong", null, "新建文档"),
              c("small", null, "Ctrl+N")
            ], -1))
          ]),
          c("button", {
            class: "wp__action",
            type: "button",
            onClick: d[1] || (d[1] = (u) => o("open"))
          }, [
            G(Q, {
              name: "folder",
              size: 17
            }),
            d[4] || (d[4] = c("span", null, [
              c("strong", null, "打开文件"),
              c("small", null, "Ctrl+O · 支持拖入")
            ], -1))
          ]),
          e.recent ? (v(), b("button", {
            key: 0,
            class: "wp__action",
            type: "button",
            onClick: l
          }, [
            G(Q, {
              name: "undo",
              size: 17
            }),
            c("span", null, [
              d[5] || (d[5] = c("strong", null, "继续上次草稿", -1)),
              c("small", null, H(e.recent.title || "未命名") + " · " + H(e.recent.text.length) + " 字符", 1)
            ])
          ])) : Y("", !0),
          c("button", {
            class: "wp__action",
            type: "button",
            onClick: d[2] || (d[2] = (u) => o("sample"))
          }, [
            G(Q, {
              name: "eye",
              size: 17
            }),
            d[6] || (d[6] = c("span", null, [
              c("strong", null, "打开示例"),
              c("small", null, "查看全部排版效果")
            ], -1))
          ])
        ]),
        c("dl", mi, [
          (v(), b(he, null, ge(s, ([u, h]) => c("div", {
            key: u,
            class: "wp__key"
          }, [
            c("dt", null, H(u), 1),
            c("dd", null, [
              c("kbd", null, H(h), 1)
            ])
          ])), 64))
        ])
      ])
    ]));
  }
}), gi = /* @__PURE__ */ Ce(pi, [["__scopeId", "data-v-b8b2c9e5"]]), vi = { class: "dlg__panel" }, yi = { class: "dlg__head" }, bi = { class: "dlg__body" }, _i = { class: "dlg__section" }, ki = { class: "dlg__row" }, wi = { class: "dlg__seg" }, xi = ["onClick"], $i = { class: "dlg__row" }, Si = { class: "dlg__seg" }, Ci = ["onClick"], Mi = { class: "dlg__section" }, Ai = { class: "dlg__check" }, Ti = ["checked"], Ni = { class: "dlg__check" }, Ei = ["checked"], Di = { class: "dlg__check" }, Oi = ["checked"], Li = { class: "dlg__foot" }, Ii = /* @__PURE__ */ Object.assign({ name: "TzmdSettingsDialog" }, {
  __name: "SettingsDialog",
  props: {
    /** 设置对象。 */
    settings: { type: Object, required: !0 }
  },
  emits: ["update", "close"],
  setup(e, { emit: t }) {
    const n = e, o = t;
    function s(d, u) {
      o("update", { ...n.settings, [d]: u });
    }
    const l = [
      { value: 680, label: "窄" },
      { value: 780, label: "标准" },
      { value: 920, label: "宽" }
    ], a = [
      { value: 15, label: "小" },
      { value: 16.5, label: "标准" },
      { value: 18, label: "大" }
    ];
    return (d, u) => (v(), b("div", {
      class: "dlg",
      role: "dialog",
      "aria-modal": "true",
      onMousedown: u[5] || (u[5] = et((h) => o("close"), ["self"]))
    }, [
      c("div", vi, [
        c("header", yi, [
          u[6] || (u[6] = c("h2", { class: "dlg__title" }, "偏好设置", -1)),
          c("button", {
            class: "dlg__close",
            type: "button",
            title: "关闭",
            onClick: u[0] || (u[0] = (h) => o("close"))
          }, [
            G(Q, {
              name: "close",
              size: 15
            })
          ])
        ]),
        c("div", bi, [
          c("section", _i, [
            u[9] || (u[9] = c("h3", { class: "dlg__label" }, "排版", -1)),
            c("div", ki, [
              u[7] || (u[7] = c("span", { class: "dlg__row-label" }, "正文字号", -1)),
              c("div", wi, [
                (v(), b(he, null, ge(a, (h) => c("button", {
                  key: h.value,
                  class: fe(["dlg__seg-btn", { "is-on": e.settings.fontSize === h.value }]),
                  type: "button",
                  onClick: (_) => s("fontSize", h.value)
                }, H(h.label), 11, xi)), 64))
              ])
            ]),
            c("div", $i, [
              u[8] || (u[8] = c("span", { class: "dlg__row-label" }, "行宽", -1)),
              c("div", Si, [
                (v(), b(he, null, ge(l, (h) => c("button", {
                  key: h.value,
                  class: fe(["dlg__seg-btn", { "is-on": e.settings.contentWidth === h.value }]),
                  type: "button",
                  onClick: (_) => s("contentWidth", h.value)
                }, H(h.label), 11, Ci)), 64))
              ])
            ])
          ]),
          c("section", Mi, [
            u[13] || (u[13] = c("h3", { class: "dlg__label" }, "行为", -1)),
            c("label", Ai, [
              c("input", {
                type: "checkbox",
                checked: e.settings.autoDraft,
                onChange: u[1] || (u[1] = (h) => s("autoDraft", h.target.checked))
              }, null, 40, Ti),
              u[10] || (u[10] = c("span", null, [
                c("strong", null, "自动保存草稿"),
                c("small", null, "停止输入 3 秒后写入宿主存储，意外退出可恢复。")
              ], -1))
            ]),
            c("label", Ni, [
              c("input", {
                type: "checkbox",
                checked: e.settings.focusMode,
                onChange: u[2] || (u[2] = (h) => s("focusMode", h.target.checked))
              }, null, 40, Ei),
              u[11] || (u[11] = c("span", null, [
                c("strong", null, "专注模式"),
                c("small", null, "隐藏大纲与格式栏，编辑区居中。")
              ], -1))
            ]),
            c("label", Di, [
              c("input", {
                type: "checkbox",
                checked: e.settings.showLineMarker,
                onChange: u[3] || (u[3] = (h) => s("showLineMarker", h.target.checked))
              }, null, 40, Oi),
              u[12] || (u[12] = c("span", null, [
                c("strong", null, "当前行显示语法标记"),
                c("small", null, "关闭后，加粗、链接等标记始终隐藏，需要切换源码模式修改。")
              ], -1))
            ])
          ]),
          u[14] || (u[14] = c("section", { class: "dlg__section dlg__section--hint" }, [
            c("p", { class: "dlg__hint" }, " 主题跟随客户端明暗设置。文件读写使用宿主授权， 打开过的文件在本次会话内可直接保存。 ")
          ], -1))
        ]),
        c("footer", Li, [
          c("button", {
            class: "dlg__btn",
            type: "button",
            onClick: u[4] || (u[4] = (h) => o("close"))
          }, "完成")
        ])
      ])
    ], 32));
  }
}), Ri = /* @__PURE__ */ Ce(Ii, [["__scopeId", "data-v-5f057574"]]), zi = { class: "cf__panel" }, Pi = { class: "cf__title" }, ji = {
  key: 0,
  class: "cf__body"
}, Bi = { class: "cf__actions" }, Fi = /* @__PURE__ */ Object.assign({ name: "TzmdConfirmDialog" }, {
  __name: "ConfirmDialog",
  props: {
    /** 标题。 */
    title: { type: String, default: "确认操作" },
    /** 正文说明。 */
    body: { type: String, default: "" },
    /** 确认按钮文案。 */
    confirmLabel: { type: String, default: "确定" },
    /** 取消按钮文案。 */
    cancelLabel: { type: String, default: "取消" },
    /** 是否危险操作。 */
    danger: { type: Boolean, default: !1 }
  },
  emits: ["confirm", "cancel"],
  setup(e, { emit: t }) {
    const n = t;
    return (o, s) => (v(), b("div", {
      class: "cf",
      role: "dialog",
      "aria-modal": "true",
      onMousedown: s[2] || (s[2] = et((l) => n("cancel"), ["self"]))
    }, [
      c("div", zi, [
        c("h2", Pi, H(e.title), 1),
        e.body ? (v(), b("p", ji, H(e.body), 1)) : Y("", !0),
        c("div", Bi, [
          c("button", {
            class: "cf__btn",
            type: "button",
            onClick: s[0] || (s[0] = (l) => n("cancel"))
          }, H(e.cancelLabel), 1),
          c("button", {
            class: fe(["cf__btn cf__btn--primary", { "is-danger": e.danger }]),
            type: "button",
            onClick: s[1] || (s[1] = (l) => n("confirm"))
          }, H(e.confirmLabel), 3)
        ])
      ])
    ], 32));
  }
}), Hi = /* @__PURE__ */ Ce(Fi, [["__scopeId", "data-v-9c1a43e7"]]), Ui = { class: "ctx__group ctx__group--icons" }, Ki = ["disabled"], Vi = ["disabled"], Wi = ["disabled"], qi = ["disabled"], Xi = { class: "ctx__group ctx__group--format" }, Gi = ["title", "aria-label", "disabled", "onClick"], Yi = ["disabled"], Zi = {
  key: 0,
  class: "ctx__sep"
}, Ji = ["onClick"], Qi = { class: "ctx__label" }, ea = {
  key: 0,
  class: "ctx__sep"
}, ta = ["disabled", "onClick"], na = { class: "ctx__label" }, oa = ["disabled"], sa = {
  key: 0,
  class: "ctx__sep"
}, ra = ["onClick"], la = { class: "ctx__label" }, ia = /* @__PURE__ */ Object.assign({ name: "TzmdContextMenu" }, {
  __name: "ContextMenu",
  props: {
    /** 菜单是否可见。 */
    visible: { type: Boolean, default: !1 },
    /** 视口坐标。 */
    x: { type: Number, default: 0 },
    /** 视口坐标。 */
    y: { type: Number, default: 0 },
    /** 上下文信息。 */
    context: { type: Object, default: () => ({}) }
  },
  emits: ["close", "action"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = I(null), l = I(""), a = I(!1), d = I({ x: 0, y: 0 }), u = [
      { key: "bold", icon: "bold", label: "加粗" },
      { key: "italic", icon: "italic", label: "斜体" },
      { key: "code", icon: "code", label: "行内代码" },
      { key: "link", icon: "link", label: "插入链接" },
      { key: "quote", icon: "quote", label: "引用" },
      { key: "orderedList", icon: "orderedList", label: "有序列表" },
      { key: "bulletList", icon: "bulletList", label: "无序列表" },
      { key: "task", icon: "task", label: "任务列表" }
    ], h = [
      { key: "heading-1", label: "一级标题" },
      { key: "heading-2", label: "二级标题" },
      { key: "heading-3", label: "三级标题" },
      { key: "heading-0", label: "正文" },
      { key: "sep" },
      { key: "codeblock", label: "代码块" },
      { key: "hr", label: "分隔线" }
    ], _ = [
      { key: "table", label: "插入表格", always: !0 },
      { key: "sep", inside: !0 },
      { key: "table-row-above", label: "在上方插入行", inside: !0 },
      { key: "table-row-below", label: "在下方插入行", inside: !0 },
      { key: "table-col-left", label: "在左侧插入列", inside: !0 },
      { key: "table-col-right", label: "在右侧插入列", inside: !0 },
      { key: "sep", inside: !0 },
      { key: "table-row-delete", label: "删除当前行", inside: !0, destructive: !0 },
      { key: "table-col-delete", label: "删除当前列", inside: !0, destructive: !0 },
      { key: "sep", inside: !0 },
      { key: "table-align-left", label: "列左对齐", inside: !0 },
      { key: "table-align-center", label: "列居中对齐", inside: !0 },
      { key: "table-align-right", label: "列右对齐", inside: !0 }
    ], p = [
      { key: "image", label: "图片" },
      { key: "table", label: "表格" },
      { key: "hr", label: "分隔线" },
      { key: "sep" },
      { key: "paste-plain", label: "粘贴为纯文本" }
    ], R = se(() => {
      var A;
      return !!((A = n.context) != null && A.inTable);
    }), V = se(() => {
      var A;
      return !!((A = n.context) != null && A.hasSelection);
    }), ne = se(() => {
      var A;
      return ((A = n.context) == null ? void 0 : A.canPaste) !== !1;
    }), K = se(() => {
      var A;
      return !!((A = n.context) != null && A.readonly);
    }), P = se(() => R.value ? _ : _.filter((A) => A.always || A.key === "sep").slice(0, 1));
    function S() {
      var k, N;
      const w = ((k = s.value) == null ? void 0 : k.offsetWidth) || 208, E = ((N = s.value) == null ? void 0 : N.offsetHeight) || 300, L = window.innerWidth - w - 8, T = window.innerHeight - E - 8;
      d.value = {
        x: Math.max(8, Math.min(n.x, L)),
        y: Math.max(8, Math.min(n.y, T))
      }, a.value = d.value.x + w + 180 > window.innerWidth;
    }
    Ie(
      () => [n.visible, n.x, n.y],
      ([A]) => {
        if (!A) {
          l.value = "";
          return;
        }
        d.value = { x: n.x, y: n.y }, me(S);
      },
      { immediate: !0, flush: "post" }
    );
    function z(A) {
      A !== "sep" && (o("action", A), o("close"));
    }
    function $(A, w) {
      l.value = A;
    }
    function W() {
      var A;
      return [...((A = s.value) == null ? void 0 : A.querySelectorAll('[role="menuitem"]:not(:disabled)')) || []];
    }
    function Z(A) {
      var w, E, L, T;
      if (n.visible) {
        if (A.key === "Escape") {
          A.preventDefault(), l.value ? l.value = "" : o("close");
          return;
        }
        if (A.key === "ArrowDown" || A.key === "ArrowUp") {
          const k = W();
          if (!k.length) return;
          A.preventDefault();
          const N = k.indexOf(document.activeElement), F = A.key === "ArrowDown" ? 1 : -1, re = N < 0 ? F > 0 ? 0 : k.length - 1 : (N + F + k.length) % k.length;
          k[re].focus();
          return;
        }
        if (A.key === "ArrowRight" || A.key === "ArrowLeft") {
          const k = (E = (w = document.activeElement) == null ? void 0 : w.closest) == null ? void 0 : E.call(w, ".ctx__sub-wrap");
          if (!k) return;
          A.preventDefault();
          const N = (T = (L = k.querySelector(".ctx__row")) == null ? void 0 : L.textContent) == null ? void 0 : T.trim(), F = { 段落: "paragraph", 表格: "table", 插入: "insert" };
          l.value = A.key === "ArrowRight" && F[N] || "";
        }
      }
    }
    function M(A) {
      var w;
      (w = s.value) != null && w.contains(A.target) || o("close");
    }
    return sn(() => {
      document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", Z, !0), window.addEventListener("blur", S), window.addEventListener("resize", S), window.addEventListener("scroll", S, !0);
    }), At(() => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", Z, !0), window.removeEventListener("blur", S), window.removeEventListener("resize", S), window.removeEventListener("scroll", S, !0);
    }), (A, w) => e.visible ? (v(), b("div", {
      key: 0,
      ref_key: "root",
      ref: s,
      class: "ctx",
      style: ts({ left: `${d.value.x}px`, top: `${d.value.y}px` }),
      role: "menu",
      "aria-label": "编辑菜单"
    }, [
      c("div", Ui, [
        c("button", {
          class: "ctx__icon",
          type: "button",
          role: "menuitem",
          title: "剪切",
          disabled: !V.value || K.value,
          onClick: w[0] || (w[0] = (E) => z("cut"))
        }, [...w[11] || (w[11] = [
          c("svg", {
            viewBox: "0 0 24 24",
            width: "15",
            height: "15",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.6",
            "stroke-linecap": "round"
          }, [
            c("circle", {
              cx: "6",
              cy: "18",
              r: "2.4"
            }),
            c("circle", {
              cx: "18",
              cy: "18",
              r: "2.4"
            }),
            c("path", { d: "M7.7 16.3 18 4M16.3 16.3 6 4" })
          ], -1)
        ])], 8, Ki),
        c("button", {
          class: "ctx__icon",
          type: "button",
          role: "menuitem",
          title: "复制",
          disabled: !V.value,
          onClick: w[1] || (w[1] = (E) => z("copy"))
        }, [...w[12] || (w[12] = [
          c("svg", {
            viewBox: "0 0 24 24",
            width: "15",
            height: "15",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.6",
            "stroke-linejoin": "round"
          }, [
            c("rect", {
              x: "8.5",
              y: "8.5",
              width: "11",
              height: "11",
              rx: "2"
            }),
            c("path", { d: "M15.5 8.5v-2a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" })
          ], -1)
        ])], 8, Vi),
        c("button", {
          class: "ctx__icon",
          type: "button",
          role: "menuitem",
          title: "粘贴",
          disabled: !ne.value || K.value,
          onClick: w[2] || (w[2] = (E) => z("paste"))
        }, [...w[13] || (w[13] = [
          c("svg", {
            viewBox: "0 0 24 24",
            width: "15",
            height: "15",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.6",
            "stroke-linejoin": "round"
          }, [
            c("rect", {
              x: "5",
              y: "5",
              width: "14",
              height: "16",
              rx: "2"
            }),
            c("path", { d: "M9 3.5h6v3H9z" })
          ], -1)
        ])], 8, Wi),
        c("button", {
          class: "ctx__icon",
          type: "button",
          role: "menuitem",
          title: "删除",
          disabled: K.value,
          onClick: w[3] || (w[3] = (E) => z("delete"))
        }, [...w[14] || (w[14] = [
          c("svg", {
            viewBox: "0 0 24 24",
            width: "15",
            height: "15",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          }, [
            c("path", { d: "M4.5 7h15M10 4h4M6.5 7l.9 12.5h9.2L17.5 7" })
          ], -1)
        ])], 8, qi)
      ]),
      c("button", {
        class: "ctx__row",
        type: "button",
        role: "menuitem",
        onClick: w[4] || (w[4] = (E) => z("copy-as"))
      }, [...w[15] || (w[15] = [
        c("span", { class: "ctx__label" }, "复制为 Markdown", -1)
      ])]),
      w[19] || (w[19] = c("div", { class: "ctx__sep" }, null, -1)),
      c("div", Xi, [
        (v(), b(he, null, ge(u, (E) => c("button", {
          key: E.key,
          class: "ctx__format",
          type: "button",
          role: "menuitem",
          title: E.label,
          "aria-label": E.label,
          disabled: K.value,
          onClick: (L) => z(E.key)
        }, [
          G(Q, {
            name: E.icon,
            size: 15
          }, null, 8, ["name"])
        ], 8, Gi)), 64))
      ]),
      w[20] || (w[20] = c("div", { class: "ctx__sep" }, null, -1)),
      c("div", {
        class: "ctx__sub-wrap",
        onMouseenter: w[6] || (w[6] = (E) => $("paragraph"))
      }, [
        c("button", {
          class: fe(["ctx__row", { "is-open": l.value === "paragraph" }]),
          type: "button",
          disabled: K.value,
          onClick: w[5] || (w[5] = (E) => l.value = l.value === "paragraph" ? "" : "paragraph")
        }, [
          w[16] || (w[16] = c("span", { class: "ctx__label" }, "段落", -1)),
          G(Q, {
            name: "chevron",
            size: 11,
            class: "ctx__chevron"
          })
        ], 10, Yi),
        l.value === "paragraph" ? (v(), b("div", {
          key: 0,
          class: fe(["ctx__sub", { "is-flip": a.value }]),
          role: "menu"
        }, [
          (v(), b(he, null, ge(h, (E, L) => (v(), b(he, {
            key: E.key || `psep-${L}`
          }, [
            E.key === "sep" ? (v(), b("div", Zi)) : (v(), b("button", {
              key: 1,
              class: "ctx__row",
              type: "button",
              role: "menuitem",
              onClick: (T) => z(E.key)
            }, [
              c("span", Qi, H(E.label), 1)
            ], 8, Ji))
          ], 64))), 64))
        ], 2)) : Y("", !0)
      ], 32),
      c("div", {
        class: "ctx__sub-wrap",
        onMouseenter: w[8] || (w[8] = (E) => $("table"))
      }, [
        c("button", {
          class: fe(["ctx__row", { "is-open": l.value === "table" }]),
          type: "button",
          onClick: w[7] || (w[7] = (E) => l.value = l.value === "table" ? "" : "table")
        }, [
          w[17] || (w[17] = c("span", { class: "ctx__label" }, "表格", -1)),
          G(Q, {
            name: "chevron",
            size: 11,
            class: "ctx__chevron"
          })
        ], 2),
        l.value === "table" ? (v(), b("div", {
          key: 0,
          class: fe(["ctx__sub", { "is-flip": a.value }]),
          role: "menu"
        }, [
          (v(!0), b(he, null, ge(P.value, (E, L) => (v(), b(he, {
            key: E.key || `tsep-${L}`
          }, [
            E.key === "sep" ? (v(), b("div", ea)) : (v(), b("button", {
              key: 1,
              class: fe(["ctx__row", { "is-destructive": E.destructive }]),
              type: "button",
              disabled: K.value && E.key !== "table",
              onClick: (T) => z(E.key)
            }, [
              c("span", na, H(E.label), 1)
            ], 10, ta))
          ], 64))), 128))
        ], 2)) : Y("", !0)
      ], 32),
      c("div", {
        class: "ctx__sub-wrap",
        onMouseenter: w[10] || (w[10] = (E) => $("insert"))
      }, [
        c("button", {
          class: fe(["ctx__row", { "is-open": l.value === "insert" }]),
          type: "button",
          disabled: K.value,
          onClick: w[9] || (w[9] = (E) => l.value = l.value === "insert" ? "" : "insert")
        }, [
          w[18] || (w[18] = c("span", { class: "ctx__label" }, "插入", -1)),
          G(Q, {
            name: "chevron",
            size: 11,
            class: "ctx__chevron"
          })
        ], 10, oa),
        l.value === "insert" ? (v(), b("div", {
          key: 0,
          class: fe(["ctx__sub", { "is-flip": a.value }]),
          role: "menu"
        }, [
          (v(), b(he, null, ge(p, (E, L) => (v(), b(he, {
            key: E.key || `isep-${L}`
          }, [
            E.key === "sep" ? (v(), b("div", sa)) : (v(), b("button", {
              key: 1,
              class: "ctx__row",
              type: "button",
              role: "menuitem",
              onClick: (T) => z(E.key)
            }, [
              c("span", la, H(E.label), 1)
            ], 8, ra))
          ], 64))), 64))
        ], 2)) : Y("", !0)
      ], 32)
    ], 4)) : Y("", !0);
  }
}), aa = /* @__PURE__ */ Ce(ia, [["__scopeId", "data-v-b22c17a6"]]), ca = "2026-03-11", ua = "https://api.notion.com", To = "tzmd_notion_token", No = "tzmd_notion_recent", en = "tzmd_notion_accounts", tn = "tzmd_notion_active", da = "tzmd_notion_recent_", ft = 8, He = 100, be = {
  /** 未填写令牌。 */
  NO_TOKEN: "NO_TOKEN",
  /** 令牌无效或已撤销（401）。 */
  UNAUTHORIZED: "UNAUTHORIZED",
  /** 没有访问目标页面的权限（403 或 404，Notion 对未共享页面返回 404）。 */
  FORBIDDEN: "FORBIDDEN",
  /** 目标不存在（404）。 */
  NOT_FOUND: "NOT_FOUND",
  /** 触发限速（429）。 */
  RATE_LIMITED: "RATE_LIMITED",
  /** 请求体不合法（400）。 */
  INVALID: "INVALID",
  /** 网络层失败，带原始 code。 */
  NETWORK: "NETWORK",
  /** 宿主缺少 network:fetch 能力。 */
  NO_NETWORK: "NO_NETWORK",
  /** 其他未归类失败。 */
  UNKNOWN: "UNKNOWN"
}, nn = {
  NO_TOKEN: "还没有填写 Notion 集成令牌",
  UNAUTHORIZED: "令牌无效或已被撤销，请在 Notion 后台重新获取",
  FORBIDDEN: "这个页面没有共享给该集成，请在 Notion 页面里添加连接",
  NOT_FOUND: "找不到目标页面，可能已被删除或未共享给集成",
  RATE_LIMITED: "请求过于频繁，稍后会自动重试",
  INVALID: "请求内容不被 Notion 接受",
  NETWORK: "网络连接失败",
  NO_NETWORK: "当前环境不支持网络请求",
  UNKNOWN: "操作失败"
}, fa = { class: "nt__panel" }, ha = { class: "nt__head" }, ma = { class: "nt__body" }, pa = {
  key: 0,
  class: "nt__error",
  role: "alert"
}, ga = {
  key: 1,
  class: "nt__accounts",
  role: "tablist",
  "aria-label": "Notion 账户"
}, va = ["aria-selected", "data-account-id", "title", "onClick"], ya = { class: "nt__account-name" }, ba = {
  key: 2,
  class: "nt__pane"
}, _a = { class: "nt__field" }, ka = ["type"], wa = ["aria-pressed", "title"], xa = ["disabled"], $a = {
  key: 0,
  class: "nt__notice"
}, Sa = { class: "nt__help" }, Ca = {
  key: 3,
  class: "nt__pane"
}, Ma = { class: "nt__status" }, Aa = { class: "nt__status-label" }, Ta = {
  key: 0,
  class: "nt__status-ws"
}, Na = ["aria-disabled"], Ea = {
  key: 0,
  class: "nt__confirm"
}, Da = { class: "nt__confirm-text" }, Oa = { class: "nt__confirm-actions" }, La = { class: "nt__search" }, Ia = ["aria-busy"], Ra = {
  key: 0,
  class: "nt__skeleton"
}, za = {
  key: 0,
  class: "nt__list-head"
}, Pa = { class: "nt__count" }, ja = {
  key: 1,
  class: "nt__items"
}, Ba = ["data-page-id"], Fa = {
  key: 0,
  class: "nt__confirm nt__confirm--row"
}, Ha = { class: "nt__confirm-text" }, Ua = { class: "nt__confirm-actions" }, Ka = ["onClick"], Va = ["onClick"], Wa = ["title", "onClick"], qa = {
  key: 0,
  class: "nt__icon",
  "aria-hidden": "true"
}, Xa = {
  key: 1,
  class: "nt__icon nt__icon--blank",
  "aria-hidden": "true"
}, Ga = { class: "nt__item-text" }, Ya = { class: "nt__item-title" }, Za = ["title"], Ja = ["data-trash-id", "title", "aria-label", "onClick"], Qa = {
  key: 0,
  viewBox: "0 0 24 24",
  width: "14",
  height: "14",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "1.7",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true"
}, ec = {
  key: 2,
  class: "nt__empty"
}, tc = ["disabled"], nc = {
  key: 0,
  class: "nt__foot"
}, oc = ["disabled", "title"], sc = {
  key: 1,
  class: "nt__foot"
}, rc = 300, lc = /* @__PURE__ */ Object.assign({ name: "TzmdNotionDialog" }, {
  __name: "NotionDialog",
  props: {
    /** 是否显示弹层。 */
    visible: { type: Boolean, default: !1 },
    /** 宿主 api，可能为 null。 */
    api: { type: Object, default: null },
    /** 已连接的账户列表（NotionAccount[]）。 */
    accounts: { type: Array, default: () => [] },
    /** 当前激活账户 id。 */
    activeAccountId: { type: String, default: "" },
    /** 当前账户的页面列表。 */
    pages: { type: Array, default: () => [] },
    /** 是否正在加载。 */
    loading: { type: Boolean, default: !1 },
    /** 错误文案，空串表示无错误。 */
    error: { type: String, default: "" },
    /** 当前账户最近打开的页面。 */
    recent: { type: Array, default: () => [] },
    /** 是否还有更多页面可加载。 */
    hasMore: { type: Boolean, default: !1 }
  },
  emits: [
    "close",
    "add-account",
    "remove-account",
    "switch-account",
    "search",
    "open-page",
    "create-page",
    "trash-page",
    "delete-recent",
    "load-more",
    "refresh"
  ],
  setup(e, { emit: t }) {
    const n = e, o = t, s = I(null), l = I(null), a = I(""), d = I(""), u = I(!1), h = I(!1), _ = I(""), p = I(!1), R = I(!1), V = I(""), ne = I(Date.now());
    let K = 0, P = 0;
    const S = se(() => n.accounts.length > 0), z = se(() => S.value && !h.value), $ = se(
      () => n.accounts.find((B) => B.id === n.activeAccountId) || n.accounts[0] || null
    ), W = se(() => n.accounts.length < ft), Z = se(() => _.value.trim().length > 0), M = se(() => Z.value ? n.pages : n.recent.length ? n.recent : n.pages), A = se(() => n.loading || p.value), w = se(() => A.value && M.value.length === 0), E = se(() => Z.value ? "没有找到页面" : n.pages.length ? "还没有打开过 Notion 页面" : "这个集成还看不到任何页面，先在 Notion 里把页面共享给它"), L = se(
      () => Z.value ? "移入 Notion 回收站，可恢复" : "移入 Notion 回收站可恢复，也可以只移出最近列表"
    ), T = se(() => {
      var B, O;
      return !!((O = (B = n.api) == null ? void 0 : B.network) != null && O.fetch);
    });
    function k(B) {
      return String((B == null ? void 0 : B.title) || "").trim() || "未命名页面";
    }
    function N(B) {
      const O = typeof B == "number" ? B : Date.parse(String(B || ""));
      if (!O || Number.isNaN(O)) return "";
      const ue = 60 * 1e3, xe = 60 * ue, Ae = 24 * xe, ye = Math.max(0, ne.value - O);
      return ye < ue ? "刚刚" : ye < xe ? `${Math.floor(ye / ue)} 分钟前` : ye < Ae ? `${Math.floor(ye / xe)} 小时前` : ye < 30 * Ae ? `${Math.floor(ye / Ae)} 天前` : new Date(O).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "numeric",
        day: "numeric"
      });
    }
    function F(B) {
      return N((B == null ? void 0 : B.editedAt) || (B == null ? void 0 : B.openedAt));
    }
    function re(B) {
      const O = (B == null ? void 0 : B.editedAt) || (B == null ? void 0 : B.openedAt), ue = typeof O == "number" ? O : Date.parse(String(O || ""));
      return !ue || Number.isNaN(ue) ? "" : new Date(ue).toLocaleString("zh-CN", { hour12: !1 });
    }
    function ce() {
      const B = a.value.trim();
      B && o("add-account", { token: B, label: d.value.trim() });
    }
    function le(B) {
      B.isComposing || B.key === "Enter" && (B.preventDefault(), ce());
    }
    function C() {
      _.value = "", me(() => {
        var B;
        return (B = l.value) == null ? void 0 : B.focus();
      });
    }
    function q(B) {
      o("open-page", B);
    }
    function x(B) {
      R.value = !1, V.value = B.id;
    }
    function D(B) {
      V.value = "", o("trash-page", B);
    }
    function ee(B) {
      V.value = "", o("delete-recent", B);
    }
    function oe() {
      V.value = "", R.value = !0;
    }
    function _e() {
      R.value = !1, $.value && o("remove-account", $.value.id);
    }
    function Ve(B) {
      !B || B === n.activeAccountId || (R.value = !1, V.value = "", _.value = "", o("switch-account", B));
    }
    function ve() {
      !n.hasMore || n.loading || o("load-more");
    }
    function pe() {
      n.loading || o("refresh", { query: _.value });
    }
    function Ee() {
      o("create-page");
    }
    function ae() {
      window.clearTimeout(K), p.value = !1, a.value = "", d.value = "", u.value = !1, R.value = !1, V.value = "", _.value = "";
    }
    function yt() {
      Me(), ne.value = Date.now(), P = window.setInterval(() => {
        ne.value = Date.now();
      }, 60 * 1e3);
    }
    function Me() {
      P && (window.clearInterval(P), P = 0);
    }
    function ot(B) {
      if (!(!n.visible || B.isComposing || B.key !== "Escape")) {
        if (B.preventDefault(), R.value) {
          R.value = !1;
          return;
        }
        if (V.value) {
          V.value = "";
          return;
        }
        o("close");
      }
    }
    return Ie(_, () => {
      window.clearTimeout(K), V.value = "";
      const B = _.value.trim();
      if (!B) {
        p.value = !1;
        return;
      }
      p.value = !0, K = window.setTimeout(() => {
        p.value = !1, o("search", { query: B });
      }, rc);
    }), Ie(
      () => n.visible,
      async (B) => {
        var O, ue;
        if (!B) {
          ae(), Me();
          return;
        }
        await me(), n.connected ? (O = l.value) == null || O.focus() : (ue = s.value) == null || ue.focus(), yt();
      },
      { immediate: !0 }
    ), Ie(
      () => n.accounts.length,
      async (B, O) => {
        var ue, xe;
        if (n.visible) {
          if (B > (O || 0) && (h.value = !1), B > 0) {
            O === 0 && (a.value = "", d.value = "", u.value = !1), R.value = !1, V.value = "", await me(), (ue = l.value) == null || ue.focus();
            return;
          }
          _.value = "", V.value = "", await me(), (xe = s.value) == null || xe.focus();
        }
      }
    ), sn(() => {
      document.addEventListener("keydown", ot);
    }), At(() => {
      document.removeEventListener("keydown", ot), window.clearTimeout(K), Me();
    }), (B, O) => {
      var ue, xe, Ae, ye, st;
      return e.visible ? (v(), b("div", {
        key: 0,
        class: "nt",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "nt-title",
        onMousedown: O[9] || (O[9] = et((J) => o("close"), ["self"]))
      }, [
        c("div", fa, [
          c("header", ha, [
            O[10] || (O[10] = c("h2", {
              id: "nt-title",
              class: "nt__title"
            }, "Notion", -1)),
            c("button", {
              class: "nt__close",
              type: "button",
              title: "关闭",
              "aria-label": "关闭",
              onClick: O[0] || (O[0] = (J) => o("close"))
            }, [
              G(Q, {
                name: "close",
                size: 15
              })
            ])
          ]),
          c("div", ma, [
            e.error ? (v(), b("div", pa, [
              O[11] || (O[11] = c("svg", {
                viewBox: "0 0 24 24",
                width: "13",
                height: "13",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "1.7",
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "aria-hidden": "true"
              }, [
                c("path", { d: "M12 3 2.8 20h18.4z" }),
                c("path", { d: "M12 9v5M12 17.5h.01" })
              ], -1)),
              c("span", null, H(e.error), 1)
            ])) : Y("", !0),
            S.value ? (v(), b("div", ga, [
              (v(!0), b(he, null, ge(e.accounts, (J) => {
                var Ge;
                return v(), b("button", {
                  key: J.id,
                  class: "nt__account",
                  type: "button",
                  role: "tab",
                  "aria-selected": J.id === ((Ge = $.value) == null ? void 0 : Ge.id) ? "true" : "false",
                  "data-account-id": J.id,
                  title: J.workspace ? `${J.label}（${J.workspace}）` : J.label,
                  onClick: (Ye) => Ve(J.id)
                }, [
                  O[12] || (O[12] = c("span", {
                    class: "nt__account-dot",
                    "aria-hidden": "true"
                  }, null, -1)),
                  c("span", ya, H(J.label || J.botName || "未命名账户"), 1)
                ], 8, va);
              }), 128))
            ])) : Y("", !0),
            z.value ? (v(), b("section", Ca, [
              c("div", Ma, [
                O[20] || (O[20] = c("span", {
                  class: "nt__dot",
                  "aria-hidden": "true"
                }, null, -1)),
                c("span", Aa, H(((ue = $.value) == null ? void 0 : ue.label) || ((xe = $.value) == null ? void 0 : xe.botName) || "已连接"), 1),
                (Ae = $.value) != null && Ae.workspace ? (v(), b("span", Ta, H($.value.workspace), 1)) : Y("", !0),
                c("button", {
                  class: fe(["nt__refresh", { "is-busy": e.loading }]),
                  type: "button",
                  "aria-disabled": e.loading ? "true" : "false",
                  title: "重新拉取页面列表",
                  "aria-label": "重新拉取页面列表",
                  onClick: pe
                }, [
                  G(Q, {
                    name: "refresh",
                    size: 13
                  })
                ], 10, Na),
                R.value ? Y("", !0) : (v(), b("button", {
                  key: 1,
                  class: "nt__link",
                  type: "button",
                  onClick: oe
                }, " 断开 "))
              ]),
              R.value ? (v(), b("div", Ea, [
                c("span", Da, " 断开「" + H(((ye = $.value) == null ? void 0 : ye.label) || ((st = $.value) == null ? void 0 : st.botName) || "该账户") + "」后需要重新填写令牌。 ", 1),
                c("span", Oa, [
                  c("button", {
                    class: "nt__small",
                    type: "button",
                    onClick: O[4] || (O[4] = (J) => R.value = !1)
                  }, "取消"),
                  c("button", {
                    class: "nt__small nt__small--danger",
                    type: "button",
                    onClick: _e
                  }, "断开")
                ])
              ])) : Y("", !0),
              c("div", La, [
                G(Q, {
                  name: "search",
                  size: 14,
                  class: "nt__search-icon"
                }),
                Fe(c("input", {
                  ref_key: "searchInput",
                  ref: l,
                  "onUpdate:modelValue": O[5] || (O[5] = (J) => _.value = J),
                  class: "nt__search-input",
                  type: "text",
                  "aria-label": "搜索 Notion 页面",
                  placeholder: "搜索页面…",
                  autocomplete: "off",
                  spellcheck: "false"
                }, null, 512), [
                  [Mt, _.value]
                ]),
                _.value ? (v(), b("button", {
                  key: 0,
                  class: "nt__search-clear",
                  type: "button",
                  title: "清空搜索",
                  "aria-label": "清空搜索",
                  onClick: C
                }, [
                  G(Q, {
                    name: "close",
                    size: 12
                  })
                ])) : Y("", !0)
              ]),
              c("div", {
                class: "nt__list",
                "aria-busy": A.value ? "true" : "false"
              }, [
                w.value ? (v(), b("div", Ra, [
                  O[22] || (O[22] = c("span", { class: "nt__sr" }, "正在加载…", -1)),
                  (v(), b(he, null, ge(3, (J) => c("div", {
                    key: J,
                    class: "nt__sk-row",
                    "aria-hidden": "true"
                  }, [...O[21] || (O[21] = [
                    c("span", { class: "nt__sk-icon" }, null, -1),
                    c("span", { class: "nt__sk-lines" }, [
                      c("span", { class: "nt__sk-line" }),
                      c("span", { class: "nt__sk-line nt__sk-line--short" })
                    ], -1)
                  ])])), 64))
                ])) : (v(), b(he, { key: 1 }, [
                  M.value.length ? (v(), b("div", za, [
                    c("span", null, H(Z.value ? "搜索结果" : "最近打开"), 1),
                    c("span", Pa, H(M.value.length), 1)
                  ])) : Y("", !0),
                  M.value.length ? (v(), b("ul", ja, [
                    (v(!0), b(he, null, ge(M.value, (J, Ge) => (v(), b("li", {
                      key: J.id || J.url || Ge,
                      class: "nt__item",
                      "data-page-id": J.id
                    }, [
                      V.value === J.id ? (v(), b("div", Fa, [
                        c("span", Ha, H(L.value), 1),
                        c("span", Ua, [
                          c("button", {
                            class: "nt__small",
                            type: "button",
                            onClick: O[6] || (O[6] = (Ye) => V.value = "")
                          }, "取消"),
                          Z.value ? Y("", !0) : (v(), b("button", {
                            key: 0,
                            class: "nt__small",
                            type: "button",
                            onClick: (Ye) => ee(J)
                          }, " 移出最近 ", 8, Ka)),
                          c("button", {
                            class: "nt__small nt__small--danger",
                            type: "button",
                            onClick: (Ye) => D(J)
                          }, " 移入回收站 ", 8, Va)
                        ])
                      ])) : (v(), b(he, { key: 1 }, [
                        c("button", {
                          class: "nt__item-main",
                          type: "button",
                          title: k(J),
                          onClick: (Ye) => q(J)
                        }, [
                          J.icon ? (v(), b("span", qa, H(J.icon), 1)) : (v(), b("span", Xa)),
                          c("span", Ga, [
                            c("span", Ya, H(k(J)), 1),
                            F(J) ? (v(), b("span", {
                              key: 0,
                              class: "nt__item-meta",
                              title: re(J)
                            }, H(F(J)), 9, Za)) : Y("", !0)
                          ])
                        ], 8, Wa),
                        c("button", {
                          class: "nt__item-del",
                          type: "button",
                          "data-trash-id": J.id,
                          title: Z.value ? "移入回收站" : "从最近中移除",
                          "aria-label": Z.value ? "移入回收站" : "从最近中移除",
                          onClick: et((Ye) => x(J), ["stop"])
                        }, [
                          Z.value ? (v(), b("svg", Qa, [...O[23] || (O[23] = [
                            c("path", { d: "M4.5 7h15M10 4h4M6.5 7l.9 12.5h9.2L17.5 7" }, null, -1)
                          ])])) : (v(), ut(Q, {
                            key: 1,
                            name: "close",
                            size: 13
                          }))
                        ], 8, Ja)
                      ], 64))
                    ], 8, Ba))), 128))
                  ])) : (v(), b("p", ec, H(E.value), 1)),
                  e.hasMore && !Z.value ? (v(), b("button", {
                    key: 3,
                    class: "nt__more",
                    type: "button",
                    disabled: e.loading,
                    onClick: ve
                  }, H(e.loading ? "加载中…" : "加载更多"), 9, tc)) : Y("", !0)
                ], 64))
              ], 8, Ia)
            ])) : (v(), b("section", ba, [
              O[16] || (O[16] = c("p", { class: "nt__lead" }, " 连接 Notion 需要一个 Internal Integration：复制它的令牌，再把要编辑的页面共享给这个集成。 ", -1)),
              O[17] || (O[17] = c("label", {
                class: "nt__field-label",
                for: "nt-token"
              }, "集成令牌", -1)),
              c("div", _a, [
                Fe(c("input", {
                  id: "nt-token",
                  ref_key: "tokenInput",
                  ref: s,
                  "onUpdate:modelValue": O[1] || (O[1] = (J) => a.value = J),
                  class: "nt__input",
                  type: u.value ? "text" : "password",
                  "aria-label": "Notion 集成令牌",
                  placeholder: "secret_...",
                  autocomplete: "off",
                  spellcheck: "false",
                  onKeydown: le
                }, null, 40, ka), [
                  [zr, a.value]
                ]),
                c("button", {
                  class: "nt__reveal",
                  type: "button",
                  "aria-pressed": u.value,
                  title: u.value ? "隐藏令牌" : "显示令牌",
                  onClick: O[2] || (O[2] = (J) => u.value = !u.value)
                }, H(u.value ? "隐藏" : "显示"), 9, wa)
              ]),
              O[18] || (O[18] = c("label", {
                class: "nt__field-label",
                for: "nt-label"
              }, "账户名称（可选）", -1)),
              Fe(c("input", {
                id: "nt-label",
                "onUpdate:modelValue": O[3] || (O[3] = (J) => d.value = J),
                class: "nt__input nt__input--alone",
                type: "text",
                "aria-label": "账户名称",
                placeholder: "例如：工作区 A",
                autocomplete: "off",
                spellcheck: "false",
                onKeydown: le
              }, null, 544), [
                [Mt, d.value]
              ]),
              c("button", {
                class: "nt__primary",
                type: "button",
                disabled: !a.value.trim(),
                onClick: ce
              }, " 连接 ", 8, xa),
              T.value ? Y("", !0) : (v(), b("p", $a, " 当前宿主没有提供网络请求能力，令牌可以保存，但页面搜索可能失败。 ")),
              O[19] || (O[19] = c("p", { class: "nt__safe" }, [
                c("svg", {
                  viewBox: "0 0 24 24",
                  width: "12",
                  height: "12",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.7",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "aria-hidden": "true"
                }, [
                  c("rect", {
                    x: "5",
                    y: "10",
                    width: "14",
                    height: "10",
                    rx: "2"
                  }),
                  c("path", { d: "M8 10V7a4 4 0 0 1 8 0v3" })
                ]),
                Se(" 令牌只保存在本机，不会上传 ")
              ], -1)),
              c("details", Sa, [
                c("summary", null, [
                  G(Q, {
                    name: "chevron",
                    size: 11,
                    class: "nt__help-icon"
                  }),
                  O[13] || (O[13] = Se(" 如何获取令牌 ", -1))
                ]),
                O[14] || (O[14] = c("ol", { class: "nt__steps" }, [
                  c("li", null, [
                    Se("打开 "),
                    c("code", null, "notion.so/my-integrations"),
                    Se("，创建一个 Internal Integration。")
                  ]),
                  c("li", null, "在集成详情页复制 Internal Integration Secret。"),
                  c("li", null, [
                    Se("打开目标页面，在右上角 "),
                    c("code", null, "..."),
                    Se(" 菜单里找到 Connections，添加该集成。")
                  ])
                ], -1)),
                O[15] || (O[15] = c("p", { class: "nt__help-note" }, "没有共享给集成的页面不会出现在搜索结果里。", -1))
              ])
            ]))
          ]),
          z.value ? (v(), b("footer", nc, [
            c("button", {
              class: "nt__new",
              type: "button",
              onClick: Ee
            }, [
              G(Q, {
                name: "plus",
                size: 14
              }),
              O[24] || (O[24] = Se(" 新建页面 ", -1))
            ]),
            c("button", {
              class: "nt__add",
              type: "button",
              disabled: !W.value,
              title: W.value ? "再连接一个 Notion 集成" : `最多连接 ${Rr(ft)} 个账户`,
              onClick: O[7] || (O[7] = (J) => h.value = !0)
            }, [
              G(Q, {
                name: "plus",
                size: 13
              }),
              O[25] || (O[25] = Se(" 添加账户 ", -1))
            ], 8, oc)
          ])) : h.value && S.value ? (v(), b("footer", sc, [
            c("button", {
              class: "nt__add",
              type: "button",
              onClick: O[8] || (O[8] = (J) => h.value = !1)
            }, "返回账户列表")
          ])) : Y("", !0)
        ])
      ], 32)) : Y("", !0);
    };
  }
}), ic = /* @__PURE__ */ Ce(lc, [["__scopeId", "data-v-ee993f22"]]), ac = ["aria-expanded", "aria-label", "title"], cc = {
  class: "nd__tab",
  "aria-hidden": "true"
}, uc = { class: "nd__head" }, dc = { class: "nd__head-row" }, fc = ["title"], hc = ["aria-disabled"], mc = {
  key: 0,
  class: "nd__seg",
  role: "group",
  "aria-label": "切换账户"
}, pc = ["title", "aria-label", "aria-pressed", "onClick"], gc = {
  key: 1,
  class: "nd__error",
  role: "alert"
}, vc = ["aria-busy"], yc = {
  key: 0,
  class: "nd__skeleton"
}, bc = {
  key: 0,
  class: "nd__list-head"
}, _c = { class: "nd__count" }, kc = {
  key: 1,
  class: "nd__items"
}, wc = ["title", "onClick"], xc = {
  key: 0,
  class: "nd__icon",
  "aria-hidden": "true"
}, $c = {
  key: 1,
  class: "nd__icon nd__icon--blank",
  "aria-hidden": "true"
}, Sc = { class: "nd__page-text" }, Cc = { class: "nd__page-title" }, Mc = ["title"], Ac = {
  key: 2,
  class: "nd__empty"
}, Tc = {
  key: 3,
  class: "nd__more"
}, Nc = {
  key: 0,
  class: "nd__more-loading"
}, Ec = { class: "nd__foot" }, Dc = 300, Oc = /* @__PURE__ */ Object.assign({ name: "TzmdNotionDrawer" }, {
  __name: "NotionDrawer",
  props: {
    /** 是否显示把手；未连接任何账户时为 false。 */
    visible: { type: Boolean, default: !1 },
    /** NotionAccount 列表。 */
    accounts: { type: Array, default: () => [] },
    /** 当前激活账户 id。 */
    activeAccountId: { type: String, default: "" },
    /** 当前账户下的页面，NotionPageRef 列表。 */
    pages: { type: Array, default: () => [] },
    /** 是否正在加载。 */
    loading: { type: Boolean, default: !1 },
    /** 错误文案，空串表示无错误。 */
    error: { type: String, default: "" },
    /** 是否还有更多页可加载。 */
    hasMore: { type: Boolean, default: !1 }
  },
  emits: [
    "toggle",
    "switch-account",
    "open-page",
    "create-page",
    "manage",
    "load-more",
    "refresh"
  ],
  setup(e, { expose: t, emit: n }) {
    const o = e, s = n, l = I(!1), a = I(null), d = I(null), u = I(Date.now());
    let h = 0, _ = 0, p = !0;
    const R = se(
      () => o.accounts.find((C) => (C == null ? void 0 : C.id) === o.activeAccountId) || o.accounts[0] || null
    ), V = se(
      () => {
        var C, q;
        return ((C = R.value) == null ? void 0 : C.label) || ((q = R.value) == null ? void 0 : q.botName) || "未连接账户";
      }
    ), ne = se(() => o.loading && o.pages.length === 0);
    function K(C) {
      return String((C == null ? void 0 : C.title) || "").trim() || "未命名页面";
    }
    function P(C) {
      const q = typeof C == "number" ? C : Date.parse(String(C || ""));
      if (!q || Number.isNaN(q)) return "";
      const x = 60 * 1e3, D = 60 * x, ee = 24 * D, oe = Math.max(0, u.value - q);
      return oe < x ? "刚刚" : oe < D ? `${Math.floor(oe / x)} 分钟前` : oe < ee ? `${Math.floor(oe / D)} 小时前` : oe < 30 * ee ? `${Math.floor(oe / ee)} 天前` : new Date(q).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "numeric",
        day: "numeric"
      });
    }
    function S(C) {
      return P(C == null ? void 0 : C.editedAt);
    }
    function z(C) {
      const q = Date.parse(String((C == null ? void 0 : C.editedAt) || ""));
      return !q || Number.isNaN(q) ? "" : new Date(q).toLocaleString("zh-CN", { hour12: !1 });
    }
    function $(C, q) {
      return String((C == null ? void 0 : C.label) || (C == null ? void 0 : C.botName) || "").trim() || `账户 ${q + 1}`;
    }
    function W() {
      h && (window.clearTimeout(h), h = 0);
    }
    function Z(C) {
      const q = !!C;
      l.value !== q && (l.value = q, W(), q && (p = !0, u.value = Date.now()), s("toggle", q));
    }
    function M() {
      Z(!l.value);
    }
    function A() {
      W(), l.value || Z(!0);
    }
    function w() {
      W(), h = window.setTimeout(() => {
        var C;
        h = 0, !((C = a.value) != null && C.contains(document.activeElement)) && Z(!1);
      }, Dc);
    }
    function E() {
      l.value && w();
    }
    function L() {
      W();
    }
    function T(C) {
      var q;
      l.value && ((q = a.value) != null && q.contains(C.relatedTarget) || w());
    }
    function k(C) {
      !(C != null && C.id) || C.id === o.activeAccountId || s("switch-account", C.id);
    }
    function N(C) {
      s("open-page", C);
    }
    function F() {
      if (!o.hasMore || o.loading) return;
      const C = d.value;
      if (!C) return;
      if (C.scrollHeight - C.scrollTop - C.clientHeight > 48) {
        p = !0;
        return;
      }
      p && (p = !1, s("load-more"));
    }
    function re() {
      o.loading || (p = !0, s("refresh"));
    }
    function ce(C) {
      !o.visible || !l.value || C.isComposing || C.key !== "Escape" || (C.preventDefault(), Z(!1));
    }
    Ie(
      () => o.activeAccountId,
      () => {
        p = !0, me(() => {
          d.value && (d.value.scrollTop = 0);
        });
      }
    ), Ie(
      () => o.visible,
      (C) => {
        C || (W(), l.value = !1, p = !0);
      }
    );
    function le() {
      Z(!1);
    }
    return t({ close: le }), sn(() => {
      document.addEventListener("keydown", ce), _ = window.setInterval(() => {
        u.value = Date.now();
      }, 60 * 1e3);
    }), At(() => {
      document.removeEventListener("keydown", ce), W(), _ && window.clearInterval(_), _ = 0;
    }), (C, q) => e.visible ? (v(), b("div", {
      key: 0,
      ref_key: "rootRef",
      ref: a,
      class: fe(["nd", { "is-open": l.value }]),
      onFocusin: L,
      onFocusout: T
    }, [
      c("button", {
        class: "nd__handle",
        type: "button",
        "aria-controls": "nd-panel",
        "aria-expanded": l.value ? "true" : "false",
        "aria-label": l.value ? "收起 Notion 页面" : "展开 Notion 页面",
        title: l.value ? "收起 Notion 页面" : "展开 Notion 页面",
        onMouseenter: A,
        onMouseleave: E,
        onClick: M
      }, [
        c("span", cc, [
          G(Q, {
            name: "notion",
            size: 13,
            class: "nd__tab-logo"
          }),
          G(Q, {
            name: "chevron",
            size: 11,
            class: "nd__tab-arrow"
          })
        ])
      ], 40, ac),
      G(Rn, { name: "nd-slide" }, {
        default: zn(() => [
          l.value ? (v(), b("aside", {
            key: 0,
            id: "nd-panel",
            class: "nd__panel",
            role: "complementary",
            "aria-label": "Notion 页面",
            onMouseenter: A,
            onMouseleave: E
          }, [
            c("header", uc, [
              c("div", dc, [
                q[3] || (q[3] = c("span", { class: "nd__head-title" }, "Notion", -1)),
                c("span", {
                  class: "nd__account",
                  title: V.value
                }, H(V.value), 9, fc),
                c("button", {
                  class: fe(["nd__refresh", { "is-busy": e.loading }]),
                  type: "button",
                  "aria-disabled": e.loading ? "true" : "false",
                  title: "重新拉取页面列表",
                  "aria-label": "重新拉取页面列表",
                  onClick: re
                }, [
                  G(Q, {
                    name: "refresh",
                    size: 12
                  })
                ], 10, hc)
              ]),
              e.accounts.length > 1 ? (v(), b("div", mc, [
                (v(!0), b(he, null, ge(e.accounts, (x, D) => (v(), b("button", {
                  key: x.id,
                  class: fe(["nd__seg-btn", { "is-active": x.id === e.activeAccountId }]),
                  type: "button",
                  title: x.label || x.botName || `账户 ${D + 1}`,
                  "aria-label": `切换到 ${x.label || x.botName || `账户 ${D + 1}`}`,
                  "aria-pressed": x.id === e.activeAccountId ? "true" : "false",
                  onClick: (ee) => k(x)
                }, H($(x, D)), 11, pc))), 128))
              ])) : Y("", !0),
              e.error ? (v(), b("div", gc, [
                q[4] || (q[4] = c("svg", {
                  viewBox: "0 0 24 24",
                  width: "12",
                  height: "12",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.7",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "aria-hidden": "true"
                }, [
                  c("path", { d: "M12 3 2.8 20h18.4z" }),
                  c("path", { d: "M12 9v5M12 17.5h.01" })
                ], -1)),
                c("span", null, H(e.error), 1)
              ])) : Y("", !0)
            ]),
            c("div", {
              ref_key: "listRef",
              ref: d,
              class: "nd__list",
              "aria-busy": e.loading ? "true" : "false",
              onScrollPassive: F
            }, [
              ne.value ? (v(), b("div", yc, [
                q[6] || (q[6] = c("span", { class: "nd__sr" }, "正在加载…", -1)),
                (v(), b(he, null, ge(4, (x) => c("div", {
                  key: x,
                  class: "nd__sk-row",
                  "aria-hidden": "true"
                }, [...q[5] || (q[5] = [
                  c("span", { class: "nd__sk-icon" }, null, -1),
                  c("span", { class: "nd__sk-lines" }, [
                    c("span", { class: "nd__sk-line" }),
                    c("span", { class: "nd__sk-line nd__sk-line--short" })
                  ], -1)
                ])])), 64))
              ])) : (v(), b(he, { key: 1 }, [
                e.pages.length ? (v(), b("div", bc, [
                  q[7] || (q[7] = c("span", null, "全部页面", -1)),
                  c("span", _c, H(e.pages.length) + H(e.hasMore ? "+" : ""), 1)
                ])) : Y("", !0),
                e.pages.length ? (v(), b("ul", kc, [
                  (v(!0), b(he, null, ge(e.pages, (x, D) => (v(), b("li", {
                    key: x.id || x.url || D,
                    class: "nd__item"
                  }, [
                    c("button", {
                      class: "nd__page",
                      type: "button",
                      title: K(x),
                      onClick: (ee) => N(x)
                    }, [
                      x.icon ? (v(), b("span", xc, H(x.icon), 1)) : (v(), b("span", $c)),
                      c("span", Sc, [
                        c("span", Cc, H(K(x)), 1),
                        S(x) ? (v(), b("span", {
                          key: 0,
                          class: "nd__page-meta",
                          title: z(x)
                        }, H(S(x)), 9, Mc)) : Y("", !0)
                      ])
                    ], 8, wc)
                  ]))), 128))
                ])) : (v(), b("p", Ac, "这个账户下还没有页面，检查是否在 Notion 里共享给了集成")),
                e.hasMore ? (v(), b("div", Tc, [
                  e.loading ? (v(), b("span", Nc, "正在加载…")) : (v(), b("button", {
                    key: 1,
                    class: "nd__more-btn",
                    type: "button",
                    onClick: q[0] || (q[0] = (x) => s("load-more"))
                  }, " 加载更多 "))
                ])) : Y("", !0)
              ], 64))
            ], 40, vc),
            c("footer", Ec, [
              c("button", {
                class: "nd__btn",
                type: "button",
                onClick: q[1] || (q[1] = (x) => s("manage"))
              }, "管理账户"),
              c("button", {
                class: "nd__btn nd__btn--primary",
                type: "button",
                onClick: q[2] || (q[2] = (x) => s("create-page"))
              }, [
                G(Q, {
                  name: "plus",
                  size: 13
                }),
                q[8] || (q[8] = Se(" 新建页面 ", -1))
              ])
            ])
          ], 32)) : Y("", !0)
        ]),
        _: 1
      })
    ], 34)) : Y("", !0);
  }
}), Lc = /* @__PURE__ */ Ce(Oc, [["__scopeId", "data-v-c552425a"]]), Ic = 3, Rc = 1e3, Eo = 4e3, zc = {
  400: be.INVALID,
  401: be.UNAUTHORIZED,
  403: be.FORBIDDEN,
  404: be.NOT_FOUND,
  429: be.RATE_LIMITED
};
function Kt(e, { status: t = 0, detail: n = null } = {}) {
  const o = new Error(nn[e] || nn.UNKNOWN);
  return o.name = "NotionError", o.code = e, o.status = t, o.detail = n, o;
}
function Pc(e) {
  const t = String(e || "");
  return /^https?:\/\//i.test(t) ? t : `${ua}${t.startsWith("/") ? "" : "/"}${t}`;
}
function jc(e, t) {
  const n = e == null ? void 0 : e.headers;
  if (!n) return "";
  if (typeof n.get == "function") {
    const s = n.get(t);
    return s == null ? "" : String(s);
  }
  const o = Object.keys(n).find((s) => s.toLowerCase() === t.toLowerCase());
  return o ? String(n[o] ?? "") : "";
}
function Bc(e) {
  return new Promise((t) => setTimeout(t, e));
}
function Fc(e) {
  if (!e) return null;
  const t = Number(e);
  if (Number.isFinite(t)) return Math.max(0, t * 1e3);
  const n = Date.parse(e);
  return Number.isFinite(n) ? Math.max(0, n - Date.now()) : null;
}
async function Hc(e) {
  try {
    if (typeof (e == null ? void 0 : e.text) != "function") return null;
    const t = await e.text();
    if (!t) return null;
    try {
      return JSON.parse(t);
    } catch {
      return t.slice(0, 500);
    }
  } catch {
    return null;
  }
}
async function Uc(e) {
  if (typeof (e == null ? void 0 : e.json) != "function") return null;
  try {
    return await e.json();
  } catch {
    return null;
  }
}
function Do({ api: e, getToken: t } = {}) {
  const n = e == null ? void 0 : e.network;
  if (typeof (n == null ? void 0 : n.fetch) != "function") throw Kt(be.NO_NETWORK);
  const o = n.fetch.bind(n);
  async function s(a, { method: d = "GET", body: u } = {}) {
    const h = typeof t == "function" ? await t() : t, _ = String(h ?? "").trim();
    if (!_) throw Kt(be.NO_TOKEN);
    let p;
    try {
      p = await o(Pc(a), {
        method: d,
        // 成对数组写法按顺序发送，同名头不会被覆盖，Notion 文档推荐。
        headers: [
          ["Authorization", `Bearer ${_}`],
          ["Notion-Version", ca],
          ["Content-Type", "application/json"]
        ],
        body: u === void 0 ? void 0 : JSON.stringify(u)
      });
    } catch (ne) {
      const K = ne == null ? void 0 : ne.code;
      throw Kt(K ? be.NETWORK : be.UNKNOWN, {
        detail: { code: K || "", message: (ne == null ? void 0 : ne.message) || "" }
      });
    }
    const R = Number(p == null ? void 0 : p.status) || 0;
    if (!((p == null ? void 0 : p.ok) ?? (R >= 200 && R < 300))) {
      const ne = zc[R] || be.UNKNOWN, K = Kt(ne, { status: R, detail: await Hc(p) });
      if (ne === be.RATE_LIMITED) {
        const P = Fc(jc(p, "retry-after"));
        P !== null && (K.retryAfterMs = P);
      }
      throw K;
    }
    return R === 204 ? null : Uc(p);
  }
  async function l(a, { method: d = "GET", body: u, retry: h = !0 } = {}) {
    for (let _ = 0; ; _ += 1)
      try {
        return await s(a, { method: d, body: u });
      } catch (p) {
        if (!(h !== !1 && (p == null ? void 0 : p.code) === be.RATE_LIMITED && _ < Ic)) throw p;
        const V = Math.min(Rc * 2 ** _, Eo), ne = Math.min(Math.max(p.retryAfterMs ?? 0, V), Eo);
        await Bc(ne);
      }
  }
  return { request: l };
}
const Tn = 24;
function Kc(e, t) {
  const o = `/v1/blocks/${encodeURIComponent(e)}/children?page_size=${He}`;
  return t ? `${o}&start_cursor=${encodeURIComponent(t)}` : o;
}
async function Vc(e, t) {
  const n = [];
  let o = "";
  for (; ; ) {
    const s = await e.request(Kc(t, o)), l = Array.isArray(s == null ? void 0 : s.results) ? s.results : [];
    if (n.push(...l), !(s != null && s.has_more) || !(s != null && s.next_cursor) || s.next_cursor === o) break;
    o = s.next_cursor;
  }
  return n;
}
async function os(e, t, n = Tn) {
  const o = Math.max(1, Math.min(Number(n) || Tn, Tn));
  async function s(l, a) {
    const d = await Vc(e, l);
    if (a <= 1) return d;
    const u = [];
    for (const h of d)
      if (h != null && h.has_children && h.type !== "child_page" && h.type !== "child_database") {
        const _ = await s(h.id, a - 1);
        u.push({ ...h, children: _ });
      } else
        u.push(h);
    return u;
  }
  return s(t, o);
}
async function ss(e, t, n, o = null) {
  const s = Array.isArray(n) ? n : [], l = [];
  let a = o || null;
  for (let d = 0; d < s.length; d += He) {
    const h = { children: s.slice(d, d + He) };
    a && (h.position = { type: "after_block", after_block: { id: a } });
    const _ = await e.request(`/v1/blocks/${encodeURIComponent(t)}/children`, {
      method: "PATCH",
      body: h
    }), p = Array.isArray(_ == null ? void 0 : _.results) ? _.results : [];
    l.push(...p), p.length && (a = p[p.length - 1].id);
  }
  return l;
}
async function Wc(e, t) {
  try {
    return await e.request(`/v1/blocks/${encodeURIComponent(t)}`, { method: "DELETE" }), !0;
  } catch (n) {
    if ((n == null ? void 0 : n.code) === be.NOT_FOUND) return !1;
    throw n;
  }
}
async function qc(e, t, n = {}) {
  const o = Array.isArray(n.update) ? n.update : [], s = Array.isArray(n.inserts) ? n.inserts : [], l = Array.isArray(n.remove) ? n.remove : [];
  let a = 0;
  for (const h of o)
    if (!(!(h != null && h.id) || !(h != null && h.patch)))
      try {
        await e.request(`/v1/blocks/${encodeURIComponent(h.id)}`, {
          method: "PATCH",
          body: { [h.patch.type]: h.patch.data }
        }), a += 1;
      } catch (_) {
        if ((_ == null ? void 0 : _.code) !== be.NOT_FOUND) throw _;
      }
  let d = 0;
  for (const h of s) {
    const _ = h.parentId || t, p = await ss(e, _, h.blocks, h.afterId);
    d += p.length;
  }
  let u = 0;
  for (const h of l)
    await Wc(e, h) && (u += 1);
  return { updated: a, appended: d, removed: u };
}
const rs = 2;
function Xc(e) {
  if (!e) return "";
  const t = (e.match(/`+/g) || []).reduce((o, s) => Math.max(o, s.length), 0);
  if (t === 0) return `\`${e}\``;
  const n = "`".repeat(t + 1);
  return `${n} ${e} ${n}`;
}
function Bn(e) {
  const t = e && e.annotations || {};
  return {
    bold: !!t.bold,
    italic: !!t.italic,
    code: !!t.code,
    strikethrough: !!t.strikethrough,
    highlight: t.color === "yellow_background"
  };
}
function Gc(e) {
  var t, n;
  return (e == null ? void 0 : e.href) || ((n = (t = e == null ? void 0 : e.text) == null ? void 0 : t.link) == null ? void 0 : n.url) || "";
}
function Yc(e) {
  var t;
  return typeof (e == null ? void 0 : e.plain_text) == "string" ? e.plain_text : ((t = e == null ? void 0 : e.text) == null ? void 0 : t.content) || "";
}
function Zc(e) {
  const t = Bn(e);
  return `${t.bold}|${t.italic}|${t.strikethrough}|${t.highlight}`;
}
function Jc(e) {
  if (!e.length) return "";
  const t = Bn(e[0]);
  let n = e.map((o) => {
    let s = Yc(o);
    if (!s) return "";
    Bn(o).code && (s = Xc(s));
    const l = Gc(o);
    return l && (s = `[${s}](${l})`), s;
  }).join("");
  return n ? (t.highlight && (n = `==${n}==`), t.strikethrough && (n = `~~${n}~~`), t.italic && (n = `*${n}*`), t.bold && (n = `**${n}**`), n) : "";
}
function Qt(e) {
  var l;
  if (!Array.isArray(e)) return "";
  const t = [];
  let n = [], o = "";
  const s = () => {
    n.length && t.push(Jc(n)), n = [];
  };
  for (const a of e) {
    if (!a || typeof a != "object") continue;
    if (a.type === "equation") {
      s();
      const u = ((l = a.equation) == null ? void 0 : l.expression) || "";
      u && t.push(u), o = "";
      continue;
    }
    const d = Zc(a);
    o && d !== o && s(), o = d, n.push(a);
  }
  return s(), t.join("");
}
function Qc(e) {
  return Array.isArray(e) ? e.map((t) => {
    var n;
    return typeof (t == null ? void 0 : t.plain_text) == "string" ? t.plain_text : ((n = t == null ? void 0 : t.text) == null ? void 0 : n.content) || "";
  }).join("") : "";
}
function eu(e) {
  return Array.isArray(e.children) && e.children.length > 0;
}
function tu(e) {
  var n, o;
  if (!e || typeof e != "object" || !e.type || e.archived || e.in_trash) return !1;
  const t = e[e.type];
  return !t || typeof t != "object" ? !1 : typeof t.title == "string" && t.title || typeof t.url == "string" && t.url || typeof ((n = t.external) == null ? void 0 : n.url) == "string" && t.external.url || typeof ((o = t.file) == null ? void 0 : o.url) == "string" && t.file.url || typeof t.expression == "string" && t.expression || Array.isArray(t.rich_text) && t.rich_text.length || Array.isArray(t.caption) && t.caption.length || eu(e) || e.type === "table" && Array.isArray(t.children) && t.children.length ? !0 : e.type === "divider" || e.type === "code";
}
function Oo(e) {
  const t = String(e || "");
  return t ? /X-Amz-(Expires|Signature|Credential)/i.test(t) || /prod-files-secure\.s3\./i.test(t) || /secure\.notion-static\.com/i.test(t) : !1;
}
function ls(e, t) {
  return " ".repeat(Math.max(0, e) * t);
}
function Fn(e, t, n) {
  const o = ls(t, n);
  return o ? e.split(`
`).map((s) => s && o + s).join(`
`) : e;
}
function is(e) {
  return (e || "").replace(/\n/g, " ").replace(/\|/g, "\\|");
}
function Xe(e, t, n, o) {
  if (!Array.isArray(t)) return e;
  let s = e;
  for (const l of t) {
    const a = as(l, n + 1, o);
    !a || !a.text || (s += a.list ? `
${a.text}` : `

${a.text}`);
  }
  return s;
}
function nu(e, t, n, o) {
  const l = (Array.isArray(e.children) && e.children.length ? e.children : Array.isArray(t) ? t : []).filter((h) => h && h.type === "table_row" && h.table_row).map((h) => Array.isArray(h.table_row.cells) ? h.table_row.cells : []);
  if (!l.length) return null;
  const a = Math.max(1, ...l.map((h) => h.length)), d = l.map((h) => {
    const _ = [];
    for (let p = 0; p < a; p += 1)
      _.push(is(Qt(h[p] || [])));
    return `| ${_.join(" | ")} |`;
  }), u = `| ${Array.from({ length: a }, () => "---").join(" | ")} |`;
  return d.splice(1, 0, u), { text: Fn(d.join(`
`), n, o), list: !1 };
}
function as(e, t, n) {
  if (!tu(e)) return null;
  const o = Number(n.indentSize) > 0 ? Number(n.indentSize) : rs, s = e[e.type] || {}, l = ls(t, o), a = Qt(s.rich_text), d = Array.isArray(e.children) ? e.children : [];
  switch (e.type) {
    case "heading_1":
    case "heading_2":
    case "heading_3": {
      const u = Number(e.type.slice(-1)) || 1, h = Xe("", d, t, n);
      return { text: l + `${"#".repeat(u)} ${a}` + h, list: !1 };
    }
    case "paragraph": {
      const u = Fn(a, t, o), h = Xe("", d, t, n);
      return u ? { text: u + h, list: !1 } : h.trim() ? { text: h.replace(/^\n+/, ""), list: !1 } : null;
    }
    case "bulleted_list_item":
      return {
        text: `${l}- ${a}${Xe("", d, t, n)}`,
        list: !0
      };
    case "numbered_list_item":
      return {
        text: `${l}1. ${a}${Xe("", d, t, n)}`,
        list: !0
      };
    case "to_do": {
      const u = s.checked ? "x" : " ";
      return {
        text: `${l}- [${u}] ${a}${Xe("", d, t, n)}`,
        list: !0
      };
    }
    case "quote": {
      const u = (a || "").split(`
`).map((_) => `${l}> ${_}`).join(`
`), h = Xe("", d, t, n);
      return u.trim() ? { text: u + h, list: !1 } : h.trim() ? { text: h.replace(/^\n+/, ""), list: !1 } : null;
    }
    case "code": {
      const u = s.language && s.language !== "plain text" ? s.language : "", h = Qc(s.rich_text), _ = h ? `${Fn(h, t, o)}
` : "";
      return { text: `${`${l}\`\`\`${u}`}
${_}${l}\`\`\``, list: !1 };
    }
    case "divider":
      return { text: `${l}---`, list: !1 };
    case "image": {
      const u = s.external && s.external.url || s.file && s.file.url || "";
      if (!u) return null;
      const h = Qt(s.caption).replace(/[\[\]\n]/g, " ");
      return { text: `${l}![${h}](${u})`, list: !1 };
    }
    case "table":
      return nu(s, d, t, o);
    case "table_row": {
      const u = (Array.isArray(s.cells) ? s.cells : []).map((h) => is(Qt(h)));
      return { text: `${l}| ${u.join(" | ")} |`, list: !1 };
    }
    case "bookmark":
    case "link_preview": {
      const u = s.url || "";
      return u ? { text: `${l}[${u}](${u})`, list: !1 } : null;
    }
    case "embed":
    case "video":
    case "audio":
    case "file":
    case "pdf": {
      const u = s.url || s.external && s.external.url || s.file && s.file.url || "";
      return u ? { text: `${l}[${u}](${u})`, list: !1 } : null;
    }
    case "equation": {
      const u = s.expression || "";
      return u ? { text: `${l}${u}`, list: !1 } : null;
    }
    case "synced_block":
    case "column_list":
    case "column":
    case "toggle":
    case "callout": {
      const u = Xe(a, d, t - 1, n);
      return u.trim() ? { text: u.replace(/^\n+/, ""), list: !1 } : null;
    }
    case "child_page":
      return { text: `${l}${s.title || ""}`, list: !1 };
    case "child_database":
      return { text: `${l}${s.title || ""}`, list: !1 };
    case "table_of_contents":
    case "breadcrumb":
      return null;
    default: {
      const u = Xe(a, d, t, n);
      return u.trim() ? { text: u, list: !1 } : null;
    }
  }
}
function mt(e, t = {}) {
  if (!Array.isArray(e) || !e.length) return "";
  const n = Number(t.indentSize) > 0 ? Number(t.indentSize) : rs, o = [];
  for (const a of e) {
    const d = as(a, 0, { ...t, indentSize: n });
    d && d.text && o.push(d);
  }
  let s = "", l = !1;
  for (const a of o)
    s ? l && a.list ? s += `
${a.text}` : s += `

${a.text}` : s = a.text, l = a.list;
  return s;
}
function cs(e) {
  var s;
  if (!e || typeof e != "object") return "";
  const t = Object.entries(e), n = t.find(([, l]) => (l == null ? void 0 : l.type) === "title") || t.find(([, l]) => Array.isArray(l == null ? void 0 : l.title)) || t.find(([l]) => l === "title" || l === "Name"), o = (s = n == null ? void 0 : n[1]) == null ? void 0 : s.title;
  return Array.isArray(o) ? o.map((l) => {
    var a;
    return (l == null ? void 0 : l.plain_text) ?? ((a = l == null ? void 0 : l.text) == null ? void 0 : a.content) ?? "";
  }).join("").trim() : "";
}
function ou(e) {
  return (e == null ? void 0 : e.type) === "emoji" ? String(e.emoji ?? "") : "";
}
function rn(e) {
  var t;
  return {
    id: String((e == null ? void 0 : e.id) ?? ""),
    title: cs(e == null ? void 0 : e.properties),
    url: String((e == null ? void 0 : e.url) ?? ""),
    icon: ou(e == null ? void 0 : e.icon),
    parent: String(((t = e == null ? void 0 : e.parent) == null ? void 0 : t.type) ?? ""),
    editedAt: String((e == null ? void 0 : e.last_edited_time) ?? "")
  };
}
function us(e) {
  return {
    title: {
      title: [{ type: "text", text: { content: String(e ?? "") } }]
    }
  };
}
async function su(e, { query: t = "", pageSize: n = He, startCursor: o = null } = {}) {
  const s = {
    query: String(t ?? ""),
    filter: { property: "object", value: "page" },
    page_size: Math.max(1, Math.min(Number(n) || He, He))
  };
  o && (s.start_cursor = o);
  const l = await e.request("/v1/search", { method: "POST", body: s });
  return {
    pages: (Array.isArray(l == null ? void 0 : l.results) ? l.results : []).map(rn),
    nextCursor: (l == null ? void 0 : l.next_cursor) || null,
    hasMore: !!(l != null && l.has_more)
  };
}
async function ru(e, t) {
  const n = await e.request(`/v1/pages/${encodeURIComponent(t)}`), o = await os(e, t), s = mt(o, { pageId: t });
  return {
    id: String((n == null ? void 0 : n.id) ?? t),
    title: cs(n == null ? void 0 : n.properties),
    url: String((n == null ? void 0 : n.url) ?? ""),
    markdown: String(s ?? ""),
    editedAt: String((n == null ? void 0 : n.last_edited_time) ?? "")
  };
}
async function lu(e, { parentId: t, title: n = "", children: o = [], parentType: s = "page_id" } = {}) {
  const l = Array.isArray(o) ? o : [], a = await e.request("/v1/pages", {
    method: "POST",
    body: {
      parent: { [s]: t },
      properties: us(n),
      children: l.slice(0, He)
    }
  });
  return l.length > He && (a != null && a.id) && await ss(e, a.id, l.slice(He)), rn(a);
}
async function iu(e, t, n) {
  const o = await e.request(`/v1/pages/${encodeURIComponent(t)}`, {
    method: "PATCH",
    body: { properties: us(n) }
  });
  return rn(o);
}
async function au(e, t) {
  const n = await e.request(`/v1/pages/${encodeURIComponent(t)}`, {
    method: "PATCH",
    body: { in_trash: !0 }
  });
  return rn(n);
}
async function cu(e) {
  var s;
  const t = await e.request("/v1/users/me"), n = String((t == null ? void 0 : t.name) ?? "").trim(), o = String(((s = t == null ? void 0 : t.bot) == null ? void 0 : s.workspace_name) ?? "").trim();
  return {
    id: String((t == null ? void 0 : t.id) ?? ""),
    name: n,
    workspace: o
  };
}
const ds = /* @__PURE__ */ new Set([
  "paragraph",
  "heading_1",
  "heading_2",
  "heading_3",
  "bulleted_list_item",
  "numbered_list_item",
  "to_do",
  "quote",
  "code",
  "divider",
  "image",
  "table",
  "table_row"
]), uu = /* @__PURE__ */ new Set([
  ...ds,
  "callout"
]), du = 8, fu = /* @__PURE__ */ new Set([
  "bulleted_list_item",
  "numbered_list_item",
  "to_do"
]);
function dt(e) {
  if (!(e != null && e.type) || !ds.has(e.type)) return !1;
  const t = e[e.type] || {};
  return !(Oo(hs(e)) || Array.isArray(t.caption) && t.caption.some((n) => Oo(Hn(n))) || Array.isArray(e.children) && e.children.length && !fu.has(e.type));
}
function fs(e) {
  const t = e && e[e.type] || {};
  return Array.isArray(t.cells) ? t.cells.map((n) => Array.isArray(n) ? n.map(Hn).join("") : "").join(" ") : Array.isArray(t.rich_text) ? t.rich_text.map(Hn).join("") : "";
}
function Hn(e) {
  var t;
  return (e == null ? void 0 : e.plain_text) ?? ((t = e == null ? void 0 : e.text) == null ? void 0 : t.content) ?? "";
}
function hs(e) {
  var n, o;
  const t = e && e[e.type] || {};
  return t.url || ((n = t.external) == null ? void 0 : n.url) || ((o = t.file) == null ? void 0 : o.url) || "";
}
function Vt(e) {
  if (!e || typeof e != "object" || !e.type) return "";
  const t = e[e.type] || {}, n = typeof t.checked == "boolean" ? String(t.checked) : "", o = e.type === "code" ? String(t.language || "") : "";
  return [e.type, fs(e), n, o, hs(e)].join("");
}
function hu(e) {
  return fs(e) || mt([e]).trim();
}
function Wt(e) {
  return hu(e);
}
function ms(e) {
  return Array.isArray(e == null ? void 0 : e.children) ? e.children.some((t) => !dt(t) || ms(t)) : !1;
}
function Un(e, t) {
  for (const n of Array.isArray(e) ? e : [])
    if (n != null && n.type)
      if (dt(n))
        Un(n.children, t);
      else {
        const o = mt([n]);
        for (const s of o.split(`
`)) {
          const l = s.trim();
          l && t.add(l);
        }
        Un(n.children, t);
      }
  return t;
}
function qt(e) {
  return !dt(e) || ms(e) ? !0 : !mt([e]).trim();
}
function mu(e, t) {
  const n = mt([e]).split(`
`).map((o) => o.trim()).filter(Boolean);
  return n.length ? n.some((o) => t.newLineSet.has(o)) : !1;
}
function pu(e, t) {
  const n = mt([e]).trim();
  if (!n) return !1;
  const o = n.split(`
`).map((s) => s.trim()).filter(Boolean);
  return o.length ? !o.every((s) => t.opaqueLines.has(s)) : !1;
}
function gu(e) {
  if (!uu.has(e == null ? void 0 : e.type)) return null;
  const t = e[e.type] || {};
  if (e.type === "table_row") return { type: "table_row", data: { cells: t.cells || [] } };
  if (e.type === "code")
    return {
      type: "code",
      data: { rich_text: t.rich_text || [], language: t.language || "plain text" }
    };
  if (e.type === "divider") return { type: "divider", data: {} };
  const n = { rich_text: Array.isArray(t.rich_text) ? t.rich_text : [] };
  return e.type === "to_do" && (n.checked = !!t.checked), e.type === "table" ? {
    type: "table",
    data: {
      has_column_header: !!t.has_column_header,
      has_row_header: !!t.has_row_header
    }
  } : { type: e.type, data: n };
}
function Lo(e, t) {
  const n = e.length, o = t.length;
  if (!n || !o) return [];
  const s = Array.from({ length: n + 1 }, () => new Uint32Array(o + 1));
  for (let u = n - 1; u >= 0; u -= 1)
    for (let h = o - 1; h >= 0; h -= 1)
      s[u][h] = e[u] === t[h] ? s[u + 1][h + 1] + 1 : Math.max(s[u + 1][h], s[u][h + 1]);
  const l = [];
  let a = 0, d = 0;
  for (; a < n && d < o; )
    e[a] === t[d] ? (l.push([a, d]), a += 1, d += 1) : s[a + 1][d] >= s[a][d + 1] ? a += 1 : d += 1;
  return l;
}
function $t(e) {
  if (!e || !e.type) return null;
  const t = { object: "block", type: e.type, [e.type]: { ...e[e.type] || {} } };
  return delete t[e.type].children, Array.isArray(e.children) && e.children.length && (t.children = e.children.map($t).filter(Boolean)), t;
}
function Kn(e, t, n, o, s, l) {
  var Z;
  if (l > du) {
    o.preserved += Array.isArray(e) ? e.length : 0;
    return;
  }
  const a = (Array.isArray(e) ? e : []).filter((M) => M && M.id), d = (Array.isArray(t) ? t : []).filter((M) => M && M.type);
  if (!a.length) {
    const M = d.map($t).filter(Boolean);
    M.length && o.inserts.push({ parentId: n, afterId: null, blocks: M });
    return;
  }
  if (!d.length) {
    for (const M of a) {
      if (qt(M)) {
        o.preserved += 1;
        continue;
      }
      mu(M, s) ? o.preserved += 1 : o.remove.push(M.id);
    }
    return;
  }
  const u = Lo(a.map(Vt), d.map(Vt)), h = [];
  let _ = -1, p = -1;
  for (const [M, A] of [...u, [a.length, d.length]]) {
    const w = _ + 1, E = p + 1;
    if (M > w && A > E) {
      const L = Lo(
        a.slice(w, M).map(Wt),
        d.slice(E, A).map(Wt)
      );
      for (const [T, k] of L) {
        const N = Wt(a[w + T]);
        N && N === Wt(d[E + k]) && h.push([w + T, E + k]);
      }
    }
    _ = M, p = A;
  }
  const R = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Set();
  for (const [M, A] of [...u, ...h])
    R.add(M), V.add(A);
  const ne = [];
  for (let M = 0; M < Math.min(a.length, d.length); M += 1)
    R.has(M) || V.has(M) || !dt(a[M]) || !dt(d[M]) || a[M].type === d[M].type && ne.push([M, M]);
  const K = [...u, ...h, ...ne].sort((M, A) => M[0] - A[0]), S = K[0][1] > 0 && !qt(a[0]) ? a[0] : null;
  for (const [M, A] of K) {
    const w = a[M], E = d[A];
    if (S && M === 0) continue;
    const L = w.type === E.type;
    if (L && Vt(w) === Vt(E)) {
      (Array.isArray(w.children) || Array.isArray(E.children)) && Kn(w.children || [], E.children || [], w.id, o, s, l + 1);
      continue;
    }
    if (L && dt(w)) {
      const k = gu(E);
      if (k) {
        o.update.push({ id: w.id, patch: k }), Kn(w.children || [], E.children || [], w.id, o, s, l + 1);
        continue;
      }
    }
    if (qt(w)) {
      o.preserved += 1;
      continue;
    }
    const T = $t(E);
    T && o.inserts.push({ parentId: n, afterId: w.id, blocks: [T] }), o.remove.push(w.id);
  }
  let z = 0, $ = 0;
  const W = [];
  for (const [M, A] of K)
    W.push([z, M, $, A]), z = M + 1, $ = A + 1;
  W.push([z, a.length, $, d.length]);
  for (const [M, A, w, E] of W) {
    const L = [];
    for (let re = M; re < A; re += 1) {
      const ce = a[re];
      S && re === 0 || (qt(ce) ? (L.push(ce), o.preserved += 1) : o.remove.push(ce.id));
    }
    const T = [];
    for (let re = w; re < E; re += 1) {
      const ce = $t(d[re]);
      ce && pu(ce, s) && T.push(ce);
    }
    const k = M === 0 && w === 0;
    if (!T.length) {
      k && S && !o.remove.includes(S.id) && o.remove.push(S.id);
      continue;
    }
    let N;
    M > 0 ? N = a[M - 1].id : L.length ? N = L[L.length - 1].id : S ? N = S.id : N = ((Z = a[0]) == null ? void 0 : Z.id) || null;
    const F = T;
    k && S && (F.push($t(S)), o.remove.includes(S.id) || o.remove.push(S.id)), o.inserts.push({ parentId: n, afterId: N, blocks: F });
  }
}
function vu(e, t, n = "") {
  const o = {
    newLineSet: new Set(
      String(n).split(`
`).map((l) => l.trim()).filter(Boolean)
    ),
    opaqueLines: Un(e, /* @__PURE__ */ new Set())
  }, s = { update: [], remove: [], inserts: [], preserved: 0 };
  return Kn(e, t, null, s, o, 0), s.inserts = s.inserts.filter((l) => l.blocks.length), s;
}
const Ue = {
  /** 该行源码起点。 */
  from: -1,
  /** 列号，从 0 开始。 */
  column: -1,
  /** 表格首行起点，供结构操作定位整张表。 */
  tableFrom: -1
};
function yu(e) {
  return (e || "").replace(/\\\|/g, "|");
}
function bu(e) {
  return (e || "").replace(/\r?\n/g, " ").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}
function ht(e) {
  let t = e.trim();
  return t.startsWith("|") && (t = t.slice(1)), t.endsWith("|") && (t = t.slice(0, -1)), t.split("|").map((n) => yu(n.trim()));
}
function tt(e) {
  return /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(e) && e.includes("-");
}
function ps(e) {
  return ht(e).map((t) => {
    const n = t.startsWith(":"), o = t.endsWith(":");
    return n && o ? "center" : o ? "right" : "left";
  });
}
function _u(e) {
  return `| ${e.map(bu).join(" | ")} |`;
}
class ku extends on {
  /**
   * @param {object} options
   * @param {Array<string>} options.cells 单元格文本；分隔行为空数组
   * @param {Array<string>} options.alignments 每列对齐
   * @param {number} options.columnCount 列数
   * @param {boolean} options.isSeparator 是否为分隔行
   * @param {string} options.className 行 class
   * @param {number} options.from 该行源码起点
   * @param {number} options.to 该行源码终点
   */
  constructor({ cells: t, alignments: n, columnCount: o, isSeparator: s, className: l, from: a, to: d, tableFrom: u }) {
    super(), this.cells = t, this.alignments = n, this.columnCount = o, this.isSeparator = s, this.className = l, this.from = a, this.to = d, this.tableFrom = u;
  }
  /**
   * 只比较结构：内容变化（用户输入）时复用 DOM，
   * 否则每次按键都会重建 DOM，contenteditable 的焦点会丢。
   */
  eq(t) {
    return t.className === this.className && t.columnCount === this.columnCount && t.isSeparator === this.isSeparator;
  }
  toDOM(t) {
    const n = document.createElement("div");
    if (n.className = this.className, n.style.display = "grid", n.style.gridTemplateColumns = `repeat(${this.columnCount}, minmax(0, 1fr))`, this.syncPosition(n), this.isSeparator)
      return n.classList.add("cm-tr-sep"), n;
    for (let o = 0; o < this.columnCount; o += 1) {
      const s = document.createElement("div");
      s.className = "cm-td", s.contentEditable = "true", s.spellcheck = !1, s.textContent = this.cells[o] || "", s.style.textAlign = this.alignments[o] || "left", s.dataset.col = String(o), s.addEventListener("focus", () => {
        Ue.from = Number(n.dataset.from), Ue.column = o, Ue.tableFrom = Number(n.dataset.tableFrom);
      }), s.addEventListener("input", () => this.commit(t, n)), s.addEventListener("keydown", (l) => this.onKeyDown(l, t, s)), s.addEventListener("paste", (l) => {
        var d;
        l.preventDefault();
        const a = ((d = l.clipboardData) == null ? void 0 : d.getData("text")) || "";
        document.execCommand("insertText", !1, a.replace(/\r?\n/g, " "));
      }), n.appendChild(s);
    }
    return n;
  }
  /** 复用 DOM 时同步位置与内容。 */
  updateDOM(t, n) {
    if (this.syncPosition(t), this.isSeparator) return;
    const o = document.activeElement, s = t.querySelectorAll(".cm-td");
    for (let l = 0; l < s.length; l += 1) {
      const a = s[l];
      if (a === o || a.contains(o)) continue;
      const d = this.cells[l] || "";
      a.textContent !== d && (a.textContent = d);
    }
  }
  /** 把最新的源码位置写到 DOM 上，事件回调从这里读取。 */
  syncPosition(t) {
    t.dataset.from = String(this.from), t.dataset.to = String(this.to), t.dataset.tableFrom = String(this.tableFrom ?? this.from);
  }
  /** 把行内单元格内容写回源码。 */
  commit(t, n) {
    const o = Number(n.dataset.from);
    if (!Number.isFinite(o) || o > t.state.doc.length) return;
    const s = [];
    for (let d = 0; d < this.columnCount; d += 1) {
      const u = n.querySelector(`.cm-td[data-col="${d}"]`);
      s.push(((u == null ? void 0 : u.textContent) || "").replace(/\s+/g, " ").trim());
    }
    const l = _u(s), a = t.state.doc.lineAt(Math.min(o, t.state.doc.length));
    a.from === o && a.text !== l && t.dispatch({ changes: { from: o, to: a.to, insert: l } });
  }
  /** Tab 在单元格间移动，Shift+Tab 反向；Enter 换成插入换行字符。 */
  onKeyDown(t, n, o) {
    if (t.key === "Tab") {
      t.preventDefault();
      const s = [...n.contentDOM.querySelectorAll(".cm-td")], l = s.indexOf(o), a = s[t.shiftKey ? l - 1 : l + 1];
      a && a.focus();
      return;
    }
    t.key === "Enter" && (t.preventDefault(), document.execCommand("insertText", !1, " "));
  }
  /** 表格行要自己接管鼠标与键盘事件。 */
  ignoreEvent() {
    return !0;
  }
}
function wu(e, t) {
  const n = e.line(t);
  if (!/^\s{0,3}\|.*\|\s*$/.test(n.text) || t + 1 > e.lines) return null;
  const o = e.line(t + 1);
  if (!tt(o.text)) return null;
  const s = ps(o.text), l = [ht(n.text)];
  let a = t + 2, d = 2;
  for (; a <= e.lines; ) {
    const u = e.line(a);
    if (!/^\s{0,3}\|.*\|\s*$/.test(u.text) || tt(u.text)) break;
    l.push(ht(u.text)), d += 1, a += 1;
  }
  return { lineCount: d, rows: l, alignments: s };
}
const Io = 2e3, xu = /* @__PURE__ */ new Set([
  "abap",
  "arduino",
  "bash",
  "basic",
  "c",
  "clojure",
  "coffeescript",
  "c++",
  "c#",
  "css",
  "dart",
  "diff",
  "docker",
  "elixir",
  "elm",
  "erlang",
  "flow",
  "fortran",
  "f#",
  "gherkin",
  "glsl",
  "go",
  "graphql",
  "groovy",
  "haskell",
  "html",
  "java",
  "javascript",
  "json",
  "julia",
  "kotlin",
  "latex",
  "less",
  "lisp",
  "livescript",
  "lua",
  "makefile",
  "markdown",
  "markup",
  "matlab",
  "mermaid",
  "nix",
  "objective-c",
  "ocaml",
  "pascal",
  "perl",
  "php",
  "plain text",
  "powershell",
  "prolog",
  "protobuf",
  "python",
  "r",
  "reason",
  "ruby",
  "rust",
  "sass",
  "scala",
  "scheme",
  "scss",
  "shell",
  "sql",
  "swift",
  "typescript",
  "vb.net",
  "verilog",
  "vhdl",
  "visual basic",
  "webassembly",
  "xml",
  "yaml",
  "java/c/c++/c#"
]), Ro = {
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  tsx: "typescript",
  sh: "shell",
  zsh: "shell",
  console: "shell",
  py: "python",
  rb: "ruby",
  rs: "rust",
  yml: "yaml",
  md: "markdown",
  text: "plain text",
  txt: "plain text",
  plaintext: "plain text",
  csharp: "c#",
  objc: "objective-c",
  golang: "go",
  kt: "kotlin",
  ps1: "powershell",
  dockerfile: "docker",
  htm: "html",
  jsonc: "json"
}, zo = "\0", $u = [
  { type: "image", pattern: /!\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g },
  { type: "code", pattern: /`([^`\n]+)`/g },
  { type: "link", pattern: /\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g },
  { type: "bold", pattern: /\*\*([^*\n]+)\*\*/g },
  { type: "strikethrough", pattern: /~~([^~\n]+)~~/g },
  { type: "highlight", pattern: /==([^=\n]+)==/g },
  { type: "italic", pattern: /\*([^*\n]+)\*/g }
];
function Su(e) {
  const t = {
    bold: !!e.bold,
    italic: !!e.italic,
    code: !!e.code,
    strikethrough: !!e.strikethrough
  };
  return e.color && (t.color = e.color), t;
}
function Cu(e) {
  const t = [];
  let n = 0;
  for (; e.length - n > Io; ) {
    let o = n + Io;
    const s = e.charCodeAt(o - 1);
    s >= 55296 && s <= 56319 && (o -= 1), t.push(e.slice(n, o)), n = o;
  }
  return n < e.length && t.push(e.slice(n)), t;
}
function St(e, t, n, o) {
  if (t)
    for (const s of Cu(t)) {
      const l = {
        type: "text",
        text: { content: s },
        annotations: Su(n)
      };
      o && (l.text.link = { url: o }), e.push(l);
    }
}
function Mu(e, t) {
  let n = null;
  for (const o of $u) {
    o.pattern.lastIndex = t;
    const s = o.pattern.exec(e);
    s && (!n || s.index < n.index) && (n = { rule: o, match: s, index: s.index });
  }
  return n;
}
function Ne(e, t = {}, n = "") {
  const o = [];
  if (typeof e != "string" || !e) return o;
  let s = 0;
  for (; s < e.length; ) {
    const l = Mu(e, s);
    if (!l) {
      St(o, e.slice(s), t, n);
      break;
    }
    l.index > s && St(o, e.slice(s, l.index), t, n);
    const { rule: a, match: d } = l;
    if (a.type === "code")
      St(o, d[1], { ...t, code: !0 }, n);
    else if (a.type === "link") {
      const u = d[1] || d[2], h = d[2];
      for (const _ of Ne(u, t, h)) o.push(_);
    } else if (a.type === "image")
      St(o, d[0], t, n);
    else {
      const u = { ...t };
      a.type === "bold" ? u.bold = !0 : a.type === "italic" ? u.italic = !0 : a.type === "strikethrough" ? u.strikethrough = !0 : a.type === "highlight" && (u.color = "yellow_background");
      for (const h of Ne(d[1], u, n)) o.push(h);
    }
    s = l.index + d[0].length;
  }
  return o;
}
function Ct(e, t) {
  return { object: "block", type: e, [e]: { rich_text: t } };
}
function Au(e) {
  const t = (e || "").trim().toLowerCase();
  return t ? Ro[t] ? Ro[t] : xu.has(t) ? t : "plain text" : "plain text";
}
function Po(e) {
  const t = e.replace(/\\\|/g, zo);
  return ht(t).map((n) => n.split(zo).join("|"));
}
function Tu(e, t) {
  if (/^\d/.test(e)) return Ct("numbered_list_item", Ne(t));
  const n = /^\[([ xX])\]\s*(.*)$/.exec(t);
  return n ? {
    object: "block",
    type: "to_do",
    to_do: {
      rich_text: Ne(n[2]),
      checked: n[1].toLowerCase() === "x"
    }
  } : Ct("bulleted_list_item", Ne(t));
}
function Nu(e) {
  const t = Math.max(1, ...e.map((o) => o.length)), n = e.map((o) => {
    const s = [];
    for (let l = 0; l < t; l += 1)
      s.push(Ne(o[l] || ""));
    return { object: "block", type: "table_row", table_row: { cells: s } };
  });
  return {
    object: "block",
    type: "table",
    table: {
      table_width: t,
      has_column_header: !0,
      has_row_header: !1
    },
    children: n
  };
}
function Eu(e, t) {
  return {
    object: "block",
    type: "image",
    image: {
      type: "external",
      external: { url: t },
      caption: e ? Ne(e) : []
    }
  };
}
function jo(e) {
  if (typeof e != "string" || !e.trim()) return [];
  const t = e.replace(/\r\n?/g, `
`).split(`
`), n = [], o = [];
  let s = 0, l = [], a = !1, d = 0;
  const u = (p) => {
    for (; l.length && p <= l[l.length - 1].indent; )
      l.pop();
    return l[l.length - 1] || null;
  }, h = (p, R) => {
    const V = u(R);
    if (!V) {
      n.push(p);
      return;
    }
    V.block.children || (V.block.children = []), V.block.children.push(p);
  }, _ = () => {
    if (!o.length) return;
    const p = Ne(o.join(`
`));
    if (o.length = 0, !p.length) return;
    const R = Ct("paragraph", p);
    s > 0 && l.length ? h(R, s) : n.push(R);
  };
  for (; d < t.length; ) {
    const p = t[d];
    if (!p.trim()) {
      _(), d += 1, a = !0;
      continue;
    }
    const R = (p.match(/^\s*/)[0] || "").replace(/\t/g, "    ").length, V = /^(\s{0,3})(`{3,}|~{3,})(.*)$/.exec(p);
    if (V) {
      _();
      const S = V[1].length, z = V[2], $ = z[0], W = new RegExp(`^\\s{0,3}${$}{${z.length},}\\s*$`), Z = [];
      let M = d + 1;
      for (; M < t.length && !W.test(t[M]); ) {
        const E = t[M];
        let L = 0;
        for (; L < S && E[L] === " "; ) L += 1;
        Z.push(E.slice(L)), M += 1;
      }
      M < t.length && (M += 1);
      const A = V[3].trim().split(/\s+/)[0], w = [];
      St(w, Z.join(`
`), {}, ""), h(
        {
          object: "block",
          type: "code",
          code: { rich_text: w, language: Au(A) }
        },
        R
      ), d = M, a = !1;
      continue;
    }
    if (/^\s{0,3}\|/.test(p) && d + 1 < t.length && tt(t[d + 1])) {
      _();
      const S = [Po(p)];
      let z = d + 2;
      for (; z < t.length; ) {
        const $ = t[z];
        if (!$.trim() || !/^\s{0,3}\|/.test($) || tt($)) break;
        S.push(Po($)), z += 1;
      }
      h(Nu(S), R), d = z, a = !1;
      continue;
    }
    const ne = /^\s{0,3}(#{1,6})(?:\s+(.*))?$/.exec(p);
    if (ne) {
      _();
      const S = Math.min(ne[1].length, 3), z = (ne[2] || "").trim(), $ = Ne(z);
      $.length && h(Ct(`heading_${S}`, $), R), d += 1, a = !1;
      continue;
    }
    if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(p)) {
      _(), h({ object: "block", type: "divider", divider: {} }, R), d += 1, a = !1;
      continue;
    }
    const K = /^\s*!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)\s*$/.exec(p);
    if (K) {
      _(), h(Eu(K[1], K[2]), R), d += 1, a = !1;
      continue;
    }
    if (/^\s{0,3}>/.test(p)) {
      _();
      const S = [];
      let z = d;
      for (; z < t.length && /^\s{0,3}>/.test(t[z]); )
        S.push(t[z].replace(/^\s{0,3}>\s?/, "")), z += 1;
      const $ = Ne(S.join(`
`));
      $.length && h(Ct("quote", $), R), d = z, a = !1;
      continue;
    }
    const P = /^(\s*)([-*+]|\d{1,9}[.)])(?:\s+(.*))?$/.exec(p);
    if (P) {
      _();
      const S = P[1].replace(/\t/g, "    ").length, z = Tu(P[2], P[3] || ""), $ = u(S);
      $ ? ($.block.children || ($.block.children = []), $.block.children.push(z)) : n.push(z), l.push({ indent: S, block: z }), d += 1, a = !1;
      continue;
    }
    if (l.length && !a) {
      const S = l[l.length - 1];
      if (R > S.indent) {
        const z = S.block[S.block.type];
        for (const $ of Ne(`
${p.trim()}`)) z.rich_text.push($);
        d += 1;
        continue;
      }
    }
    o.length || (s = R), o.push(p), d += 1, a = !1;
  }
  return _(), n;
}
const gs = 10;
function Ke(e) {
  const t = (e == null ? void 0 : e.db) && typeof e.db.get == "function", n = (e == null ? void 0 : e.dbStorage) && typeof e.dbStorage.getItem == "function";
  function o(a) {
    try {
      if (t) return e.db.get(a);
      if (n) {
        const d = e.dbStorage.getItem(a);
        return d ? JSON.parse(d) : null;
      }
      if (typeof localStorage < "u") {
        const d = localStorage.getItem(a);
        return d ? JSON.parse(d) : null;
      }
    } catch {
      return null;
    }
    return null;
  }
  function s(a, d) {
    try {
      if (t) return !!e.db.put(a, d);
      const u = JSON.stringify(d);
      if (n)
        return e.dbStorage.setItem(a, u), !0;
      if (typeof localStorage < "u")
        return localStorage.setItem(a, u), !0;
    } catch {
      return !1;
    }
    return !1;
  }
  function l(a) {
    try {
      if (t)
        return typeof e.db.remove == "function" ? (e.db.remove(a), !0) : !!e.db.put(a, null);
      if (n)
        return typeof e.dbStorage.removeItem == "function" ? (e.dbStorage.removeItem(a), !0) : (e.dbStorage.setItem(a, ""), !0);
      if (typeof localStorage < "u")
        return localStorage.removeItem(a), !0;
    } catch {
      return !1;
    }
    return !1;
  }
  return { read: o, write: s, remove: l };
}
function Yn() {
  const e = Math.random().toString(36).slice(2, 8);
  return `acc_${Date.now().toString(36)}_${e}`;
}
function ln(e) {
  if (!e || typeof e != "object") return null;
  const t = String(e.token ?? "").trim();
  return t ? {
    id: String(e.id || Yn()),
    token: t,
    label: String(e.label ?? ""),
    botName: String(e.botName ?? ""),
    workspace: String(e.workspace ?? ""),
    addedAt: String(e.addedAt ?? (/* @__PURE__ */ new Date()).toISOString())
  } : null;
}
function Tt(e) {
  return `${da}${e}`;
}
function Du(e) {
  const t = Ke(e), n = t.read(en);
  if (Array.isArray(n) && n.length) return !1;
  const o = t.read(To);
  if (typeof o != "string" || !o.trim())
    return !1;
  const s = ln({
    id: Yn(),
    token: o,
    label: "默认账户"
  });
  if (!s) return !1;
  t.write(en, [s]), t.write(tn, s.id);
  const l = t.read(No);
  return Array.isArray(l) && l.length && t.write(Tt(s.id), l), t.remove(No), t.remove(To), !0;
}
function an(e) {
  Du(e);
  const t = Ke(e).read(en);
  return Array.isArray(t) ? t.map(ln).filter(Boolean).slice(0, ft) : [];
}
function vs(e, t) {
  const n = (Array.isArray(t) ? t : []).map(ln).filter(Boolean).slice(0, ft);
  return Ke(e).write(en, n);
}
function Ou(e, { token: t, label: n = "", botName: o = "", workspace: s = "" } = {}) {
  const l = String(t ?? "").trim();
  if (!l) return null;
  const a = an(e);
  if (a.length >= ft) return null;
  const d = a.find((_) => _.token === l);
  if (d) return d;
  const u = String(o || "").trim() || `账户 ${a.length + 1}`, h = ln({
    id: Yn(),
    token: l,
    label: String(n || "").trim() || u,
    botName: String(o ?? ""),
    workspace: String(s ?? "")
  });
  return h ? (a.push(h), vs(e, a) ? h : null) : null;
}
function Lu(e, t) {
  var d;
  const n = String(t ?? "");
  if (!n) return !1;
  const o = Ke(e), s = ys(e) === n, l = an(e).filter((u) => u.id !== n), a = vs(e, l);
  return o.remove(Tt(n)), s && Vn(e, ((d = l[0]) == null ? void 0 : d.id) || ""), a;
}
function ys(e) {
  const t = Ke(e).read(tn);
  return typeof t != "string" || !t ? "" : an(e).some((n) => n.id === t) ? t : "";
}
function Vn(e, t) {
  const n = String(t ?? "").trim(), o = Ke(e);
  return n ? o.write(tn, n) : o.remove(tn);
}
function je(e, t) {
  const n = String(t ?? "").trim();
  if (!n) return [];
  const o = Ke(e).read(Tt(n));
  return Array.isArray(o) ? o.filter((s) => s && typeof s == "object" && s.id).map((s) => ({
    id: String(s.id),
    title: String(s.title ?? ""),
    url: String(s.url ?? ""),
    icon: String(s.icon ?? ""),
    openedAt: Number(s.openedAt) || 0
  })).sort((s, l) => l.openedAt - s.openedAt).slice(0, gs) : [];
}
function Nn(e, t, n) {
  const o = String(t ?? "").trim();
  if (!o || !(n != null && n.id)) return !1;
  const s = String(n.id), l = [
    {
      id: s,
      title: String(n.title ?? ""),
      url: String(n.url ?? ""),
      icon: String(n.icon ?? ""),
      openedAt: Date.now()
    },
    ...je(e, o).filter((a) => a.id !== s)
  ].slice(0, gs);
  return Ke(e).write(Tt(o), l);
}
function Bo(e, t, n) {
  const o = String(t ?? "").trim();
  if (!o) return !1;
  const s = String(n ?? ""), l = je(e, o).filter((a) => a.id !== s);
  return Ke(e).write(Tt(o), l);
}
function Wn(e) {
  return `| ${e.map((t) => String(t ?? "").trim()).join(" | ")} |`;
}
function Iu(e) {
  return Wn(
    e.map((t) => t === "center" ? ":---:" : t === "right" ? "---:" : t === "left" ? ":---" : "---")
  );
}
function Ru(e, t, n) {
  if (!Number.isFinite(t) || t < 0 || t > e.length) return null;
  const o = e.lineAt(t);
  if (!/^\s{0,3}\|.*\|\s*$/.test(o.text) || o.number + 1 > e.lines) return null;
  const s = e.line(o.number + 1);
  if (!tt(s.text)) return null;
  let l = o.number + 1;
  for (; l < e.lines && /^\s{0,3}\|.*\|\s*$/.test(e.line(l + 1).text); )
    l += 1;
  const a = ht(o.text), d = [];
  for (let h = o.number + 2; h <= l; h += 1)
    d.push(ht(e.line(h).text));
  const u = Number.isFinite(n) ? e.lineAt(Math.min(n, e.length)).number : o.number;
  return {
    startLine: o,
    endLine: l,
    header: a,
    body: d,
    alignments: ps(s.text),
    // 0 = 表头，1 = 分隔行，2 起 = 数据行
    offset: u - o.number
  };
}
function zu(e) {
  const t = [Wn(e.header), Iu(e.alignments)];
  for (const n of e.body) t.push(Wn(n));
  return t.join(`
`);
}
function Nt(e) {
  const t = e.header.length, n = (s) => {
    const l = s.slice(0, t);
    for (; l.length < t; ) l.push("");
    return l;
  };
  e.header = n(e.header), e.body = e.body.map(n);
  const o = e.alignments.slice(0, t);
  for (; o.length < t; ) o.push("left");
  return e.alignments = o, e;
}
function Et(e, t, n) {
  const o = t.startLine.from, s = t.endLine.to, l = zu(t);
  e.dispatch({ changes: { from: o, to: s, insert: l } });
  const a = e.state.doc, d = Math.min(t.startLine.number + Math.max(n, 0), a.lines), u = a.line(d);
  e.dispatch({ selection: { anchor: Math.min(u.from + 2, u.to) } });
}
function Dt(e) {
  return Ue.tableFrom < 0 ? null : Ru(e.state.doc, Ue.tableFrom, Ue.from);
}
function Fo(e, t) {
  const n = Dt(e);
  if (!n) return !1;
  Nt(n);
  const o = Math.max(0, n.offset - 2), s = t === "above" ? o : o + 1;
  return n.body.splice(s, 0, new Array(n.header.length).fill("")), Et(e, n, 2 + Math.min(s, n.body.length - 1)), !0;
}
function Pu(e) {
  const t = Dt(e);
  if (!t) return !1;
  Nt(t);
  const n = t.offset - 2;
  return n < 0 || n >= t.body.length ? !1 : (t.body.splice(n, 1), t.body.length || t.body.push(new Array(t.header.length).fill("")), Et(e, t, 2 + Math.min(n, t.body.length - 1)), !0);
}
function Ho(e, t) {
  const n = Dt(e);
  if (!n) return !1;
  Nt(n);
  const o = Math.max(0, Ue.column), s = t === "left" ? o : o + 1;
  return n.header.splice(s, 0, ""), n.body = n.body.map((l) => {
    const a = l.slice();
    return a.splice(s, 0, ""), a;
  }), n.alignments.splice(s, 0, "left"), Et(e, n, Math.max(0, n.offset)), !0;
}
function ju(e) {
  const t = Dt(e);
  if (!t || (Nt(t), t.header.length <= 1)) return !1;
  const n = Math.max(0, Ue.column);
  return t.header.splice(n, 1), t.body = t.body.map((o) => {
    const s = o.slice();
    return s.splice(n, 1), s;
  }), t.alignments.splice(n, 1), Et(e, t, Math.max(0, t.offset)), !0;
}
function En(e, t) {
  const n = Dt(e);
  if (!n) return !1;
  Nt(n);
  const o = Math.min(Math.max(0, Ue.column), n.header.length - 1);
  return n.alignments[o] = t, Et(e, n, Math.max(0, n.offset)), !0;
}
function cn(e) {
  return e.doc.lineAt(e.selection.main.head);
}
function pt(e, t) {
  const n = /* @__PURE__ */ new Set();
  for (const s of e.selection.ranges) {
    const l = e.doc.lineAt(s.from).number, a = e.doc.lineAt(s.to).number;
    for (let d = l; d <= a; d += 1) n.add(d);
  }
  const o = [];
  for (const s of n) {
    const l = e.doc.line(s), a = t(l.text, s);
    a !== null && a !== l.text && o.push({ from: l.from, to: l.to, insert: a });
  }
  return o;
}
function gt(e, t) {
  if (!t.length) return !1;
  const n = e.state.selection.main.head, o = e.state.doc.lineAt(n), s = n - o.from;
  return e.dispatch({
    changes: t,
    selection: nt.cursor(Math.min(o.from + s, e.state.doc.length))
  }), !0;
}
function Bu(e, t) {
  const { state: n } = e, o = pt(n, (s, l) => {
    const a = t(s, l);
    return a === null ? null : a;
  });
  return gt(e, o);
}
function bs(e) {
  return Ot(e, "**");
}
function _s(e) {
  return Ot(e, "*");
}
function ks(e) {
  return Ot(e, "~~");
}
function ws(e) {
  return Ot(e, "`");
}
function xs(e) {
  return Ot(e, "==");
}
function Ot(e, t) {
  const { state: n } = e, o = n.selection.main;
  if (o.empty) {
    const h = t + t;
    return e.dispatch({
      changes: { from: o.from, insert: h },
      selection: { anchor: o.from + t.length }
    }), !0;
  }
  const s = o.from, l = o.to, a = n.doc.sliceString(s, l), d = n.doc.sliceString(Math.max(0, s - t.length), s), u = n.doc.sliceString(l, Math.min(n.doc.length, l + t.length));
  if (a.startsWith(t) && a.endsWith(t) && a.length >= t.length * 2) {
    const h = a.slice(t.length, a.length - t.length);
    return e.dispatch({
      changes: { from: s, to: l, insert: h },
      selection: { anchor: s, head: s + h.length }
    }), !0;
  }
  return d === t && u === t ? (e.dispatch({
    changes: [
      { from: s - t.length, to: s },
      { from: l, to: l + t.length }
    ],
    selection: { anchor: s - t.length, head: l - t.length }
  }), !0) : (e.dispatch({
    changes: { from: s, to: l, insert: t + a + t },
    selection: { anchor: s + t.length, head: s + t.length + a.length }
  }), !0);
}
function Be(e, t) {
  return Bu(e, (n) => {
    const o = n.replace(/^\s{0,3}#{1,6}\s+/, "");
    return t ? `${"#".repeat(t)} ${o}` : o;
  });
}
function $s(e) {
  const t = pt(e.state, (n) => /^\s*[-*+]\s+/.test(n) ? n.replace(/^(\s*)[-*+]\s+/, "$1") : n.replace(/^(\s*)/, "$1- "));
  return gt(e, t);
}
function Ss(e) {
  const t = pt(e.state, (n) => /^\s*\d{1,9}[.)]\s+/.test(n) ? n.replace(/^(\s*)\d{1,9}[.)]\s+/, "$1") : n.replace(/^(\s*)/, (o, s) => `${s}1. `));
  return gt(e, t);
}
function Cs(e) {
  const t = pt(e.state, (n) => /^\s*>\s?/.test(n) ? n.replace(/^(\s*)>\s?/, "$1") : n.replace(/^(\s*)/, "$1> "));
  return gt(e, t);
}
function Ms(e) {
  const t = pt(e.state, (n) => /^\s*[-*+]\s+\[[ xX]\]\s+/.test(n) ? n.replace(/^(\s*)[-*+]\s+\[[ xX]\]\s+/, "$1") : /^\s*[-*+]\s+/.test(n) ? n.replace(/^(\s*)([-*+])\s+/, "$1$2 [ ] ") : n.replace(/^(\s*)/, "$1- [ ] "));
  return gt(e, t);
}
function As(e) {
  const { state: t } = e, n = t.selection.main;
  if (n.empty) {
    const s = cn(t);
    return e.dispatch({
      changes: { from: s.to, insert: "\n```\n\n```" },
      selection: { anchor: s.to + 4 }
    }), !0;
  }
  const o = t.doc.sliceString(n.from, n.to);
  return o.includes(`
`) ? e.dispatch({
    changes: { from: n.from, to: n.to, insert: `\`\`\`
${o}
\`\`\`` },
    selection: { anchor: n.from + 4, head: n.from + 4 + o.length }
  }) : e.dispatch({
    changes: { from: n.from, to: n.to, insert: `\`${o}\`` },
    selection: { anchor: n.from + 1, head: n.from + 1 + o.length }
  }), !0;
}
function Ts(e) {
  const { state: t } = e, n = t.selection.main, o = t.doc.sliceString(n.from, n.to), s = `[${o}](url)`;
  return e.dispatch({
    changes: { from: n.from, to: n.to, insert: s },
    selection: { anchor: n.from + o.length + 3, head: n.from + o.length + 6 }
  }), !0;
}
function qn(e) {
  const { state: t } = e, n = t.selection.main, s = `![${t.doc.sliceString(n.from, n.to) || "图片描述"}](图片地址)`, l = n.from + 2;
  return e.dispatch({
    changes: { from: n.from, to: n.to, insert: s },
    selection: { anchor: l }
  }), !0;
}
function Xn(e) {
  const { state: t } = e, n = cn(t), o = `
| 列 1 | 列 2 | 列 3 |
| --- | --- | --- |
|  |  |  |`;
  return e.dispatch({
    changes: { from: n.to, insert: o },
    selection: { anchor: n.to + o.length }
  }), !0;
}
function Gn(e) {
  const { state: t } = e, n = cn(t);
  return e.dispatch({
    changes: { from: n.to, insert: `

---
` },
    selection: { anchor: n.to + 6 }
  }), !0;
}
function Fu(e) {
  const { state: t } = e, n = t.selection.main;
  if (!n.empty) return !1;
  const o = cn(t), s = n.head;
  if (s !== o.to) return !1;
  const l = o.text, a = /^(\s*)([-*+])\s+\[([ xX])\]\s+(.*)$/.exec(l);
  if (a) {
    if (!a[4].trim())
      return e.dispatch({
        changes: { from: o.from, to: o.to, insert: a[1] },
        selection: { anchor: o.from + a[1].length }
      }), !0;
    const _ = `
${a[1]}${a[2]} [ ] `;
    return e.dispatch({ changes: { from: s, insert: _ }, selection: { anchor: s + _.length } }), !0;
  }
  const d = /^(\s*)([-*+])\s+(.*)$/.exec(l);
  if (d) {
    if (!d[3].trim())
      return e.dispatch({
        changes: { from: o.from, to: o.to, insert: d[1] },
        selection: { anchor: o.from + d[1].length }
      }), !0;
    const _ = `
${d[1]}${d[2]} `;
    return e.dispatch({ changes: { from: s, insert: _ }, selection: { anchor: s + _.length } }), !0;
  }
  const u = /^(\s*)(\d{1,9})([.)])\s+(.*)$/.exec(l);
  if (u) {
    if (!u[4].trim())
      return e.dispatch({
        changes: { from: o.from, to: o.to, insert: u[1] },
        selection: { anchor: o.from + u[1].length }
      }), !0;
    const _ = String(Number(u[2]) + 1), p = `
${u[1]}${_}${u[3]} `;
    return e.dispatch({ changes: { from: s, insert: p }, selection: { anchor: s + p.length } }), !0;
  }
  const h = /^(\s*>\s?)(.*)$/.exec(l);
  if (h) {
    if (!h[2].trim())
      return e.dispatch({
        changes: { from: o.from, to: o.to, insert: "" },
        selection: { anchor: o.from }
      }), !0;
    const _ = `
${h[1]}`;
    return e.dispatch({ changes: { from: s, insert: _ }, selection: { anchor: s + _.length } }), !0;
  }
  return !1;
}
function Uo(e, t) {
  const n = pt(e.state, (o) => t ? o.replace(/^( {1,4}|\t)/, "") : `  ${o}`);
  return gt(e, n);
}
function Hu(e) {
  const { state: t } = e, n = t.selection.main;
  return n.empty ? n.from === 0 ? !1 : (e.dispatch({ changes: { from: n.from - 1, to: n.from } }), !0) : (e.dispatch({ changes: { from: n.from, to: n.to } }), !0);
}
function Uu(e) {
  const { state: t } = e, n = t.selection.main, o = t.doc.lineAt(n.head);
  return n.empty ? o.from === n.head ? !1 : (e.dispatch({ changes: { from: o.from, to: n.head } }), !0) : (e.dispatch({ changes: { from: n.from, to: n.to } }), !0);
}
function Ku(e) {
  const { state: t } = e, n = t.selection.main, o = t.doc.lineAt(n.head);
  return n.empty ? o.to === n.head ? !1 : (e.dispatch({ changes: { from: n.head, to: o.to } }), !0) : (e.dispatch({ changes: { from: n.from, to: n.to } }), !0);
}
function Ko(e, t) {
  const { state: n } = e, o = n.selection.main, s = n.doc.lineAt(o.head), l = o.head - s.from, a = s.number + t;
  if (a < 1 || a > n.doc.lines) return !1;
  const d = n.doc.line(a), u = Math.min(d.from + l, d.to);
  return e.dispatch({ selection: nt.cursor(u), scrollIntoView: !0 }), !0;
}
function Vu(e) {
  const { state: t } = e, n = t.selection.main, o = t.doc.lineAt(n.head);
  return e.dispatch({ selection: nt.cursor(o.from) }), !0;
}
function Wu(e) {
  const { state: t } = e, n = t.selection.main, o = t.doc.lineAt(n.head);
  return e.dispatch({ selection: nt.cursor(o.to) }), !0;
}
function qu(e) {
  return e.dispatch({ selection: nt.range(0, e.state.doc.length) }), !0;
}
function Xu(e) {
  return e.dispatch({ selection: nt.cursor(0), scrollIntoView: !0 }), !0;
}
function Gu(e) {
  const t = e.state.doc.length;
  return e.dispatch({ selection: nt.cursor(t), scrollIntoView: !0 }), !0;
}
function Yu(e) {
  return Hu(e);
}
function Zu(e) {
  const { state: t } = e, n = t.selection.main;
  return n.empty ? n.from >= t.doc.length ? !1 : (e.dispatch({ changes: { from: n.from, to: n.from + 1 } }), !0) : (e.dispatch({ changes: { from: n.from, to: n.to } }), !0);
}
const Ju = [
  { key: "ArrowDown", run: (e) => Ko(e, 1) },
  { key: "ArrowUp", run: (e) => Ko(e, -1) },
  { key: "Home", run: Vu },
  { key: "End", run: Wu },
  { key: "Mod-Home", run: Xu },
  { key: "Mod-End", run: Gu },
  { key: "Mod-a", run: qu },
  // Enter 不在这里绑定：列表续行优先，未命中时交给 CodeMirror 默认输入。
  { key: "Backspace", run: Yu },
  { key: "Delete", run: Zu },
  { key: "Mod-Backspace", run: Uu },
  { key: "Mod-Delete", run: Ku }
], Qu = Le.theme({
  "&": {
    height: "100%",
    backgroundColor: "transparent",
    color: "var(--text)",
    fontSize: "16.5px"
  },
  "&.cm-focused": { outline: "none" },
  // 注意：不能在 .cm-scroller 上用 padding 做底部留白。
  // 它是 flex 容器，padding 属于滚动区内部，会抵消 .cm-content 的拉伸高度，
  // 结果就是正文下方的空白落在滚动容器上、点击无法聚焦到编辑器。
  // 留白改由 .cm-content 的 padding-bottom 提供，那片区域就是可编辑区。
  ".cm-scroller": {
    fontFamily: "var(--serif)",
    lineHeight: "1.75",
    overflow: "auto",
    paddingTop: "var(--doc-pad-y)",
    // 不要在这里加 contain。它把布局隔离在滚动容器内部，
    // 而 CodeMirror 是虚拟滚动（滚动时动态增删行），浏览器据此算不准重绘范围，
    // 会出现「内容在、但绘制不出来」的白屏，点一下才恢复。
    // 滚动条出现/消失不改变内容宽度，减少一次重排。
    scrollbarGutter: "stable"
  },
  ".cm-content": {
    padding: "0",
    caretColor: "var(--accent)",
    width: "min(100%, var(--doc-width))",
    margin: "0 auto",
    paddingLeft: "var(--doc-pad-x)",
    paddingRight: "var(--doc-pad-x)",
    // 不要覆盖 align-self / min-height。
    // CodeMirror 的虚拟滚动用 .cm-content 的 getBoundingClientRect() 当坐标系：
    // 一旦把它 stretch 成视口高度，滚远了 rect 就整个落在视口外，
    // 内部算出 inView=false 后停止渲染行，表现为大片空白、点一下才恢复。
    // 基础样式的 align-items:flex-start + min-height:100% 才是正确状态。
    boxSizing: "border-box",
    // 底部呼吸空间，同时也是可点击的编辑区。
    paddingBottom: "38vh"
  },
  ".cm-line": {
    padding: "0",
    lineHeight: "inherit"
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftWidth: "2px",
    borderLeftColor: "var(--accent)"
  },
  // 只用原生选区：高亮范围跟随文字本身，不会铺满整行。
  ".cm-content ::selection": {
    backgroundColor: "var(--selection)"
  },
  ".cm-content::selection": {
    backgroundColor: "var(--selection)"
  },
  ".cm-selectionMatch": {
    backgroundColor: "color-mix(in srgb, var(--accent) 14%, transparent)",
    borderRadius: "2px"
  },
  ".cm-searchMatch": {
    backgroundColor: "color-mix(in srgb, var(--warning) 26%, transparent)",
    borderRadius: "2px"
  },
  ".cm-searchMatch.cm-searchMatch-selected": {
    backgroundColor: "color-mix(in srgb, var(--warning) 48%, transparent)"
  },
  ".cm-activeLine": { backgroundColor: "transparent" },
  ".cm-gutters": {
    display: "none"
  },
  ".cm-placeholder": {
    color: "var(--text-3)",
    fontStyle: "normal"
  },
  ".cm-fat-cursor": {
    background: "var(--accent)"
  },
  ".cm-panels": {
    backgroundColor: "var(--surface)",
    color: "var(--text)"
  },
  ".cm-tooltip": {
    backgroundColor: "var(--surface)",
    color: "var(--text)",
    border: "1px solid var(--sep)",
    borderRadius: "var(--radius-sm)",
    boxShadow: "var(--shadow-pop)"
  },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
    backgroundColor: "var(--accent-soft)",
    color: "var(--text)"
  },
  ".cm-diagnostic": {
    fontFamily: "var(--sans)",
    fontSize: "12.5px"
  }
}), ed = [
  { key: "Mod-b", run: bs },
  { key: "Mod-i", run: _s },
  { key: "Mod-Shift-x", run: ks },
  { key: "Mod-e", run: ws },
  { key: "Mod-Shift-h", run: xs },
  { key: "Mod-k", run: Ts },
  { key: "Mod-Shift-i", run: qn },
  { key: "Mod-Alt-1", run: (e) => Be(e, 1) },
  { key: "Mod-Alt-2", run: (e) => Be(e, 2) },
  { key: "Mod-Alt-3", run: (e) => Be(e, 3) },
  { key: "Mod-Alt-4", run: (e) => Be(e, 4) },
  { key: "Mod-Alt-5", run: (e) => Be(e, 5) },
  { key: "Mod-Alt-6", run: (e) => Be(e, 6) },
  { key: "Mod-Alt-0", run: (e) => Be(e, 0) },
  { key: "Mod-Shift-8", run: $s },
  { key: "Mod-Shift-7", run: Ss },
  { key: "Mod-Shift-9", run: Ms },
  { key: "Mod-Shift-q", run: Cs },
  { key: "Mod-Shift-k", run: As },
  { key: "Mod-Alt-t", run: Xn },
  { key: "Mod-Alt-h", run: Gn },
  { key: "Enter", run: Fu },
  { key: "Tab", run: (e) => Uo(e, !1) },
  { key: "Shift-Tab", run: (e) => Uo(e, !0) }
], td = [
  Qu,
  Le.contentAttributes.of({ spellcheck: "false", autocorrect: "off" })
];
function nd({
  doc: e,
  onChange: t,
  onSave: n,
  onBlur: o,
  onUpdate: s,
  onUndoRedo: l,
  historyRecorder: a,
  onUndo: d,
  onRedo: u,
  placeholder: h = "开始书写…",
  extraExtensions: _ = []
}) {
  return xt.create({
    doc: e,
    extensions: [
      a ? Hr(a, l) : [],
      // 不用 drawSelection：它把跨行选区画成整行宽的高亮块，
      // 与 Typora 只高亮文字本身的效果不符，这里交给浏览器原生选区。
      Ar(),
      Tr(),
      td,
      Nr.of([
        // 数组靠前的优先。Markdown 命令放在基础键位之前，
        // 这样 Enter 会先走列表续行，而不是被基础换行吃掉。
        ...ed,
        ...Ju,
        // 撤销与重做在 domEventHandlers 里处理，见下方 keydown。
        {
          key: "Mod-s",
          preventDefault: !0,
          run: () => (n && n(), !0)
        }
      ]),
      Le.lineWrapping,
      Er(h),
      Le.updateListener.of((p) => {
        p.docChanged && t && t(p.state.doc.toString()), s && s(p);
      }),
      Le.domEventHandlers({
        blur: () => {
          o && o();
        },
        keydown: (p) => {
          if (!(p.ctrlKey || p.metaKey) || p.altKey) return !1;
          const R = p.key.toLowerCase();
          return R !== "z" && R !== "y" ? !1 : (p.preventDefault(), R === "y" || p.shiftKey ? u && u() : d && d(), !0);
        }
      }),
      ..._
    ]
  });
}
function od({ parent: e, state: t }) {
  return new Le({ state: t, parent: e });
}
class sd extends on {
  constructor(t, n) {
    super(), this.url = t, this.alt = n;
  }
  eq(t) {
    return t.url === this.url && t.alt === this.alt;
  }
  toDOM(t) {
    const n = document.createElement("span");
    n.className = "cm-image-widget", n.contentEditable = "false", n.title = this.alt || this.url;
    const o = document.createElement("img");
    return o.src = this.url, o.alt = this.alt, o.loading = "lazy", o.draggable = !1, o.addEventListener("error", () => {
      n.classList.add("is-broken"), n.textContent = `图片无法加载：${this.alt || this.url}`;
    }), n.appendChild(o), n.addEventListener("mousedown", (s) => {
      s.preventDefault(), t.dispatch({ selection: { anchor: t.posAtDOM(n) } }), t.focus();
    }), n;
  }
  ignoreEvent() {
    return !0;
  }
}
class rd extends on {
  constructor(t, n) {
    super(), this.checked = t, this.start = n;
  }
  eq(t) {
    return t.checked === this.checked && t.start === this.start;
  }
  toDOM(t) {
    const n = document.createElement("span");
    return n.className = `cm-task-checkbox${this.checked ? " is-checked" : ""}`, n.setAttribute("role", "checkbox"), n.setAttribute("aria-checked", String(this.checked)), n.title = this.checked ? "标记为未完成" : "标记为已完成", n.addEventListener("mousedown", (o) => {
      o.preventDefault(), o.stopPropagation();
      const s = this.start;
      t.dispatch({ changes: { from: s, to: s + 3, insert: this.checked ? "[ ]" : "[x]" } }), t.focus();
    }), n;
  }
  ignoreEvent(t) {
    return t.type !== "mousedown";
  }
}
class ld extends on {
  constructor(t) {
    super(), this.level = t;
  }
  eq(t) {
    return t.level === this.level;
  }
  toDOM() {
    const t = document.createElement("span");
    return t.className = "cm-list-dot", t.textContent = this.level === 0 ? "•" : "◦", t.setAttribute("aria-hidden", "true"), t;
  }
  ignoreEvent() {
    return !0;
  }
}
const Dn = /* @__PURE__ */ new Map();
function id(e) {
  return Dn.has(e) || Dn.set(e, $e.mark({ class: e })), Dn.get(e);
}
const Ns = /^\s{0,3}(`{3,}|~{3,})\s*([^`\s]*)\s*$/, ad = /(`+)([^`\n]*?)\1/g, cd = /!\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, ud = /!?\[([^\]\n]+)\]\(([^)\n]+)\)/g, dd = /~~([^~\n]+)~~/g, fd = /==([^=\n]+)==/g, hd = /\*\*([^*\n]+)\*\*|__([^_\n]+)__/g, md = /(^|[^*_`\w])([*_])([^*_`\n]+)\2(?!\2)/g;
function Qe(e) {
  return e.lastIndex = 0, e;
}
const pd = 0, Es = 1, Ds = 2, Os = 3, Ls = Qo.define({
  create(e) {
    return Vo(e.doc);
  },
  update(e, t) {
    return t.docChanged ? Vo(t.state.doc) : e;
  }
});
function Vo(e) {
  const t = e.lines, n = new Uint8Array(t);
  let o = null;
  for (let s = 1; s <= t; s += 1) {
    const l = e.line(s).text, a = Ns.exec(l);
    if (o) {
      a && a[1][0] === o.char && a[1].length >= o.length ? (n[s - 1] = Os, o = null) : n[s - 1] = Ds;
      continue;
    }
    a && (o = { char: a[1][0], length: a[1].length }, n[s - 1] = Es);
  }
  return n;
}
function gd(e) {
  return e.doc.lineAt(e.selection.main.head).number;
}
function Wo(e) {
  const { state: t } = e, n = t.doc, o = e.visibleRanges;
  if (!o.length) return $e.none;
  const s = gd(t), l = [], a = (S, z) => {
    l.push($e.line({ class: z }).range(S));
  }, d = (S, z, $) => {
    S < z && l.push(id($).range(S, z));
  }, u = (S, z) => {
    d(S, z, "cm-hide-syntax");
  };
  let h = !1, _ = 0;
  const p = t.field(Ls), R = o[0], V = n.lineAt(Math.max(0, R.from)).number, ne = o[o.length - 1], K = n.lineAt(Math.min(n.length, ne.to)).number;
  for (let S = V; S <= K; S += 1) {
    if (S <= _) continue;
    const z = n.line(S), $ = z.text, W = z.from, Z = S === s;
    h = Z;
    const M = p[S - 1] ?? pd;
    if (M === Os) {
      a(W, "cm-codeblock-line cm-codeblock-end"), u(W, z.to);
      continue;
    }
    if (M === Ds) {
      a(W, "cm-codeblock-line cm-codeblock-middle");
      continue;
    }
    if (M === Es) {
      a(W, "cm-codeblock-line cm-codeblock-start");
      const F = Ns.exec($);
      if (F) {
        const re = W + F[1].length;
        u(W, re), F[2] && d(re, z.to, "cm-code-lang");
      }
      continue;
    }
    if (!$.trim()) continue;
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test($)) {
      a(W, "cm-hr-line"), u(W, z.to);
      continue;
    }
    const A = /^\s{0,3}(#{1,6})(\s+)/.exec($);
    if (A) {
      const F = A[1].length;
      a(W, `cm-h${F}${F === 1 ? " cm-h1-line" : ""}`), u(W, W + A[0].length), P(z, W + A[0].length);
      continue;
    }
    let w = 0;
    const E = /^\s{0,3}((?:>\s?)+)/.exec($);
    E && (a(W, "cm-quote-line"), w = E[0].length, u(W, W + E[1].length));
    const L = $.slice(w), T = /^(\s*)([-*+])\s+/.exec(L), k = /^(\s*)(\d{1,9}[.)])\s+/.exec(L), N = T || k;
    if (N) {
      a(W, "cm-list-line");
      const F = W + w + N[1].length, re = F + N[2].length;
      k ? d(F, re, "cm-list-number") : Z ? d(F, re, "cm-list-bullet") : l.push($e.replace({ widget: new ld(N[1].length) }).range(F, re)), w += N[0].length;
      const ce = /^\[([ xX])\]\s+/.exec($.slice(w));
      if (ce) {
        const le = W + w, C = ce[1].toLowerCase() === "x";
        Z ? d(le, le + 3, "cm-md-mark") : (l.push(
          $e.replace({ widget: new rd(C, le) }).range(le, le + 3)
        ), C && a(W, "cm-task-done")), w += ce[0].length;
      }
    }
    if (/^\s{0,3}\|.*\|\s*$/.test($)) {
      const F = wu(n, S);
      if (F) {
        const ce = Math.max(F.alignments.length, 1);
        for (let le = 0; le < F.lineCount; le += 1) {
          const C = n.line(S + le), q = le === 1, x = ["cm-tr"];
          le === 0 && x.push("cm-tr-first", "cm-tr-head"), q && x.push("cm-tr-sep"), le === F.lineCount - 1 && x.push("cm-tr-last");
          const D = q ? [] : F.rows[le === 0 ? 0 : le - 1];
          l.push($e.line({ class: "cm-table-rendered" }).range(C.from)), l.push(
            $e.replace({
              widget: new ku({
                cells: D,
                alignments: F.alignments,
                columnCount: ce,
                isSeparator: q,
                className: x.join(" "),
                from: C.from,
                to: C.to,
                // 整张表的首行位置，供右键菜单的行列操作定位。
                tableFrom: W
              })
            }).range(C.from, C.to)
          );
        }
        _ = S + F.lineCount - 1;
        continue;
      }
      if (tt($))
        a(W, "cm-table-line cm-table-separator");
      else {
        const ce = S < n.lines ? n.line(S + 1) : null, le = ce && tt(ce.text);
        a(W, `cm-table-line${le ? " cm-table-header" : ""}`);
        for (let C = W; C < z.to; C += 1)
          t.doc.sliceString(C, C + 1) === "|" && d(C, C + 1, "cm-table-pipe");
      }
      P(z, w);
      continue;
    }
    P(z, w);
  }
  function P(S, z) {
    const $ = S.from + z, W = S.to;
    if ($ >= W) return;
    const Z = t.doc.sliceString($, W), M = qo(), A = qo(), w = (x, D) => M.overlaps(x, D), E = (x, D, ee) => {
      const oe = $ + x, _e = $ + D;
      oe >= _e || w(oe, _e) || (M.add(oe, _e), d(oe, _e, ee));
    }, L = (x, D) => {
      const ee = $ + x, oe = $ + D;
      ee >= oe || w(ee, oe) || (M.add(ee, oe), u(ee, oe));
    }, T = Qe(ad);
    let k;
    for (; k = T.exec(Z); ) {
      const x = k.index, D = x + k[0].length, ee = $ + x, oe = $ + D;
      A.add(x, D), M.add(ee, oe), k[1].length === 1 && (d(ee + 1, oe - 1, "cm-inline-code"), u(ee, ee + 1), u(oe - 1, oe));
    }
    const N = (x, D) => A.overlaps(x, D), F = Qe(cd);
    for (; k = F.exec(Z); ) {
      const x = k.index, D = x + k[0].length;
      if (N(x, D) || h) continue;
      const ee = $ + x, oe = $ + D;
      M.add(ee, oe), l.push(
        $e.replace({ widget: new sd(k[2], k[1]) }).range(ee, oe)
      );
    }
    const re = Qe(ud);
    for (; k = re.exec(Z); ) {
      const x = k.index, D = x + k[0].length;
      if (N(x, D) || w($ + x, $ + D)) continue;
      const ee = x + (k[0][0] === "!" ? 2 : 1), oe = ee + k[1].length;
      E(ee, oe, "cm-link-text"), L(x, ee), L(oe, D);
    }
    const ce = Qe(dd);
    for (; k = ce.exec(Z); ) {
      const x = k.index, D = x + k[0].length;
      N(x, D) || (E(x + 2, D - 2, "cm-strike"), L(x, x + 2), L(D - 2, D));
    }
    const le = Qe(fd);
    for (; k = le.exec(Z); ) {
      const x = k.index, D = x + k[0].length;
      N(x, D) || (E(x + 2, D - 2, "cm-highlight"), L(x, x + 2), L(D - 2, D));
    }
    const C = Qe(hd);
    for (; k = C.exec(Z); ) {
      const x = k.index, D = x + k[0].length;
      N(x, D) || (E(x + 2, D - 2, "cm-strong"), L(x, x + 2), L(D - 2, D));
    }
    const q = Qe(md);
    for (; k = q.exec(Z); ) {
      const x = k.index + k[1].length, D = x + k[3].length + 2;
      N(x, D) || (E(x + 1, D - 1, "cm-em"), L(x, x + 1), L(D - 1, D));
    }
  }
  return l.sort((S, z) => S.from - z.from || S.value.startSide - z.value.startSide), $e.set(l, !1);
}
function qo() {
  const e = [], t = (n) => {
    let o = 0, s = e.length;
    for (; o < s; ) {
      const l = o + s >> 1;
      e[l].to <= n ? o = l + 1 : s = l;
    }
    return o;
  };
  return {
    /** 是否与已有区间重叠。 */
    overlaps(n, o) {
      let s = t(n);
      for (; s < e.length && e[s].from < o; ) return !0;
      return !1;
    },
    /** 插入一个区间（调用方已确认不重叠）。 */
    add(n, o) {
      const s = t(n);
      e.splice(s, 0, { from: n, to: o });
    },
    /** 当前区间数量，供调试。 */
    get size() {
      return e.length;
    }
  };
}
const vd = es.fromClass(
  class {
    constructor(e) {
      this.decorations = Wo(e);
    }
    update(e) {
      (e.docChanged || e.selectionSet || e.viewportChanged || e.focusChanged) && (this.decorations = Wo(e.view));
    }
  },
  {
    decorations: (e) => e.decorations
  }
), On = [Ls, vd];
function Pe(e) {
  if (!e) return "";
  const t = String(e).replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}
function Xo(e) {
  if (!e) return "";
  const t = String(e).replace(/\\/g, "/"), n = t.lastIndexOf("/");
  return n <= 0 ? t : t.slice(0, n);
}
function Go(e) {
  const t = Pe(e), n = t.lastIndexOf(".");
  return n > 0 ? t.slice(n).toLowerCase() : "";
}
function Xt(e, t) {
  if (!e) return t;
  const n = e.includes("\\") ? "\\" : "/";
  return `${e.replace(/[\\/]+$/, "")}${n}${t}`;
}
function Gt(e) {
  return /^[a-zA-Z]:[\\/]/.test(e) || String(e).startsWith("/") || String(e).startsWith("\\\\");
}
function yd(e) {
  const t = new Uint8Array(e);
  return t.length >= 2 && t[0] === 255 && t[1] === 254 ? { text: new TextDecoder("utf-16le").decode(t.subarray(2)), encoding: "utf-16le" } : t.length >= 2 && t[0] === 254 && t[1] === 255 ? { text: new TextDecoder("utf-16be").decode(t.subarray(2)), encoding: "utf-16be" } : t.length >= 3 && t[0] === 239 && t[1] === 187 && t[2] === 191 ? { text: new TextDecoder("utf-8").decode(t.subarray(3)), encoding: "utf-8-bom" } : { text: new TextDecoder("utf-8").decode(t), encoding: "utf-8" };
}
function bd(e, t) {
  if (t === "utf-16le") {
    new TextEncoder().encode(e);
    const o = e.length, s = new ArrayBuffer(o * 2), l = new DataView(s);
    for (let a = 0; a < o; a += 1)
      l.setUint16(a * 2, e.charCodeAt(a), !0);
    return s;
  }
  if (t === "utf-16be") {
    const o = e.length, s = new ArrayBuffer(o * 2), l = new DataView(s);
    for (let a = 0; a < o; a += 1)
      l.setUint16(a * 2, e.charCodeAt(a), !1);
    return s;
  }
  const n = new TextEncoder().encode(e);
  if (t === "utf-8-bom") {
    const o = new Uint8Array(n.length + 3);
    return o.set([239, 187, 191], 0), o.set(n, 3), o.buffer;
  }
  return n.buffer;
}
async function Yo(e, t) {
  var _;
  if (!((_ = e == null ? void 0 : e.file) != null && _.read)) return { ok: !1, code: "NOT_SUPPORTED", message: "宿主不支持读取文件" };
  const n = [];
  let o = 0, s = 0;
  for (; ; ) {
    const p = await e.file.read({ path: t, offset: o, length: 8388608 });
    if (!(p != null && p.ok))
      return { ok: !1, code: (p == null ? void 0 : p.code) || "failed", message: (p == null ? void 0 : p.message) || "读取失败" };
    s = p.size ?? s;
    const R = p.data;
    if (R && R.byteLength && (n.push(new Uint8Array(R)), o += R.byteLength), p.eof || !R || !R.byteLength) break;
  }
  const l = n.reduce((p, R) => p + R.byteLength, 0), a = new Uint8Array(l);
  let d = 0;
  for (const p of n)
    a.set(p, d), d += p.byteLength;
  const { text: u, encoding: h } = yd(a.buffer);
  return { ok: !0, text: u, encoding: h, size: s || l };
}
async function _d(e, t, n, o = "utf-8") {
  var a;
  if (!((a = e == null ? void 0 : e.file) != null && a.write)) return { ok: !1, code: "NOT_SUPPORTED", message: "宿主不支持写入文件" };
  const s = bd(n, o), l = await e.file.write({ path: t, data: s, mimeType: "text/markdown" });
  return {
    ok: !!(l != null && l.ok),
    path: (l == null ? void 0 : l.path) || t,
    code: l == null ? void 0 : l.code,
    message: l == null ? void 0 : l.message
  };
}
async function Ln(e, t) {
  var n;
  if (!((n = e == null ? void 0 : e.file) != null && n.grant)) return { ok: !1, granted: [], rejected: t.map((o) => ({ path: o, reason: "not-supported" })) };
  try {
    const o = await e.file.grant(t);
    return o && typeof o == "object" ? o : { ok: !1, granted: [], rejected: t.map((s) => ({ path: s, reason: "invalid" })) };
  } catch {
    return { ok: !1, granted: [], rejected: t.map((o) => ({ path: o, reason: "failed" })) };
  }
}
function Yt(e, t) {
  return {
    "not-granted": "当前会话未获得该文件的读写授权",
    invalid: "路径无效，必须是绝对路径",
    ENOENT: "文件不存在",
    EISDIR: "目标是一个目录",
    EACCES: "没有访问权限",
    EPERM: "系统拒绝了该操作",
    EBUSY: "文件正被其他程序占用",
    EFBIG: "文件超过单次写入上限",
    NOT_SUPPORTED: "宿主版本不支持该操作",
    INTERNAL: "宿主内部错误",
    failed: "操作系统拒绝了写入"
  }[e] || t || "操作失败";
}
const Zn = "tzmd_drafts", Is = "tzmd_settings", kd = 8;
function Lt(e) {
  const t = (e == null ? void 0 : e.db) && typeof e.db.get == "function", n = (e == null ? void 0 : e.dbStorage) && typeof e.dbStorage.getItem == "function";
  function o(l) {
    try {
      if (t) return e.db.get(l);
      if (n) {
        const a = e.dbStorage.getItem(l);
        return a ? JSON.parse(a) : null;
      }
      if (typeof localStorage < "u") {
        const a = localStorage.getItem(l);
        return a ? JSON.parse(a) : null;
      }
    } catch {
      return null;
    }
    return null;
  }
  function s(l, a) {
    try {
      if (t) return !!e.db.put(l, a);
      const d = JSON.stringify(a);
      if (n)
        return e.dbStorage.setItem(l, d), !0;
      if (typeof localStorage < "u")
        return localStorage.setItem(l, d), !0;
    } catch {
      return !1;
    }
    return !1;
  }
  return { read: o, write: s };
}
function Jn(e) {
  const t = Lt(e).read(Zn);
  return t && typeof t == "object" && !Array.isArray(t) ? t : {};
}
function wd(e, t, n) {
  var a;
  const o = Jn(e), s = t || "";
  !((a = n == null ? void 0 : n.text) != null && a.trim()) && !t ? delete o[s] : o[s] = {
    text: n.text ?? "",
    savedAt: Date.now(),
    path: n.path || "",
    title: n.title || "",
    // Notion 页面关联：恢复草稿后要能继续保存回原页面。
    notion: n.notion || null
  };
  const l = Object.entries(o).sort((d, u) => {
    var h, _;
    return (((h = u[1]) == null ? void 0 : h.savedAt) || 0) - (((_ = d[1]) == null ? void 0 : _.savedAt) || 0);
  }).slice(0, kd);
  Lt(e).write(Zn, Object.fromEntries(l));
}
function xd(e) {
  return e ? `notion:${e}` : "";
}
function Zt(e, t) {
  const n = Jn(e);
  delete n[t || ""], Lt(e).write(Zn, n);
}
function $d(e) {
  const t = Jn(e), n = Object.entries(t).sort(
    (l, a) => {
      var d, u;
      return (((d = a[1]) == null ? void 0 : d.savedAt) || 0) - (((u = l[1]) == null ? void 0 : u.savedAt) || 0);
    }
  );
  if (!n.length) return null;
  const [o, s] = n[0];
  return { key: o, ...s };
}
function Sd(e, t) {
  const o = Lt(e).read(Is);
  if (!o || typeof o != "object") return { ...t };
  const s = { ...t };
  for (const l of Object.keys(t))
    o[l] !== void 0 && (s[l] = o[l]);
  return s;
}
function Zo(e, t) {
  return Lt(e).write(Is, t);
}
function Qn(e) {
  const t = String(e || "").split(`
`), n = [];
  let o = null;
  for (let s = 0; s < t.length; s += 1) {
    const l = t[s], a = /^\s{0,3}(`{3,}|~{3,})/.exec(l);
    if (o) {
      a && a[1][0] === o.char && a[1].length >= o.length && (o = null);
      continue;
    }
    if (a) {
      o = { char: a[1][0], length: a[1].length };
      continue;
    }
    const d = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(l);
    if (d) {
      const u = d[2].replace(/\s+#+\s*$/, "").trim();
      if (!u) continue;
      n.push({
        level: d[1].length,
        text: u,
        line: s,
        from: t.slice(0, s).reduce((h, _) => h + _.length + 1, 0)
      });
    }
  }
  return n;
}
function Cd(e, t) {
  let n = -1;
  for (let o = 0; o < e.length && e[o].line <= t; o += 1)
    n = o;
  return n;
}
function ct(e, t = "未命名") {
  const n = Qn(e);
  return n.length && (n.find((s) => s.level === 1) || n[0]).text.slice(0, 80) || t;
}
function Md(e, t) {
  const n = String(e ?? ""), o = String(t ?? "").replace(/\s+/g, " ").trim(), s = Qn(n).find((R) => R.level === 1);
  if (!s) {
    const R = n.replace(/^\n+/, ""), V = `# ${o}`;
    return { text: (R ? `${V}

` : `${V}
`) + R, from: 0, to: V.length, inserted: !0 };
  }
  const l = s.from, a = n.indexOf(`
`, l), d = a === -1 ? n.length : a, u = n.slice(l, d), h = /\s+#+\s*$/.exec(u), _ = h ? h[0] : "", p = `# ${o}${_}`;
  return {
    text: n.slice(0, l) + p + n.slice(d),
    from: l,
    to: l + p.length,
    inserted: !1
  };
}
function Ad(e, t) {
  const n = e.pos;
  if (e.src.charCodeAt(n) !== 61 || e.src.charCodeAt(n + 1) !== 61) return !1;
  const o = e.src.indexOf("==", n + 2);
  if (o < 0) return !1;
  const s = e.src.slice(n + 2, o);
  if (!s || s.includes(`
`)) return !1;
  if (!t) {
    const l = e.push("mark_open", "mark", 1);
    l.markup = "==";
    const a = e.push("text", "", 0);
    a.content = s;
    const d = e.push("mark_close", "mark", -1);
    d.markup = "==";
  }
  return e.pos = o + 2, !0;
}
function Td(e) {
  e.inline.ruler.before("emphasis", "mark", Ad), e.core.ruler.after("inline", "task_list", (t) => {
    var s;
    const n = t.tokens, o = [];
    for (let l = 0; l < n.length; l += 1) {
      const a = n[l];
      if (a.type === "list_item_open" ? o.push(a) : a.type === "list_item_close" && o.pop(), a.type !== "inline") continue;
      const d = /^\[([ xX])\]\s+/.exec(a.content);
      if (!d) continue;
      const u = o[o.length - 1];
      if (!u) continue;
      const h = d[1].toLowerCase() === "x";
      if (a.content = a.content.slice(d[0].length), (s = a.children) != null && s.length) {
        const p = a.children[0];
        p.type === "text" && (p.content = p.content.replace(/^\[([ xX])\]\s+/, ""));
      }
      u.attrJoin("class", "task-list-item"), u.meta = { ...u.meta || {}, task: h ? "checked" : "unchecked" };
      const _ = new t.Token("html_inline", "", 0);
      _.content = `<input type="checkbox" class="task-checkbox"${h ? " checked" : ""} disabled>`, a.children.unshift(_);
    }
    return !0;
  }), e.renderer.rules.list_item_open = (t, n, o, s, l) => {
    var u;
    const a = t[n], d = (u = a.meta) == null ? void 0 : u.task;
    return d && a.attrJoin("class", d === "checked" ? "is-checked" : "is-unchecked"), l.renderToken(t, n, o);
  };
}
const vt = new Dr({
  html: !1,
  linkify: !0,
  typographer: !1,
  breaks: !1,
  highlight(e, t) {
    return `<pre class="hljs"><code>${Or(e, t)}</code></pre>`;
  }
});
Td(vt);
const Nd = vt.renderer.rules.link_open || ((e, t, n, o, s) => s.renderToken(e, t, n));
vt.renderer.rules.link_open = (e, t, n, o, s) => (e[t].attrSet("target", "_blank"), e[t].attrSet("rel", "noreferrer noopener"), Nd(e, t, n, o, s));
vt.renderer.rules.table_open = (e, t, n, o, s) => `<div class="table-wrap">${s.renderToken(e, t, n)}`;
vt.renderer.rules.table_close = (e, t, n, o, s) => `${s.renderToken(e, t, n)}</div>`;
function Rs(e) {
  return vt.render(e || "");
}
function Ed(e) {
  const t = e || "", n = t ? t.split(`
`).length : 0, o = t.replace(/\s/g, "").length, s = (t.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length, l = (t.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  return { lines: n, characters: o, words: s + l };
}
function Dd(e, t = "文档") {
  const n = Rs(e);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${Lr(t || "文档")}</title>
<style>
:root { color-scheme: light dark; }
body {
  margin: 0;
  background: #ffffff;
  color: #23272f;
  font-family: "Iowan Old Style", Georgia, "Songti SC", "Noto Serif SC", "SimSun", serif;
  font-size: 17px;
  line-height: 1.75;
}
main { max-width: 760px; margin: 0 auto; padding: 48px 28px 96px; }
h1, h2, h3, h4, h5, h6 { font-weight: 700; line-height: 1.35; margin: 1.4em 0 0.6em; }
h1 { font-size: 2em; border-bottom: 1px solid #ececea; padding-bottom: 0.22em; }
h2 { font-size: 1.55em; }
h3 { font-size: 1.28em; }
p { margin: 1em 0; }
a { color: #2f6feb; text-decoration: underline; text-underline-offset: 2px; }
blockquote { margin: 1.2em 0; padding-left: 1em; border-left: 3px solid #e2e2df; color: #5c6370; }
code { font-family: "SFMono-Regular", Consolas, monospace; font-size: 0.88em; background: #f0f0ee; border-radius: 4px; padding: 0.12em 0.3em; }
pre.hljs { background: #f0f0ee; border-radius: 8px; padding: 14px 16px; overflow: auto; }
pre.hljs code { background: none; padding: 0; font-size: 0.9em; }
img { max-width: 100%; border-radius: 6px; }
hr { border: none; border-top: 1px solid #e2e2df; margin: 2em 0; }
table { border-collapse: collapse; width: 100%; margin: 1.2em 0; font-family: -apple-system, "Segoe UI", "PingFang SC", sans-serif; font-size: 0.94em; }
th, td { border: 1px solid #e2e2df; padding: 8px 12px; text-align: left; }
th { background: #fbfbfa; font-weight: 650; }
.table-wrap { overflow-x: auto; }
input[type="checkbox"] { margin-right: 0.45em; }
ul, ol { padding-left: 1.6em; }
li { margin: 0.25em 0; }
@media (prefers-color-scheme: dark) {
  body { background: #1b1c1e; color: #e6e7ea; }
  h1 { border-color: #2c2e32; }
  a { color: #6ba6ff; }
  blockquote { border-color: #35373c; color: #a8adb7; }
  code, pre.hljs { background: #232427; }
  hr, th, td { border-color: #35373c; }
  th { background: #26272b; }
  .hljs-keyword { color: #c678dd; }
  .hljs-string { color: #98c379; }
  .hljs-number { color: #d19a66; }
  .hljs-comment { color: #7c828e; font-style: italic; }
  .hljs-title, .hljs-function { color: #61afef; }
  .hljs-tag { color: #e06c75; }
  .hljs-attr { color: #d19a66; }
}
</style>
</head>
<body>
<main>
${n}
</main>
</body>
</html>`;
}
const Jo = `# Markdown 编辑器

这是一个 Typora 风格的所见即所得编辑器。输入 Markdown 语法，排版会即时呈现；**语法标记只在光标所在行显示**，其余位置保持阅读状态。

## 行内格式

支持 **加粗**、*斜体*、~~删除线~~、==高亮== 与 \`行内代码\`，也支持中文与 English 混排，以及自动链接 https://toolzen.top。

链接写法与普通 Markdown 一致：[ToolZen 文档](https://docs.toolzen.top/)。

## 列表

- 无序列表项
- 嵌套：
  - 第二层
  - 另一项
- 第三项

1. 有序列表
2. 第二项
3. 第三项

- [x] 已经完成的任务
- [ ] 尚未完成的任务
- [ ] 点击方框即可切换状态

## 引用

> 引用块会保留左侧竖线。
>
> 也可以包含 **行内格式**。

## 代码

行内代码 \`const answer = 42\` 会自动着色。

\`\`\`js
function greet(name) {
  // 代码块整行着色
  return \`你好，\${name}\`
}

greet('世界')
\`\`\`

## 表格

| 功能 | 快捷键 | 说明 |
| --- | --- | --- |
| 加粗 | Ctrl+B | 包裹选区 |
| 链接 | Ctrl+K | 插入链接 |
| 代码块 | Ctrl+Shift+K | 插入围栏 |
| 查找 | Ctrl+F | 搜索全文 |

## 分隔线与图片

---

图片语法会被渲染为实际图片（本地路径与网络地址都支持）：

![ToolZen](https://toolzen.top/favicon.ico)

## 快捷键速查

- \`Ctrl+N\` 新建，\`Ctrl+O\` 打开，\`Ctrl+S\` 保存
- \`Ctrl+Shift+S\` 另存为，\`Ctrl+F\` 查找，\`Ctrl+H\` 替换
- \`Ctrl+Shift+P\` 在预览与编辑之间切换
- \`Ctrl+Alt+1\` 到 \`Ctrl+Alt+6\` 设置标题级别

> 提示：把 Markdown 文件直接拖进窗口即可打开；粘贴图片时会自动保存到文档同目录的 \`assets\` 文件夹。
`, Od = ["markdown", "md", "编辑器", "markdown编辑器", "md编辑器", "markdown editor", "写markdown", "笔记"], Ld = { class: "tzmd__body" }, Id = {
  key: 0,
  class: "tzmd__busy",
  "aria-busy": "true",
  role: "status"
}, Rd = { class: "tzmd__busy-card" }, zd = { class: "tzmd__busy-text" }, Pd = { class: "tzmd__editor-wrap" }, jd = ["innerHTML"], Bd = {
  key: 0,
  class: "tzmd__error"
}, Fd = { class: "tzmd__error-main" }, Hd = {
  key: 0,
  class: "tzmd__error-detail"
}, Ud = {
  key: 1,
  class: "tzmd__loading"
}, Kd = {
  key: 2,
  class: "tzmd__drop"
}, Vd = {
  key: 5,
  class: "tzmd__saving"
}, In = "tzmd-detach:", Wd = /* @__PURE__ */ Object.assign({ name: "ToolZenMarkdown" }, {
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
  setup(e) {
    const t = e, n = {
      fontSize: 16.5,
      contentWidth: 780,
      autoDraft: !0,
      focusMode: !1,
      showLineMarker: !0
    }, o = [
      { name: "Markdown", extensions: ["md", "markdown", "mdown", "mkd", "mdx", "txt"] },
      { name: "所有文件", extensions: ["*"] }
    ];
    function s(r, i) {
      const f = {};
      if (!r || typeof r != "object") return f;
      for (const g of Object.keys(i)) {
        const y = r[g];
        y != null && typeof y == typeof i[g] && (f[g] = y);
      }
      return f;
    }
    const l = Mn(
      // manifest.config 作为默认值，用户改动过的偏好再覆盖它。
      Sd(t.api, {
        ...n,
        ...s(t.config, n)
      })
    ), a = I(!1), d = I("wysiwyg"), u = I(!0), h = I(l.focusMode), _ = I(!1), p = I(!1), R = I(0), V = I(0), ne = I(!1), K = I("未命名"), P = I(""), S = I("utf-8"), z = I("LF"), $ = I(!1), W = I(!1), Z = I(!1), M = I(null), A = I(null), w = I(!1), E = I(!1), L = I(!1), T = I(null), k = I(null), N = Ir(null), F = I(""), re = I(null), ce = Mn({ line: 1, column: 1 }), le = I(null), C = I(!1), q = I(!1), x = I([]), D = I(""), ee = I([]), oe = I(null), _e = I(!1), Ve = I(""), ve = I(!1), pe = I(""), Ee = I([]), ae = I(null), yt = I(!1), Me = I(!1), ot = I(""), B = I(null);
    let O = 0;
    const ue = Mn({
      visible: !1,
      x: 0,
      y: 0,
      inTable: !1,
      hasSelection: !1,
      readonly: !1,
      canPaste: !0
    }), xe = new Ao(), Ae = new Ao(), ye = Fr(), st = se(() => Qn(F.value)), J = se(() => st.value.length ? Cd(st.value, ce.line - 1) : -1), Ge = se(() => Ed(F.value)), Ye = se(
      () => d.value === "preview" || d.value === "split" ? Rs(F.value) : ""
    ), zs = se(
      () => !F.value.trim() && d.value === "wysiwyg" && !Z.value && !un.value
    ), un = I(!1), eo = se(() => d.value !== "preview"), De = se(() => {
      if (P.value) {
        const r = Pe(P.value);
        return r.replace(/\.(md|markdown|mdown|mkd|mdx|txt)$/i, "") || r;
      }
      return K.value;
    });
    se(() => !!t.api);
    let It = null, dn = null, fn = null;
    const We = [];
    function hn() {
      const r = T.value;
      r && (r.style.setProperty("--doc-width", `${l.contentWidth}px`), r.style.setProperty("--doc-font-size", `${l.fontSize}px`));
    }
    function Ps() {
      var i;
      const r = t.api;
      if (r && typeof r.isDarkColors == "function")
        try {
          a.value = !!r.isDarkColors();
          return;
        } catch {
        }
      a.value = !!((i = window.matchMedia) != null && i.call(window, "(prefers-color-scheme: dark)").matches);
    }
    let Re = null;
    function js() {
      var i;
      if (!window.matchMedia) return;
      Re = window.matchMedia("(prefers-color-scheme: dark)");
      const r = (f) => {
        var g;
        (g = t.api) != null && g.isDarkColors || (a.value = f.matches);
      };
      (i = Re.addEventListener) == null || i.call(Re, "change", r), We.push(() => {
        var f;
        return (f = Re == null ? void 0 : Re.removeEventListener) == null ? void 0 : f.call(Re, "change", r);
      });
    }
    function X(r, i = "info", f = 2400) {
      A.value = { message: r, type: i }, clearTimeout(dn), dn = setTimeout(() => {
        A.value = null;
      }, f);
    }
    function rt(r, i = "") {
      M.value = { message: r, detail: i }, clearTimeout(fn), fn = setTimeout(() => {
        M.value = null;
      }, 9e3);
    }
    function to() {
      l.autoDraft && (clearTimeout(It), It = setTimeout(lt, 2500));
    }
    function Ze() {
      var r;
      return (r = ae.value) != null && r.id ? xd(ae.value.id) : P.value;
    }
    function lt() {
      l.autoDraft && (clearTimeout(It), !(!F.value.trim() && !Ze()) && wd(t.api, Ze(), {
        text: F.value,
        path: P.value,
        title: De.value,
        notion: ae.value ? { ...ae.value } : null
      }));
    }
    function Rt(r) {
      r && (w.value = ye.canUndo(), E.value = ye.canRedo());
    }
    function no() {
      const r = N.value;
      if (!r) return;
      const i = r.state.selection.main.head, f = r.state.doc.lineAt(i);
      ce.line = f.number, ce.column = i - f.from + 1;
    }
    function Bs(r) {
      if (F.value = r, $.value = !0, r.trim() && (un.value = !0), !P.value && !ae.value) {
        const i = ct(r, "未命名");
        i !== K.value && (K.value = i);
      }
      to(), ke();
    }
    function ke() {
      var f;
      if (!((f = t.api) != null && f.setSubtitle)) return;
      const r = P.value ? Pe(P.value) : De.value, i = $.value ? " •" : "";
      try {
        t.api.setSubtitle(`${r}${i}`.slice(0, 40));
      } catch {
      }
    }
    function oo(r) {
      return nd({
        doc: r,
        onChange: Bs,
        onSave: () => vn(),
        onBlur: () => lt(),
        placeholder: "输入 Markdown，开始书写…",
        historyRecorder: ye,
        onUndo: io,
        onRedo: ao,
        onUndoRedo: (i, f) => {
          w.value = i, E.value = f;
        },
        extraExtensions: [
          Jt,
          qr,
          xe.of(d.value === "wysiwyg" && l.showLineMarker ? On : []),
          Ae.of(xt.readOnly.of(d.value === "preview"))
        ],
        onUpdate: (i) => {
          i.selectionSet && no(), (i.docChanged || i.selectionSet) && Rt(i.view);
        }
      });
    }
    function zt() {
      if (!k.value) return;
      const r = oo(F.value), i = od({ parent: k.value, state: r });
      N.value = i, no(), Rt(i), i.focus();
    }
    function mn(r) {
      if (d.value === r) return;
      d.value = r, lt();
      const i = N.value;
      i && i.dispatch({
        effects: [
          xe.reconfigure(
            r === "wysiwyg" && l.showLineMarker ? On : []
          ),
          Ae.reconfigure(xt.readOnly.of(r === "preview" || Me.value))
        ]
      }), me(() => {
        var f;
        r === "split" && Cn(), r !== "preview" && ((f = N.value) == null || f.focus());
      });
    }
    const Fs = se(() => d.value !== "preview");
    function Hs(r) {
      Object.assign(l, r), Zo(t.api, { ...l }), hn(), h.value = l.focusMode;
      const i = N.value;
      i && i.dispatch({
        effects: xe.reconfigure(
          d.value === "wysiwyg" && l.showLineMarker ? On : []
        )
      });
    }
    function Us() {
      u.value = !u.value;
    }
    function so() {
      h.value = !h.value, l.focusMode = h.value, Zo(t.api, { ...l });
    }
    function Ks() {
      var r;
      (r = t.api) != null && r.onThemeChange ? X("主题由客户端设置控制，已跟随系统显示", "info") : a.value = !a.value;
    }
    function ro(r) {
      const i = N.value;
      if (!i) return;
      if (d.value === "preview") {
        d.value = "wysiwyg", me(() => ro(r));
        return;
      }
      const f = Math.min(r.line + 1, i.state.doc.lines), g = i.state.doc.line(f);
      i.dispatch({
        selection: { anchor: g.from },
        effects: Le.scrollIntoView(g.from, { y: "start", yMargin: 24 })
      }), i.focus();
    }
    const Vs = {
      bold: bs,
      italic: _s,
      strike: ks,
      code: ws,
      link: Ts,
      image: qn,
      quote: Cs,
      bulletList: $s,
      orderedList: Ss,
      task: Ms,
      table: Xn,
      hr: Gn,
      highlight: xs
    };
    function lo(r) {
      const i = N.value;
      if (!i) return;
      if (d.value === "preview") {
        X("预览模式下不可编辑", "warning");
        return;
      }
      const f = Vs[r];
      f && (f(i), i.focus());
    }
    function Ws(r) {
      const i = N.value;
      i && (Be(i, r), i.focus());
    }
    function io() {
      const r = N.value;
      r && (ye.undo(r) || X("没有可撤销的操作", "info", 1400), Rt(r), r.focus());
    }
    function ao() {
      const r = N.value;
      r && (ye.redo(r) || X("没有可重做的操作", "info", 1400), Rt(r), r.focus());
    }
    function Oe({ text: r, path: i = "", encoding: f = "utf-8", title: g = "", keepScroll: y = !1 }) {
      P.value = i, S.value = f, L.value = !!i, ae.value = null, z.value = r.includes(`\r
`) ? "CRLF" : "LF", F.value = r, K.value = g || ct(r, "未命名"), $.value = !1;
      const U = N.value;
      U && (U.setState(oo(r)), ye.clear(), w.value = !1, E.value = !1, U.focus()), me(() => {
        var j;
        y || (j = N.value) == null || j.scrollDOM.scrollTo({ top: 0 }), ke();
      });
    }
    async function bt(r) {
      if (r) {
        if (!Gt(r)) {
          X("只支持绝对路径", "warning");
          return;
        }
        Z.value = !0;
        try {
          const i = await Yo(t.api, r);
          if (!i.ok) {
            rt(`无法打开 ${Pe(r)}`, Yt(i.code, i.message));
            return;
          }
          Oe({ text: i.text, path: r, encoding: i.encoding }), X(`已打开 ${Pe(r)}`, "success"), lt();
        } finally {
          Z.value = !1;
        }
      }
    }
    async function pn() {
      var i;
      if (Me.value) {
        X("正在与 Notion 同步，请稍候", "info", 1600);
        return;
      }
      if (!((i = t.api) != null && i.showOpenDialog)) {
        X("当前环境不支持文件对话框", "warning");
        return;
      }
      if (!await jt()) return;
      let r = [];
      try {
        r = await t.api.showOpenDialog({
          title: "打开 Markdown 文件",
          filters: o,
          properties: ["openFile"]
        });
      } catch {
        X("打开对话框失败", "error");
        return;
      }
      !r || !r.length || await bt(r[0]);
    }
    async function gn() {
      if (Me.value) {
        X("正在与 Notion 同步，请稍候", "info", 1600);
        return;
      }
      if (!await jt()) return;
      const r = Ze();
      Oe({ text: "", path: "", encoding: "utf-8" }), K.value = "未命名", L.value = !1, un.value = !0, Zt(t.api, r), me(() => {
        var i;
        return (i = N.value) == null ? void 0 : i.focus();
      }), X("已新建空白文档", "success");
    }
    async function qs(r) {
      const i = String(r || "").replace(/\s+/g, " ").trim();
      if (!i) return;
      if (ae.value) {
        if (i === ae.value.title) return;
        ae.value = { ...ae.value, title: i }, K.value = i, $.value = !0, to(), ke(), X(`标题已改为「${i}」，保存后写回 Notion`, "success", 2e3);
        return;
      }
      const f = Md(F.value, i);
      if (f.text === F.value) return;
      const g = N.value;
      g ? (g.dispatch({
        changes: { from: 0, to: g.state.doc.length, insert: f.text },
        selection: { anchor: f.to }
      }), g.focus()) : (F.value = f.text, $.value = !0), P.value || (K.value = i), X("标题已更新", "success", 1600);
    }
    async function vn() {
      if (!eo.value)
        return X("预览模式下不可保存", "warning"), !1;
      if (!P.value && ae.value) {
        W.value = !0;
        try {
          return await bo();
        } finally {
          W.value = !1;
        }
      }
      return P.value ? co(P.value) : yn();
    }
    async function yn() {
      var f, g, y;
      if (!((f = t.api) != null && f.showSaveDialog))
        return X("当前环境不支持保存对话框", "warning"), !1;
      if (!((y = (g = t.api) == null ? void 0 : g.file) != null && y.write))
        return X("当前环境不支持写入文件", "warning"), !1;
      const r = P.value || `${(De.value || "未命名").replace(/[\\/:*?"<>|]/g, "_")}.md`;
      let i = "";
      try {
        i = await t.api.showSaveDialog({
          title: "保存 Markdown 文件",
          defaultPath: r,
          filters: o
        });
      } catch {
        return X("保存对话框失败", "error"), !1;
      }
      return i ? co(i) : !1;
    }
    async function co(r) {
      W.value = !0;
      try {
        const i = z.value === "CRLF" ? F.value.replace(/\r?\n/g, `\r
`) : F.value, f = await _d(t.api, r, i, S.value);
        if (!f.ok)
          return rt(`无法保存 ${Pe(r)}`, Yt(f.code, f.message)), !1;
        const g = r !== P.value, y = Ze();
        return P.value = f.path || r, $.value = !1, L.value = !0, Zt(t.api, y), y !== Ze() && Zt(t.api, Ze()), ke(), X(g ? `已保存到 ${Pe(r)}` : "已保存", "success"), ae.value && x.value.length && bo(), !0;
      } finally {
        W.value = !1;
      }
    }
    async function Xs() {
      var U, j, te, de, we;
      if (!((U = t.api) != null && U.showSaveDialog) || !((te = (j = t.api) == null ? void 0 : j.file) != null && te.write)) {
        X("当前环境不支持导出", "warning");
        return;
      }
      const r = `${(De.value || "未命名").replace(/[\\/:*?"<>|]/g, "_")}.html`;
      let i = "";
      try {
        i = await t.api.showSaveDialog({
          title: "导出 HTML",
          defaultPath: r,
          filters: [{ name: "HTML", extensions: ["html"] }]
        });
      } catch {
        return;
      }
      if (!i) return;
      const f = Dd(F.value, De.value), g = new TextEncoder().encode(f), y = await t.api.file.write({ path: i, data: g.buffer, mimeType: "text/html" });
      y != null && y.ok ? (X("已导出 HTML", "success"), (we = (de = t.api.file).reveal) == null || we.call(de, y.path || i)) : rt("导出失败", Yt(y == null ? void 0 : y.code, y == null ? void 0 : y.message));
    }
    async function Gs() {
      var r, i;
      try {
        if ((r = t.api) != null && r.copyText)
          await t.api.copyText(F.value);
        else if ((i = navigator.clipboard) != null && i.writeText)
          await navigator.clipboard.writeText(F.value);
        else {
          X("当前环境不支持剪贴板", "warning");
          return;
        }
        X("Markdown 已复制", "success");
      } catch {
        X("复制失败", "error");
      }
    }
    function bn() {
      const r = N.value;
      if (!r) return "";
      const i = r.state.selection.main;
      return r.state.doc.sliceString(i.from, i.to);
    }
    function Je(r) {
      const i = N.value;
      if (!i) return;
      const f = i.state.selection.main;
      i.dispatch({
        changes: { from: f.from, to: f.to, insert: r },
        selection: { anchor: f.from + r.length }
      }), i.focus();
    }
    function Ys() {
      const r = N.value;
      if (!r) return;
      const i = r.state.selection.main;
      if (!i.empty) {
        r.dispatch({ changes: { from: i.from, to: i.to } });
        return;
      }
      const f = r.state.doc.lineAt(i.head), g = f.from, y = f.to < r.state.doc.length ? f.to + 1 : f.to;
      r.dispatch({ changes: { from: g, to: y } });
    }
    async function uo() {
      var i, f;
      const r = t.api;
      if (r != null && r.readClipboardText)
        try {
          return await r.readClipboardText() || "";
        } catch {
          return "";
        }
      try {
        return await ((f = (i = navigator.clipboard) == null ? void 0 : i.readText) == null ? void 0 : f.call(i)) || "";
      } catch {
        return "";
      }
    }
    async function _n(r) {
      var f, g;
      const i = t.api;
      if (i != null && i.copyText)
        try {
          return await i.copyText(r), !0;
        } catch {
        }
      try {
        return await ((g = (f = navigator.clipboard) == null ? void 0 : f.writeText) == null ? void 0 : g.call(f, r)), !0;
      } catch {
        return !1;
      }
    }
    function fo(r) {
      return r != null && r.closest ? !!r.closest(".cm-editor") : !1;
    }
    let Pt = 0;
    function kn(r) {
      var i;
      return Pt += 1, ot.value = r, Me.value = !0, (i = N.value) == null || i.dispatch({
        effects: Ae.reconfigure(xt.readOnly.of(!0))
      }), () => {
        var f;
        Pt = Math.max(0, Pt - 1), !(Pt > 0) && (Me.value = !1, ot.value = "", (f = N.value) == null || f.dispatch({
          effects: Ae.reconfigure(xt.readOnly.of(d.value === "preview"))
        }));
      };
    }
    function Zs(r) {
      var te, de, we, ie;
      if (!fo(r.target)) {
        ue.visible = !1;
        return;
      }
      r.preventDefault();
      const i = N.value, f = r.target, g = !!((te = f == null ? void 0 : f.closest) != null && te.call(f, ".cm-td")), y = i == null ? void 0 : i.state.selection.main, U = ho, j = U && U.from !== U.to && U.doc === (i == null ? void 0 : i.state.doc);
      ue.x = r.clientX, ue.y = r.clientY, ue.inTable = g, ue.hasSelection = !!j || !!(y && !y.empty) || !!((de = window.getSelection()) != null && de.toString().trim()), ue.readonly = !eo.value, ue.canPaste = !!((we = t.api) != null && we.readClipboardText || (ie = navigator.clipboard) != null && ie.readText), ue.visible = !0;
    }
    let ho = null;
    function Js(r) {
      if (r.button !== 2 || !fo(r.target)) return;
      const i = N.value;
      if (!i) return;
      const f = i.state.selection.main;
      ho = {
        from: f.from,
        to: f.to,
        doc: i.state.doc
      };
    }
    function Qs() {
      ue.visible = !1;
    }
    async function er(r) {
      const i = N.value;
      if (!(!i && !r.startsWith("table-"))) {
        if (r.startsWith("table-")) {
          const f = {
            "table-row-above": () => Fo(i, "above"),
            "table-row-below": () => Fo(i, "below"),
            "table-col-left": () => Ho(i, "left"),
            "table-col-right": () => Ho(i, "right"),
            "table-row-delete": () => Pu(i),
            "table-col-delete": () => ju(i),
            "table-align-left": () => En(i, "left"),
            "table-align-center": () => En(i, "center"),
            "table-align-right": () => En(i, "right")
          };
          if (r === "table") {
            Xn(i);
            return;
          }
          const g = f[r];
          (g == null ? void 0 : g()) ? i.focus() : X("请先把光标放进表格单元格", "warning", 2e3);
          return;
        }
        if (r.startsWith("heading-")) {
          const f = Number(r.slice(8));
          Be(i, f), i.focus();
          return;
        }
        switch (r) {
          case "cut": {
            const f = bn();
            if (!f) return;
            await _n(f), i.dispatch({ changes: { from: i.state.selection.main.from, to: i.state.selection.main.to } }), i.focus();
            return;
          }
          case "copy": {
            const f = bn();
            if (!f) return;
            await _n(f) && X("已复制", "success", 1400);
            return;
          }
          case "paste": {
            const f = await uo();
            if (!f) {
              X("剪贴板为空", "info", 1600);
              return;
            }
            Je(f);
            return;
          }
          case "paste-plain": {
            const f = await uo();
            if (!f) return;
            Je(f);
            return;
          }
          case "delete":
            Ys(), i.focus();
            return;
          case "copy-as": {
            const f = bn() || F.value;
            await _n(f) && X("已复制 Markdown", "success", 1600);
            return;
          }
          case "codeblock":
            As(i), i.focus();
            return;
          case "hr":
            Gn(i), i.focus();
            return;
          case "image":
            qn(i), i.focus();
            return;
          default:
            lo(r);
        }
      }
    }
    function _t(r = D.value) {
      const i = x.value.find((f) => f.id === r);
      return i != null && i.token ? Do({
        api: t.api,
        getToken: () => i.token
      }) : null;
    }
    function it(r) {
      const i = (r == null ? void 0 : r.code) || be.UNKNOWN, f = nn[i] || nn.UNKNOWN;
      return i === be.NOT_FOUND ? `${f}（也可能没有把页面共享给该集成）` : r != null && r.message && r.message !== f ? `${f}：${r.message}` : f;
    }
    function wn() {
      var i;
      x.value = an(t.api);
      const r = ys(t.api);
      D.value = r || ((i = x.value[0]) == null ? void 0 : i.id) || "", Ee.value = D.value ? je(t.api, D.value) : [];
    }
    function tr(r) {
      if (r) {
        if (Ve.value) {
          oe.value = null, _e.value = !1, ze({ query: "" });
          return;
        }
        ee.value.length || ve.value || ze({ query: "" });
      }
    }
    function mo() {
      pe.value = "", q.value = !0, x.value.length && !ee.value.length && ze({ query: "" });
    }
    async function nr(r) {
      const i = String((r == null ? void 0 : r.token) || "").trim();
      if (!i) {
        pe.value = "请先填写集成令牌";
        return;
      }
      ve.value = !0, pe.value = "";
      try {
        const f = x.value.find((te) => te.token === i);
        if (f) {
          xn(f.id), X(`「${f.label}」已连接`, "info");
          return;
        }
        const g = Do({ api: t.api, getToken: () => i }), y = await cu(g), U = String((r == null ? void 0 : r.label) || "").trim() || y.name || y.workspace, j = Ou(t.api, {
          token: i,
          label: U,
          botName: y.name,
          workspace: y.workspace
        });
        if (!j) {
          pe.value = `最多只能连接 ${ft} 个账户，或这个令牌已经连接过了`;
          return;
        }
        D.value = j.id, Vn(t.api, j.id), ee.value = [], oe.value = null, _e.value = !1, wn(), X(`已连接「${j.label}」`, "success"), await ze({ query: "" });
      } catch (f) {
        pe.value = it(f);
      } finally {
        ve.value = !1;
      }
    }
    function or(r) {
      var f;
      const i = x.value.find((g) => g.id === r);
      i && (Lu(t.api, r), ((f = ae.value) == null ? void 0 : f.accountId) === r && (ae.value = null), wn(), ee.value = [], pe.value = "", X(`已断开「${i.label}」`, "info"), D.value && ze({ query: "" }));
    }
    function xn(r) {
      !r || r === D.value || (D.value = r, Vn(t.api, r), Ee.value = je(t.api, r), ee.value = [], oe.value = null, _e.value = !1, Ve.value = "", pe.value = "", ze({ query: "" }));
    }
    async function ze({ query: r = "", append: i = !1 } = {}) {
      const f = _t();
      if (!f) return;
      const g = ++O;
      ve.value = !0, pe.value = "", Ve.value = String(r || "").trim();
      try {
        const y = await su(f, {
          query: Ve.value,
          pageSize: 50,
          startCursor: i ? oe.value : null
        });
        if (g !== O) return;
        ee.value = i ? [...ee.value, ...y.pages] : y.pages, oe.value = y.nextCursor, _e.value = y.hasMore;
      } catch (y) {
        if (g !== O) return;
        i || (ee.value = []), _e.value = !1, pe.value = it(y);
      } finally {
        g === O && (ve.value = !1);
      }
    }
    function po() {
      !_e.value || ve.value || ze({ query: Ve.value, append: !0 });
    }
    function go({ query: r = Ve.value } = {}) {
      ve.value || (oe.value = null, _e.value = !1, ze({ query: r }));
    }
    async function vo(r) {
      var g;
      const i = _t();
      if (!i || !r || !await jt()) return;
      ve.value = !0, pe.value = "";
      const f = kn("正在从 Notion 加载…");
      try {
        const y = await ru(i, r.id);
        Oe({ text: y.markdown || "", path: "", encoding: "utf-8", title: y.title }), ae.value = {
          id: y.id,
          title: y.title,
          url: y.url,
          accountId: D.value
        }, $.value = !1, Nn(t.api, D.value, {
          id: y.id,
          title: y.title,
          url: y.url,
          icon: r.icon || ""
        }), Ee.value = je(t.api, D.value), q.value = !1, (g = B.value) == null || g.close(), X(`已打开「${y.title || "未命名"}」`, "success"), ke();
      } catch (y) {
        pe.value = it(y);
      } finally {
        f(), ve.value = !1;
      }
    }
    async function yo() {
      const r = _t();
      if (!r) return;
      const i = De.value || "未命名";
      ve.value = !0, pe.value = "";
      const f = kn("正在创建 Notion 页面…");
      try {
        const g = jo(F.value), y = await lu(r, { parentId: "", title: i, children: g });
        ae.value = {
          id: y.id,
          title: y.title,
          url: y.url,
          accountId: D.value
        }, Nn(t.api, D.value, {
          id: y.id,
          title: y.title,
          url: y.url
        }), Ee.value = je(t.api, D.value), q.value = !1, $.value = !1, X(`已在 Notion 新建「${i}」`, "success"), ke();
      } catch (g) {
        pe.value = (g == null ? void 0 : g.code) === be.INVALID ? "新建页面需要在设置里指定父页面，或先把页面共享给集成" : it(g);
      } finally {
        f(), ve.value = !1;
      }
    }
    async function bo() {
      const r = ae.value;
      if (!r)
        return X("当前文档没有关联 Notion 页面", "warning"), !1;
      if (yt.value)
        return X("正在同步到 Notion，请稍候", "info", 1500), !1;
      yt.value = !0;
      const i = F.value, f = De.value || "未命名", g = kn("正在保存到 Notion…");
      try {
        const y = _t(r.accountId || D.value);
        if (!y)
          return rt("同步到 Notion 失败", "找不到可用的 Notion 账户令牌，请在 Notion 面板重新连接账户"), !1;
        const U = f;
        await iu(y, r.id, U);
        const j = await os(y, r.id), te = vu(j, jo(i), i), de = await qc(y, r.id, te);
        return r.title = U, Nn(t.api, r.accountId || D.value, { ...r }), Ee.value = je(t.api, r.accountId || D.value), $.value = !1, K.value = U, Zt(t.api, Ze()), ke(), X(
          de.preserved > 0 ? `已保存到 Notion（${de.preserved} 个块原样保留）` : "已保存到 Notion",
          "success"
        ), !0;
      } catch (y) {
        return rt("同步到 Notion 失败", it(y)), !1;
      } finally {
        g(), yt.value = !1;
      }
    }
    async function sr(r) {
      var f;
      const i = _t();
      if (!(!i || !r)) {
        ve.value = !0, pe.value = "";
        try {
          await au(i, r.id), Bo(t.api, D.value, r.id), Ee.value = je(t.api, D.value), ee.value = ee.value.filter((g) => g.id !== r.id), ((f = ae.value) == null ? void 0 : f.id) === r.id && (ae.value = null), X(`已把「${r.title}」移入 Notion 回收站`, "success");
        } catch (g) {
          pe.value = it(g);
        } finally {
          ve.value = !1;
        }
      }
    }
    function rr(r) {
      Bo(t.api, D.value, r == null ? void 0 : r.id), Ee.value = je(t.api, D.value);
    }
    function jt() {
      return !$.value || !F.value.trim() ? Promise.resolve(!0) : new Promise((r) => {
        le.value = {
          title: "放弃未保存的修改？",
          body: `“${De.value}”有尚未写入文件的修改。继续操作会丢失这些内容。`,
          confirmLabel: "放弃修改",
          cancelLabel: "返回编辑",
          danger: !0,
          resolve: r
        };
      });
    }
    function _o(r) {
      var f;
      const i = le.value;
      le.value = null, (f = i == null ? void 0 : i.resolve) == null || f.call(i, r);
    }
    function lr(r) {
      var i, f;
      (f = (i = r.dataTransfer) == null ? void 0 : i.types) != null && f.includes("Files") && (r.preventDefault(), C.value = !0, r.dataTransfer.dropEffect = "copy");
    }
    function ir(r) {
      var i, f;
      (f = (i = r.currentTarget) == null ? void 0 : i.contains) != null && f.call(i, r.relatedTarget) || (C.value = !1);
    }
    async function ar(r) {
      var j;
      C.value = !1;
      const i = Array.from(((j = r.dataTransfer) == null ? void 0 : j.files) || []);
      if (!i.length) return;
      r.preventDefault();
      const f = t.api;
      if (!(f != null && f.getPathForFile)) {
        X("当前环境不支持拖入文件", "warning");
        return;
      }
      const g = i.map((te) => f.getPathForFile(te)).filter(Boolean);
      if (!g.length) {
        X("无法读取拖入文件的路径", "warning");
        return;
      }
      const y = g[0], U = Go(y);
      if (![".md", ".markdown", ".mdown", ".mkd", ".mdx", ".txt"].includes(U)) {
        await cr(y);
        return;
      }
      await jt() && await bt(y);
    }
    async function cr(r) {
      var f, g, y, U;
      if (N.value) {
        if ((g = (f = t.api) == null ? void 0 : f.file) != null && g.grant && await Ln(t.api, [r]), P.value && ((U = (y = t.api) == null ? void 0 : y.file) != null && U.write)) {
          const j = Xo(P.value), te = `${Date.now().toString(36)}-${Pe(r)}`, de = Xt(Xt(j, "assets"), te);
          if ((await Ln(t.api, [de])).ok) {
            const ie = await ur(r);
            if (ie) {
              const Te = await t.api.file.write({
                path: de,
                data: ie,
                mimeType: dr(te)
              });
              if (Te != null && Te.ok) {
                Je(`![${Pe(r).replace(/\.[^.]+$/, "")}](assets/${te})`), X("图片已复制到 assets", "success");
                return;
              }
            }
          }
        }
        Je(`![](${r.replace(/\\/g, "/")})`), P.value ? X("无法写入 assets，已按绝对路径插入", "warning", 3e3) : X("图片已插入（文档未保存，使用绝对路径）", "info", 3e3);
      }
    }
    async function ur(r) {
      var te, de, we;
      const i = t.api;
      if (!((te = i == null ? void 0 : i.file) != null && te.read)) return null;
      const f = [];
      let g = 0;
      for (; ; ) {
        const ie = await i.file.read({ path: r, offset: g, length: 8388608 });
        if (!(ie != null && ie.ok)) return null;
        if ((de = ie.data) != null && de.byteLength && (f.push(new Uint8Array(ie.data)), g += ie.data.byteLength), ie.eof || !((we = ie.data) != null && we.byteLength)) break;
      }
      const y = f.reduce((ie, Te) => ie + Te.byteLength, 0), U = new Uint8Array(y);
      let j = 0;
      for (const ie of f)
        U.set(ie, j), j += ie.byteLength;
      return U.buffer;
    }
    function dr(r) {
      const i = Go(r);
      return {
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".gif": "image/gif",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
        ".bmp": "image/bmp",
        ".ico": "image/x-icon"
      }[i] || "application/octet-stream";
    }
    async function fr(r) {
      var Te, kt, wt;
      const f = Array.from(((Te = r.clipboardData) == null ? void 0 : Te.items) || []).find((Ht) => Ht.type.startsWith("image/"));
      if (!f) return;
      r.preventDefault();
      const g = f.getAsFile();
      if (!g) return;
      if (!P.value || !((wt = (kt = t.api) == null ? void 0 : kt.file) != null && wt.write)) {
        X("请先保存文档，再粘贴图片", "warning", 3e3);
        return;
      }
      const y = Xo(P.value), U = { "image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp" }[g.type] || ".png", j = `paste-${Date.now().toString(36)}${U}`, te = Xt(Xt(y, "assets"), j);
      if (!(await Ln(t.api, [te])).ok) {
        X("无法写入图片目录", "warning");
        return;
      }
      const we = await g.arrayBuffer(), ie = await t.api.file.write({ path: te, data: we, mimeType: g.type });
      ie != null && ie.ok ? (Je(`![](${`assets/${j}`})`), X("图片已保存到 assets", "success")) : rt("图片保存失败", Yt(ie == null ? void 0 : ie.code, ie == null ? void 0 : ie.message));
    }
    const ko = I(null);
    let at = { query: "", caseSensitive: !1, regex: !1, current: 0 };
    function $n() {
      p.value = !0, me(() => {
        var r;
        return (r = ko.value) == null ? void 0 : r.focusInput();
      });
    }
    function hr() {
      var r, i;
      p.value = !1, R.value = 0, V.value = 0, at = { query: "", caseSensitive: !1, regex: !1, current: 0 }, (r = N.value) == null || r.dispatch({ effects: Pn.of(at) }), (i = N.value) == null || i.focus();
    }
    function Bt(r) {
      var i;
      at = r, R.value = r.count || 0, V.value = r.count ? r.current + 1 : 0, (i = N.value) == null || i.dispatch({ effects: Pn.of({ ...r }) });
    }
    function Sn({ query: r, caseSensitive: i, regex: f }) {
      const g = N.value;
      if (!g) return;
      if (!r) {
        Bt({ query: "", caseSensitive: i, regex: f, current: 0, count: 0 });
        return;
      }
      const y = jn(g.state.doc.toString(), { query: r, caseSensitive: i, regex: f });
      if (!y.length) {
        Bt({ query: r, caseSensitive: i, regex: f, current: 0, count: 0 }), X("没有找到匹配内容", "info", 1600);
        return;
      }
      const U = g.state.selection.main.head;
      let j = y.findIndex((de) => de.from >= U);
      j < 0 && (j = 0), Bt({ query: r, caseSensitive: i, regex: f, current: j, count: y.length });
      const te = y[j];
      g.dispatch({
        selection: { anchor: te.from, head: te.to },
        effects: Le.scrollIntoView(te.from, { y: "center" })
      });
    }
    function wo() {
      xo(V.value);
    }
    function mr() {
      xo(V.value - 2);
    }
    function xo(r) {
      const i = N.value;
      if (!i || !at.query || !R.value) return;
      const f = R.value, g = (r % f + f) % f, U = jn(i.state.doc.toString(), at)[g];
      U && (Bt({ ...at, current: g, count: f }), i.dispatch({
        selection: { anchor: U.from, head: U.to },
        effects: Le.scrollIntoView(U.from, { y: "center" })
      }));
    }
    function pr({ query: r, replacement: i, caseSensitive: f, regex: g }) {
      const y = N.value;
      if (!y || !r) return;
      const U = y.state.selection.main, j = y.state.doc.sliceString(U.from, U.to);
      if (!vr(j, r, f, g)) {
        wo();
        return;
      }
      let de = i;
      if (g)
        try {
          de = j.replace(new RegExp(r, f ? "g" : "gi"), i);
        } catch {
          X("正则表达式无效", "error");
          return;
        }
      y.dispatch({ changes: { from: U.from, to: U.to, insert: de } }), Sn({ query: r, caseSensitive: f, regex: g });
    }
    function gr({ query: r, replacement: i, caseSensitive: f, regex: g }) {
      const y = N.value;
      if (!y || !r) return;
      let U;
      try {
        U = new RegExp(g ? r : yr(r), f ? "g" : "gi");
      } catch {
        X("正则表达式无效", "error");
        return;
      }
      const j = y.state.doc.toString(), te = j.replace(U, g ? i : () => i), de = (j.match(U) || []).length;
      if (!de) {
        X("没有可替换的内容", "info");
        return;
      }
      y.dispatch({
        changes: { from: 0, to: y.state.doc.length, insert: te }
      }), Sn({ query: r, caseSensitive: f, regex: g }), X(`已替换 ${de} 处`, "success");
    }
    function vr(r, i, f, g) {
      if (!r) return !1;
      try {
        return g ? new RegExp(`^(?:${i})$`, f ? "" : "i").test(r) : f ? r === i : r.toLowerCase() === i.toLowerCase();
      } catch {
        return !1;
      }
    }
    function yr(r) {
      return r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    function br(r) {
      var g, y, U;
      const i = (y = (g = r.target) == null ? void 0 : g.closest) == null ? void 0 : y.call(g, "a[href]");
      if (!i) return;
      r.preventDefault();
      const f = i.getAttribute("href");
      f && ((U = t.api) != null && U.shellOpenExternal && /^https?:/i.test(f) ? t.api.shellOpenExternal(f) : /^https?:/i.test(f) && window.open(f, "_blank", "noreferrer"));
    }
    function Cn() {
      const r = N.value, i = $o.value;
      if (!r || !i) return;
      const f = r.scrollDOM.scrollHeight - r.scrollDOM.clientHeight;
      if (f <= 0) return;
      const g = r.scrollDOM.scrollTop / f, y = i.scrollHeight - i.clientHeight;
      i.scrollTop = y * g;
    }
    const $o = I(null);
    let qe = null;
    function Ft() {
      qe == null || qe(), qe = null;
      const r = N.value;
      if (!r) return;
      const i = () => {
        d.value === "split" && Cn();
      };
      r.scrollDOM.addEventListener("scroll", i, { passive: !0 }), qe = () => r.scrollDOM.removeEventListener("scroll", i), We.push(() => qe == null ? void 0 : qe());
    }
    function _r() {
      Oe({ text: Jo, path: "", encoding: "utf-8" }), K.value = ct(Jo, "示例"), $.value = !1, X("已载入示例文档", "success");
    }
    function So(r) {
      var i;
      Oe({ text: r.text, path: r.path || "", encoding: "utf-8" }), K.value = r.title || ct(r.text, "未命名"), (i = r.notion) != null && i.id && (ae.value = { ...r.notion }, x.value.some((f) => f.id === ae.value.accountId) || (ae.value = null)), $.value = !!r.path || !!r.text, X(
        ae.value ? `已恢复「${ae.value.title || "未命名"}」的草稿` : "已恢复草稿",
        "success"
      );
    }
    async function kr(r) {
      var U;
      const i = r || {}, f = String(i.text ?? "");
      if (i.path && Gt(i.path)) {
        const j = await Yo(t.api, i.path);
        j.ok ? (Oe({
          text: j.text,
          path: i.path,
          encoding: j.encoding,
          title: i.title || "",
          keepScroll: !0
        }), f && f !== j.text && (Oe({
          text: f,
          path: i.path,
          encoding: i.encoding || j.encoding,
          title: i.title || "",
          keepScroll: !0
        }), $.value = !0)) : (Oe({
          text: f,
          path: "",
          encoding: i.encoding || "utf-8",
          title: i.title || "",
          keepScroll: !0
        }), $.value = !!f.trim());
      } else
        Oe({
          text: f,
          path: "",
          encoding: i.encoding || "utf-8",
          title: i.title || "",
          keepScroll: !0
        }), $.value = !!f.trim();
      if ((i.eol === "CRLF" || i.eol === "LF") && (z.value = i.eol), (U = i.notion) != null && U.id) {
        const j = i.notion.accountId;
        x.value.some((de) => de.id === j) && (ae.value = { ...i.notion }, $.value = !0);
      }
      i.mode && i.mode !== d.value && mn(i.mode), await me();
      const g = N.value;
      if (!g) return;
      if (typeof i.cursor == "number") {
        const j = Math.min(Math.max(0, i.cursor), g.state.doc.length);
        g.dispatch({ selection: { anchor: j } });
      }
      const y = Number(i.scrollTop) || 0;
      if (y <= 0) {
        g.scrollDOM.scrollTop = 0, ke();
        return;
      }
      for (let j = 0; j < 4; j += 1)
        await me(), g.scrollDOM.scrollTop = y, await new Promise((te) => requestAnimationFrame(te));
      ke();
    }
    function Co(r) {
      const i = String(r || "").trim().toLowerCase();
      return i ? Od.some((f) => {
        const g = f.toLowerCase();
        return i === g || g.startsWith(i);
      }) : !1;
    }
    async function Mo(r) {
      var i, f, g, y, U;
      if (r) {
        if (r.type === "file") {
          const j = ((i = r.files) == null ? void 0 : i[0]) || ((f = r.payload) == null ? void 0 : f.split(`
`).filter(Boolean)[0]);
          if (j) {
            await bt(j);
            return;
          }
        }
        if (r.type === "img") {
          r.payload && Je(`![](${r.payload})`);
          return;
        }
        if (r.type === "text" || r.type === "regex" || r.type === "over") {
          const j = r.payload || "";
          if (!j || Co(j)) return;
          if (Gt(j) && ((y = (g = t.api) == null ? void 0 : g.file) != null && y.exists)) {
            const te = await t.api.file.exists([j]);
            if (te != null && te.ok && ((U = te.exists) != null && U[0])) {
              await bt(j);
              return;
            }
          }
          F.value.trim() ? Je(j) : (Oe({ text: j, path: "" }), K.value = ct(j, "未命名"), $.value = !0);
        }
      }
    }
    function wr(r) {
      if (!(r.ctrlKey || r.metaKey) || r.defaultPrevented) return;
      const f = r.key.toLowerCase();
      if (Me.value && ["s", "o", "n"].includes(f)) {
        r.preventDefault();
        return;
      }
      f === "s" && r.shiftKey ? (r.preventDefault(), yn()) : f === "s" ? (r.preventDefault(), vn()) : f === "o" ? (r.preventDefault(), pn()) : f === "n" ? (r.preventDefault(), gn()) : f === "f" && !r.altKey ? (r.preventDefault(), $n()) : f === "h" && !r.shiftKey ? (r.preventDefault(), ne.value = !0, $n()) : f === "p" && r.shiftKey && (r.preventDefault(), mn(d.value === "preview" ? "wysiwyg" : "preview"));
    }
    function xr() {
      var r;
      lt(), clearTimeout(It), clearTimeout(dn), clearTimeout(fn);
      for (const i of We)
        try {
          i();
        } catch {
        }
      We.length = 0, (r = N.value) == null || r.destroy(), N.value = null;
    }
    function $r() {
      var r, i;
      return {
        title: De.value || "Markdown 编辑器",
        featureCode: "editor",
        width: 1100,
        height: 860,
        initialText: In + JSON.stringify({
          // 有本地路径时优先带路径：新窗口读盘能拿到磁盘上的最新内容。
          path: P.value || "",
          text: F.value,
          title: K.value || "",
          encoding: S.value,
          eol: z.value,
          mode: d.value,
          // Notion 文档没有本地路径，必须把页面关联一起带过去，否则保存会退化成另存为。
          notion: ae.value ? { ...ae.value } : null,
          // 光标位置：切到独立窗口后用户希望接着刚才的地方写。
          cursor: ((r = N.value) == null ? void 0 : r.state.selection.main.head) ?? 0,
          scrollTop: ((i = N.value) == null ? void 0 : i.scrollDOM.scrollTop) ?? 0
        })
      };
    }
    function Sr(r) {
      const i = String(r || "");
      if (!i.startsWith(In)) return null;
      try {
        const f = JSON.parse(i.slice(In.length));
        return f && typeof f == "object" ? f : null;
      } catch {
        return null;
      }
    }
    function Cr() {
      const r = t.api;
      if (r) {
        if (typeof r.setDetachPayload == "function" && r.setDetachPayload($r), r.onThemeChange) {
          const i = r.onThemeChange((f) => {
            a.value = f === "dark";
          });
          typeof i == "function" && We.push(i);
        }
        if (r.onPluginEnter) {
          const i = r.onPluginEnter((f) => Mo(f));
          typeof i == "function" && We.push(i);
        }
        if (r.onPluginOut) {
          const i = r.onPluginOut(() => lt());
          typeof i == "function" && We.push(i);
        }
        if (r.onWindowShow) {
          const i = r.onWindowShow(() => {
            var f;
            (f = N.value) == null || f.focus();
          });
          typeof i == "function" && We.push(i);
        }
      }
    }
    return sn(async () => {
      var j, te, de, we, ie, Te, kt, wt, Ht;
      Ps(), js(), hn(), h.value = l.focusMode, Cr(), wn();
      const r = !!((te = (j = t.api) == null ? void 0 : j.isDetachedWindow) != null && te.call(j));
      if ((de = t.api) != null && de.setExpendHeight && !r)
        try {
          await t.api.setExpendHeight(720, { minimumHeight: 480, animate: !1 });
        } catch {
        }
      re.value = $d(t.api);
      const i = Sr(t.initialText);
      if (i) {
        zt(), await me(), Ft(), await kr(i), ke(), (we = N.value) == null || we.focus();
        return;
      }
      if (r) {
        zt(), await me(), Ft(), (ie = re.value) != null && ie.text && (So(re.value), re.value = null), ke(), (Te = N.value) == null || Te.focus();
        return;
      }
      const f = t.enterAction, g = (t.initialText || "").trim(), y = Co(g) ? "" : g;
      let U = !1;
      if (f && f.type && f.type !== "open" && (await Mo(f), U = !0), !U && y) {
        if (Gt(y) && ((wt = (kt = t.api) == null ? void 0 : kt.file) != null && wt.exists)) {
          const Ut = await t.api.file.exists([y]);
          Ut != null && Ut.ok && ((Ht = Ut.exists) != null && Ht[0]) && (await bt(y), U = !0);
        }
        U || (z.value = y.includes(`\r
`) ? "CRLF" : "LF", F.value = y, K.value = ct(y, "未命名"), $.value = !0, U = !0);
      }
      if (!U) {
        zt(), await me(), Ft(), ke();
        return;
      }
      zt(), await me(), Ft(), ke();
    }), At(xr), Ie(d, () => {
      d.value === "split" && me(() => Cn());
    }), Ie(F, () => {
      re.value && F.value === re.value.text && (re.value = null);
    }), Ie($, ke), me(hn), (r, i) => {
      var f;
      return v(), b("div", {
        ref_key: "rootRef",
        ref: T,
        class: fe(["tzmd", { "is-dark": a.value, "is-focus": h.value, "is-dragging": C.value }]),
        onKeydown: wr,
        onDragover: lr,
        onDragleave: ir,
        onDrop: ar,
        onPaste: fr,
        onContextmenu: Zs,
        onMousedown: Js
      }, [
        Fe(G(Cl, {
          title: De.value,
          dirty: $.value,
          path: P.value,
          mode: d.value,
          sidebar: u.value,
          focus: h.value,
          "can-undo": w.value,
          "can-redo": E.value,
          "notion-active": !!ae.value,
          onNew: gn,
          onOpen: pn,
          onSave: vn,
          onSaveAs: yn,
          onExportHtml: Xs,
          onCopy: Gs,
          onFormat: lo,
          onHeading: Ws,
          onMode: mn,
          onToggleSidebar: Us,
          onToggleFocus: so,
          onUndo: io,
          onRedo: ao,
          onFind: $n,
          onSettings: i[0] || (i[0] = (g) => _.value = !0),
          onNotion: mo,
          onRename: qs
        }, null, 8, ["title", "dirty", "path", "mode", "sidebar", "focus", "can-undo", "can-redo", "notion-active"]), [
          [An, !h.value]
        ]),
        c("div", Ld, [
          Me.value ? (v(), b("div", Id, [
            c("div", Rd, [
              i[9] || (i[9] = c("span", {
                class: "tzmd__busy-spinner",
                "aria-hidden": "true"
              }, null, -1)),
              c("span", zd, H(ot.value || "正在与 Notion 通信…"), 1)
            ])
          ])) : Y("", !0),
          G(Lc, {
            ref_key: "notionDrawer",
            ref: B,
            visible: x.value.length > 0 && !h.value,
            accounts: x.value,
            "active-account-id": D.value,
            pages: ee.value,
            loading: ve.value,
            error: pe.value,
            "has-more": _e.value,
            onToggle: tr,
            onSwitchAccount: xn,
            onOpenPage: vo,
            onCreatePage: yo,
            onManage: mo,
            onLoadMore: po,
            onRefresh: i[1] || (i[1] = (g) => go())
          }, null, 8, ["visible", "accounts", "active-account-id", "pages", "loading", "error", "has-more"]),
          u.value && !h.value ? (v(), ut(Fl, {
            key: 1,
            items: st.value,
            "active-index": J.value,
            stats: Ge.value,
            dirty: $.value,
            path: P.value,
            onJump: ro,
            onClose: i[2] || (i[2] = (g) => u.value = !1)
          }, null, 8, ["items", "active-index", "stats", "dirty", "path"])) : Y("", !0),
          c("div", {
            class: fe(["tzmd__workspace", `is-${d.value}`])
          }, [
            Fe(c("div", Pd, [
              c("div", {
                ref_key: "editorHost",
                ref: k,
                class: "tzmd__editor"
              }, null, 512),
              zs.value ? (v(), ut(gi, {
                key: 0,
                recent: re.value,
                onNew: gn,
                onOpen: pn,
                onRestore: So,
                onSample: _r
              }, null, 8, ["recent"])) : Y("", !0)
            ], 512), [
              [An, Fs.value]
            ]),
            d.value === "split" || d.value === "preview" ? (v(), b("div", {
              key: 0,
              ref_key: "previewRef",
              ref: $o,
              class: fe(["tzmd__preview doc-body", { "is-full": d.value === "preview" }]),
              onClick: br
            }, [
              c("article", {
                class: "markdown-body",
                innerHTML: Ye.value
              }, null, 8, jd)
            ], 2)) : Y("", !0)
          ], 2),
          p.value ? (v(), ut(ui, {
            key: 2,
            ref_key: "findInput",
            ref: ko,
            "replace-visible": ne.value,
            "onUpdate:replaceVisible": i[3] || (i[3] = (g) => ne.value = g),
            "match-count": R.value,
            "match-index": V.value,
            onSearch: Sn,
            onNext: wo,
            onPrev: mr,
            onReplace: pr,
            onReplaceAll: gr,
            onClose: hr
          }, null, 8, ["replace-visible", "match-count", "match-index"])) : Y("", !0)
        ]),
        Fe(G(ti, {
          stats: Ge.value,
          line: ce.line,
          column: ce.column,
          encoding: S.value,
          eol: z.value,
          dirty: $.value,
          path: P.value,
          "notion-title": ((f = ae.value) == null ? void 0 : f.title) || "",
          mode: d.value,
          dark: a.value,
          onToggleTheme: Ks
        }, null, 8, ["stats", "line", "column", "encoding", "eol", "dirty", "path", "notion-title", "mode", "dark"]), [
          [An, !h.value]
        ]),
        h.value ? (v(), b("button", {
          key: 0,
          class: "tzmd__exit-focus",
          type: "button",
          title: "退出专注模式",
          onClick: so
        }, " 退出专注模式 ")) : Y("", !0),
        G(Rn, { name: "tzmd-fade" }, {
          default: zn(() => [
            A.value ? (v(), b("div", {
              key: 0,
              class: fe(["tzmd__toast", `is-${A.value.type}`])
            }, H(A.value.message), 3)) : Y("", !0)
          ]),
          _: 1
        }),
        G(Rn, { name: "tzmd-fade" }, {
          default: zn(() => [
            M.value ? (v(), b("div", Bd, [
              c("div", Fd, H(M.value.message), 1),
              M.value.detail ? (v(), b("div", Hd, H(M.value.detail), 1)) : Y("", !0),
              c("button", {
                class: "tzmd__error-close",
                type: "button",
                onClick: i[4] || (i[4] = (g) => M.value = null)
              }, "关闭")
            ])) : Y("", !0)
          ]),
          _: 1
        }),
        Z.value ? (v(), b("div", Ud, "正在读取文件…")) : Y("", !0),
        C.value ? (v(), b("div", Kd, [...i[10] || (i[10] = [
          c("div", { class: "tzmd__drop-card" }, [
            c("strong", null, "松开以打开"),
            c("span", null, "Markdown 文件会替换当前文档；图片会插入光标位置")
          ], -1)
        ])])) : Y("", !0),
        _.value ? (v(), ut(Ri, {
          key: 3,
          settings: l,
          onUpdate: Hs,
          onClose: i[5] || (i[5] = (g) => _.value = !1)
        }, null, 8, ["settings"])) : Y("", !0),
        G(aa, {
          visible: ue.visible,
          x: ue.x,
          y: ue.y,
          context: ue,
          onClose: Qs,
          onAction: er
        }, null, 8, ["visible", "x", "y", "context"]),
        G(ic, {
          visible: q.value,
          api: e.api,
          accounts: x.value,
          "active-account-id": D.value,
          pages: ee.value,
          loading: ve.value,
          error: pe.value,
          recent: Ee.value,
          "has-more": _e.value,
          onClose: i[6] || (i[6] = (g) => q.value = !1),
          onAddAccount: nr,
          onRemoveAccount: or,
          onSwitchAccount: xn,
          onSearch: ze,
          onOpenPage: vo,
          onCreatePage: yo,
          onTrashPage: sr,
          onDeleteRecent: rr,
          onLoadMore: po,
          onRefresh: go
        }, null, 8, ["visible", "api", "accounts", "active-account-id", "pages", "loading", "error", "recent", "has-more"]),
        le.value ? (v(), ut(Hi, {
          key: 4,
          title: le.value.title,
          body: le.value.body,
          "confirm-label": le.value.confirmLabel,
          "cancel-label": le.value.cancelLabel,
          danger: le.value.danger,
          onConfirm: i[7] || (i[7] = (g) => _o(!0)),
          onCancel: i[8] || (i[8] = (g) => _o(!1))
        }, null, 8, ["title", "body", "confirm-label", "cancel-label", "danger"])) : Y("", !0),
        W.value ? (v(), b("div", Vd, "保存中…")) : Y("", !0)
      ], 34);
    };
  }
}), Gd = /* @__PURE__ */ Ce(Wd, [["__scopeId", "data-v-71149ec9"]]);
export {
  Gd as default
};
