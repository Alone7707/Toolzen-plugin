/*
 * 把宿主缓存里的调试插件登记（devPlugins）同步成 dist/manifest.json 的真值。
 *
 * ── 为什么需要它 ────────────────────────────────────────────────────
 * 宿主把调试插件的清单**快照**存在 toolzen-data.json 的 devPlugins 里，
 * 运行时权限取的是这份快照，而不是每次去读 dist/manifest.json。
 * 于是改了 manifest（新增 screen:capture）却没在开发者专区点「重新加载」时，
 * 新能力全部静默降级 —— 不报错，只是「代码改了界面没变」。
 *
 * 本脚本只改这一条记录的 version / permissions（以及 revision 自增一次，
 * 让宿主下次加载插件时换发新的入口地址、不吃缓存），其余字段原样保留。
 *
 * 用法：
 *   node .tools/sync-host-manifest.mjs          # 预览将要做的改动（不改文件）
 *   node .tools/sync-host-manifest.mjs --write  # 真正写入（自动备份）
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const APPLY = process.argv.includes('--write')
const DATA = join(process.env.APPDATA || '', 'ToolZen', 'toolzen-data.json')
const MANIFEST = 'dist/manifest.json'

if (!existsSync(MANIFEST)) {
  console.log('未找到 dist/manifest.json，请先 `node node_modules/vite/bin/vite.js build`。')
  process.exit(1)
}
if (!existsSync(DATA)) {
  console.log('未找到宿主数据文件：', DATA)
  process.exit(1)
}

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const raw = readFileSync(DATA, 'utf8')
const data = JSON.parse(raw)

const list = Array.isArray(data.devPlugins) ? data.devPlugins : []
const index = list.findIndex((item) => item.code === manifest.code)
if (index < 0) {
  console.log(`宿主里没有登记 code=${manifest.code} 的调试插件，无需同步。`)
  process.exit(0)
}

const before = list[index]
const after = {
  ...before,
  version: manifest.version,
  // 权限以磁盘上的 manifest 为唯一事实来源，整份替换而不是合并：
  // 合并会让「已经删掉的权限」残留下来，反而更难排查。
  permissions: Array.isArray(manifest.permissions) ? [...manifest.permissions] : [],
  // revision 自增：宿主靠它换发插件入口地址，避免命中旧的模块缓存。
  revision: (Number(before.revision) || 0) + 1
}

console.log('=== 即将同步的登记记录 ===')
console.log('  version    :', before.version, '→', after.version)
console.log('  permissions:', JSON.stringify(before.permissions), '→', JSON.stringify(after.permissions))
console.log('  revision   :', before.revision, '→', after.revision)
console.log('  directory  :', after.directory)

const same = JSON.stringify(before.permissions) === JSON.stringify(after.permissions)
  && before.version === after.version
if (same) {
  console.log('\n已经是最新，无需改动。')
  process.exit(0)
}

if (!APPLY) {
  console.log('\n（预览模式，未写入。加 --write 才会真正修改）')
  process.exit(0)
}

// 备份：客户端万一在内存里持有旧数据，回滚时能还原。
const backup = `${DATA}.bak-${Date.now()}`
copyFileSync(DATA, backup)

list[index] = after
data.devPlugins = list
// 同步 plugins 里那条镜像记录，否则列表页仍显示旧版本号。
if (Array.isArray(data.plugins)) {
  const live = data.plugins.find((item) => item.code === manifest.code)
  if (live) {
    live.version = after.version
    live.permissions = [...after.permissions]
  }
}
writeFileSync(DATA, JSON.stringify(data, null, 2), 'utf-8')

console.log('\n已写入。备份：', backup)
console.log('\n下一步：完全退出 ToolZen 客户端再重新打开（让主进程重新 readData）。')
console.log('重启后可在插件「设置 → 宿主能力」里确认这两项变成「可用」：')
console.log('  · 窗口与屏幕枚举')
console.log('  · 桌面级区域选区')
