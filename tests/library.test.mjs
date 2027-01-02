import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, change, validate, fill, fields } from '../src/library.ts'

const sample = {id:'p-00000000-0000-4000-8000-000000000001',title:'A',category:'Ideias',summary:'Resumo',body:'Texto'}
const initial = {version:1,prompts:[sample],favorites:[sample.id]}
test('repetir importações preserva dados e favoritos, colisões são atômicas', () => {
  for (let n=1;n<=80;n++) {
    const other = {...sample,id:'p-'+String(n+1).padStart(36,'0'),body:'Teste '.repeat(n)}
    const data = {version:1,prompts:[other],favorites:[other.id]}
    const once = change(initial,{type:'merge',data})
    assert.deepEqual(change(once,{type:'merge',data}),once)
    assert.deepEqual(once.prompts,[sample,other])
    assert.deepEqual(once.favorites,[sample.id,other.id])
    const snapshot = structuredClone(initial)
    data.prompts.push({...sample,body:other.body})
    assert.throws(() => change(initial,{type:'merge',data}),/versões diferentes/)
    assert.deepEqual(initial,snapshot)
  }
})
test('edição concorrente não apaga a vencedora e exclusão não deixa referências órfãs',() => {
  for (const key of ['title','category','body','summary']) {
    const saved = change(initial,{type:'save',before:sample,item:{...sample,[key]:'Outra aba'}})
    for (const type of ['save','remove']) assert.throws(() => change(saved,{type,before:sample,item:sample}),/outra aba/)
    const deleted = change(saved,{type:'remove',before:saved.prompts[0]})
    assert.deepEqual(deleted,{version:1,prompts:[],favorites:[]})
    assert.throws(() => change(deleted,{type:'save',before:sample,item:sample}),/outra aba/)
  }
})
test('restauração rejeita dados fora de contrato e limites', () => {
  for (const bad of [null,[],{}, {...initial,version:2},{...initial,extra:'x'},{...initial,favorites:['unknown']},
    {...initial,prompts:[sample,sample]}, {...initial,prompts:[catalog[0]]}]) assert.throws(() => validate(bad))
  for (const [key,n] of Object.entries({category:32,title:90,summary:180,body:12000})) {
    for (const len of [n-1,n,n+1]) {
      const input = {...initial,prompts:[{...sample,[key]:'a'.repeat(len)}]}
      if (len>n) assert.throws(() => validate(input))
      else assert.deepEqual(validate(input),input)
    }
  }
})
test('campos de todos os modelos substituem dados literalmente em uma passagem', () => {
  assert.equal(new Set(catalog.map(p => p.id)).size,catalog.length)
  for (const p of catalog) {
    assert.match(p.id,/^[a-z0-9-]+$/)
    const keys = fields(p.body)
    assert.ok(keys.length && keys.length <= 12)
    for (const value of ['$& {{tema}}','Ação 🚀','<textarea>','\n$1\n']) {
      const actual = fill(p.body,new Map(keys.map(k => [k,value])))
      assert.equal(actual,p.body.replace(/\{\{.*?\}\}/g,() => value))
    }
  }
})

test('o catálogo público não pede identificação nem traz contatos e documentos', () => {
  const contact = /@[\w.-]+\.[a-z]{2,}|\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b|(?:\+?55[\s.-]*)?\(?\d{2}\)?[\s.-]*\d{4,5}[- .]?\d{4}\b/iu
  const personalField = /\b(?:nome|sobrenome|cpf|rg|e-?mail|telefone|celular|contato|whatsapp|cep|endereço|nascimento|matrícula|paciente|titular)\b/iu
  for (const example of ['teste@example.invalid','000.000.000-00','(00) 00000-0000']) assert.ok(contact.test(example))
  for (const example of ['nome completo','seu e-mail','CPF']) assert.ok(personalField.test(example))
  for (const p of catalog) {
    assert.ok(!contact.test(JSON.stringify(p)), 'Possível identificador no catálogo')
    assert.ok(!fields(p.body).some(k => personalField.test(k)), 'Campo pessoal no catálogo')
  }
})
