import type {
  GameState,
  Input,
  MatchEvent,
  MatchOptions,
  Mode,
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
  MODE_SIZE,
  isTeamMode,
  teamOf,
  layoutFor,
  TERROR,
  THROW_DELAY,
  VOLLEY,
  isAttack,
  isShot,
  landingY,
} from './rules'
import type { Attack, Stage } from './rules'

const NEUTRAL: Input = {
  left: false,
  right: false,
  down: false,
  jump: false,
  dodge: false,
  light: false,
  special: false,
  grab: false,
  heavy: false,
  ultimate: false,
  block: false,
}

type Shot = Projectile & { earlyShot: boolean; life: number }

type Contact = {
  source: Brawler
  target: Brawler
  earlyShot?: boolean
  blocked?: boolean
  landed?: boolean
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
  const platform =
    a.y > 0 ? stage.platforms.find((p) => p.y === a.y && left.x >= p.left && right.x <= p.right) : undefined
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
  readonly fighters: Brawler[]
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
  readonly mode: Mode
  readonly allies: boolean
  readonly humans: number
  private readonly cpus: (Cpu | null)[]
  private readonly opponents: number[]
  private readonly contacts: Contact[] = []

  constructor(options: MatchOptions) {
    const count = options.fighters.length
    this.mode = options.mode ?? (count === 8 ? 'ffa8' : count === 4 ? 'ffa4' : 'duel')
    this.allies = isTeamMode(this.mode) && !!options.allies
    this.humans = options.cpu ? (options.humans ?? 1) : count
    if (
      MODE_SIZE[this.mode] !== count ||
      !Number.isInteger(this.humans) ||
      this.humans < 0 ||
      this.humans > count
    )
      throw new Error('Invalid match seats')
    this.stage = options.stage ?? 'workshop'
    this.layout = layoutFor(this.stage, count)
    const teams = options.fighters.map((_, i) => teamOf(this.mode, i, this.allies))
    this.fighters = options.fighters.map((id, i) => {
      const slot = this.allies ? 2 * (i % (count / 2)) + teams[i] : i
      return new Brawler(id, i, options.stocks, this.layout, slot)
    })
    this.cpus = this.fighters.map(({ index }) =>
      options.cpu && index >= this.humans
        ? new Cpu(options.cpu, (options.seed ?? 41325) ^ Math.imul(index - 1, 0x9e3779b9), this.layout)
        : null,
    )
    // Seat masks are immutable. The same rules apply to AI, facing assist,
    // body separation, attacks, projectiles, grabs, and victory detection.
    this.opponents = this.fighters.map(({ index }) => {
      let mask = 0
      for (let j = 0; j < count; j++) {
        if (teams[index] !== teams[j]) mask |= 1 << j
      }
      return mask
    })
  }

  // Preserve render object identities, copying all mutable input and bot
  // history. The contact list is scratch storage rebuilt each active tick.
  copyFrom(source: Match) {
    if (source === this) return
    if (
      this.allies !== source.allies ||
      this.mode !== source.mode ||
      this.humans !== source.humans ||
      this.stage !== source.stage
    )
      throw new Error('Incompatible match snapshot')
    this.tick = source.tick
    this.freeze = source.freeze
    this.winner = source.winner
    for (let i = 0; i < this.fighters.length; i++) {
      this.fighters[i].copyFrom(source.fighters[i])
      this.cpus[i]?.copyFrom(source.cpus[i]!)
    }
    for (let i = 0; i < this.projectiles.length; i++)
      Object.assign(this.projectiles[i], source.projectiles[i])
    this.contacts.length = 0
    this.events.length = 0
    this.events.push(...source.events)
  }

  // A divergence check for replicas running the same build, not authentication.
  checksum() {
    const state = JSON.stringify([
      this.stage,
      this.mode,
      this.allies,
      this.cpus,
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

  private nearest(f: Brawler) {
    let best: Brawler | undefined
    let score = Infinity
    for (const foe of this.fighters) {
      if (!(this.opponents[f.index] & (1 << foe.index)) || !foe.stocks) continue
      // Keep a respawning rival as a fallback so a CPU still tries to recover.
      const penalty = foe.action === 'ko' ? 100000 : foe.invulnerable || foe.held ? 400 : 0
      const distance = (foe.x - f.x) ** 2 + 2 * (foe.y - f.y) ** 2 + penalty
      if (distance < score) {
        score = distance
        best = foe
      }
    }
    return best
  }

  step(inputs: Input[]) {
    this.events.length = 0
    if (this.winner !== null) return
    this.tick++
    for (let i = 0; i < this.humans; i++) {
      if (this.fighters[i].stocks) this.fighters[i].read(inputs[i] ?? NEUTRAL)
    }
    if (this.freeze) {
      this.freeze--
      return
    }

    let stopped = 0
    for (const f of this.fighters) {
      if (!f.stocks) continue
      if (f.hitStop) {
        f.hitStop--
        stopped |= 1 << f.index
        continue
      }
      const target = this.nearest(f)
      if (!target) continue
      const cpu = this.cpus[f.index]
      if (cpu)
        f.read(
          cpu.decide(
            f,
            target,
            this.projectiles,
            f.doubleJump,
            f.recovery,
            this.opponents[f.index],
            isTeamMode(this.mode) ? this.fighters : undefined,
          ),
        )
      if (!f.duration && f.grounded && target.action !== 'ko' && Math.abs(f.x - target.x) < 5)
        f.facing = f.x < target.x || (f.x === target.x && f.index < target.index) ? 1 : -1
    }

    for (const f of this.fighters) if (f.stocks && !(stopped & (1 << f.index))) f.advance(this.emit)

    for (const a of this.fighters) {
      for (let j = a.index + 1; j < this.fighters.length; j++)
        if (this.opponents[a.index] & (1 << j)) separate(a, this.fighters[j], this.layout)
    }

    // Snapshot the whole frame's contacts before any move is interrupted.
    this.contacts.length = 0
    for (const f of this.fighters) {
      if (f.stocks && !(stopped & (1 << f.index))) this.attack(f)
    }
    for (const p of this.projectiles) if (p.active) this.fly(p)
    this.resolve()
    let eliminated = 0
    for (const f of this.fighters) {
      if (f.action !== 'ko' && outside(f, this.layout)) {
        this.knockout(f)
        if (!f.stocks) eliminated |= 1 << f.index
      }
    }
    for (const f of this.fighters) {
      if (f.held && this.fighters[f.heldBy].throwTarget !== f.index) f.heldBy = -1
    }
    if (eliminated) this.finish(eliminated)
  }

  private finish(eliminated: number) {
    const first = this.fighters.find((f) => f.stocks > 0)
    if (!first) {
      // Sudden death includes only the finalists who fell on this tick.
      for (const f of this.fighters) {
        if (!(eliminated & (1 << f.index))) continue
        f.stocks = 1
        f.spawnDamage = 100
      }
    } else if (!this.fighters.some((f) => f.stocks && this.opponents[first.index] & (1 << f.index))) {
      this.winner = first.index
    }
  }

  private vulnerable(owner: number, target: Brawler) {
    return (
      (this.opponents[owner] & (1 << target.index)) !== 0 &&
      target.action !== 'ko' &&
      !target.invulnerable &&
      !target.held
    )
  }

  private attack(f: Brawler) {
    const action = f.action
    const move = f.move
    if (!move || !isAttack(action)) return
    if (action === 'grab' && f.throwFrame) {
      const target = this.fighters[f.throwTarget]
      if (target.heldBy !== f.index) return
      target.x = f.x + f.facing * 1.1
      target.y = f.y + 0.3
      if (f.frame < f.throwFrame) return
      f.throwFrame = 0
      f.throwTarget = -1
      this.contacts.push({ source: f, target, action, direction: f.facing, momentum: 0, thrown: true })
      return
    }
    if (!f.active) return
    if (isShot(move.kind)) {
      if (f.connected) return
      if (action === 'ultimate' && move.kind === 'coin') {
        f.connected = true
        const foe = this.nearest(f)
        if (foe) this.setTraps(f, foe)
      } else {
        const volley = action === 'ultimate' ? VOLLEY : move.kind === 'coin' ? BARRAGE : null
        const shot = volley ? (f.frame - move.startup) / volley.interval : 0
        if (Number.isInteger(shot)) this.shoot(f, move.kind, action === 'ultimate', shot)
        f.connected = !volley || shot >= volley.lifts.length - 1
      }
      return
    }
    if (action === 'grab' && f.connected) return
    let victim: Brawler | undefined
    let distance = Infinity
    const burst = move.kind === 'burst'
    for (const target of this.fighters) {
      if (f.hitMask & (1 << target.index) || !this.vulnerable(f.index, target)) continue
      const dx = target.x - f.x
      const dy = target.y - f.y
      const targetHeight = target.action === 'crouch' ? 1.1 : 1.9
      if (
        burst
          ? dx * dx + dy * dy > move.reach ** 2
          : dx * f.facing < -0.35 ||
            dx * f.facing > move.reach + 0.5 ||
            dy > move.height ||
            dy + targetHeight < 0.1
      )
        continue

      f.connected = true
      if (action === 'grab') {
        const d = dx * dx + dy * dy
        if (d < distance) {
          victim = target
          distance = d
        }
      } else {
        // Each enemy may be struck once per swing, including late arrivals
        // as a charging fighter travels across the stage.
        f.hitMask |= 1 << target.index
        const direction = burst ? Math.sign(dx) || f.facing : f.facing
        this.contacts.push({
          source: f,
          target,
          action,
          direction,
          momentum: Math.max(0, f.vx * direction),
          thrown: false,
        })
      }
    }
    if (victim)
      this.contacts.push({
        source: f,
        target: victim,
        action,
        direction: f.facing,
        momentum: 0,
        thrown: false,
      })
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
    p.y = f.y + (!ultimate && !shot.gravity ? 1.38 : 1.15)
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

  private projectileHit(p: Shot, target: Brawler) {
    const source = this.fighters[p.owner]
    const direction = Math.sign(p.vx || target.x - source.x) || source.facing
    this.contacts.push({
      source,
      target,
      action: p.action,
      direction,
      momentum: 0,
      thrown: false,
      earlyShot: p.earlyShot,
    })
  }

  private checkTrap(p: Shot) {
    if (p.arming && --p.arming) return
    if (p.life === 0) {
      p.active = false
      return
    }
    p.life--
    const move = FIGHTERS[this.fighters[p.owner].id].moves.ultimate
    let triggered = false
    for (const target of this.fighters) {
      if (!this.vulnerable(p.owner, target)) continue
      const dy = target.y - (p.y - 0.4)
      if (Math.abs(target.x - p.x) > move.reach || dy < -0.25 || dy > move.height) continue
      this.projectileHit(p, target)
      triggered = true
    }
    if (!triggered) return
    this.emit('explode', p.owner, p.x, p.y)
    // One cast triggers once, even if several foes trip the same trap.
    for (const other of this.projectiles) {
      if (other.owner === p.owner && other.kind === 'coin' && other.action === 'ultimate')
        other.active = false
    }
  }

  private fly(p: Shot) {
    if (p.kind === 'coin' && p.action === 'ultimate') return this.checkTrap(p)
    const physics = p.action === 'ultimate' ? VOLLEY : SPECIAL_SHOTS[p.kind]
    p.vy -= physics.gravity / HZ
    p.x += p.vx / HZ
    const next = p.y + p.vy / HZ
    const floor = landingY(p.x, p.y - 0.25, next - 0.25, false, this.layout)
    p.y = floor !== null ? floor + 0.25 : next

    // A direct collision or floor impact triggers one explosion. Evaluate
    // everyone in its radius at once, independent of seat order.
    let detonate = floor !== null
    let inRange = 0
    const radius = FIGHTERS[this.fighters[p.owner].id].moves[p.action].reach
    for (const target of this.fighters) {
      if (!this.vulnerable(p.owner, target)) continue
      const dx = target.x - p.x
      const crouch = target.action === 'crouch'
      const dy = target.y + (crouch ? 0.55 : 1) - p.y
      const height = !physics.gravity && crouch ? 0.64 : 1.08
      if (Math.abs(dx) <= 0.8 && Math.abs(dy) < height) detonate = true
      if (dx * dx + dy * dy <= radius * radius) inRange |= 1 << target.index
    }
    if (detonate) {
      this.emit('explode', p.owner, p.x, p.y)
      for (const target of this.fighters) if (inRange & (1 << target.index)) this.projectileHit(p, target)
      p.active = false
    } else if (Math.abs(p.x) > this.layout.blast.side || p.y < this.layout.blast.floor) {
      p.active = false
    }
  }

  private resolve() {
    if (!this.contacts.length) return
    // Snapshot guard before a simultaneous ultimate can break it. Count
    // aggression bonuses once per clean target before calculating any launch.
    for (const contact of this.contacts) {
      const { source, target, action, thrown } = contact
      if (action === 'grab' && !thrown) continue
      contact.blocked = target.action === 'block' && !thrown && action !== 'ultimate'
      if (
        !target.evading &&
        !contact.blocked &&
        FIGHTERS[source.id].passive === 'terror' &&
        action !== 'special' &&
        action !== 'ultimate'
      )
        source.buildTerror()
    }
    // Strikes and already secured throws trade. A weaker simultaneous hit
    // contributes damage but cannot cancel a stronger launch.
    let struck = 0
    for (const contact of this.contacts) {
      const { source, target, action, thrown } = contact
      if (action === 'grab' && !thrown) continue
      const bit = 1 << target.index
      const { vx, vy, duration } = target
      this.hit(source, target, contact)
      if (struck & bit && target.action === 'hurt' && vx * vx + vy * vy > target.vx ** 2 + target.vy ** 2) {
        target.vx = vx
        target.vy = vy
        target.duration = duration
      }
      struck |= bit
    }

    // Settle healing and spent bonuses after the whole trade. Mirrored
    // attacks and simultaneous area hits cannot benefit from seat order.
    for (const { source, landed, action } of this.contacts) {
      if (!landed) continue
      if (FIGHTERS[source.id].passive === 'harvest') source.damage = Math.max(0, source.damage - 2)
      if (action === 'heavy') source.fortune = 0
    }

    // Contested grab attempts break apart. A strike on either participant
    // overrides a fresh grab. No seat can hold or be held by two fighters.
    for (const contact of this.contacts) {
      const { source, target, action, thrown } = contact
      if (action !== 'grab' || thrown) continue
      const pair = (1 << source.index) | (1 << target.index)
      if (struck & pair) continue
      if (
        this.contacts.some(
          (c) => c.action === 'grab' && !c.thrown && c.target === source && c.source === target,
        )
      ) {
        this.emit('block', source.index, (source.x + target.x) / 2)
        source.vx = -source.facing * 6
        target.vx = -target.facing * 6
      } else this.hit(source, target, contact)
      struck |= pair
    }
  }

  private pauseHit(source: Brawler, target: Brawler, frames: number) {
    if (this.mode === 'duel') this.freeze = Math.max(this.freeze, frames)
    else {
      // Other pairs continue fighting during a hit pause.
      source.hitStop = Math.max(source.hitStop, frames)
      target.hitStop = Math.max(target.hitStop, frames)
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
      source.throwTarget = target.index
      target.heldBy = source.index
      target.vx = target.vy = 0
      target.grounded = false
      target.enter('hurt', THROW_DELAY)
      return
    }
    if (contact.blocked) {
      target.damage += Math.round(move.damage * stats.guard)
      if (target.action === 'block') target.vx = direction * 5
      this.pauseHit(source, target, 2)
      gain(target, stats.energy.block, this.emit)
      this.emit('block', target.index)
      return
    }
    const passive = FIGHTERS[source.id].passive
    if (passive === 'frostbite' && !thrown) target.frostbite(action === 'ultimate')
    if ((passive === 'borrowed' || passive === 'cold') && (action === 'special' || action === 'ultimate'))
      target.frostbite(true)
    contact.landed = true
    target.damage += move.damage
    if (action === 'heavy') target.damage += source.fortune * FORTUNE.damage
    // Damage increases launch speed. Only melee swings inherit running momentum.
    const boost = action === 'light' || action === 'heavy' ? momentum * 0.09 : 0
    const scaling = Math.min(1.14, 0.72 + 0.0046 * target.damage)
    const speed = ((move.base + target.damage * move.growth + boost) * scaling) / stats.weight
    // The early shots stagger briefly. Leave a window to dodge before the finisher.
    const launch = contact.earlyShot ? speed * 0.25 : speed * (1 + source.terror * TERROR.launch)
    target.vx = direction * launch * 1.12
    target.vy = launch * move.slope
    target.grounded = false
    target.enter('hurt', contact.earlyShot ? 4 : Math.min(32, move.stun + Math.floor(target.damage / 9)))
    const smash = action === 'heavy' || (action === 'ultimate' && !contact.earlyShot) || thrown || launch > 15
    this.pauseHit(source, target, smash ? 5 : 3)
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
    f.heldBy = -1
    f.hitStop = 0
    f.vx = f.vy = 0
    f.grounded = false
    this.emit('ko', f.index)
    for (const p of this.projectiles) if (p.owner === f.index) p.active = false
  }
}
