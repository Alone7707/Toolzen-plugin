// 真实文件系统校验：读取、编码识别、BOM 与换行保留、GBK 兜底。
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { decodeBytes, detectNewline, readHosts, writeHostsBytes } from '../src/lib/hosts.js'

const DIR = new URL('./tmp/', import.meta.url)
const PATH = new URL('./tmp/hosts', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/\//g, '\\')
const path = decodeURIComponent(PATH)

await mkdir(DIR, { recursive: true })
const original = '\uFEFF# header\r\n127.0.0.1 localhost\r\n10.0.0.1 dev.example.com\r\n'
await writeFile(path, original, 'utf8')

const api = {
  file: {
    async grant(paths) {
      return { ok: true, granted: paths, rejected: [] }
    },
    async read({ path: target }) {
      const buf = await readFile(target)
      return { ok: true, data: buf, size: buf.length, eof: true }
    },
    async write({ path: target, data }) {
      await writeFile(target, Buffer.from(data))
      return { ok: true, path: target }
    }
  }
}

const got = await readHosts(api, path)
console.log('read ok:', got.ok)
console.log('encoding:', got.encoding)
console.log('newline is CRLF:', detectNewline(got.text) === '\r\n')
console.log('BOM stripped from text:', got.text.startsWith('# header'))
console.log('line count:', got.text.split('\r\n').length)

const body = `${got.text}\r\n192.168.1.10 test.example.com\r\n`
const encoded = new TextEncoder().encode(body)
const bytes = new Uint8Array(encoded.length + 3)
bytes.set([0xef, 0xbb, 0xbf], 0)
bytes.set(encoded, 3)
const wrote = await writeHostsBytes(api, path, bytes)
console.log('write ok:', wrote.ok)

const after = await readFile(path)
console.log('BOM preserved:', after[0] === 0xef && after[1] === 0xbb && after[2] === 0xbf)
console.log('CRLF preserved:', after.includes(Buffer.from('\r\n')))
console.log('appended line present:', after.toString('utf8').includes('192.168.1.10 test.example.com'))
console.log('content:', after.toString('utf8').replace(/\r\n/g, '|'))

const gbk = decodeBytes(new Uint8Array([0xc4, 0xe3, 0xba, 0xc3]))
console.log('gbk fallback:', JSON.stringify(gbk.text), gbk.encoding)

const plain = decodeBytes(new TextEncoder().encode('127.0.0.1 a.com\n'))
console.log('utf8 plain:', JSON.stringify(plain.text), plain.encoding)

await rm(DIR, { recursive: true, force: true })
