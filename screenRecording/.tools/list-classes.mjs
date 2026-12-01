/*
 * 列出各组件模板里用到的结构性 class，用来核对「非 scoped 兜底样式」有没有漏层。
 * 用法：node .tools/list-classes.mjs
 */
import { readFileSync } from 'node:fs'

const files = [
  'SettingsPage', 'ResultPanel', 'RecordingBar',
  'RegionOverlay', 'WindowList', 'SettingsPanel', 'ScreenPreview'
]

for (const name of files) {
  const source = readFileSync(`src/components/${name}.vue`, 'utf8')
  const start = source.indexOf('<template>')
  const end = source.indexOf('</template>')
  const tpl = source.slice(start, end)
  const classes = [...tpl.matchAll(/class="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((c) => !c.includes('{'))
    .flatMap((c) => c.split(/\s+/))
    .filter(Boolean)
  console.log(`${name}: ${[...new Set(classes)].join(' ')}`)
}
