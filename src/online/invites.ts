import type { Mode } from '../types'

export type PartyMode = Exclude<Mode, 'duel'>
export const partyModes: PartyMode[] = ['2v2', 'ffa4', '4v4', 'ffa8']
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const codeSize = 12

export function inviteMode(code: string): Mode {
  return partyModes.find((mode) => code.toUpperCase().startsWith(mode.toUpperCase() + '-')) ?? 'duel'
}

// The entire 60-bit key is retained for every mode. A separate prefix keeps
// party IDs out of the existing two-player namespace, even when typed by hand.
export function inviteCode(input: string) {
  const clean = input.trim().split('#join=').at(-1)!.toUpperCase().replace(/[\s-]/g, '')
  const key = clean.slice(-codeSize)
  if (key.length !== codeSize || ![...key].every((c) => alphabet.includes(c))) return ''
  if (clean.length === codeSize) return key
  const prefix = clean.slice(0, -codeSize)
  return partyModes.some((mode) => mode.toUpperCase() === prefix) ? prefix + '-' + key : ''
}

export function makeCode(mode: Mode) {
  const bytes = crypto.getRandomValues(new Uint8Array(codeSize))
  const key = Array.from(bytes, (n) => alphabet[n % 32]).join('')
  return mode === 'duel' ? key : mode.toUpperCase() + '-' + key
}

export function inviteLink(code: string) {
  const url =
    location.protocol === 'file:'
      ? 'https://darkstalkermap-prog.github.io/Season-s-Beatings/'
      : location.origin + location.pathname
  return url + '#join=' + code
}
