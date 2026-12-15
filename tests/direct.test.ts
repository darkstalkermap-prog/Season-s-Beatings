import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { Direct } from '../src/online/direct'

// Fixture SDP contains extra attributes, TCP candidates and related addresses.
// Only the data transport, public candidate and mDNS host should be signaled.
function peerFixture(t: TestContext, gathering = 'complete') {
  const peers: Peer[] = []
  class Peer {
    signalingState = 'stable'
    iceGatheringState = gathering
    localDescription?: RTCSessionDescriptionInit
    remoteDescription?: RTCSessionDescriptionInit
    closed = false
    constructor() {
      peers.push(this)
    }
    createDataChannel(label: string, options: RTCDataChannelInit) {
      return { label, ...options, readyState: 'connecting', close() {} }
    }
    createOffer() {
      return {
        type: 'offer',
        sdp: [
          'v=0',
          'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
          'a=setup:actpass',
          'a=ice-ufrag:test',
          'a=ice-pwd:' + 'x'.repeat(24),
          'a=fingerprint:sha-256 ' + Array(32).fill('AB').join(':'),
          'a=mid:0',
          'a=sctp-port:5000',
          'a=candidate:10 1 udp 1234 abcdef.local 54321 typ host generation 0',
          'a=candidate:11 1 udp 321 192.0.2.1 31000 typ srflx raddr 10.0.0.1 rport 3478',
          'a=candidate:12 1 tcp 321 192.0.2.1 9 typ host tcptype active',
          'a=extmap-allow-mixed',
        ].join('\r\n'),
      }
    }
    createAnswer() {
      return { type: 'answer', sdp: this.createOffer().sdp.replace('actpass', 'active') }
    }
    setLocalDescription(d: RTCSessionDescriptionInit) {
      this.localDescription = d
      if (d.type === 'offer') this.signalingState = 'have-local-offer'
    }
    setRemoteDescription(d: RTCSessionDescriptionInit) {
      this.remoteDescription = d
    }
    close() {
      this.closed = true
    }
  }
  const original = Object.getOwnPropertyDescriptor(globalThis, 'RTCPeerConnection')
  Object.defineProperty(globalThis, 'RTCPeerConnection', { configurable: true, value: Peer })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'RTCPeerConnection', original)
    else Reflect.deleteProperty(globalThis, 'RTCPeerConnection')
  })
  return peers
}

test('direct codes round-trip only one data channel with bounded UDP routes', async (t) => {
  const peers = peerFixture(t)
  const host = new Direct(() => assert.fail(), assert.fail)
  const guest = new Direct(() => assert.fail(), assert.fail)
  const code = await host.offer()
  assert.match(code, /^SB1-[\w-]+$/)
  assert.ok(code.length < 350)
  const reply = await guest.answer(' ' + code.slice(0, 40) + '\n' + code.slice(40))
  await assert.rejects(host.finish(code), /Invalid answer/)
  await host.finish(reply)
  for (const peer of peers) {
    const sdp = peer.remoteDescription!.sdp!
    assert.equal(sdp.match(/^m=/gm)?.length, 1)
    assert.match(sdp, /m=application 9 UDP\/DTLS\/SCTP webrtc-datachannel/)
    assert.match(sdp, /abcdef.local 54321 typ host/)
    assert.match(sdp, /192\.0\.2\.1 31000 typ srflx/)
    assert.doesNotMatch(sdp, /tcp |raddr|10\.0\.0\.1|extmap/)
  }
  host.close()
  guest.close()
  assert.ok(peers.every((peer) => peer.closed))
})

test('manual signaling rejects malformed fields, SDP injection and oversized paste before opening a peer', async (t) => {
  const peers = peerFixture(t)
  const guest = new Direct(() => assert.fail(), assert.fail)
  const payload = 'a'.repeat(32) + 'actpass|0|abcd|' + 'p'.repeat(22) + '|5000|100 '
  for (const route of [
    'example.com 9 host',
    '192.0.2.1 99999 host',
    '192.0.2.1 4000 host\r\nm=audio',
    '127.0.0.1 1234 relay',
  ]) {
    const invalid = 'SB1-' + Buffer.from(payload + route).toString('base64url')
    await assert.rejects(guest.answer(invalid), /Invalid offer/)
  }
  for (const invalid of ['https://example.org', 'SB1-' + 'A'.repeat(4096), 'SB1-B', 'SB1-x#y']) {
    await assert.rejects(guest.answer(invalid), /Invalid offer/)
  }
  assert.equal(peers.length, 0)
})

test('cancelling ICE gathering closes the peer and releases the pending offer', async (t) => {
  const peers = peerFixture(t, 'gathering')
  const host = new Direct(() => assert.fail(), assert.fail)
  const pending = host.offer()
  await new Promise((resolve) => setImmediate(resolve))
  host.close()
  host.close()
  assert.equal(await pending, '')
  assert.ok(peers[0].closed)
})

test('an unavailable STUN server still permits pairing with a local candidate', async (t) => {
  const peers = peerFixture(t, 'gathering')
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const host = new Direct(() => assert.fail(), assert.fail)
  const pending = host.offer()
  await new Promise((resolve) => setImmediate(resolve))
  const description = peers[0].localDescription!
  description.sdp = description.sdp!.replace(/^a=candidate:.*srflx.*$/gm, '')
  t.mock.timers.tick(3500)
  assert.match(await pending, /^SB1-/)
  host.close()
})

test('no usable UDP candidate reports the network problem once and closes the peer', async (t) => {
  const peers = peerFixture(t, 'gathering')
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const errors: string[] = []
  const host = new Direct(
    () => assert.fail(),
    (message) => errors.push(message),
  )
  const pending = host.offer()
  await new Promise((resolve) => setImmediate(resolve))
  const description = peers[0].localDescription!
  description.sdp = description.sdp!.replace(/^a=candidate:.*$/gm, '')
  t.mock.timers.tick(3500)
  assert.equal(await pending, '')
  assert.equal(errors.length, 1)
  assert.match(errors[0], /WebRTC route/)
  assert.ok(peers[0].closed)
})
