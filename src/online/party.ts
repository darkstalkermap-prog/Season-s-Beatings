import { FIGHTERS, MODE_SIZE, isArena, isFighter, isTeamMode } from '../sim/rules'
import { Match } from '../sim/match'
import type { FighterId, Input, StageId } from '../types'
import type { PartyMode } from './invites'
import { Lockstep } from './lockstep'
import { PartyChannel } from './partyChannel'
import { protocol, type Hooks, type Phase } from './room'

const whole = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
const flags = (n: number): boolean[] => Array(n).fill(false)
const votes = (items: unknown): items is boolean[] =>
  Array.isArray(items) && items.every((v) => typeof v === 'boolean')

/** A party uses one channel per guest, all connected to the host. Human
 * seats form a contiguous prefix. CPUs fill the remaining slots locally. */
export class PartyRoom {
  phase: Phase = 'handshake'
  seat: number
  fighters: FighterId[]
  arena: StageId = 'workshop'
  stocks = 3
  allies = false
  ready = [false]
  rematch = [false]
  latency?: number

  private hooks!: Hooks
  private wires = new Set<PartyChannel>()
  private server?: PartyChannel
  private revision = 0
  private approval?: number
  private round = 0
  private loaded: boolean[] = []
  private finished: boolean[] = []
  private requestedRematch = false
  private choosing = false
  private game?: Lockstep
  private timer?: ReturnType<typeof setTimeout>
  private closed = false

  constructor(
    readonly mode: PartyMode,
    readonly code: string,
    readonly invite: string,
    channel?: RTCDataChannel,
  ) {
    this.fighters = (Object.keys(FIGHTERS) as FighterId[]).slice(0, MODE_SIZE[mode])
    this.seat = channel ? 1 : 0
    if (channel) this.server = this.connect(channel)
  }

  attach(hooks: Hooks) {
    this.hooks = hooks
    if (this.server) this.server.send('hello', protocol, this.mode)
    else this.change('lobby')
  }

  get humans() {
    return this.ready.length
  }

  get catchUp() {
    return this.phase === 'battle' ? (this.game?.catchUp ?? 0) : 0
  }

  step(sample: () => Input) {
    if (this.closed || !this.game || this.phase !== 'battle') return false
    try {
      return this.game.step(sample, this.latency ?? 100)
    } catch {
      this.fail('The match fell out of sync. Refresh the game and try a new room.')
      return false
    }
  }

  private change(phase: Phase) {
    if (this.closed) return
    this.phase = phase
    this.hooks.change()
  }

  fail(message: string) {
    if (this.closed) return
    this.close()
    this.hooks.close(message)
  }

  close() {
    if (this.closed) return
    this.closed = true
    clearTimeout(this.timer)
    for (const wire of this.wires) wire.close()
    this.wires.clear()
  }

  private connect(channel: RTCDataChannel) {
    const wire = new PartyChannel(channel, this.receive, this.lost, this.ping)
    this.wires.add(wire)
    return wire
  }

  // Recheck capacity on hello too. Several channels can negotiate at once.
  accept(channel: RTCDataChannel) {
    if (this.closed || this.seat) return channel.close()
    const wire = this.connect(channel)
    if (this.phase !== 'lobby') wire.disconnect('busy')
    else if (this.humans >= this.fighters.length) wire.disconnect('full')
  }

  private ping = () => {
    let max: number | undefined
    for (const wire of this.wires) {
      if (wire.seat >= 0 && wire.latency !== undefined) max = Math.max(max ?? 0, wire.latency)
    }
    this.latency = max
    if (max !== undefined) this.hooks.latency(max)
  }

  private lost = (wire: PartyChannel, message: string) => {
    this.wires.delete(wire)
    if (this.closed) return
    if (this.server) return this.fail(message)
    if (wire.seat < 0) return
    // Do not change who controls a fighter in a running simulation. Move
    // everyone back to the lobby, retaining their picks and the invite.
    this.fighters.push(...this.fighters.splice(wire.seat, 1))
    for (const other of this.wires) if (other.seat > wire.seat) other.seat--
    this.ping()
    this.revise(this.humans - 1)
  }

  private broadcast(...parts: unknown[]) {
    for (const wire of this.wires) if (wire.seat >= 0) wire.send(...parts)
  }

  private receive = (wire: PartyChannel, packet: unknown[]): boolean => {
    const [type, round, a, b] = packet
    if (type === 'hello' && !this.server && wire.seat < 0 && round === protocol && a === this.mode) {
      if (this.phase !== 'lobby') wire.disconnect('busy')
      else if (this.humans >= this.fighters.length) wire.disconnect('full')
      else {
        wire.seat = this.humans
        this.revise(this.humans + 1)
      }
      return true
    }
    if (typeof type !== 'string' || !whole(round)) return false
    if (type === 'lobby' && this.server) return this.snapshot(packet)
    if (wire.seat < 0) return false
    if (round < this.round) return true
    if (
      type === 'load' &&
      this.server &&
      round === this.round + 1 &&
      ((this.phase === 'lobby' && this.ready.every(Boolean) && this.approval === this.revision) ||
        (this.phase === 'result' && this.requestedRematch && this.rematch.every(Boolean)))
    ) {
      this.load()
      return true
    }
    if (round !== this.round) return false
    if (this.server) {
      if (type === 'go' && this.phase === 'loading' && this.loaded[this.seat]) this.begin()
      else if (
        type === 'pause' &&
        typeof a === 'boolean' &&
        (this.phase === 'battle' || this.phase === 'paused')
      )
        this.setPause(a)
      else if (
        type === 'votes' &&
        (this.phase === 'battle' || this.phase === 'result') &&
        votes(a) &&
        a.length === this.humans &&
        (!a[this.seat] || this.requestedRematch)
      ) {
        this.rematch = a
        if (this.phase === 'result') this.hooks.change()
      } else if (type === 'frame' && this.game && this.phase === 'battle') return this.game.receive(0, a)
      else return false
      return true
    }

    const seat = wire.seat
    if (this.phase === 'lobby') {
      // A departure can interrupt loading, play or rematch voting. Ignore
      // commands which crossed the new lobby snapshot on the wire.
      if (type === 'pick' && isFighter(a)) this.setPick(seat, a)
      else if (type === 'ready' && whole(a) && typeof b === 'boolean') {
        if (this.revision === a) this.setReady(seat, b)
      } else if (!round || !['loaded', 'input', 'pause', 'again', 'choose', 'done'].includes(type))
        return false
      return true
    }
    if (type === 'loaded' && this.phase === 'loading' && this.game) {
      if (a !== this.game.match.checksum()) wire.disconnect('sync')
      else this.loadedPlayer(seat)
    } else if (type === 'input' && this.game && this.phase !== 'loading') return this.game.receive(seat, a)
    else if (type === 'pause' && typeof a === 'boolean') this.pause(a)
    else if (
      type === 'done' &&
      this.game &&
      this.game.match.winner !== null &&
      a === this.game.match.checksum()
    ) {
      this.finished[seat] = true
      this.next()
    } else if (type === 'again' && this.finished[seat]) this.vote(seat)
    else if (type === 'choose' && this.finished[seat]) this.choose()
    else return false
    return true
  }

  private snapshot([, round, revision, seat, roster, arena, stocks, allies, ready]: unknown[]) {
    if (
      !whole(round) ||
      (this.phase !== 'handshake' && round !== this.round) ||
      !whole(revision) ||
      revision < this.revision ||
      !whole(seat) ||
      seat === 0 ||
      !Array.isArray(roster) ||
      roster.length !== MODE_SIZE[this.mode] ||
      !roster.every(isFighter) ||
      new Set(roster).size !== roster.length ||
      !isArena(arena) ||
      !whole(stocks) ||
      stocks < 1 ||
      stocks > 5 ||
      typeof allies !== 'boolean' ||
      (allies && !isTeamMode(this.mode)) ||
      !votes(ready) ||
      ready.length > roster.length ||
      seat >= ready.length ||
      (ready[seat] && this.approval !== revision)
    )
      return false
    // Approval applies only to this exact roster, seat, team and arena.
    if (
      revision === this.revision &&
      (this.phase !== 'lobby' ||
        seat !== this.seat ||
        ready.length !== this.humans ||
        this.fighters.some((id, i) => id !== roster[i]) ||
        this.arena !== arena ||
        this.stocks !== stocks ||
        this.allies !== allies)
    )
      return false
    if (this.ready[this.seat] && !ready[seat]) this.approval = undefined
    this.round = round
    this.revision = revision
    this.seat = seat
    this.server!.seat = 0
    this.fighters = roster
    this.arena = arena
    this.stocks = stocks
    this.allies = allies
    this.ready = ready
    this.lobby()
    return true
  }

  private revise(humans = this.humans) {
    this.revision++
    this.ready = flags(humans)
    this.lobby()
  }

  private lobby() {
    clearTimeout(this.timer)
    this.game = undefined
    this.rematch = flags(this.humans)
    this.finished = flags(this.humans)
    this.requestedRematch = this.choosing = false
    if (!this.server) {
      for (const guest of this.wires)
        if (guest.seat > 0)
          guest.send(
            'lobby',
            this.round,
            this.revision,
            guest.seat,
            this.fighters,
            this.arena,
            this.stocks,
            this.allies,
            this.ready,
          )
      if (this.ready.every(Boolean)) return this.load()
    }
    this.change('lobby')
  }

  pick(id: FighterId) {
    if (this.phase !== 'lobby' || !isFighter(id)) return
    if (this.server) this.server.send('pick', this.round, id)
    else this.setPick(0, id)
  }

  private setPick(seat: number, id: FighterId) {
    const owner = this.fighters.indexOf(id)
    if (owner >= 0 && owner < this.humans) return
    if (owner >= 0) this.fighters[owner] = this.fighters[seat]
    this.fighters[seat] = id
    this.revise()
  }

  options(arena: StageId, stocks: number) {
    if (
      this.server ||
      this.phase !== 'lobby' ||
      (this.arena === arena && this.stocks === stocks) ||
      !isArena(arena) ||
      !whole(stocks) ||
      stocks < 1 ||
      stocks > 5
    )
      return
    this.arena = arena
    this.stocks = stocks
    this.revise()
  }

  toggleAllies() {
    if (this.server || this.phase !== 'lobby' || !isTeamMode(this.mode)) return
    this.allies = !this.allies
    this.revise()
  }

  toggleReady() {
    if (this.phase !== 'lobby') return
    const value = !this.ready[this.seat]
    if (this.server) {
      if (value) this.approval = this.revision
      this.server.send('ready', this.round, this.revision, value)
    } else this.setReady(0, value)
  }

  start() {
    if (!this.server && this.phase === 'lobby') this.setReady(0, true)
  }

  private setReady(seat: number, value: boolean) {
    if (this.ready[seat] === value) return
    this.ready[seat] = value
    this.lobby()
  }

  private load() {
    this.round++
    this.approval = undefined
    this.requestedRematch = this.choosing = false
    this.loaded = flags(this.humans)
    this.finished = flags(this.humans)
    this.rematch = flags(this.humans)
    const match = new Match({
      fighters: [...this.fighters],
      mode: this.mode,
      stage: this.arena,
      stocks: this.stocks,
      humans: this.humans,
      allies: this.allies,
      cpu: this.humans < this.fighters.length ? 'normal' : null,
      seed: 41325 + this.round,
    })
    const game = new Lockstep(match, this.seat, this.humans, (packet) => {
      if (this.server) this.server.send('input', this.round, packet)
      else this.broadcast('frame', this.round, packet)
    })
    this.game = game
    if (!this.server) this.broadcast('load', this.round)
    this.change('loading')
    this.timer = setTimeout(() => this.fail('Players did not finish loading. Try a new room.'), 45000)
    this.hooks
      .prepare(match)
      .then(() => {
        if (!this.closed && this.game === game) this.loadedPlayer(this.seat)
      })
      .catch(() => {
        if (this.game === game) this.fail('The arena could not load. Check WebGL 2 support and try again.')
      })
  }

  private loadedPlayer(seat: number) {
    this.loaded[seat] = true
    if (this.server) this.server.send('loaded', this.round, this.game!.match.checksum())
    else if (this.loaded.every(Boolean)) {
      this.broadcast('go', this.round)
      this.begin()
    }
  }

  private begin() {
    clearTimeout(this.timer)
    this.change('battle')
  }

  pause(paused: boolean) {
    if ((this.phase !== 'battle' && this.phase !== 'paused') || this.game?.match.winner !== null) return
    if ((this.phase === 'paused') === paused) return
    if (this.server) this.server.send('pause', this.round, paused)
    else {
      this.broadcast('pause', this.round, paused)
      this.setPause(paused)
    }
  }

  private setPause(paused: boolean) {
    if ((this.phase === 'paused') !== paused) this.change(paused ? 'paused' : 'battle')
  }

  done() {
    if (this.phase !== 'battle' || !this.game || this.game.match.winner === null) return
    this.finished[this.seat] = true
    this.server?.send('done', this.round, this.game.match.checksum())
    this.change('result')
    this.next()
  }

  again() {
    if (this.phase !== 'result' || this.requestedRematch) return
    this.requestedRematch = true
    if (this.server) this.server.send('again', this.round)
    else this.vote(0)
  }

  private vote(seat: number) {
    if (this.rematch[seat]) return
    this.rematch[seat] = true
    this.broadcast('votes', this.round, this.rematch)
    if (this.phase === 'result') this.hooks.change()
    this.next()
  }

  choose() {
    if (this.server) {
      if (this.phase === 'result') this.server.send('choose', this.round)
      return
    }
    if (this.game?.match.winner === null) return
    this.choosing = true
    this.next()
  }

  private next() {
    if (this.server || this.phase !== 'result' || !this.finished.every(Boolean)) return
    if (this.choosing) this.revise()
    else if (this.rematch.every(Boolean)) this.load()
  }
}
