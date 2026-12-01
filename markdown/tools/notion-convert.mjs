// 转换层验收：Markdown -> Notion blocks -> Markdown 往返。
import { markdownToBlocks } from '../src/notion/toNotion.js'
import { blocksToMarkdown } from '../src/notion/fromNotion.js'

const ok = (n, p, d = '') => console.log(`${p ? 'PASS' : 'FAIL'}  ${n}${d ? ' — ' + d : ''}`)

// 1. 标题
let blocks = markdownToBlocks('# 一级\n\n## 二级\n\n正文')
ok('标题转换', blocks.length === 3 && blocks[0].type === 'heading_1' && blocks[2].type === 'paragraph',
  blocks.map(b => b.type).join(','))
ok('标题往返', blocksToMarkdown(blocks).includes('# 一级') && blocksToMarkdown(blocks).includes('## 二级'))

// 2. 列表
blocks = markdownToBlocks('- 甲\n- 乙\n\n1. 一\n2. 二')
ok('列表转换', blocks.filter(b => b.type === 'bulleted_list_item').length === 2 &&
  blocks.filter(b => b.type === 'numbered_list_item').length === 2,
  blocks.map(b => b.type).join(','))

// 3. 任务列表
blocks = markdownToBlocks('- [ ] 待办\n- [x] 完成')
const todos = blocks.filter(b => b.type === 'to_do')
ok('任务列表转换', todos.length === 2 && todos[0].to_do.checked === false && todos[1].to_do.checked === true)

// 4. 引用与代码块
blocks = markdownToBlocks('> 引用文字\n\n```js\nconst a = 1\n```')
ok('引用转换', blocks.some(b => b.type === 'quote'))
// Notion 只接受规范语言名，js 会被规范化成 javascript，这是预期行为。
ok('代码块转换', blocks.some(b => b.type === 'code' && b.code.language === 'javascript'),
  JSON.stringify(blocks.find(b => b.type === 'code')?.code?.language))

// 5. 分隔线
blocks = markdownToBlocks('上\n\n---\n\n下')
ok('分隔线转换', blocks.some(b => b.type === 'divider'))

// 6. 行内格式
blocks = markdownToBlocks('**粗** 和 *斜* 和 `码`')
const rt = blocks[0].paragraph.rich_text
ok('行内加粗', rt.some(t => t.annotations?.bold === true))
ok('行内斜体', rt.some(t => t.annotations?.italic === true))
ok('行内代码', rt.some(t => t.annotations?.code === true))

// 7. 链接
blocks = markdownToBlocks('[示例](https://example.com)')
ok('链接转换', blocks[0].paragraph.rich_text.some(t => t.text?.link?.url === 'https://example.com'))

// 8. 表格
blocks = markdownToBlocks('| A | B |\n| --- | --- |\n| 1 | 2 |')
ok('表格转换', blocks.some(b => b.type === 'table'), blocks.map(b => b.type).join(','))

// 9. 往返
const SRC = '# 标题\n\n正文 **粗体** 与 `代码`。\n\n- 列表一\n- 列表二\n\n> 引用\n\n```js\nconst a = 1\n```'
const round = blocksToMarkdown(markdownToBlocks(SRC))
ok('往返保持标题', round.includes('# 标题'))
ok('往返保持列表', round.includes('- 列表一'))
ok('往返保持代码块', /```(js|javascript)/.test(round), round.match(/```\w*/)?.[0] || '')
ok('往返保持引用', round.includes('> 引用'))

// 10. 空输入
ok('空串转空数组', markdownToBlocks('').length === 0)
ok('空数组转空串', blocksToMarkdown([]) === '')

await Promise.resolve()
