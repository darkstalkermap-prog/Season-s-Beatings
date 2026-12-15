import { strict as assert } from 'node:assert'
import { test, type TestContext } from 'node:test'
import { PartyRoom } from '../src/online/party'
import { inviteCode, inviteMode, makeCode, partyModes, type PartyMode } from '../src/online/invites'
import { MODE_SIZE } from '../src/sim/rules'
import { Match } from '../src/sim/match'
import type { Input } from '../src/types'

// Separate queues make it possible to hold back one guest or race a ready
// vote against a roster change without advancing the game on an RTC callback.
class Wire extends EventTarget {
  readyState = 'open'
  bufferedAmount = 0
  messages: string[] = []
  get channel() {
    return this as unknown as RTCDataChannel
  }
  send(data: string) {
    this.messages.push(data)
  }
  deliver(to: Wire) {
    const data = this.messages.shift()
    if (data) to.dispatchEvent(new MessageEvent('message', { data }))
  }
  close() {
    this.readyState = 'closed'
  }
}

function party(t: TestContext, mode: PartyMode, count: number) {
  const code = makeCode(mode)
  const link = 'https://example.test/#join=' + code
  const rooms: PartyRoom[] = []
  const errors: string[] = []
  const games: Match[] = []
  const loaders: Array<() => void> = []
  const wires: { host: Wire; guest: Wire }[] = []

  function add(channel?: RTCDataChannel) {
    const room = new PartyRoom(mode, code, link, channel)
    const index = rooms.push(room) - 1
    t.after(() => room.close())
    room.attach({
      prepare(match) {
        games[index] = match
        return new Promise<void>((resolve) => (loaders[index] = resolve))
      },
      close(message) {
        errors.push(message)
      },
      change() {},
      latency() {},
    })
    return room
  }
  const host = add()
  function dial() {
    const pair = { host: new Wire(), guest: new Wire() }
    wires.push(pair)
    host.accept(pair.host.channel)
    return add(pair.guest.channel)
  }
  function flush() {
    let left = 100
    while (wires.some((pair) => pair.guest.messages.length || pair.host.messages.length)) {
      if (!left--) assert.fail('Message loop')
      for (const pair of wires) {
        pair.host.deliver(pair.guest)
        pair.guest.deliver(pair.host)
      }
    }
  }
  const all = (phase: string) => rooms.forEach((room) => assert.equal(room.phase, phase))
  async function loaded() {
    all('loading')
    loaders.forEach((resolve) => resolve())
    await Promise.resolve()
    flush()
    all('battle')
  }
  async function start() {
    flush()
    rooms.forEach((room) => room.toggleReady())
    flush()
    await loaded()
  }
  for (let i = 1; i < count; i++) dial()
  flush()
  all('lobby')
  return { host, rooms, errors, games, loaders, wires, dial, flush, all, start, loaded }
}

const input = (pressed: Partial<Input> = {}): Input => ({
  left: false,
  right: false,
  jump: false,
  down: false,
  light: false,
  heavy: false,
  special: false,
  dodge: false,
  grab: false,
  block: false,
  ultimate: false,
  ...pressed,
})

test('typed party codes, grouped codes, and pasted links preserve format and all twelve random characters', () => {
  for (const mode of ['duel', ...partyModes] as const) {
    const code = makeCode(mode)
    assert.equal(inviteMode(code), mode)
    assert.equal(inviteCode(code.toLowerCase()), code)
    assert.equal(inviteCode(code.replace(/-/g, '').replace(/(.{4})/g, '$1 ')), code)
    assert.equal(inviteCode('https://example.test/play/?x=1#join=' + code), code)
    assert.match(code, /^(2V2-|4V4-|FFA4-|FFA8-)?[A-HJ-NP-Z2-9]{12}$/)
  }
  for (const invalid of [
    '',
    'FFA2-ABCDEFGHJKLM',
    'FFA8-ABCDEFGHJKLA0',
    'FFA8-X',
    'ABCDEFGHIJKLMNOP',
    '2v2-000000000000',
  ]) {
    assert.equal(inviteCode(invalid), '')
  }
})

test('four human seats fill in arrival order, can take a CPU pick, and reconnect to the same room', (t) => {
  const { host, rooms, dial, flush, errors } = party(t, 'ffa4', 2)
  const [, second] = rooms
  const [a, b, c, d] = host.fighters
  second.pick(c)
  flush()
  assert.deepEqual(host.fighters, [a, c, b, d])
  second.pick(a)
  second.options('village', 1)
  host.toggleAllies()
  flush()
  assert.deepEqual(host.fighters, [a, c, b, d])
  assert.equal(host.arena, 'workshop')
  assert.equal(host.allies, false)
  const third = dial()
  const fourth = dial()
  flush()
  assert.deepEqual(
    rooms.map((room) => room.seat),
    [0, 1, 2, 3],
  )
  assert.ok(rooms.every((room) => room.humans === 4))
  dial()
  flush()
  assert.match(errors.pop()!, /full/)
  host.toggleReady()
  flush()
  second.close()
  flush()
  assert.deepEqual(third.fighters, [a, b, d, c])
  assert.equal(third.seat, 1)
  assert.equal(fourth.seat, 2)
  assert.deepEqual(host.ready, [false, false, false])
  const replacement = dial()
  flush()
  assert.equal(replacement.seat, 3)
  assert.equal(replacement.invite, host.invite)
  assert.deepEqual(errors, [])
})

test('rules and team changes cancel stale approvals, and all browsers must finish loading', async (t) => {
  const { host, rooms, games, loaders, all, errors, flush } = party(t, '2v2', 2)
  const guest = rooms[1]
  guest.toggleAllies()
  assert.equal(host.allies, false)
  guest.toggleReady()
  host.toggleAllies()
  host.options('hollow', 1)
  host.start()
  flush()
  assert.deepEqual(guest.ready, [true, false])
  guest.toggleReady()
  flush()
  all('loading')
  assert.ok(games.every((m) => m.humans === 2 && m.mode === '2v2' && m.allies && m.stage === 'hollow'))
  assert.deepEqual(
    games[0].fighters.map((f) => (f.x < 0 ? 0 : 1)),
    [0, 0, 1, 1],
  )
  loaders[0]()
  await Promise.resolve()
  flush()
  all('loading')
  loaders[1]()
  await Promise.resolve()
  flush()
  all('battle')
  assert.equal(games[0].checksum(), games[1].checksum())
  assert.deepEqual(errors, [])
})

for (const [mode, humans] of [
  ['2v2', 1],
  ['ffa4', 4],
  ['4v4', 3],
  ['ffa8', 8],
] as const) {
  test(mode + ' relays every human input in order and keeps CPU decisions deterministic', async (t) => {
    const { host, rooms, flush, games, errors, start, all } = party(t, mode, humans)
    host.options('express', 3)
    await start()
    assert.equal(host.fighters.length, MODE_SIZE[mode])
    assert.equal(host.humans, humans)
    const count = rooms.map(() => 0)
    const play = (room: PartyRoom) =>
      room.step(() => {
        const tick = ++count[room.seat]
        return input({
          right: room.seat % 2 === 0 && tick < 30,
          left: room.seat % 2 === 1 && tick < 30,
          jump: tick === 40 + room.seat,
          special: tick % 51 === room.seat,
          heavy: tick % 78 === room.seat,
        })
      })
    const guests = rooms.slice(1)
    // A missing seat holds the host without consuming a button tap.
    if (guests.length) {
      assert.equal(play(host), false)
      assert.equal(count[0], 0)
    }
    guests.forEach(play)
    flush()
    for (let tick = 1; tick <= 240; tick++) {
      assert.equal(play(host), true)
      flush()
      assert.ok(guests.every(play))
      if (tick === 99) {
        rooms.at(-1)!.pause(true)
        flush()
        all('paused')
        assert.ok(!rooms.some(play))
        host.pause(false)
        flush()
        all('battle')
      }
      flush()
      if (tick % 60 === 0) {
        assert.ok(games.every((m) => m.tick === tick))
        assert.equal(new Set(games.map((m) => m.checksum())).size, 1)
      }
    }
    assert.deepEqual(errors, [])
  })
}

test('eight-player team victory requires unanimous rematch votes and can return to the same lobby', async (t) => {
  const { host, rooms, flush, games, errors, start, loaded, all } = party(t, '4v4', 8)
  host.options('hollow', 1)
  await start()
  const play = (room: PartyRoom) => room.step(() => input({ right: room.seat % 2 === 1 }))
  const guests = rooms.slice(1)
  guests.forEach(play)
  flush()
  for (let i = 0; i < 300 && games[0].winner === null; i++) {
    assert.equal(play(host), true)
    flush()
    assert.ok(guests.every(play))
    flush()
  }
  assert.ok(games.every((m) => m.winner === 0))
  const old = games[0]
  rooms.forEach((room) => room.done())
  flush()
  all('result')
  rooms.slice(1).forEach((room) => room.again())
  flush()
  all('result')
  assert.deepEqual(host.rematch, [false, true, true, true, true, true, true, true])
  host.again()
  flush()
  await loaded()
  assert.notEqual(games[0], old)
  assert.ok(games.every((m) => m.tick === 0 && m.winner === null))
  // A final stock is enough to exercise the post-rematch choose handshake.
  for (const game of games) for (const f of game.fighters) if (f.index % 2 === 1) f.y = -10
  guests.forEach(play)
  flush()
  play(host)
  flush()
  guests.forEach(play)
  rooms.forEach((room) => room.done())
  rooms[3].choose()
  flush()
  all('lobby')
  assert.ok(!host.ready.some(Boolean))
  assert.deepEqual(errors, [])
})

test('the lobby survives a failed guest while loading and accepts replacements even after a match starts', async (t) => {
  const { host, rooms, errors, loaders, flush, dial } = party(t, 'ffa4', 3)
  rooms.forEach((room) => room.toggleReady())
  flush()
  rooms[1].close()
  flush()
  loaders.forEach((resolve) => resolve())
  await Promise.resolve()
  flush()
  assert.equal(host.phase, 'lobby')
  assert.equal(rooms[2].seat, 1)
  host.start()
  rooms[2].toggleReady()
  flush()
  loaders.forEach((resolve) => resolve())
  await Promise.resolve()
  flush()
  assert.equal(host.phase, 'battle')
  dial()
  flush()
  assert.match(errors.pop()!, /in progress/)
  rooms[2].close()
  flush()
  assert.equal(host.phase, 'lobby')
  const replacement = dial()
  flush()
  assert.equal(replacement.seat, 1)
  host.close()
  flush()
  assert.match(errors.pop()!, /host left/)
  assert.deepEqual(errors, [])
})

test('a malicious seat cannot claim local approval, forge masks, or skip ticks', async (t) => {
  for (const packet of [
    ['lobby', 0, 1, 1, ['santa', 'krampus', 'frost', 'bunny'], 'workshop', 3, false, [true, true]],
    ['lobby', 0, 2, 1, ['santa', 'krampus', 'frost', 'frost'], 'workshop', 3, false, [false, false]],
    ['load', 1],
  ]) {
    const { host, wires, flush, errors } = party(t, '2v2', 2)
    wires[0].host.send(JSON.stringify(packet))
    flush()
    assert.equal(errors.length, 1)
    assert.equal(host.humans, 1)
  }
  for (const bad of [
    [2, 1],
    [1, 2048],
    [1, -1],
    [1, 1.5],
    [1, 0, 0],
  ]) {
    const { host, wires, flush, errors, start } = party(t, '2v2', 3)
    await start()
    wires[0].guest.send(JSON.stringify(['input', 1, bad]))
    flush()
    assert.equal(errors.length, 1)
    assert.equal(host.humans, 2)
    assert.equal(host.phase, 'lobby')
  }
})

test('slow and divergent peers have bounded input buffers and cannot silently change the local command', async (t) => {
  for (const forged of [false, true]) {
    const { host, rooms, wires, flush, errors, start } = party(t, 'ffa8', 2)
    await start()
    for (let i = 0; i < 500; i++) rooms[1].step(() => input({ jump: true }))
    assert.ok(wires[0].guest.messages.length <= 24)
    flush()
    if (forged) {
      wires[0].host.send(JSON.stringify(['frame', 1, [1, [0, 0], null]]))
    } else {
      assert.equal(
        host.step(() => input()),
        true,
      )
      const packet = JSON.parse(wires[0].host.messages.shift()!)
      packet[2][2] = 0
      wires[0].host.send(JSON.stringify(packet))
    }
    flush()
    rooms[1].step(() => input())
    flush()
    assert.equal(errors.length, 1)
    assert.equal(host.humans, 1)
  }
})

test('bursty links and a suspended guest converge with the same offline match without dropping taps', async (t) => {
  const { host, rooms, games, wires, flush, start, errors } = party(t, 'ffa4', 4)
  await start()
  const offline = new Match({ mode: host.mode, fighters: host.fighters, stocks: host.stocks, cpu: null })
  const samples = rooms.map(() => 0)
  const buttons = (seat: number, tick: number) =>
    input({
      right: seat % 2 === 0 && tick <= 23,
      left: seat % 2 === 1 && tick <= 23,
      special: tick % 44 === seat,
      jump: tick === 76 + seat,
      heavy: tick === 111 - seat,
    })
  const advance = (room: PartyRoom) => room.step(() => buttons(room.seat, ++samples[room.seat]))
  for (let frame = 0; frame < 255; frame++) {
    for (const room of rooms.slice(1)) {
      if (room.seat === 2 && frame >= 37 && frame < 67) continue
      advance(room)
      const extra = room.catchUp
      for (let i = 0; i < extra; i++) advance(room)
    }
    // Ordered delivery, but each guest has a different round trip and packet batching.
    wires.forEach(({ host, guest }, i) => {
      if (frame % (i + 2) === 0) while (guest.messages.length) guest.deliver(host)
      if (frame % (i + 3) === 1) while (host.messages.length) host.deliver(guest)
    })
    if (advance(host)) offline.step(rooms.map((room) => buttons(room.seat, offline.tick + 1)))
  }
  flush()
  assert.ok(offline.tick > 120 && offline.tick < 240)
  for (const room of rooms.slice(1)) {
    while (games[room.seat].tick < offline.tick) assert.ok(advance(room))
  }
  assert.deepEqual(errors, [])
  assert.equal(samples[0], offline.tick)
  assert.ok(games.every((m) => m.checksum() === offline.checksum()))
})

test('an acknowledged unready vote revokes approval for the same roster', (t) => {
  const { rooms, wires, flush, errors } = party(t, '2v2', 2)
  const guest = rooms[1]
  guest.toggleReady()
  flush()
  assert.equal(guest.ready[1], true)
  guest.toggleReady()
  flush()
  assert.equal(guest.ready[1], false)
  wires[0].host.send(JSON.stringify(['lobby', 0, 1, 1, guest.fighters, guest.arena, 3, false, [true, true]]))
  flush()
  assert.equal(errors.length, 1)
})

test('a mismatched initial checksum releases only that seat before combat', (t) => {
  const { host, rooms, games, wires, flush, errors } = party(t, '4v4', 3)
  rooms.forEach((room) => room.toggleReady())
  flush()
  wires[0].guest.send(JSON.stringify(['loaded', 1, games[0].checksum() + 1]))
  flush()
  assert.match(errors[0], /out of sync/)
  assert.equal(host.humans, 2)
  assert.equal(host.phase, 'lobby')
  assert.equal(rooms[2].seat, 1)
  assert.deepEqual(rooms[2].ready, [false, false])
})
