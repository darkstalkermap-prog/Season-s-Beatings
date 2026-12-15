import type { StageId } from '../types'
import { HolidaySet } from './holidaySet'
import { holidaySky } from './holidaySky'
import { city, village } from './holidayTowns'
import { express, mountain } from './holidaySnow'
import { deck } from './holidayDeck'
import { tavern, feast } from './holidayInns'
import { palace, grove } from './holidayGardens'
import { hollow, cemetery } from './holidayShadows'

const scenery = { hollow, cemetery, tavern, feast, palace, grove, city, village, mountain, express }

export function createHoliday(id: StageId) {
  if (id === 'workshop' || id === 'kingdom' || id === 'wonderland' || id === 'dungeon')
    throw new Error('Use the dedicated arena factory for ' + id)
  const set = new HolidaySet(id)
  set.root.add(holidaySky(id))
  deck(set)
  set.beginBackdrop()
  scenery[id](set)
  return set.finish()
}
