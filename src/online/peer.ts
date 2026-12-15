import type { DataConnection, Peer } from 'peerjs'
import { inviteCode, inviteMode } from './invites'

const SIGNAL_LOST = 'Could not reach the room service. Check your internet connection and try again.'
const LINK_LOST = 'Could not connect the players. Try a new room or a different network.'
const UNSUPPORTED = 'This browser cannot start an online match. Try a recent browser with WebRTC enabled.'

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function ordered(channel: RTCDataChannel) {
  // Some libwebrtc bindings report both unset limits as UINT16_MAX.
  // A partially reliable channel can set one of the limits, never both.
  const { maxPacketLifeTime, maxRetransmits } = channel
  const reliable =
    (maxPacketLifeTime === null && maxRetransmits === null) ||
    (maxPacketLifeTime === 65535 && maxRetransmits === 65535)
  return channel.readyState === 'open' && channel.ordered && reliable
}

/** Release the room ID after a duel connects. A party host keeps the ID
 * while guests join, leave and rejoin. Each negotiation has its own timeout. */
export class Link {
  private peer?: Peer
  private connections = new Map<DataConnection, number>()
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
    for (const [conn, timer] of this.connections) {
      window.clearTimeout(timer)
      conn.dataChannel?.close()
      conn.close()
    }
    this.connections.clear()
    this.peer?.destroy()
    this.peer = undefined
  }

  private async start(code: string, ready?: () => void) {
    this.close()
    const generation = this.generation
    const hostingParty = !!ready && inviteMode(code) !== 'duel'
    let advertised = false
    let handedOff = false
    const pending = () => this.generation === generation && !handedOff
    const stop = (reason: string) => {
      if (!pending()) return
      this.close()
      this.fail(reason)
    }

    if (navigator.onLine === false) return stop('You are offline. Reconnect to the internet and try again.')
    if (typeof RTCPeerConnection === 'undefined' || typeof WebSocket === 'undefined') return stop(UNSUPPORTED)
    if (!/^[a-z0-9]{12}$/i.test(code) && (!code || inviteCode(code) !== code.toUpperCase()))
      return stop('Check the room code and try again.')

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
      // Keep one spare negotiation for a "room full" response. The party
      // session admits guests only while it has a free lobby seat.
      if (
        !pending() ||
        this.connections.size >= (hostingParty ? 8 : 1) ||
        conn.serialization !== 'raw' ||
        !conn.reliable
      ) {
        conn.close()
        return
      }
      const lost = () => {
        if (!this.connections.has(conn)) return
        window.clearTimeout(this.connections.get(conn))
        this.connections.delete(conn)
        if (!hostingParty) stop(LINK_LOST)
        else conn.close()
      }
      this.connections.set(conn, window.setTimeout(lost, 20000))
      conn.on('error', lost)
      conn.on('close', lost)
      conn.once('open', () => {
        if (!pending() || !this.connections.has(conn)) return
        if (!ordered(conn.dataChannel)) return lost()
        window.clearTimeout(this.connections.get(conn))
        if (!hostingParty) {
          handedOff = true
          // disconnect() leaves established RTC connections alive.
          peer.disconnect()
        }
        this.open(conn.dataChannel)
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
          if (hostingParty && advertised) return
          return stop('Room not found. Check the code or ask the host to create a new room.')
        case 'unavailable-id':
          return stop('That room ID is already in use. Try again with a new room.')
        case 'browser-incompatible':
          return stop(UNSUPPORTED)
        case 'webrtc':
          if (hostingParty && advertised) return
          return stop(LINK_LOST)
        case 'network':
          if (hostingParty && advertised) return // handled by disconnected below
      }
      stop(SIGNAL_LOST)
    })
    peer.on('disconnected', () => {
      if (!pending()) return
      if (!hostingParty || !advertised) return stop(SIGNAL_LOST)
      // A signaling interruption need not terminate an active RTC match.
      window.clearTimeout(this.timer)
      this.timer = window.setTimeout(() => {
        if (!pending() || !peer.disconnected) return
        try {
          peer.reconnect()
        } catch {
          stop(SIGNAL_LOST)
        }
      }, 1500)
    })
    peer.on('close', () => stop(SIGNAL_LOST))
    peer.once('open', () => {
      if (!pending()) return
      window.clearTimeout(this.timer)
      if (ready) {
        advertised = true
        return ready()
      }
      try {
        connect(peer.connect(host, { serialization: 'raw', reliable: true }))
      } catch {
        stop(LINK_LOST)
      }
    })
  }
}
