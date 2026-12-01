// 单测：latestDraft / loadDrafts 的行为。
import { loadDrafts, latestDraft, saveDraft } from '../src/lib/draft.js'

const store = new Map()
const api = {
  db: {
    get: (k) => (store.has(k) ? store.get(k) : null),
    put: (k, v) => { store.set(k, v); return true },
    remove: (k) => store.delete(k)
  }
}

console.log('空存储 latestDraft:', latestDraft(api))

saveDraft(api, 'C:\docs\README.md', { text: '# 甲', path: 'C:\docs\README.md', title: 'README' })
console.log('写入后读回:', JSON.stringify(loadDrafts(api)))
console.log('latestDraft:', JSON.stringify(latestDraft(api)))

saveDraft(api, '', { text: '未命名草稿', path: '', title: '' })
console.log('两份草稿时 latestDraft:', JSON.stringify(latestDraft(api)))
