import test from 'node:test'
import { strict as assert } from 'node:assert'
import { browserRun, visible } from '../scripts/browser.mjs'
import { readFile } from 'node:fs/promises'

test('recuperação, edição em andamento e entradas não confiáveis', {timeout:30000}, async t => browserRun(async (browser,url) => {
  const page = await browser.newPage({permissions:['clipboard-read','clipboard-write']})
  page.setDefaultTimeout(2500)
  await page.goto(url)
  await visible(page,'article')
  await t.test('atalho de acessibilidade não tenta abrir um prompt inexistente',async () => {
    await page.locator('.skip').focus()
    await page.keyboard.press('Enter')
    await page.waitForURL('**/#busca')
    assert.equal(await page.textContent('#note'),'')
  })
  await t.test('digitar e apagar todos os valores restaura a cópia literal',async () => {
    await page.click('#try')
    const first = page.locator('.inputs textarea').first()
    await first.fill('exemplo')
    await first.fill('')
    await page.locator('.actions .primary').click()
    await page.waitForFunction(() => document.querySelector('#error').textContent.length > 0)
    const text = await page.textContent('pre')
    await first.press('ControlOrMeta+v')
    assert.equal(await first.inputValue(),text)
  })
  await page.reload()
  await page.click('[data-new]:visible')
  await page.locator('form input').first().fill('![x](https://example.org/track)')
  await page.locator('form input').last().fill('<img src=x>')
  await page.fill('form textarea','Uma ideia')
  await t.test('o rascunho não aceita alterações enquanto a transação está pendente',async () => {
    assert.ok(await page.evaluate(() => {
      document.querySelector('form').requestSubmit()
      return document.querySelector('form textarea').matches(':disabled') || document.querySelector('form').inert
    }))
  })
  await visible(page,'#cards .open')
  await page.waitForSelector('dialog[open]',{state:'hidden'})
  await page.click('#backup')
  await t.test('Markdown não interpreta rótulos importados como HTML ou imagem',async () => {
    const [download] = await Promise.all([page.waitForEvent('download'),page.getByText('Baixar Markdown').click()])
    const md = await readFile(await download.path(),'utf8')
    assert.doesNotMatch(md,/(^|\n)(?:## )?(?:!\[|<img)/)
    assert.match(md,/Uma ideia/)
  })
  await t.test('JSON mal codificado não vira conteúdo diferente',async () => {
    const file = page.locator('input[type=file]')
    const prefix = '{"version":1,"prompts":[{"id":"p-00000000-0000-4000-8000-000000000001","title":"'
    const suffix = '","category":"a","body":"a","summary":"a"}],"favorites":[]}'
    await file.setInputFiles({name:'corrupto.json',mimeType:'application/json',
      buffer:Buffer.concat([Buffer.from(prefix),Buffer.from([255]),Buffer.from(suffix)])})
    await page.waitForFunction(() => !document.querySelector('input[type=file]').value)
    assert.match(await page.textContent('#error'),/UTF-8/)
  })
  await t.test('armazenamento inacessível impede exportar uma coleção falsa',async () => {
    await page.addInitScript(() => Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('Denied','SecurityError')}}))
    await page.reload()
    await visible(page,'#warning')
    let downloads = 0
    page.on('download',() => downloads++)
    await page.click('#backup')
    await page.getByText('Exportar JSON').click()
    await page.waitForTimeout(120)
    assert.equal(downloads,0)
    assert.match(await page.textContent('#error'),/armazenamento/)
  })
}))
