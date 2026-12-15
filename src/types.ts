export type FighterId =
  | 'santa'
  | 'krampus'
  | 'bunny'
  | 'frost'
  | 'horseman'
  | 'leprechaun'
  | 'cupid'
  | 'time'
  | 'ginger'
  | 'reaper'
  | 'nature'
  | 'turkey'
  | 'snowman'
  | 'nutcracker'
export type StageId =
  | 'workshop'
  | 'dungeon'
  | 'kingdom'
  | 'wonderland'
  | 'hollow'
  | 'tavern'
  | 'palace'
  | 'city'
  | 'village'
  | 'cemetery'
  | 'grove'
  | 'feast'
  | 'mountain'
  | 'express'
export type Mode = 'duel' | '2v2' | 'ffa4' | '4v4' | 'ffa8'
export type Action =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'crouch'
  | 'light'
  | 'heavy'
  | 'special'
  | 'recovery'
  | 'block'
  | 'dodge'
  | 'grab'
  | 'ultimate'
  | 'hurt'
  | 'ko'
export type SoundName =
  | 'hover'
  | 'select'
  | 'back'
  | 'countdown'
  | 'fight'
  | 'jump'
  | 'land'
  | 'light'
  | 'heavy'
  | 'special'
  | 'recovery'
  | 'dodge'
  | 'grab'
  | 'ultimate'
  | 'hit'
  | 'smash'
  | 'block'
  | 'explode'
  | 'ko'
  | 'respawn'
  | 'ready'
export type Input = {
  left: boolean
  right: boolean
  jump: boolean
  down: boolean
  light: boolean
  special: boolean
  heavy: boolean
  block: boolean
  dodge: boolean
  grab: boolean
  ultimate: boolean
}
export type Fighter = {
  id: FighterId
  x: number
  y: number
  vx: number
  vy: number
  facing: 1 | -1
  action: Action
  frame: number
  duration: number
  grounded: boolean
  damage: number
  stocks: number
  energy: number
  invulnerable: number
  momentum: number
  slow: number
  frostImmune: number
  terror: number
  fortune: number
}
export type MatchEvent = { type: SoundName; x: number; y: number; player: number }
export type ProjectileKind =
  'present' | 'egg' | 'shard' | 'pumpkin' | 'coin' | 'heart' | 'seed' | 'snowball' | 'cannon'
export type Projectile = {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  owner: number
  kind: ProjectileKind
  arming: number
  action: 'special' | 'ultimate'
}
export type Difficulty = 'easy' | 'normal' | 'hard' | 'expert'
export type MatchOptions = {
  fighters: FighterId[]
  humans?: number
  mode?: Mode
  allies?: boolean
  cpu: Difficulty | null
  stocks: number
  seed?: number
  stage?: StageId
}
export interface GameState {
  stage: StageId
  fighters: Fighter[]
  mode: Mode
  allies: boolean
  projectiles: Projectile[]
  events: MatchEvent[]
  winner: number | null
  tick: number
  step(inputs: Input[]): void
}
