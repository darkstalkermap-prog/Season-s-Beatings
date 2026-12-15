import { Sculpt } from './sculpt'

export const sides = [-1, 1]
export const gold = 0xffb528,
  gleam = 0xffec81,
  brass = 0xba6813,
  pearl = 0xfff9e8,
  ink = 0x170f22,
  wine = 0x871932,
  red = 0xe81432,
  navy = 0x182453,
  cyan = 0x5bfbff,
  violet = 0x7d2dee,
  leaf = 0x0c873a
const { PI, cos, sin, abs } = Math

type Point = [number, number, number]

/** A faceted heart cut as a closed jewel with a raised lip. */
export function heart(m: Sculpt, at: Point, r: number, tint = red, edge = gold) {
  const [x, y, z] = at
  m.patch(32, 6, (i, j) => {
    const t = (-i * PI) / 16
    const ring = [0, 0.89, 1, 1, 0.9, 0.82, 0][j]
    const h = (ring * r * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) / 16
    return [
      x + r * ring * sin(t) ** 3,
      y + h,
      z + r * [-0.24, -0.16, -0.06, 0.05, 0.12, 0.16, 0.46][j],
      j === 3 ? gleam : j >= 5 ? tint : edge,
    ]
  })
}

/** Axis-aligned petals have a central ridge and curl back at the tip. */
export function petal(
  m: Sculpt,
  at: Point,
  angle: number,
  length: number,
  width: number,
  c: number,
  vein: number,
  tilt = 0,
  fall = 0.18,
) {
  const [x, y, z] = at
  m.patch(6, 8, (i, j) => {
    const v = j / 8,
      u = i / 3 - 1
    const dx = width * u * sin(v * PI) ** 0.65
    const dy = length * v
    const d = cos(angle) * dx + sin(angle) * dy
    const depth = length * ((0.141 - 0.086 * abs(u)) * sin(v * PI) - fall * v * v)
    return [
      x + d * cos(tilt) + depth * sin(tilt),
      y + cos(angle) * dy - sin(angle) * dx,
      z - d * sin(tilt) + depth * cos(tilt),
      i === 3 ? vein : c,
    ]
  })
}

export function flower(m: Sculpt, at: Point, r: number, c: number, tilt = 0) {
  for (let i = 0; i < 6; i++) petal(m, at, 0.21 + (i * PI) / 3, r, 0.38 * r, c, pearl, tilt, -0.15)
  m.ball(
    gold,
    [at[0] + r * 0.11 * sin(tilt), at[1], at[2] + r * 0.11 * cos(tilt)],
    [0.35 * r, 0.35 * r, 0.32 * r],
    0,
    8,
  )
}

export function buckle(m: Sculpt, y: number, z: number, w: number, h: number) {
  for (const s of sides) {
    m.band(gold, [s * w, y, z], [0.018, h * 2 + 0.023, 0.021])
    m.band(gold, [0, y + h * s, z], [0.018, w * 2 + 0.022, 0.022], 1, PI / 2)
  }
  m.ball(brass, [w * 0.76, y, z], [w * 0.66, 0.016, 0.023], 0, 8)
}

export function gemSetting(m: Sculpt, at: Point, r: number, c: number) {
  const [x, y, z] = at
  m.gem(gold, at, [r, 1.26 * r, 0.53 * r])
  m.gem(c, [x, y, z + r * 0.25], [r * 0.71, r * 0.93, r * 0.49])
  m.ball(pearl, [x - r * 0.17, y + r * 0.39, z + 0.51 * r], [r * 0.115, r * 0.129, r * 0.075], 0, 6)
}

export function clockFace(m: Sculpt, x: number, y: number, z: number, r: number) {
  m.ball(navy, [x, y, z], [r, r, 0.21 * r], 0, 16)
  m.ring(gold, [x, y, z + 0.12 * r], r, 0.123 * r)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    m.gem(
      gleam,
      [x + 0.74 * r * sin(a), y + 0.74 * r * cos(a), z + 0.19 * r],
      [0.076 * r, (i % 3 ? 0.126 : 0.192) * r, 0.05 * r],
      -a,
    )
  }
  for (const a of [-1.08, 0.681])
    m.tuft(
      gold,
      [
        [x, y, z + 0.243 * r, 0.115 * r],
        [x + 0.43 * r * sin(a), y + 0.43 * r * cos(a), z + 0.233 * r, 0.057 * r],
        [x + 0.69 * r * sin(a), y + 0.69 * r * cos(a), z + 0.2 * r, 0],
      ],
      4,
      6,
    )
  m.ball(cyan, [x, y, z + 0.278 * r], [0.117 * r, 0.117 * r, 0.08 * r], 0, 6)
}

/** Upper and lower lashes, iris rim, pupil and catchlight are all flush
 * with the rounded face. Positive pitch raises the outside of each eye. */
export function eye(
  m: Sculpt,
  s: number,
  center: Point,
  w: number,
  h: number,
  pitch: number,
  iris: number,
  pupil = ink,
  sclera = pearl,
) {
  const [cx, y, z] = center
  m.patch(32, 14, (i, j) => {
    const u = (i / 16 - 1) * s,
      v = j / 7 - 1
    const x = s * (cx + u * w)
    const dy = u * pitch + v * h * (1 - u * u) ** 0.63
    const p = z - u * w * (0.39 + 0.177 * u) + 0.028 * (1 - u * u) * (1 - v * v)
    const dx = u * w + w * 0.14
    const d = Math.hypot(dx, dy - pitch * 0.038) / h
    let c = d < 0.474 ? pupil : d < 0.816 ? iris : d < 0.96 ? ink : sclera
    if (j < 1 || j >= 12 || abs(u) > 0.932) c = ink
    if (Math.hypot(dx + 0.217 * s * h, dy - 0.19 * h) < 0.219 * h) c = pearl
    return [x, y + dy, p, c]
  })
}

/** Cut from radial panels, with a swept opening for the shins and a
 * longer back. The outer material, hem embroidery and lining meet at edge. */
export function skirt(
  m: Sculpt,
  c: number,
  lining: number,
  trim: number,
  length: number,
  radius: number,
  pleats = 10,
  ragged = 0,
) {
  const rows = [0, 0.14, 0.45, 0.73, 0.91, 0.954, 0.977, 1, 1, 0.91, 0.51, 0.02]
  m.patch(pleats * 5, rows.length - 1, (i, j) => {
    const t = rows[j],
      a = (0.5 - i / (pleats * 5)) * (PI * 2 - 1.142) - PI
    const v = cos(a * pleats)
    const flare = Math.min(1, t / 0.21)
    const r = 0.261 + 0.145 * flare + t * (radius - 0.402 + 0.041 * v) - (j > 7 ? 0.029 : 0)
    const drop = length * (0.843 - 0.36 * cos(a) + 0.06 * v + ragged * sin(8.73 * a))
    return [
      r * sin(a),
      0.172 - drop * t,
      0.83 * r * cos(a) - 0.241 * t * t,
      j > 7 ? lining : j === 5 || j === 6 || i === 0 || i === pleats * 5 ? trim : c,
    ]
  })
}

/** Narrow segmented sleeves join the hand even during exaggerated reaches. */
export function armature(s: number, sleeve: number, brace: number, glove: number, trim: number, width = 1) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    fist = new Sculpt()
  upper.profile(sleeve, [
    [-0.304, 0.004, 0.004, 0.5],
    [-0.16, 0.156 * width, 0.16 * width],
    [0.043, 0.178 * width, 0.18 * width],
    [0.331, 0.16 * width, 0.16 * width],
    [0.67, 0.13 * width, 0.131 * width],
    [0.88, 0.114 * width, 0.119 * width, 0.62],
    [1.039, 0.117 * width, 0.116 * width],
    [1.171, 0.001, 0.001],
  ])
  lower.profile(brace, [
    [-0.294, 0.004, 0.004, 0.59],
    [-0.108, 0.129 * width, 0.13 * width],
    [0.205, 0.151 * width, 0.151 * width],
    [0.436, 0.143 * width, 0.139 * width, 0.77],
    [0.785, 0.106 * width, 0.11 * width],
    [1.03, 0.108 * width, 0.1 * width],
    [1.095, 0.001, 0.001],
  ])
  for (const y of [0.278, 0.798]) {
    const r = (y < 0.4 ? 0.157 : 0.124) * width
    lower.band(trim, [0, y, 0], [r, 0.073, r], 1.011)
  }
  const a = 0.137 * width
  fist.ball(glove, [0, 0, 0], [a * 1.12, a, a])
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.45 * a
    fist.tuft(
      glove,
      [
        [x, -0.21 * a, 0.42 * a, 0.36 * a],
        [x, 0.48 * a, 0.63 * a, 0.333 * a],
        [x, 0.384 * a, 1.017 * a, 0.264 * a],
        [x, -0.314 * a, 0.998 * a, 0.26 * a],
        [x, -0.568 * a, 0.633 * a, 0.205 * a],
      ],
      8,
      6,
    )
  }
  fist.tuft(glove, [
    [-s * a, 0, 0, 0.46 * a],
    [-s * a, -0.22 * a, 0.852 * a, 0.411 * a],
    [-s * 0.286 * a, -0.367 * a, 1.087 * a, 0.338 * a],
    [-s * 0.113 * a, -0.35 * a, 0.759 * a, 0],
  ])
  return { upper, lower, fist }
}

export function gait(trouser: number, boot: number, trim: number, width = 1) {
  const leg = new Sculpt(),
    shin = new Sculpt(),
    foot = new Sculpt()
  leg.profile(trouser, [
    [-0.119, 0.074, 0.072],
    [-0.016, 0.124 * width, 0.119 * width],
    [0.231, 0.161 * width, 0.154 * width],
    [0.773, 0.129 * width, 0.13 * width],
    [0.91, 0.122 * width, 0.114 * width, 0.61],
    [1.084, 0.123 * width, 0.118 * width],
    [1.211, 0.019, 0.019],
  ])
  shin.profile(boot, [
    [-0.15, 0.039, 0.044],
    [-0.022, 0.107 * width, 0.106 * width],
    [0.161, 0.151 * width, 0.148 * width],
    [0.412, 0.139 * width, 0.127 * width],
    [0.813, 0.098 * width, 0.106 * width, 0.66],
    [0.932, 0.123 * width, 0.12 * width],
    [1.086, 0.084 * width, 0.095 * width],
    [1.116, 0.006, 0.006],
  ])
  shin.band(trim, [0, 0.159, 0], [0.159 * width, 0.091, 0.153 * width])
  shin.band(trim, [0, 0.849, 0], [0.126 * width, 0.045, 0.117 * width])
  foot.ball(boot, [0.071, 0.128, 0], [0.219 * width, 0.126, 0.134 * width], -0.117)
  foot.ball(boot, [0.006, 0.212, 0], [0.145 * width, 0.136, 0.128 * width])
  foot.band(ink, [0.074, 0.042, 0], [0.228 * width, 0.074, 0.144 * width])
  foot.gem(trim, [0.108, 0.189, 0.118 * width], [0.049, 0.043, 0.022])
  return { leg, shin, foot }
}
