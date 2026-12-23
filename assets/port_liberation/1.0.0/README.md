# 端口释放大师

ToolZen 插件：扫描本机监听端口，展示占用进程的 CPU、内存、监听地址与启动时间，支持搜索、协议/范围筛选、排序分页、进程详情、结束进程释放端口，以及 AI 分析端口风险。

## 文件结构

```text
portliberation/
  manifest.json
  vite.config.js
  src/
    App.vue                    主界面：扫描、筛选、分页、释放流程
    components/
      PortTable.vue            端口列表与空状态
      ReleaseDialog.vue        结束进程前的二次确认
      DetailDrawer.vue         进程详情
      AiDialog.vue             本地风险规则 + AI 分析
    lib/
      bridge.js                宿主 API 适配与降级（唯一与宿主交互的层）
      ports.js                 数据归一化、筛选、排序、分页、本地风险规则
      analysis.js              AI 提示词与分析请求
      format.js                数字/字节/时间格式化
  preview/                     浏览器预览（不打包进插件）
  public/icon.svg
  dist/                        上传给客户端的产物
```

## 运行

```bash
npm install
npm run build      # 生成 dist
npm run dev        # 持续构建
```

上传时只提交 `dist` 目录。

## 宿主能力契约

插件通过 `api` prop 调用宿主。端口能力封装在 `src/lib/bridge.js`，优先按以下路径查找：

| 用途 | 调用方式 | 返回 |
|---|---|---|
| 枚举监听端口 | `api.ports.list()` | `{ ok: true, ports: PortEntry[] }`，也接受直接返回数组 |
| 结束进程 | `api.ports.kill({ pid, port, protocol, force, confirmed })` | `{ ok: boolean, code?, message? }` |

`PortEntry` 字段（除 `port` 外都可缺省，插件会做归一化）：

| 字段 | 类型 | 说明 |
|---|---|---|
| `port` | `number` | 端口号，必填；缺失的记录会被丢弃 |
| `protocol` | `'TCP' \| 'UDP'` | 不区分大小写，默认 TCP |
| `host` / `address` | `string` | 监听地址，`0.0.0.0`、`::` 视为对外暴露 |
| `pid` | `number` | 进程号；`0` 视为系统进程 |
| `name` / `processName` | `string` | 进程名 |
| `command` | `string` | 可执行文件完整路径与命令行 |
| `cpu` | `number` | CPU 百分比（0–100）。若宿主给的是 0–1 比例，请同时传 `cpuRatio: true` |
| `memoryBytes` | `number` | 内存字节数；也接受 `memory: "18.3 MB"` |
| `startedAt` | `number \| string` | 启动时间，毫秒/秒时间戳或 ISO 文本 |
| `protected` | `boolean` | 标记为受保护的系统进程，插件会禁用释放按钮 |

结束进程的错误码会翻译成中文提示：`unsupported`、`denied` / `permission-denied`、`elevated`、`not-found`、`protected`、`invalid`、`timeout`。

AI 分析使用官方 `api.ai()`（`ai:chat`），通过 `api.hasCapability('ai:chat')` 判断可用性；不可用时只展示本地风险规则。

## 兼容与降级

- 宿主没有 `api.ports.*`：显示演示数据、顶部黄条说明，所有释放按钮禁用，不会调用任何进程操作。
- 宿主没有 AI：隐藏「AI 分析」按钮，本地规则仍然可用。
- 结束进程失败：保留确认弹窗并显示具体原因，列表不刷新。
- 受保护进程：列表与详情中的释放按钮都禁用，确认弹窗只保留「知道了」。

## 浏览器预览

`preview/` 用假的 `api` 渲染同一份组件，便于在没有客户端时检查界面：

```bash
npx vite build --config vite.preview.config.js --outDir ../preview-dist --emptyOutDir
npx vite preview --config vite.preview.config.js --outDir ../preview-dist --port 5201
```

- `/`：模拟完整的端口能力（含结束进程）。
- `/fallback.html`：模拟宿主完全没有端口能力。

## 安全约定

- 结束进程必须由用户点击「释放」并二次确认，插件不会自动清理。
- 受保护进程（`protected` 或 `pid === 0`）一律不允许释放。
- `shellOpenPath` 只传目录，不传可执行文件，避免「定位」变成启动程序。
- 插件不拼接、不执行任何 shell 命令，进程操作全部由宿主在主进程完成。

开发文档：[ToolZen 插件开发文档](https://docs.toolzen.top/api/plugin-api.html)
