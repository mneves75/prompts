import { build } from 'esbuild'
import { mkdir, readFile, writeFile, copyFile, readdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { version } from 'node:process'
import pkg from '../package.json' with {type:'json'}

await mkdir('dist',{recursive:true})
const manifest = ['index.html','app.js','app.css','marca.svg','cover.svg','_headers','version.json','LICENSE.txt']
for (const file of await readdir('dist')) if (!manifest.includes(file)) throw Error('Arquivo inesperado em dist/')
await build({ entryPoints:['src/app.ts','src/app.css'], bundle:true, outdir:'dist', target:'es2022',
  format:'esm', legalComments:'none', external:['/cover.svg'] })
const html = await readFile('src/index.html','utf8')
const sha = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
await writeFile('dist/index.html', html.replace('__VERSION__',pkg.version))
await writeFile('dist/version.json', JSON.stringify({version:pkg.version,sha}))
for (const file of ['_headers','marca.svg','cover.svg']) await copyFile('src/'+file,'dist/'+file)
await copyFile('node_modules/@ui-sdk/core/LICENSE','dist/LICENSE.txt')
console.log('Node',version,'·',pkg.version,sha)
