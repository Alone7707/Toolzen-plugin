# Notion 集成架构（并行开发的共同契约）

## 目标

编辑区里直接：新建 Notion 页面、从 Notion 打开页面编辑后回写、把页面移入回收站。

## 为什么用 API 而不是 MCP

Notion 官方 MCP 是远程托管 + OAuth，面向 Claude Code / Cursor 这类外部 MCP 客户端。
ToolZen 插件跑在宿主渲染进程里，发起不了 OAuth 回调，也无法内嵌 MCP 客户端。
API 只需要一个 Integration Token 加三个 header，走 `api.network.fetch` 由宿主主进程代发。

## 分层

```
src/notion/
  contract.js    共享常量与错误码（已完成，不要改）
  client.js      HTTP 封装：认证、版本头、限速重试、错误映射
  pages.js       页面级操作：搜索、读取、新建、更新、移入回收站
  users.js       读取集成自身的 bot 用户：连接时取默认账户名与工作区
  blocks.js      块级操作：读取块树、追加块、按差异原地更新（applyBlockEdits）
  sync.js        增量差分：LCS 对齐新旧块树，产出 update / inserts / remove
  toNotion.js    Markdown -> Notion blocks
  fromNotion.js  Notion blocks -> Markdown
  store.js       token 与最近页面记录的持久化
components/
  NotionDialog.vue  连接设置 + 页面浏览（搜索/打开/新建/删除）
```

## API 约定

所有请求带：

```
Authorization: Bearer <token>
Notion-Version: 2026-03-11
Content-Type: application/json
```

用 `api.network.fetch`，**不要用全局 fetch**（跨域会被 CORS 拦）。
按 `contract.js` 的 `NOTION_ERROR` 抛错，错误对象形状：

```js
{ code: NOTION_ERROR.FORBIDDEN, message: '...', status: 404, detail: { ... } }
```

## 关键端点

| 操作 | 端点 |
| --- | --- |
| 搜索 | `POST /v1/search` body: `{ query, filter, page_size }` |
| 读页面 | `GET /v1/pages/{id}` |
| 读块 | `GET /v1/blocks/{id}/children?page_size=100` |
| 新建页面 | `POST /v1/pages` body: `{ parent, properties, children }` |
| 更新标题 | `PATCH /v1/pages/{id}` body: `{ properties: {...} }` |
| 移动/删除 | `PATCH /v1/pages/{id}` body: `{ in_trash: true }` |
| 追加块 | `PATCH /v1/blocks/{id}/children` body: `{ children: [...] }` |
| 删块 | `DELETE /v1/blocks/{id}` |

删除用 `in_trash: true`（进回收站，可恢复），**不要用 `erase_content`**（不可逆）。

## 内容同步策略

**不要整页重写**（读全页 → 删光直接子块 → 重新追加）。Markdown 只能表达 Notion 块树的一个子集，整页重写等于把 callout、toggle、子页面、子数据库、同步块、公式等退化后的结果写回去，用户原有内容永久丢失。

正确做法（`sync.js` 的 `diffBlocks` + `blocks.js` 的 `applyBlockEdits`）：

1. `getBlockTree` 读回现有块树（深度上限 24，截断会直接丢内容）
2. `diffBlocks(oldTree, newBlocks, newMarkdown)` 用 LCS 对齐新旧块，产出 `{ update, inserts, remove }`
3. `applyBlockEdits` 按 **update → insert → delete** 顺序执行

块分两类：

- **透明块**（Markdown 能完整往返：段落、标题、列表、to_do、引用、代码、分割线、图片、表格）可更新可删除
- **不透明块**（其余类型，以及带子块的透明块如折叠标题、Notion 托管媒体）永不删除、永不改写，只作为排序锚点

排序与重复的注意事项：

- `afterId` 为 null 时 Notion 是**追加到末尾**，不是插到最前面。页首插入要借第一个旧块当锚点、再把它删掉。
- 未被配对且不需要保留的透明块**一律删除**，内容由新位置重建；否则重排后旧位置和新位置各留一份。
- 宽松匹配（只按文本）必须在每个精确匹配的空隙**内部**单独做，跨空隙整体再匹配会产生交叉配对。

**每次最多 100 个块**，超出要分批追加（`appendBlocks` 已处理）。

## 回归测试里不要用 DOM 判断内容完整性

CodeMirror 6 只把可视区附近的行放进 DOM（滚动到 45% 时约 63 行，文档共 280 行）。
用 `.cm-line` 拼出的文本永远看不到文档末尾，「第 40 节」这类在末尾的断言会假失败。
判断文档是否完整请看状态栏行数（`.sb` 里的「280 行」），它来自文档本身。
`.cm-line` 里还会混入占位提示（`.cm-placeholder`），统计正文时要先排除。

## 数据存储

- token 存 `api.db`，键名 `TOKEN_KEY`，明文。UI 必须提示风险。
- 不写进 `manifest.config`（那份会被复制进清单，等于公开）。
- 最近打开的页面存 `RECENT_KEY`，只留 id/title/url，最多 10 条。

## 必须处理的边界

- 未共享给集成的页面：Notion 返回 404，不是 403。提示要写「可能未共享」。
- 429 限速：读 `Retry-After` 头，最多重试 3 次，指数退避。
- 空页面：没有子块时，Markdown 是空串。
- 不支持的块类型（如 embed、synced_block）：降级为纯文本或跳过，不要抛错。
- 每次请求 `page_size` 最大 100，翻页用 `next_cursor`。

---

## 多账户改造（v1.1）

### 存储结构

```js
// ACCOUNTS_KEY: 'tzmd_notion_accounts'
[
  { id: 'acc_xxx', token: 'secret_...', label: '我的工作区',
    botName: 'MyBot', workspace: 'Acme', addedAt: '2026-...' }
]

// ACTIVE_ACCOUNT_KEY: 'tzmd_notion_active'  →  'acc_xxx'

// RECENT_PREFIX + accountId  →  [ { id, title, url, icon, editedAt } ]
```

旧的两个键（`TOKEN_KEY` / `RECENT_KEY`）在首次读取时迁移成一条账户记录，迁移后删除旧键。

### 契约

- `store.js` 必须提供：`loadAccounts` / `saveAccounts` / `addAccount` / `removeAccount` /
  `updateAccount` / `getActiveAccountId` / `setActiveAccountId` / `loadRecent(api, accountId)` /
  `saveRecent(api, accountId, entry)` / `removeRecent(api, accountId, pageId)` / `migrateLegacy(api)`
- `client.js` 不变，仍接收 `getToken()`
- 所有页面操作函数签名不变，账户切换只影响调用方传入的 token

### 侧边抽屉

连接后窗口最左侧（大纲面板左边）出现一个竖直居中的箭头把手。鼠标移入展开一个面板，移出自动收起（展开后延迟 300ms 再收，避免误关）。面板内：
- 顶部分段控件切换账户
- 账户下展示该账户的全部页面（不只是最近的），可滚动、可分页
- 底部「管理账户」打开现有 NotionDialog

布局：抽屉根节点是 `.tzmd__body` 里 24px 宽的常驻竖条（`flex: 0 0 24px`），大纲与编辑区因此整体右移，收起时不遮挡内容；面板相对该竖条绝对定位、向右浮出 260px。把手常驻可见、24×84px，展开时移到面板右缘并换向而不是隐藏（隐藏会让指针离开触发自动收起）。专注模式下整块隐藏。

### 连接流程

1. `GET /v1/users/me` 校验令牌，取回 bot 名称与 `workspace_name`
2. 成功后才 `addAccount`，账户名留空时依次退回 bot 名、工作区名、「账户 N」
3. 同一令牌重复连接直接切到已有账户，不新增记录
