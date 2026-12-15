import type { Action, Fighter, FighterId, Input, SoundName } from '../types'
import {
  DODGE,
  FIGHTERS,
  FORTUNE,
  FROSTBITE,
  GRAVITY,
  HZ,
  MAX_FALL,
  SPRING,
  STAGE,
  TERROR,
  isAttack,
  landingY,
} from './rules'
import type { Attack, Stage } from './rules'

export type Emit = (type: SoundName, player: number, x?: number, y?: number) => void

const BUFFER = 6
const BUTTONS = ['down', 'jump', 'light', 'special', 'heavy', 'dodge', 'grab', 'ultimate'] as const

function approach(value: number, goal: number, accel: number) {
  return value + Math.max(-accel / HZ, Math.min(accel / HZ, goal - value))
}

export class Brawler implements Fighter {
  id: FighterId
  index: number
  x: number
  y = 0
  vx = 0
  vy = 0
  facing: 1 | -1
  action: Action = 'idle'
  frame = 0
  duration = 0
  grounded = true
  damage = 0
  stocks: number
  energy = 0
  invulnerable = 0
  momentum = 0
  slow = 0
  frostImmune = 0
  terror = 0
  fortune = 0
  private terrorTime = 0

  private chill = 0
  private readonly layout: Stage

  doubleJump = true
  recovery = true
  private extraJump = false
  private peaceful = 0
  heldBy = -1
  hitMask = 0
  hitStop = 0
  throwTarget = -1
  throwFrame = 0
  connected = false
  spawnDamage = 0
  lastHit = -120
  streak = 0

  private coyote = 0
  private drop = 0
  private dodgeWait = 0
  private airDodge = true
  private previous = 0
  private buffer = { down: 0, jump: 0, light: 0, special: 0, heavy: 0, dodge: 0, grab: 0, ultimate: 0 }
  private steer = 0
  private block = false
  private down = false
  private jumping = false

  constructor(
    id: FighterId,
    index: number,
    stocks: number,
    layout: Stage = STAGE,
    private readonly spawnSlot = index,
  ) {
    this.layout = layout
    this.id = id
    this.index = index
    this.facing = spawnSlot % 2 ? -1 : 1
    const lane = Math.floor(spawnSlot / 2)
    const spawn = layout.edge === STAGE.edge ? 4.4 : 3.1 + lane * 6.2
    this.x = -spawn * this.facing
    this.extraJump = FIGHTERS[id].passive === 'wingbeat'
    this.stocks = stocks
  }

  // The command buffer is the only nested mutable field. All other fields are
  // scalars or refer to an immutable stage layout shared by the replicas.
  copyFrom(source: Brawler) {
    const buffer = this.buffer
    Object.assign(this, source)
    this.buffer = Object.assign(buffer, source.buffer)
  }

  // Buffer presses across brief hit freezes and the end of recovery. Only light repeats.
  read(input: Input) {
    this.steer = Number(input.right) - Number(input.left)
    this.block = input.block
    this.down = input.down
    this.jumping = input.jump
    let mask = 0
    for (let i = 0; i < BUTTONS.length; i++) {
      const key = BUTTONS[i]
      if (input[key]) {
        mask |= 1 << i
        if (!(this.previous & (1 << i)) || key === 'light') this.buffer[key] = BUFFER
      }
    }
    this.previous = mask
  }

  enter(action: Action, duration = 0) {
    this.action = action
    this.frame = 0
    this.duration = duration
    this.hitMask = 0
    this.throwTarget = -1
    this.connected = false
    this.throwFrame = 0
  }

  get held() {
    return this.heldBy !== -1
  }

  get evading() {
    return this.action === 'dodge' && this.frame < DODGE.safeFrames
  }

  get move() {
    return isAttack(this.action) ? FIGHTERS[this.id].moves[this.action] : null
  }

  get active() {
    const move = this.move
    return move && this.frame >= move.startup && this.frame < move.startup + move.active
  }

  // Two clean ice hits slow the opponent once. A storm skips the first hit
  // requirement but still respects the resistance window.
  frostbite(storm: boolean) {
    if (this.slow || this.frostImmune) return
    if (this.chill || storm) {
      this.slow = FROSTBITE.slow
      this.chill = 0
    } else this.chill = FROSTBITE.window
  }

  buildTerror() {
    this.terror = Math.min(TERROR.max, this.terror + 1)
    this.terrorTime = TERROR.duration
  }

  private launch(vy: number) {
    this.coyote = 0
    this.grounded = false
    // Double jumps and recoveries from the upper tier should not self-KO.
    // Launches from attacks still have enough headroom to cross the ceiling.
    const room = Math.max(0, this.layout.blast.ceiling - this.y - 0.8)
    this.vy = Math.min(vy, Math.sqrt(2 * GRAVITY * room))
    this.buffer.jump = 0
  }

  private attack(action: Attack, emit: Emit) {
    const move = FIGHTERS[this.id].moves[action]
    this.enter(action, move.startup + move.active + move.recovery)
    this.buffer[action === 'recovery' ? 'special' : action] = 0
    this.invulnerable = 0
    if (action === 'ultimate') {
      this.energy = 0
      this.vx = 0
    }
    if (action === 'recovery') {
      this.launch(FIGHTERS[this.id].passive === 'momentum' ? 19.4 : 17.3)
      this.recovery = false
      this.vx = this.facing * 7.5
    }
    emit(action, this.index)
  }

  private chooseAction(inputDirection: number, emit: Emit) {
    const b = this.buffer
    if (inputDirection) this.facing = inputDirection > 0 ? 1 : -1
    if (b.ultimate && this.energy === 100) return this.attack('ultimate', emit)
    if (b.dodge && !this.dodgeWait && (this.grounded || this.airDodge)) {
      b.dodge = 0
      this.dodgeWait = FIGHTERS[this.id].passive === 'borrowed' ? 28 : DODGE.cooldown
      if (!this.grounded) this.airDodge = false
      this.vx = this.facing * 13.5
      this.vy = 0
      this.enter('dodge', DODGE.duration)
      emit('dodge', this.index)
      return
    }
    if (b.special && (this.jumping || b.jump) && this.recovery) return this.attack('recovery', emit)
    if (b.jump && (this.grounded || this.coyote || this.doubleJump)) {
      if (!this.grounded && !this.coyote) {
        if (this.extraJump) this.extraJump = false
        else this.doubleJump = false
      }
      this.launch(FIGHTERS[this.id].jump)
      emit('jump', this.index)
    } else if (b.down && this.grounded && this.y > 0) {
      this.drop = 8
      this.grounded = false
      this.vy = -4
      this.coyote = 0
      b.down = 0
    }
    if (b.grab) return this.attack('grab', emit)
    if (b.special) return this.attack('special', emit)
    if (b.heavy) return this.attack('heavy', emit)
    if (b.light) return this.attack('light', emit)
    const next = !this.grounded
      ? this.vy > 0
        ? 'jump'
        : 'fall'
      : this.block
        ? 'block'
        : this.down
          ? 'crouch'
          : inputDirection
            ? 'run'
            : 'idle'
    if (next !== this.action) this.enter(next)
  }

  advance(emit: Emit) {
    if (this.held) return
    if (this.invulnerable) this.invulnerable--
    if (this.chill) this.chill--
    if (this.terrorTime && --this.terrorTime === 0) this.terror = 0
    if (this.frostImmune) this.frostImmune--
    if (this.slow && --this.slow === 0) this.frostImmune = FROSTBITE.immunity
    if (this.drop) this.drop--
    if (this.coyote) this.coyote--
    if (this.dodgeWait) this.dodgeWait--
    this.frame++
    if (this.duration && this.frame >= this.duration) {
      if (this.action === 'ko') {
        this.facing = this.spawnSlot % 2 ? -1 : 1
        this.x = -this.facing * (1.4 + Math.floor(this.spawnSlot / 2) * 3.4)
        this.y = 4.5
        this.peaceful = 0
        this.extraJump = FIGHTERS[this.id].passive === 'wingbeat'
        this.terror = this.terrorTime = this.fortune = 0
        this.momentum = this.slow = this.chill = this.frostImmune = 0
        this.damage = this.spawnDamage
        this.spawnDamage = 0
        this.invulnerable = 90
        this.grounded = false
        this.dodgeWait = 0
        this.doubleJump = this.recovery = this.airDodge = true
        for (const key of BUTTONS) this.buffer[key] = 0
        emit('respawn', this.index)
      }
      this.enter('idle')
    }
    if (!this.duration) this.chooseAction(this.steer, emit)
    for (const key of BUTTONS) if (this.buffer[key]) this.buffer[key]--
    if (this.action !== 'ko') this.moveBody(emit)
    if (FIGHTERS[this.id].passive === 'regrowth') {
      if (this.move || this.action === 'hurt' || this.action === 'ko') this.peaceful = 0
      else if (++this.peaceful >= HZ) {
        this.damage = Math.max(0, this.damage - 1)
        this.peaceful = 0
      }
    }
  }

  private moveBody(emit: Emit) {
    const stats = FIGHTERS[this.id]
    if (stats.passive === 'momentum') {
      const running =
        this.steer && (this.action === 'run' || this.action === 'jump' || this.action === 'fall')
      this.momentum = Math.max(0, Math.min(1, this.momentum + (running ? 1 : -3) / SPRING.frames))
    }
    const move = this.move
    const charge = move?.kind === 'charge'
    const rushing = charge && this.active && (!this.connected || this.action === 'ultimate')
    const sliding = this.action === 'dodge' && this.frame < DODGE.safeFrames
    if (rushing) {
      this.vx = this.facing * move.speed
    } else if (sliding) {
      this.vx = stats.passive === 'fortune' ? 0 : this.facing * 13.5
    } else if (this.action === 'hurt') {
      this.vx = approach(this.vx, 0, 4)
    } else if (charge && this.frame >= move.startup) {
      this.vx = 0
    } else if (this.action === 'dodge') {
      this.vx = approach(this.vx, 0, 90)
    } else if (this.action === 'block' || this.action === 'crouch' || this.throwFrame) {
      this.vx = approach(this.vx, 0, 52)
    } else if (move && this.action !== 'recovery') {
      this.vx = approach(this.vx, 0, this.grounded ? 26 : 8)
    } else {
      const speed =
        stats.run *
        (1 + this.momentum * SPRING.bonus + this.terror * TERROR.speed) *
        (this.slow ? FROSTBITE.speed : 1)
      this.vx = approach(this.vx, this.steer * speed, this.grounded ? 80 : this.steer ? 34 : 18)
    }
    const safe = Math.abs(this.x) <= this.layout.edge && this.y >= 0
    if (sliding && stats.passive === 'fortune' && this.frame === FORTUNE.blinkFrame) {
      this.x += this.facing * FORTUNE.blinkDistance
    } else this.x += this.vx / HZ
    if (safe && (charge || this.action === 'dodge') && Math.abs(this.x) > this.layout.edge - 0.1) {
      this.x = Math.sign(this.x) * (this.layout.edge - 0.1)
      this.vx = 0
    }
    if (sliding || rushing || this.action === 'ultimate') this.vy = 0
    else this.vy = Math.max(this.vy - GRAVITY / HZ, -MAX_FALL)
    if (stats.passive === 'glide' && this.jumping && this.action === 'fall') this.vy = Math.max(-4, this.vy)
    const nextY = this.y + this.vy / HZ
    const skipPlatforms = this.drop > 0 || (this.down && !this.grounded && this.action !== 'hurt')
    const land = landingY(this.x, this.y, nextY, skipPlatforms, this.layout)
    // Pull up over a near miss when steering into the ledge, outside hitstun.
    const ledge =
      this.action !== 'hurt' &&
      this.steer * this.x < 0 &&
      this.y < 0 &&
      this.y > -1.1 &&
      this.vy < 0 &&
      Math.abs(this.x) <= this.layout.edge + 0.22
    if (land !== null || ledge) {
      if (!this.grounded && this.vy < -4) emit('land', this.index, this.x, land ?? 0)
      if (ledge) this.x = Math.sign(this.x) * Math.min(Math.abs(this.x), this.layout.edge - 0.1)
      this.y = land ?? 0
      this.vy = 0
      this.grounded = true
      this.doubleJump = this.recovery = this.airDodge = true
      this.extraJump = stats.passive === 'wingbeat'
      if (this.action === 'jump' || this.action === 'fall') this.enter('idle')
    } else {
      if (this.grounded) this.coyote = 5
      this.grounded = false
      this.y = nextY
    }
  }
}
