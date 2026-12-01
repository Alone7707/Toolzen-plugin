# 已移除：宿主能力矩阵 / 识别诊断（2.0.3）

这两个面板原本挂在插件头部右侧（「宿主能力」「识别诊断」两个按钮），
2.0.3 按需求**从插件界面移除** —— 它们是开发排障信息，不该出现在用户面前。

移除范围：

- `src/components/AppHeader.vue`：删掉两个按钮与 `show-api-request` / `show-diagnose` 事件。
- `src/App.vue`：删掉 `host-api` / `diagnose` 两个弹层、`showApiRequest()` / `showDiagnose()` /
  `copyDiagnose()` / `openDoc()`、以及只服务于这两个弹层的 CSS（`.tzr-api-*` / `.tzr-diag-*`）。
- `src/lib/hostApi.js`、`src/lib/diagnose.js`：整个模块移到这里存档。

## 需要回滚时

1. 把 `hostApi.js.txt` / `diagnose.js.txt` 复制回 `src/lib/`，去掉 `.txt` 后缀；
2. 从 git 历史或本文档的说明恢复 `App.vue` / `AppHeader.vue` 里的按钮与弹层；
   （两个弹层的模板结构见下，逻辑函数体就在本目录的两个模块里，都是自包含的。）
3. `.tools/shot.mjs` 里对应的断言段（原「宿主能力矩阵」「识别诊断」）也要一并恢复。

## 弹层模板（原样，供回滚）

```vue
<!-- host-api：插件声明 vs 当前宿主提供 -->
<div v-else-if="state.sheet.kind === 'host-api'" class="tzr-sheet-body">
  <p class="tzr-sheet-line">
    插件已按官方文件能力文档接入（<b>{{ state.sheet.summary }}</b>）。
    下面标出每一项对应的声明写法或接口，以及当前宿主是否提供；
    缺失的项插件会自动降级，不会报错。
  </p>
  <ul class="tzr-api-list">
    <li v-for="item in state.sheet.rows" :key="item.id">
      <div class="tzr-api-head">
        <span class="tzr-api-state" :class="item.supported === null ? 'is-manifest' : item.supported ? 'is-ok' : 'is-missing'">
          {{ item.supported === null ? (item.kind === 'manifest' ? '清单声明' : '运行决定') : item.supported ? '可用' : '缺失' }}
        </span>
        <span class="tzr-api-title">{{ item.title }}</span>
        <span v-if="item.permission !== '无需权限'" class="tzr-api-tag is-perm">{{ item.permission }}</span>
      </div>
      <code class="tzr-api-code">{{ item.api }}</code>
      <p class="tzr-api-purpose">{{ item.purpose }}</p>
    </li>
  </ul>
</div>

<!-- diagnose：实时探测结论 + 明细 -->
<div v-else-if="state.sheet.kind === 'diagnose'" class="tzr-sheet-body">
  <p class="tzr-sheet-line">
    <b :class="state.sheet.busy ? '' : 'is-warn'">{{ state.sheet.busy ? '正在读取…' : state.sheet.summary }}</b>
  </p>
  <ul class="tzr-diag-list">
    <li v-for="row in state.sheet.rows" :key="row.label" :class="`is-${row.tone}`">
      <span class="tzr-diag-label">{{ row.label }}</span>
      <span class="tzr-diag-value">{{ row.value }}</span>
      <span v-if="row.hint" class="tzr-diag-hint">{{ row.hint }}</span>
    </li>
  </ul>
</div>
```

对应样式（`.tzr-api-list` / `.tzr-api-head` / `.tzr-api-title` / `.tzr-api-tag` / `.tzr-api-state` /
`.tzr-api-code` / `.tzr-api-purpose` / `.tzr-api-fallback` / `.tzr-diag-list` / `.tzr-diag-label` /
`.tzr-diag-value` / `.tzr-diag-hint`）原本在 `App.vue` 的 `<style>` 末尾，可按原类名重建。
