import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Match } from '../src/sim/match'
import {
  FIGHTERS,
  FORTUNE,
  FROSTBITE,
  GOLD_TRAP,
  HZ,
  SPRING,
  STAGE,
  STAGES,
  TERROR,
  VOLLEY,
} from '../src/sim/rules'
import type { FighterId, Input, MatchEvent, MatchOptions, StageId } from '../src/types'

const neutral: Input = {
  left: false,
  right: false,
  jump: false,
  down: false,
  light: false,
  special: false,
  heavy: false,
  grab: false,
  dodge: false,
  block: false,
  ultimate: false,
}

function play(game: Match, frames: number, p1: Partial<Input> = {}, p2: Partial<Input> = {}) {
  const inputs: [Input, Input] = [
    { ...neutral, ...p1 },
    { ...neutral, ...p2 },
  ]
  const events: MatchEvent[] = []
  for (let i = 0; i < frames; i++) {
    game.step(inputs)
    events.push(...game.events)
  }
  return events
}

function start(options: Partial<MatchOptions> = {}) {
  return new Match({ fighters: ['santa', 'krampus'], stocks: 3, cpu: null, ...options })
}

function duel(first: FighterId = 'santa', second: FighterId = 'krampus') {
  const game = start({ fighters: [first, second] })
  game.fighters[0].x = -0.7
  game.fighters[1].x = 0.7
  return game
}

test('jump through a platform from below, land, drop through and run back across the deck', () => {
  const game = start()
  const [santa] = game.fighters
  santa.x = -8.5
  const events = play(game, 48, { jump: true })
  assert.deepEqual(
    events.map((e) => e.type),
    ['jump', 'land'],
  )
  assert.equal(santa.y, STAGE.platforms[0].y)
  assert.ok(santa.grounded)
  play(game, 30, { down: true })
  assert.equal(santa.y, 0)
  assert.equal(santa.action, 'crouch')
  play(game, 55, { right: true })
  assert.ok(santa.x > -2)
  assert.equal(santa.action, 'run')
})

test('one air jump and one rising special until landing; steering restores the ledge', () => {
  const game = start()
  const [santa] = game.fighters
  santa.x = 0
  play(game, 15, { jump: true })
  play(game, 1)
  const double = play(game, 12, { jump: true })
  assert.equal(double[0].type, 'jump')
  play(game, 1)
  assert.equal(play(game, 3, { jump: true }).length, 0)
  assert.equal(play(game, 1, { jump: true, special: true })[0].type, 'recovery')
  assert.equal(santa.recovery, false)
  play(game, 100)
  assert.ok(santa.grounded && santa.doubleJump && santa.recovery)
  santa.x = -STAGE.edge - 0.1
  santa.y = -0.4
  santa.grounded = false
  play(game, 1, { right: true })
  assert.equal(santa.y, 0)
  assert.ok(santa.grounded)
})

test('startup, one hit per swing, hit freeze and buffered follow-up', () => {
  const game = duel()
  const [santa, target] = game.fighters
  const move = FIGHTERS.santa.moves.light
  play(game, move.startup, { light: true })
  assert.equal(target.damage, 0)
  assert.equal(play(game, 1)[0].type, 'hit')
  assert.equal(target.damage, move.damage)
  const x = target.x
  play(game, 3)
  assert.equal(target.x, x)
  play(game, move.active + move.recovery - 3)
  assert.equal(target.damage, move.damage)
  play(game, 1, { heavy: true })
  assert.equal(santa.action, 'light')
  play(game, 2)
  assert.equal(santa.action, 'heavy')
  assert.equal(santa.frame, 0)
})

test('both attacks land on the same tick in a mirror match', () => {
  const game = duel('santa', 'santa')
  const [a, b] = game.fighters
  const events = play(game, 10, { light: true }, { light: true })
  assert.equal(events.filter((e) => e.type === 'hit').length, 2)
  assert.ok(a.damage > 0 && a.damage === b.damage)
  assert.equal(a.vx, -b.vx)
  assert.equal(a.vy, b.vy)
})

test('heavy launch scales with damage, while Santa has higher launch resistance', () => {
  function speed(target: FighterId, damage: number) {
    const game = duel('santa', target)
    game.fighters[1].damage = damage
    play(game, 14, { heavy: true })
    return game.fighters[1].vx
  }
  assert.ok(speed('krampus', 95) > 2 * speed('krampus', 0))
  assert.ok(speed('santa', 50) < speed('krampus', 50))
})

test('guard reduces damage and builds meter; dodge avoids damage; grabs beat guard and throw', () => {
  const guard = duel()
  const events = play(guard, 15, { light: true }, { block: true })
  const target = guard.fighters[1]
  assert.ok(events.some((e) => e.type === 'block'))
  assert.ok(target.damage > 0 && target.damage < FIGHTERS.santa.moves.light.damage)
  assert.ok(target.energy > 0)
  const dodge = duel()
  play(dodge, 12, { light: true }, { dodge: true })
  assert.equal(dodge.fighters[1].damage, 0)
  assert.ok(dodge.fighters[1].energy > 0)
  const grab = duel('krampus', 'santa')
  const victim = grab.fighters[1]
  play(grab, 9, { grab: true }, { block: true })
  assert.ok(victim.held)
  play(grab, 9, {}, { block: true })
  assert.equal(victim.damage, FIGHTERS.krampus.moves.grab.damage)
  assert.ok(!victim.held && victim.vx > 0 && victim.vy > 0)
})

test('Santa throws pooled presents with area damage, while Krampus rushes forward', () => {
  const game = start()
  const first = game.projectiles[0]
  play(game, 18, { special: true })
  assert.ok(first.active && first.vx > 0 && first.vy > 0)
  const events = play(game, 35)
  assert.equal(events.filter((e) => e.type === 'explode').length, 1)
  assert.equal(game.fighters[1].damage, FIGHTERS.santa.moves.special.damage)
  assert.equal(first.active, false)
  play(game, 12, { special: true })
  assert.ok(first === game.projectiles[0] && first.active)
  const charge = start()
  charge.fighters[0].x = 0
  play(charge, 27, {}, { special: true })
  assert.ok(charge.fighters[1].x < 2)
  assert.equal(charge.fighters[0].damage, FIGHTERS.krampus.moves.special.damage)
  assert.ok(!charge.projectiles.some((p) => p.active))
})

test('energy caps at 100 and single-hit ultimates spend it, pierce guard and strike only once', () => {
  for (const id of ['santa', 'krampus', 'frost', 'horseman', 'leprechaun'] as const) {
    const game = duel(id, id)
    const [source, target] = game.fighters
    source.energy = 99
    play(game, 1, { ultimate: true })
    assert.equal(source.action, 'idle')
    play(game, 8)
    play(game, 1, { light: true })
    const events = play(game, 29)
    assert.equal(events.filter((e) => e.type === 'ready').length, 1)
    assert.equal(source.energy, 100)
    const damage = target.damage
    play(game, 70, { ultimate: true }, { block: true })
    assert.equal(source.energy, 0)
    assert.equal(target.damage, damage + FIGHTERS[id].moves.ultimate.damage)
    assert.ok(Math.abs(source.x) <= STAGE.edge)
  }
})

test('KO costs a stock, respawn resets damage and protects until the first attack', () => {
  const game = start()
  const [santa, foe] = game.fighters
  santa.damage = 82
  const events = play(game, 164, { left: true })
  assert.ok(events.some((e) => e.type === 'ko'))
  assert.ok(events.some((e) => e.type === 'respawn'))
  assert.equal(santa.stocks, 2)
  assert.equal(santa.damage, 0)
  assert.ok(santa.invulnerable > 0)
  play(game, 30)
  foe.x = santa.x + 1.5
  play(game, 15, {}, { light: true })
  assert.equal(santa.damage, 0)
  play(game, 1, { light: true })
  assert.equal(santa.invulnerable, 0)
})

test('a high-damage smash wins and further ticks cannot change results', () => {
  const game = start({ stocks: 1 })
  game.fighters[0].x = 0
  game.fighters[1].x = 1.5
  game.fighters[1].damage = 110
  play(game, 90, { heavy: true })
  assert.equal(game.winner, 0)
  const tick = game.tick
  play(game, 60, { left: true }, { jump: true })
  assert.equal(game.tick, tick)
  assert.equal(game.fighters[1].stocks, 0)
  assert.equal(game.events.length, 0)
})

test('simultaneous last-stock ring-outs give both players a sudden-death stock at 100%', () => {
  const game = start({ stocks: 1 })
  game.fighters[0].x = -STAGE.blast.side - 1
  game.fighters[1].x = STAGE.blast.side + 1
  play(game, 60)
  assert.equal(game.winner, null)
  for (const fighter of game.fighters) {
    assert.equal(fighter.stocks, 1)
    assert.equal(fighter.damage, 100)
  }
})

test('seeded CPU reproduces command traces and all four difficulty levels can win', () => {
  for (const cpu of ['easy', 'normal', 'hard', 'expert'] as const) {
    for (const id of Object.keys(FIGHTERS) as FighterId[]) {
      const options: MatchOptions = { cpu, seed: 357, stocks: 1, fighters: [id, id] }
      const a = start(options)
      const b = start(options)
      const trace = play(a, HZ * 60)
      assert.equal(a.winner, 1)
      assert.ok(trace.some((e) => e.type === 'hit' || e.type === 'smash'))
      assert.deepEqual(trace, play(b, HZ * 60))
      assert.equal(a.tick, b.tick)
      assert.deepEqual(a.fighters, b.fighters)
    }
  }
})

test('body separation keeps grounded fighters on the upper platform at either edge', () => {
  for (const platform of STAGE.platforms) {
    for (const edge of [platform.left, platform.right]) {
      const game = start()
      for (const f of game.fighters) {
        f.x = edge
        f.y = platform.y
      }
      play(game, 1)
      const [a, b] = game.fighters
      assert.ok(a.x >= platform.left && b.x <= platform.right)
      assert.ok(Math.abs(b.x - a.x) > 1)
      play(game, 3)
      assert.ok(a.grounded && b.grounded)
    }
  }
})

test('an air dodge pauses the fall only once and an offstage jump-special can save a stock', () => {
  const game = start()
  const [santa] = game.fighters
  santa.x = -STAGE.edge - 2.2
  santa.y = -2
  santa.grounded = false
  santa.doubleJump = false
  const events = play(game, 1, { right: true, jump: true, special: true })
  assert.equal(events[0].type, 'recovery')
  play(game, 35, { right: true })
  play(game, 1, { dodge: true, right: true })
  assert.equal(santa.action, 'dodge')
  assert.equal(santa.vy, 0)
  play(game, 80)
  assert.equal(santa.stocks, 3)
  assert.ok(santa.grounded)

  santa.x = -3
  santa.y = 7
  santa.grounded = false
  play(game, 1, { dodge: true, right: true })
  play(game, 40)
  assert.ok(!santa.grounded && santa.vy < 0)
  // The ordinary dodge cooldown has expired but this fighter hasn't landed yet.
  assert.ok(!play(game, 1, { dodge: true }).some((e) => e.type === 'dodge'))
  assert.ok(santa.vy < 0)
})

test('both fighters reach the high tier from spawn, descend to the wings and jump back up', () => {
  const game = start()
  const [santa, krampus] = game.fighters
  assert.deepEqual([santa.x, krampus.x], [-4.4, 4.4])
  play(game, 24, { jump: true }, { jump: true })
  play(game, 1)
  play(game, 55, { jump: true }, { jump: true })
  assert.ok(santa.grounded && krampus.grounded)
  assert.deepEqual([santa.y, krampus.y], [5.85, 5.85])
  play(game, 6, { left: true }, { right: true })
  play(game, 1, { down: true, left: true }, { down: true, right: true })
  play(game, 25, { left: true }, { right: true })
  play(game, 12)
  assert.deepEqual([santa.y, krampus.y], [3.05, 3.05])
  play(game, 34, { jump: true, right: true }, { jump: true, left: true })
  play(game, 18)
  assert.deepEqual([santa.y, krampus.y], [5.85, 5.85])
})

test('CPU can pursue a stationary opponent on each passable ledge and drop to the deck', () => {
  for (const cpu of ['easy', 'normal', 'hard', 'expert'] as const) {
    for (const id of Object.keys(FIGHTERS) as FighterId[]) {
      for (const stage of Object.keys(STAGES) as StageId[]) {
        for (const platform of STAGES[stage].platforms) {
          const game = start({ cpu, fighters: ['santa', id], seed: 123, stage })
          const [player, bot] = game.fighters
          player.x = (platform.left + platform.right) / 2
          player.y = platform.y
          const trace = play(game, HZ * 12)
          const scenario = [id, cpu, stage, player.x, platform.left].join(' ')
          assert.ok(
            trace.some((e) => e.player === 1 && e.type === 'jump'),
            scenario,
          )
          assert.ok(
            trace.some((e) => e.player === 0 && (e.type === 'hit' || e.type === 'smash')),
            scenario,
          )
          assert.ok(bot.stocks === 3, scenario)
        }
      }
    }
  }
  const corner = start({ cpu: 'easy' })
  corner.fighters[0].x = STAGE.edge - 1
  corner.fighters[1].x = 10
  corner.fighters[1].y = 3.05
  play(corner, 30)
  assert.equal(corner.fighters[1].y, 0)
})

test('the sleigh reaches across the full deck and stops inside its edge', () => {
  const game = start()
  const [source, target] = game.fighters
  source.x = -STAGE.edge + 0.1
  target.x = STAGE.edge - 0.1
  source.energy = 100
  play(game, 90, { ultimate: true })
  assert.equal(target.damage, FIGHTERS.santa.moves.ultimate.damage)
  assert.ok(source.x > STAGE.edge - 2 && source.x < STAGE.edge)
  assert.ok(source.grounded)
})

test('stacking jumps and a recovery above the highest ledge cannot self-KO, but strong hits still launch through the ceiling', () => {
  const game = start({ stocks: 1 })
  const [a, b] = game.fighters
  a.y = 5.85
  play(game, 25, { jump: true })
  play(game, 1)
  play(game, 25, { jump: true })
  play(game, 1)
  play(game, 100, { jump: true, special: true })
  assert.equal(a.stocks, 1)
  assert.equal(game.winner, null)
  a.x = 3
  a.y = 5.85
  b.x = 4.5
  b.y = 5.85
  b.damage = 150
  const trace = play(game, 90, { grab: true })
  assert.ok(trace.some((e) => e.type === 'ko' && e.y > STAGE.blast.ceiling))
  assert.equal(game.winner, 0)
})

test('the dungeon has wings over spawn and a central ledge that catches fighters and projectiles', () => {
  const dungeon = start({ stage: 'dungeon' })
  const workshop = start()
  assert.equal(dungeon.stage, 'dungeon')
  assert.equal(workshop.stage, 'workshop')
  for (const game of [dungeon, workshop]) {
    play(game, 60, { jump: true }, { jump: true })
    const [a, b] = game.fighters
    assert.equal(a.y, game.stage === 'dungeon' ? 3.05 : 0)
    assert.equal(b.y, a.y)
    play(game, 36, { down: true }, { down: true })
    assert.equal(a.y, 0)
    a.x = 0
    play(game, 24, { jump: true })
    play(game, 1)
    play(game, 75, { jump: true })
    assert.equal(a.y, game.stage === 'dungeon' ? 5.85 : 0)
    assert.ok(a.grounded)
    Object.assign(game.projectiles[0], { active: true, owner: 0, x: 0, y: 6.3, vx: 0, vy: -2 })
    const explosion = play(game, 64).find((e) => e.type === 'explode')
    assert.equal(explosion?.y, game.stage === 'dungeon' ? 6.1 : 0.25)
  }
})

test('Spring Momentum ramps, caps and decays, and Bunny jumps higher but launches farther', () => {
  const game = start({ fighters: ['bunny', 'santa'] })
  const [bunny, santa] = game.fighters
  bunny.x = -11
  santa.x = 11
  play(game, 20, { right: true })
  assert.ok(bunny.momentum > 0 && bunny.momentum < 1)
  const early = bunny.vx
  play(game, 50, { right: true })
  assert.ok(bunny.vx > early)
  assert.equal(bunny.vx, FIGHTERS.bunny.run * (1 + SPRING.bonus))
  assert.equal(bunny.momentum, 1)
  play(game, 22)
  assert.equal(bunny.momentum, 0)
  play(game, 28, { jump: true }, { jump: true })
  assert.ok(bunny.y > santa.y)
  const fragile = duel('krampus', 'bunny'),
    heavy = duel('krampus', 'santa')
  play(fragile, 15, { heavy: true })
  play(heavy, 15, { heavy: true })
  assert.ok(fragile.fighters[1].vx > heavy.fighters[1].vx)
})

test('Egg Toss lobs into an explosion, Ice Shard travels flat and can be ducked', () => {
  for (const id of ['bunny', 'frost'] as const) {
    const game = start({ fighters: [id, 'santa'] })
    play(game, 14, { special: true })
    const shot = game.projectiles[0]
    assert.ok(shot.active)
    assert.equal(shot.kind, id === 'bunny' ? 'egg' : 'shard')
    assert.equal(shot.vy === 0, id === 'frost')
    const events = play(game, 55)
    assert.equal(events.filter((e) => e.type === 'explode' && e.player === 0).length, 1)
    assert.equal(game.fighters[1].damage, FIGHTERS[id].moves.special.damage)
    assert.equal(shot.active, false)
  }
  const crouch = start({ fighters: ['frost', 'santa'] })
  play(crouch, 110, { special: true }, { down: true })
  assert.equal(crouch.fighters[1].damage, 0)
  assert.ok(!crouch.projectiles.some((p) => p.active))
})

test('two Eggpocalypse volleys coexist, while a close volley pierces guard and allows a dodge between hits', () => {
  const mirror = start({ fighters: ['bunny', 'bunny'] })
  const [a, b] = mirror.fighters
  a.x = -12
  b.x = 12
  a.energy = b.energy = 100
  play(mirror, 45, { ultimate: true }, { ultimate: true })
  const eggs = mirror.projectiles.filter((p) => p.active)
  assert.equal(eggs.length, 2 * VOLLEY.lifts.length)
  assert.ok(eggs.every((p) => p.kind === 'egg' && p.action === 'ultimate'))
  assert.equal(a.energy + b.energy, 0)
  play(mirror, 135)
  assert.ok(eggs.every((p) => !p.active))
  const direct = duel('bunny'),
    dodge = duel('bunny')
  direct.fighters[0].energy = dodge.fighters[0].energy = 100
  const events = play(direct, 80, { ultimate: true }, { block: true })
  assert.equal(events.filter((e) => e.type === 'explode').length, 5)
  assert.equal(direct.fighters[1].damage, FIGHTERS.bunny.moves.ultimate.damage * 5)
  play(dodge, 14, { ultimate: true })
  play(dodge, 70, {}, { dodge: true })
  assert.ok(dodge.fighters[1].damage > 0 && dodge.fighters[1].damage < direct.fighters[1].damage)
})

test('Frostbite requires two recent unguarded ice hits, slows once without refreshing and grants immunity', () => {
  const game = duel('frost', 'santa')
  const [jack, target] = game.fighters
  function strike(block = false) {
    jack.x = -0.7
    target.x = 0.7
    play(game, 1, { light: true }, { block })
    play(game, 26, {}, { block })
  }
  strike(true)
  strike()
  assert.equal(target.slow, 0)
  play(game, FROSTBITE.window)
  strike()
  assert.equal(target.slow, 0)
  strike()
  assert.ok(target.slow > 0)
  const slow = target.slow
  strike()
  assert.ok(target.slow < slow)
  play(game, 10, {}, { right: true })
  assert.equal(target.vx, FIGHTERS.santa.run * FROSTBITE.speed)
  play(game, target.slow)
  assert.equal(target.frostImmune, FROSTBITE.immunity)
  strike()
  strike()
  assert.equal(target.slow, 0)
  play(game, target.frostImmune)
  strike()
  strike()
  assert.ok(target.slow > 0)
})

test('Absolute Zero reaches vertically across a platform, respects its boundary and can be dodged', () => {
  const game = start({ fighters: ['frost', 'bunny'], stage: 'dungeon' })
  const [a, b] = game.fighters
  a.x = b.x = 0
  b.y = 5.85
  a.energy = 100
  play(game, 22, { ultimate: true })
  assert.equal(b.slow, FROSTBITE.slow)
  assert.equal(b.damage, FIGHTERS.frost.moves.ultimate.damage)
  const far = start({ fighters: ['frost', 'krampus'] })
  far.fighters[0].energy = 100
  play(far, 58, { ultimate: true })
  assert.equal(far.fighters[1].damage, 0)
  const evade = duel('frost')
  evade.fighters[0].energy = 100
  play(evade, 18, { ultimate: true })
  play(evade, 40, {}, { dodge: true })
  assert.equal(evade.fighters[1].damage, 0)
  assert.equal(evade.fighters[1].slow, 0)
})

test('Frozen Kingdom has five reachable ledges and Wonderland has two broad mushroom platforms', () => {
  for (const stage of ['kingdom', 'wonderland'] as const) {
    assert.equal(STAGES[stage].platforms.length, stage === 'kingdom' ? 5 : 2)
    for (const platform of STAGES[stage].platforms) {
      const game = start({ stage })
      const [player, foe] = game.fighters
      player.x = (platform.left + platform.right) / 2
      foe.x = player.x < 0 ? 11 : -11
      play(game, 24, { jump: true })
      play(game, 1)
      play(game, 65, { jump: platform.y > 4 })
      assert.ok(player.grounded)
      assert.equal(player.y, platform.y)
      play(game, 52, { down: true })
      assert.equal(player.y, 0)
    }
  }
})

test('Flaming Pumpkin travels in an arc, Gold Coin Barrage fires three staggered shots', () => {
  for (const id of ['horseman', 'leprechaun'] as const) {
    const game = start({ stage: 'kingdom', fighters: [id, 'bunny'] })
    play(game, 19, { special: true })
    const active = game.projectiles.filter((p) => p.active)
    const count = id === 'horseman' ? 1 : 3
    assert.equal(active.length, count)
    assert.ok(
      active.every((p) => p.kind === (id === 'horseman' ? 'pumpkin' : 'coin') && p.action === 'special'),
    )
    assert.ok(active[count - 1].vy > 0)
    const trace = play(game, 55)
    assert.equal(trace.filter((e) => e.type === 'explode').length, count)
    assert.equal(game.fighters[1].damage, count * FIGHTERS[id].moves.special.damage)
    assert.ok(active.every((p) => !p.active))
    assert.equal(game.fighters[0].terror, 0)
  }
})

test('Midnight Terror rewards clean long-range slashes, improves launch and movement, then expires', () => {
  const game = duel('horseman', 'krampus')
  const [a, b] = game.fighters
  const speeds: number[] = []
  for (let i = 0; i < 5; i++) {
    a.x = -1.45
    b.x = 1.45
    b.damage = 0
    play(game, 7, { light: true }, { block: i === 0 })
    assert.equal(a.terror, Math.min(i, TERROR.max))
    if (i > 0) {
      assert.equal(b.damage, FIGHTERS.horseman.moves.light.damage)
      speeds.push(b.vx)
    }
    play(game, 36)
  }
  assert.ok(speeds[0] < speeds[1] && speeds[1] < speeds[2])
  assert.equal(speeds[2], speeds[3])
  play(game, 10, { left: true })
  assert.ok(-a.vx > FIGHTERS.horseman.run)
  play(game, TERROR.duration)
  assert.equal(a.terror, 0)
})

test('Midnight Charge lunges on heavy and Midnight Ride crosses the stage without going over the edge', () => {
  const heavy = start({ fighters: ['horseman', 'krampus'] })
  heavy.fighters[0].x = 0
  play(heavy, 24, { heavy: true })
  assert.ok(heavy.fighters[0].x > 1.5)
  assert.equal(heavy.fighters[1].damage, FIGHTERS.horseman.moves.heavy.damage)
  const ride = start({ fighters: ['horseman', 'krampus'] })
  const [a, b] = ride.fighters
  a.x = -STAGE.edge + 0.05
  b.x = STAGE.edge - 0.05
  a.energy = 100
  play(ride, 80, { ultimate: true })
  assert.ok(a.x > STAGE.edge - 2 && a.x < STAGE.edge)
  assert.equal(a.stocks, 3)
  assert.equal(b.damage, FIGHTERS.horseman.moves.ultimate.damage)
})

test('Lucky Escape blinks through attacks, saving up to three bonuses for a clean Emerald Blast', () => {
  const game = duel('leprechaun', 'santa')
  const [a, b] = game.fighters
  for (let i = 0; i < 5; i++) {
    a.x = -0.7
    b.x = 0.7
    play(game, FORTUNE.blinkFrame, { dodge: true }, { light: i > 0 })
    assert.equal(a.x, -0.7)
    play(game, 1)
    assert.ok(a.x > b.x)
    play(game, 37)
    assert.equal(a.damage, 0)
    assert.equal(a.fortune, Math.min(i, FORTUNE.max))
  }
  a.x = -0.7
  play(game, 40, { heavy: true }, { block: true })
  assert.equal(a.fortune, FORTUNE.max)
  const before = b.damage
  play(game, 1)
  play(game, 14, { heavy: true })
  assert.equal(a.fortune, 0)
  assert.equal(b.damage - before, FIGHTERS.leprechaun.moves.heavy.damage + FORTUNE.damage * FORTUNE.max)
})

test('Fool’s Fortune telegraphs three distinct in-bounds traps even at a cliff and fires only once', () => {
  const game = start({ stage: 'kingdom', fighters: ['leprechaun', 'horseman'] })
  const [a, b] = game.fighters
  a.energy = 100
  b.x = STAGE.edge - 0.1
  play(game, 10, { ultimate: true })
  const traps = game.projectiles.filter((p) => p.active)
  assert.equal(new Set(traps.map((p) => p.x)).size, 3)
  assert.ok(
    traps.every(
      (p) =>
        p.kind === 'coin' &&
        p.action === 'ultimate' &&
        p.arming === GOLD_TRAP.arming &&
        Math.abs(p.x) <= STAGE.edge,
    ),
  )
  play(game, GOLD_TRAP.arming - 1)
  assert.equal(b.damage, 0)
  const restored = start({ stage: 'kingdom' })
  restored.copyFrom(game)
  const events = play(game, 1)
  assert.equal(events.filter((e) => e.type === 'explode').length, 1)
  assert.equal(b.damage, FIGHTERS.leprechaun.moves.ultimate.damage)
  assert.ok(traps.every((p) => !p.active))
  play(restored, 1)
  assert.equal(game.checksum(), restored.checksum())
})

test('a timed dodge disarms the whole trap field, and jumping over it lets it expire', () => {
  const evade = start({ fighters: ['leprechaun', 'horseman'] })
  evade.fighters[0].energy = 100
  play(evade, 23, { ultimate: true })
  play(evade, 7, {}, { dodge: true })
  assert.equal(evade.fighters[1].damage, 0)
  assert.ok(evade.fighters[1].energy > 0)
  assert.ok(!evade.projectiles.some((p) => p.active))
  const jump = start({ fighters: ['leprechaun', 'horseman'] })
  jump.fighters[0].energy = 100
  play(jump, 10, { ultimate: true })
  const events = play(jump, GOLD_TRAP.arming + GOLD_TRAP.lifetime + 1, {}, { jump: true, left: true })
  assert.ok(!events.some((e) => e.type === 'explode'))
  assert.ok(!jump.projectiles.some((p) => p.active))
  assert.equal(jump.fighters[1].damage, 0)
})

test('all eight new fighters can land their specials and spend a full ultimate through guard', () => {
  for (const id of [
    'cupid',
    'time',
    'ginger',
    'reaper',
    'nature',
    'turkey',
    'snowman',
    'nutcracker',
  ] as const) {
    const special = duel(id)
    const move = FIGHTERS[id].moves.special
    const trace = play(special, 50, { special: true })
    assert.equal(special.fighters[1].damage, move.damage, id)
    assert.equal(
      trace.filter((e) => e.type === 'explode').length,
      ['cupid', 'nature', 'snowman', 'nutcracker'].includes(id) ? 1 : 0,
      id,
    )
    const ultimate = duel(id)
    const [source, victim] = ultimate.fighters
    source.energy = 100
    const events = play(ultimate, 85, { ultimate: true }, { block: true })
    const hits = id === 'cupid' || id === 'snowman' ? VOLLEY.lifts.length : 1
    assert.equal(victim.damage, FIGHTERS[id].moves.ultimate.damage * hits, id)
    assert.equal(events.filter((e) => e.type === 'ultimate').length, 1, id)
    assert.equal(source.energy, 0, id)
  }
})

test('Cupid can jump a third time and Turkey glides by holding jump without spending another jump', () => {
  const game = start({ fighters: ['cupid', 'turkey'] })
  const [cupid, turkey] = game.fighters
  let jumps = 0
  for (let n = 0; n < 4; n++) {
    const events = play(game, 9, { jump: true }, { jump: true })
    jumps += events.filter((e) => e.type === 'jump' && e.player === 0).length
    play(game, 1, {}, { jump: true })
  }
  assert.equal(jumps, 3)
  assert.ok(!cupid.doubleJump)
  assert.equal(turkey.vy, -4)
  assert.ok(turkey.doubleJump)
  play(game, 1)
  assert.ok(turkey.vy < -4)
  play(game, 130)
  assert.ok(cupid.grounded && cupid.doubleJump)
})

test('Pendulum and Snowball apply slow once through the shared immunity window and never through guard', () => {
  for (const id of ['time', 'snowman'] as const) {
    const blocked = duel(id)
    play(blocked, 20, { special: true }, { block: true })
    assert.equal(blocked.fighters[1].slow, 0)
    const direct = duel(id)
    play(direct, 20, { special: true })
    const target = direct.fighters[1]
    assert.ok(target.slow)
    play(direct, target.slow)
    assert.equal(target.frostImmune, FROSTBITE.immunity)
    direct.fighters[0].x = target.x - 1.4
    play(direct, 25, { special: true })
    assert.equal(target.slow, 0)
    assert.equal(target.damage, 2 * FIGHTERS[id].moves.special.damage)
  }
})

test('Father Time can dodge again sooner while Gingerbread guards without chip damage', () => {
  const dodges = start({ fighters: ['time', 'ginger'] })
  play(dodges, 28, { dodge: true }, { dodge: true })
  play(dodges, 1)
  play(dodges, 1, { dodge: true }, { dodge: true })
  assert.equal(dodges.fighters[0].action, 'dodge')
  assert.notEqual(dodges.fighters[1].action, 'dodge')
  const guard = duel('nutcracker', 'ginger')
  play(guard, 25, { heavy: true }, { block: true })
  const [source, target] = guard.fighters
  assert.equal(target.damage, 0)
  assert.ok(target.energy)
  assert.equal(source.energy, 0)
  const direct = duel('nutcracker')
  play(direct, 25, { heavy: true })
  assert.equal(direct.fighters[0].energy, FIGHTERS.nutcracker.moves.heavy.damage + 12)
})

test('Reaper drains clean hits while Mother Nature regenerates only during a break in combat', () => {
  const game = duel('reaper', 'nature')
  const [source, target] = game.fighters
  source.damage = 8
  target.damage = 10
  play(game, 16, { special: true }, { block: true })
  assert.equal(source.damage, 8)
  play(game, 45)
  source.x = target.x - 1.4
  play(game, 15, { light: true })
  assert.equal(source.damage, 6)
  target.damage = 30
  play(game, HZ - 1)
  assert.equal(target.damage, 30)
  play(game, 35)
  assert.equal(target.damage, 29)
  play(game, HZ, {}, { light: true })
  assert.equal(target.damage, 29)
})
