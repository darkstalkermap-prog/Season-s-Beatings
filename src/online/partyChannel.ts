const errors = {
  full: 'This room is full. Try again when someone leaves.',
  busy: 'A match is in progress. Try again when the players return to the lobby.',
  version: 'Different game versions. Refresh the game and try a new room.',
  lost: 'Connection lost. Check your network and try the invite again.',
  sync: 'The match fell out of sync. Refresh the game and try a new room.',
  left: 'The host left the room.',
}

type Reason = keyof typeof errors

/** A single spoke in a party. Bound traffic and idle time per guest so one
 * failed negotiation or malformed packet cannot interrupt other players. */
export class PartyChannel {
  seat = -1
  latency?: number
  private closed = false
  private last = performance.now()
  private rateStart = this.last
  private received = 0
  private timer: ReturnType<typeof setInterval>

  constructor(
    private channel: RTCDataChannel,
    private receive: (wire: PartyChannel, packet: unknown[]) => boolean,
    private lost: (wire: PartyChannel, message: string) => void,
    private ping: () => void,
  ) {
    channel.addEventListener('message', this.message)
    channel.addEventListener('error', this.drop)
    channel.addEventListener('close', this.drop)
    const start = this.last
    this.timer = setInterval(() => {
      const now = performance.now()
      if (now - this.last > 20000 || (this.seat < 0 && now - start > 15000)) return this.drop()
      this.send('ping', Math.floor(now))
    }, 2000)
  }

  private drop = () => this.disconnect('lost')

  disconnect(reason: Reason) {
    if (this.closed) return
    this.close(reason)
    this.lost(this, errors[reason])
  }

  close(reason: Reason = 'left') {
    if (this.closed) return
    this.closed = true
    clearInterval(this.timer)
    this.channel.removeEventListener('message', this.message)
    this.channel.removeEventListener('error', this.drop)
    this.channel.removeEventListener('close', this.drop)
    if (this.channel.readyState === 'open') {
      try {
        this.channel.send(JSON.stringify(['bye', reason]))
      } catch {
        /* Connection was already closing. */
      }
    }
    this.channel.close()
  }

  send(...parts: unknown[]) {
    if (this.closed) return
    try {
      if (this.channel.bufferedAmount > 65536) throw new Error('Channel stalled')
      this.channel.send(JSON.stringify(parts))
    } catch {
      // Complete any current broadcast before compacting the remaining seats.
      queueMicrotask(this.drop)
    }
  }

  private message = ({ data }: MessageEvent<unknown>) => {
    if (this.closed) return
    const now = performance.now()
    if (now - this.rateStart >= 1000) {
      this.received = 0
      this.rateStart = now
    }
    if (++this.received > 360 || typeof data !== 'string' || data.length > 1024) return this.drop()
    this.last = now
    try {
      const packet: unknown = JSON.parse(data)
      if (Array.isArray(packet) && packet.length <= 10) {
        const [type, a] = packet
        if (type === 'bye' && typeof a === 'string' && Object.hasOwn(errors, a))
          return this.disconnect(a as Reason)
        if (type === 'ping' && Number.isSafeInteger(a)) return this.send('pong', a)
        if (type === 'pong' && Number.isSafeInteger(a)) {
          const delay = Math.round(now - a)
          if (delay >= 0 && delay < 60000) {
            this.latency = delay
            this.ping()
          }
          return
        }
        if (this.receive(this, packet)) return
      }
    } catch {
      /* Invalid JSON or command. Drop only this channel. */
    }
    this.disconnect('version')
  }
}
