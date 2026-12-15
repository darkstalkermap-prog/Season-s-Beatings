import type {
  GameState,
  Input,
  MatchEvent,
  MatchOptions,
  Projectile,
  ProjectileKind,
  StageId,
} from '../types'
import { Cpu } from './ai'
import { Brawler } from './fighter'
import type { Emit } from './fighter'
import {
  BARRAGE,
  FIGHTERS,
  FORTUNE,
  GOLD_TRAP,
  HZ,
  PROJECTILE_CAPACITY,
  SPECIAL_SHOTS,
  STAGES,
  TERROR,
  THROW_DELAY,
  VOLLEY,
  isAttack,
  isShot,
  landingY,
} from './rules'
import type { Attack, Stage } from './rules'

type Shot = Projectile & { earlyShot: boolean; life: number }

type Contact = {
  earlyShot?: boolean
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

function separate(a: Brawler, b: Brawler, stage: Stage) {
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
  const platform = a.y > 0 ? stage.platforms.find((p) => left.x >= p.left && right.x <= p.right) : undefined
  const start = platform?.left ?? -stage.edge
  const end = platform?.right ?? stage.edge
  const mid = Math.min(end - 0.6, Math.max(start + 0.6, (left.x + right.x) * 0.5))
  left.x = mid - 0.6
  right.x = mid + 0.6
}

function outside(f: Brawler, stage: Stage) {
  const { floor, ceiling, side } = stage.blast
  return Math.abs(f.x) > side || f.y < floor || f.y > ceiling
}

/**
 * One command per player per 60 Hz tick. All time, randomness, cooldowns and input
 * history belong to the match. Neither the clock nor the renderer drives a collision.
 */
export class Match implements GameState {
  readonly stage: StageId
  private readonly layout: Stage
  readonly fighters: [Brawler, Brawler]
  readonly projectiles: Shot[] = Array.from({ length: PROJECTILE_CAPACITY }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    owner: 0,
    kind: 'present',
    action: 'special',
    earlyShot: false,
    arming: 0,
    life: 0,
  }))
  readonly events: MatchEvent[] = []
  winner: number | null = null
  tick = 0
  private freeze = 0
  private cpu: Cpu | null
  private contacts: [Contact | null, Contact | null] = [null, null]

  constructor(options: MatchOptions) {
    this.stage = options.stage ?? 'workshop'
    this.layout = STAGES[this.stage]
    this.fighters = [
      new Brawler(options.fighters[0], 0, options.stocks, this.layout),
      new Brawler(options.fighters[1], 1, options.stocks, this.layout),
    ]
    this.cpu = options.cpu ? new Cpu(options.cpu, options.seed ?? 41325, this.layout) : null
  }

  // In-memory peer match snapshot. Keep object identities used by the renderer,
  // and never replace the emit callback bound to this instance. All input history
  // lives inside the fighters. CPU matches also have AI state and are excluded.
  copyFrom(source: Match) {
    if (source === this) return
    if (this.cpu || source.cpu || this.stage !== source.stage) throw new Error('Incompatible match snapshot')
    this.tick = source.tick
    this.freeze = source.freeze
    this.winner = source.winner
    this.fighters[0].copyFrom(source.fighters[0])
    this.fighters[1].copyFrom(source.fighters[1])
    for (let i = 0; i < this.projectiles.length; i++)
      Object.assign(this.projectiles[i], source.projectiles[i])
    // Contacts are recreated before collision resolution each tick.
    this.events.length = 0
    this.events.push(...source.events)
  }

  // A divergence check for replicas running the same build, not authentication.
  checksum() {
    const state = JSON.stringify([
      this.stage,
      this.tick,
      this.freeze,
      this.winner,
      this.fighters,
      this.projectiles,
    ])
    let hash = 0x811c9dc5
    for (let i = 0; i < state.length; i++) hash = Math.imul(hash ^ state.charCodeAt(i), 0x01000193)
    return hash >>> 0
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
    separate(a, b, this.layout)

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
    if (a.action !== 'ko' && outside(a, this.layout)) this.knockout(a)
    if (b.action !== 'ko' && outside(b, this.layout)) this.knockout(b)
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
    if (isShot(move.kind)) {
      if (action === 'ultimate' && move.kind === 'coin') {
        f.connected = true
        this.setTraps(f, target)
      } else {
        const volley = action === 'ultimate' ? VOLLEY : move.kind === 'coin' ? BARRAGE : null
        const shot = volley ? (f.frame - move.startup) / volley.interval : 0
        if (Number.isInteger(shot)) this.shoot(f, move.kind, action === 'ultimate', shot)
        f.connected = !volley || shot >= volley.lifts.length - 1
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

  private shoot(f: Brawler, kind: ProjectileKind, ultimate: boolean, index: number) {
    const p = this.projectiles.find((shot) => !shot.active)
    if (!p) return
    const shot = SPECIAL_SHOTS[kind]
    const volley = ultimate ? VOLLEY : kind === 'coin' ? BARRAGE : null
    p.active = true
    p.kind = kind
    p.owner = f.index
    p.action = ultimate ? 'ultimate' : 'special'
    p.earlyShot = volley !== null && index < volley.lifts.length - 1
    p.arming = p.life = 0
    p.x = f.x + f.facing * 0.8
    p.y = f.y + (kind === 'shard' ? 1.38 : 1.15)
    p.vx = f.facing * (ultimate ? VOLLEY.speed : shot.speed)
    p.vy = volley ? volley.lifts[index] : shot.lift
  }

  // Place a triplet on the floors below the target and its escape routes.
  // Fold the outer trap inward near a cliff so all three remain on the deck.
  private setTraps(f: Brawler, target: Brawler) {
    const edge = this.layout.edge - 0.2
    const center = Math.max(-edge, Math.min(edge, target.x))
    for (const offset of [-1, 0, 1]) {
      const p = this.projectiles.find((shot) => !shot.active)
      if (!p) return
      let x = center + offset * GOLD_TRAP.spacing
      if (Math.abs(x) > edge) x = center - offset * 2 * GOLD_TRAP.spacing
      const floor = landingY(x, target.y, 0, false, this.layout) ?? 0
      p.active = true
      p.kind = 'coin'
      p.owner = f.index
      p.action = 'ultimate'
      p.earlyShot = false
      p.x = x
      p.y = floor + 0.4
      p.vx = p.vy = 0
      // The first countdown tick occurs in the same step as placement.
      p.arming = GOLD_TRAP.arming + 1
      p.life = GOLD_TRAP.lifetime
    }
  }

  private checkTrap(p: Shot, target: Brawler) {
    if (p.arming && --p.arming) return
    if (p.life === 0) {
      p.active = false
      return
    }
    p.life--
    if (target.action === 'ko' || target.invulnerable || target.held || this.contacts[p.owner]) return
    const source = this.fighters[p.owner]
    const move = FIGHTERS[source.id].moves.ultimate
    const dy = target.y - (p.y - 0.4)
    if (Math.abs(target.x - p.x) > move.reach || dy < -0.25 || dy > move.height) return
    this.emit('explode', p.owner, p.x, p.y)
    this.contacts[p.owner] = {
      action: 'ultimate',
      direction: Math.sign(target.x - source.x) || source.facing,
      momentum: 0,
      thrown: false,
    }
    // A dodge can disarm the entire field. One cast can never chain into itself.
    for (const other of this.projectiles) {
      if (other.owner === p.owner && other.kind === 'coin' && other.action === 'ultimate')
        other.active = false
    }
  }

  private fly(p: Shot) {
    const target = this.fighters[1 - p.owner]
    if (p.kind === 'coin' && p.action === 'ultimate') return this.checkTrap(p, target)
    const physics = p.action === 'ultimate' ? VOLLEY : SPECIAL_SHOTS[p.kind]
    p.vy -= physics.gravity / HZ
    p.x += p.vx / HZ
    const next = p.y + p.vy / HZ
    const floor = landingY(p.x, p.y - 0.25, next - 0.25, false, this.layout)
    p.y = floor !== null ? floor + 0.25 : next
    const dx = target.x - p.x
    const crouch = target.action === 'crouch'
    const dy = target.y + (crouch ? 0.55 : 1) - p.y
    const valid = target.action !== 'ko' && !target.invulnerable && !target.held
    // Flat shards sail over a crouching target. Lobbed attacks detonate on the floor as well.
    const height = p.kind === 'shard' && crouch ? 0.64 : 1.08
    if (floor !== null || (valid && Math.abs(dx) <= 0.8 && Math.abs(dy) < height)) {
      this.emit('explode', p.owner, p.x, p.y)
      const radius = FIGHTERS[this.fighters[p.owner].id].moves[p.action].reach
      if (valid && dx * dx + dy * dy <= radius * radius && !this.contacts[p.owner]) {
        this.contacts[p.owner] = {
          action: p.action,
          direction: Math.sign(p.vx),
          momentum: 0,
          thrown: false,
          earlyShot: p.earlyShot,
        }
      }
      p.active = false
    } else if (Math.abs(p.x) > this.layout.blast.side || p.y < this.layout.blast.floor) {
      p.active = false
    }
  }

  private hit(source: Brawler, target: Brawler, contact: Contact) {
    const { action, direction, momentum, thrown } = contact
    const move = FIGHTERS[source.id].moves[action]
    const stats = FIGHTERS[target.id]
    if (target.evading) {
      if (stats.passive === 'fortune' && !target.connected) {
        target.fortune = Math.min(FORTUNE.max, target.fortune + 1)
        target.connected = true
      }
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
    if (FIGHTERS[source.id].passive === 'frostbite' && !thrown) target.frostbite(action === 'ultimate')
    target.damage += move.damage
    if (action === 'heavy' && source.fortune) {
      target.damage += source.fortune * FORTUNE.damage
      source.fortune = 0
    }
    // Damage increases launch speed. Only melee swings inherit running momentum.
    const boost = action === 'light' || action === 'heavy' ? momentum * 0.09 : 0
    const scaling = Math.min(1.14, 0.72 + 0.0046 * target.damage)
    const speed = ((move.base + target.damage * move.growth + boost) * scaling) / stats.weight
    if (FIGHTERS[source.id].passive === 'terror' && action !== 'special' && action !== 'ultimate')
      source.buildTerror()
    // The early shots stagger briefly. Leave a window to dodge before the finisher.
    const launch = contact.earlyShot ? speed * 0.25 : speed * (1 + source.terror * TERROR.launch)
    target.vx = direction * launch * 1.12
    target.vy = launch * move.slope
    target.grounded = false
    target.enter('hurt', contact.earlyShot ? 4 : Math.min(32, move.stun + Math.floor(target.damage / 9)))
    const smash = action === 'heavy' || (action === 'ultimate' && !contact.earlyShot) || thrown || launch > 15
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
