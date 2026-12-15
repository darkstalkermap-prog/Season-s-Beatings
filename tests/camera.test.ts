import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FightCamera } from '../src/visuals/camera'
import { Match } from '../src/sim/match'
import { STAGES, layoutFor } from '../src/sim/rules'
import type { FighterId, StageId } from '../src/types'
import { PerspectiveCamera, Vector3 } from 'three'

test('camera shows the full opening deck, both ledge tiers and split fighters at different aspect ratios', () => {
  for (const stage of Object.values(STAGES))
    for (const aspect of [1.42, 16 / 9, 2.25]) {
      const [a, b] = new Match({ fighters: ['santa', 'krampus'], stocks: 3, cpu: null }).fighters
      const framing = new FightCamera()
      const camera = new PerspectiveCamera(36, aspect, 0.1, 100)
      framing.reset(aspect, stage.edge)
      function visible(x: number, y: number) {
        camera.position.set(framing.x, framing.y + 0.18 * framing.distance, framing.distance)
        camera.lookAt(framing.x, framing.y, 0)
        camera.updateMatrixWorld()
        const p = new Vector3(x, y, 0).project(camera)
        assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1, JSON.stringify({ x, y, p, framing, aspect }))
      }
      const edge = stage.edge
      visible(-edge, 0)
      visible(edge, 0)
      for (const p of stage.platforms) {
        visible(p.left, p.y)
        visible(p.right, p.y)
      }
      for (const [x, y, x2, y2] of [
        [-4.4, 0, 4.4, 0],
        [edge - 2, 0, edge, 0],
        [-edge, 0, edge, 0],
        [-edge, 0, 4, 5.85],
        [-17, 4, 17, 2],
        [-5, 9, 5, -2],
      ]) {
        Object.assign(a, { x, y })
        Object.assign(b, { x: x2, y: y2 })
        for (let frame = 0; frame < 120; frame++) framing.update([a, b], aspect, 1 / 60)
        for (const f of [a, b]) {
          visible(f.x, f.y)
          visible(f.x, f.y + 3.29)
        }
        if (x === edge - 2) assert.ok(framing.x > 8 && framing.distance < 18)
        for (let frame = 0; frame < 120; frame++) framing.update([a, b], aspect, 1 / 60, true)
        visible(-edge, 0)
        visible(edge, 0)
        for (const p of stage.platforms) {
          visible(p.left, p.y)
          visible(p.right, p.y)
        }
        for (const f of [a, b]) {
          visible(f.x, f.y)
          visible(f.x, f.y + 3.29)
        }
      }
    }
})

const roster: FighterId[] = ['santa', 'krampus', 'cupid', 'time', 'nature', 'snowman', 'bunny', 'frost']
test('four and eight fighters stay in view through splits, launches and sudden aspect changes on every layout', () => {
  for (const stage of Object.keys(STAGES) as StageId[])
    for (const count of [4, 8]) {
      const layout = layoutFor(stage, count)
      const scale = count === 4 ? 1.5 : 2
      assert.equal(layout.edge, STAGES[stage].edge * scale)
      const fighters = new Match({
        fighters: roster.slice(0, count),
        mode: count === 4 ? 'ffa4' : '4v4',
        stage,
        stocks: 3,
        cpu: null,
      }).fighters
      const framing = new FightCamera()
      framing.reset(16 / 9, layout.edge)
      const camera = new PerspectiveCamera(36, 16 / 9, 0.1, 180)
      const point = new Vector3()
      function check(x: number, y: number, hud = false) {
        point.set(x, y, 0).project(camera)
        if (!(
          Math.abs(point.x) < 1 &&
          Math.abs(point.z) < 1 &&
          point.y < (hud ? 0.79 : 1) &&
          point.y > (hud ? -0.62 : -1)
        )) {
          assert.fail(JSON.stringify({ stage, count, x, y, point, framing, aspect: camera.aspect }))
        }
      }
      for (const wide of [false, true]) {
        for (let frame = 0; frame < 76; frame++) {
          const aspect = [16 / 9, 2.25, 1.42][Math.floor(frame / 26)]
          if (frame === 0) framing.reset(aspect)
          if (frame > 0) {
            const launch = frame === 26 || frame === 52
            for (const [i, f] of fighters.entries()) {
              const sign = i % 2 ? 1 : -1
              f.x = frame === 52 ? sign * (layout.blast.side - 0.1) : sign * (layout.edge - 0.37 * i)
              const limit = i % 3 === 0 ? layout.blast.ceiling - 0.1 : layout.blast.floor + 0.1
              f.y = launch ? limit : Math.sin(0.18 * frame + i) * 3 + 3
            }
            framing.update(fighters, aspect, 1 / 60, wide)
          }
          camera.aspect = aspect
          camera.updateProjectionMatrix()
          camera.position.set(framing.x, framing.y + 0.18 * framing.distance, framing.distance)
          camera.lookAt(framing.x, framing.y, 0)
          camera.updateMatrixWorld()
          if (!frame || wide) {
            check(-layout.edge, 0)
            check(layout.edge, 0)
            for (const [i, p] of layout.platforms.entries()) {
              const base = STAGES[stage].platforms[i]
              assert.ok(p.left === base.left * scale && p.right === base.right * scale && p.y === base.y)
              check(p.left, p.y)
              check(p.right, p.y)
            }
          }
          if (frame)
            for (const f of fighters) {
              check(f.x, f.y, true)
              check(f.x, f.y + 3.6, true)
            }
        }
      }
    }
})

test('the last surviving pair drives the camera, while eliminated and KO seats never pull on the frame', () => {
  const fighters = new Match({ fighters: roster, mode: 'ffa8', stage: 'express', stocks: 3, cpu: null })
    .fighters
  const framing = new FightCamera()
  framing.reset(16 / 9, 25)
  for (const [i, f] of fighters.entries()) {
    if (i === 4 || i === 7) Object.assign(f, { x: 14 + i, y: 0 })
    else Object.assign(f, { x: -40, y: 13, stocks: i % 2 ? 0 : 1, action: i % 2 ? 'idle' : 'ko' })
  }
  for (let i = 0; i < 180; i++) framing.update(fighters, 16 / 9, 1 / 60)
  assert.ok(framing.x > 19 && framing.distance < 17)
  const held = { ...framing }
  for (const f of fighters) f.stocks = 0
  framing.update(fighters, 16 / 9, 1 / 60)
  assert.deepEqual({ ...framing }, held)
})
