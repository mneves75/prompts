import { build } from 'esbuild'
import { mkdir, readFile, writeFile, copyFile, readdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { version } from 'node:process'
import pkg from '../package.json' with {type:'json'}

await mkdir('dist',{recursive:true})
const manifest = ['index.html','app.js','app.css','marca.svg','cover.svg','_headers','version.json','LICENSE.txt','.well-known','.well-known/security.txt']
for (const entry of await readdir('dist',{recursive:true,withFileTypes:true})) {
  const path = (entry.parentPath+'/'+entry.name).slice(5)
  if (entry.isSymbolicLink() || !manifest.includes(path)) throw Error('Arquivo inesperado em dist/')
}
await mkdir('dist/.well-known',{recursive:true})
await copyFile('src/security.txt','dist/.well-known/security.txt')
await build({ entryPoints:['src/app.ts','src/app.css'], bundle:true, minify:true, outdir:'dist', target:'es2022',
  format:'esm', legalComments:'none', loader:{'.svg':'file'}, assetNames:'[name]' })
const html = await readFile('src/index.html','utf8')
const sha = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
await writeFile('dist/index.html', html.replace('__VERSION__',pkg.version))
await writeFile('dist/version.json', JSON.stringify({version:pkg.version,sha}))
for (const file of ['_headers','marca.svg']) await copyFile('src/'+file,'dist/'+file)
await copyFile('node_modules/@ui-sdk/core/LICENSE','dist/LICENSE.txt')
console.log('Node',version,'·',pkg.version,sha)
