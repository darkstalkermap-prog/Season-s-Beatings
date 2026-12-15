import * as T from 'three'
import { STAGE } from '../sim/rules'
import { WorkshopMesh as Batch } from './workshopMesh'
import { workshopSky } from './workshopSky'

const gold = 0xffb638,
  brass = 0xc77227,
  iron = 0x291a2e,
  spruce = 0x0f5b50
const berries = 0xe4263a,
  snow = 0xe9fbff
const lamps = [0xff6845, 0xffd35a, 0x69efaf, 0x66c8ff, 0xff5178, 0xffc845]

function bulb(stage: Batch, glow: Batch, x: number, y: number, z: number, r: number, color: number) {
  stage.ball(color, x, y, z, r, r * 1.23, r, false)
  glow.glow(color, x, y, z + r * 1.1, r * 11)
}

function wreath(stage: Batch, glow: Batch, x: number, y: number, z: number, radius: number) {
  stage.ring(0x073932, x, y, z, radius, 0.25 * radius)
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    const xx = x + radius * Math.cos(a),
      yy = y + radius * Math.sin(a)
    stage.cone(i % 2 ? spruce : 0x14744f, xx, yy, z + 0.09, radius * 0.28, radius * 0.8, a - 0.3)
    if (i % 2) bulb(stage, glow, xx, yy, z + radius * 0.35, radius * 0.085, i % 3 ? 0xffcc44 : berries)
  }
  stage.disc(0x78263a, x, y, z - 0.09, radius, 0.3)
  stage.ring(gold, x, y, z + 0.15, radius * 0.72, 0.05)
  for (const s of [-1, 1]) {
    stage.cone(berries, x + s * 0.3, y + 0.96 * radius, z + 0.44, 0.32, 0.68, s * 1.87)
    stage.box(0xb51a26, x + s * 0.17, y + 0.76 * radius, z + 0.41, 0.24, 0.51, 0.12, s * 0.4)
  }
  stage.ball(gold, x, y + 0.9 * radius, z + 0.6, 0.19)
  if (x !== 0) {
    stage.star(gold, x, y, z + 0.35, radius * 0.56)
    glow.glow(0xffb845, x, y, z + 0.65, radius * 1.7)
  } else {
    // The wreath behind the timer doubles as the workshop clock.
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      stage.box(gold, -0.68 * Math.sin(a), y + 0.68 * Math.cos(a), z + 0.17, 0.065, 0.15, 0.08, a)
    }
    stage.box(gold, 0.15, y + 0.15, z + 0.21, 0.06, 0.45, 0.08, -0.785)
    stage.box(gold, 0, y + 0.25, z + 0.25, 0.07, 0.55, 0.08)
    stage.disc(gold, 0, y, z + 0.34, 0.09, 0.12)
  }
}

function swag(
  stage: Batch,
  glow: Batch,
  x: number,
  y: number,
  z: number,
  width: number,
  sag: number,
  r: number,
) {
  const count = Math.round(width / (2.6 * r))
  for (let i = 0; i <= count; i++) {
    const k = i / count - 0.5
    const xx = x + k * width,
      yy = y + (4 * k * k - 1) * sag
    const a = Math.atan2(8 * k * sag, width)
    stage.box(0x143332, xx, yy, z, r * 4, r * 1.75, r * 1.55, a)
    stage.cone(spruce, xx, yy, z + r * 0.8, r * 1.3, 4 * r, a + 1.3)
    stage.cone(0x23714a, xx, yy + r * 0.65, z + r * 0.9, r * 0.7, 4 * r, a - 1.1)
    stage.barrel(iron, xx, yy - r, z + r, r * 0.3, r)
    bulb(stage, glow, xx, yy - r * 1.8, z + r * 1.8, r * 0.62, lamps[i % lamps.length])
  }
}

function gift(stage: Batch, x: number, y: number, z: number, size: number, color: number, bow: number) {
  const r = size
  stage.box(color, x, y + r * 0.44, z, r, r * 0.88, r)
  stage.box(iron, x, y + r * 0.76, z, r * 1.02, r * 0.05, r * 1.02)
  stage.box(color, x, y + r * 0.85, z, r * 1.1, r * 0.16, r * 1.1)
  stage.box(bow, x, y + r * 0.48, z, r * 0.18, r * 0.96, r * 1.12)
  stage.box(bow, x, y + r * 0.48, z, r * 1.11, r * 0.95, r * 0.18)
  for (const s of [-1, 1]) stage.cone(bow, x + s * r * 0.14, y + r * 1.04, z, r * 0.123, r * 0.38, s * 1.95)
}

function tree(stage: Batch, glow: Batch, x: number, y: number, z: number) {
  stage.barrel(iron, x, y + 1, z, 0.42, 2)
  for (let tier = 0; tier < 5; tier++) {
    const r = 2.32 - tier * 0.35,
      h = y + tier * 1.16
    stage.cone(tier % 2 ? 0x10564b : 0x106054, x, h + 2.42, z, r, 2.7)
    stage.cone(0x10334a, x, h + 2.22, z, r * 0.9, 2.6)
    const count = 14 - tier * 2
    for (let j = 0; j <= count; j++) {
      const a = (j * Math.PI) / count
      const drape = 0.25 * Math.sin(a * 3)
      const px = x + Math.cos(a) * r * 0.86,
        pz = z + Math.sin(a) * r * 0.86
      bulb(stage, glow, px, h + 1.68 - drape, pz, 0.06, lamps[(j + tier) % 6])
      if (j % 5 === 1) stage.ball(j % 2 ? gold : berries, px, h + 1.95, pz, 0.17)
    }
  }
  stage.star(gold, x, y + 8.63, z, 0.68)
  glow.glow(0xffb43f, x, y + 8.64, z + 0.3, 3.7)
}

function nutcracker(stage: Batch, x: number, y: number, z: number, coat: number) {
  stage.barrel(brass, x, y + 0.2, z, 1.24, 0.4)
  for (const side of [-1, 1]) {
    const foot = x + 0.42 * side
    stage.barrel(iron, foot, y + 1.35, z, 0.35, 1.95)
    stage.ball(iron, foot, y + 0.68, z + 0.28, 0.42, 0.42, 0.74)
    stage.barrel(gold, foot, y + 1.57, z, 0.39, 0.17)
    stage.barrel(coat, x + side, y + 3.07, z, 0.29, 2.05)
    stage.barrel(gold, x + side, y + 3.96, z, 0.37, 0.4)
    for (let i = -1; i <= 1; i++) {
      stage.barrel(brass, x + side + i * 0.18, y + 3.69, z + 0.31, 0.049, 0.25)
      stage.disc(gold, x + side * 0.49, y + 2.85 + (i + 1) * 0.37, z + 0.93, 0.085, 0.065)
    }
    stage.barrel(gold, x + side, y + 2.36, z, 0.32, 0.18)
    stage.ball(snow, x + side, y + 2.02, z, 0.35)
    stage.ball(snow, x + 0.72 * side, y + 4.88, z, 0.4, 0.7, 0.3)
    stage.ball(iron, x + side * 0.29, y + 4.85, z + 0.73, 0.085, 0.18, 0.085)
    stage.cone(iron, x + side * 0.34, y + 4.53, z + 0.76, 0.15, 0.67, -side * 1.52)
  }
  stage.barrel(coat, x, y + 3.02, z, 0.86, 2.28)
  stage.barrel(iron, x, y + 2.31, z, 0.91, 0.35)
  stage.box(gold, x, y + 2.31, z + 0.88, 0.47, 0.3, 0.09)
  for (let i = 0; i < 3; i++) stage.box(gold, x, y + 2.85 + i * 0.37, z + 0.85, 1.08, 0.118, 0.1)
  stage.barrel(0xffcc96, x, y + 4.7, z, 0.8, 1.25)
  stage.ball(0xffac68, x, y + 4.66, z + 0.88, 0.13, 0.23, 0.19)
  stage.barrel(iron, x, y + 6, z, 0.92, 1.8)
  stage.barrel(gold, x, y + 6.89, z, 0.96, 0.16)
  stage.barrel(gold, x, y + 5.29, z, 0.96, 0.17)
  stage.star(gold, x, y + 6.03, z + 0.94, 0.42)
  stage.barrel(iron, x, y + 5.14, z + 0.15, 1.03, 0.105)
  stage.box(iron, x, y + 4.17, z + 0.81, 0.53, 0.23, 0.16)
  for (let i = -1; i <= 1; i++) stage.box(snow, x + i * 0.145, y + 4.21, z + 0.91, 0.13, 0.13, 0.05)
  const staff = x + 1.33 * Math.sign(x)
  stage.barrel(iron, staff, y + 3.1, z + 0.18, 0.119, 6)
  for (const offset of [1.84, 2.2, 5.85]) stage.barrel(gold, staff, y + offset, z + 0.18, 0.15, 0.15)
  stage.ball(gold, staff, y + 6.24, z + 0.18, 0.29)
  stage.cone(berries, staff, y + 6.65, z + 0.18, 0.21, 0.52)
}

/** Beyond the main bay sit two toy railcars ready for the loading lift. */
function loadingBay(stage: Batch, glow: Batch, s: number) {
  const x = 19.6 * s
  stage.box(0x301f35, x, 1, -7.6, 5.5, 10, 0.4)
  stage.ring(0x895539, x, 4, -7.6, 2.76, 0.22, Math.PI)
  for (let i = -2; i <= 2; i++) {
    const y = 3.1 + Math.sqrt(7.4 - (i * 1.05) ** 2)
    stage.barrel(0x925a3d, x + i * 1.05, y - 2, -7.1, 0.29, 4)
    stage.barrel(gold, x + i * 1.05, y - 0.12, -7.1, 0.33, 0.22)
    stage.disc(iron, x + i * 1.05, y - 0.63, -6.85, 0.21, 0.13)
  }
  stage.box(0x962844, x, -1.79, -5.34, 5.8, 1.8, 2.1)
  for (const h of [-2.54, -0.95]) stage.box(brass, x, h, -5.34, 6, 0.2, 2.25)
  stage.star(gold, x, -1.73, -4.17, 0.48)
  for (const a of [-1, 1]) {
    const wheel = x + 1.75 * a
    stage.disc(iron, wheel, -2.94, -4.28, 0.8, 0.24)
    stage.ring(brass, wheel, -2.94, -4.03, 0.66, 0.085)
    stage.disc(gold, wheel, -2.94, -3.97, 0.26, 0.23)
    gift(stage, wheel, -0.8, -5.5, 1.42, a < 0 ? 0x167c60 : 0x30799b, gold)
    bulb(stage, glow, x + 2.5 * a, -1.62, -4.1, 0.15, 0xffbd49)
  }
  gift(stage, x, -0.8, -5.5, 1.88, berries, snow)
}

function bell(stage: Batch, glow: Batch, x: number, top: number, length: number) {
  const y = top - length
  stage.barrel(brass, x, top - length / 2, -6.5, 0.05, length)
  stage.ring(gold, x, y, -6.5, 0.18, 0.06)
  stage.cone(gold, x, y - 0.51, -6.5, 0.62, 0.93)
  stage.barrel(brass, x, y - 0.91, -6.5, 0.63, 0.19)
  stage.ball(gold, x, y - 0.45, -6.5, 0.37)
  bulb(stage, glow, x, y - 1.05, -6.5, 0.14, 0xffca54)
}

function workshop(stage: Batch, glow: Batch) {
  // Timber wall framing a panoramic arched window, z = -9.
  stage.box(0x382338, 0, 14.35, -9.7, 96, 12, 1)
  stage.box(0x1b1830, 0, -13.8, -9.7, 96, 20, 1)
  stage.box(0x59303b, 0, -4, -8.6, 50, 0.55, 2)
  stage.box(snow, 0, -3.75, -8.49, 20, 0.18, 0.84)
  stage.ring(iron, 0, -1.5, -9, 10.46, 0.7, Math.PI)
  stage.ring(brass, 0, -1.5, -8.65, 10.15, 0.24, Math.PI)
  stage.ring(0x233556, 0, -1.5, -8.82, 9.55, 0.16, Math.PI)
  for (const s of [-1, 1]) {
    stage.box(0x442936, 28 * s, 2, -9.6, 36, 22, 1)
    // Fill the spandrel between the curved woodwork and ceiling.
    for (let i = 0; i < 20; i++) {
      const x = i * 0.5 + 0.25
      const base = Math.sqrt(100 - (x - 0.25) ** 2) - 1.5
      stage.box(i % 2 ? 0x412438 : 0x562b38, s * x, base + 3.5, -9.45, 0.51, 7, 0.38)
    }
    for (const xx of [3.96, 7.85, 9.92]) {
      const h = Math.sqrt(100 - xx * xx) + 2.55
      stage.box(0x392c45, s * xx, h / 2 - 3.9, -9, 0.25, h, 0.33)
      stage.box(0x967660, s * xx, h / 2 - 3.9, -8.84, 0.066, h, 0.09)
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (11.7 + 5 * i)
      stage.box(0x7e4134, x, 1, -8.48, 1.12, 30, 1.08)
      for (const at of [-2, 3.5, 4.15, 8.25]) stage.box(brass, x, at, -8.4, 1.35, 0.35, 1.32)
      stage.box(0x642c31, x + 2 * s, 4, -8.59, 0.76, 7.6, 0.72, -s * 0.8)
    }
    stage.box(0x802739, 14.2 * s, 4.5, -8, 2.55, 8, 0.2)
    stage.box(gold, 14.2 * s, 1.05, -7.91, 2.56, 0.17, 0.23)
    stage.star(gold, 14.2 * s, 4, -7.83, 0.84)
    stage.box(0x47273d, 18.8 * s, -4.85, -5.75, 23.5, 2, 5.3)
    stage.box(brass, 18.8 * s, -3.98, -5.75, 23.5, 0.18, 5.43)
    stage.box(0x8f5438, 19 * s, -4.55, -5.75, 23.5, 0.83, 5.45)
    stage.box(0x7f4338, 10.6 * s, 12.5, -8.55, 0.74, 13.8, 0.72, s * 0.84)
    stage.box(0x8d4f35, 12 * s, 9.8, -8.43, 24, 1.4, 0.77)
    stage.box(brass, 12 * s, 9.25, -8.26, 24, 0.13, 0.86)
    stage.box(0x79352b, 6.7 * s, 12.3, -7.85, 0.87, 10, 0.8, s * 0.71)
    for (let x = 0; x < 7; x++) {
      stage.disc(brass, (x * 1.55 + 0.75) * s, 9.83, -7.98, 0.16, 0.24)
    }
    // Painted candy poles at the ends of the gift conveyor.
    for (let i = 0; i < 20; i++) {
      stage.barrel(i % 2 ? berries : snow, 16.68 * s, -3.75 + i * 0.56, -6.24, 0.39, 0.56)
    }
    for (const y of [-3.58, 5.56, 7]) stage.barrel(gold, 16.68 * s, y, -6.24, 0.49, 0.32)
    tree(stage, glow, 9.45 * s, -3.8, -6.58)
    loadingBay(stage, glow, s)
    for (const [offset, length] of [
      [3.24, 1.28],
      [5.15, 1.83],
      [14.7, 1.58],
      [18.72, 2.3],
    ])
      bell(stage, glow, offset * s, 9.8, length)
    stage.box(0x4b2632, s * 7.1, 12.06, -8.63, 14.2, 0.85, 0.45)
    stage.box(brass, s * 7.1, 11.72, -8.59, 14.2, 0.14, 0.54)
    swag(stage, glow, s * 6.11, 13.3, -8.11, 12.2, 1.68, 0.15)
    nutcracker(stage, 12.79 * s, -3.8, -5.85, s < 0 ? berries : 0x3785bc)
    for (let i = 0; i < 12; i++) {
      const color = [0x3888b1, berries, 0x009570, 0xaf3368][i % 4]
      gift(
        stage,
        (7.7 + (i % 6) * 1.44 + Math.floor(i / 6) * 0.64) * s,
        -3.8,
        i < 6 ? -5.1 : -3.8,
        (i < 6 ? 1.4 : 0.81) - 0.18 * Math.sin(i * 7),
        color,
        i % 3 ? gold : snow,
      )
    }
    swag(stage, glow, s * 5.76, 7.96, -7.35, 11.5, 2.08, 0.185)
    swag(stage, glow, s * 15.7, 7.96, -7.35, 8.3, 2.53, 0.185)
  }
  wreath(stage, glow, 0, 7.52, -6.48, 1.2)
  for (const s of [-1, 1]) wreath(stage, glow, 11.5 * s, 7.13, -6.48, 1.11)
}

function gear(group: T.Group, x: number, y: number, z: number, r: number) {
  const body = new Batch(z < -4 ? 0.67 : 0.08)
  body.ring(brass, 0, 0, 0, r * 0.8, r * 0.14)
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * i) / 7
    body.box(brass, -0.92 * r * Math.sin(a), 0.92 * r * Math.cos(a), 0, r * 0.22, r * 0.31, r * 0.21, a)
    if (i < 3) body.box(0x8f4827, 0, 0, 0, r * 0.2, r * 1.52, 0.19 * r, (i * Math.PI) / 3)
  }
  body.disc(gold, 0, 0, 0, r * 0.32, 0.29 * r)
  body.disc(iron, 0, 0, r * 0.18, r * 0.15, 0.11 * r)
  const mesh = body.mesh()
  mesh.position.set(x, y, z)
  group.add(mesh)
  return mesh
}

function platforms(stage: Batch, glow: Batch) {
  const width = STAGE.edge * 2
  stage.box(iron, 0, -0.8, -0.36, width - 0.05, 1.48, 3)
  stage.box(0x933832, 0, -1.64, -0.36, width - 0.5, 0.64, 3)
  stage.box(gold, 0, -1.4, -0.36, width - 0.3, 0.16, 3.09)
  stage.box(brass, 0, -1.99, -0.36, width - 0.8, 0.19, 3)
  const rollers = Math.floor((STAGE.edge - 0.49) / 0.72)
  for (let i = -rollers; i <= rollers; i++) {
    stage.disc(0x94502e, i * 0.72, -0.855, 1.18, 0.34, 0.13)
    stage.disc(brass, i * 0.72, -0.855, 1.27, 0.26, 0.08)
    stage.disc(gold, i * 0.72, -0.855, 1.314, 0.109, 0.058)
    stage.disc(iron, i * 0.72, -0.855, 1.345, 0.065, 0.043)
    for (let j = 0; j < 3; j++) {
      const a = (j * 2 * Math.PI) / 3 + i * 0.5
      stage.disc(0x683721, i * 0.72 + Math.sin(a) * 0.18, -0.855 + Math.cos(a) * 0.18, 1.31, 0.041, 0.023)
    }
  }
  stage.box(0x87462d, 0, -0.39, -0.37, width + 0.16, 0.3, 3.1)
  stage.box(gold, 0, -0.48, -0.37, width + 0.22, 0.11, 3.18)
  stage.box(0x92c4e9, 0, -0.21, -0.37, width + 0.28, 0.16, 3.26)
  stage.box(snow, 0, -0.106, -0.37, width + 0.23, 0.212, 3.22)
  const drifts = Math.floor(STAGE.edge / 0.359)
  for (let i = -drifts; i <= drifts; i++) {
    const h = 0.09 + 0.12 * Math.cos(i * 4.5) ** 2
    stage.ball(snow, i * 0.359, -0.177, 1.2, 0.37, h, 0.15)
    if (Math.abs(i) % 4 === 3) {
      stage.cone(0xb3dcff, i * 0.359, -0.38, 1.3, 0.108, 0.55 + 0.12 * Math.cos(i), Math.PI)
      stage.cone(0xb3dcff, i * 0.359 + 0.134, -0.34, 1.31, 0.066, 0.33, Math.PI)
    }
  }
  // The one-way ledges sit just behind z=0. Their faces never hide a
  // jumping fighter and their snow caps align with the collision planes.
  for (const { left, right, y } of STAGE.platforms) {
    const x = (left + right) / 2,
      width = right - left
    const high = y > 4,
      trim = high ? 0x95e8ff : gold
    stage.box(iron, x, y - 0.33, -0.97, width - 0.22, 0.2, 1.54)
    stage.box(high ? 0x194682 : 0xa33139, x, y - 0.255, -0.97, width - 0.07, 0.21, 1.56)
    stage.box(trim, x, y - 0.33, -0.97, width - 0.01, 0.097, 1.62)
    stage.box(0x8abbe3, x, y - 0.17, -0.97, width + 0.05, 0.13, 1.66)
    stage.box(snow, x, y - 0.068, -0.97, width + 0.07, 0.136, 1.67)
    const count = Math.max(1, Math.round(width * 2))
    for (let i = 0; i < count; i++) {
      const px = left + (width * (i + 0.5)) / count
      stage.ball(snow, px, y - 0.094, -0.16, 0.286, 0.09, 0.129)
      bulb(stage, glow, px, y - 0.335, -0.143, 0.052, high ? 0x66edff : 0xffca56)
    }
    for (const side of [left + 0.17, right - 0.17]) stage.disc(trim, side, y - 0.281, -0.13, 0.129, 0.145)
  }
  for (const s of [-1, 1]) {
    const span = (STAGE.edge - 0.5) / 2
    for (const offset of [0.5, 1.5]) swag(stage, glow, span * offset * s, -1.34, 1.47, span, 0.77, 0.166)
    stage.disc(iron, s * span, -1.49, 1.8, 0.54, 0.19)
    stage.disc(brass, s * span, -1.49, 1.92, 0.47, 0.22)
    stage.star(gold, s * span, -1.49, 2.08, 0.34)
    stage.box(0x79352b, s * 8.4, -3.31, -0.3, 0.84, 9, 1, -0.87 * s)
    stage.box(0x522532, s * 10.64, -6.31, -0.9, 0.84, 10, 1)
    stage.box(0xb47731, s * 10.64, -5.6, -0.9, 1.08, 0.41, 1.29)
    stage.box(brass, s * (STAGE.edge - 0.28), -1.06, 1.18, 0.52, 1.14, 0.26)
    stage.disc(gold, s * (STAGE.edge - 0.28), -0.89, 1.37, 0.15, 0.18)
    stage.box(0x79352b, s * 3.9, -3.31, -0.3, 0.84, 9, 1, -0.87 * s)
    stage.box(0x522532, s * 6, -6.31, -0.9, 0.84, 10, 1)
    stage.box(0xb47731, s * 6, -5.6, -0.9, 1.08, 0.41, 1.29)
    stage.box(0xad6b29, s * 6, -5.1, -0.9, 1.08, 0.14, 1.29)
  }
  stage.barrel(0x64373a, 0, -7.5, -0.65, 1.13, 11)
  for (const y of [-4.86, -5.19, -6.86, -7.16]) stage.barrel(brass, 0, y, -0.65, 1.24, 0.16)
  stage.disc(iron, 0, -1.55, 1.74, 1.005, 0.17)
  stage.disc(brass, 0, -1.55, 1.88, 0.946, 0.23)
  stage.disc(0xa62330, 0, -1.55, 2.04, 0.81, 0.21)
  stage.ring(gold, 0, -1.55, 2.14, 0.86, 0.075)
  stage.star(gold, 0, -1.55, 2.21, 0.64)
  glow.glow(0xffaf32, 0, -1.55, 2.5, 2.55)
}

export function createArena() {
  const root = new T.Group()
  const room = new Batch(0.52)
  const deck = new Batch()
  const halos = new Batch()
  const windows = new T.Group()
  const windowGlows = new Batch()
  workshop(room, windowGlows)
  platforms(deck, halos)
  const light = halos.mesh()
  const fairyLights = windowGlows.mesh()
  const cogs: T.Mesh[] = []
  for (const s of [-1, 1]) {
    cogs.push(gear(root, s * 5.7, -2.96, 0.77, 1.52), gear(root, s * 3.27, -3.68, 0.75, 1.02))
    cogs.push(gear(root, s * 10.64, -2.96, 0.77, 1.52), gear(root, s * 8.22, -3.68, 0.75, 1.02))
    cogs.push(gear(windows, s * 8.31, -5.85, -4.28, 2.21), gear(windows, s * 10.04, 6.7, -7.88, 2.06))
  }
  windows.add(workshopSky(), room.mesh(), fairyLights)
  windows.scale.set(1.4, 1.4, 1)
  windows.position.y = 1.3
  root.add(windows, deck.mesh(), light)
  return {
    root,
    update(time: number, reduced: boolean) {
      if (reduced) {
        fairyLights.material.opacity = light.material.opacity = 0.5
        return
      }
      fairyLights.material.opacity = 0.59 + 0.05 * Math.cos(time * 2)
      light.material.opacity = 0.71 + 0.09 * Math.sin(time * 3.5)
      for (let i = 0; i < cogs.length; i++) cogs[i].rotation.z = (i % 2 ? -0.5 : 0.34) * time
    },
  }
}
