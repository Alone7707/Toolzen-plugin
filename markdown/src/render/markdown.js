/* Markdown 渲染：预览模式、导出 HTML、复制富文本共用一套规则。
 * 使用 markdown-it 的 html:false 配置，避免在宿主渲染进程内执行文档里的脚本。
 */

import MarkdownIt from 'markdown-it'
import { applyExtensions } from './extensions.js'
import { escapeHtml, highlight } from './highlight.js'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: false,
  breaks: false,
  highlight(code, language) {
    return `<pre class="hljs"><code>${highlight(code, language)}</code></pre>`
  }
})
applyExtensions(md)

/** 所有链接在新窗口打开，并阻止宿主内跳转。 */
const defaultLinkOpen =
  md.renderer.rules.link_open ||
  ((tokens, index, options, env, self) => self.renderToken(tokens, index, options))

md.renderer.rules.link_open = (tokens, index, options, env, self) => {
  tokens[index].attrSet('target', '_blank')
  tokens[index].attrSet('rel', 'noreferrer noopener')
  return defaultLinkOpen(tokens, index, options, env, self)
}

/** 表格外层包一层可横向滚动的容器。 */
md.renderer.rules.table_open = (tokens, index, options, env, self) =>
  `<div class="table-wrap">${self.renderToken(tokens, index, options)}`
md.renderer.rules.table_close = (tokens, index, options, env, self) =>
  `${self.renderToken(tokens, index, options)}</div>`

/** 渲染为 HTML 片段。 */
export function renderMarkdown(source) {
  return md.render(source || '')
}

/** 文档统计：中文字符按字计，英文按词计。 */
export function countDocument(source) {
  const text = source || ''
  const lines = text ? text.split('\n').length : 0
  const characters = text.replace(/\s/g, '').length
  // 中文按字计数；拉丁文与数字按词计数。
  const chinese = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length
  const words = (text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length
  return { lines, characters, words: chinese + words }
}

/** 导出完整 HTML 文档：内联样式，打开即可看到接近编辑器的排版。 */
export function renderHtmlDocument(source, title = '文档') {
  const body = renderMarkdown(source)
  const safeTitle = escapeHtml(title || '文档')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<style>
:root { color-scheme: light dark; }
body {
  margin: 0;
  background: #ffffff;
  color: #23272f;
  font-family: "Iowan Old Style", Georgia, "Songti SC", "Noto Serif SC", "SimSun", serif;
  font-size: 17px;
  line-height: 1.75;
}
main { max-width: 760px; margin: 0 auto; padding: 48px 28px 96px; }
h1, h2, h3, h4, h5, h6 { font-weight: 700; line-height: 1.35; margin: 1.4em 0 0.6em; }
h1 { font-size: 2em; border-bottom: 1px solid #ececea; padding-bottom: 0.22em; }
h2 { font-size: 1.55em; }
h3 { font-size: 1.28em; }
p { margin: 1em 0; }
a { color: #2f6feb; text-decoration: underline; text-underline-offset: 2px; }
blockquote { margin: 1.2em 0; padding-left: 1em; border-left: 3px solid #e2e2df; color: #5c6370; }
code { font-family: "SFMono-Regular", Consolas, monospace; font-size: 0.88em; background: #f0f0ee; border-radius: 4px; padding: 0.12em 0.3em; }
pre.hljs { background: #f0f0ee; border-radius: 8px; padding: 14px 16px; overflow: auto; }
pre.hljs code { background: none; padding: 0; font-size: 0.9em; }
img { max-width: 100%; border-radius: 6px; }
hr { border: none; border-top: 1px solid #e2e2df; margin: 2em 0; }
table { border-collapse: collapse; width: 100%; margin: 1.2em 0; font-family: -apple-system, "Segoe UI", "PingFang SC", sans-serif; font-size: 0.94em; }
th, td { border: 1px solid #e2e2df; padding: 8px 12px; text-align: left; }
th { background: #fbfbfa; font-weight: 650; }
.table-wrap { overflow-x: auto; }
input[type="checkbox"] { margin-right: 0.45em; }
ul, ol { padding-left: 1.6em; }
li { margin: 0.25em 0; }
@media (prefers-color-scheme: dark) {
  body { background: #1b1c1e; color: #e6e7ea; }
  h1 { border-color: #2c2e32; }
  a { color: #6ba6ff; }
  blockquote { border-color: #35373c; color: #a8adb7; }
  code, pre.hljs { background: #232427; }
  hr, th, td { border-color: #35373c; }
  th { background: #26272b; }
  .hljs-keyword { color: #c678dd; }
  .hljs-string { color: #98c379; }
  .hljs-number { color: #d19a66; }
  .hljs-comment { color: #7c828e; font-style: italic; }
  .hljs-title, .hljs-function { color: #61afef; }
  .hljs-tag { color: #e06c75; }
  .hljs-attr { color: #d19a66; }
}
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>`
}
