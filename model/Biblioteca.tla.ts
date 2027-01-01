import { allowChange } from '../src/policy.ts'

// Uma entrada, duas abas e duas versões possíveis do conteúdo. Zero significa ausência.
let current = 0
let seenA = 0
let seenB = 0
let starred = false
let staleWrite = false

export function readA() { seenA = current }
export function readB() { seenB = current }
export function commit(tab: 'a' | 'b', value: 0 | 1 | 2) {
  const snapshot = tab === 'a' ? seenA : seenB
  if (!allowChange(false, current !== 0, snapshot === current)) return
  staleWrite = snapshot !== current
  current = value
  if (value === 0) starred = false
}
export function merge(value: 1 | 2, valid: boolean) {
  if (!valid || !allowChange(true, current !== 0, current === value)) return
  staleWrite = current !== 0 && current !== value
  current = value
}
export function star(value: boolean) {
  if (current !== 0) starred = value
}
export const noOrphan = () => current !== 0 || !starred
export const noStaleWrite = () => !staleWrite
export const bounded = () => current >= 0 && current <= 2
