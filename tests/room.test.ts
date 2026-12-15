import { strict as assert } from 'node:assert'
import { test, type TestContext } from 'node:test'
import { Room } from '../src/online/room'
import type { Match } from '../src/sim/match'

class Wire extends EventTarget {
  bufferedAmount = 0
  readyState = 'open'
  outgoing: string[] = []
  send(data: string) {
    this.outgoing.push(data)
  }
  close() {
    this.readyState = 'closed'
  }
  receive(data: string) {
    this.dispatchEvent(new MessageEvent('message', { data }))
  }
}

function pair(t: TestContext) {
  const wires = [new Wire(), new Wire()]
  const errors: string[] = []
  const prepared: Match[] = []
  const promises: Array<() => void> = []
  const [host, guest] = ([0, 1] as const).map(
    (seat) =>
      new Room(seat, wires[seat] as unknown as RTCDataChannel, {
        prepare: (match) => {
          prepared[seat] = match
          return new Promise<void>((resolve) => (promises[seat] = resolve))
        },
        change: () => {},
        latency: () => {},
        close: (reason) => errors.push(reason),
      }),
  )
  t.after(() => {
    host.close()
    guest.close()
  })
  function flush() {
    let left = 100
    while (wires.some((wire) => wire.outgoing.length)) {
      if (!--left) assert.fail('Message loop')
      wires.forEach((wire, i) => {
        const data = wire.outgoing.shift()
        if (data) wires[1 - i].receive(data)
      })
    }
  }
  flush()
  assert.equal(host.phase, 'lobby')
  assert.equal(guest.phase, 'lobby')
  return { host, guest, errors, flush, wires, promises, prepared }
}

test('v0.7 rejects a seasons-6 peer during the initial handshake', (t) => {
  const wire = new Wire()
  const errors: string[] = []
  const room = new Room(0, wire as unknown as RTCDataChannel, {
    change: () => assert.fail('entered lobby with an incompatible peer'),
    prepare: async () => assert.fail('loaded an incompatible match'),
    latency: () => {},
    close: (reason) => errors.push(reason),
  })
  t.after(() => room.close())
  assert.deepEqual(JSON.parse(wire.outgoing[0]), ['hello', 'seasons-7', 0])
  wire.receive(JSON.stringify(['hello', 'seasons-6', 1]))
  assert.equal(wire.readyState, 'closed')
  assert.equal(errors.length, 1)
  assert.match(errors[0], /different game versions/i)
})

for (const arena of ['kingdom', 'wonderland'] as const) {
  test(`both peers load Horseman and Leprechaun in ${arena}`, async (t) => {
    const { host, guest, flush, prepared, promises, errors } = pair(t)
    host.pick('horseman')
    guest.pick('leprechaun')
    host.options(arena, 2)
    flush()
    host.toggleReady()
    guest.toggleReady()
    flush()
    assert.equal(prepared.length, 2)
    for (const match of prepared) {
      assert.equal(match.stage, arena)
      assert.deepEqual(
        match.fighters.map((f) => f.id),
        ['horseman', 'leprechaun'],
      )
    }
    assert.equal(prepared[0].checksum(), prepared[1].checksum())
    promises.forEach((done) => done())
    await Promise.resolve()
    flush()
    assert.equal(host.phase, 'battle')
    assert.equal(guest.phase, 'battle')
    assert.deepEqual(errors, [])
  })
}

test('new rules invalidate old ready requests, both devices load before combat', async (t) => {
  const { host, guest, flush, errors, promises } = pair(t)
  guest.toggleReady()
  host.options('dungeon', 1)
  host.toggleReady()
  flush()
  assert.deepEqual(guest.ready, [true, false])
  guest.options('workshop', 4)
  assert.equal(guest.arena, 'dungeon')
  assert.equal(guest.stocks, 1)
  guest.toggleReady()
  flush()
  promises[1]()
  await Promise.resolve()
  flush()
  assert.equal(guest.phase, 'loading')
  assert.equal(host.phase, 'loading')
  promises[0]()
  await Promise.resolve()
  flush()
  assert.equal(guest.phase, 'battle')
  assert.equal(host.phase, 'battle')
  guest.pause(true)
  flush()
  assert.equal(host.phase, 'paused')
  assert.equal(guest.phase, 'paused')
  host.pause(false)
  flush()
  assert.equal(guest.phase, 'battle')
  assert.deepEqual(errors, [])
})

test('two players cannot claim the same fighter and changing a pick clears readiness', (t) => {
  const { host, guest, flush, errors } = pair(t)
  host.toggleReady()
  flush()
  guest.pick('frost')
  host.pick('frost')
  flush()
  assert.deepEqual(host.fighters, ['frost', 'krampus'])
  assert.deepEqual(guest.fighters, host.fighters)
  assert.deepEqual(guest.ready, [false, false])
  guest.pick('santa')
  flush()
  assert.deepEqual(host.fighters, ['frost', 'santa'])
  assert.deepEqual(errors, [])
})

test('a remote lobby cannot start a match without local approval', (t) => {
  const { wires, promises, errors } = pair(t)
  wires[1].receive(JSON.stringify(['lobby', 0, 0, 'santa', 'krampus', 'workshop', 3, true, true]))
  assert.equal(wires[1].readyState, 'closed')
  assert.equal(errors.length, 1)
  assert.equal(promises.length, 0)
})

test('invalid peer commands, oversized messages and unexpected stages close the channel', (t) => {
  for (const invalid of [
    'bad JSON',
    'x'.repeat(1025),
    '["lobby",0,1,"frost","bunny","unknown",1,false,false]',
    '["go",0]',
    '["input",0,[0,100]]',
  ]) {
    const { wires, errors } = pair(t)
    wires[1].receive(invalid)
    assert.equal(wires[1].readyState, 'closed')
    assert.equal(errors.length, 1)
  }
})

test('leaving during loading tears down both channels and late load completion is harmless', async (t) => {
  const { host, guest, flush, promises, errors, wires } = pair(t)
  host.toggleReady()
  guest.toggleReady()
  flush()
  guest.close()
  flush()
  promises.forEach((done) => done())
  await Promise.resolve()
  assert.equal(errors.length, 1)
  assert.match(errors[0], /left/)
  assert.ok(wires.every((wire) => wire.readyState === 'closed' && !wire.outgoing.length))
})
