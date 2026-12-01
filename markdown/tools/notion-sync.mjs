// 增量回写验收：修改少量内容后，Markdown 表达不了的块必须原样保留。
import { diffBlocks } from '../src/notion/sync.js'
import { markdownToBlocks } from '../src/notion/toNotion.js'
import { blocksToMarkdown } from '../src/notion/fromNotion.js'

const ok = (n, p, d = '') => console.log(`${p ? 'PASS' : 'FAIL'}  ${n}${d ? ' — ' + d : ''}`)

const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]

/** 造一个带 id 的块。 */
let seq = 0
const id = () => `blk-${String(++seq).padStart(3, '0')}`

const para = (text) => ({ object: 'block', id: id(), type: 'paragraph', paragraph: { rich_text: rt(text) }, has_children: false })
const heading = (text) => ({ object: 'block', id: id(), type: 'heading_1', heading_1: { rich_text: rt(text) }, has_children: false })
const callout = (text, emoji = '💡') => ({
  object: 'block',
  id: id(),
  type: 'callout',
  callout: { rich_text: rt(text), icon: { type: 'emoji', emoji } },
  has_children: false
})
const childPage = (title) => ({
  object: 'block',
  id: id(),
  type: 'child_page',
  child_page: { title },
  has_children: true
})
const toggle = (text, children = []) => ({
  object: 'block',
  id: id(),
  type: 'toggle',
  toggle: { rich_text: rt(text) },
  has_children: children.length > 0,
  children
})
const toggleHeading = () => ({
  object: 'block',
  id: id(),
  type: 'heading_2',
  heading_2: { rich_text: rt('折叠标题'), is_toggleable: true },
  has_children: true,
  children: [para('折叠里的段落')]
})

console.log('=== 1. 只改一个段落，其他块必须原样保留 ===')
{
  const oldTree = [
    heading('项目说明'),
    para('第一段原文。'),
    callout('这是一个重要提示'),
    childPage('子页面'),
    para('最后一段。')
  ]
  // 用户在编辑器里只把第一段改了。
  const md = blocksToMarkdown(oldTree).replace('第一段原文。', '第一段改过了。')
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)

  ok('只更新那一块', ops.update.length === 1, `update=${ops.update.length}`)
  ok('不删除任何块', ops.remove.length === 0, `remove=${JSON.stringify(ops.remove)}`)
  ok('不插入多余块', ops.inserts.length === 0, `inserts=${ops.inserts.length}`)
  ok(
    'callout 与子页面都没被动',
    !ops.remove.includes(oldTree[2].id) && !ops.remove.includes(oldTree[3].id)
  )
}

console.log('=== 2. 在中间插入一段，后面的块不受影响 ===')
{
  const oldTree = [heading('标题'), para('甲。'), callout('提示'), para('乙。')]
  const md = '# 标题\n\n甲。\n\n新增的一段。\n\n提示\n\n乙。'
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)
  ok('不删除旧块', ops.remove.length === 0, `remove=${ops.remove.length}`)
  ok('有插入', ops.inserts.length > 0, `inserts=${ops.inserts.length}`)
  const inserted = ops.inserts.flatMap((i) => i.blocks)
  ok('插入的是新段落', inserted.some((b) => b.type === 'paragraph'), inserted.map((b) => b.type).join(','))
  ok('没有重复插入 callout 文本', !inserted.some((b) => {
    const t = (b[b.type]?.rich_text || []).map((x) => x.text?.content ?? '').join('')
    return t === '提示'
  }))
}

console.log('=== 3. 用户真的删掉一段时，才删除 ===')
{
  const oldTree = [heading('标题'), para('要删掉的段落。'), para('保留的段落。')]
  const md = '# 标题\n\n保留的段落。'
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)
  ok('删除了被移除的那一块', ops.remove.length === 1 && ops.remove[0] === oldTree[1].id, `remove=${ops.remove.length}`)
  ok('没有误删保留的段落', !ops.remove.includes(oldTree[2].id))
}

console.log('=== 4. 折叠标题（is_toggleable）不能因为读成普通标题而丢子块 ===')
{
  const oldTree = [toggleHeading(), para('结尾。')]
  const md = blocksToMarkdown(oldTree)
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)
  ok('折叠标题不被删除', !ops.remove.includes(oldTree[0].id), `remove=${JSON.stringify(ops.remove)}`)
  ok('折叠里的段落不被删除', !ops.remove.includes(oldTree[0].children[0].id))
}

console.log('=== 5. 深层嵌套列表不丢内容 ===')
{
  const deep = { object: 'block', id: id(), type: 'bulleted_list_item', bulleted_list_item: { rich_text: rt('第 5 层') }, children: [] }
  let node = deep
  for (let level = 4; level >= 1; level -= 1) {
    node = {
      object: 'block',
      id: id(),
      type: 'bulleted_list_item',
      bulleted_list_item: { rich_text: rt(`第 ${level} 层`) },
      has_children: true,
      children: [node]
    }
  }
  const md = blocksToMarkdown([node])
  ok('深度读取保留第 5 层', md.includes('第 5 层'), JSON.stringify(md.replace(/\s+/g, ' ').slice(0, 80)))
  const ops = diffBlocks([node], markdownToBlocks(md), md)
  ok('深层内容不被删除', ops.remove.length === 0, `remove=${ops.remove.length}`)
}

console.log('=== 6. Notion 托管图片（签名 URL）绝不被回写覆盖 ===')
{
  const hosted = {
    object: 'block',
    id: id(),
    type: 'image',
    image: {
      type: 'file',
      file: { url: 'https://prod-files-secure.s3.us-west-2.amazonaws.com/a/b.png?X-Amz-Expires=3600&X-Amz-Signature=x' }
    },
    has_children: false
  }
  const oldTree = [para('图前。'), hosted, para('图后。')]
  const md = blocksToMarkdown(oldTree)
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)
  ok('托管图片不被删除', !ops.remove.includes(hosted.id))
  ok('托管图片不被更新', !ops.update.some((u) => u.id === hosted.id))
}

console.log('=== 7. 无改动时零操作 ===')
{
  const oldTree = [heading('标题'), para('正文。'), callout('提示'), childPage('子页')]
  const md = blocksToMarkdown(oldTree)
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)
  ok('没有更新', ops.update.length === 0, `update=${ops.update.length}`)
  ok('没有删除', ops.remove.length === 0, `remove=${ops.remove.length}`)
  ok('没有插入', ops.inserts.length === 0, `inserts=${ops.inserts.length}`)
  ok('原样保留计数大于 0', ops.preserved > 0, `preserved=${ops.preserved}`)
}

console.log('=== 8. 空页面写入不报错 ===')
{
  const ops = diffBlocks([], markdownToBlocks('# 新页面\n\n正文'), '# 新页面\n\n正文')
  ok('空页面全部走插入', ops.update.length === 0 && ops.remove.length === 0, JSON.stringify({ u: ops.update.length, r: ops.remove.length }))
  ok('插入了内容', ops.inserts.flatMap((i) => i.blocks).length >= 2)
}

console.log('=== 9. 全选删除后确实清空 ===')
{
  const oldTree = [heading('标题'), para('正文。'), para('又一段。')]
  const ops = diffBlocks(oldTree, [], '')
  ok('三个块都被删除', ops.remove.length === 3, `remove=${ops.remove.length}`)
}
