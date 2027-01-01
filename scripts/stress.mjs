import { browserRun, mobile, visible } from './browser.mjs'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
await mkdir('.scratch',{recursive:true})
const results = []
await browserRun(async (browser,url) => {
  for (const width of [320,390,850,1152,1440]) {
    const page = await browser.newPage(width <=850 ? mobile(width) : {viewport:{width,height:900}})
    page.setDefaultTimeout(5000)
    await page.goto(url)
    await visible(page,'article')
    const mobileUI = width <=850
    async function audit(view) {
      const errors = await page.evaluate(() => [...document.querySelectorAll('body,article,h1,h2,dialog[open],main,nav,form,button,#cards')].filter(el =>
        el.clientWidth && el.scrollWidth > el.clientWidth+1).map(n=>n.id || n.tagName))
      results.push({width,view,errors})
    }
    await audit('biblioteca')
    await page.fill('#busca','zzzz 999')
    await visible(page,'.empty')
    await audit('vazio')
    await page.click('#reset')
    await page.locator('[data-new]:visible').click()
    await page.fill('form input:first-of-type >> nth=0','É'.repeat(90))
    await page.locator('form input').last().fill('資'.repeat(32))
    await page.fill('form textarea','x'.repeat(12000))
    await audit('editor')
    await page.click('form .primary')
    await visible(page,'article .open')
    await audit('meus')
    await page.locator('article .open').first().click()
    await audit('detalhe')
    await page.click('#panel .close')
    if (mobileUI) await page.click('#menu')
    await audit('menu')
    await page.getByRole('button',{name:'資'.repeat(32)}).click()
    await audit('categoria')
    await page.context().close()
  }
})
console.log('views',results.length,'overflows',results.filter(x=>x.errors.length))
await writeFile('.scratch/stress.json',JSON.stringify(results,null,2))
assert.ok(results.every(x=>!x.errors.length))
