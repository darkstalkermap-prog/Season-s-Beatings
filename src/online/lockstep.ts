import type { Match } from '../sim/match'
import type { Input } from '../types'
import { HZ } from '../sim/rules'
import { decode, encode, maskLimit } from './rollback'

const limit = 24
const checkInterval = 120
const mask = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < maskLimit

type Frame = [tick: number, commands: number[], check: number | null]

/**
 * Party play is ordered by the host. Each guest sends a bounded stream of
 * future button masks. The host waits for one from every seat, simulates that
 * tick, and echoes the complete row. No positions, AI decisions or damage go
 * over the wire. Only the render loop advances a match, never an RTC callback.
 */
export class Lockstep {
  private inputs: Input[]
  private queues: number[][]
  private frames: Frame[] = []

  constructor(
    readonly match: Match,
    private seat: number,
    humans: number,
    private send: (packet: [number, number] | Frame) => void,
  ) {
    this.inputs = Array.from({ length: humans }, () => ({}) as Input)
    this.queues = Array.from({ length: humans }, () => [])
  }

  get catchUp() {
    // The host owns the clock. A slower guest can consume a short burst or
    // prime its send queue without advancing beyond the last confirmed tick.
    if (!this.seat || this.match.winner !== null) return 0
    return Math.min(3, Math.max(0, this.frames.length - 1, 2 - this.queues[this.seat].length))
  }

  receive(from: number, packet: unknown) {
    if (!Array.isArray(packet)) return false
    const [tick, commands, check] = packet
    if (!this.seat) {
      const queue = this.queues[from]
      if (!from || !queue || packet.length !== 2 || !mask(commands)) return false
      // A guest may have already sent a few samples beyond the deciding tick.
      if (this.match.winner !== null) return true
      if (tick !== this.match.tick + queue.length + 1 || queue.length >= limit) return false
      queue.push(commands)
    } else {
      const pending = this.frames.length
      if (
        from !== 0 ||
        this.match.winner !== null ||
        packet.length !== 3 ||
        tick !== this.match.tick + pending + 1 ||
        !Array.isArray(commands) ||
        commands.length !== this.inputs.length ||
        !commands.every(mask) ||
        commands[this.seat] !== this.queues[this.seat][pending] ||
        (check !== null && (!Number.isInteger(check) || check < 0 || check > 0xffffffff))
      )
        return false
      this.frames.push([tick, commands, check])
    }
    return true
  }

  private advance(commands: number[]) {
    for (let i = 0; i < this.inputs.length; i++) decode(commands[i], this.inputs[i])
    this.match.step(this.inputs)
    return this.match.tick % checkInterval === 0 || this.match.winner !== null ? this.match.checksum() : null
  }

  step(sample: () => Input, roundTrip: number) {
    if (this.match.winner !== null) return false
    if (!this.seat) {
      for (let i = 1; i < this.queues.length; i++) if (!this.queues[i].length) return false
      const commands = this.queues.map((queue, i) => (i ? queue.shift()! : encode(sample())))
      const check = this.advance(commands)
      this.send([this.match.tick, commands, check])
    } else {
      const local = this.queues[this.seat]
      // Leave room for a round trip and a small amount of jitter. A stalled
      // host must never cause an unlimited backlog of stale button presses.
      const lead = Math.min(limit, 4 + Math.ceil((roundTrip * HZ) / 1000))
      if (local.length < lead) {
        const value = encode(sample())
        local.push(value)
        this.send([this.match.tick + local.length, value])
      }
      const frame = this.frames.shift()
      if (!frame) return false
      local.shift()
      if (this.advance(frame[1]) !== frame[2]) throw new Error('Mismatched party checkpoint')
    }
    return true
  }
}
