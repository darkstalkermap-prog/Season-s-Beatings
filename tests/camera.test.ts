import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FightCamera } from '../src/visuals/camera'
import { Match } from '../src/sim/match'
import { STAGES } from '../src/sim/rules'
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
        for (let frame = 0; frame < 120; frame++) framing.update(a, b, aspect, 1 / 60)
        for (const f of [a, b]) {
          visible(f.x, f.y)
          visible(f.x, f.y + 3.29)
        }
        if (x === edge - 2) assert.ok(framing.x > 8 && framing.distance < 18)
        for (let frame = 0; frame < 120; frame++) framing.update(a, b, aspect, 1 / 60, true)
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
