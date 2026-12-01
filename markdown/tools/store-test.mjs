// 多账户存储与迁移：直接在 Node 里调用 store 的导出，用内存对象模拟宿主 api.db。
import {
  addAccount,
  getActiveAccountId,
  loadAccounts,
  loadRecent,
  removeAccount,
  removeRecent,
  saveRecent,
  setActiveAccountId
} from '../src/notion/store.js'

/** 内存版宿主 api：只实现 db 的 get / put / remove。 */
function makeApi(seed = {}) {
  const map = new Map(Object.entries(seed))
  return {
    db: {
      get: (key) => (map.has(key) ? map.get(key) : null),
      put: (key, value) => {
        map.set(key, value)
        return true
      },
      remove: (key) => {
        map.delete(key)
        return true
      }
    },
    map
  }
}

const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
}

// 1. 旧单账户数据迁移
{
  const api = makeApi({
    tzmd_notion_token: 'legacy-token',
    tzmd_notion_recent: [{ id: 'p1', title: '旧页面', url: 'u1', openedAt: 1 }]
  })
  const accounts = loadAccounts(api)
  check('迁移生成一条账户', accounts.length === 1, JSON.stringify(accounts))
  check('迁移保留令牌', accounts[0]?.token === 'legacy-token')
  check('旧键被删除', !api.map.has('tzmd_notion_token') && !api.map.has('tzmd_notion_recent'))
  const recent = loadRecent(api, accounts[0].id)
  check('旧最近记录迁移', recent.length === 1 && recent[0].id === 'p1', JSON.stringify(recent))
  check('激活账户指向迁移后的账户', getActiveAccountId(api) === accounts[0].id)
  check('迁移只发生一次', loadAccounts(api).length === 1)
}

// 2. 新增、去重与上限
{
  const api = makeApi()
  const first = addAccount(api, { token: 't1', label: '工作' })
  check('新增账户有 id', Boolean(first?.id), JSON.stringify(first))
  check('保留自定义名称', first?.label === '工作')
  check('同令牌不重复添加', addAccount(api, { token: 't1', label: '重复' })?.id === first.id)
  check('空令牌拒绝', addAccount(api, { token: '   ' }) === null)
  for (let i = 2; i <= 8; i += 1) addAccount(api, { token: `t${i}` })
  check('超过 8 个拒绝', addAccount(api, { token: 't9' }) === null, `count=${loadAccounts(api).length}`)
  check('默认 label 为账户 N', loadAccounts(api)[2]?.label === '账户 3', loadAccounts(api)[2]?.label)
  check('label 优先用 botName', addAccount(makeApi(), { token: 'x', botName: 'MyBot' })?.label === 'MyBot')
}

// 3. 最近记录按账户隔离
{
  const api = makeApi()
  const a = addAccount(api, { token: 'ta', label: 'A' })
  const b = addAccount(api, { token: 'tb', label: 'B' })
  saveRecent(api, a.id, { id: 'pa', title: 'A 页面' })
  saveRecent(api, b.id, { id: 'pb', title: 'B 页面' })
  check('A 只看到自己的最近', loadRecent(api, a.id).map((x) => x.id).join() === 'pa')
  check('B 只看到自己的最近', loadRecent(api, b.id).map((x) => x.id).join() === 'pb')
  saveRecent(api, a.id, { id: 'pa2', title: 'A 新' })
  saveRecent(api, a.id, { id: 'pa', title: 'A 页面' })
  const list = loadRecent(api, a.id)
  check('同账户重复记录置顶去重', list.length === 2 && list[0].id === 'pa', JSON.stringify(list.map((x) => x.id)))
  check('icon 字段保留', (() => {
    saveRecent(api, a.id, { id: 'pa3', title: '带图标', icon: '📋' })
    return loadRecent(api, a.id)[0].icon === '📋'
  })())
  removeRecent(api, a.id, 'pa')
  check('移除最近只影响该账户', loadRecent(api, a.id).length === 2 && loadRecent(api, b.id).length === 1)
  check('最近记录上限 10 条', (() => {
    for (let i = 0; i < 15; i += 1) saveRecent(api, b.id, { id: `pb${i}`, title: `B${i}` })
    return loadRecent(api, b.id).length === 10
  })())
}

// 4. 删除账户清理数据并顺延激活
{
  const api = makeApi()
  const a = addAccount(api, { token: 'ta', label: 'A' })
  const b = addAccount(api, { token: 'tb', label: 'B' })
  saveRecent(api, a.id, { id: 'pa', title: 'A 页面' })
  setActiveAccountId(api, a.id)
  removeAccount(api, a.id)
  const rest = loadAccounts(api)
  check('删除后只剩一个账户', rest.length === 1 && rest[0].id === b.id)
  check('激活账户顺延', getActiveAccountId(api) === b.id, getActiveAccountId(api))
  check('该账户最近记录被清掉', loadRecent(api, a.id).length === 0)
}

// 5. 激活账户校验
{
  const api = makeApi()
  addAccount(api, { token: 'ta', label: 'A' })
  api.map.set('tzmd_notion_active', 'acc_missing')
  check('失效的激活 id 返回空串', getActiveAccountId(api) === '')
}

// 6. 没有 db 的环境（浏览器直开）退回 localStorage 前不崩
{
  check('api 为 null 时安全返回', loadAccounts(null).length === 0 && loadRecent(null, 'x').length === 0)
}

let pass = 0
let fail = 0
for (const item of results) {
  console.log(`${item.pass ? 'PASS' : 'FAIL'}  ${item.name}${item.detail ? ' — ' + item.detail : ''}`)
  if (item.pass) pass += 1
  else fail += 1
}
console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exitCode = 1
