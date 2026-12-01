# 已移除：「智能重命名」模式存档

按需求（「智能重命名不需要，需要重新设计一下 UI」）把该模式从插件里移除了，这里留一份可回滚的存档。

| 文件 | 说明 |
| --- | --- |
| `ModeSmart.vue` | 原模式面板组件（清理动作分组勾选 + 预设） |
| `smart-engine.js.txt` | 原 `src/lib/rules.js` 里「智能重命名」整段的原文（`SMART_OPS` / `SMART_PRESETS` / `SPACE_MODES` / `CASE_MODES` / `applySmart` 及其全部辅助表：繁简映射、全角半角、中文数字等） |
| `rules-with-smart.js.bak` | 移除前的完整 `rules.js` |

## 如果要恢复

1. 把 `smart-engine.js.txt` 的内容插回 `src/lib/rules.js`（放在「查找替换」之后）；
2. `computeTargetName` 里补回 `case 'smart': return applySmart(entry.name, rules.smart).name`；
3. `createDefaultRules()` 里补回 `smart` 默认值（见 `rules-with-smart.js.bak`）；
4. `src/App.vue` 的 `MODES` 加回 `{ value: 'smart', label: '智能重命名', icon: 'wand' }`，
   模板里加回 `<ModeSmart v-else-if="state.mode === 'smart'" :model="state.rules.smart" :sample="sample" />` 与对应 import；
5. 把 `ModeSmart.vue` 放回 `src/components/`，重新 `pnpm build`。

对应断言也可从 `.tools/check-rules.mjs` 的历史版本里取回（原第 61–79 行「智能重命名」段落）。
