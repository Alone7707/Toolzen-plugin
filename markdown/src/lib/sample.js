/* 示例文档：覆盖编辑器支持的全部语法，方便初次使用与自查。 */

export const SAMPLE_DOCUMENT = `# Markdown 编辑器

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
`
