import type { Difficulty, Fighter, Input, Projectile } from '../types'
import { FIGHTERS, HZ, SPECIAL_SHOTS, STAGE, isAttack, isShot } from './rules'
import type { Move, Stage } from './rules'

const PROFILES = {
  easy: { reaction: 22, defend: 0.06, commit: 0.49, rest: 147, patience: 176 },
  normal: { reaction: 14, defend: 0.24, commit: 0.72, rest: 59, patience: 72 },
  hard: { reaction: 9, defend: 0.52, commit: 0.86, rest: 6, patience: 0 },
  expert: { reaction: 6, defend: 0.72, commit: 0.97, rest: 0, patience: 0 },
}

function steer(input: Input, direction: number) {
  input.left = direction < 0
  input.right = direction > 0
}

function engageRange(move: Move) {
  if (isShot(move.kind)) return SPECIAL_SHOTS[move.kind].range
  if (move.kind === 'charge') return Math.min(9, move.reach + (move.speed * move.active) / HZ)
  return move.kind === 'burst' ? move.reach * 0.875 : move.reach + 0.2
}

/** Samples visible combat state at intervals. Uses the same controls and move rules as a player. */
export class Cpu {
  private readonly layout: Stage
  private seed: number
  private profile: (typeof PROFILES)[Difficulty]
  private think = 0
  private rest = 0
  private patience = 0
  private input: Input = {
    left: false,
    right: false,
    jump: false,
    down: false,
    block: false,
    dodge: false,
    light: false,
    special: false,
    heavy: false,
    grab: false,
    ultimate: false,
  }

  constructor(difficulty: Difficulty, seed: number, layout: Stage = STAGE) {
    this.layout = layout
    this.profile = PROFILES[difficulty]
    this.seed = seed >>> 0
  }

  copyFrom(source: Cpu) {
    const input = this.input
    Object.assign(this, source)
    this.input = Object.assign(input, source.input)
  }

  private random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 0x100000000
  }

  decide(
    self: Fighter & { index: number },
    foe: Fighter,
    projectiles: Projectile[],
    canJump: boolean,
    canRecover: boolean,
    opponents = ~(1 << self.index),
    teamBattle?: Fighter[],
  ) {
    const input = this.input
    input.heavy = input.special = input.light = input.grab = input.ultimate = false
    input.jump = input.dodge = input.down = false

    // Continuous steering keeps a long decision interval from running the bot off the deck.
    if (Math.abs(self.x) >= this.layout.edge - 0.7 || self.y < 0) {
      steer(input, -self.x)
      input.block = false
      if (
        (Math.abs(self.x) > this.layout.edge || self.y < 0) &&
        self.vy < 0 &&
        self.y < 0.8 &&
        self.action !== 'hurt'
      ) {
        input.jump = true
        input.special = !canJump && canRecover
      }
      this.think = 2
      return input
    }
    if (foe.action !== 'idle' && foe.action !== 'hurt' && foe.action !== 'fall' && foe.action !== 'ko') {
      this.patience = 0
    }
    if (!isAttack(self.action)) {
      if (this.rest) this.rest--
      else if (this.patience) this.patience--
    }
    // A jump to the upper tier needs a second press near the apex. Steer toward
    // the inside of the ledge to avoid hopping past an opponent at its edge.
    if (
      foe.grounded &&
      foe.y > 0 &&
      foe.action !== 'ko' &&
      !foe.invulnerable &&
      !isAttack(self.action) &&
      self.action !== 'hurt' &&
      self.action !== 'dodge' &&
      self.action !== 'ko'
    ) {
      const platform = this.layout.platforms.find((p) => p.y === foe.y && foe.x >= p.left && foe.x <= p.right)
      if (
        platform &&
        (self.y < foe.y ||
          !self.grounded ||
          ((self.x < platform.left || self.x > platform.right) && self.y === foe.y))
      ) {
        const aim = Math.max(platform.left + 0.8, Math.min(platform.right - 0.8, foe.x))
        const dx = aim - self.x
        const dy = foe.y - self.y
        const stopping = (self.vx * Math.abs(self.vx)) / (self.grounded ? 160 : 68)
        steer(input, Math.abs(dx - stopping) < 0.15 ? 0 : dx - stopping)
        input.block = false
        if (self.grounded && dy > 0) {
          input.jump = Math.abs(dx) < (dy > 4 ? 8 : 4.5)
        } else if (self.grounded && dy === 0) {
          input.jump = Math.abs(self.x) < 3.8
        } else if (canJump && self.vy < 2 && dy > 1) {
          input.jump = true
        }
        if (Math.abs(dy) > 1.5 || input.jump || self.grounded) {
          this.think = 1
          return input
        }
      }
    }
    // Drop straight through instead of running out over the edge and recovering
    // onto the same ledge repeatedly when an opponent camps underneath it.
    if (self.grounded && foe.grounded && self.y > foe.y && Math.abs(self.x - foe.x) < 3.5) {
      input.block = false
      input.down = true
      steer(input, 0)
      this.think = 6
      return input
    }
    if (--this.think > 0) return input

    const profile = this.profile
    this.think = profile.reaction + Math.floor(this.random() * 5)
    input.block = false
    steer(input, 0)
    if (self.action === 'ko' || foe.action === 'ko') return input

    const dx = foe.x - self.x
    const dy = foe.y - self.y
    const distance = Math.abs(dx)
    const direction = Math.sign(dx)
    // Brake before committing to an aerial attack above the lip. A grab
    // animation cannot be cancelled to recover if momentum carries us past it.
    if (!self.grounded && Math.abs(self.x) > this.layout.edge - 1.7 && self.vx * self.x > 0) {
      steer(input, -self.x)
      return input
    }
    const moves = FIGHTERS[self.id].moves
    if (self.action === 'hurt' || foe.invulnerable > 0 || Math.abs(foe.x) > this.layout.edge) {
      if (Math.abs(self.x) > 2.5) steer(input, -self.x)
      return input
    }
    if (isAttack(self.action) || self.action === 'dodge') return input

    const danger = isAttack(foe.action) && distance < 3.5 && Math.abs(dy) < 2
    const projectile = projectiles.find(
      (p) =>
        p.active &&
        (opponents & (1 << p.owner)) !== 0 &&
        Math.abs(p.x - self.x) < 3.2 &&
        Math.abs(p.y - self.y - 1) < 1.6,
    )
    if ((danger || projectile) && this.random() < profile.defend) {
      if (projectile?.kind === 'coin' && projectile.arming > 8 && self.grounded) {
        input.jump = true
        steer(input, Math.abs(self.x) > 4 ? -self.x : direction)
      } else if (
        foe.action === 'grab' ||
        foe.action === 'ultimate' ||
        projectile?.action === 'ultimate' ||
        this.random() < (self.id === 'time' ? 0.72 : self.id === 'leprechaun' ? 0.6 : 0.38)
      ) {
        input.dodge = true
        steer(input, Math.abs(self.x) > 4 ? -self.x : direction)
      } else {
        input.block = true
      }
      return input
    }

    if (self.grounded && ((dy > 1.85 && distance < 5) || dy < -1.85)) {
      steer(input, direction)
      input.jump = dy > 0
      input.down = dy < 0
      return input
    }
    // Leave room for a teammate engaging on the deck. Stagger ranged
    // partners behind the front line instead of walking through each other.
    // With no support nearby, return to the usual one-on-one tactics.
    let supporting = false
    if (
      teamBattle &&
      self.energy < 100 &&
      self.grounded &&
      self.y === 0 &&
      direction &&
      Math.abs(dy) < 1.4 &&
      isShot(moves.special.kind)
    ) {
      const range = engageRange(moves.special)
      let spacing = 0
      for (let i = 0; i < teamBattle.length; i++) {
        const ally = teamBattle[i]
        if (i === self.index || opponents & (1 << i) || ally.action === 'ko' || ally.y > 1.8 || ally.y < 0)
          continue
        const allyRange = (foe.x - ally.x) * direction
        if (
          allyRange < -2 ||
          allyRange > range ||
          (i > self.index && isShot(FIGHTERS[ally.id].moves.special.kind))
        )
          continue
        spacing = Math.max(spacing, 4.8, allyRange + 2.6)
      }
      if (spacing && distance <= range + 1) {
        supporting = true
        const goal = Math.min(spacing, range - 0.4)
        const room = this.layout.edge + self.x * direction
        if (distance < goal - 0.65 && room > 3 && !danger) {
          steer(input, -direction)
          return input
        }
        if (distance > range) {
          steer(input, direction)
          this.think = Math.min(5, this.think)
          return input
        }
        if (this.rest || this.patience) return input
      }
    }

    // Give learners a window to respond. Lower settings re-space after swings
    // rather than chasing every launch into the next attack.
    if (this.rest || this.patience) {
      if (distance > 5.5) steer(input, direction)
      if (distance < 2 && self.y <= 0 && Math.abs(self.x) < 4) steer(input, -direction)
      return input
    }
    if (distance > moves.light.reach * 0.8 || self.facing !== direction) steer(input, direction)
    if (Math.abs(dy) > 1.7 || this.random() > profile.commit) {
      if (supporting) steer(input, 0)
      return input
    }

    if (self.energy >= 100 && distance < engageRange(moves.ultimate)) {
      input.ultimate = true
    } else if (distance <= moves.grab.reach + 0.3 && (foe.action === 'block' || this.random() < 0.23)) {
      input.grab = true
    } else if (
      !isShot(moves.special.kind) &&
      moves.special.kind !== 'charge' &&
      distance > moves.light.reach * 0.8 &&
      distance < moves.special.reach + 0.7 &&
      this.random() < 0.7
    ) {
      // Start wide swings just before the opponent closes the gap.
      input.special = true
    } else if (distance <= moves.light.reach + 0.4) {
      if (this.random() < (self.fortune > 0 ? 0.63 : foe.damage > 55 ? 0.52 : 0.26)) input.heavy = true
      else input.light = true
    } else if (
      distance < engageRange(moves.special) &&
      (supporting || this.random() < (moves.special.kind === 'charge' ? 0.58 : 0.43))
    ) {
      input.special = true
    }
    if (input.ultimate || input.grab || input.heavy || input.light || input.special) {
      this.patience = profile.patience
      this.rest = Math.round(profile.rest * (0.65 + this.random() * 0.7))
    }
    return input
  }
}
