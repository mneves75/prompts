import { browserRun, mobile, visible } from './browser.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
await mkdir('.scratch',{recursive:true})
await browserRun(async (browser,url) => {
  const page = await browser.newPage({...mobile(390),reducedMotion:'reduce'})
  page.setDefaultTimeout(4000)
  await page.goto(url)
  await visible(page,'article')
  const audit = async selector => {
    const bad = await page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
      const rect = node.getBoundingClientRect()
      return rect.width && rect.height && (rect.width<44 || rect.height<44)
    }).map(node => node.id || node.textContent))
    assert.deepEqual(bad,[])
  }
  await audit('.mobile button,article .tool,#try,.sort')
  await page.tap('#menu')
  await audit('#drawer button')
  await page.getByRole('button',{name:'Escrita'}).tap()
  assert.equal(await page.textContent('h1'),'Escrita')
  await page.locator('article .open').first().tap()
  await visible(page,'#panel[open]')
  await audit('#panel button')
  const sizes = await page.locator('textarea,input[type=search]').evaluateAll(nodes => nodes.map(n=>parseFloat(getComputedStyle(n).fontSize)))
  assert.ok(sizes.length>1 && sizes.every(px => px>=16))
  await page.screenshot({path:'.scratch/current-detail.png'})
  await page.keyboard.press('Escape')
  await page.tap('#menu')
  await page.tap('#theme')
  await page.screenshot({path:'.scratch/current-menu.png'})
  await page.tap('#drawer .close')
  await page.reload()
  await visible(page,'article')
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark')
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0)
  await page.screenshot({path:'.scratch/current-dark.png'})
  console.log('Chrome 390px · toque, categoria, diálogo, fonte, Escape, tema e movimento reduzido')
})
