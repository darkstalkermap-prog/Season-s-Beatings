import { Group } from 'three'
import { STAGES } from '../sim/rules'
import {
  Batch,
  HolidaySet,
  sides,
  pumpkin,
  heart,
  clover,
  blossom,
  beam,
  snow,
  iron,
  gold,
  bronze,
} from './holidaySet'

function crest(set: HolidaySet, x: number, y: number, z: number, r: number) {
  const b = set.solid
  switch (set.id) {
    case 'hollow':
      pumpkin(b, x, y, z, r * 0.83, true)
      break
    case 'cemetery':
      b.disc(0x442b61, x, y, z, r, 0.18)
      b.ring(0x82d3c3, x, y, z + 0.12, r * 0.88, 0.083 * r)
      b.disc(0xcbecd8, x, y + 0.12 * r, z + 0.2, 0.56 * r, 0.12)
      for (const s of sides) b.disc(iron, x + 0.23 * r * s, y + 0.05 * r, z + 0.3, 0.154 * r, 0.09)
      for (let i = -1; i <= 1; i++)
        b.box(0xb7dbda, x + i * 0.24 * r, y - 0.38 * r, z + 0.21, 0.18 * r, 0.39 * r, 0.14)
      break
    case 'tavern':
      b.disc(gold, x, y, z, r, 0.16)
      b.ring(bronze, x, y, z + 0.12, 0.826 * r, 0.08 * r)
      clover(b, x, y, z + 0.18, r * 0.61, 0x09764c)
      break
    case 'palace':
      for (const s of sides)
        for (let i = 0; i < 3; i++) {
          const xx = x + s * (1.28 - i * 0.18) * r
          b.box(snow, xx, y + (0.29 - i * 0.31) * r, z, 1.29 * r, 0.32 * r, 0.106, 0.21 * s)
          b.disc(snow, xx + s * 0.63 * r, y + (0.43 - i * 0.31) * r, z, 0.166 * r, 0.109)
        }
      heart(b, x, y - 0.12 * r, z + 0.11, r, gold)
      heart(b, x, y - 0.07 * r, z + 0.26, r * 0.77, 0xf51b60)
      break
    case 'city':
      b.disc(iron, x, y, z, r, 0.18)
      b.ring(gold, x, y, z + 0.11, 0.93 * r, 0.05 * r)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        b.box(
          gold,
          x + r * 0.76 * Math.sin(a),
          y + r * 0.76 * Math.cos(a),
          z + 0.09,
          r * 0.066,
          r * 0.151,
          0.07,
          -a,
        )
      }
      b.box(snow, x, y + r * 0.28, z + 0.16, 0.072 * r, 0.64 * r, 0.08)
      b.box(snow, x - 0.14 * r, y + 0.144 * r, z + 0.18, 0.089 * r, 0.47 * r, 0.08, 0.78)
      b.disc(gold, x, y, z + 0.25, 0.109 * r, 0.071)
      break
    case 'village':
      b.disc(0xd67a3e, x, y, z, r, 0.28)
      b.ring(0x9e3f1c, x, y, z + 0.142, r * 0.91, r * 0.07)
      for (const s of sides) b.disc(0x42212f, x + s * 0.348 * r, y + 0.23 * r, z + 0.21, 0.125 * r, 0.12)
      for (let j = -3; j <= 3; j++)
        b.disc(snow, x + j * 0.138 * r, y + (0.026 * j * j - 0.41) * r, z + 0.218, 0.085 * r, 0.12)
      break
    case 'grove':
      blossom(b, x, y, z, r, 0xff7b73)
      break
    case 'feast':
      for (const s of sides) {
        b.cone(0xdc6f1d, x + s * r, y, z, 0.36 * r, 1.72 * r, -1.06 * s)
        b.cone(0xfbd94b, x + s * r, y - 0.29 * r, z, 0.26 * r, 1.33 * r, -1.59 * s)
      }
      pumpkin(b, x, y, z + 0.18, r * 0.83)
      break
    case 'mountain':
      b.disc(0x175186, x, y, z, r, 0.19)
      b.ring(0x97e3fc, x, y, z + 0.125, r * 0.91, r * 0.079)
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3
        b.box(
          snow,
          x + 0.38 * r * Math.sin(a),
          y + 0.38 * r * Math.cos(a),
          z + 0.14,
          0.099 * r,
          0.74 * r,
          0.077,
          -a,
        )
        b.box(
          snow,
          x + 0.64 * r * Math.sin(a),
          y + 0.64 * r * Math.cos(a),
          z + 0.16,
          0.174 * r,
          0.174 * r,
          0.077,
          -a + 0.79,
        )
      }
      b.disc(snow, x, y, z + 0.22, 0.223 * r, 0.09)
      break
    case 'express':
      b.disc(0x7d1724, x, y, z, r, 0.24)
      b.ring(gold, x, y, z + 0.17, r * 0.895, r * 0.089)
      b.star(gold, x, y, z + 0.23, 0.723 * r)
      break
  }
}

function trainWheels(set: HolidaySet) {
  const frame = new Group()
  frame.userData.wheels = true
  set.root.add(frame)
  const rail = new Batch()
  rail.box(bronze, 0, -3.81, -0.46, 24.99, 0.16, 2.26)
  frame.add(set.object(rail, 0, 0, 0))
  for (const s of sides) {
    const wheels: ReturnType<HolidaySet['object']>[] = []
    for (let j = 0; j < 3; j++) {
      const x = s * (6.04 + 2.28 * j),
        body = new Batch()
      body.disc(iron, 0, 0, -0.49, 1.13, 0.81)
      body.disc(0xac202c, 0, 0, 0, 1.02, 0.14)
      body.ring(gold, 0, 0, 0.11, 0.968, 0.048)
      for (let k = 0; k < 6; k++) body.box(iron, 0, 0, 0.107, 1.69, 0.123, 0.1, (k * Math.PI) / 6)
      body.disc(gold, 0, 0, 0.19, 0.22, 0.1)
      wheels.push(set.object(body, x, -2.68, 0.67))
    }
    frame.add(...wheels)
    const link = new Batch()
    link.box(0xbac4cb, 0, 0, 0, 4.61, 0.215, 0.21)
    for (const q of [-1, 0, 1]) link.disc(bronze, q * 2.28, 0, 0.15, 0.18, 0.19)
    const rod = set.object(link, s * 8.32, -2.68, 0.96)
    frame.add(rod)
    set.motion.push((t) => {
      const a = t * 3.37
      for (const wheel of wheels) wheel.rotation.z = a
      rod.position.x = s * 8.32 + 0.54 * Math.cos(a)
      rod.position.y = -2.68 + 0.54 * Math.sin(a)
    })
  }
}

function supports(set: HolidaySet) {
  const b = set.solid,
    id = set.id
  const [, wall, trim] = set.theme
  if (id === 'express') {
    trainWheels(set)
    b.box(iron, 0, -2.11, -0.34, 24.03, 0.74, 1.96)
    return
  }
  const stone = id === 'palace' || id === 'cemetery' || id === 'city'
  const vines = id === 'grove'
  for (let i = -2; i <= 2; i++) {
    const x = 5.97 * i
    if (vines) {
      b.barrel(0x65311c, x, -5.34, -0.63, 0.66, 9, i % 2 === 0 ? 0.16 : -0.16)
      for (const s of sides) b.barrel(0x70351f, x + s * 1.18, -2.83, -0.69, 0.32, 4.3, -s * 0.81)
    } else {
      b.box(wall, x, -14, -0.81, 1, 25, 1.82)
      for (const y of [-2.05, -2.42, -5.65]) b.box(trim, x, y, -0.81, 1.21, 0.19, 2.04)
      b.box(trim, x, -12.5, 0.13, 0.138, 21.34, 0.097)
    }
    if (i === 2) continue
    if (stone) {
      b.ring(wall, x + 2.985, -4.86, -0.73, 2.99, 0.491, Math.PI)
      b.ring(trim, x + 2.985, -4.86, -0.21, 2.88, 0.136, Math.PI)
    } else if (!vines) {
      for (const s of sides) beam(b, wall, x + 2.985, -4.8, x + 2.985 + s * 2.8, -1.74, -0.34, 0.41, 0.66)
    }
  }
}

export function deck(set: HolidaySet) {
  const b = set.solid,
    id = set.id
  const [surface, wall, trim, light] = set.theme
  const { edge, platforms } = STAGES[id]
  const width = 2 * edge
  const soft = ['grove', 'village', 'mountain', 'express'].includes(id)
  const boards = ['feast', 'hollow', 'tavern'].includes(id)
  supports(set)
  b.box(iron, 0, -0.98, -0.36, width - 0.08, 1.64, 3.03)
  b.box(wall, 0, -1, -0.36, width, 0.93, 3.1)
  b.box(trim, 0, -1.59, -0.36, width + 0.066, 0.176, 3.214)
  b.box(trim, 0, -0.391, -0.36, width + 0.082, 0.17, 3.237)
  b.box(light, 0, -0.529, -0.36, width + 0.021, 0.065, 3.171, 0, false)
  const panels = boards ? 22 : 1
  for (let i = 0; i < panels; i++)
    b.box(surface, -edge + ((i + 0.5) * width) / panels, -0.147, -0.36, width / panels - 0.018, 0.294, 3.2)
  if (soft)
    for (let i = -34; i <= 34; i++) {
      const x = i * 0.359
      b.ball(surface, x, -0.193, 1.184, 0.311, 0.12 + 0.108 * set.random(), 0.173)
      if (id === 'mountain' && i % 2 === 0)
        b.cone(0x81ccff, x, -0.472, 1.318, 0.099, 0.38 + 0.59 * set.random(), Math.PI)
      if (id === 'village' && i % 2 === 0)
        b.ball([0xff478e, 0x56ead2, 0xffd148][Math.abs(i) % 3], x, -0.42, 1.35, 0.122)
    }
  if (id === 'feast') {
    // Woven gingham cloth finished with a tasseled edge.
    for (let i = -24; i <= 24; i++) {
      const x = i * 0.505
      for (let j = 0; j < 3; j++)
        b.box(
          i % 2 === 0 ? (j % 2 ? 0xf0a674 : 0xffead0) : j % 2 ? wall : 0xf0a674,
          x,
          -0.625 - 0.361 * j,
          1.273,
          0.505,
          0.361,
          0.14,
        )
      b.cone(i % 2 ? gold : surface, x, -1.75, 1.249, 0.116, 0.392, Math.PI)
    }
  } else if (id === 'grove') {
    for (let i = -24; i <= 24; i++) {
      const x = i * 0.501
      b.ball(i % 2 ? 0x28824a : 0x7dbb38, x, -0.593, 1.281, 0.45, 0.365, 0.194)
      b.cone(0x257a4f, x, -1.017, 1.349, 0.217, 0.71 + 0.64 * set.random(), Math.PI + 0.21 * Math.sin(i))
      if (i % 3 === 0) blossom(b, x, -0.697, 1.548, 0.291, [0xff7770, 0xffde85, snow][Math.abs(i / 3) % 3])
    }
  } else {
    for (let i = -14; i <= 14; i++) {
      const x = i * 0.821
      if (id === 'hollow' || id === 'mountain') {
        b.box(0x472938, x, -1, 1.264, 0.74, 0.885, 0.154)
        for (const y of [-0.67, -1.34]) b.disc(trim, x, y, 1.372, 0.078, 0.113)
      } else if (id === 'city') {
        b.box(trim, x, -1, 1.265, 0.082, 0.923, 0.111, 0.41)
        b.box(trim, x, -1, 1.265, 0.082, 0.923, 0.111, -0.41)
      } else if (id === 'express') {
        b.box(bronze, x, -1, 1.221, 0.047, 0.876, 0.094)
        for (const y of [-0.711, -1.28]) b.disc(gold, x, y, 1.264, 0.064, 0.079)
      } else {
        b.box(trim, x, -1, 1.28, 0.51, 0.51, 0.14, Math.PI / 4)
        b.box(wall, x, -1, 1.374, 0.371, 0.371, 0.15, Math.PI / 4)
      }
      if (id !== 'express' || i % 2 === 0) set.light(x, -1, 1.48, 0.102, light, 7.9)
    }
  }
  crest(set, 0, -1.33, 1.85, 0.981)
  for (const s of sides) crest(set, s * 11.82, -1.29, 1.72, 0.605)
  for (const { left, right, y } of platforms) {
    const w = right - left,
      x = (left + right) / 2
    b.box(iron, x, y - 0.28, -0.97, w, 0.285, 1.57)
    b.box(wall, x, y - 0.22, -0.97, w + 0.047, 0.226, 1.622)
    b.box(surface, x, y - 0.093, -0.97, w + 0.05, 0.186, 1.68)
    b.box(light, x, y - 0.282, -0.97, w + 0.034, 0.074, 1.699, 0, false)
    for (const s of sides) {
      const xx = x + s * (w / 2 - 0.137)
      b.disc(trim, xx, y - 0.219, -0.113, 0.172, 0.14)
      set.light(xx, y - 0.221, -0.015, 0.093, light, 7.4)
    }
    if (soft)
      for (let j = 0; j < Math.floor(w * 2); j++) {
        const xx = left + ((j + 0.5) * w) / Math.floor(w * 2)
        b.ball(surface, xx, y - 0.111, -0.139, 0.286, 0.086, 0.091)
      }
    if (id === 'palace') heart(b, x, y - 0.283, -0.072, 0.229, 0xff3c7b)
    if (id === 'tavern') clover(b, x, y - 0.214, -0.081, 0.228, 0x21da64)
    if (id === 'grove') blossom(b, x, y - 0.246, -0.081, 0.232, 0xff8d7a)
    if (id === 'city' || id === 'express') b.star(gold, x, y - 0.243, -0.114, 0.22)
  }
}
