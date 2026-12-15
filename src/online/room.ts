import { Match } from '../sim/match'
import type { FighterId, StageId, Input } from '../types'
import { Rollback } from './rollback'

export type Seat = 0 | 1
type Phase = 'handshake' | 'lobby' | 'loading' | 'battle' | 'paused' | 'result'
type Hooks = {
  change: () => void
  prepare: (match: Match) => Promise<void>
  latency: (ms: number) => void
  close: (message: string) => void
}

const protocol = 'seasons-4'
const incompatible = 'Different game versions. Both players should refresh and try a new room.'
const dropped = 'Connection lost. Create a new room to play again.'
const isFighter = (id: unknown): id is FighterId =>
  id === 'santa' || id === 'krampus' || id === 'bunny' || id === 'frost'
const isArena = (id: unknown): id is StageId => id === 'workshop' || id === 'dungeon'
const whole = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0

/** The host sequences lobby decisions. Once the match starts, each browser
 * runs its own simulation and accepts only the other player's inputs. */
export class Room {
  phase: Phase = 'handshake'
  fighters: [FighterId, FighterId] = ['santa', 'krampus']
  arena: StageId = 'workshop'
  stocks = 3
  ready = [false, false]
  rematch = [false, false]
  latency?: number
  private revision = 0
  private guestApproval?: number
  private round = 0
  private loaded = [false, false]
  private finished = [false, false]
  private choosing = false
  private game?: Rollback
  private closed = false
  private timer: ReturnType<typeof setInterval>
  private lastMessage = performance.now()
  private phaseStart = this.lastMessage
  private rateStart = this.lastMessage
  private received = 0

  constructor(
    readonly seat: Seat,
    private channel: RTCDataChannel,
    private hooks: Hooks,
  ) {
    channel.addEventListener('message', this.message)
    channel.addEventListener('error', this.lost)
    channel.addEventListener('close', this.lost)
    this.timer = setInterval(() => {
      const now = performance.now()
      if (now - this.lastMessage > 20000) return this.fail(dropped)
      if ((this.phase === 'handshake' || this.phase === 'loading') && now - this.phaseStart > 30000)
        return this.fail('Your friend did not finish connecting. Try a new room.')
      this.send('ping', Math.floor(now))
    }, 2000)
    this.send('hello', protocol, seat)
  }

  get catchUp() {
    return this.game?.catchUp ?? 0
  }

  step(sample: () => Input) {
    if (!this.game || this.phase !== 'battle') return false
    try {
      return this.game.step(sample)
    } catch {
      this.fail('The match fell out of sync. Start a new room to play again.')
      return false
    }
  }

  private lost = () => this.fail(dropped)
  private fail(message: string) {
    if (this.closed) return
    this.close()
    this.hooks.close(message)
  }

  close() {
    if (this.closed) return
    this.closed = true
    clearInterval(this.timer)
    this.channel.removeEventListener('message', this.message)
    this.channel.removeEventListener('error', this.lost)
    this.channel.removeEventListener('close', this.lost)
    if (this.channel.readyState === 'open') {
      try {
        this.channel.send('["leave"]')
      } catch {
        /* already disconnected */
      }
    }
    this.channel.close()
  }

  private send(...parts: unknown[]) {
    if (this.closed) return
    try {
      if (this.channel.bufferedAmount > 65536) return this.fail(dropped)
      this.channel.send(JSON.stringify(parts))
    } catch {
      this.fail(dropped)
    }
  }

  private message = ({ data }: MessageEvent<unknown>) => {
    if (this.closed) return
    const now = performance.now()
    if (now - this.rateStart >= 1000) {
      this.rateStart = now
      this.received = 0
    }
    if (++this.received > 360 || typeof data !== 'string' || data.length > 1024) return this.fail(dropped)
    this.lastMessage = now
    try {
      const packet: unknown = JSON.parse(data)
      if (Array.isArray(packet) && packet.length <= 10 && this.receive(packet)) return
    } catch {
      this.fail('The match fell out of sync. Start a new room to play again.')
      return
    }
    this.fail(incompatible)
  }

  private receive([type, a, b, c, d, e, f, g, h]: unknown[]): boolean {
    if (type === 'leave') {
      this.fail('Your friend left the room.')
      return true
    }
    if (type === 'ping' && whole(a)) {
      this.send('pong', a)
      return true
    }
    if (type === 'pong' && whole(a)) {
      const ms = Math.round(performance.now() - a)
      if (ms >= 0 && ms < 60000) {
        this.latency = ms
        this.hooks.latency(ms)
      }
      return true
    }
    if (type === 'hello' && this.phase === 'handshake' && a === protocol && b === 1 - this.seat) {
      if (this.seat === 0) this.lobby()
      else this.phase = 'lobby'
      return true
    }
    if (!whole(a) || this.phase === 'handshake') return false
    if (type === 'lobby' && this.seat === 1) {
      if (
        a !== this.round ||
        (this.phase !== 'lobby' && this.phase !== 'result') ||
        !whole(b) ||
        b < this.revision ||
        !isFighter(c) ||
        !isFighter(d) ||
        c === d ||
        !isArena(e) ||
        !whole(f) ||
        f < 1 ||
        f > 5 ||
        typeof g !== 'boolean' ||
        typeof h !== 'boolean'
      )
        return false
      // A guest must have approved these exact settings before loading.
      const changed =
        c !== this.fighters[0] || d !== this.fighters[1] || e !== this.arena || f !== this.stocks
      if ((changed && b === this.revision) || (h && this.guestApproval !== b)) return false
      this.revision = b
      this.fighters = [c, d]
      this.arena = e
      this.stocks = f
      this.ready = [g, h]
      this.lobby()
      return true
    }
    // The host can already have started a rematch or changed a selection
    // when a delayed request from the previous screen arrives.
    if (a < this.round) return true
    if (
      type === 'load' &&
      this.seat === 1 &&
      a === this.round + 1 &&
      ((this.phase === 'lobby' && this.ready.every(Boolean)) ||
        (this.phase === 'result' && this.rematch.every(Boolean)))
    ) {
      this.load()
      return true
    }
    if (a !== this.round) return false
    if (type === 'pick' && !this.seat && isFighter(b)) this.pick(b, 1)
    else if (type === 'ready' && !this.seat && whole(b) && typeof c === 'boolean') {
      if (this.revision === b) this.setReady(1, c)
    } else if (type === 'loaded' && !this.seat && this.phase === 'loading') this.loadedPlayer(1)
    else if (type === 'go' && this.seat && this.phase === 'loading' && this.loaded[1]) this.change('battle')
    else if (
      type === 'input' &&
      this.game &&
      (this.phase === 'battle' || this.phase === 'paused' || this.phase === 'result')
    ) {
      if (this.phase !== 'result') this.game.receive(b)
    } else if (type === 'pause' && typeof b === 'boolean') this.pause(b, true)
    else if (type === 'done' && this.game && this.phase !== 'loading') {
      this.finished[1 - this.seat] = true
      this.next()
    } else if ((type === 'again' || type === 'choose') && this.phase === 'lobby') return true
    else if (type === 'again' && this.finished[1 - this.seat]) this.again(true)
    else if (type === 'choose' && !this.seat && this.finished[1]) this.choose(true)
    else return false
    return true
  }

  private change(phase: Phase) {
    if (this.closed) return
    this.phase = phase
    this.phaseStart = performance.now()
    this.hooks.change()
  }

  private lobby() {
    this.game = undefined
    this.finished = [false, false]
    this.rematch = [false, false]
    if (!this.seat)
      this.send('lobby', this.round, this.revision, ...this.fighters, this.arena, this.stocks, ...this.ready)
    if (this.closed) return
    if (!this.seat && this.ready.every(Boolean)) this.load()
    else this.change('lobby')
  }

  private revise() {
    this.revision++
    this.ready = [false, false]
    this.lobby()
  }

  pick(id: FighterId, seat: Seat = this.seat) {
    if (this.phase !== 'lobby' || this.fighters.includes(id)) return
    if (this.seat) return this.send('pick', this.round, id)
    this.fighters[seat] = id
    this.revise()
  }

  options(arena: StageId, stocks: number) {
    if (this.seat || this.phase !== 'lobby' || (this.arena === arena && this.stocks === stocks)) return
    this.arena = arena
    this.stocks = stocks
    this.revise()
  }

  toggleReady() {
    const value = !this.ready[this.seat]
    if (this.seat) {
      if (value) this.guestApproval = this.revision
      this.send('ready', this.round, this.revision, value)
    } else this.setReady(0, value)
  }

  private setReady(seat: Seat, value: boolean) {
    if (this.phase !== 'lobby') return
    this.ready[seat] = value
    this.lobby()
  }

  private load() {
    this.guestApproval = undefined
    this.round++
    this.rematch = [false, false]
    this.finished = [false, false]
    this.loaded = [false, false]
    this.choosing = false
    if (!this.seat) this.send('load', this.round)
    if (this.closed) return
    const match = new Match({ fighters: this.fighters, cpu: null, stage: this.arena, stocks: this.stocks })
    this.game = new Rollback(match, this.seat, (packet) => this.send('input', this.round, packet))
    this.change('loading')
    this.hooks
      .prepare(match)
      .then(() => {
        if (!this.closed) this.loadedPlayer(this.seat)
      })
      .catch(() => this.fail('The arena could not load. Check WebGL 2 support and try again.'))
  }

  private loadedPlayer(seat: Seat) {
    this.loaded[seat] = true
    if (this.seat) this.send('loaded', this.round)
    else if (this.loaded.every(Boolean)) {
      this.send('go', this.round)
      this.change('battle')
    }
  }

  pause(paused: boolean, remote = false) {
    if (this.phase !== 'battle' && this.phase !== 'paused') return
    // Host orders concurrent toggle requests. Do not strand a peer just before a final KO.
    if (paused && (this.finished.some(Boolean) || this.game?.match.winner !== null)) return
    if (!this.seat || !remote) this.send('pause', this.round, paused)
    if ((!this.seat || remote) && (this.phase === 'paused') !== paused)
      this.change(paused ? 'paused' : 'battle')
  }

  done() {
    this.finished[this.seat] = true
    this.send('done', this.round)
    this.change('result')
    this.next()
  }

  again(remote = false) {
    const seat = remote ? 1 - this.seat : this.seat
    if (!this.finished[seat] || this.rematch[seat]) return
    if (!remote) this.send('again', this.round)
    this.rematch[seat] = true
    if (this.phase === 'result') this.hooks.change()
    this.next()
  }

  choose(remote = false) {
    if (!remote && this.seat) return this.send('choose', this.round)
    this.choosing = true
    this.next()
  }

  private next() {
    if (this.phase === 'paused' && this.finished.some(Boolean)) this.pause(false)
    if (this.closed || this.seat || this.phase !== 'result' || !this.finished.every(Boolean)) return
    if (this.choosing) this.revise()
    else if (this.rematch.every(Boolean)) this.load()
  }
}
