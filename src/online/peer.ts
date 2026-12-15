import type { DataConnection, Peer } from 'peerjs'

const SIGNAL_LOST = 'Could not reach the room service. Check your internet connection and try again.'
const LINK_LOST = 'Could not connect the players. Try a new room or a different network.'
const UNSUPPORTED = 'This browser cannot start an online match. Try a recent browser with WebRTC enabled.'

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Broker a single private data channel. Game messages and liveness checks
 * belong to the session that receives the channel, never to signaling. */
export class Link {
  private peer?: Peer
  private connection?: DataConnection
  private timer?: number
  private generation = 0

  constructor(
    private open: (channel: RTCDataChannel) => void,
    private fail: (message: string) => void,
  ) {}

  host(code: string, ready: () => void) {
    void this.start(code, ready)
  }

  join(code: string) {
    void this.start(code)
  }

  close() {
    // Invalidate callbacks before destroy(), which emits its own close events.
    this.generation++
    window.clearTimeout(this.timer)
    this.connection?.dataChannel?.close()
    this.connection?.close()
    this.connection = undefined
    this.peer?.destroy()
    this.peer = undefined
  }

  private async start(code: string, ready?: () => void) {
    this.close()
    const generation = this.generation
    let handedOff = false
    const pending = () => this.generation === generation && !handedOff
    const stop = (reason: string) => {
      if (!pending()) return
      this.close()
      this.fail(reason)
    }

    if (navigator.onLine === false) return stop('You are offline. Reconnect to the internet and try again.')
    if (typeof RTCPeerConnection === 'undefined' || typeof WebSocket === 'undefined') return stop(UNSUPPORTED)
    if (!/^[a-z0-9]{12}$/i.test(code)) return stop('Check the 12-character room code and try again.')

    const host = 'sb4-' + code.toLowerCase()
    this.timer = window.setTimeout(() => stop(SIGNAL_LOST), 15_000)
    let peer: Peer
    try {
      // Avoid loading the WebRTC adapter for local matches. Explicit IDs skip
      // PeerJS's separate HTTP request to allocate an anonymous ID.
      const { Peer } = await import('peerjs')
      if (!pending()) return
      peer = new Peer(ready ? host : 'sb4-guest-' + randomId(), {
        secure: true,
        token: randomId(),
        referrerPolicy: 'no-referrer',
        debug: 0,
      })
      this.peer = peer
    } catch {
      return stop(SIGNAL_LOST)
    }

    const connect = (conn: DataConnection) => {
      // Reserve the slot while ICE is negotiating, before either side can send.
      if (!pending() || this.connection || conn.serialization !== 'raw' || !conn.reliable) {
        conn.close()
        return
      }
      this.connection = conn
      window.clearTimeout(this.timer)
      this.timer = window.setTimeout(() => stop(LINK_LOST), 20_000)
      conn.on('error', () => stop(LINK_LOST))
      conn.on('close', () => stop(LINK_LOST))
      conn.once('open', () => {
        if (!pending()) return
        const channel = conn.dataChannel
        // Some libwebrtc bindings report both unset limits as UINT16_MAX.
        // A partially reliable channel can set one of the limits, never both.
        const { maxPacketLifeTime, maxRetransmits } = channel
        const reliable =
          (maxPacketLifeTime === null && maxRetransmits === null) ||
          (maxPacketLifeTime === 65535 && maxRetransmits === 65535)
        if (channel.readyState !== 'open' || !channel.ordered || !reliable) return stop(LINK_LOST)

        handedOff = true
        window.clearTimeout(this.timer)
        // Release the public room ID. disconnect() leaves the RTC connection alive.
        peer.disconnect()
        this.open(channel)
      })
    }

    peer.on('call', (call) => call.close())
    peer.on('connection', (conn) => {
      if (ready && peer.open && /^sb4-guest-[a-f0-9]{32}$/.test(conn.peer)) connect(conn)
      else conn.close()
    })
    peer.on('error', (error) => {
      switch (error.type) {
        case 'peer-unavailable':
          return stop('Room not found. Check the code or ask the host to create a new room.')
        case 'unavailable-id':
          return stop('That room ID is already in use. Try again with a new room.')
        case 'browser-incompatible':
          return stop(UNSUPPORTED)
        case 'webrtc':
          return stop(LINK_LOST)
        default:
          return stop(SIGNAL_LOST)
      }
    })
    peer.on('disconnected', () => stop(SIGNAL_LOST))
    peer.on('close', () => stop(SIGNAL_LOST))
    peer.once('open', () => {
      if (!pending()) return
      window.clearTimeout(this.timer)
      // An advertised room may wait for its guest until cancelled by the host.
      if (ready) return ready()
      try {
        connect(peer.connect(host, { serialization: 'raw', reliable: true }))
      } catch {
        stop(LINK_LOST)
      }
    })
  }
}
