import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Match } from '../src/sim/match'
import { FIGHTERS, HZ, MODE_SIZE, STAGES, layoutFor, teamOf, VOLLEY } from '../src/sim/rules'
import type { FighterId, Input, MatchOptions, Mode, StageId } from '../src/types'

const roster = Object.keys(FIGHTERS) as FighterId[]
const stages = Object.keys(STAGES) as StageId[]
const neutral: Input = {
  left: false,
  right: false,
  down: false,
  jump: false,
  dodge: false,
  light: false,
  special: false,
  grab: false,
  heavy: false,
  ultimate: false,
  block: false,
}

function play(match: Match, ticks: number, ...seats: Partial<Input>[]) {
  const commands = seats.map((keys) => ({ ...neutral, ...keys }))
  for (let i = 0; i < ticks; i++) match.step(commands)
}

function party(mode: Mode, options: Partial<MatchOptions> = {}) {
  return new Match({ cpu: null, stocks: 1, fighters: roster.slice(0, MODE_SIZE[mode]), mode, ...options })
}

test('fourteen arenas preserve their heights and widen ledges, deck and side boundaries together', () => {
  assert.equal(stages.length, 14)
  assert.equal(roster.length, 14)
  assert.equal(new Set(stages.map((id) => JSON.stringify(STAGES[id].platforms))).size, 14)
  for (const id of stages) {
    const base = layoutFor(id, 2)
    for (const [seats, factor] of [
      [4, 1.5],
      [8, 2],
    ]) {
      const stage = layoutFor(id, seats)
      assert.equal(stage.edge, base.edge * factor)
      assert.deepEqual(stage.blast, { ...base.blast, side: base.blast.side * factor })
      assert.deepEqual(
        stage.platforms,
        base.platforms.map((p) => ({ left: p.left * factor, right: p.right * factor, y: p.y })),
      )
      assert.ok(stage.platforms.every((p) => p.left >= -stage.edge && p.right <= stage.edge))
    }
  }
})

test('team order controls opening sides, respawns and victory, free-for-all ignores the team toggle', () => {
  for (const mode of ['2v2', '4v4'] as const) {
    for (const allies of [true, false]) {
      const game = party(mode, { allies, stocks: 2 })
      const layout = layoutFor(game.stage, game.fighters.length)
      const team = (i: number) => (allies ? Number(i >= game.fighters.length / 2) : i % 2)
      for (const f of game.fighters) {
        assert.equal(teamOf(mode, f.index, allies), team(f.index))
        assert.equal(Math.sign(f.x), team(f.index) ? 1 : -1)
        assert.equal(Math.sign(f.x), -f.facing)
        assert.ok(Math.abs(f.x) < layout.edge)
        f.x = layout.blast.side + 1
      }
      play(game, 55)
      assert.equal(new Set(game.fighters.map((f) => f.x)).size, game.fighters.length)
      for (const f of game.fighters) {
        assert.equal(f.stocks, 1)
        assert.equal(Math.sign(f.x), team(f.index) ? 1 : -1)
        if (team(f.index) === 0 || f.index === 1) f.y = layout.blast.floor - 1
      }
      play(game, 1)
      const survivor = game.fighters.find((f) => f.stocks)!
      assert.equal(game.winner, survivor.index)
      assert.equal(team(game.winner!), 1)
    }
  }
  const ffa = party('ffa8', { allies: true })
  assert.equal(ffa.allies, false)
  for (const f of ffa.fighters) assert.equal(teamOf(ffa.mode, f.index, true), f.index)
})

test('eliminated seats remain out through sudden death and cannot respawn or attack', () => {
  const game = party('ffa4')
  const [a, b, c, d] = game.fighters
  a.x = 31
  b.x = -31
  play(game, 1)
  assert.equal(game.winner, null)
  c.y = d.y = -8
  play(game, 60, { special: true }, { right: true })
  assert.equal(game.winner, null)
  for (const f of [a, b]) {
    assert.equal(f.stocks, 0)
    assert.equal(f.action, 'ko')
  }
  for (const f of [c, d]) {
    assert.equal(f.stocks, 1)
    assert.equal(f.damage, 100)
  }
  c.x = 31
  play(game, 1)
  assert.equal(game.winner, 3)
})

test('a melee sweep hits each enemy once, bypasses teammates, and lets other pairs keep moving', () => {
  const game = party('4v4', { fighters: Array(8).fill('time') })
  const [source, one, ally, two, runner] = game.fighters
  source.x = 0
  one.x = -2
  ally.x = 1.5
  two.x = 1.5
  runner.x = -14
  const move = FIGHTERS.time.moves.special
  play(game, move.startup + 1, { special: true }, {}, {}, {}, { right: true })
  const x = runner.x
  assert.equal(one.damage, move.damage)
  assert.equal(two.damage, move.damage)
  assert.equal(ally.damage, 0)
  assert.equal(ally.slow, 0)
  assert.ok(one.slow && two.slow)
  assert.ok(one.hitStop && two.hitStop)
  play(game, 2, {}, {}, {}, {}, { right: true })
  assert.ok(runner.x > x)
  play(game, 20)
  assert.equal(one.damage, move.damage)
  assert.equal(two.damage, move.damage)
})

test('projectiles pass through teammates and one detonation hits multiple enemies', () => {
  const game = party('2v2', { fighters: ['cupid', 'frost', 'time', 'santa'] })
  const [caster, a, ally, b] = game.fighters
  caster.x = -5
  ally.x = -2
  a.x = b.x = 2
  play(game, 35, { special: true })
  assert.equal(ally.damage, 0)
  assert.equal(a.damage, FIGHTERS.cupid.moves.special.damage)
  assert.equal(b.damage, a.damage)
  assert.ok(!game.projectiles.some((p) => p.active))
})

test('a charging ultimate can reach more opponents later in the same attack', () => {
  const game = party('ffa4')
  const [source, ...foes] = game.fighters
  source.energy = 100
  source.x = -12
  foes.forEach((f, i) => (f.x = -9 + i * 9))
  play(game, 85, { ultimate: true })
  for (const f of foes) assert.equal(f.damage, FIGHTERS.santa.moves.ultimate.damage)
})

test('independent simultaneous grabs hold only their own victims and throw on schedule', () => {
  const game = party('2v2', { fighters: Array(4).fill('santa') })
  const [a, b, c, d] = game.fighters
  a.x = -7
  b.x = -5.6
  c.x = 5
  d.x = 6.4
  play(game, 7, { grab: true }, { block: true }, { grab: true }, { block: true })
  assert.equal(b.heldBy, 0)
  assert.equal(d.heldBy, 2)
  play(game, 8)
  for (const f of [b, d]) {
    assert.equal(f.damage, FIGHTERS.santa.moves.grab.damage)
    assert.equal(f.held, false)
    assert.ok(f.vx > 0)
  }
})

test('a rescue strike interrupts an ongoing grab and releases the victim without throwing', () => {
  const game = party('2v2', { fighters: Array(4).fill('santa') })
  const [grabber, victim, , rescuer] = game.fighters
  grabber.x = 0
  victim.x = 1.3
  rescuer.x = -1.8
  play(game, 7, { grab: true, right: true })
  assert.equal(victim.heldBy, 0)
  play(game, 10, {}, {}, {}, { light: true })
  assert.ok(grabber.damage > 0)
  assert.equal(victim.held, false)
  assert.equal(victim.damage, 0)
})

test('eight opening volleys retain every shot in the projectile pool', () => {
  const game = party('4v4', { fighters: Array(8).fill('snowman') })
  const controls = game.fighters.map((f) => {
    f.x = f.index % 2 ? 20 : -20
    f.energy = 100
    return { ultimate: true }
  })
  play(game, 45, ...controls)
  for (const f of game.fighters) {
    const shots = game.projectiles.filter((p) => p.active && p.owner === f.index)
    assert.equal(shots.length, VOLLEY.lifts.length)
    assert.ok(shots.every((p) => p.kind === 'snowball' && p.action === 'ultimate'))
  }
})

test('a CPU snapshot restores an eight-seat match including bot commands and random decisions', () => {
  const options: MatchOptions = {
    mode: '4v4',
    allies: true,
    stage: 'grove',
    stocks: 2,
    seed: 107,
    humans: 2,
    cpu: 'hard',
    fighters: roster.slice(-8),
  }
  const game = new Match(options)
  const restored = new Match({ ...options, seed: 8 })
  const inputs = [
    { ...neutral, right: true, light: true },
    { ...neutral, special: true },
  ]
  play(game, 120, ...inputs)
  assert.ok(game.fighters.some((f, i) => i >= 2 && f.x !== restored.fighters[i].x))
  assert.notEqual(game.checksum(), restored.checksum())
  restored.copyFrom(game)
  assert.throws(() => game.copyFrom(new Match({ ...options, allies: false })), /snapshot/)
  const hashes = []
  for (let i = 0; i < 300; i++) {
    game.step(inputs)
    if (i % 10 === 0) hashes.push(game.checksum())
  }
  for (let i = 0; i < 300; i++) {
    restored.step(inputs)
    if (i % 10 === 0) assert.equal(restored.checksum(), hashes[i / 10])
  }
  assert.deepEqual(restored.fighters, game.fighters)
  assert.deepEqual(restored.projectiles, game.projectiles)
})

test('seeded CPU-only battles finish in every multiplayer mode and target only opponents', () => {
  for (const mode of ['2v2', 'ffa4', '4v4', 'ffa8'] as const) {
    const match = party(mode, { humans: 0, cpu: 'hard', stage: 'city', seed: 927 })
    for (let tick = 0; tick < HZ * 150 && match.winner === null; tick++) match.step([])
    assert.notEqual(match.winner, null)
    const team = teamOf(mode, match.winner!)
    for (const f of match.fighters) if (f.stocks) assert.equal(teamOf(mode, f.index), team)
  }
})

test('simultaneous clean hits heal both Reapers and spend one heavy bonus across the whole burst', () => {
  const mirror = party('ffa4', { fighters: Array(4).fill('reaper') })
  const [a, b] = mirror.fighters
  a.x = -0.8
  b.x = 0.8
  play(mirror, 8, { light: true }, { light: true })
  assert.equal(a.damage, FIGHTERS.reaper.moves.light.damage - 2)
  assert.equal(b.damage, a.damage)
  assert.equal(a.vx, -b.vx)

  const burst = party('ffa4', { fighters: Array(4).fill('leprechaun') })
  const [caster, left, right] = burst.fighters
  caster.x = 0
  caster.fortune = 2
  left.x = -1.5
  right.x = 1.5
  play(burst, 15, { heavy: true })
  assert.equal(left.damage, FIGHTERS.leprechaun.moves.heavy.damage + 4)
  assert.equal(right.damage, left.damage)
  assert.equal(caster.fortune, 0)
})

test('a simultaneous guard-breaking burst and normal hit respect the original block state', () => {
  const game = party('2v2', { fighters: ['krampus', 'ginger', 'santa', 'time'] })
  const [krampus, guard, santa] = game.fighters
  krampus.x = -2
  guard.x = 0
  santa.x = 1.5
  krampus.energy = 100
  play(game, 16, { ultimate: true }, { block: true })
  play(game, 5, {}, { block: true }, { light: true })
  assert.equal(guard.damage, FIGHTERS.krampus.moves.ultimate.damage)
  assert.ok(guard.vx > 0)
  assert.ok(game.events.some((event) => event.type === 'block'))
})

test('a ranged bot backs up behind a teammate before shooting, with space to brake at the deck edge', () => {
  for (const allies of [false, true]) {
    const options = {
      cpu: 'expert' as const,
      humans: 3,
      allies,
      seed: 184,
      fighters: ['santa', 'krampus', 'ginger', 'snowman'] as FighterId[],
    }
    const team = party('2v2', options)
    const ally = allies ? 2 : 1
    const bot = team.fighters[3]
    team.fighters[0].x = 0
    team.fighters[3 - ally].x = -12
    team.fighters[ally].x = 1.5
    bot.x = 2.6
    play(team, 15)
    assert.ok(bot.x > 3.4)
    for (let t = 0; t < 60 && bot.action !== 'special'; t++) team.step([])
    assert.equal(bot.action, 'special')
    assert.ok(bot.x >= 4 && bot.facing === -1)
    play(team, 70)
    assert.ok(team.fighters[0].damage > 0)
    assert.equal(team.fighters[ally].damage, 0)

    const corner = party('2v2', options)
    const edge = layoutFor(corner.stage, 4).edge
    corner.fighters[0].x = edge - 4.1
    corner.fighters[3 - ally].x = -10
    corner.fighters[ally].x = edge - 2.7
    corner.fighters[3].x = edge - 1.6
    for (let t = 0; t < 100; t++) {
      corner.step([])
      assert.ok(corner.fighters[3].x <= edge)
    }
    assert.ok(corner.fighters[0].damage > 0)
  }
})
