# hosts 切换插件

查看并管理系统 hosts 文件：按环境保存多套配置，一键写入系统 hosts。

## 功能

- **系统 hosts 查看**：只读展示 `C:\Windows\System32\drivers\etc\hosts`（macOS / Linux 为 `/etc/hosts`），带行号、注释高亮与有效记录统计。路径按宿主平台自动选择，也可在设置里改。
- **跨平台写入**：Windows 直接写；macOS / Linux 需要当前用户对 `/etc/hosts` 有写权限（默认归 root），插件会在写入被拒绝时给出 `sudo chown $USER /etc/hosts` 的处理命令。
- **分环境配置**：内置「公共配置」「开发环境」「测试环境」「生产环境」四个分组，可新增、删除自定义分组。
- **编辑与保存**：分组内容保存在插件存储中，支持 `Ctrl+S` 保存。
- **写入系统 hosts**：把当前分组内容覆盖写入系统 hosts，写入前弹窗确认；写入沿用原文件的换行符与 BOM。
- **载入系统内容**：把系统 hosts 当前内容拷进分组，作为新配置的起点。
- **帮助**：文件只读、权限不足、团队共享三类的处理方式。

## 开发

```bash
pnpm install
pnpm dev      # 持续构建
pnpm build    # 生成 dist
```

本地渲染自检：

```bash
node .tools/serve.mjs . 4611
node .tools/shot.mjs http://127.0.0.1:4611/.tools/harness/index.html
```

## 目录

```text
editHosts/
  manifest.json         插件清单：code、权限、指令
  icon.png              插件图标（构建时复制进 dist）
  src/
    App.vue             主界面与状态编排
    lib/hosts.js        hosts 路径、读取、编码、写入与错误文案
    lib/config.js       分组模型与持久化
    lib/parse.js        hosts 解析与内容比对
    lib/theme.js        跟随宿主明暗主题
    components/         环境标签、编辑器、映射表、帮助、设置、新建分组弹层
  dist/                 构建产物（客户端选择 / 后台上传都用这里）
  .tools/               本地预览与截图自检（不随插件包上传）
```

## 界面

单列布局，内容区占满窗口宽度：顶部是当前对象与主操作，下面一行环境标签（系统 hosts / 公共配置 / 自定义分组），再往下是生效状态与「映射 / 源文件」切换，底部只放导航与只读状态。

## 权限

| 权限 | 用途 |
| --- | --- |
| `file:read` | `file.grant` 之前判断路径、`file.reveal` 定位文件 |
| `file:read-content` | `file.read` 读取 hosts 文件内容 |
| `file:write` | `file.grant` / `file.write` 写入 hosts |

写入范围限定在用户确认的 hosts 路径，不会遍历磁盘。宿主授权集合只活在本次会话，重启客户端后需重新 `grant`，插件在每次读写前都会自动登记。

## 已知限制

- 修改系统 hosts 需要当前用户具备写入权限。Windows 下若文件带只读属性或当前用户无写权限，需要在文件属性里调整；插件会在失败时给出对应提示（见帮助 1、2 条）。
- 团队共享暂无宿主级接口，当前通过分组内容复制实现。

开发文档：[ToolZen 插件文档](https://docs.toolzen.top/api/plugin-api.html)
