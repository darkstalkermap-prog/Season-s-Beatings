// Manual, non-trickle signaling. Exchange a fresh pair of codes privately.
// Each code contains temporary ICE credentials and may include network addresses.
type Role = 'offer' | 'answer'
const candidateLimit = 16
const noRoute = 'No direct WebRTC route. Check your network and browser settings.'

function encode(sdp: string, role: Role): string {
  const field = (key: string) => sdp.match(new RegExp('^a=' + key + ':([^\\r\\n]+)', 'm'))?.[1] ?? ''
  const fingerprint = /^sha-256 ((?:[\da-f]{2}:){31}[\da-f]{2})$/i.exec(field('fingerprint'))
  if (!fingerprint) throw new Error('This browser cannot create a compatible pairing code.')
  const digest = fingerprint[1]
    .split(':')
    .map((byte) => String.fromCharCode(parseInt(byte, 16)))
    .join('')
  const fields = [field('setup'), field('mid'), field('ice-ufrag'), field('ice-pwd'), field('sctp-port')]
  const routes: string[] = []
  const candidates = /^a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx)\b/gim
  for (const [, priority, address, port, kind] of sdp.matchAll(candidates)) {
    routes.push([priority, address, port, kind.toLowerCase()].join(' '))
    if (routes.length === candidateLimit) break
  }
  if (!routes.length) return ''
  const body = btoa(digest + [...fields, ...routes].join('|'))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
  const code = 'SB1-' + body
  decode(code, role) // Also verify local SDP variants before showing a code.
  return code
}

function addressOK(text: string): boolean {
  // Browsers often mask private IPs with an mDNS name.
  if (/^[a-z0-9-]{1,63}\.local$/i.test(text)) return true
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text)) return text.split('.').every((part) => Number(part) <= 255)
  if (!/^[a-f\d:]{2,39}$/i.test(text)) return false
  try {
    new URL('http://[' + text + ']/')
    return true
  } catch {
    return false
  }
}

// Never hand untrusted SDP to the browser. Rebuild one DTLS data section from
// bounded fields. No arbitrary SDP attributes, media tracks or signaling URLs.
function decode(input: string, type: Role): RTCSessionDescriptionInit {
  const invalid = new Error('Invalid ' + type + ' code. Paste the complete SB1- code from your friend.')
  if (input.length > 8192) throw invalid
  const code = input.replace(/\s+/g, '')
  if (code.length > 4096 || !/^SB1-[a-zA-Z0-9_-]+$/.test(code) || code.length % 4 === 1) throw invalid
  const data = atob(code.slice(4).replaceAll('-', '+').replaceAll('_', '/'))
  const fingerprint = Array.from(data.slice(0, 32), (c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
    .join(':')
    .toUpperCase()
  const [setup, mid, user, pwd, sctp, ...entries] = data.slice(32).split('|')
  const validRole = type === 'offer' ? setup === 'actpass' : setup === 'active' || setup === 'passive'
  if (
    !validRole ||
    !entries.length ||
    entries.length > candidateLimit ||
    !/^[a-zA-Z0-9_-]{1,32}$/.test(mid) ||
    !/^[a-zA-Z0-9+/]{4,256}$/.test(user) ||
    !/^[a-zA-Z0-9+/]{22,256}$/.test(pwd) ||
    !/^[1-9]\d{0,4}$/.test(sctp) ||
    Number(sctp) > 65535
  )
    throw invalid
  const lines = [
    'v=0',
    'o=- 1 1 IN IP4 0.0.0.0',
    's=-',
    't=0 0',
    'a=group:BUNDLE ' + mid,
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    'a=mid:' + mid,
    'a=ice-ufrag:' + user,
    'a=ice-pwd:' + pwd,
    'a=fingerprint:sha-256 ' + fingerprint,
    'a=setup:' + setup,
    'a=sctp-port:' + sctp,
    'a=max-message-size:65536',
  ]
  for (const entry of entries) {
    const fields = /^([1-9]\d{0,9}) (\S+) ([1-9]\d{0,4}) (host|srflx)$/.exec(entry)
    if (!fields || Number(fields[1]) > 2147483647 || !addressOK(fields[2]) || Number(fields[3]) > 65535)
      throw invalid
    const [, priority, address, port, kind] = fields
    lines.push(`a=candidate:${lines.length} 1 udp ${priority} ${address} ${port} typ ${kind}`)
  }
  lines.push('a=end-of-candidates', '')
  return { type, sdp: lines.join('\r\n') }
}

export class Direct {
  private peer?: RTCPeerConnection
  private channel?: RTCDataChannel
  private cancelled = false
  private stopGathering?: () => void

  constructor(
    private readonly open: (channel: RTCDataChannel) => void,
    private readonly fail: (message: string) => void,
  ) {}

  private start() {
    if (this.peer) throw new Error('A pairing is already in progress.')
    if (typeof RTCPeerConnection === 'undefined') throw new Error('This browser does not support WebRTC.')
    const peer = new RTCPeerConnection({
      iceServers: globalThis.navigator?.onLine === false ? [] : [{ urls: 'stun:stun.l.google.com:19302' }],
    })
    this.peer = peer
    // Reject unexpected additional channels on either side of the pairing.
    peer.ondatachannel = (event) => this.attach(event.channel)
    peer.onconnectionstatechange = peer.oniceconnectionstatechange = () => {
      if (peer.connectionState === 'failed' || peer.iceConnectionState === 'failed') this.failed()
    }
    return peer
  }

  private failed(message = 'Direct pairing failed. Try fresh codes or a different network.') {
    if (this.cancelled) return
    this.close()
    this.fail(message)
  }

  private attach(channel: RTCDataChannel) {
    // Older libwebrtc reports both unset limits as the unsigned sentinel.
    const reliable =
      (channel.maxPacketLifeTime == null && channel.maxRetransmits == null) ||
      (channel.maxPacketLifeTime === 65535 && channel.maxRetransmits === 65535)
    if (this.cancelled || this.channel || channel.label !== 'sb' || !channel.ordered || !reliable) {
      channel.close()
      if (!this.channel) this.failed()
      return
    }
    this.channel = channel
    channel.binaryType = 'arraybuffer'
    channel.onclose = channel.onerror = () => this.failed()
    const handoff = () => {
      if (this.cancelled || !this.peer) return
      // Room owns disconnect handling once the transport opens.
      channel.onopen = channel.onclose = channel.onerror = null
      this.peer.onconnectionstatechange = this.peer.oniceconnectionstatechange = null
      this.open(channel)
    }
    if (channel.readyState === 'open') handoff()
    else channel.onopen = handoff
  }

  private async gather(peer: RTCPeerConnection, role: Role) {
    await peer.setLocalDescription(role === 'offer' ? await peer.createOffer() : await peer.createAnswer())
    if (this.cancelled) return ''
    if (peer.iceGatheringState !== 'complete') {
      // Retain LAN candidates even when STUN is unreachable.
      await new Promise<void>((resolve) => {
        const done = () => {
          clearTimeout(timer)
          peer.onicegatheringstatechange = null
          this.stopGathering = undefined
          resolve()
        }
        const timer = setTimeout(done, 3500)
        this.stopGathering = done
        peer.onicegatheringstatechange = () => {
          if (peer.iceGatheringState === 'complete') done()
        }
      })
    }
    if (this.cancelled) return ''
    const code = encode(peer.localDescription?.sdp ?? '', role)
    if (!code) this.failed(noRoute)
    return code
  }

  private async begin(offer?: RTCSessionDescriptionInit) {
    const peer = this.start()
    try {
      if (offer) await peer.setRemoteDescription(offer)
      else this.attach(peer.createDataChannel('sb', { ordered: true }))
      if (this.cancelled) return ''
      return await this.gather(peer, offer ? 'answer' : 'offer')
    } catch (error) {
      if (this.cancelled) return ''
      this.close()
      throw error
    }
  }

  async offer(): Promise<string> {
    return this.cancelled ? '' : this.begin()
  }

  async answer(offer: string): Promise<string> {
    return this.cancelled ? '' : this.begin(decode(offer, 'offer'))
  }

  async finish(answer: string): Promise<void> {
    if (this.cancelled) return
    if (this.peer?.signalingState !== 'have-local-offer') throw new Error('Create a new offer first.')
    try {
      await this.peer.setRemoteDescription(decode(answer, 'answer'))
    } catch (error) {
      if (!this.cancelled) throw error
    }
  }

  close() {
    if (this.cancelled) return
    this.cancelled = true
    this.stopGathering?.()
    if (this.peer) {
      this.peer.oniceconnectionstatechange = null
      this.peer.onconnectionstatechange = null
      this.peer.ondatachannel = null
      this.channel?.close()
      this.peer.close()
    }
  }
}
