import type { Action, FighterId, Mode, ProjectileKind, StageId } from '../types'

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
// Pairs are mirrored about center. A zero offset denotes a single central ledge.
function arena(...ledges: [offset: number, y: number, width: number][]): Stage {
  return {
    ...STAGE,
    platforms: ledges.flatMap(([offset, y, width]) =>
      (offset ? [-offset, offset] : [0]).map((x) => ({
        left: x - width / 2,
        right: x + width / 2,
        y,
      })),
    ),
  }
}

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
  hollow: arena([8.25, 2.75, 4.75], [0, 5.5, 7]),
  tavern: arena([0, 3, 8], [8.6, 3, 4]),
  palace: arena([8, 2.9, 4], [0, 2.9, 4.2], [4.4, 5.9, 4.2]),
  city: arena([4.4, 2.85, 4.8], [9.5, 5.7, 3.5]),
  village: arena([7.5, 3.2, 6.5], [0, 5.9, 4]),
  cemetery: arena([0, 3.15, 5], [6.6, 5.8, 5.25]),
  grove: arena([8.8, 3.1, 5.7], [3.5, 5.65, 3.5]),
  feast: arena([0, 3.1, 10.5]),
  mountain: arena([6.8, 2.75, 5.25], [0, 6.2, 6]),
  express: arena([8.8, 2.8, 4.8], [0, 3.3, 7.6]),
}

function widen(stage: Stage, factor: number): Stage {
  return {
    edge: stage.edge * factor,
    blast: { ...stage.blast, side: stage.blast.side * factor },
    platforms: stage.platforms.map(({ left, right, y }) => ({
      left: left * factor,
      right: right * factor,
      y,
    })),
  }
}

// Fixed geometry is shared by all actors and rollback snapshots.
const expanded = new Map(Object.values(STAGES).map((stage) => [stage, [widen(stage, 1.5), widen(stage, 2)]]))

export function layoutFor(stage: StageId, count: number): Stage {
  const base = STAGES[stage]
  return count <= 2 ? base : expanded.get(base)![count <= 4 ? 0 : 1]
}

// Eight simultaneous five-shot volleys with space for other in-flight specials.
export const PROJECTILE_CAPACITY = 64
export const SPECIAL_SHOTS = {
  heart: { speed: 20, lift: 0, gravity: 0, range: 12 },
  seed: { speed: 11.5, lift: 5.6, gravity: 19, range: 8.6 },
  snowball: { speed: 14.25, lift: 4.6, gravity: 19, range: 9.5 },
  cannon: { speed: 16, lift: 0, gravity: 0, range: 10.5 },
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
  passive?:
    | 'momentum'
    | 'frostbite'
    | 'terror'
    | 'fortune'
    | 'wingbeat'
    | 'borrowed'
    | 'regrowth'
    | 'harvest'
    | 'glide'
    | 'cold'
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
  cupid: {
    run: 9.65, jump: 15.45, weight: .91, guard: .26,
    energy: { block: 8, heavyBonus: 0, streakBonus: 0 },
    passive: 'wingbeat',
    moves: {
      light:    { startup: 3, active: 5, recovery: 10, damage: 8, reach: 1.63, height: 1.8, base: 4.1, growth: .096, slope: .68, stun: 9 },
      heavy:    { startup: 10, active: 6, recovery: 17, damage: 16, reach: 2.05, height: 2.3, base: 7.2, growth: .129, slope: .82, stun: 14 },
      special:  { startup: 7, active: 1, recovery: 23, damage: 11, reach: 1.33, height: 1.33, base: 6.1, growth: .104, slope: .76, stun: 12, kind: 'heart' },
      recovery: { startup: 1, active: 12, recovery: 15, damage: 8, reach: 1.2, height: 2.38, base: 3.9, growth: .051, slope: 2, stun: 10 },
      grab:     { startup: 5, active: 4, recovery: 18, damage: 11, reach: 1.2, height: 1.55, base: 6.2, growth: .102, slope: 1.05, stun: 13 },
      ultimate: { startup: 12, active: 33, recovery: 14, damage: 7, reach: 1.54, height: 1.54, base: 10.7, growth: .135, slope: .8, stun: 18, kind: 'heart' },
    },
  },
  time: {
    run: 9.1, jump: 15.3, weight: 1.055, guard: .205,
    energy: { block: 10, heavyBonus: 0, streakBonus: 0 },
    passive: 'borrowed',
    moves: {
      light:    { startup: 5, active: 6, recovery: 11, damage: 10, reach: 2.2, height: 1.9, base: 4.55, growth: .101, slope: .71, stun: 10 },
      heavy:    { startup: 13, active: 6, recovery: 19, damage: 18, reach: 2.47, height: 2.44, base: 7.9, growth: .131, slope: .72, stun: 16 },
      special:  { startup: 7, active: 8, recovery: 18, damage: 15, reach: 3.25, height: 3.25, base: 7.3, growth: .116, slope: .86, stun: 13, kind: 'burst' },
      recovery: { startup: 1, active: 14, recovery: 18, damage: 10, reach: 1.45, height: 2.6, base: 3.9, growth: .055, slope: 1.95, stun: 11 },
      grab:     { startup: 7, active: 4, recovery: 19, damage: 13, reach: 1.32, height: 1.68, base: 6.5, growth: .106, slope: .97, stun: 14 },
      ultimate: { startup: 19, active: 12, recovery: 20, damage: 29, reach: 5.9, height: 5.9, base: 10, growth: .139, slope: .94, stun: 19, kind: 'burst' },
    },
  },
  ginger: {
    run: 9.8, jump: 16, weight: .96, guard: 0,
    energy: { block: 9, heavyBonus: 0, streakBonus: 0 },
    moves: {
      light:    { startup: 4, active: 4, recovery: 10, damage: 9, reach: 1.7, height: 1.83, base: 4.36, growth: .097, slope: .71, stun: 9 },
      heavy:    { startup: 12, active: 6, recovery: 18, damage: 17, reach: 2.18, height: 2.32, base: 7.5, growth: .128, slope: .72, stun: 16 },
      special:  { startup: 7, active: 14, recovery: 16, damage: 13, reach: 1.5, height: 1.9, base: 7.1, growth: .11, slope: .75, stun: 13, kind: 'charge', speed: 18 },
      recovery: { startup: 1, active: 12, recovery: 18, damage: 9, reach: 1.32, height: 2.55, base: 3.85, growth: .054, slope: 2, stun: 11 },
      grab:     { startup: 6, active: 4, recovery: 17, damage: 12, reach: 1.18, height: 1.6, base: 6.5, growth: .106, slope: .94, stun: 14 },
      ultimate: { startup: 17, active: 11, recovery: 19, damage: 30, reach: 4.7, height: 4.7, base: 10.9, growth: .147, slope: .85, stun: 19, kind: 'burst' },
    },
  },
  reaper: {
    run: 9.25, jump: 15.65, weight: .99, guard: .27,
    energy: { block: 8, heavyBonus: 0, streakBonus: 0 },
    passive: 'harvest',
    moves: {
      light:    { startup: 6, active: 5, recovery: 13, damage: 10, reach: 2.32, height: 2.06, base: 4.5, growth: .098, slope: .7, stun: 11 },
      heavy:    { startup: 15, active: 8, recovery: 19, damage: 19, reach: 2.7, height: 2.4, base: 8.2, growth: .134, slope: .65, stun: 17 },
      special:  { startup: 9, active: 7, recovery: 21, damage: 15, reach: 3.85, height: 2.28, base: 6.9, growth: .114, slope: .73, stun: 14 },
      recovery: { startup: 1, active: 14, recovery: 20, damage: 10, reach: 1.52, height: 2.64, base: 4.2, growth: .056, slope: 1.93, stun: 11 },
      grab:     { startup: 7, active: 5, recovery: 19, damage: 13, reach: 1.45, height: 1.7, base: 6.7, growth: .112, slope: .92, stun: 15 },
      ultimate: { startup: 15, active: 36, recovery: 20, damage: 28, reach: 2.44, height: 2.8, base: 10.3, growth: .144, slope: .72, stun: 19, kind: 'charge', speed: 39 },
    },
  },
  nature: {
    run: 8.8, jump: 16, weight: .97, guard: .24,
    energy: { block: 10, heavyBonus: 0, streakBonus: 0 },
    passive: 'regrowth',
    moves: {
      light:    { startup: 5, active: 5, recovery: 11, damage: 9, reach: 1.98, height: 1.95, base: 4.4, growth: .098, slope: .73, stun: 10 },
      heavy:    { startup: 13, active: 7, recovery: 19, damage: 17, reach: 2.37, height: 2.37, base: 7.6, growth: .128, slope: .81, stun: 15, kind: 'burst' },
      special:  { startup: 10, active: 1, recovery: 24, damage: 13, reach: 1.95, height: 1.95, base: 6.6, growth: .112, slope: .86, stun: 14, kind: 'seed' },
      recovery: { startup: 1, active: 14, recovery: 19, damage: 10, reach: 1.48, height: 2.65, base: 4.1, growth: .054, slope: 2, stun: 12 },
      grab:     { startup: 7, active: 4, recovery: 20, damage: 12, reach: 1.4, height: 1.6, base: 6.5, growth: .105, slope: 1.05, stun: 14 },
      ultimate: { startup: 18, active: 13, recovery: 22, damage: 28, reach: 5.7, height: 5.7, base: 10.2, growth: .142, slope: .95, stun: 19, kind: 'burst' },
    },
  },
  turkey: {
    run: 9.4, jump: 16.6, weight: .95, guard: .25,
    energy: { block: 9, heavyBonus: 0, streakBonus: 0 },
    passive: 'glide',
    moves: {
      light:    { startup: 4, active: 5, recovery: 10, damage: 8, reach: 1.78, height: 1.89, base: 4.1, growth: .097, slope: .68, stun: 9 },
      heavy:    { startup: 10, active: 7, recovery: 19, damage: 16, reach: 2.2, height: 2.2, base: 7.6, growth: .127, slope: .78, stun: 15 },
      special:  { startup: 8, active: 16, recovery: 18, damage: 14, reach: 1.52, height: 2.05, base: 7.2, growth: .112, slope: .72, stun: 14, kind: 'charge', speed: 17 },
      recovery: { startup: 1, active: 13, recovery: 17, damage: 10, reach: 1.44, height: 2.5, base: 4, growth: .057, slope: 1.95, stun: 11 },
      grab:     { startup: 6, active: 4, recovery: 18, damage: 12, reach: 1.28, height: 1.65, base: 6.7, growth: .104, slope: .97, stun: 13 },
      ultimate: { startup: 17, active: 11, recovery: 21, damage: 30, reach: 5.2, height: 5.2, base: 10.5, growth: .146, slope: .88, stun: 19, kind: 'burst' },
    },
  },
  snowman: {
    run: 7.95, jump: 15, weight: 1.115, guard: .2,
    energy: { block: 11, heavyBonus: 0, streakBonus: 0 },
    passive: 'cold',
    moves: {
      light:    { startup: 6, active: 5, recovery: 11, damage: 10, reach: 1.96, height: 2, base: 4.6, growth: .1, slope: .72, stun: 11 },
      heavy:    { startup: 14, active: 7, recovery: 20, damage: 19, reach: 2.22, height: 2.35, base: 8.3, growth: .132, slope: .68, stun: 17 },
      special:  { startup: 11, active: 1, recovery: 26, damage: 12, reach: 1.58, height: 1.58, base: 6.4, growth: .107, slope: .83, stun: 13, kind: 'snowball' },
      recovery: { startup: 1, active: 14, recovery: 21, damage: 11, reach: 1.42, height: 2.53, base: 4.2, growth: .058, slope: 1.95, stun: 12 },
      grab:     { startup: 7, active: 4, recovery: 19, damage: 14, reach: 1.3, height: 1.65, base: 6.8, growth: .111, slope: .95, stun: 16 },
      ultimate: { startup: 12, active: 33, recovery: 22, damage: 7, reach: 1.7, height: 1.7, base: 10.5, growth: .132, slope: .8, stun: 18, kind: 'snowball' },
    },
  },
  nutcracker: {
    run: 8.3, jump: 15.1, weight: 1.03, guard: .225,
    energy: { block: 10, heavyBonus: 12, streakBonus: 0 },
    moves: {
      light:    { startup: 5, active: 5, recovery: 11, damage: 9, reach: 2, height: 1.98, base: 4.5, growth: .102, slope: .69, stun: 10 },
      heavy:    { startup: 14, active: 7, recovery: 20, damage: 19, reach: 2.28, height: 2.38, base: 8.2, growth: .134, slope: .68, stun: 17 },
      special:  { startup: 13, active: 1, recovery: 27, damage: 13, reach: 1.45, height: 1.45, base: 6.9, growth: .105, slope: .7, stun: 14, kind: 'cannon' },
      recovery: { startup: 1, active: 13, recovery: 21, damage: 10, reach: 1.4, height: 2.52, base: 4.15, growth: .056, slope: 1.92, stun: 12 },
      grab:     { startup: 7, active: 4, recovery: 19, damage: 13, reach: 1.27, height: 1.65, base: 6.8, growth: .108, slope: .95, stun: 15 },
      ultimate: { startup: 16, active: 38, recovery: 19, damage: 29, reach: 2, height: 2.48, base: 10.7, growth: .143, slope: .71, stun: 19, kind: 'charge', speed: 37.5 },
    },
  },
}

export const MODE_SIZE: Record<Mode, number> = {
  duel: 2,
  '2v2': 4,
  ffa4: 4,
  '4v4': 8,
  ffa8: 8,
}

export function isTeamMode(mode: Mode) {
  return mode === '2v2' || mode === '4v4'
}

export function teamOf(mode: Mode, index: number, allies = false) {
  if (!isTeamMode(mode)) return index
  return allies ? Number(index >= MODE_SIZE[mode] / 2) : index % 2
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
    // Floor probes for traps can cross two overlapping tiers in one call.
    let top: number | null = null
    for (const platform of stage.platforms) {
      if (x >= platform.left && x <= platform.right && fromY >= platform.y && toY <= platform.y) {
        if (top === null || platform.y > top) top = platform.y
      }
    }
    if (top !== null) return top
  }
  return Math.abs(x) <= stage.edge && fromY >= 0 && toY <= 0 ? 0 : null
}
