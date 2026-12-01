# 本地自检工具（不参与插件打包）

这里的东西只服务于开发调试，`dist` 里不会包含它们，也不会被上传。

| 文件 | 作用 |
| --- | --- |
| `check-rules.mjs` | 直接跑 `src/lib` 的规则引擎断言（46 条：查找替换、插入、编号、路径文本解析、校验、循环改名、脚本转义）。`node .tools/check-rules.mjs` |
| `check-manifest.mjs` | 按官方 `manifest.md` / `permissions.md` 离线校验 `manifest.json` / `dist/manifest.json`（80 项：必填字段、长度限制、权限白名单、**用到的文件接口与声明权限是否一致**、`matchType: "file"` 声明、**图标是包内相对路径 / 确实打进 dist / 是正方形**、正则可编译、正则行为与回溯耗时）。`node .tools/check-manifest.mjs` |
| `harness/index.html` | 用本机 Vue 渲染插件真实产物，容器跟随视口（真实客户端窗口约 751×517 CSS px，必须能在窄窗口下验收）。可切换四种模式：`?api=mock`（**按官方文件能力契约实现的新宿主**）、`?api=mock&clip=1`（同上 + 剪贴板里持有文件）、`?api=legacy`（**旧客户端：只有文本剪贴板，没有文件能力**）、无参数（无宿主 api）；`?text=<路径文本>` 模拟 regex 指令命中 |
| `harness/mock-api.js` | 假宿主实现：`createMockApi`（`scan` / `exists` / `grant` / `rename` / `reveal` 的官方信封契约 + `readClipboardFiles` / `getPathForFile` / `shellOpenExternal`，并**按官方语义严格维护「本会话授权路径集合」**：`rename` 只受理集合内的源路径，其余逐项 `reason: "not-granted"`，用来回归撤销/文件夹展开这类派生路径）与 `createLegacyHostApi`（旧客户端能力，用于验证降级行为） |
| `serve.mjs` | 极简静态服务，给 harness 提供 http 环境（ESM 不能从 file:// 加载）。`node .tools/serve.mjs <项目根> 4599` |
| `shot.mjs` | Playwright 脚本：加载页面，跑完 29 个关键交互并截图到 `shots/`，并打印断言（各入口识别结果、改名与撤销结果、**自动编号面板高度与字段压字**、**宽窗 1398×950 与窄窗 751×517 的头部/列表布局**）。`node .tools/shot.mjs <url>` |
| `audit-narrow.mjs` | 窄窗布局审计：按指定尺寸（默认 751×517）遍历各模式与弹层，列出所有横向裁剪/越界元素与溢出像素。`node .tools/audit-narrow.mjs <url> [宽] [高]` |
| `make-logo.mjs` | 从源图生成插件图标 `icon.png`：自动裁掉透明留白、留 2% 边距、缩放到正方形（纯 Node PNG 编解码，无图形库依赖）。`node .tools/make-logo.mjs .tools/logo-source.png icon.png 256`（`LOGO_PAD` 调留白） |
| `preview-icon.mjs` | 按客户端真实显示尺寸（42×42 磁贴、60×60 详情页、深色背景、96×96）渲染图标对比图，用于目视核对。`node .tools/preview-icon.mjs icon.png .tools/shots` |
| `logo-source.png` | 插件图标的原始设计稿（1254×1254 透明底 PNG），改图标时的输入 |
| `probe-clipboard.ps1` | 在 STA 线程里枚举系统剪贴板格式（验证「复制文件」后剪贴板有没有文本）。需交互桌面会话 |
| `probe-clipboard-page.mjs` | 从 Chromium 渲染层视角读剪贴板（`navigator.clipboard.read/readText` + 模拟 Ctrl+V 的文件） |
| `crop.mjs` | 截图局部裁剪放大，核对像素细节 |
| `shots/` | 自检截图（空状态、查找替换、插入内容、自动编号、手动编辑、冲突确认、执行、撤销、排序菜单、过滤栏、深色模式、剪贴板文件识别、路径文本识别、粘贴文件、旧客户端降级、新宿主剪贴板、**授权集合回归（改名 → 撤销）**、**窄窗 751×517 下的列表 / 手动编辑 / 执行弹层**、图标在真实显示尺寸下的对比图） |
| `removed-host-panels/` | 按需求移除的「宿主能力矩阵」「识别诊断」存档（两个模块原文 + 弹层模板 + 回滚步骤），需要时可恢复 |
| `measure-panels.mjs` | 规则面板高度测量：逐个模式打印面板高度、编号卡片高度与列表可同时看到的行数（「面板别占太大位置」的量化验收）。`node .tools/measure-panels.mjs <url> [宽] [高]` |
| `peek.mjs` | 指定模式与尺寸快速截一张图，用于目视核对。`node .tools/peek.mjs <url> <模式> [宽] [高] [输出名]` |
| `real-client-report.png` | 真机反馈的故障截图 ①（2×，约 751×517 CSS px）：模式胶囊被挤成一字一行、右侧一组压住胶囊。窄窗验证的对照基准 |
| `real-client-number-panel.png` | 真机反馈的故障截图 ②：自动编号的编号卡片竖排 5 行、把规则面板撑到 344px。面板高度回归的对照基准 |
| `removed-smart-mode/` | 按需求移除的「智能重命名」模式存档（组件 + 引擎原文 + 清单差异），需要时可回滚 |

浏览器可执行文件：脚本默认使用`%LOCALAPPDATA%\ms-playwright\chromium-1228\chrome-win64\chrome.exe`
（本机缓存的 Chromium）。换机器时用 `CHROME_PATH` 环境变量覆盖即可。

## 用法

```bash
node .tools/check-rules.mjs                       # 规则引擎断言
node .tools/check-manifest.mjs                    # 清单字段与正则校验
node .tools/serve.mjs . 4599                      # 起静态服务（后台）
node .tools/shot.mjs http://127.0.0.1:4599/.tools/harness/index.html
node .tools/audit-narrow.mjs http://127.0.0.1:4599/.tools/harness/index.html 751 517
```

`shot.mjs` 会顺带打印关键断言（过滤后的可见行数、表头勾选状态、头部工具按钮个数、
剪贴板文件 / 路径文本 / 粘贴文件三条入口的识别结果、改名与撤销 toast、
自动编号面板高度与字段压字、宽窗与窄窗的头部高度和列表列宽），脚本内的注释标明了每一步在验证什么。

**窄窗是硬性验收项**：真实客户端窗口约 751×517 CSS px（截图 2×），
按住「模式胶囊不换行、右侧一组整体换行、修改时间列收起、根节点无横向/纵向溢出」四条底线检查。
