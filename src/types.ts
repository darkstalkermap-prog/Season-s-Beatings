export type FighterId = 'santa' | 'krampus'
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
}
export type MatchEvent = { type: SoundName; x: number; y: number; player: number }
export type Projectile = { active: boolean; x: number; y: number; vx: number; vy: number; owner: number }
export type Difficulty = 'easy' | 'normal' | 'hard' | 'expert'
export type MatchOptions = {
  fighters: [FighterId, FighterId]
  cpu: Difficulty | null
  stocks: number
  seed?: number
}
export interface GameState {
  fighters: [Fighter, Fighter]
  projectiles: Projectile[]
  events: MatchEvent[]
  winner: number | null
  tick: number
  step(inputs: [Input, Input]): void
}
