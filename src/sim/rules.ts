import type { Action, FighterId } from '../types'

export const HZ = 60
export const STAGE = {
  edge: 12.5,
  platforms: [
    { left: -10.75, right: -6.25, y: 3.05 },
    { left: 6.25, right: 10.75, y: 3.05 },
    { left: -5.65, right: -1.25, y: 5.85 },
    { left: 1.25, right: 5.65, y: 5.85 },
  ],
  blast: { side: 20, floor: -7, ceiling: 15 },
}
export const GRAVITY = 31
export const MAX_FALL = 21
export const DODGE = { duration: 23, safeFrames: 13, cooldown: 38 }
export const THROW_DELAY = 8

export type Attack = 'light' | 'heavy' | 'special' | 'grab' | 'recovery' | 'ultimate'
export type Move = {
  startup: number
  active: number
  recovery: number
  damage: number
  // Hitbox reaches from the fighter's center to this far forward in world units.
  reach: number
  height: number
  base: number
  growth: number
  slope: number
  stun: number
} & ({ kind?: 'present' | 'burst' } | { kind: 'charge'; speed: number })

interface Stats {
  run: number
  jump: number
  weight: number
  guard: number
  energy: { block: number; heavyBonus: number; streakBonus: number }
  moves: Record<Attack, Move>
}

// prettier-ignore
export const FIGHTERS: Record<FighterId, Stats> = {
  santa: {
    run: 8.2, jump: 15.1, weight: 1.1, guard: 0.16,
    energy: { block: 14, heavyBonus: 5, streakBonus: 0 },
    moves: {
      light:    { startup: 4, active: 5, recovery: 11, damage: 9, reach: 1.7, height: 1.9, base: 4.6, growth: .102, slope: .71, stun: 10 },
      heavy:    { startup: 13, active: 7, recovery: 18, damage: 18, reach: 2.3, height: 2.35, base: 8, growth: .13, slope: .65, stun: 16 },
      special:  { startup: 10, active: 1, recovery: 24, damage: 14, reach: 1.55, height: 1.55, base: 6.8, growth: .109, slope: .83, stun: 14, kind: 'present' },
      recovery: { startup: 1, active: 13, recovery: 20, damage: 10, reach: 1.25, height: 2.5, base: 3.9, growth: .056, slope: 1.95, stun: 11 },
      grab:     { startup: 6, active: 4, recovery: 18, damage: 12, reach: 1.2, height: 1.6, base: 6.3, growth: .106, slope: .96, stun: 15 },
      ultimate: { startup: 16, active: 38, recovery: 18, damage: 28, reach: 1.9, height: 2.5, base: 10.5, growth: .142, slope: .69, stun: 19, kind: 'charge', speed: 37.5 },
    },
  },
  krampus: {
    run: 9.25, jump: 15.45, weight: 1, guard: .23,
    energy: { block: 9, heavyBonus: 0, streakBonus: 2 },
    moves: {
      light:    { startup: 5, active: 6, recovery: 12, damage: 10, reach: 2.05, height: 1.85, base: 4.3, growth: .101, slope: .73, stun: 11 },
      heavy:    { startup: 14, active: 7, recovery: 20, damage: 19, reach: 2.13, height: 2.3, base: 8.5, growth: .136, slope: .62, stun: 17 },
      special:  { startup: 8, active: 15, recovery: 16, damage: 15, reach: 1.4, height: 1.8, base: 7.4, growth: .113, slope: .69, stun: 14, kind: 'charge', speed: 16 },
      recovery: { startup: 1, active: 13, recovery: 20, damage: 11, reach: 1.4, height: 2.55, base: 4.1, growth: .055, slope: 1.9, stun: 12 },
      grab:     { startup: 7, active: 5, recovery: 18, damage: 17, reach: 1.65, height: 1.7, base: 7.5, growth: .124, slope: .87, stun: 17 },
      ultimate: { startup: 20, active: 9, recovery: 22, damage: 32, reach: 4.8, height: 4.8, base: 11, growth: .155, slope: .8, stun: 20, kind: 'burst' },
    },
  },
}

export function isAttack(action: Action): action is Attack {
  return (
    action === 'light' ||
    action === 'heavy' ||
    action === 'special' ||
    action === 'grab' ||
    action === 'recovery' ||
    action === 'ultimate'
  )
}

// One-way platforms collide only while crossing the top surface from above.
export function landingY(x: number, fromY: number, toY: number, drop: boolean) {
  if (!drop) {
    for (const platform of STAGE.platforms) {
      if (x >= platform.left && x <= platform.right && fromY >= platform.y && toY <= platform.y) {
        return platform.y
      }
    }
  }
  return Math.abs(x) <= STAGE.edge && fromY >= 0 && toY <= 0 ? 0 : null
}
