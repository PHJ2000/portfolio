import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const files = [
  'index.html',
  'en.html',
  'prs.html',
  'prs-en.html',
  'portfolio.pdf',
  'portfolio-en.pdf',
  'assets/mark.svg',
  'assets/contact.js',
  'assets/home.js',
  'assets/archive.js',
  'assets/site.css',
  'assets/type.css',
  'assets/print.css',
  'assets/OFL.txt',
]
const types = {
  '.svg': 'image/svg+xml',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
}
export function serve(port = 0) {
  const base = '/portfolio/'
  const web = createServer(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405)
      res.end()
      return
    }
    const path = req.url.split('?')[0]
    if (path === '/' || path === '/portfolio') {
      res.writeHead(302, { Location: base })
      res.end()
      return
    }
    const name = path.slice(base.length) || 'index.html'
    if (path.startsWith(base) && files.includes(name)) {
      try {
        const data = await readFile(new URL('../' + name, import.meta.url))
        res.writeHead(200, {
          'Content-Type': types[extname(name)],
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-store',
        })
        res.end(req.method === 'HEAD' ? null : data)
        return
      } catch {
        /* Assets must exist in this build. */
      }
    }
    res.writeHead(404)
    res.end()
  })
  return new Promise((resolve, reject) => {
    web.once('error', reject)
    web.listen(port, '127.0.0.1', () =>
      resolve({ web, url: 'http://127.0.0.1:' + web.address().port + base }),
    )
  })
}
if (pathToFileURL(resolve(process.argv[1])).href === import.meta.url)
  console.log((await serve(Number(process.env.PORT || 4173))).url)
