# 批量重命名（ToolZen 插件）

复制多个文件后呼出主窗体即可识别并批量改名：四种方式实时预览，执行前做冲突检测，执行后可一键撤销。

```
src/
  App.vue                    外壳：入口识别、模式切换、状态、执行与撤销
  main.js                    导出根组件
  components/
    AppHeader.vue            顶部单行：标题、模式切换、重新识别（窄窗仅图标 + 悬停说明）
    ModeFindReplace.vue      查找替换（多规则、正则、作用于扩展名）
    ModeInsert.vue           插入内容（文本 / 序号 / 文件信息 × 开头 / 指定位置 / 末尾）
    ModeAutoNumber.vue       自动编号（前面字符 + 编号 + 后面字符）
    ModeManual.vue           手动编辑（整列粘贴、模板重排、序号填充）
    FileList.vue             文件列表、差异高亮、手动改名输入、空状态引导
    BottomBar.vue            导入、过滤、排序、已选统计、执行入口
    SequenceCard.vue         编号设置卡片（浮起时两列网格排布，自动编号与插入内容共用）
    SegChip.vue / UiField.vue / UiIcon.vue   基础控件
  lib/
    rules.js                 四套规则引擎与默认配置
    files.js                 条目模型、路径工具、路径文本解析、排序过滤、名称校验、脚本生成
    format.js                序号（阿拉伯 / 中文 / 罗马 / 字母 / 带圈）、日期、容量格式化
    bridge.js                宿主能力封装（文件 API、剪贴板文件、拖放路径、文件对话框、剪贴板）
```

> 早期版本里的「识别诊断」「宿主能力」两个面板是开发调试用的，已按需求从插件界面移除；
> 源码存档在 `.tools/removed-host-panels/`，需要时可直接回滚。

## 入口：复制文件 → 呼出 → 识别 → 打开

进入插件时按下述顺序识别文件，可随时点右上角「重新识别」（悬停会提示这一批文件是从哪来的，识别来源也记在头部的 `data-source` 上）：

| 顺序 | 来源 | 说明 |
| :-: | --- | --- |
| 1 | 快捷识别候选 | 复制文件/文件夹后呼出，宿主按 `clipboardRules[].matchType: "file"` 把本插件列为候选；进入动作带 `type: "file"`、`files` 与 `payload` |
| 2 | 剪贴板文件 | `api.readClipboardFiles()`（需要 `clipboard:read`）；独立窗口里 `enterAction.files` 会被规范化，所以这一路不能省 |
| 3 | 剪贴板路径文本 | `Shift + 右键 → 复制为路径` 后呼出；`initialText` / `enterAction.payload` / 剪贴板文本里的绝对路径逐行解析 |
| 4 | 拖放 | 文件（夹）拖到窗口任意位置，用 `api.getPathForFile` 反查真实路径并 `api.file.grant` 登记授权 |
| 5 | 粘贴 | 复制文件后在插件窗口按 Ctrl+V，同样走 `api.getPathForFile` + `grant` |
| 6 | 手动选择 | 左下角「添加文件 / 添加文件夹」（`file:dialog`） |
| 7 | 示例数据 | 没有宿主文件能力时的界面预览 |

`manifest.json` 同时声明了 `clipboardRules[].matchType: "file"`、`features[].cmds` 里的 `{ "type": "file" }`
以及一条路径文本正则：文件走「快捷识别」，路径文本走正则，两条链路互不冲突。

## 功能

- **四种模式**（互斥，同一时刻只有一种在生效，切换即重新预览）
  - 查找替换：多条规则按顺序执行，支持正则、区分大小写、是否替换扩展名，查找词有历史下拉。
  - 插入内容：固定文本、序号、文件信息（原名/扩展名/大小/修改/创建/所在目录/上级目录/完整路径/名称长度），插入到开头、指定字符位置或末尾。
  - 自动编号：序号前面字符 + 编号 + 后面字符组成新名，也可保留原名只把编号插到首尾；开始序号、序号类型（9 种）、固定位数、步长。
  - 手动编辑：列表内的名称直接编辑，支持从 Excel 粘贴整列、按模板（`{name}`、`{index}`、`{date}`、`{ext}`、`{folder}`、`{size}`）重排、一键序号填充。
- **列表与预览**：自然序排序、按名称/路径/修改时间/创建时间/大小/扩展名排序、关键字与扩展名过滤、只看勾选；新名称里改动部分高亮；逐项显示「就绪 / 未变化 / 名称无效 / 列表内重名 / 已存在同名」。
- **执行**：落盘前先 `api.file.rename({ dryRun: true })` 预检（单次上限 5000 项，超出即提示分批）；有冲突时弹确认框，可「跳过问题项执行」或「自动去重后执行」；失败项显示宿主给出的原因（未授权、目标已存在、跨目录……）；执行后保留 `applied`，可一键撤销。
- **授权集合**：宿主只认「用户交出来的路径」，而选文件夹展开出的子路径、撤销时用的「改名后的新名字」都是插件派生路径，所以每次 `rename`（含撤销与 `dryRun`）前都会先 `api.file.grant` 登记本批源路径 —— 少了这一步，真机上撤销必然报 `ENOT_ALLOWED`。
- **拖放与粘贴**：窗口内任意位置拖入文件/文件夹；也支持粘贴一串绝对路径；路径统一用 `api.getPathForFile` 还原。
- **主题与记忆**：跟随宿主深浅色；模式、排序、规则、查找历史通过 `api.db` 记忆。

## 运行前提：宿主能力

插件按**「先探测、再降级」**的方式接入官方文件能力（[文档](https://docs.toolzen.top/api/file)），
所以同一份产物在旧客户端上也不会报错：

| 能力 | 宿主提供时 | 宿主没有时（旧客户端） |
| --- | --- | --- |
| 剪贴板文件识别 | 复制文件后呼出即出现「快捷识别」候选 | 改用「路径文本 / 拖放 / 粘贴 / 手动选择」 |
| 文件读取 `file:read` | 名称、扩展名、大小、时间、是否目录 | 列表只显示路径文本里的文件名 |
| 文件写入 `file:write` | `dryRun` 预检 → 落盘 → 一键撤销 | 「执行重命名」变「复制重命名脚本」（PowerShell） |

插件自身不再展示任何宿主能力/诊断信息，只按能力静默降级。
排障用的「宿主能力矩阵」与「识别诊断」已移到 `.tools/removed-host-panels/`（含说明），需要时回滚即可。

官方契约与插件调用点的逐条对应、降级矩阵和验收用例见 [`HOST-FILE-API.md`](./HOST-FILE-API.md)。

## 开发与构建

```bash
pnpm install
pnpm dev      # 持续构建
pnpm build    # 生成 dist
```

客户端调试与后台上传都选择构建后的 `dist` 目录（包含 `manifest.json`、`index.js` 与 `icon.png`）。Vue 由宿主通过 `window.Vue` 提供，构建产物不重复打包 Vue。

## 插件图标

`icon.png`（256×256，蓝色圆角方块 + 文稿 A→B + 铅笔）随包上传，清单里写的是**包内相对路径**：

```json
{ "icon": "icon.png" }
```

- 源图存在 `.tools/logo-source.png`，重新生成：`node .tools/make-logo.mjs .tools/logo-source.png icon.png 256`
  （脚本会自动裁掉四周透明留白、留 2% 边距并缩放到正方形；`LOGO_PAD=0.08` 可调留白）。
- 客户端按 42×42 用 `object-fit: cover` 显示，所以图标必须是**正方形**，非正方形会被裁切。
- `check-manifest.mjs` 会校验：图标路径是包内相对路径、文件确实打进了 `dist`、且是正方形。
- 目视核对：`node .tools/preview-icon.mjs icon.png .tools/shots` 会按 42/60/96 与深色背景渲染一张对比图。

## 本地自检

`.tools/` 里有不参与打包的调试工具：`check-rules.mjs`（规则引擎断言 46 项）、`check-manifest.mjs`（清单字段、权限、图标与正则校验 80 项）、
`harness/`（用假宿主真实渲染插件，支持新宿主 `?api=mock` 与旧客户端 `?api=legacy`；`?api=mock` 会**严格校验授权集合**，
用来回归撤销这类派生路径问题）、`shot.mjs`（Playwright 逐屏截图 29 张）、
`audit-narrow.mjs`（窄窗布局审计）。用法见 [`.tools/README.md`](./.tools/README.md)。

界面按真实客户端窗口尺寸（约 751×517 CSS px）验收：头部放不下时右侧一组整体换行、模式胶囊永不换行、
窄窗收起「修改时间」列并加宽两列文件名。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| `file:read` | 读取用户交给插件的文件信息：`api.file.scan` 填列表、`api.file.exists` 查冲突、`api.file.reveal` 定位结果 |
| `file:write` | 在本次会话的授权范围内改名：`api.file.grant` 登记拖放/粘贴进来的路径、`api.file.rename` 落盘与撤销 |
| `clipboard:read` | 识别剪贴板里的文件（`api.readClipboardFiles`）与路径文本；「从剪贴板粘贴」整列名称 |
| `clipboard:write` | 复制重命名脚本（旧客户端兜底） |
| `file:dialog` | 「添加文件 / 添加文件夹」的系统选择对话框 |

写入的真实护栏不是权限字符串，而是宿主维护的**本次会话授权路径集合**：剪贴板文件、对话框选中的路径、
粘贴进搜索框的文件由宿主自动登记，拖进插件自己拖放区的文件由插件显式 `grant`。插件不会触碰集合之外的路径。
