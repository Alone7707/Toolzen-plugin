# 宿主文件能力对接说明（批量重命名插件 ↔ ToolZen）

> 本文最初是一份「给宿主的能力需求单」。官方文档已经更新并开放了全部所需能力
> （[文件](https://docs.toolzen.top/api/file)、[清单](https://docs.toolzen.top/manifest)、
> [权限与能力矩阵](https://docs.toolzen.top/permissions)、[事件、类型与错误](https://docs.toolzen.top/api/contracts)），
> 插件 **2.0.0** 已按新契约接入并声明权限。本文改为记录「官方契约 → 插件实现 → 验收」的对应关系，
> 供后续维护、回归与排障使用。

---

## 1. 官方已开放的能力与插件调用点

| # | 官方能力 | 官方接口 / 声明 | 权限 | 插件里的调用点 | 缺失时（旧客户端）的表现 |
| :-: | --- | --- | --- | --- | --- |
| 1 | 剪贴板文件快捷识别 | `clipboardRules[].matchType: "file"`（等价写法 `features[].cmds: [{ "type": "file" }]`） | `clipboard:read` | `manifest.json` 两条声明都写了 | 复制文件后呼出不会出现本插件候选 |
| 2 | 进入动作带文件数组 | `enterAction = { code: "clipboard", type: "file", payload, files }` | `clipboard:read` | `recognizeFiles()` 第一优先读 `enterAction.files` | 退回读 `payload` 文本 |
| 3 | 读取剪贴板文件列表 | `api.readClipboardFiles(): Promise<string[]>` | `clipboard:read` | `bridge.readClipboardFiles()` | 返回空数组，插件提示改用拖放/对话框 |
| 4 | 拖放 / 粘贴文件反查路径 | `api.getPathForFile(file): string` | 无需权限 | `bridge.resolveDroppedPaths()` 首选，桥 `getDroppedPath` 兜底 | 退回 `window.toolzen.getDroppedPath`、再退回 `File.path` |
| 5 | 读取文件元信息 | `api.file.scan(paths, options)` → `{ ok, entries, errors, truncated }` | `file:read` | `bridge.scanPaths()` / `ingestPaths()` | `NOT_SUPPORTED`，列表只能靠路径文本拼名字 |
| 6 | 目标是否存在 | `api.file.exists(paths)` → `{ ok, exists }` | `file:read` | `bridge.existingPaths()`（冲突检测） | 返回 `null`（视为未知），改用本地重名检测 |
| 7 | 登记授权路径 | `api.file.grant(paths)` → `{ ok, granted, rejected }` | `file:write` | `bridge.grantPaths()`，在 `ingestPaths()` 里先 grant 再 scan | 空操作，写入最终会被拒 |
| 8 | 批量重命名 | `api.file.rename({ items, dryRun, onConflict, continueOnError })` → `{ ok, results, items, applied }` | `file:write` | `bridge.renameBatch()`；`execute()` 先 `dryRun`，`runRename()` 落盘 | 主按钮降级为「复制重命名脚本」（PowerShell） |
| 9 | 在文件管理器中定位 | `api.file.reveal(path): Promise<boolean>` | `file:read` | `bridge.reveal()` | 按钮提示不支持 |
| 10 | 主窗体按内容撑高 | `api.setExpendHeight(height, { minimumHeight })` | 无需权限 | `setupHost()` 里 `setExpendHeight(780, { minimumHeight: 520 })` | 高度由用户自己拉 |

这张表的运行版本（逐项探测「可用 / 缺失」）原本以「宿主能力」弹层呈现在插件界面里，
2.0.3 起已按需求移除并存档到 `.tools/removed-host-panels/`；插件现在只按能力静默降级，不向用户展示这些信息。

---

## 2. 清单声明（`manifest.json`）

```json
{
  "permissions": ["file:dialog", "file:read", "file:write", "clipboard:read", "clipboard:write"],
  "features": [
    {
      "code": "main",
      "cmds": [
        "重命名", "批量重命名", "rename", "改名",
        { "type": "file" },
        { "type": "regex", "match": "^(?:[A-Za-z]:[\\\\/]|\\\\\\\\|/)[^\\n]*(?:\\n(?:[A-Za-z]:[\\\\/]|\\\\\\\\|/)[^\\n]*)*$", "flags": "" }
      ]
    }
  ],
  "clipboardRules": [
    { "name": "复制的文件", "matchType": "file", "...": "..." },
    { "name": "文件路径列表文本", "matchType": "regex", "regex": "…", "regexFlags": "i" }
  ]
}
```

两条声明分工明确，互不冲突（`clipboardRules` 上限 8 条，插件用 2 条）：

- `matchType: "file"` → 用户**复制文件/文件夹**后呼出，宿主走「快捷识别」链路；
- `matchType: "regex"` → 用户复制的是**路径文本**（`Shift+右键 → 复制为路径`、编辑器里粘贴的路径清单）时的兜底。

`regex` 保持短小、锚定整串、每行必须以绝对路径开头，避免误抢占其他插件的剪贴板入口。

---

## 3. 文件是「怎么进来的」：五条识别路径

`recognizeFiles()` 按下面的顺序依次尝试，命中即停；`onPluginEnter` 收到新动作时走同一套逻辑。

| 顺序 | 入口 | 触发方式 | 界面上的来源标签 |
| :-: | --- | --- | --- |
| 1 | `enterAction.files` | 点「快捷识别」候选卡片进入 | 进入动作带来的文件 |
| 2 | `enterAction.payload` / `initialText` 里的绝对路径 | regex / 指令命中、跳转载荷 | 进入动作里的文件路径 |
| 3 | `api.readClipboardFiles()` | 剪贴板持有文件时按插件名打开（独立窗口里 `files` 会被规范化，所以这一步不能省） | 剪贴板里复制的文件 |
| 4 | `api.getPathForFile(file)` | 文件拖进插件窗口，或 Ctrl+V 粘贴进插件窗口 | 拖放进来的文件 / 粘贴进来的文件 |
| 5 | `api.showOpenDialog()` | 「添加文件」「添加文件夹」按钮 | 手动选择的文件 |

来源标签不再单独占一行，改为「重新识别」按钮的悬停提示，同时写在头部的 `data-source` / `data-count` 上
（窄窗下三个工具按钮只留图标，就是为了头部永远只有一行）。

同一个指纹（规范化大小写与分隔符后排序）只入列一次，重复呼出不会重复插入。
第 3 步在 Windows 上约 0.5 秒（宿主问一次 PowerShell，内部缓存 1 秒），因此**只在进入时调一次**，
不做轮询、不放在定时器里。

---

## 4. 授权集合与安全模型

官方文档明确的护栏：`file.rename` **只受理本会话已登记进授权集合的路径**，这个集合由宿主维护、
不落盘、重启清空。登记来源：

| 来源 | 谁登记 |
| --- | --- |
| 剪贴板里的文件 | 宿主自动登记 |
| 文件对话框选中的路径 | 宿主自动登记 |
| 粘贴进搜索框的文件 | 宿主自动登记 |
| **拖进插件自己拖放区 / 插件自己拼出的路径** | **插件必须显式 `api.file.grant()`** |

插件的做法：`ingestPaths()` 里先 `grant(paths)` 再 `scan(paths)`，对已登记路径是空操作；
`grant` 返回的 `rejected` 逐项提示给用户，不静默失败。任何情况下插件都不会去碰授权集合之外的路径：
宿主会以 `ENOT_ALLOWED` 拒绝，或把该项标成 `reason: "not-granted"`，两者在界面上都有对应的中文说明。

---

## 5. 契约细节（实现时容易踩的点）

1. **信封返回**：`scan` / `exists` / `rename` / `grant` 都返回对象，逐项结果在 `results` / `items` / `entries` 里，
   顶层 `ok` 只在全部成功时为 `true`，`code` 取第一条失败项的错误码。插件不使用任何抛异常路径。
2. **未声明权限时不抛错，返回空信封**：`scan` → `{ ok: false, code: "NOT_SUPPORTED", entries: [] }`、
   `exists` → `{ ok: false, code: "NOT_SUPPORTED", exists: [...] }`、
   `reveal` → `false`、`readClipboardFiles` → `[]`、
   `rename` → 逐项 `NOT_SUPPORTED` + `items[].reason: "permission-denied"`、
   `grant` → `{ ok: false, granted: [] }` 且 `rejected` 逐项 `permission-denied`。
3. **`exists` 未授权时返回的是「与入参等长的全 `false`」**，那是没权限、不是「都不存在」。
   所以插件只在 `ok === true` 时采信 `exists`，否则按「未知」处理（`bridge.existingPaths()` 返回 `null`），
   避免把冲突误判成安全。
4. **`items[].reason` 词表 → 界面文案**：`permission-denied` / `invalid` / `missing` / `not-granted` /
   `cross-directory` / `same-path` / `target-exists` / `target-directory` / `failed`
   （`reasonText()` 一一映射，失败清单里直接显示原因而不是干巴巴的错误码）。
5. **单次上限 5000 项**：插件在执行前拦截并提示分批，不把超限批次交给宿主。
6. **`dryRun`**：`applied` 为空、`items[].status` 为 `planned`；真正落盘时 `applied` 就是撤销依据
   （把 `from`/`to` 对调并逆序再调一次 `rename`）。
7. **不要直连 `window.toolzen`**：bridge 层不做权限检查，直接用会绕过插件声明的权限。
   插件只在 `api.getPathForFile` 不存在时才退回桥方法，仅用于兼容旧客户端。
8. **`File.path` 已移除**（Electron 32），拖放/粘贴必须走 `api.getPathForFile()`，且要判断返回值——可能为空串。
9. **派生路径必须先 `grant` 再改**：选文件夹时展开出来的子路径、以及撤销时用的「改名后的新名字」，
   都不是用户直接交出来的路径，不登记就会被宿主拒。`bridge.renameBatch()` 因此在每次 `rename`（含 `dryRun`）
   之前，对本批全部 `from` 路径先做一次 `grant`，重复登记按官方说法是无害空操作。

---

## 6. 降级矩阵

| 能力 | 新宿主（含文件能力） | 旧客户端（无文件能力） |
| --- | --- | --- |
| 复制文件 → 呼出识别 | 「快捷识别」候选卡片直接进入 | 候选不出现；可用 `Shift+右键 → 复制为路径` 文本兜底 |
| 拖放 / 粘贴文件 | `getPathForFile` → `grant` → `scan` | 桥方法兜底，拿不到路径时提示改用对话框 |
| 列表信息 | 名称 / 扩展名 / 大小 / 时间齐全 | 只有路径文本里的文件名 |
| 冲突检测 | `exists` + 本地重名检测双层 | 仅本地重名检测 |
| 执行改名 | `dryRun` 预检 → `rename` 落盘 → 一键撤销 | 主按钮变「复制重命名脚本」，用户在 PowerShell 里执行 |

降级是**自动**的：所有调用都先探测再使用，任一项缺失都不会抛错，也不会向用户弹出任何 API/诊断信息。

---

## 7. 验收用例与自动化

自动化（在本目录执行）：

```bash
pnpm build
node .tools/check-manifest.mjs   # 77 项：字段、权限白名单、file 声明与权限一致性、正则行为
node .tools/check-rules.mjs      # 46 项：四种重命名引擎
node .tools/serve.mjs . 4605     # 另开一个终端
node .tools/shot.mjs http://127.0.0.1:4605/.tools/harness/index.html
```

`shot.mjs` 会跑 29 屏并打印断言，其中与文件能力直接相关的几屏：

| 截图 | 验证点 | 已确认输出 |
| --- | --- | --- |
| `28-undo-setup` / `29-undo-restored` | **授权集合回归**：剪贴板文件改名后撤销 | toast「已重命名 1 个文件」→「已还原 1 个文件」 |
| `11-confirm-sheet` / `13-after-undo` | 文件夹入口（子路径是派生路径）执行后撤销 | toast「已还原 1 个文件」 |
| `17-clipboard-files` | `readClipboardFiles` 链路 | 来源「剪贴板里复制的文件 3 个」，3 行 |
| `18-clipboard-text` | `payload` 路径文本链路 | 来源「进入动作里的文件路径 2 个」，2 行 |
| `19-paste-files` | 粘贴文件 → `getPathForFile` | 来源「粘贴进来的文件 1 个」，1 行 |
| `20-legacy-empty` | 旧客户端无文件能力时静默降级 | 列表 0 行，主按钮「复制重命名脚本」 |
| `21-mock-clipboard` / `22-mock-empty-clipboard` | 新宿主：剪贴板有文件 / 没有文件 | 3 行 / 0 行（不误报成「接口不存在」） |

宿主侧行为的手工验收（在真实客户端里做一次即可）：

| 用例 | 期望 |
| --- | --- |
| 选择文件夹后改名 3 个文件 | 全部成功，`results` 逐项 `ok` |
| 改名到已存在的其他文件名 | 该项 `EEXIST` / `reason: target-exists`，其余成功 |
| `a↔b` 互换 | 通过临时名完成，两者都成功 |
| `a→b, b→c, c→a` 三环 | 三者都成功 |
| `a.txt → A.txt`（Windows） | 成功，不报 `EEXIST` |
| 传入列表之外的路径 | `ENOT_ALLOWED` / `not-granted`，磁盘无变化 |
| `to` 在别的目录 | `ENOT_ALLOWED` |
| 目标名含 `?` 或以 `.` 结尾 | `EINVAL` |
| `dryRun: true` | 不做任何磁盘变更，返回逐项预检结果 |
| 重命名后撤销 | 名称全部还原（插件会在撤销前先 `grant` 改名后的新路径） |
| 未声明 `file:write` | 逐项 `NOT_SUPPORTED`，插件显示降级提示（声明已补齐，此项用于回归） |

---

## 8. 版本与后续

- 插件 2.0.0 起声明 `file:read` / `file:write`；宿主版本需支持文件能力，否则自动走降级路径（见 §6）。
- 权限声明必须与实际行为一致：插件用到 `file.scan` / `exists` / `reveal` 就声明 `file:read`，
  用到 `grant` / `rename` 就声明 `file:write`，`.tools/check-manifest.mjs` 会逐项核对。
- 若后续要支持「移动到其他目录」「删除文件」等，建议新增独立权限（如 `file:move` / `file:delete`），
  不要扩大 `file:write` 的语义；插件侧仍按「先探测、再降级」的方式接入。
