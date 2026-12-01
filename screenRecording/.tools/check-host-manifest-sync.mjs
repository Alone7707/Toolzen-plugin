/*
 * 核实「客户端实际生效的插件清单」与磁盘产物是否一致。
 *
 * ── 为什么需要这个检查 ──────────────────────────────────────────────
 * 宿主把调试插件的登记信息**缓存**在 toolzen-data.json 里（devPlugins），
 * 运行时读的是缓存里的 permissions，**不是**每次去读 dist/manifest.json。
 * 于是改了 manifest（比如新增 screen:capture）而没在开发者专区点「重新加载」时：
 *   · 新接口在插件侧看不到 → 静默回空数组 / null / false；
 *   · 插件退化成降级路径（窗口内选区），**不报任何错**。
 * 现象就是「代码明明改了，界面却没变」，极难自查。这个脚本把它变成一眼可见。
 *
 * 用法：node .tools/check-host-manifest-sync.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

let pass = 0
let fail = 0

/** 断言。 */
function check(label, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${label}${detail ? `  — ${detail}` : ''}`) }
  else { fail += 1; console.log(`FAIL  ${label}${detail ? `  — ${detail}` : ''}`) }
}

const DIST = 'dist'
const DATA = join(process.env.APPDATA || '', 'ToolZen', 'toolzen-data.json')

const manifestPath = join(DIST, 'manifest.json')
if (!existsSync(manifestPath)) {
  console.log('未找到 dist/manifest.json，请先构建。')
  process.exit(1)
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))

console.log('=== 磁盘产物（唯一事实来源）===')
console.log('  version     :', manifest.version)
console.log('  permissions :', JSON.stringify(manifest.permissions))

if (!existsSync(DATA)) {
  console.log('\n未找到宿主数据文件，跳过一致性检查：', DATA)
  console.log('（还没在客户端登记过这个插件，属正常）')
  process.exit(0)
}

const data = JSON.parse(readFileSync(DATA, 'utf8'))
const record = (data.devPlugins || []).find((item) => item.code === manifest.code)
const live = (data.plugins || []).find((item) => item.code === manifest.code)

console.log('\n=== 宿主缓存（运行时真正生效的）===')
if (!record) {
  console.log('  devPlugins 里没有登记这个插件（尚未登记为调试插件）')
} else {
  console.log('  version     :', record.version)
  console.log('  permissions :', JSON.stringify(record.permissions))
  console.log('  目录        :', record.directory)
  console.log('  revision    :', record.revision)
}
if (live) {
  console.log('  [plugins] version=%s enabled=%s permissions=%s', live.version, live.enabled, JSON.stringify(live.permissions))
}

console.log('\n=== 一致性判定 ===')
if (!record) {
  check('插件已登记为调试插件', false, '还没登记，去开发者专区添加 dist 目录')
} else {
  check('登记目录指向本工程的 dist',
    String(record.directory).replace(/\\/g, '/').toLowerCase().endsWith('/screenrecording/dist'),
    record.directory)
  check('缓存版本 == 磁盘版本', record.version === manifest.version,
    `缓存 ${record.version} / 磁盘 ${manifest.version}`)
  const cached = [...(record.permissions || [])].sort().join(',')
  const actual = [...(manifest.permissions || [])].sort().join(',')
  check('缓存权限 == 磁盘权限', cached === actual, `缓存 [${cached}] / 磁盘 [${actual}]`)

  // 逐项列出「声明了但客户端还没生效」的能力，直接告诉使用者会发生什么。
  const missing = (manifest.permissions || []).filter((p) => !(record.permissions || []).includes(p))
  if (missing.length) {
    console.log(`\n  ⚠ 客户端尚未生效的权限：${missing.join(', ')}`)
    if (missing.includes('screen:capture')) {
      console.log('    → 后果：窗口枚举回空、区域框选退回「插件窗口内选区」、扬声器取不到、录制期不保持会话。')
      console.log('     全部是静默降级，不会报错。')
    }
    console.log('\n  ✅ 修复方式：在客户端「开发者专区」里对本插件点一次「重新加载」')
    console.log('     （它会重读 dist/manifest.json 并递增 revision），然后重新进入插件。')
  }
}

console.log(`\n===== 通过 ${pass}，失败 ${fail} =====`)
process.exit(fail === 0 ? 0 : 1)
