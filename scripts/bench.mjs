import { browserRun, visible, mobile } from './browser.mjs'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
const name = process.argv[2] ?? 'current'
const rows = []
await mkdir('.scratch',{recursive:true})
await browserRun(async (browser,url) => {
  for (const width of [390,1440]) for (let i=0;i<3;i++) {
    const page = await browser.newPage(width < 600 ? mobile(width) : {viewport:{width,height:960}})
    page.setDefaultTimeout(6500)
    const client = await page.context().newCDPSession(page)
    const errors = []
    page.on('pageerror',e => errors.push(e.message))
    page.on('console',m => { if (m.type()==='error') errors.push(m.text()) })
    await client.send('Network.enable')
    await client.send('Network.setCacheDisabled',{cacheDisabled:true})
    await client.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750})
    let rx = 0, tx = 0, requests = 0
    client.on('Network.loadingFinished',e => { rx+=e.encodedDataLength })
    client.on('Network.requestWillBeSentExtraInfo',e => { tx += Buffer.byteLength(Object.entries(e.headers).map(([k,v]) => k+': '+v+'\r\n').join('')) })
    client.on('Network.requestWillBeSent',e => { requests++; tx+=Buffer.byteLength('GET '+new URL(e.request.url).pathname+' HTTP/1.1\r\n\r\n') })
    await page.addInitScript(() => {
      window.shifts = []
      new PerformanceObserver(list => list.getEntries().forEach(e => window.shifts.push({
        t:Math.round(e.startTime),value:e.value,input:e.hadRecentInput,
        nodes:e.sources.map(s => s.node?.id || s.node?.nodeName)
      }))).observe({type:'layout-shift',buffered:true})
      new PerformanceObserver(list => window.lcp = list.getEntries().at(-1).startTime)
        .observe({type:'largest-contentful-paint',buffered:true})
    })
    await page.goto(url)
    await visible(page,'article')
    await page.waitForTimeout(420)
    if (!i) await page.screenshot({path:'.scratch/'+name+'-'+width+'.png'})
    const row = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0]
      return {ttfb:Math.round(nav.responseStart),fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp:window.lcp,ready:Math.round(nav.domContentLoadedEventEnd),overflow:document.documentElement.scrollWidth>innerWidth}
    })
    const search = await page.evaluate(async () => {
      const t = performance.now()
      const input=document.querySelector('#busca')
      input.value='revisar um texto'
      input.dispatchEvent(new Event('input',{bubbles:true}))
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      return Math.round(performance.now()-t)
    })
    await page.getByText('Revisar um texto',{exact:true}).click()
    await page.locator('.inputs textarea').first().fill('Exemplo')
    await page.locator('#panel .close').click()
    await page.click('#reset')
    await page.locator('article>.tool').first().click()
    await visible(page,'article>.tool[aria-pressed=true]')
    await page.waitForTimeout(550)
    const shifts = await page.evaluate(() => window.shifts)
    assert.deepEqual(errors,[])
    assert.ok(row.fcp && row.lcp && rx>0 && !row.overflow)
    rows.push({width,i,...row,search,rx,tx,requests,shifts,errors})
    await page.context().close()
  }
})
await writeFile('.scratch/'+name+'.json',JSON.stringify(rows,null,2))
for (const width of [390,1440]) {
  const runs=rows.filter(r => r.width===width)
  const median=k => runs.map(r => r[k]).sort((a,b) => a-b)[1]
  console.log(width,Object.fromEntries(['rx','tx','requests','ttfb','fcp','lcp','ready','search'].map(k=>[k,median(k)])), 'shifts',runs.flatMap(r=>r.shifts),'errors',runs.flatMap(r=>r.errors).length)
}
