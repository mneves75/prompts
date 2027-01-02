import { fuzzyScore } from '@ui-sdk/core/text-match'
import { catalog, empty, fields, fill, maxBytes, normalize, sources, validate, type Change, type Prompt } from './library.ts'
import { transact } from './store.ts'
import { icon } from './icons.ts'

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const item = document.createElement(tag)
  item.className = cls
  item.textContent = text
  return item
}
function button(text: string, run: () => void, cls = '', symbol = '') {
  const b = el('button', text, cls)
  b.type = 'button'
  if (symbol) b.prepend(icon(symbol))
  b.onclick = run
  return b
}
function tool(label: string, symbol: string, run: () => void) {
  const b = button('', run, 'tool', symbol)
  b.setAttribute('aria-label', label)
  b.title = label
  return b
}

for (const node of document.querySelectorAll<HTMLElement>('[data-icon]')) node.prepend(icon(node.dataset.icon!))
const panel = $<HTMLDialogElement>('#panel'), drawer = $<HTMLDialogElement>('#drawer')
const content = $('#content'), side = $('#side'), query = $<HTMLInputElement>('#busca')
const categories = [...new Set(catalog.map(p => p.category))].sort((a,b) => a.localeCompare(b,'pt-BR'))
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('prompts') : null
const views = ['Biblioteca', 'Meus prompts', 'Favoritos']
let library = empty(), view = 0, category = '', limit = 24, busy = false, dirty = false
let notice: number
function notify(message: string) {
  const note = $('#note')
  clearTimeout(notice)
  note.textContent = message
  notice = window.setTimeout(() => { note.textContent = '' }, 3200)
}

function show(title: string) {
  $('#heading').textContent = title
  content.replaceChildren()
  $('#error').textContent = ''
  $('#error').removeAttribute('data-success')
  dirty = false
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  $('#heading').focus()
}
function close() {
  if (busy || (dirty && !confirm('Descartar as alterações deste prompt?'))) return
  panel.close()
  content.replaceChildren()
  dirty = false
  if (location.hash) history.replaceState(null, '', location.pathname)
}
$('#panel .close').onclick = close
panel.oncancel = e => { e.preventDefault(); close() }
$('#menu').onclick = () => { drawer.append(side); drawer.showModal() }
$('#drawer .close').onclick = () => drawer.close()
drawer.onclose = () => drawer.before(side)
drawer.onclick = e => { if (e.target === drawer) drawer.close() }

function problem(e: unknown) {
  const msg = e instanceof Error && !(e instanceof DOMException) && !(e instanceof SyntaxError)
    ? e.message : 'Falha ao ler ou gravar dados. Confira o arquivo e o armazenamento do navegador.'
  if (panel.open) $('#error').textContent = msg
  else notify(msg)
}
async function sync(action?: Change) {
  if (action && busy) return false
  if (action) busy = true
  try {
    library = await transact(action)
    if (action) channel?.postMessage('refresh')
    $('#warning').hidden = true
    render()
    return true
  } catch (e) {
    if (action) problem(e)
    else {
      render()
      $('#warning').textContent = 'Coleção local indisponível. Confira as permissões do navegador. Os modelos públicos continuam disponíveis.'
      $('#warning').hidden = false
    }
    return false
  } finally { if (action) busy = false }
}
if (channel) channel.onmessage = () => sync()
document.onvisibilitychange = () => { if (!document.hidden) void sync() }

function navigate(index: number, cat = '') {
  view = index
  category = cat
  limit = 24
  query.value = ''
  drawer.close()
  render()
  window.scrollTo(0, 0)
}
function hue(name: string) { return 'c' + categories.indexOf(name) }
function sidebar() {
  const counts = [catalog.length + library.prompts.length, library.prompts.length, library.favorites.length]
  $('#views').replaceChildren(...views.map((name,i) => {
    const b = button(name, () => navigate(i), '', ['grid','folder','star'][i])
    b.append(el('small', String(counts[i])))
    if (view === i && !category) b.setAttribute('aria-current','page')
    return b
  }))
  const names = new Set([...categories, ...library.prompts.map(p => p.category)])
  $('#categories').replaceChildren(...[...names].map(name => {
    const b = button(name, () => navigate(0, name), hue(name), name)
    if (name === category) b.setAttribute('aria-current','page')
    return b
  }))
}
function badge(p: Prompt) {
  const tag = el('span', p.category, 'category ' + hue(p.category))
  tag.prepend(icon(p.category))
  return tag
}
async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    if (panel.open) {
      $('#error').setAttribute('data-success','')
      $('#error').textContent = 'Copiado para a área de transferência.'
    }
    else notify('Copiado para a área de transferência.')
  } catch {
    show('Copie manualmente')
    const text = el('textarea')
    text.readOnly = true
    text.setAttribute('aria-label','Texto para copiar')
    text.value = value
    content.append(el('p','O navegador bloqueou a cópia automática. Selecione o texto e use Copiar.'), text)
    text.select()
  }
}
function card(p: Prompt) {
  const a = el('article')
  const on = library.favorites.includes(p.id)
  const star = tool((on ? 'Desfavoritar ' : 'Favoritar ') + p.title, 'star', async () => {
    const restore = document.activeElement === star
    if (await sync({type:'star',id:p.id,on:!on})) {
      notify(on ? 'Removido dos favoritos.' : 'Adicionado aos favoritos.')
      if (restore) (document.getElementById('star-'+p.id) ?? query).focus({preventScroll:true})
    }
  })
  star.id = 'star-'+p.id
  star.setAttribute('aria-pressed', String(on))
  const action = button(p.title, () => detail(p), 'open')
  const h = el('h2')
  h.append(action)
  const foot = el('footer')
  const n = fields(p.body).length
  const label = el('span', n ? n + (n === 1 ? ' campo' : ' campos') : 'Pronto para usar')
  label.prepend(icon('fields'))
  foot.append(label, tool('Copiar modelo '+p.title, 'copy', () => copy(p.body)))
  a.append(badge(p), star, h, el('p',p.summary), foot)
  return a
}
const index = new WeakMap<Prompt,string>()
function matches(p: Prompt, words: string[]) {
  if (!words.length) return true
  let text = index.get(p)
  if (!text) {
    text = normalize([p.title,p.category,p.summary,p.body].join(' '))
    index.set(p,text)
  }
  return words.every(w => text.includes(w))
}
function results(search: string) {
  const words = [...new Set(search.split(/\s+/).filter(Boolean))]
  const mine = [...library.prompts].reverse()
  const all = view === 1 ? mine : [...mine,...catalog.slice(1),catalog[0]]
  const stars = new Set(library.favorites)
  const found = all.filter(p => (!category || category === p.category)
    && (view !== 2 || stars.has(p.id)) && matches(p,words))
  const sort = $<HTMLSelectElement>('#sort').selectedIndex
  if (sort) found.sort((a,b) => sort === 3 ? a.category.localeCompare(b.category,'pt-BR')
    : a.title.localeCompare(b.title,'pt-BR') * (sort === 2 ? -1 : 1))
  if (!sort && search) {
    const scores = new Map(found.map(p => [p, fuzzyScore(normalize(p.title),search)]))
    found.sort((a,b) => scores.get(b)! - scores.get(a)!)
  }
  return found
}
function render() {
  const search = normalize(query.value.trim())
  const found = results(search)
  sidebar()
  $('h1').textContent = category || views[view]
  $('#feature').hidden = !!view || !!category
  $('#count').textContent = found.length + (found.length === 1 ? ' prompt' : ' prompts')
  $('#reset').hidden = !category && !search
  const cards = $('#cards')
  cards.replaceChildren(...found.slice(0,limit).map(card))
  if (!found.length) {
    const box = el('div','','empty')
    const filtered = category || search
    const msg = filtered ? 'Nenhum resultado para esta busca' : view === 2 ? 'Marque uma estrela para guardar um favorito' : 'Crie seu primeiro prompt'
    box.append(el('h2',msg), button(filtered ? 'Limpar filtros' : view === 2 ? 'Explorar biblioteca' : 'Novo prompt',
      () => filtered ? navigate(view) : view === 2 ? navigate(0) : editor()))
    cards.append(box)
  }
  $('#more').hidden = found.length <= limit
}
$('#more').onclick = () => { limit += 24; render() }
$('#reset').onclick = () => navigate(view)
$('#sort').onchange = render
query.oninput = () => { limit = 24; render() }
for (const id of ['grid','list']) $('#'+id).onclick = () => {
  $('#cards').classList.toggle('list',id === 'list')
  for (const other of ['grid','list']) $('#'+other).setAttribute('aria-pressed',String(id === other))
}
document.onkeydown = e => {
  if (panel.open || drawer.open || document.activeElement === query) return
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault()
    query.focus()
  }
}
$('#try').onclick = () => detail(catalog[0])
function detail(p: Prompt) {
  show(p.title)
  const own = p.id.startsWith('p-')
  const values = new Map<string,string>()
  const preview = el('pre',p.body)
  const inputs = el('div','','inputs')
  const keys = fields(p.body)
  content.append(badge(p),el('p',p.summary))
  if (keys.length) content.append(el('small','Use exemplos fictícios ou dados agregados, sem identificar pessoas.'))
  for (const name of keys) {
    const label = el('label',name[0].toLocaleUpperCase('pt-BR') + name.slice(1))
    const field = el('textarea')
    field.rows = 2
    field.maxLength = 6000
    field.oninput = () => {
      if (field.value.trim()) values.set(name,field.value)
      else values.delete(name)
      preview.textContent = fill(p.body, values)
      $('#error').removeAttribute('data-success')
      $('#error').textContent = ''
    }
    label.append(field)
    inputs.append(label)
  }
  const actions = el('div','','actions')
  const copyButton = button('Copiar prompt',() => {
    if (values.size && keys.some(k => !values.get(k)?.trim())) {
      $('#error').textContent = 'Preencha os campos restantes ou limpe todos para copiar o modelo.'
      return
    }
    void copy(preview.textContent!)
  },'primary','copy')
  actions.append(copyButton,button(own ? 'Editar' : 'Salvar como meu', () => editor(p,own ? p.body : preview.textContent!)))
  if (!own) actions.append(button('Copiar link',() => copy(location.origin+location.pathname+'#'+p.id)))
  content.append(inputs,el('h3','Prévia'),preview,actions)
  if (sources.get(p.id)) content.append(el('small','Adaptado de “'+sources.get(p.id)+'”, prompts.chat · CC0'))
}
window.onhashchange = () => {
  if (location.hash === '#busca') return
  const target = catalog.find(p => p.id === location.hash.slice(1))
  if (panel.open && dirty) return
  if (target) detail(target)
  else if (location.hash) notify('Modelo público não encontrado.')
}

function editor(p?: Prompt, body = '') {
  const before = p?.id.startsWith('p-') ? p : undefined
  show(before ? 'Editar prompt' : 'Novo prompt')
  const form = el('form')
  const id = before?.id ?? 'p-'+crypto.randomUUID()
  function input(name:string, value:string, max:number, multiline = false) {
    const label = el('label',name)
    const field = multiline ? el('textarea') : el('input')
    field.maxLength = max
    field.value = value
    field.required = true
    label.append(field)
    form.append(label)
    return field
  }
  const title = input('Título',p?.title ?? '',90)
  const cat = input('Categoria',p?.category ?? category,32)
  cat.setAttribute('list','suggest')
  cat.placeholder = 'Escolha ou crie uma categoria'
  const list = el('datalist')
  list.id = 'suggest'
  new Set([...categories,...library.prompts.map(item => item.category)]).forEach(name => list.append(new Option(name,name)))
  form.append(list)
  const text = input('Prompt',body,12000,true)
  text.placeholder = 'Use {{tema}} para criar um campo preenchível.'
  const actions = el('div','','actions')
  const save = el('button','Salvar prompt','primary')
  actions.append(save)
  if (before) actions.append(button('Excluir',async () => {
    if (!confirm('Excluir este prompt da sua coleção?')) return
    if (await sync({type:'remove',before})) { dirty = false; close(); navigate(1); notify('Prompt excluído.') }
  },'danger'))
  form.oninput = () => { dirty = true }
  form.onsubmit = async e => {
    e.preventDefault()
    if (busy) return
    const body = text.value.trim()
    const item = { id, title:title.value.trim(), category:cat.value.trim(), body, summary:body.slice(0,150) }
    form.inert = true
    const ok = await sync({type:'save',before,item})
    form.inert = false
    if (ok) { dirty = false; close(); navigate(1); notify('Prompt salvo neste navegador.') }
  }
  form.append(el('small','Salvo neste navegador. Não inclua dados pessoais. Exporte sua coleção para manter uma cópia.'),actions)
  content.append(form)
  title.focus()
}
document.querySelectorAll<HTMLElement>('[data-new]').forEach(b => b.onclick = () => editor())

async function download(format: 'json'|'md') {
  let saved
  try { saved = await transact() }
  catch (e) { problem(e); return }
  const data = format === 'json' ? JSON.stringify(saved) :
    saved.prompts.map(p => [p.title,p.category,'',p.body].join('\n').split(/\r\n?|\n/)
      .map(line => '    '+line).join('\n')).join('\n\n---\n\n')
  const url = URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
  const a = el('a')
  a.href = url
  a.download = 'meus-prompts.'+format
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
$('#backup').onclick = () => {
  drawer.close()
  show('Importar e exportar')
  const file = el('input')
  file.type = 'file'
  file.accept = '.json,application/json'
  const label = el('label','Restaurar arquivo JSON')
  label.append(file)
  const actions = el('div','','actions')
  actions.append(button('Exportar JSON',() => download('json'),'primary'),button('Baixar Markdown',() => download('md')))
  content.append(el('p','O JSON guarda seus prompts e favoritos em texto aberto. O Markdown serve para leitura dos seus prompts. Proteja os arquivos.'),actions,label,
    el('small','Até 2 MB. Novos itens serão adicionados. Conflitos cancelam toda a importação.'))
  file.onchange = async () => {
    const f = file.files?.[0]
    if (!f) return
    $('#error').textContent = ''
    try {
      if (f.size > maxBytes) throw new Error('O arquivo excede 2 MB.')
      const bytes = await f.arrayBuffer()
      let json
      try { json = new TextDecoder('utf-8', {fatal:true}).decode(bytes) }
      catch { throw new Error('O arquivo precisa conter texto UTF-8 válido.') }
      const data = validate(JSON.parse(json))
      if (!file.isConnected || !confirm('Mesclar '+data.prompts.length+' prompts e '+data.favorites.length+' favoritos?')) return
      if (await sync({type:'merge',data})) { close(); navigate(1); notify('Coleção importada.') }
    } catch (e) { problem(e) }
    finally { file.value = '' }
  }
}
$('#about').onclick = () => {
  drawer.close()
  show('Sobre e privacidade')
  const source = el('a','Código e licenças no GitHub')
  source.href = 'https://github.com/mneves75/prompts'
  content.append(el('p','Prompts · Conhecendo IA. Pesquise com / ou ⌘/Ctrl + K. Abra um modelo para preencher os campos. O ícone de cópia no cartão copia o modelo original.'),
    el('p','Seus prompts e favoritos ficam neste navegador, sem conta ou sincronização. Quem acessar este perfil poderá lê-los. Exporte antes de limpar os dados do site. Para apagar tudo, remova os dados deste site nas configurações do navegador.'),
    el('p','Não enviamos textos a modelos de IA. O GitHub Pages pode registrar IP e dados técnicos de acesso. Outros sites no mesmo domínio podem acessar o armazenamento local. Use exemplos fictícios, sem dados pessoais ou segredos.'),source)
}
$('#theme').onclick = () => {
  const dark = getComputedStyle(document.documentElement).colorScheme === 'dark'
  document.documentElement.dataset.theme = dark ? 'light' : 'dark'
  try { localStorage.setItem('theme',dark ? 'light' : 'dark') } catch {}
}
try { document.documentElement.dataset.theme = localStorage.getItem('theme') ?? '' } catch {}
if (location.hash) window.dispatchEvent(new HashChangeEvent('hashchange'))
const fallback = window.setTimeout(render, 250)
void sync().finally(() => clearTimeout(fallback))
