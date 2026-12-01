// 静态文件服务：仅用于本地渲染自检（ESM 不能从 file:// 加载）。
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'

const ROOT = resolve(process.argv[2] || '.')
const PORT = Number(process.argv[3] || 4599)
// 插件工程根目录（绝对路径）与监听端口。

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.map': 'application/json; charset=utf-8'
}

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1')
  const target = normalize(join(ROOT, decodeURIComponent(url.pathname)))
  if (!target.startsWith(normalize(ROOT))) {
    response.writeHead(403).end('forbidden')
    return
  }
  try {
    const body = await readFile(target)
    response.writeHead(200, { 'content-type': TYPES[extname(target)] || 'application/octet-stream' })
    response.end(body)
  } catch {
    response.writeHead(404).end('not found')
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`harness: http://127.0.0.1:${PORT}/.tools/harness/index.html`)
})
