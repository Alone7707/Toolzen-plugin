// 回写顺序与去重：用户改内容、调顺序、换块类型后，Notion 上的最终序列必须和编辑器一致。
//
// 曾经的两个 bug：
// 1. 顺序全乱 —— 页首插入时 afterId 为 null，Notion 会追加到页面末尾；
//    gap 里拿「最后一个保留块」当锚点，导致新内容插到了不透明块后面。
// 2. 保存后出现重复 —— 旧块只要文本还在文档里就被保留，重排后旧位置留一份、
//    新位置又插一份。另外全局宽松匹配会产生交叉配对，区间为负，同样重复插入。
//
// 这里不只看 ops，而是用 ops 模拟一遍 applyBlockEdits 的结果序列，
// 再和编辑器里的块序列逐项比对——只有最终顺序对才算通过。
import { diffBlocks } from '../src/notion/sync.js'
import { markdownToBlocks } from '../src/notion/toNotion.js'
import { blocksToMarkdown } from '../src/notion/fromNotion.js'

const ok = (name, pass, detail = '') =>
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)

const rt = (text) => [{ type: 'text', text: { content: text }, plain_text: text, annotations: {} }]
let seq = 0
const id = () => `blk-${String(++seq).padStart(3, '0')}`

const para = (t) => ({ object: 'block', id: id(), type: 'paragraph', paragraph: { rich_text: rt(t) } })
const head = (t) => ({ object: 'block', id: id(), type: 'heading_1', heading_1: { rich_text: rt(t) } })
const item = (t) => ({ object: 'block', id: id(), type: 'bulleted_list_item', bulleted_list_item: { rich_text: rt(t) } })
const callout = (t) => ({ object: 'block', id: id(), type: 'callout', callout: { rich_text: rt(t) } })
const childPage = (t) => ({ object: 'block', id: id(), type: 'child_page', child_page: { title: t }, has_children: true })

/** 块渲染成一行文本，用来比较最终顺序。 */
function lineOf(block) {
  const data = block[block.type] || {}
  const rich = data.rich_text || data.title
  const text = Array.isArray(rich)
    ? rich.map((x) => x.plain_text ?? x.text?.content ?? '').join('')
    : String(rich || '')
  return text
}

/**
 * 按 applyBlockEdits 的真实顺序（update → insert → delete）模拟一遍。
 * afterId 为 null 时追加到末尾，和 Notion 的行为一致。
 */
function apply(oldTree, ops) {
  let list = oldTree.slice()
  for (const u of ops.update) {
    list = list.map((b) => (b.id === u.id ? { ...b, [b.type]: u.patch.data } : b))
  }
  for (const ins of ops.inserts) {
    if (ins.parentId) continue
    const at = ins.afterId ? list.findIndex((b) => b.id === ins.afterId) + 1 : list.length
    const made = ins.blocks.map((b) => ({
      id: `new-${++seq}`,
      type: b.type,
      [b.type]: b[b.type],
      __new: true
    }))
    list.splice(at > 0 ? at : list.length, 0, ...made)
  }
  const gone = new Set(ops.remove)
  return list.filter((b) => !gone.has(b.id))
}

/** 跑一个场景并断言最终顺序。 */
function scenario(name, oldTree, newMd, expected) {
  const ops = diffBlocks(oldTree, markdownToBlocks(newMd), newMd)
  const result = apply(oldTree, ops).map(lineOf)
  const wanted = expected || newMd
    .split('\n')
    .filter((line) => line.trim() && !/^\s*[-*+]\s/.test(line) && !/^\s*\|/.test(line) && !/^```/.test(line))
    .map((line) => line.replace(/^#+\s*/, '').trim())
  ok(name, JSON.stringify(result) === JSON.stringify(wanted),
    `期望 ${JSON.stringify(wanted)}，实际 ${JSON.stringify(result)}`)
}

console.log('=== 1. 新增内容的位置必须正确 ===')
scenario('开头插入', [head('标题'), para('甲。'), para('乙。')],
  '# 标题\n\n新开头。\n\n甲。\n\n乙。')
scenario('中间插入', [head('标题'), para('甲。'), para('乙。')],
  '# 标题\n\n甲。\n\n中间新增。\n\n乙。')
scenario('末尾追加', [head('标题'), para('甲。')],
  '# 标题\n\n甲。\n\n末尾新增。')

console.log('=== 2. 调整顺序后不能重复 ===')
scenario('两段对调', [head('标题'), para('甲。'), para('乙。')],
  '# 标题\n\n乙。\n\n甲。')
scenario('三段轮转', [head('标题'), para('一。'), para('二。'), para('三。')],
  '# 标题\n\n三。\n\n一。\n\n二。')
scenario('末尾块移到开头', [head('标题'), para('甲。'), para('乙。'), para('丙。')],
  '# 标题\n\n丙。\n\n甲。\n\n乙。')

console.log('=== 3. 换块类型不能留重复 ===')
{
  const oldTree = [head('标题'), para('甲。'), para('乙。')]
  const md = '# 标题\n\n- 甲。\n\n乙。'
  const ops = diffBlocks(oldTree, markdownToBlocks(md), md)
  const result = apply(oldTree, ops)
  const texts = result.map(lineOf)
  ok('段落换成列表项不残留旧段落', texts.filter((t) => t === '甲。').length === 1,
    JSON.stringify(texts))
  ok('类型确实变成了列表项', result.some((b) => b.type === 'bulleted_list_item' && lineOf(b) === '甲。'),
    result.map((b) => b.type).join(','))
}

console.log('=== 4. 不透明块必须原位保留，新内容不能排到它后面 ===')
{
  const tree = [head('标题'), para('甲。'), callout('重要提示'), para('乙。')]
  const md = '# 标题\n\n甲。\n\n新增段落。\n\n重要提示\n\n乙。'
  const ops = diffBlocks(tree, markdownToBlocks(md), md)
  const texts = apply(tree, ops).map(lineOf)
  ok('新段落插在 callout 之前', texts.indexOf('新增段落。') < texts.indexOf('重要提示'),
    JSON.stringify(texts))
  ok('callout 没有被删', !ops.remove.includes(tree[2].id))
  ok('callout 没有被改写', !ops.update.some((u) => u.id === tree[2].id))
}

console.log('=== 5. 重复文本删除时只删一个 ===')
{
  const tree = [head('标题'), para('重复文本。'), para('重复文本。'), para('乙。')]
  const md = '# 标题\n\n重复文本。\n\n乙。'
  const ops = diffBlocks(tree, markdownToBlocks(md), md)
  const texts = apply(tree, ops).map(lineOf)
  ok('只剩一份重复文本', texts.filter((t) => t === '重复文本。').length === 1, JSON.stringify(texts))
  ok('删除的是一块', ops.remove.length === 1, `remove=${ops.remove.length}`)
}

console.log('=== 6. 幂等：原样保存不产生任何操作 ===')
{
  const tree = [head('标题'), para('甲。'), callout('提示'), para('乙。')]
  const md = blocksToMarkdown(tree)
  const ops = diffBlocks(tree, markdownToBlocks(md), md)
  ok('没有更新', ops.update.length === 0, `update=${ops.update.length}`)
  ok('没有删除', ops.remove.length === 0, `remove=${ops.remove.length}`)
  ok('没有插入', ops.inserts.length === 0, `inserts=${ops.inserts.length}`)
}

console.log('=== 7. 连续两次保存（模拟真实操作）结果稳定 ===')
{
  const tree = [head('标题'), para('甲。'), para('乙。'), para('丙。')]
  // 第一次：把丙移到最前
  const md1 = '# 标题\n\n丙。\n\n甲。\n\n乙。'
  const ops1 = diffBlocks(tree, markdownToBlocks(md1), md1)
  const after1 = apply(tree, ops1)
  ok('第一次保存后顺序正确', after1.map(lineOf).join(',') === '标题,丙。,甲。,乙。',
    after1.map(lineOf).join(','))
  // 第二次：原样再存一次，不该有任何变化
  const md2 = blocksToMarkdown(after1)
  const ops2 = diffBlocks(after1, markdownToBlocks(md2), md2)
  ok('第二次保存零操作', ops2.update.length + ops2.remove.length + ops2.inserts.length === 0,
    JSON.stringify({ u: ops2.update.length, r: ops2.remove.length, i: ops2.inserts.length }))
}

console.log('=== 8. 页首插入不能丢原首块 ===')
{
  const tree = [head('标题'), para('甲。'), para('乙。')]
  const md = '# 新标题\n\n# 标题\n\n甲。\n\n乙。'
  const ops = diffBlocks(tree, markdownToBlocks(md), md)
  const texts = apply(tree, ops).map(lineOf)
  ok('两个标题都在且顺序正确', texts[0] === '新标题' && texts.includes('标题'), JSON.stringify(texts))
}

console.log('=== 9. 空页面写入 ===')
{
  const ops = diffBlocks([], markdownToBlocks('# 新页面\n\n正文'), '# 新页面\n\n正文')
  ok('全部走插入', ops.update.length === 0 && ops.remove.length === 0)
  ok('插入内容完整', ops.inserts.flatMap((i) => i.blocks).length === 2)
}

console.log('=== 10. 全选删除后清空 ===')
{
  const ops = diffBlocks([head('标题'), para('正文。'), para('又一段。')], [], '')
  ok('三个块都被删除', ops.remove.length === 3, `remove=${ops.remove.length}`)
}
