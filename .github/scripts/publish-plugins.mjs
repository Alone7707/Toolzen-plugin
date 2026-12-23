#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { spawnSync } from 'node:child_process'

const assetExtensions = new Set(['.js', '.mjs', '.json', '.css', '.html', '.md', '.svg', '.txt', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.woff', '.woff2', '.wasm'])
// 插件包与商店目录允许的资源扩展名。
const maximumFiles = 256
// 单个插件包允许的文件数量。
const maximumExtractedBytes = 32 * 1024 * 1024
// 单个插件包解压后的体积上限。
const maximumArchiveBytes = 8 * 1024 * 1024
// 单个插件 ZIP 包的下载体积上限。
const repoRoot = resolve(process.env.GITHUB_WORKSPACE || process.cwd())
// 插件仓库根目录。
const dryRun = process.argv.includes('--dry-run')
// 本地演练模式，只构建并校验，不创建 Release 或更新目录分支。
const eventName = process.env.GITHUB_EVENT_NAME || 'workflow_dispatch'
// 触发本次运行的 GitHub 事件。
const shouldPublish = !dryRun && eventName !== 'pull_request'
// Pull Request 只做构建校验，合并到主分支后才发布。
const repository = process.env.GITHUB_REPOSITORY || 'Alone7707/Toolzen-plugin'
// 当前 GitHub 仓库标识。
const fixedTimestamp = new Date('1980-01-01T00:00:00.000Z')
// ZIP 内固定时间戳，保证同内容生成稳定哈希。

/** 运行外部命令；失败时输出错误并终止当前步骤。 */
function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd || repoRoot,
    env: { ...process.env, ...(options.env || {}) },
    input: options.input,
    encoding: 'utf8',
    stdio: options.capture ? ['pipe', 'pipe', 'pipe'] : 'inherit'
  })
  if (result.error) throw result.error
  if (result.status !== 0 && !options.allowFailure) {
    if (options.capture) process.stderr.write(result.stderr || '')
    throw new Error(`${command} ${args.join(' ')} 执行失败（退出码 ${result.status}）`)
  }
  return result
}

/** 读取命令的标准输出。 */
function capture(command, args, options = {}) {
  return run(command, args, { ...options, capture: true }).stdout.trim()
}

/** 递归列出目录内的普通文件，并拒绝符号链接。 */
function listFiles(root) {
  const files = []
  // 待处理的目录与相对路径。
  const pending = [{ directory: root, relative: '' }]
  while (pending.length) {
    const current = pending.pop()
    for (const entry of readdirSync(current.directory, { withFileTypes: true })) {
      const relativePath = current.relative ? `${current.relative}/${entry.name}` : entry.name
      const fullPath = join(current.directory, entry.name)
      if (entry.isSymbolicLink()) throw new Error(`插件包不允许符号链接：${relativePath}`)
      if (entry.isDirectory()) pending.push({ directory: fullPath, relative: relativePath })
      else if (entry.isFile()) files.push(relativePath)
    }
  }
  return files.sort()
}

/** 校验清单和构建产物中的包内相对路径。 */
function validateAssetPath(value, label) {
  const path = String(value || '')
  const parts = path.split('/')
  // 路径层级。
  if (!path || path.length > 256 || path.includes('\\') || parts.length > 12) throw new Error(`${label} 路径无效：${path}`)
  for (const part of parts) {
    if (!part || part === '.' || part === '..' || !/^[a-z\d_.-]+$/i.test(part) || /[. ]$/.test(part)
      || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)) {
      throw new Error(`${label} 路径无效：${path}`)
    }
  }
  return path
}

/** 校验发布清单必填字段、资源引用和兼容约束。 */
function validateManifest(manifest, builtFiles) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error('manifest.json 必须是对象')
  const fileSet = new Set(builtFiles)
  // 构建产物中的文件集合。
  const requiredText = ['code', 'name', 'version', 'description', 'author', 'entry', 'runtime', 'category']
  // 清单必填文本字段。
  for (const field of requiredText) {
    if (typeof manifest[field] !== 'string' || !manifest[field].trim()) throw new Error(`manifest.${field} 不能为空`)
  }
  if (!/^[a-z][a-z0-9_]{1,49}$/.test(manifest.code)) throw new Error(`插件编码不合法：${manifest.code}`)
  if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error(`插件版本必须是 X.Y.Z：${manifest.version}`)
  if (manifest.runtime !== 'vue') throw new Error(`插件 ${manifest.code} 的 runtime 必须为 vue`)
  if (manifest.name.length > 50 || manifest.author.length > 50 || manifest.description.length > 500) throw new Error(`插件 ${manifest.code} 的基础字段超过长度限制`)
  const entry = validateAssetPath(manifest.entry, 'entry')
  // 构建后的入口文件路径。
  if (!/\.(?:js|mjs)$/i.test(entry) || !fileSet.has(entry)) throw new Error(`插件 ${manifest.code} 缺少入口文件：${entry}`)
  if (manifest.icon != null) {
    const icon = String(manifest.icon).trim()
    // 清单声明的图标。
    if (!icon) throw new Error(`插件 ${manifest.code} 的 icon 不能为空字符串`)
    const isCharacterIcon = icon.length <= 8 && !/[/\\:]/.test(icon)
    // 字符或 emoji 图标无需对应文件。
    const isRemoteIcon = /^https:\/\//i.test(icon)
    // 外链图标由客户端下载。
    if (!isCharacterIcon && !isRemoteIcon) {
      const iconPath = validateAssetPath(icon, 'icon')
      // 包内图标路径。
      if (!fileSet.has(iconPath)) throw new Error(`插件 ${manifest.code} 缺少图标文件：${iconPath}`)
    }
  }
  if (manifest.screenshots != null) {
    if (!Array.isArray(manifest.screenshots) || manifest.screenshots.length > 6) throw new Error(`插件 ${manifest.code} 的 screenshots 配置无效`)
    for (const value of manifest.screenshots) {
      const screenshot = String(value || '').trim()
      // 当前截图资源。
      if (!screenshot || screenshot.length > 500) throw new Error(`插件 ${manifest.code} 的截图地址无效`)
      if (/^https:\/\//i.test(screenshot)) continue
      const screenshotPath = validateAssetPath(screenshot, 'screenshot')
      // 包内截图路径。
      if (!fileSet.has(screenshotPath)) throw new Error(`插件 ${manifest.code} 缺少截图文件：${screenshotPath}`)
    }
  }
  for (const field of ['keywords', 'tags', 'permissions', 'requires', 'optional']) {
    if (manifest[field] != null && !Array.isArray(manifest[field])) throw new Error(`插件 ${manifest.code} 的 ${field} 必须是数组`)
  }
}

/** 计算文件 SHA-256。 */
function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

/** 发现仓库根目录下所有待发布插件。 */
function discoverPlugins() {
  const ignored = new Set(['node_modules', '.git', '.github', 'dist'])
  // 不参与插件发现的目录。
  return readdirSync(repoRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && !ignored.has(entry.name))
    .map((entry) => ({ name: entry.name, directory: join(repoRoot, entry.name) }))
    .filter(({ directory }) => existsSync(join(directory, 'manifest.json')) && existsSync(join(directory, 'package.json')))
    .sort((left, right) => left.name.localeCompare(right.name))
}

/** 安装依赖并执行插件自身构建命令。 */
function buildPlugin(plugin) {
  const hasPnpm = existsSync(join(plugin.directory, 'pnpm-lock.yaml'))
  // 是否使用 pnpm 锁文件。
  console.log(`[build] ${plugin.name}`)
  if (hasPnpm) {
    run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], { cwd: plugin.directory })
    run('pnpm', ['run', 'build'], { cwd: plugin.directory })
    return
  }
  const hasNpmLock = existsSync(join(plugin.directory, 'package-lock.json'))
  // 是否使用 npm 锁文件。
  run('npm', [hasNpmLock ? 'ci' : 'install', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: plugin.directory })
  run('npm', ['run', 'build'], { cwd: plugin.directory })
}

/** 校验构建产物并生成固定格式的 package.zip。 */
function packagePlugin(plugin, artifactsRoot) {
  const dist = join(plugin.directory, 'dist')
  // 插件构建输出目录。
  if (!existsSync(dist) || !statSync(dist).isDirectory()) throw new Error(`插件 ${plugin.name} 构建后缺少 dist 目录`)
  const sourceManifest = JSON.parse(readFileSync(join(plugin.directory, 'manifest.json'), 'utf8'))
  // 源码目录中的插件清单。
  const distManifestPath = join(dist, 'manifest.json')
  // 构建产物中的插件清单。
  if (!existsSync(distManifestPath)) throw new Error(`插件 ${plugin.name} 的 dist 中缺少 manifest.json`)
  const manifest = JSON.parse(readFileSync(distManifestPath, 'utf8'))
  // 实际随包发布的插件清单。
  const files = listFiles(dist)
  // 构建产物全部文件。
  if (!files.length || files.length > maximumFiles) throw new Error(`插件 ${plugin.name} 的文件数量超过限制`)
  let extractedBytes = 0
  // 全部文件解压后的累计大小。
  for (const file of files) {
    validateAssetPath(file, 'package file')
    if (!assetExtensions.has(extname(file).toLowerCase())) throw new Error(`插件 ${plugin.name} 包含不允许的文件类型：${file}`)
    extractedBytes += statSync(join(dist, file)).size
  }
  if (extractedBytes > maximumExtractedBytes) throw new Error(`插件 ${plugin.name} 解压后超过 32 MiB`)
  validateManifest(manifest, files)
  if (manifest.code !== sourceManifest.code || manifest.version !== sourceManifest.version || manifest.entry !== sourceManifest.entry) {
    throw new Error(`插件 ${plugin.name} 的 dist 清单与源码清单不一致`)
  }
  for (const file of files) utimesSync(join(dist, file), fixedTimestamp, fixedTimestamp)
  const artifactDirectory = join(artifactsRoot, manifest.code)
  // 当前插件发布文件目录。
  mkdirSync(artifactDirectory, { recursive: true })
  const zipPath = join(artifactDirectory, 'package.zip')
  // 临时发布 ZIP 文件。
  run('zip', ['-X', '-q', '-9', zipPath, '-@'], { cwd: dist, input: files.join('\n') + '\n', capture: true })
  const sizeBytes = statSync(zipPath).size
  // 发布 ZIP 的字节数。
  if (sizeBytes < 1 || sizeBytes > maximumArchiveBytes) throw new Error(`插件 ${plugin.name} 的 ZIP 大小超过 8 MiB`)
  const sha256 = sha256File(zipPath)
  // 发布 ZIP 的 SHA-256。
  return { ...plugin, dist, manifest, zipPath, sizeBytes, sha256 }
}

/** 创建或核对版本化 GitHub Release 中的 package.zip。 */
function publishRelease(plugin) {
  const { manifest, zipPath, sha256 } = plugin
  const tag = `plugin-${manifest.code}-v${manifest.version}`
  // 版本对应的固定 Release 标签。
  const existing = run('gh', ['release', 'view', tag, '--repo', repository, '--json', 'assets'], { capture: true, allowFailure: true })
  if (existing.status === 0) {
    const assets = JSON.parse(existing.stdout).assets || []
    // 现有 Release 的资产列表。
    const asset = assets.find((item) => item.name === 'package.zip')
    // 已发布的 package.zip。
    if (!asset) {
      run('gh', ['release', 'upload', tag, zipPath, '--repo', repository])
      return
    }
    const existingDirectory = mkdtempSync(join(tmpdir(), 'toolzen-release-'))
    // 下载现有资产用于哈希核对。
    run('gh', ['release', 'download', tag, '--repo', repository, '--pattern', 'package.zip', '--dir', existingDirectory, '--clobber'])
    const existingSha = sha256File(join(existingDirectory, 'package.zip'))
    // 已发布包的实际哈希。
    if (existingSha !== sha256) throw new Error(`Release ${tag} 已存在且 package.zip 内容不同，请提升插件版本号`)
    return
  }
  const notes = `${manifest.name} v${manifest.version}\n\n自动构建自仓库提交 ${gitCommit()}。`
  // 自动生成的发布说明。
  run('gh', ['release', 'create', tag, zipPath, '--repo', repository, '--target', gitCommit(), '--title', `${manifest.name} v${manifest.version}`, '--notes', notes])
}

/** 读取当前待发布提交的完整 SHA。 */
function gitCommit() {
  return process.env.GITHUB_SHA || capture('git', ['rev-parse', 'HEAD'])
}

/** 将全部构建产物与索引写入 catalog 分支。 */
function updateCatalog(plugins) {
  const tempParent = mkdtempSync(join(tmpdir(), 'toolzen-catalog-'))
  // 临时目录，承载独立 catalog 工作树。
  const worktree = join(tempParent, 'worktree')
  // catalog 分支的工作树路径。
  const remoteCatalog = capture('git', ['ls-remote', '--heads', 'origin', 'catalog'])
  // 远端是否已存在 catalog 分支。
  let orphan = false
  try {
    if (remoteCatalog) {
      run('git', ['fetch', 'origin', 'catalog:refs/remotes/origin/catalog'], { capture: true })
      run('git', ['worktree', 'add', '--detach', worktree, 'origin/catalog'], { capture: true })
    } else {
      run('git', ['worktree', 'add', '--detach', worktree, 'HEAD'], { capture: true })
      run('git', ['checkout', '--orphan', 'catalog'], { cwd: worktree, capture: true })
      run('git', ['rm', '-rf', '.'], { cwd: worktree, capture: true })
      orphan = true
    }
    const indexPath = join(worktree, 'index.json')
    // catalog 分支上的商店索引。
    let previous = new Map()
    // 上一次成功发布的目录项，按插件编码索引。
    if (existsSync(indexPath)) {
      const oldCatalog = JSON.parse(readFileSync(indexPath, 'utf8'))
      // 旧版商店目录。
      if (Array.isArray(oldCatalog.plugins)) for (const item of oldCatalog.plugins) {
        if (item?.manifest?.code) previous.set(item.manifest.code, item)
      }
    }
    const now = new Date().toISOString()
    // 本轮发布使用的时间戳。
    const commit = gitCommit()
    // 本轮发布对应的主分支提交。
    const entries = plugins.map((plugin) => {
      const old = previous.get(plugin.manifest.code)
      // 相同编码的上一次发布记录。
      const unchanged = old && old.manifest?.version === plugin.manifest.version && old.sha256 === plugin.sha256 && old.sizeBytes === plugin.sizeBytes
      // 版本和包哈希未变化时保留原发布时间。
      const entry = { manifest: plugin.manifest, sourceDir: plugin.name, sourceCommit: commit, publishedAt: unchanged ? old.publishedAt : now, sizeBytes: plugin.sizeBytes, sha256: plugin.sha256 }
      const assetDirectory = join(worktree, 'assets', plugin.manifest.code, plugin.manifest.version)
      // 当前版本的静态目录快照。
      rmSync(assetDirectory, { recursive: true, force: true })
      mkdirSync(dirname(assetDirectory), { recursive: true })
      cpSync(plugin.dist, assetDirectory, { recursive: true })
      return entry
    })
    entries.sort((left, right) => left.manifest.code.localeCompare(right.manifest.code))
    writeFileSync(indexPath, JSON.stringify({ schemaVersion: 1, plugins: entries }, null, 2) + '\n')
    run('git', ['add', '--all'], { cwd: worktree, capture: true })
    const diff = run('git', ['diff', '--cached', '--quiet'], { cwd: worktree, capture: true, allowFailure: true })
    if (diff.status === 0) {
      console.log('[catalog] 目录没有变化，跳过提交')
      return
    }
    run('git', ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-m', orphan ? '初始化插件商店目录' : '更新插件商店目录'], { cwd: worktree, capture: true })
    run('git', ['push', 'origin', 'HEAD:catalog'], { cwd: worktree, capture: true })
    console.log(`[catalog] 已更新 catalog 分支（${entries.length} 个插件）`)
  } finally {
    run('git', ['worktree', 'remove', '--force', worktree], { capture: true, allowFailure: true })
    rmSync(tempParent, { recursive: true, force: true })
  }
}

const discovered = discoverPlugins()
// 当前仓库发现的插件目录。
if (!discovered.length) throw new Error('未发现包含 manifest.json 与 package.json 的插件目录')
const codes = new Set()
// 本次发现的插件编码集合，用于阻止重复发布。
const artifactsRoot = mkdtempSync(join(tmpdir(), 'toolzen-plugin-artifacts-'))
// 本次构建生成的 ZIP 临时目录。
try {
  const packaged = []
  // 已完成构建和校验的插件。
  for (const plugin of discovered) {
    buildPlugin(plugin)
    const result = packagePlugin(plugin, artifactsRoot)
    if (codes.has(result.manifest.code)) throw new Error(`插件编码重复：${result.manifest.code}`)
    codes.add(result.manifest.code)
    packaged.push(result)
    console.log(`[package] ${result.manifest.code}@${result.manifest.version} ${result.sizeBytes} bytes ${result.sha256}`)
  }
  if (!shouldPublish) {
    console.log(dryRun ? '[dry-run] 构建校验通过，未发布' : '[pull-request] 构建校验通过，未发布')
  } else {
    for (const plugin of packaged) publishRelease(plugin)
    updateCatalog(packaged)
  }
} finally {
  rmSync(artifactsRoot, { recursive: true, force: true })
}
