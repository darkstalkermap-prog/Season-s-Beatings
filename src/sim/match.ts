import type { GameState, Input, MatchEvent, MatchOptions, Projectile } from '../types'
import { Cpu } from './ai'
import { Brawler } from './fighter'
import type { Emit } from './fighter'
import { FIGHTERS, HZ, STAGE, THROW_DELAY, isAttack, landingY } from './rules'
import type { Attack } from './rules'

type Contact = {
  action: Attack
  direction: number
  momentum: number
  thrown: boolean
}

function gain(fighter: Brawler, amount: number, emit: Emit) {
  if (fighter.energy === 100 || fighter.action === 'ko') return
  fighter.energy = Math.min(100, fighter.energy + amount)
  if (fighter.energy === 100) emit('ready', fighter.index)
}

function separate(a: Brawler, b: Brawler) {
  if (!a.grounded || !b.grounded || a.y !== b.y || Math.abs(a.x - b.x) > 1.2) return
  if (
    a.action === 'dodge' ||
    b.action === 'dodge' ||
    a.action === 'ko' ||
    b.action === 'ko' ||
    a.held ||
    b.held ||
    a.move?.kind === 'charge' ||
    b.move?.kind === 'charge'
  )
    return
  const left = a.x <= b.x ? a : b
  const right = a === left ? b : a
  const platform = a.y > 0 ? STAGE.platforms.find((p) => left.x >= p.left && right.x <= p.right) : undefined
  const start = platform?.left ?? -STAGE.edge
  const end = platform?.right ?? STAGE.edge
  const mid = Math.min(end - 0.6, Math.max(start + 0.6, (left.x + right.x) * 0.5))
  left.x = mid - 0.6
  right.x = mid + 0.6
}

function outside(f: Brawler) {
  const { floor, ceiling, side } = STAGE.blast
  return Math.abs(f.x) > side || f.y < floor || f.y > ceiling
}

/**
 * One command per player per 60 Hz tick. All time, randomness, cooldowns and input
 * history belong to the match. Neither the clock nor the renderer drives a collision.
 */
export class Match implements GameState {
  readonly fighters: [Brawler, Brawler]
  readonly projectiles: Projectile[] = Array.from({ length: 4 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    owner: 0,
  }))
  readonly events: MatchEvent[] = []
  winner: number | null = null
  tick = 0
  private freeze = 0
  private cpu: Cpu | null
  private contacts: [Contact | null, Contact | null] = [null, null]

  constructor(options: MatchOptions) {
    this.fighters = [
      new Brawler(options.fighters[0], 0, options.stocks),
      new Brawler(options.fighters[1], 1, options.stocks),
    ]
    this.cpu = options.cpu ? new Cpu(options.cpu, options.seed ?? 41325) : null
  }

  private emit: Emit = (type, player, x, y) => {
    const f = this.fighters[player]
    this.events.push({ type, player, x: x ?? f.x, y: y ?? f.y + 1 })
  }

  step(inputs: [Input, Input]) {
    this.events.length = 0
    if (this.winner !== null) return
    this.tick++
    const [a, b] = this.fighters
    a.read(inputs[0])
    if (!this.cpu) b.read(inputs[1])
    if (this.freeze) {
      this.freeze--
      return
    }
    if (this.cpu) b.read(this.cpu.decide(b, a, this.projectiles, b.doubleJump, b.recovery))

    // Neutral attacks face the nearby opponent, directional inputs override the assist.
    if (Math.abs(a.x - b.x) < 5 && a.action !== 'ko' && b.action !== 'ko') {
      if (!a.duration && a.grounded) a.facing = a.x <= b.x ? 1 : -1
      if (!b.duration && b.grounded) b.facing = a.x <= b.x ? -1 : 1
    }
    a.advance(this.emit)
    b.advance(this.emit)
    separate(a, b)

    // Collect both contacts before applying either so same-frame hits can trade.
    this.contacts[0] = this.melee(a, b)
    this.contacts[1] = this.melee(b, a)
    for (const p of this.projectiles) if (p.active) this.fly(p)
    const [ab, ba] = this.contacts
    if (ab && ba && ab.action === 'grab' && ba.action === 'grab') {
      this.emit('block', 0, (a.x + b.x) / 2)
      a.vx = -a.facing * 6
      b.vx = -b.facing * 6
    } else {
      // Strikes beat a simultaneous grab attempt, but not an already secured throw.
      if (ab && !(ba && ab.action === 'grab' && !ab.thrown)) this.hit(a, b, ab)
      if (ba && !(ab && ba.action === 'grab' && !ba.thrown)) this.hit(b, a, ba)
    }
    if (a.action !== 'grab') b.held = false
    if (b.action !== 'grab') a.held = false
    if (a.action !== 'ko' && outside(a)) this.knockout(a)
    if (b.action !== 'ko' && outside(b)) this.knockout(b)
    if (!a.stocks && !b.stocks) {
      // A double KO on the last stock grants both players one sudden-death stock.
      a.stocks = b.stocks = 1
      a.spawnDamage = b.spawnDamage = 100
    } else if (!a.stocks || !b.stocks) {
      this.winner = a.stocks ? 0 : 1
    }
  }

  private melee(f: Brawler, target: Brawler): Contact | null {
    const action = f.action
    const move = f.move
    if (!move || !isAttack(action)) return null
    if (action === 'grab' && f.throwFrame && target.held) {
      target.x = f.x + f.facing * 1.1
      target.y = f.y + 0.3
      if (f.frame < f.throwFrame) return null
      target.held = false
      f.throwFrame = 0
      return { action, direction: f.facing, momentum: 0, thrown: true }
    }
    if (f.connected || !f.active) return null
    if (move.kind === 'present') {
      f.connected = true
      const gift = this.projectiles.find((p) => !p.active)
      if (gift) {
        gift.active = true
        gift.owner = f.index
        gift.x = f.x + f.facing * 0.8
        gift.y = f.y + 1.15
        gift.vx = f.facing * 10.8
        gift.vy = 4.3
      }
      return null
    }
    if (target.action === 'ko' || target.invulnerable || target.held) return null
    const dx = target.x - f.x
    const dy = target.y - f.y
    const burst = move.kind === 'burst'
    const targetHeight = target.action === 'crouch' ? 1.1 : 1.9
    if (
      burst
        ? dx * dx + dy * dy > move.reach ** 2
        : dx * f.facing < -0.35 ||
          dx * f.facing > move.reach + 0.5 ||
          dy > move.height ||
          dy + targetHeight < 0.1
    ) {
      return null
    }
    f.connected = true
    const direction = burst ? Math.sign(dx) || f.facing : f.facing
    return { action, direction, momentum: Math.max(0, f.vx * direction), thrown: false }
  }

  private fly(p: Projectile) {
    const target = this.fighters[1 - p.owner]
    p.vy -= 17 / HZ
    p.x += p.vx / HZ
    const next = p.y + p.vy / HZ
    const floor = landingY(p.x, p.y - 0.25, next - 0.25, false)
    p.y = floor !== null ? floor + 0.25 : next
    const dx = target.x - p.x
    const dy = target.y + (target.action === 'crouch' ? 0.55 : 1) - p.y
    const valid = target.action !== 'ko' && !target.invulnerable && !target.held
    if (floor !== null || (valid && Math.abs(dx) <= 0.8 && Math.abs(dy) < 1.08)) {
      this.emit('explode', p.owner, p.x, p.y)
      const radius = FIGHTERS[this.fighters[p.owner].id].moves.special.reach
      if (valid && dx * dx + dy * dy <= radius * radius && !this.contacts[p.owner]) {
        this.contacts[p.owner] = { action: 'special', direction: Math.sign(p.vx), momentum: 0, thrown: false }
      }
      p.active = false
    } else if (Math.abs(p.x) > STAGE.blast.side || p.y < STAGE.blast.floor) {
      p.active = false
    }
  }

  private hit(source: Brawler, target: Brawler, contact: Contact) {
    const { action, direction, momentum, thrown } = contact
    const move = FIGHTERS[source.id].moves[action]
    const stats = FIGHTERS[target.id]
    if (target.evading) {
      gain(target, 10, this.emit)
      this.emit('dodge', target.index)
      return
    }
    if (action === 'grab' && !thrown) {
      source.throwFrame = source.frame + THROW_DELAY
      target.held = true
      target.vx = target.vy = 0
      target.grounded = false
      target.enter('hurt', THROW_DELAY)
      return
    }
    if (target.action === 'block' && !thrown && action !== 'ultimate') {
      target.damage += Math.round(move.damage * stats.guard)
      target.vx = direction * 5
      this.freeze = Math.max(this.freeze, 2)
      gain(target, stats.energy.block, this.emit)
      this.emit('block', target.index)
      return
    }
    target.damage += move.damage
    // Damage increases launch speed. Only melee swings inherit running momentum.
    const boost = action === 'light' || action === 'heavy' ? momentum * 0.09 : 0
    const scaling = Math.min(1.14, 0.72 + 0.0046 * target.damage)
    const speed = ((move.base + target.damage * move.growth + boost) * scaling) / stats.weight
    target.vx = direction * speed * 1.12
    target.vy = speed * move.slope
    target.grounded = false
    target.enter('hurt', Math.min(32, move.stun + Math.floor(target.damage / 9)))
    const smash = action === 'heavy' || action === 'ultimate' || thrown || speed > 15
    this.freeze = Math.max(this.freeze, smash ? 5 : 3)
    this.emit(smash ? 'smash' : 'hit', target.index)
    source.streak = this.tick - source.lastHit < 120 ? Math.min(source.streak + 1, 3) : 0
    source.lastHit = this.tick
    const energy = FIGHTERS[source.id].energy
    const bonus = source.streak * energy.streakBonus + (action === 'heavy' ? energy.heavyBonus : 0)
    if (action !== 'ultimate') gain(source, move.damage + bonus, this.emit)
    gain(target, Math.ceil(move.damage * 0.65), this.emit)
  }

  private knockout(f: Brawler) {
    f.stocks--
    f.enter('ko', 54)
    f.held = false
    f.vx = f.vy = 0
    f.grounded = false
    this.emit('ko', f.index)
    for (const p of this.projectiles) if (p.owner === f.index) p.active = false
  }
}
