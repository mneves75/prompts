import assert from 'node:assert/strict'
import { writeFile, mkdir } from 'node:fs/promises'
import { browserRun, mobile } from './browser.mjs'
import { catalog } from '../src/library.ts'

const observed = []
await mkdir('.scratch',{recursive:true})
await browserRun(async (browser,url) => {
  await Promise.all([390,1440].map(async width => {
    const page = await browser.newPage(width === 390 ? mobile(width) : {viewport:{width,height:960}})
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750})
    await page.addInitScript(() => {
      window.shifts = []
      new PerformanceObserver(l => l.getEntries().forEach(e => window.shifts.push({
        time:Math.round(e.startTime),score:e.value,input:e.hadRecentInput,nodes:e.sources.map(s=>s.node?.id || s.node?.nodeName)
      }))).observe({type:'layout-shift',buffered:true})
    })
    for (const p of catalog) {
      await page.goto('about:blank')
      await page.goto(url+'/#'+p.id)
      await page.waitForSelector('#panel[open] pre',{timeout:3500})
      assert.equal(await page.textContent('#heading'),p.title)
      assert.equal(await page.textContent('pre'),p.body)
      await page.waitForTimeout(200)
      observed.push({width,id:p.id,shifts:await page.evaluate(()=>window.shifts)})
    }
    await page.goto('about:blank')
    await page.goto(url+'/#p-00000000-0000-4000-8000-000000000001')
    await page.waitForSelector('#note:not(:empty)',{timeout:3000})
    assert.equal(await page.locator('#panel[open]').count(),0)
    await page.context().close()
  }))
})
observed.sort((a,b) => a.width-b.width)
console.log('Modelos públicos conferidos',observed.length,'deslocamentos',observed.flatMap(r=>r.shifts).length)
await writeFile('.scratch/links.json',JSON.stringify(observed,null,2))
assert.equal(observed.length,catalog.length*2)
assert.deepEqual(observed.flatMap(r=>r.shifts).filter(s=>!s.input),[])
