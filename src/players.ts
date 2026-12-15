import type { FighterId, Mode } from './types'
import { teamOf } from './sim/rules'

// Keep the same color on setup, the arena markers and the stock cards.
const standard = ['#40ceff', '#ff5877', '#75ed74', '#ffc346', '#ca9aff', '#ff9049', '#53f6d6', '#ffa0d7']
const contrast = ['#6df9f7', '#ffbf2e', '#acfe66', '#ff8592', '#d6afff', '#fbfaf4', '#81baff', '#ff99eb']

export const shortNames: Partial<Record<FighterId, string>> = {
  horseman: 'Horseman',
  turkey: 'Turkey',
  ginger: 'Gingerbread',
  nature: 'Nature',
}

export function playerColor(mode: Mode, index: number, highContrast = false, allies = false): string {
  return (highContrast ? contrast : standard)[teamOf(mode, index, allies)]
}

/** Player numbers stay tied to the seat even when teammates are grouped. */
export function playerLabel(_mode: Mode, index: number): string {
  return 'P' + (index + 1)
}
