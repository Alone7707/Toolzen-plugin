# Toolzen 插件集合

本仓库收录 ToolZen 插件源码。每个插件位于独立目录，包含插件清单、开发配置、源码和使用说明。

| 目录 | 插件 | 功能 |
| --- | --- | --- |
| [editHosts](./editHosts/) | hosts 切换 | 查看系统 hosts，按环境保存配置并切换 |
| [fanyi](./fanyi/) | AI 翻译 | 流式翻译，多目标语言，保留 Markdown 与占位符格式 |
| [markdown](./markdown/) | Markdown 编辑器 | 即时排版、多视图编辑、文件管理与 Notion 集成 |
| [portliberation](./portliberation/) | 端口释放大师 | 查看端口占用、管理进程与分析端口风险 |
| [rename](./rename/) | 批量重命名 | 查找替换、插入内容、自动编号与改名预览 |
| [screenRecording](./screenRecording/) | 屏幕录制 | 全屏、窗口与区域录制，音频混录和 MP4 保存 |
| [tcipher](./tcipher/) | TCipher 解码器 | 分片密文解码、URL 解码与查询参数查看 |

## 本地开发

克隆仓库后进入需要开发的插件目录，按该目录的 README 安装依赖和构建。例如使用 pnpm 的插件可以执行以下命令。

```bash
git clone https://github.com/Alone7707/Toolzen-plugin.git
cd Toolzen-plugin/editHosts
pnpm install
pnpm dev
pnpm build
```

使用 npm 的插件按其 README 执行 `npm install`、`npm run dev` 和 `npm run build`。构建后生成的 `dist` 目录用于在 ToolZen 客户端中加载或上传插件。

## 贡献插件

欢迎任何 GitHub 用户通过 Fork 和 Pull Request 提交新插件或改进现有插件。新插件放在独立目录，并提供 `manifest.json`、源码、构建配置和 README。

Pull Request 合并前由仓库维护者 [@Alone7707](https://github.com/Alone7707) 审核。具体操作见 [贡献指南](./CONTRIBUTING.md)。

仓库的 `.gitignore` 会忽略任意层级的 `node_modules`、`dist`，以及依赖缓存、构建压缩包和本地测试截图、录屏。
