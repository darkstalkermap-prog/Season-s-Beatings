import { Match } from '../sim/match'
import type { Input, MatchEvent } from '../types'

// Wire format, versioned by the surrounding session protocol. Each mask describes
// one player's buttons for one tick. No peer position or combat state is accepted.
const buttons = [
  'left',
  'right',
  'jump',
  'down',
  'light',
  'special',
  'heavy',
  'block',
  'dodge',
  'grab',
  'ultimate',
] as const satisfies readonly (keyof Input)[]
export const maskLimit = 1 << buttons.length
const LIMIT = 12
const CHECK_INTERVAL = 120
type Check = [tick: number, checksum: number, winner: number]

export function encode(input: Input) {
  let mask = 0
  for (let i = 0; i < buttons.length; i++) if (input[buttons[i]]) mask |= 1 << i
  return mask
}

export function decode(mask: number, input: Input) {
  for (let i = 0; i < buttons.length; i++) input[buttons[i]] = Boolean(mask & (1 << i))
}

function replica(match: Match) {
  const copy = new Match({
    stage: match.stage,
    fighters: [match.fighters[0].id, match.fighters[1].id],
    stocks: match.fighters[0].stocks,
    cpu: null,
  })
  copy.copyFrom(match)
  return copy
}

/**
 * Reliable, ordered, peer-to-peer rollback. The last frame with both commands is
 * the snapshot. Rebuild the small speculative tail from it using the last known
 * remote buttons. Only confirmed frames release sound, FX, KOs and match results.
 */
export class Rollback {
  readonly match: Match
  private readonly seat: 0 | 1
  private readonly send: (packet: unknown) => void
  private readonly confirmed: Match
  private readonly preview: Match
  private readonly inputs: [Input, Input] = [{} as Input, {} as Input]
  private readonly local: number[] = []
  private readonly remote: number[] = []
  private readonly pending: MatchEvent[] = []
  private readonly checks: Check[] = []
  private readonly peerChecks: Check[] = []
  private started = false
  private peerChecked = -1
  private verified = -1
  private peerFinished = false
  private lastRemote = 0
  private sent = 0
  private received = 0
  private corrections = 0

  constructor(match: Match, seat: 0 | 1, send: (packet: unknown) => void) {
    if (match.tick !== 0 || match.winner !== null || (seat !== 0 && seat !== 1))
      throw new Error('Expected a fresh two-player match')
    this.match = match
    this.seat = seat
    this.send = send
    this.confirmed = replica(match)
    this.preview = replica(match)
  }

  get confirmedTick() {
    return this.confirmed.tick
  }

  get rollbackCount() {
    return this.corrections
  }

  // The host may request this many extra steps per render. Never advance the
  // simulation on a message callback, or accumulate a large backlog after a pause.
  get catchUp() {
    return Math.max(0, Math.min(3, this.received - this.sent - 1))
  }

  receive(packet: unknown) {
    if (!Array.isArray(packet) || (packet.length !== 2 && packet.length !== 3) || this.peerFinished)
      throw new Error('Invalid game packet')
    const [tick, value, result] = packet
    if (!Number.isSafeInteger(tick) || tick < 0 || !Number.isSafeInteger(value) || value < 0)
      throw new Error('Invalid frame data')

    if (packet.length === 2) {
      if (
        this.peerChecked < 0 ||
        tick !== this.received + 1 ||
        tick > this.sent + LIMIT ||
        tick > this.peerChecked + CHECK_INTERVAL + LIMIT ||
        value >= maskLimit
      )
        throw new Error('Invalid input frame')
      this.received = tick
      this.remote.push(value)
      return
    }

    const final = result === 0 || result === 1
    const expected = this.peerChecked < 0 ? 0 : this.peerChecked + CHECK_INTERVAL
    if (
      value > 0xffffffff ||
      tick > Math.min(this.received, this.sent) ||
      (final
        ? this.peerChecked < 0 || tick <= this.peerChecked || tick > expected
        : result !== -1 || tick !== expected) ||
      this.peerChecks.length >= 2
    )
      throw new Error('Invalid match checkpoint')
    this.peerFinished = final
    this.peerChecked = tick
    this.peerChecks.push([tick, value, result])
    this.verify()
  }

  private verify() {
    while (this.peerChecks.length && this.checks.length) {
      const [tick, hash, result] = this.checks.shift()!
      const [otherTick, otherHash, otherResult] = this.peerChecks.shift()!
      if (tick !== otherTick || hash !== otherHash || result !== otherResult)
        throw new Error('Match desynchronized')
      this.verified = tick
    }
    if (this.peerFinished && this.confirmed.tick >= this.peerChecked && this.confirmed.winner === null)
      throw new Error('Match result desynchronized')
  }

  private checkpoint() {
    const game = this.confirmed
    // At most one regular check and an immediately following final check in flight.
    if (this.checks.length >= 2) throw new Error('Missing peer checkpoint')
    const check: Check = [game.tick, game.checksum(), game.winner ?? -1]
    this.checks.push(check)
    this.verify()
    this.send(check)
  }

  private advance(game: Match, local: number, remote: number) {
    decode(local, this.inputs[this.seat])
    decode(remote, this.inputs[1 - this.seat])
    game.step(this.inputs)
  }

  private settle() {
    while (this.local.length && this.remote.length && this.confirmed.winner === null) {
      const remote = this.remote.shift()!
      if (this.confirmed.tick < this.match.tick && remote !== this.lastRemote) this.corrections++
      this.lastRemote = remote
      this.advance(this.confirmed, this.local.shift()!, remote)
      this.pending.push(...this.confirmed.events)
      if (this.confirmed.winner !== null || this.confirmed.tick % CHECK_INTERVAL === 0) this.checkpoint()
      else if (this.peerFinished) this.verify()
    }
  }

  step(sample: () => Input): boolean {
    if (this.match.winner !== null) return false
    this.match.events.length = 0
    if (!this.started) {
      this.started = true
      this.checkpoint()
    }
    // Both countdowns must finish before either player can run ahead.
    if (this.verified < 0) return false
    this.settle()
    const next = this.match.tick + 1
    if (this.confirmed.winner === null && this.sent < next) {
      if (this.local.length >= LIMIT) return false
      const mask = encode(sample())
      this.local.push(mask)
      this.send([++this.sent, mask])
      this.settle()
    }

    if (this.confirmed.winner !== null) {
      if (this.verified !== this.confirmed.tick) return false
      this.match.copyFrom(this.confirmed)
    } else {
      // Hold at the last displayed frame for a speculative ring-out. The local
      // input for this tick is already in flight and must never be sampled twice.
      this.preview.copyFrom(this.confirmed)
      for (const mask of this.local) {
        this.advance(this.preview, mask, this.lastRemote)
        if (this.preview.events.some((event) => event.type === 'ko')) return false
      }
      this.match.copyFrom(this.preview)
    }
    this.match.events.length = 0
    this.match.events.push(...this.pending)
    this.pending.length = 0
    return true
  }
}
