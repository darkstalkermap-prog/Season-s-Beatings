import type { Action, FighterId, ProjectileKind, StageId } from '../types'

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
export type Stage = typeof STAGE
export const STAGES: Record<StageId, Stage> = {
  workshop: STAGE,
  dungeon: {
    ...STAGE,
    platforms: [
      { left: -9.5, right: -4.25, y: 3.05 },
      { left: 4.25, right: 9.5, y: 3.05 },
      { left: -3, right: 3, y: 5.85 },
    ],
  },
  kingdom: {
    ...STAGE,
    platforms: [
      { left: -11, right: -7, y: 2.8 },
      { left: 7, right: 11, y: 2.8 },
      { left: -2.3, right: 2.3, y: 3.25 },
      { left: -6.5, right: -2.7, y: 6.2 },
      { left: 2.7, right: 6.5, y: 6.2 },
    ],
  },
  wonderland: {
    ...STAGE,
    platforms: [
      { left: -8.6, right: -2.8, y: 3.25 },
      { left: 2.8, right: 8.6, y: 3.25 },
    ],
  },
}
// Two simultaneous five-egg volleys with space for in-flight specials.
export const PROJECTILE_CAPACITY = 16
export const SPECIAL_SHOTS = {
  present: { speed: 10.8, lift: 4.3, gravity: 17, range: 8 },
  egg: { speed: 13.5, lift: 4.4, gravity: 18, range: 9 },
  shard: { speed: 17, lift: 0, gravity: 0, range: 11 },
  pumpkin: { speed: 12.4, lift: 5.1, gravity: 19, range: 8.6 },
  coin: { speed: 16.5, lift: 1.8, gravity: 9, range: 8.9 },
}
export const VOLLEY = { speed: 19.25, lifts: [2.5, 4, 6.8, 4.15, 3.25], gravity: 10.2, interval: 8 }
export const BARRAGE = { lifts: [1.8, 3.4, 2.1], interval: 6 }
export const GOLD_TRAP = { arming: 18, lifetime: 72, spacing: 3.6 }
export const TERROR = { duration: 180, max: 3, speed: 0.04, launch: 0.03 }
export const FORTUNE = { max: 3, damage: 2, blinkFrame: 6, blinkDistance: 3.2 }
export const FROSTBITE = { window: 150, slow: 72, immunity: 120, speed: 0.74 }
export const SPRING = { frames: 60, bonus: 0.15 }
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
} & ({ kind?: ProjectileKind | 'burst' } | { kind: 'charge'; speed: number })

interface Stats {
  run: number
  jump: number
  weight: number
  guard: number
  energy: { block: number; heavyBonus: number; streakBonus: number }
  passive?: 'momentum' | 'frostbite' | 'terror' | 'fortune'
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
  bunny: {
    run: 10.3, jump: 17.35, weight: .925, guard: .24,
    energy: { block: 9, heavyBonus: 0, streakBonus: 0 },
    passive: 'momentum',
    moves: {
      light:    { startup: 3, active: 4, recovery: 9, damage: 8, reach: 1.55, height: 1.8, base: 4, growth: .094, slope: .67, stun: 8 },
      heavy:    { startup: 9, active: 6, recovery: 16, damage: 16, reach: 2.14, height: 2.35, base: 7.6, growth: .13, slope: .76, stun: 14 },
      special:  { startup: 7, active: 1, recovery: 22, damage: 12, reach: 1.44, height: 1.44, base: 6.5, growth: .105, slope: .79, stun: 12, kind: 'egg' },
      recovery: { startup: 1, active: 12, recovery: 16, damage: 9, reach: 1.29, height: 2.5, base: 4.2, growth: .054, slope: 2, stun: 10 },
      grab:     { startup: 5, active: 4, recovery: 18, damage: 11, reach: 1.14, height: 1.6, base: 6.4, growth: .099, slope: 1.03, stun: 12 },
      ultimate: { startup: 12, active: 33, recovery: 17, damage: 7, reach: 1.6, height: 1.6, base: 10.8, growth: .134, slope: .74, stun: 18, kind: 'egg' },
    },
  },
  frost: {
    run: 8.6, jump: 15.5, weight: .98, guard: .28,
    energy: { block: 9, heavyBonus: 0, streakBonus: 0 },
    passive: 'frostbite',
    moves: {
      light:    { startup: 5, active: 5, recovery: 12, damage: 8, reach: 1.85, height: 1.9, base: 4.6, growth: .096, slope: .7, stun: 10 },
      heavy:    { startup: 13, active: 7, recovery: 19, damage: 17, reach: 2.35, height: 2.35, base: 7.5, growth: .128, slope: .82, stun: 15, kind: 'burst' },
      special:  { startup: 10, active: 1, recovery: 27, damage: 13, reach: 1.32, height: 1.32, base: 6.65, growth: .112, slope: .70, stun: 13, kind: 'shard' },
      recovery: { startup: 1, active: 13, recovery: 21, damage: 10, reach: 1.5, height: 2.6, base: 4.2, growth: .055, slope: 1.95, stun: 12 },
      grab:     { startup: 7, active: 4, recovery: 19, damage: 12, reach: 1.18, height: 1.6, base: 6.7, growth: .108, slope: .88, stun: 14 },
      ultimate: { startup: 21, active: 13, recovery: 22, damage: 27, reach: 6.2, height: 6.2, base: 10, growth: .136, slope: .95, stun: 19, kind: 'burst' },
    },
  },
  horseman: {
    run: 9.5, jump: 15.7, weight: 1.015, guard: .25,
    energy: { block: 9, heavyBonus: 0, streakBonus: 0 },
    passive: 'terror',
    moves: {
      light:    { startup: 6, active: 5, recovery: 11, damage: 11, reach: 2.48, height: 2.1, base: 4.35, growth: .095, slope: .68, stun: 11 },
      heavy:    { startup: 12, active: 9, recovery: 19, damage: 18, reach: 2.22, height: 2.1, base: 7.4, growth: .12, slope: .66, stun: 15, kind: 'charge', speed: 13.5 },
      special:  { startup: 12, active: 1, recovery: 26, damage: 13, reach: 1.64, height: 1.64, base: 6.3, growth: .104, slope: .85, stun: 13, kind: 'pumpkin' },
      recovery: { startup: 1, active: 12, recovery: 20, damage: 9, reach: 1.5, height: 2.5, base: 3.85, growth: .054, slope: 2, stun: 11 },
      grab:     { startup: 7, active: 4, recovery: 19, damage: 12, reach: 1.23, height: 1.6, base: 6.5, growth: .101, slope: .93, stun: 14 },
      ultimate: { startup: 14, active: 34, recovery: 20, damage: 27, reach: 2.15, height: 2.75, base: 10.2, growth: .14, slope: .77, stun: 18, kind: 'charge', speed: 41 },
    },
  },
  leprechaun: {
    run: 10, jump: 16.3, weight: .95, guard: .25,
    energy: { block: 9, heavyBonus: 0, streakBonus: 0 },
    passive: 'fortune',
    moves: {
      light:    { startup: 3, active: 4, recovery: 10, damage: 8, reach: 1.63, height: 1.8, base: 4.4, growth: .097, slope: .7, stun: 9 },
      heavy:    { startup: 10, active: 6, recovery: 18, damage: 15, reach: 2.15, height: 2.15, base: 7.4, growth: .128, slope: .73, stun: 15, kind:'burst' },
      special:  { startup: 6, active: 13, recovery: 21, damage: 4, reach: 1.4, height: 1.4, base: 6.65, growth: .107, slope: .70, stun: 13, kind: 'coin' },
      recovery: { startup: 1, active: 11, recovery: 19, damage: 9, reach: 1.24, height: 2.34, base: 3.6, growth: .059, slope: 2, stun: 11 },
      grab:     { startup: 5, active: 4, recovery: 18, damage: 12, reach: 1.2, height: 1.6, base: 6.5, growth: .104, slope: .98, stun: 13 },
      ultimate: { startup: 9, active: 1, recovery: 28, damage: 27, reach: 1.5, height: 1.65, base: 10.1, growth: .142, slope: 1, stun: 19, kind: 'coin' },
    },
  },
}

export function isShot(kind: Move['kind']): kind is ProjectileKind {
  return kind !== undefined && kind !== 'charge' && kind !== 'burst'
}

export const isFighter = (id: unknown): id is FighterId =>
  typeof id === 'string' && Object.hasOwn(FIGHTERS, id)
export const isArena = (id: unknown): id is StageId => typeof id === 'string' && Object.hasOwn(STAGES, id)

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
export function landingY(x: number, fromY: number, toY: number, drop: boolean, stage: Stage = STAGE) {
  if (!drop) {
    for (const platform of stage.platforms) {
      if (x >= platform.left && x <= platform.right && fromY >= platform.y && toY <= platform.y) {
        return platform.y
      }
    }
  }
  return Math.abs(x) <= stage.edge && fromY >= 0 && toY <= 0 ? 0 : null
}
