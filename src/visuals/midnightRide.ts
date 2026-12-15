import * as T from 'three'
import { Sculpt } from './sculpt'
import type { Fighter } from '../types'

const midnight = 0x24104f,
  violet = 0x6534bd,
  moon = 0x8274fa
const mist = 0x08cde0,
  light = 0x82ffe3,
  gold = 0xffac42,
  flame = 0xff5514
const { sin, cos, max } = Math

function body() {
  const m = new Sculpt()
  m.ball(violet, [0, 1, 0], [0.92, 0.335, 0.284], 0, 18)
  m.ball(midnight, [0, 0.898, 0.012], [0.643, 0.229, 0.267])
  m.ball(violet, [-0.677, 1.064, 0], [0.422, 0.372, 0.33], -0.19)
  m.ball(violet, [0.65, 1.044, 0], [0.416, 0.369, 0.336], 0.24)
  m.ball(midnight, [-0.034, 1.285, 0], [0.527, 0.093, 0.311])
  m.ball(gold, [-0.33, 1.25, 0.27], [0.22, 0.042, 0.046], -0.17)
  // Arched throat and a streaming mane, cut into separate tapering locks.
  m.tuft(
    violet,
    [
      [0.62, 0.982, 0, 0.315],
      [0.846, 1.295, 0, 0.341],
      [1.195, 1.602, 0, 0.259],
      [1.429, 1.77, 0, 0.165],
    ],
    14,
    12,
  )
  for (let i = 0; i < 5; i++) {
    const x = 0.617 + i * 0.176,
      y = 1.378 + i * 0.13
    m.tuft(i % 2 ? mist : light, [
      [x + 0.101, y, 0.126, 0.09],
      [x - 0.13, y + 0.088, 0.069, 0.128],
      [x - 0.42, y + 0.04, -0.054, 0.071],
      [x - 0.624 - 0.106 * i, y + 0.113, -0.16, 0],
    ])
  }
  m.tuft(midnight, [
    [0.53, 1.22, 0.207, 0.055],
    [0.632, 1.048, 0.333, 0.062],
    [0.865, 0.908, 0.265, 0.058],
    [0.992, 0.955, 0, 0.061],
  ])
  m.gem(gold, [0.763, 0.986, 0.32], [0.148, 0.17, 0.056])
  m.gem(mist, [0.763, 0.996, 0.347], [0.079, 0.109, 0.044])
  m.tuft(moon, [
    [0.746, 1.286, 0.282, 0.038],
    [0.961, 1.447, 0.288, 0.066],
    [1.237, 1.704, 0.254, 0],
  ])
  return m.bake()
}

function head() {
  const m = new Sculpt()
  m.ball(midnight, [0.081, 0.041, 0], [0.286, 0.25, 0.21])
  m.ball(violet, [0.249, -0.053, 0], [0.408, 0.188, 0.19], -0.59)
  m.ball(moon, [0.478, -0.226, 0], [0.199, 0.144, 0.161], -0.39)
  m.tuft(midnight, [
    [0.26, -0.239, 0.12, 0.017],
    [0.438, -0.289, 0.154, 0.023],
    [0.63, -0.292, 0.058, 0],
  ])
  m.ball(midnight, [0.546, -0.191, 0.14], [0.057, 0.036, 0.023], 0.23)
  for (const z of [-0.112, 0.112]) {
    m.tuft(violet, [
      [0.041, 0.187, z, 0.093],
      [0.035, 0.334, z, 0.074],
      [0.143, 0.489, z, 0],
    ])
    m.tuft(light, [
      [0.074, 0.248, z + 0.043, 0.036],
      [0.084, 0.331, z + 0.048, 0.042],
      [0.143, 0.489, z, 0],
    ])
  }
  m.tuft(gold, [
    [-0.117, -0.132, 0.17, 0.031],
    [0.019, 0.05, 0.218, 0.038],
    [0.096, 0.192, 0.187, 0.031],
    [0.206, 0.197, 0.086, 0.025],
  ])
  m.tuft(gold, [
    [0.321, -0.304, 0.102, 0.026],
    [0.381, -0.185, 0.171, 0.029],
    [0.488, 0.014, 0.064, 0.03],
  ])
  m.ring(gold, [0.344, -0.249, 0.147], 0.072, 0.018)
  m.tuft(midnight, [
    [0.344, -0.253, 0.15, 0.019],
    [0.035, -0.37, 0.266, 0.024],
    [-0.716, -0.359, 0.327, 0],
  ])
  m.ball(midnight, [0.215, 0.017, 0.197], [0.139, 0.068, 0.015], -0.337)
  m.ball(flame, [0.215, 0.025, 0.213], [0.127, 0.044, 0.016], -0.337)
  m.ball(0xffffa3, [0.241, 0.026, 0.226], [0.074, 0.022, 0.018], -0.337)
  m.tuft(light, [
    [-0.026, 0.186, 0.038, 0.105],
    [0.113, 0.244, 0.09, 0.082],
    [0.264, 0.153, 0.15, 0.043],
    [0.356, 0.16, 0.11, 0],
  ])
  return m.bake()
}

function tail() {
  const m = new Sculpt()
  for (let i = -1; i < 2; i++) {
    m.tuft(i === 0 ? light : mist, [
      [0, 0, 0, 0.095],
      [-0.278, 0.093 + 0.071 * i, 0, 0.147],
      [-0.756, 0.12 * i - 0.028, i * 0.09, 0.104],
      [-1.146, 0.16 * i + 0.067, 0, 0.057],
      [-1.455 - 0.19 * i, 0.216 * i + 0.039, 0, 0],
    ])
  }
  return m.bake()
}

function limbs() {
  const leg = new Sculpt()
  leg.tuft(
    violet,
    [
      [0, 0.14, 0, 0.128],
      [0, -0.064, 0, 0.152],
      [0.013, -0.253, 0, 0.093],
      [0, -0.477, 0, 0.058],
    ],
    9,
  )
  leg.ball(moon, [0, -0.455, 0], [0.088, 0.099, 0.08])
  const shin = new Sculpt()
  shin.band(midnight, [0, -0.203, 0], [0.081, 0.413, 0.071], 0.72)
  shin.band(gold, [0, -0.299, 0], [0.095, 0.045, 0.086], 0.85)
  shin.band(mist, [0.024, -0.402, 0], [0.141, 0.138, 0.116], 0.646)
  shin.band(light, [0.024, -0.489, 0], [0.148, 0.055, 0.117], 0.953)
  shin.tuft(mist, [
    [-0.041, -0.353, 0, 0.066],
    [-0.17, -0.283, 0, 0.059],
    [-0.302, -0.197, 0, 0],
  ])
  return { leg: leg.bake(), shin: shin.bake() }
}

/** Both seats share the same baked geometry, with independently posed joints.
 * Keep the saddle fixed relative to the rider while the neck, hocks and tail move. */
export function createSteeds() {
  const torso = body(),
    skull = head(),
    plume = tail()
  const { leg, shin } = limbs()
  return [0, 1].map(() => {
    const root = new T.Group()
    const mat = new T.MeshPhongMaterial({
      vertexColors: true,
      emissive: 0x150c32,
      specular: 0x644fa1,
      shininess: 15,
      transparent: true,
    })
    const mount = new T.Mesh(torso, mat)
    const face = new T.Mesh(skull, mat)
    const tail = new T.Mesh(plume, mat)
    root.add(mount)
    mount.add(face, tail)
    face.position.set(1.312, 1.716, 0)
    tail.position.set(-0.982, 1.194, 0)
    const legs = [-1, 1, -1, 1].map((dir, i) => {
      const near = i >= 2
      const thigh = new T.Mesh(leg, mat)
      const hoof = new T.Mesh(shin, mat)
      thigh.position.set(0.681 * dir, 0.997, near ? 0.181 : -0.181)
      hoof.position.y = -0.452
      thigh.add(hoof)
      mount.add(thigh)
      return { thigh, hoof, dir, phase: near ? 0 : -1.42 }
    })
    function update(f: Fighter, active: number, amount: number, reduced: boolean) {
      const cycle = active * 0.346
      const riding = reduced ? 0.52 : 1
      mat.opacity = 0.952 * amount
      root.visible = amount > 0
      root.position.set(f.x, f.y - 0.29 * (1 - amount), -0.159)
      root.scale.x = f.facing
      mount.position.y = 0.036 + 0.043 * riding * cos(cycle * 2)
      face.rotation.z = 0.33 * (1 - amount) + 0.123 * riding * sin(cycle)
      tail.rotation.z = 0.13 * riding * sin(cycle + 0.8)
      for (const { thigh, hoof, dir, phase } of legs) {
        // Front and rear legs fold in opposite directions on the return stroke.
        const t = cycle + phase
        const fold = max(0, sin(t))
        thigh.rotation.z = dir * riding * (0.86 * cos(t) + 0.33 * fold)
        hoof.rotation.z = -dir * riding * (1.45 * fold + 0.08)
      }
    }
    return { root, update }
  })
}
