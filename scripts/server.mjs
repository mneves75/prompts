import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { brotliCompressSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'

export async function serve(port=0, base='/') {
  const headers = {}
  for (const line of readFileSync('dist/_headers','utf8').split('\n')) {
    const i = line.indexOf(': ')
    if (i > 0) headers[line.slice(0,i).trim()] = line.slice(i+2)
  }
  const types = { 'index.html':'text/html;charset=utf-8', 'app.js':'text/javascript', 'app.css':'text/css',
    'cover.svg':'image/svg+xml','marca.svg':'image/svg+xml','version.json':'application/json','LICENSE.txt':'text/plain',
    '.well-known/security.txt':'text/plain' }
  const files = new Map(Object.entries(types).map(([file,type]) => {
    const data = readFileSync('dist/'+file)
    return [base+file,{type,data,br:brotliCompressSync(data)}]
  }))
  const server = createServer((req,res) => {
    const path = req.url.split('?')[0]
    const file = files.get(path === base ? base+'index.html' : path)
    if (!file) return res.writeHead(404,headers).end()
    const br = req.headers['accept-encoding']?.includes('br')
    const body = br ? file.br : file.data
    res.writeHead(200,{...headers,'Content-Type':file.type,'Content-Length':body.length,
      'Vary':'Accept-Encoding',...(br ? {'Content-Encoding':'br'} : {})})
    res.end(body)
  })
  await new Promise((resolve,reject) => server.once('error',reject).listen(port,'127.0.0.1',resolve))
  return { url:'http://127.0.0.1:'+server.address().port+base, close:() => {server.close();server.closeAllConnections()} }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log((await serve(4173)).url)
