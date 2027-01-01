import original from './catalogo.json' with { type: 'json' }
import adapted from './adaptados.json' with { type: 'json' }
import { allowChange } from './policy.ts'

export type Prompt = { id: string; title: string; category: string; summary: string; body: string }
export type Collection = { version: 1; prompts: Prompt[]; favorites: string[] }
export type Change =
  | { type: 'save'; before?: Prompt; item: Prompt }
  | { type: 'remove'; before: Prompt }
  | { type: 'star'; id: string; on: boolean }
  | { type: 'merge'; data: Collection }

export const catalog: Prompt[] = [...adapted.slice(0, 1), ...original, ...adapted.slice(1)]
  .map(([id, title, category, summary, body]) => ({ id, title, category, summary, body }))
export const sources = new Map(adapted.map(row => [row[0], row[5]]))
export const empty = (): Collection => ({ version: 1, prompts: [], favorites: [] })
export const maxBytes = 2_000_000
const variable = /\{\{([\p{L}\d][\p{L}\d _-]{0,39})\}\}/gu
export const fields = (body: string) => [...new Set(Array.from(body.matchAll(variable), m => m[1]))]
export const fill = (body: string, values: Map<string,string>) =>
  body.replace(variable, (token, key) => values.get(key) || token)
export const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function check(ok: unknown, message = 'Arquivo inválido ou versão incompatível.'): asserts ok {
  if (!ok) throw new Error(message)
}

function validText(s: unknown, limit: number) {
  return typeof s === 'string' && s.length <= limit && !!s.trim() && !s.includes('\0')
}

function record(obj: unknown, keys: string): obj is Record<string, any> {
  return !!obj && typeof obj === 'object' && Object.keys(obj).sort().join(' ') === keys
    && keys.split(' ').every(k => Object.hasOwn(obj, k))
}

export function validate(value: unknown): Collection {
  check(record(value, 'favorites prompts version') && value.version === 1)
  const { prompts, favorites } = value
  check(Array.isArray(prompts) && Array.isArray(favorites))
  check(prompts.length <= 500 && favorites.length <= 500 + catalog.length, 'Limite de 500 prompts pessoais.')
  const ids = new Set(catalog.map(p => p.id))
  for (const item of prompts) {
    check(record(item, 'body category id summary title'))
    check(typeof item.id === 'string' && /^p-[a-f0-9-]{36}$/.test(item.id) && !ids.has(item.id))
    check(validText(item.title, 90) && validText(item.category, 32) && validText(item.body, 12000)
      && validText(item.summary, 180), 'Confira título, categoria e texto do prompt.')
    check(fields(item.body).length <= 12 && [...item.body.matchAll(variable)].length <= 32,
      'Use até 12 campos diferentes e 32 ocorrências por prompt.')
    ids.add(item.id)
  }
  check(favorites.every(id => ids.has(id)) && new Set(favorites).size === favorites.length)
  check(new TextEncoder().encode(JSON.stringify(value)).length <= maxBytes, 'A coleção excede 2 MB.')
  return { version: 1, prompts, favorites }
}

function equal(a?: Prompt, b?: Prompt) {
  return a === b || (!!a && !!b && a.id === b.id && a.title === b.title && a.body === b.body
    && a.category === b.category && a.summary === b.summary)
}

// Called inside one serializable read/write transaction, including the conflict check.
export function change(state: Collection, action: Change): Collection {
  const byId = new Map(state.prompts.map(p => [p.id, p]))
  const stars = new Set(state.favorites)
  if (action.type === 'merge') {
    const incoming = validate(action.data)
    for (const p of incoming.prompts) {
      check(allowChange(true, byId.has(p.id), equal(p, byId.get(p.id))),
        'Há versões diferentes do mesmo prompt. Nada foi importado.')
      byId.set(p.id, p)
    }
    incoming.favorites.forEach(id => stars.add(id))
  } else if (action.type === 'star') {
    if (action.on) stars.add(action.id)
    else stars.delete(action.id)
  } else {
    const id = action.type === 'save' ? action.item.id : action.before.id
    check(allowChange(false, byId.has(id), equal(action.before, byId.get(id))), 'O prompt mudou em outra aba. Copie suas alterações e reabra o prompt.')
    if (action.type === 'save') byId.set(id, action.item)
    else { byId.delete(id); stars.delete(id) }
  }
  return validate({ version: 1, prompts: [...byId.values()], favorites: [...stars] })
}
