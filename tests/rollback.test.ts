import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Rollback } from '../src/online/rollback'
import { Match } from '../src/sim/match'
import type { Input, MatchEvent, MatchOptions } from '../src/types'

const neutral: Input = {
  left: false,
  right: false,
  jump: false,
  down: false,
  light: false,
  special: false,
  heavy: false,
  block: false,
  dodge: false,
  grab: false,
  ultimate: false,
}
const sample = () => neutral
const setup: MatchOptions = { fighters: ['bunny', 'frost'], stage: 'dungeon', stocks: 3, cpu: null }

test('snapshots preserve private input history, hit freeze and projectile paths without sharing buffers', () => {
  const first = new Match(setup)
  first.fighters[0].energy = 100
  first.fighters[1].x = -2
  for (let i = 0; i < 16; i++) first.step([{ ...neutral, ultimate: true }, neutral])
  assert.ok(first.fighters[1].damage > 0)
  first.step([neutral, { ...neutral, jump: true, dodge: true }])
  const copy = new Match(setup)
  const fighter = copy.fighters[0]
  const shot = copy.projectiles[0]
  copy.copyFrom(first)
  assert.equal(copy.fighters[0], fighter)
  assert.equal(copy.projectiles[0], shot)
  const hash = copy.checksum()
  const trace: number[] = []
  const inputs: [Input, Input] = [
    { ...neutral, right: true },
    { ...neutral, special: true },
  ]
  for (let i = 0; i < 100; i++) {
    first.step(inputs)
    trace.push(first.checksum())
  }
  assert.equal(copy.checksum(), hash)
  for (const expected of trace) {
    copy.step(inputs)
    assert.equal(copy.checksum(), expected)
  }
  assert.throws(() => copy.copyFrom(new Match({ ...setup, cpu: 'easy' })), /snapshot/)
  assert.throws(() => copy.copyFrom(new Match({ ...setup, stage: 'workshop' })), /snapshot/)
})

test('opening barrier, bounded prediction, and queued remote input correct a predicted miss', () => {
  const aOut: unknown[] = []
  const bOut: unknown[] = []
  const a = new Rollback(new Match(setup), 0, (p) => aOut.push(p))
  const b = new Rollback(new Match(setup), 1, (p) => bOut.push(p))
  let samples = 0
  const count = () => {
    samples++
    return neutral
  }
  for (let i = 0; i < 300; i++) assert.equal(a.step(count), false)
  assert.equal(aOut.length, 1)
  assert.equal(samples, 0)
  b.receive(aOut.shift())
  assert.equal(
    b.step(() => ({ ...neutral, jump: true })),
    true,
  )
  a.receive(bOut.shift())
  for (let i = 0; i < 200; i++) a.step(count)
  assert.equal(a.match.tick, 12)
  assert.equal(samples, 12)
  assert.equal(a.confirmedTick, 0)
  assert.equal(a.match.fighters[1].y, 0)
  a.receive(bOut.shift())
  assert.equal(a.match.fighters[1].y, 0)
  assert.ok(a.step(count))
  assert.equal(a.match.tick, 13)
  assert.equal(a.confirmedTick, 1)
  assert.ok(a.match.fighters[1].y > 0)
  assert.equal(a.rollbackCount, 1)
  assert.equal(a.match.events.filter((e) => e.type === 'jump').length, 1)
  for (const p of aOut) b.receive(p)
  assert.equal(b.catchUp, 3)
})

function nearKO() {
  const match = new Match({ ...setup, stocks: 1 })
  Object.assign(match.fighters[1], { x: 14, y: -6.98, vy: -5, grounded: false })
  return match
}

test('late recovery input cancels a predicted last-stock ring-out without leaking a KO', () => {
  const aOut: unknown[] = [],
    bOut: unknown[] = []
  const a = new Rollback(nearKO(), 0, (p) => aOut.push(p))
  const b = new Rollback(nearKO(), 1, (p) => bOut.push(p))
  a.step(sample)
  b.receive(aOut.shift())
  b.step(() => ({ ...neutral, jump: true, special: true, left: true }))
  a.receive(bOut.shift())
  assert.equal(a.step(sample), false)
  assert.equal(a.match.winner, null)
  assert.equal(a.match.fighters[1].stocks, 1)
  assert.equal(a.match.events.length, 0)
  assert.equal(
    a.step(() => assert.fail('sampled twice')),
    false,
  )
  assert.equal(aOut.length, 1)
  a.receive(bOut.shift())
  assert.ok(a.step(() => assert.fail('sampled twice')))
  assert.equal(a.match.tick, 1)
  assert.equal(a.match.winner, null)
  assert.equal(a.match.fighters[1].action, 'recovery')
  assert.deepEqual(
    a.match.events.map((e) => e.type),
    ['recovery'],
  )
})

test('terminal tick stays private until both final state checks agree', () => {
  const aOut: unknown[] = [],
    bOut: unknown[] = []
  const a = new Rollback(nearKO(), 0, (p) => aOut.push(p))
  const b = new Rollback(nearKO(), 1, (p) => bOut.push(p))
  a.step(sample)
  b.receive(aOut.shift())
  b.step(sample)
  for (const p of bOut.splice(0)) a.receive(p)
  assert.equal(a.step(sample), false)
  assert.equal(a.match.winner, null)
  assert.equal(a.confirmedTick, 1)
  for (const p of aOut) b.receive(p)
  assert.ok(b.step(sample))
  assert.equal(b.match.winner, 0)
  assert.equal(a.match.winner, null)
  a.receive(bOut.shift())
  assert.equal(a.match.winner, null)
  assert.ok(a.step(sample))
  assert.equal(a.match.winner, 0)
  assert.equal(a.match.checksum(), b.match.checksum())
  assert.equal(a.match.events.filter((e) => e.type === 'ko').length, 1)
  assert.equal(
    a.step(() => assert.fail('sample after final')),
    false,
  )
})

test('rejects malformed, reordered, duplicate, far-future, and incompatible packets', () => {
  const game = new Match(setup)
  const peer = new Rollback(game, 0, () => {})
  peer.step(sample)
  for (const packet of [null, {}, 'game', [1, 0], [0, 0], [0, 0, 2], [0, 0, 0], [0, 0, 1, 0]]) {
    assert.throws(() => peer.receive(packet), /Invalid/)
  }
  peer.receive([0, game.checksum(), -1])
  for (const packet of [
    [1, null],
    [1, '3'],
    [1, NaN],
    [1, Infinity],
    [1, -1],
    [1, 0.5],
    [1, 2048],
    [2, 0],
    [0, 0],
    [1, 0, -1],
  ]) {
    assert.throws(() => peer.receive(packet), /Invalid/)
  }
  for (let i = 1; i <= 12; i++) peer.receive([i, 0])
  assert.throws(() => peer.receive([12, 0]), /Invalid/)
  assert.throws(() => peer.receive([13, 0]), /Invalid/)
  assert.throws(() => peer.receive([0, 0, -1]), /Invalid/)
  const wrong = new Rollback(new Match({ ...setup, stocks: 1 }), 1, () => {})
  wrong.step(sample)
  assert.throws(() => wrong.receive([0, game.checksum(), -1]), /desynchronized/)
})

test('a diverging simulation fails its next periodic checkpoint instead of silently continuing', () => {
  const left: Rollback = new Rollback(new Match(setup), 0, (p) =>
    right.receive(Array.isArray(p) && p.length === 2 && p[0] === 5 ? [5, 0] : p),
  )
  const right: Rollback = new Rollback(new Match(setup), 1, (p) => left.receive(p))
  assert.throws(() => {
    for (let i = 0; i < 260; i++) {
      left.step(() => (i === 5 ? { ...neutral, special: true } : neutral))
      right.step(sample)
    }
  }, /desynchronized/)
})

function command(tick: number, side: number): Input {
  // Jump over a stationary opponent if the fighters have crossed sides.
  if (tick > 620) return side === 0 ? { ...neutral, left: true, jump: tick % 200 === 0 } : neutral
  const phase = tick % 131
  return {
    ...neutral,
    left: side === 0 ? phase >= 93 : phase < 34,
    right: side === 1 ? phase >= 93 : phase < 34,
    jump: phase === 60 || phase === 87,
    dodge: phase === 48 + side,
    block: phase > 85 && phase < 94,
    light: phase === 32 + side,
    grab: phase === 44,
    down: phase === 110,
    special: phase === 5 + side * 2 || phase === 102,
    heavy: phase === 53,
    ultimate: phase === 4,
  }
}

for (const options of [
  setup,
  { ...setup, stage: 'workshop', fighters: ['santa', 'krampus'] },
  { ...setup, stage: 'kingdom', fighters: ['horseman', 'leprechaun'] },
  { ...setup, stage: 'wonderland', fighters: ['leprechaun', 'horseman'] },
] satisfies MatchOptions[]) {
  test(
    'ordered latency, frame bursts and a suspended peer converge exactly with offline play in ' +
      options.stage,
    () => {
      const startCharged = options.stage === 'kingdom' || options.stage === 'wonderland'
      function createMatch() {
        const match = new Match(options)
        // Exercise Midnight Ride and delayed gold traps inside the initial prediction window.
        if (startCharged) for (const fighter of match.fighters) fighter.energy = 100
        return match
      }
      const reference = createMatch()
      const events: MatchEvent[] = []
      while (reference.winner === null && reference.tick < 2000) {
        const t = reference.tick + 1
        reference.step([command(t, 0), command(t, 1)])
        events.push(...reference.events)
      }
      assert.notEqual(reference.winner, null)
      if (startCharged) {
        for (const side of [0, 1]) {
          assert.ok(events.some((event) => event.type === 'ultimate' && event.player === side))
        }
      }
      type Packet = { time: number; body: unknown }
      const queues: Packet[][] = [[], []]
      const released: MatchEvent[][] = [[], []]
      const sampled = [0, 0]
      let clock = 0
      const peers = ([0, 1] as const).map(
        (side) =>
          new Rollback(createMatch(), side, (body) => {
            const q = queues[1 - side]
            const delay = 1 + ((clock * 7 + side * 5) % 11)
            q.push({
              time: Math.max(clock + delay, q.at(-1)?.time ?? 0),
              body: JSON.parse(JSON.stringify(body)),
            })
          }),
      )
      for (; clock < 12000 && peers.some((p) => p.match.winner === null); clock++) {
        for (const side of [0, 1] as const) {
          const peer = peers[side]
          const q = queues[side]
          if (side === 1 && (clock < 47 || (clock >= 160 && clock < 260))) continue
          while (q[0] && q[0].time <= clock) peer.receive(q.shift()!.body)
          const cadence = side === 0 ? 1 : clock < 500 ? 6 : 2
          if (clock % cadence !== 0) continue
          const budget = cadence + peer.catchUp
          for (let i = 0; i < budget; i++) {
            if (!peer.step(() => command(++sampled[side], side))) break
            released[side].push(...peer.match.events)
            assert.ok(peer.match.tick <= peer.confirmedTick + 12)
          }
        }
        assert.ok(Math.abs(sampled[0] - sampled[1]) <= 12)
      }
      for (const side of [0, 1]) {
        const peer = peers[side]
        assert.equal(peer.match.winner, reference.winner)
        assert.equal(peer.match.tick, reference.tick)
        assert.equal(peer.match.checksum(), reference.checksum())
        assert.deepEqual(peer.match.fighters, reference.fighters)
        assert.deepEqual(peer.match.projectiles, reference.projectiles)
        assert.deepEqual(released[side], events)
        assert.ok(peer.rollbackCount > 0)
      }
    },
  )
}

test('a late real KO rewinds a longer predicted tail and ends on the same tick on both peers', () => {
  const aOut: unknown[] = [],
    bOut: unknown[] = []
  function setupEdge() {
    const game = new Match({ ...setup, stocks: 1 })
    Object.assign(game.fighters[1], { x: 19.995, y: 1, grounded: false })
    return game
  }
  const a = new Rollback(setupEdge(), 0, (p) => aOut.push(p))
  const b = new Rollback(setupEdge(), 1, (p) => bOut.push(p))
  a.step(sample)
  b.receive(aOut.shift())
  b.step(() => ({ ...neutral, right: true }))
  a.receive(bOut.shift())
  for (let i = 0; i < 8; i++) assert.ok(a.step(sample))
  assert.equal(a.match.tick, 8)
  for (const p of aOut.splice(0)) b.receive(p)
  assert.equal(b.step(sample), false)
  for (const p of bOut) a.receive(p)
  assert.ok(a.step(() => assert.fail('no sample past known end')))
  b.receive(aOut.shift())
  assert.ok(b.step(sample))
  assert.equal(a.match.tick, 1)
  assert.equal(a.match.winner, 0)
  assert.equal(a.match.checksum(), b.match.checksum())
  assert.equal(a.match.events.filter((e) => e.type === 'ko').length, 1)
})

test('a peer cannot replace the final winner or skip periodic state checks', () => {
  const game = nearKO()
  const a = new Rollback(game, 0, () => {})
  a.step(sample)
  a.receive([0, game.checksum(), -1])
  a.receive([1, 0])
  assert.equal(a.step(sample), false)
  assert.throws(() => a.receive([1, 0, 1]), /desynchronized/)
  assert.equal(a.match.winner, null)

  const other = new Match(setup)
  const b = new Rollback(other, 0, () => {})
  b.step(sample)
  b.receive([0, other.checksum(), -1])
  for (let i = 1; i <= 132; i++) {
    b.step(sample)
    b.receive([i, 0])
  }
  assert.throws(() => b.receive([133, 0]), /Invalid/)
})
