import {
  cupidHead,
  cupidChest,
  cupidArm,
  cupidLeg,
  natureHead,
  natureChest,
  natureArm,
  natureLeg,
  doveWing,
  blossom,
  roseBow,
} from './blossoms'
import {
  sageHead,
  sageChest,
  sageLeg,
  sageArm,
  reaperHead,
  reaperChest,
  reaperArm,
  reaperLeg,
  hourglass,
  scythe,
} from './eternity'
import {
  biscuitHead,
  biscuitChest,
  biscuitArm,
  biscuitFoot,
  gobblerHead,
  gobblerChest,
  gobblerArm,
  gobblerFoot,
  fan,
} from './harvest'
import {
  snowHead,
  snowChest,
  snowArm,
  snowFoot,
  soldierHead,
  soldierChest,
  soldierArm,
  soldierFoot,
  snowScarf,
  snowball,
} from './parade'
import { leprechaunCoat, leprechaunHead, leprechaunArm, leprechaunLeg, luckyCoin } from './leprechaun'
import { lantern, cuirass, riderArm, riderLeg, mantle, specter, glow } from './horseman'
import { santaHead, krampusHead } from './legends'
import { fighterMaterial } from './fighterMaterial'
import * as THREE from 'three'
import { BARRAGE, FIGHTERS, VOLLEY, isAttack } from '../sim/rules'
import type { Fighter, FighterId } from '../types'
import { Sculpt } from './sculpt'
import { rabbitEar, rabbitHead, winterHead } from './portraits'
import { tailoredCoat, duelistArm, duelistLeg, castingEgg, crystals, ribbon } from './bunnyAndFrost'

const gold = 0xffb92e,
  brass = 0xc77916,
  glint = 0xfff69a,
  steel = 0x919bc6,
  iron = 0x35304b
const red = 0xed1031,
  wine = 0x9b1230,
  white = 0xfff9e9,
  leather = 0x24172c
const fur = 0x633078,
  mane = 0x36174f,
  dark = 0x201329
const ivory = 0xffdd9c
const sides = [-1, 1] as const
const { PI, sin, cos, max } = Math

/** Convex, rolled shoulder plates. The snowflakes follow the curve of the
 * brass, so the engraving stays put through the entire shoulder rotation. */
function epaulet(m: Sculpt) {
  m.profile(0x824329, [
    [-0.405, 0.129, 0.13, 0.55],
    [-0.277, 0.239, 0.24],
    [-0.146, 0.266, 0.27],
    [0.04, 0.275, 0.275],
    [0.171, 0.263, 0.263],
    [0.223, 0.234, 0.237, 0.71],
  ])
  m.profile(gold, [
    [-0.365, 0.185, 0.186, 0.73],
    [-0.306, 0.241, 0.241],
    [-0.26, 0.251, 0.25],
    [-0.231, 0.247, 0.249, 0.78],
  ])
  m.profile(gold, [
    [0.122, 0.267, 0.267, 0.62],
    [0.149, 0.282, 0.282],
    [0.2, 0.279, 0.279],
    [0.241, 0.24, 0.24, 0.73],
  ])
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4 - 0.153
    const point = (x: number, y: number, r: number): [number, number, number, number] => {
      const width = 0.277 - 0.012 * y * y
      return [width * cos(a + 0.326 * x), -0.038 + 0.166 * y, width * sin(a + 0.326 * x), r]
    }
    for (let j = 0; j < 6; j++) {
      const angle = (j * PI) / 3
      const x = sin(angle),
        y = cos(angle)
      m.tuft(gold, [point(0, 0, 0.01), point(x * 0.61, y * 0.61, 0.008), point(x, y, 0.004)], 4, 5)
      m.tuft(
        glint,
        [
          point(0.72 * x - 0.23 * y, 0.72 * y + 0.23 * x, 0.002),
          point(0.5 * x, 0.5 * y, 0.009),
          point(0.72 * x + 0.23 * y, 0.72 * y - 0.23 * x, 0.002),
        ],
        4,
        4,
      )
    }
    const [x, y, z] = point(0, 0, 0)
    m.ball(glint, [x, y, z], [0.018, 0.036, 0.018], 0, 8)
    m.tuft(gold, [point(1.5, -0.8, 0.009), point(1.608, -0.16, 0.011), point(1.6, 0.71, 0.009)], 5, 6)
  }
}

function holly(m: Sculpt) {
  // Two crimped gilt holly leaves set under a cluster of ruby buttons.
  for (const s of sides) {
    m.patch(14, 4, (i, j) => {
      const t = s > 0 ? i / 14 : 1 - i / 14,
        v = j / 2 - 1
      const r = sin(t * PI) ** 0.56 * (0.041 + 0.014 * cos(PI * i))
      return [
        s * (0.022 + 0.169 * t - v * r * 0.43),
        0.325 + 0.068 * t + v * r,
        0.437 - 0.029 * t + 0.024 * sin(PI * t) * (1 - v * v),
        j === 2 ? glint : gold,
      ]
    })
  }
  for (const i of [-1, 0, 1]) {
    m.ball(0xa50728, [0.038 * i, 0.347 - 0.029 * i * i, 0.45], [0.028, 0.028, 0.029], 0, 9)
    m.ball(red, [0.038 * i, 0.356 - 0.029 * i * i, 0.46], [0.022, 0.02, 0.025], 0, 8)
  }
}

/** Curb chain, ornamental sleigh bells, dark sound slots and rolled seams. */
function bells(m: Sculpt) {
  for (const s of sides) {
    const along = (t: number) =>
      new THREE.Vector3(
        s * (0.133 + 0.456 * sin(t * 1.46)),
        0.441 + 0.327 * sin(1.998 * t),
        0.537 - 0.785 * t ** 1.795,
      )
    for (let i = 0; i <= 11; i++) {
      const t = i / 11
      const u = along(t + 0.001)
        .sub(along(max(0, t - 0.001)))
        .normalize()
      const v = new THREE.Vector3(0, 1, 0)
        .projectOnPlane(u)
        .normalize()
        .applyAxisAngle(u, i % 2 ? 0.61 : -0.96)
      const w = new THREE.Vector3().crossVectors(u, v)
      const angle = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, w))
      m.ring(
        i % 2 ? gold : 0xe9982f,
        along(t).toArray(),
        0.045,
        0.015,
        [1.53, 0.915, 1],
        [angle.x, angle.y, angle.z],
      )
    }
    const x = s * 0.138
    m.ball(0xd58721, [x, 0.364, 0.546], [0.126, 0.127, 0.125], 0, 14)
    m.ring(gold, [x, 0.386, 0.546], 0.124, 0.016, [1, 1, 1], [PI / 2 + 0.14, 0.156 * s, 0])
    m.ring(glint, [x, 0.401, 0.54], 0.12, 0.007, [1, 1, 1], [PI / 2 + 0.14, 0.156 * s, 0])
    m.ball(0x301321, [x, 0.342, 0.668], [0.023, 0.024, 0.009], 0, 10)
    m.tuft(
      0x330f19,
      [
        [x, 0.345, 0.667, 0.007],
        [x, 0.309, 0.658, 0.007],
        [x, 0.264, 0.621, 0.006],
        [x, 0.237, 0.552, 0.007],
      ],
      8,
      5,
    )
  }
}

function torso(santa: boolean) {
  const m = new Sculpt()
  m.ball(santa ? wine : mane, [0, 0.093, 0], [0.454, 0.297, 0.365])
  m.profile(santa ? red : fur, [
    [-0.13, 0.31, 0.23, 0.34],
    [-0.04, 0.49, 0.397, 0.62],
    [0.032, 0.478, 0.399],
    [0.108, 0.416, 0.334, 0.55],
    [0.215, 0.478, 0.372, 0.58],
    [0.298, 0.491, 0.398],
    [0.333, 0.468, 0.385, 0.68],
    [0.45, 0.516, 0.424],
    [0.565, 0.547, 0.395],
    [0.672, 0.458, 0.308, 0.57],
    [0.788, 0.211, 0.209, 0.48],
  ])
  if (santa) {
    m.profile(wine, [
      [-0.184, 0.496, 0.383, 0.51],
      [-0.14, 0.552, 0.447],
      [0.014, 0.468, 0.382],
    ])
    m.profile(white, [
      [-0.199, 0.444, 0.335, 0.62],
      [-0.167, 0.571, 0.467],
      [-0.074, 0.547, 0.458],
      [-0.064, 0.517, 0.423],
    ])
    m.profile(gold, [
      [-0.074, 0.545, 0.453],
      [-0.049, 0.547, 0.45],
    ])
    for (let i = 0; i < 22; i++) {
      const a = (i * PI) / 11
      m.tuft(
        white,
        [
          [0.509 * sin(a), -0.096, 0.416 * cos(a), 0.059],
          [0.524 * sin(a), -0.158, 0.427 * cos(a), 0.05],
          [0.55 * sin(a + 0.074), -0.218, 0.433 * cos(a), 0],
        ],
        5,
        6,
      )
    }
    m.band(white, [0, 0.315, 0.386], [0.065, 0.521, 0.029])
    // The folded collar continues across the back beneath the nape.
    for (let i = -4; i <= 4; i++) {
      const x = 0.076 * i,
        z = -0.372 + 0.006 * i * i
      m.tuft(
        white,
        [
          [x, 0.577, z + 0.052, 0.051],
          [x, 0.534, z - 0.01, 0.073],
          [x + 0.018, 0.469, z - 0.018, 0.048],
          [x + 0.042, 0.412 + 0.01 * Math.abs(i), z - 0.01, 0],
        ],
        7,
        6,
      )
    }
    holly(m)
    // Braided coat piping and snow-white lapels over the shoulders.
    for (const s of sides) {
      m.tuft(gold, [
        [s * 0.203, 0.213, 0.36, 0.013],
        [s * 0.23, 0.376, 0.354, 0.017],
        [s * 0.38, 0.581, 0.219, 0.012],
      ])
      m.ball(brass, [s * 0.214, 0.336, 0.365], [0.049, 0.05, 0.033])
      m.ball(glint, [s * 0.214, 0.351, 0.384], [0.036, 0.035, 0.023])
      m.tuft(white, [
        [s * 0.046, 0.443, 0.381, 0.022],
        [s * 0.165, 0.522, 0.325, 0.071],
        [s * 0.32, 0.631, 0.293, 0.086],
        [s * 0.45, 0.667, 0.039, 0.096],
        [s * 0.337, 0.644, -0.248, 0.086],
        [s * 0.124, 0.567, -0.358, 0.065],
        [0, 0.544, -0.395, 0.068],
      ])
      for (let i = 0; i < 5; i++) {
        const x = 0.101 + i * 0.075,
          y = 0.42 + i * 0.045,
          z = 0.371 - 0.018 * i
        m.tuft(
          white,
          [
            [s * x, y, z - 0.056, 0.037],
            [s * (x + 0.054), y + 0.058, z - 0.019, 0.052],
            [s * (x + 0.112), y + 0.102, z - 0.044, 0.032],
            [s * (x + 0.176), y + 0.113, z - 0.102, 0],
          ],
          7,
          6,
        )
      }
    }
  } else {
    m.ball(mane, [0, 0.513, 0.003], [0.59, 0.326, 0.382])
    for (let i = 0; i < 18; i++) {
      const a = (i * PI) / 9
      m.tuft(i % 2 ? mane : dark, [
        [0.351 * sin(a), 0.614, 0.208 * cos(a), 0.127],
        [0.486 * sin(a), 0.682, 0.319 * cos(a), 0.14],
        [0.585 * sin(a), 0.641, 0.38 * cos(a) - 0.092, 0.093],
        [0.702 * sin(a), 0.584 + 0.058 * cos(5 * a), 0.389 * cos(a) - 0.194, 0.047],
        [0.765 * sin(a), 0.636 + 0.064 * cos(4 * a), 0.411 * cos(a) - 0.289, 0],
      ])
      m.tuft(i % 2 ? dark : mane, [
        [0.377 * sin(a), 0.101, 0.304 * cos(a), 0.094],
        [0.451 * sin(a), -0.054, 0.37 * cos(a), 0.093],
        [0.542 * sin(a), -0.206 - 0.068 * sin(a * 5), 0.414 * cos(a), 0],
      ])
    }
    for (const s of sides) {
      for (const i of [0, 1]) {
        m.tuft(i ? mane : dark, [
          [s * 0.372, 0.569, 0.041 - i * 0.153, 0.167],
          [s * 0.561, 0.582 - i * 0.094, 0.064 - i * 0.17, 0.134],
          [s * 0.79, 0.694 - i * 0.111, 0.04 - i * 0.198, 0],
        ])
        m.tuft(fur, [
          [s * 0.232, 0.497, 0.208, 0.133],
          [s * 0.364, 0.344 - i * 0.119, 0.177, 0.099],
          [s * 0.522, 0.268 - i * 0.149, 0.133, 0],
        ])
      }
    }
    for (const i of [-1, 0, 1]) {
      m.tuft(i ? brass : wine, [
        [-0.52, 0.632 + i * 0.078, 0.051, 0.101 / (1 + 4 * Math.abs(i))],
        [-0.391, 0.53 + i * 0.079, 0.295, i ? 0.018 : 0.082],
        [-0.232, 0.427 + i * 0.078, 0.408, i ? 0.017 : 0.082],
        [0, 0.379 + i * 0.071, 0.462, i ? 0.018 : 0.074],
        [0.291, 0.367 + i * 0.061, 0.352, i ? 0.013 : 0.067],
        [0.46, 0.392 + i * 0.03, 0.116, 0.031],
      ])
    }
    bells(m)
  }
  m.band(leather, [0, 0.147, 0], [0.495, 0.163, 0.413], 1.024)
  for (const s of sides) {
    m.band(santa ? gold : steel, [0, 0.145 + s * 0.078, 0], [0.505, 0.014, 0.42])
    for (let i = 0; i < 3; i++) {
      const a = s * (0.588 + i * 0.531)
      m.ball(santa ? gold : steel, [0.494 * sin(a), 0.15, 0.414 * cos(a)], [0.033, 0.034, 0.03], 0, 8)
    }
  }
  if (santa) {
    m.band(gold, [0, 0.152, 0.411], [0.185, 0.214, 0.058])
    m.band(leather, [0, 0.152, 0.435], [0.114, 0.119, 0.05])
    m.ball(gold, [0.08, 0.152, 0.464], [0.1, 0.023, 0.024])
  }
  return m
}

function arms(santa: boolean, side: number) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    fist = new Sculpt()
  upper.profile(santa ? red : mane, [
    [-0.52, 0.005, 0.005],
    [-0.37, 0.176, 0.164],
    [-0.156, 0.251, 0.232],
    [0.074, 0.254, 0.245],
    [0.34, 0.218, 0.224, 0.83],
    [0.54, 0.202, 0.213, 0.61],
    [0.69, 0.206, 0.194],
    [0.91, 0.187, 0.18],
    [1.25, 0.081, 0.073, 0.37],
  ])
  lower.profile(santa ? red : fur, [
    [-0.4, 0.012, 0.011, 0.72],
    [-0.24, 0.142, 0.14],
    [0, 0.184, 0.185],
    [0.11, 0.176, 0.161, 0.47],
    [0.21, 0.214, 0.22],
    [0.45, 0.218, 0.218],
    [0.92, 0.171, 0.172, 0.61],
  ])
  lower.band(santa ? white : iron, [0, 0.67, 0], [0.21, 0.412, 0.204], 1.043)
  for (const s of sides) lower.band(santa ? gold : brass, [0, 0.67 + s * 0.205, 0], [0.228, 0.095, 0.22])
  if (santa) {
    epaulet(upper)
    upper.band(wine, [0, 0.416, 0], [0.216, 0.174, 0.236])
    for (const s of sides) upper.band(gold, [0, 0.416 + s * 0.084, 0], [0.222, 0.05, 0.239])
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      const x = cos(a),
        z = sin(a)
      lower.tuft(
        white,
        [
          [x * 0.164, 0.542, z * 0.164, 0.064],
          [x * 0.213, 0.395, z * 0.213, 0.063],
          [x * 0.24, 0.209, z * 0.24, 0],
        ],
        5,
        6,
      )
    }
    lower.band(0x914426, [0, 0.726, 0], [0.223, 0.248, 0.219])
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      lower.tuft(
        gold,
        [
          [0.224 * cos(a - 0.21), 0.77, 0.22 * sin(a - 0.21), 0.009],
          [0.226 * cos(a - 0.139), 0.712, 0.224 * sin(a - 0.139), 0.014],
          [0.226 * cos(a), 0.672, 0.224 * sin(a), 0.012],
          [0.226 * cos(a + 0.139), 0.712, 0.224 * sin(a + 0.139), 0.014],
          [0.224 * cos(a + 0.21), 0.77, 0.22 * sin(a + 0.21), 0.009],
        ],
        8,
        6,
      )
      lower.gem(glint, [0.225 * cos(a), 0.758, 0.225 * sin(a)], [0.02, 0.04, 0.02])
    }
    fist.ball(leather, [0, 0, 0], [0.202, 0.188, 0.185])
    fist.ball(0x850f2b, [0, -0.019, 0.041], [0.228, 0.171, 0.178])
    for (let i = -1.5; i < 2; i++) {
      const x = 0.091 * i
      fist.tuft(0xc01c36, [
        [x, 0.022, -0.116, 0.059],
        [x, 0.14, -0.026, 0.065],
        [x, 0.118, 0.107, 0.064],
        [x, 0.03, 0.164, 0.059],
        [x, -0.047, 0.166, 0.031],
      ])
      fist.ball(gold, [x, 0.154, 0.114], [0.031, 0.028, 0.023], 0, 8)
    }
    fist.tuft(wine, [
      [0.169, -0.027, 0.059, 0.1],
      [0.152, -0.057, 0.172, 0.081],
      [0.016, -0.072, 0.211, 0.066],
      [-0.04, -0.05, 0.18, 0.029],
    ])
  } else {
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5,
        x = cos(a),
        z = sin(a)
      upper.tuft(
        i % 3 ? mane : dark,
        [
          [x * 0.109, -0.291, z * 0.106, 0.001],
          [x * 0.165, -0.231, z * 0.159, 0.055],
          [x * 0.224, -0.163, z * 0.199, 0.092],
          [x * 0.275, 0.017, z * 0.212, 0.086],
          [x * 0.288, 0.176, z * 0.263, 0.055],
          [x * 0.345, 0.246 + 0.118 * cos(a * 3), z * 0.334, 0],
        ],
        9,
        6,
      )
    }
    upper.band(wine, [0, 0.42, 0], [0.23, 0.214, 0.235])
    for (const s of sides) upper.band(gold, [0, 0.424 + 0.115 * s, 0], [0.236, 0.022, 0.241])
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      upper.gem(gold, [0.233 * cos(a), 0.424, 0.24 * sin(a)], [0.03, 0.061, 0.03])
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      lower.tuft(
        gold,
        [
          [0.203 * cos(a), 0.678, 0.203 * sin(a), 0.064],
          [0.29 * cos(a), 0.629, 0.29 * sin(a), 0.03],
          [0.324 * cos(a), 0.508, 0.324 * sin(a), 0],
        ],
        5,
        6,
      )
    }
    fist.ball(fur, [0, 0, 0], [0.188, 0.194, 0.179])
    for (let i = -1; i <= 1; i++) {
      fist.ball(mane, [0.138, 0.01, 0.122 * i], [0.152, 0.181, 0.084], -0.1, 10)
      fist.tuft(ivory, [
        [0.198, 0.029, 0.119 * i, 0.053],
        [0.261, -0.01, 0.119 * i, 0.037],
        [0.336, -0.17, 0.146 * i, 0],
      ])
    }
    fist.ball(mane, [0.062, -0.071, 0.162 * side], [0.107, 0.139, 0.089], -0.31)
  }
  return { upper, lower, fist }
}

function legs(santa: boolean) {
  const leg = new Sculpt(),
    foot = new Sculpt()
  const shin = new Sculpt()
  leg.profile(santa ? wine : mane, [
    [-0.27, 0.096, 0.105, 0.38],
    [0.12, 0.217, 0.213, 0.45],
    [0.47, 0.226, 0.225],
    [0.74, 0.187, 0.177],
    [0.81, 0.161, 0.153, 0.45],
    [0.91, 0.184, 0.18],
    [1.06, 0.188, 0.172],
    [1.31, 0.14, 0.133],
    [1.4, 0.02, 0.02, 0.43],
  ])
  shin.profile(santa ? leather : dark, [
    [-0.25, 0.112, 0.097],
    [0.19, 0.191, 0.174],
    [0.427, 0.175, 0.162],
    [0.824, 0.128, 0.14],
    [1.05, 0.148, 0.146],
    [1.2, 0.13, 0.148, 0.51],
  ])
  shin.profile(santa ? white : iron, [
    [-0.11, 0.186, 0.178, 0.55],
    [-0.009, 0.223, 0.205],
    [0.162, 0.212, 0.199],
    [0.198, 0.148, 0.132, 0.55],
  ])
  for (const i of [0.229, 0.684]) shin.band(gold, [0, i, 0], [0.199 - i * 0.052, 0.062, 0.194 - i * 0.055])
  if (santa) {
    foot.ball(leather, [0.092, 0.171, 0], [0.262, 0.154, 0.182])
    foot.band(0x100f24, [0.089, 0.051, 0], [0.275, 0.089, 0.19])
    foot.ball(gold, [0.051, 0.221, 0.164], [0.052, 0.04, 0.022])
  } else {
    for (const s of sides) {
      foot.band(iron, [0.072, 0.128, 0.084 * s], [0.234, 0.251, 0.087], 0.624)
      foot.band(0x8777a7, [0.072, 0.039, 0.084 * s], [0.228, 0.048, 0.09], 0.944)
    }
  }
  return { leg, foot, shin }
}

/** Split ends of the Punisher's winter sash trail independently of his chain. */
function sash() {
  const m = new Sculpt()
  for (let i = 0; i < 2; i++) {
    const x = i ? -0.948 : -0.778
    m.tuft(i ? wine : 0x801433, [
      [0, 0, 0, 0.112],
      [-0.291, -0.073, -0.224, 0.152],
      [-0.601, -0.233, -0.287, 0.137],
      [x, -0.273 + i * 0.22, -0.263, 0.081],
      [x - 0.156, -0.178 + i * 0.296, -0.342, 0],
    ])
    m.tuft(brass, [
      [0, -0.081, 0, 0.022],
      [-0.291, -0.205, -0.168, 0.017],
      [-0.601, -0.327, -0.21, 0.016],
      [x, -0.334 + i * 0.212, -0.216, 0.008],
    ])
  }
  return m
}

function peppermint() {
  const m = new Sculpt()
  m.band(leather, [0, 0, 0], [0.076, 0.517, 0.076])
  for (const s of sides) {
    m.band(gold, [0, s * 0.265, 0], [0.098, 0.052, 0.098])
    m.band(glint, [0, s * 0.241, 0], [0.099, 0.014, 0.099])
  }
  m.ball(gold, [0, -0.33, 0], [0.097, 0.085, 0.097])
  m.tuft(
    (t, a) => ((t * 6 + a) % 1 < 0.514 ? red : white),
    [
      [0, 0.27, 0, 0.086],
      [0, 0.936, 0, 0.086],
      [0.065, 1.077, 0, 0.086],
      [0.221, 1.122, 0, 0.086],
      [0.352, 1.067, 0, 0.086],
      [0.41, 0.932, 0, 0.086],
    ],
    56,
    12,
  )
  m.ball(red, [0.41, 0.931, 0], [0.086, 0.088, 0.086])
  return m
}

function chainLink() {
  const m = new Sculpt()
  m.ring(gold, [0, 0, 0], 0.076, 0.026, [1.398, 1, 1])
  return m
}

const up = new THREE.Vector3(0, 1, 0)
const smooth = THREE.MathUtils.smoothstep

function stretch(mesh: THREE.Mesh, start: THREE.Vector3, end: THREE.Vector3, delta: THREE.Vector3) {
  delta.subVectors(end, start)
  mesh.position.copy(start)
  mesh.scale.y = delta.length()
  mesh.quaternion.setFromUnitVectors(up, delta.normalize())
}

// Model-space joint anchors and idle/run cadence. These affect the pose only.
const rigs = {
  cupid: {
    head: cupidHead,
    chest: cupidChest,
    arm: cupidArm,
    leg: cupidLeg,
    hips: 1.066,
    neck: 1.107,
    shoulder: 0.338,
    lean: -0.068,
    breathe: 5.68,
    stride: 19.3,
  },
  time: {
    head: sageHead,
    chest: sageChest,
    arm: sageArm,
    leg: sageLeg,
    hips: 1.054,
    neck: 1.219,
    shoulder: 0.431,
    lean: -0.078,
    breathe: 3.54,
    stride: 13.7,
  },
  ginger: {
    head: biscuitHead,
    chest: biscuitChest,
    arm: biscuitArm,
    leg: biscuitFoot,
    hips: 0.946,
    neck: 1.113,
    shoulder: 0.439,
    lean: -0.132,
    breathe: 7.51,
    stride: 18.91,
  },
  reaper: {
    head: reaperHead,
    chest: reaperChest,
    arm: reaperArm,
    leg: reaperLeg,
    hips: 1.076,
    neck: 1.209,
    shoulder: 0.411,
    lean: -0.159,
    breathe: 3.64,
    stride: 13.6,
  },
  nature: {
    head: natureHead,
    chest: natureChest,
    arm: natureArm,
    leg: natureLeg,
    hips: 1.091,
    neck: 1.133,
    shoulder: 0.333,
    lean: -0.031,
    breathe: 4.47,
    stride: 15.9,
  },
  turkey: {
    head: gobblerHead,
    chest: gobblerChest,
    arm: gobblerArm,
    leg: gobblerFoot,
    hips: 0.943,
    neck: 1.037,
    shoulder: 0.431,
    lean: -0.149,
    breathe: 7.35,
    stride: 21.67,
  },
  snowman: {
    head: snowHead,
    chest: snowChest,
    arm: snowArm,
    leg: snowFoot,
    hips: 0.925,
    neck: 1.131,
    shoulder: 0.413,
    lean: -0.068,
    breathe: 4.071,
    stride: 14.7,
  },
  nutcracker: {
    head: soldierHead,
    chest: soldierChest,
    arm: soldierArm,
    leg: soldierFoot,
    hips: 0.966,
    neck: 1.126,
    shoulder: 0.427,
    lean: -0.018,
    breathe: 4.13,
    stride: 17.42,
  },
  santa: {
    head: santaHead,
    chest: () => torso(true),
    arm: (side: number) => arms(true, -side),
    leg: () => legs(true),
    hips: 0.922,
    neck: 1.148,
    lean: -0.104,
    breathe: 4.8,
    stride: 14,
  },
  krampus: {
    head: krampusHead,
    chest: () => torso(false),
    arm: (side: number) => arms(false, -side),
    leg: () => legs(false),
    hips: 0.922,
    neck: 1.051,
    lean: -0.194,
    breathe: 6.2,
    stride: 17,
  },
  bunny: {
    head: rabbitHead,
    chest: () => tailoredCoat(true),
    arm: (side: number) => duelistArm(true, side === -1),
    leg: () => duelistLeg(true),
    hips: 0.859,
    neck: 1.022,
    lean: -0.138,
    breathe: 9.8,
    stride: 20,
  },
  frost: {
    head: winterHead,
    chest: () => tailoredCoat(false),
    arm: (side: number) => duelistArm(false, side === -1),
    leg: () => duelistLeg(false),
    hips: 1.031,
    neck: 1.226,
    lean: -0.04,
    breathe: 4.1,
    stride: 16,
  },
  horseman: {
    head: lantern,
    chest: cuirass,
    arm: (side: number) => riderArm(side === -1),
    leg: riderLeg,
    hips: 1,
    neck: 1.29,
    lean: -0.052,
    breathe: 4,
    stride: 16,
  },
  leprechaun: {
    head: leprechaunHead,
    chest: leprechaunCoat,
    arm: (side: number) => leprechaunArm(side === -1),
    leg: leprechaunLeg,
    hips: 0.8,
    neck: 1.005,
    lean: -0.12,
    breathe: 8.6,
    stride: 23,
  },
}

/** A joint rig with world-space hands and planted feet. Combat is authoritative:
 * animation samples the current simulation frame, never advancing the move timer. */
export function createFighter(id: FighterId) {
  const santa = id === 'santa',
    krampus = id === 'krampus',
    bunny = id === 'bunny',
    frost = id === 'frost'
  const horseman = id === 'horseman',
    leprechaun = id === 'leprechaun'
  const cupid = id === 'cupid',
    nature = id === 'nature',
    reaper = id === 'reaper',
    sage = id === 'time'
  const ginger = id === 'ginger',
    turkey = id === 'turkey',
    snow = id === 'snowman',
    soldier = id === 'nutcracker'
  const agile = bunny || frost || leprechaun
  const root = new THREE.Group()
  const body = new THREE.Group()
  const material = fighterMaterial()
  root.add(body)
  const rig = rigs[id]
  const slim = cupid || nature || reaper || sage || soldier
  const waist = cupid || nature ? 0.151 : slim ? 0.177 : 0.211
  const shoulderWidth = 'shoulder' in rig ? rig.shoulder : agile ? 0.411 : 0.525
  const chest = rig.chest().finish(body, material)
  if (santa || krampus) chest.scale.set(1.113, 1.18, 1.084)
  else if (frost) chest.scale.set(1.056, 1.173, 1.044)
  const head = rig.head().finish(body, material)
  const ears = bunny
    ? sides.map(() => {
        const ear = new THREE.Mesh(rabbitEar(), material)
        head.add(ear)
        return ear
      })
    : []
  const lanternLight = horseman ? new THREE.MeshBasicMaterial({ vertexColors: true }) : null
  if (lanternLight) glow().finish(head, lanternLight)
  const wings = cupid
    ? sides.map((s) => {
        const wing = doveWing().finish(body, material)
        wing.scale.set(1.071 * s, 1.117, 1)
        return wing
      })
    : []
  const tail = turkey ? fan().finish(body, material) : null
  const bow = cupid ? roseBow().finish(root, material) : null
  const prop = sage
    ? hourglass().finish(root, material)
    : nature
      ? blossom().finish(root, material)
      : snow
        ? snowball().finish(root, material)
        : null
  const spectral = reaper
    ? scythe().finish(root, material)
    : horseman
      ? specter().finish(root, material)
      : null
  const focus = agile
    ? (leprechaun ? luckyCoin() : bunny ? castingEgg() : crystals()).finish(root, material)
    : null
  const cane = santa || ginger ? peppermint().finish(root, material) : null
  const trail = horseman
    ? mantle()
    : krampus
      ? sash()
      : bunny || frost
        ? ribbon(bunny)
        : snow || ginger
          ? snowScarf()
          : null
  const scarf = trail?.finish(body, material)
  let chain: THREE.InstancedMesh | undefined
  if (krampus) {
    chain = new THREE.InstancedMesh(chainLink().bake(), material, 9)
    chain.frustumCulled = false
    root.add(chain)
  }
  const limbs = sides.map((side) => {
    const { upper, lower, fist } = rig.arm(side)
    const { leg, foot, shin } = rig.leg()
    return {
      side,
      upper: upper.finish(root, material),
      lower: lower.finish(root, material),
      fist: fist.finish(root, material),
      leg: leg.finish(root, material),
      shin: shin.finish(root, material),
      foot: foot.finish(root, material),
    }
  })
  const shoulder = new THREE.Vector3(),
    elbow = new THREE.Vector3(),
    hip = new THREE.Vector3()
  const knee = new THREE.Vector3()
  const ankle = new THREE.Vector3(),
    delta = new THREE.Vector3()
  const matrix = new THREE.Matrix4()
  const links = [new THREE.Matrix4().makeRotationX(0.86), new THREE.Matrix4().makeRotationX(-0.38)]

  function update(f: Fighter, time: number, victory: boolean, portrait = false) {
    root.scale.x = f.facing
    const action = victory ? 'idle' : f.action
    const phase = f.frame / max(1, f.duration)
    const running = action === 'run'
    const guard = action === 'block' ? 1 : 0
    const inAir = !f.grounded && !victory
    const bounce = sin(time * rig.breathe)
    const stride = time * rig.stride
    const swing = running ? sin(stride) : 0
    const falling = action === 'fall' ? 1 : 0
    const hurt = action === 'hurt' ? 1 - smooth(phase, 0.55, 1) : 0
    const evade = action === 'dodge' ? sin(PI * phase) : 0
    const duck = action === 'crouch' ? 1 : evade
    const cheer = victory ? 1 : 0
    material.emissive.setHex(0)
    if (hurt && f.frame < 5) material.emissive.setRGB(1, 0.52, 0.41)
    else if (f.invulnerable > 0)
      material.emissive.setRGB(0.25, 0.52, 0.94).multiplyScalar(0.54 + 0.36 * sin(time * 25))

    // Each attack's anticipation, contact and follow-through match its frame data.
    let wind = 0,
      strike = 0
    if (isAttack(action)) {
      const move = FIGHTERS[id].moves[action]
      const end = move.startup + move.active
      wind =
        smooth(f.frame, -1, move.startup * 0.65) * (1 - smooth(f.frame, move.startup * 0.7, move.startup))
      strike = smooth(f.frame, move.startup * 0.67, move.startup) * (1 - smooth(f.frame, end, f.duration))
    }
    const swingAttack = action === 'light' || action === 'heavy'
    const slam = action === 'heavy' ? strike : 0
    const hit = swingAttack ? strike : 0
    const snare = action === 'grab' ? strike : 0
    const rising = action === 'recovery' ? strike : 0
    const ride =
      horseman && action === 'ultimate' ? smooth(f.frame, 0, 14) * (1 - smooth(f.frame, 48, 54)) : 0
    const rushing =
      ((santa || horseman || reaper || soldier) && action === 'ultimate') ||
      ((krampus || ginger || turkey) && action === 'special')
        ? strike
        : 0
    const toss =
      (santa || agile || horseman || nature || snow || soldier || cupid) && action === 'special' ? strike : 0
    const burst =
      ((krampus || frost || leprechaun || sage || nature || ginger || turkey) && action === 'ultimate') ||
      (sage && action === 'special')
        ? strike
        : 0
    const multishot = (snow || cupid) && action === 'ultimate' ? strike : 0
    const shot = multishot
      ? (0.5 + 0.5 * cos((2 * PI * (f.frame - FIGHTERS[id].moves.ultimate.startup)) / VOLLEY.interval)) *
        multishot
      : toss
    const reap = reaper && action === 'special' ? strike : 0
    const kick = bunny ? slam : 0
    const jab = bunny && action === 'light' ? strike : 0
    const nova = frost ? slam : 0
    const barrage = bunny && action === 'ultimate' ? strike : 0
    const release = f.frame - FIGHTERS.bunny.moves.ultimate.startup
    const volley = barrage * (0.5 + 0.5 * cos((2 * PI * release) / VOLLEY.interval))
    const pulse = frost ? strike : 0
    const dive = running ? 0.28 : (horseman ? 0.22 : 0.51) * rushing + 0.29 * evade
    const squat = 0.25 * duck + 0.101 * guard + 0.092 * wind + 0.12 * slam
    const bob =
      (bunny || reaper || cupid ? 0.058 : soldier ? 0.017 : 0.037) * bounce +
      0.078 * Math.abs(swing) +
      0.103 * cheer * bounce
    // Counterbalance the forward lean over the heels. Keep the two faces
    // readable when both players are pushing against the same contact plane.
    const offset =
      (agile || cupid || nature || soldier ? 0.128 : santa ? 0.125 : 0.237) * (1 - strike) +
      (running ? 0.286 : 0) +
      0.267 * duck
    body.position.set(
      0.162 * strike - 0.064 * wind - offset,
      rig.hips + bob + ride * 0.5 - squat + 0.192 * kick,
      0,
    )
    body.rotation.z =
      rig.lean +
      0.611 * kick +
      0.213 * nova -
      dive -
      0.41 * duck -
      0.164 * hit +
      0.203 * wind +
      0.46 * hurt +
      0.065 * cheer
    chest.rotation.y =
      0.59 + 0.144 * swing + 0.034 * bounce - 0.38 * wind + 0.976 * hit + 0.491 * snare - 0.25 * cheer
    head.position.set(
      krampus || turkey ? 0.16 : 0.058,
      rig.neck + (horseman ? 0.064 : 0.018) * bounce - 0.088 * guard,
      0.058,
    )
    head.rotation.set(
      (frost ? -0.16 : cupid || nature || sage ? -0.129 : bunny ? -0.046 : 0) +
        0.084 * guard +
        0.28 * rushing -
        0.24 * cheer -
        0.23 * hurt,
      0.684 + 0.138 * strike - 0.34 * cheer,
      -0.35 * body.rotation.z + 0.039 * bounce,
    )

    // Wingbeats and the tail fan pivot from the back, independent of
    // the shoulder twist when the front arm reaches out to attack.
    for (let i = 0; i < wings.length; i++) {
      const s = sides[i]
      wings[i].position.set(0.151 * s, 0.512, -0.184)
      const flap = inAir ? sin(time * 12.64) : bounce * 0.368
      wings[i].rotation.set(
        -0.094 - 0.261 * dive,
        0.064 + s * (0.156 + 0.279 * flap),
        s * (-0.112 + 0.136 * flap - 0.225 * dive + 0.158 * multishot),
      )
    }
    if (tail) {
      const glide = inAir && action === 'fall'
      tail.position.set(-0.209, 0.132, -0.315)
      tail.rotation.set(-0.093 - 0.317 * dive, 0.634 + 0.067 * bounce, 0.154 - 0.213 * dive + 0.087 * swing)
      tail.scale.set((glide ? 1.227 : 0.894) + 0.121 * burst, 0.984 + 0.041 * bounce + 0.083 * cheer, 1)
    }
    for (let i = 0; i < ears.length; i++) {
      const side = sides[i]
      ears[i].position.set(0.172 * side, 0.239, -0.076)
      ears[i].rotation.set(
        -0.129 + 0.178 * i - dive * 0.69 - 0.082 * bounce - 0.217 * kick,
        0.022 * side,
        -0.299 * side + 0.051 * sin(time * 6 + i),
      )
    }
    if (lanternLight && scarf) {
      lanternLight.color.setScalar(1.54 + 0.132 * bounce + 0.39 * strike + 0.17 * f.terror)
      scarf.position.set(-0.19, 0.71, -0.32)
      scarf.rotation.z = -0.025 - 0.44 * dive - 0.26 * rushing + 0.033 * sin(5 * time)
      scarf.rotation.y = -0.19 - 0.115 * sin(3 * time)
    } else if (scarf && (snow || ginger)) {
      scarf.position.set(-0.195, snow ? 0.729 : 0.653, -0.184)
      scarf.rotation.set(
        0.097 * sin(3 * time),
        0.039 + 0.132 * swing,
        0.132 + 0.104 * bounce - 0.56 * dive - 0.221 * hit,
      )
    } else if (scarf) {
      scarf.position.set(agile ? -0.19 : -0.291, bunny ? 0.69 : frost ? 0.818 : 0.758, -0.243)
      scarf.rotation.z = 0.414 - 0.307 * dive + 0.096 * sin(time * 6) - 0.311 * hit - 0.391 * rushing
      scarf.rotation.x = 0.153 * sin(time * 4)
    }

    for (const { side, leg, shin, foot, upper, lower, fist } of limbs) {
      const near = side === -1
      const lift = running ? (soldier ? 0.476 : 0.344) * max(0, side * cos(stride)) : 0
      const split = running
        ? 0.132 + 0.654 * swing
        : (cupid || nature ? 0.323 : soldier ? 0.31 : frost ? 0.409 : 0.464) + 0.141 * duck + 0.116 * slam
      foot.position.set(
        side * split - 0.246 * rushing - 0.215 * evade,
        lift + (inAir ? (near ? 0.234 - 0.133 * falling : 0.073 + 0.146 * falling) : 0) + 0.1 * rising,
        -0.194 * side,
      )
      foot.rotation.set(0, near ? -0.447 : 0.15, lift * side + (inAir ? (near ? -0.91 : 0.27) : 0))
      if (soldier && running) foot.rotation.z += 0.567 * lift
      if ((cupid || reaper) && inAir) foot.rotation.z -= 0.434
      if (ride) {
        foot.position.y += 0.73 * ride
        foot.position.z -= 0.213 * ride * side
        foot.position.x += ride * (0.28 - side * 0.316)
      }
      if (kick && !near) {
        // Drive the front boot from the floor to an upward follow-through.
        const move = FIGHTERS.bunny.moves.heavy
        const sweep = smooth(f.frame, move.startup - 1, move.startup + move.active / 2)
        foot.position.x += kick * (0.836 - 0.248 * sweep)
        foot.position.y += kick * (0.769 + 0.953 * sweep)
        foot.rotation.z += kick * (1.009 + 0.453 * sweep)
      }
      hip
        .set(side * waist, slim ? 0.043 : 0.134, -side * (slim ? waist * 0.5 : 0.105))
        .applyQuaternion(body.quaternion)
        .add(body.position)
      ankle.set(0, 0.184, 0).applyQuaternion(foot.quaternion).add(foot.position)
      knee.lerpVectors(hip, ankle, 0.511)
      const bend = 0.129 + 0.467 * lift + 0.164 * duck + (inAir ? 0.141 : 0)
      knee.x += 0.289 * ride
      knee.x += near ? bend * 0.5 : bend + 0.178 * kick
      if (!near) knee.y += 0.304 * kick
      knee.z += near ? bend : -0.46 * bend
      stretch(leg, hip, knee, delta)
      stretch(shin, knee, ankle, delta)

      shoulder
        .set(shoulderWidth * side, bunny || leprechaun ? 0.581 : 0.641, 0)
        .applyQuaternion(chest.quaternion)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      const hand = fist.position
      if (near) {
        hand.set(
          -0.346 -
            0.21 * wind +
            0.389 * swing +
            1.125 * hit +
            1.1 * snare +
            0.598 * guard -
            0.215 * rushing -
            0.218 * evade,
          (santa ? 0.459 : 0.341) +
            (action === 'heavy' ? 1.052 : 0.478) * wind +
            0.051 * hit -
            0.182 * slam +
            0.074 * snare +
            0.412 * guard +
            0.367 * falling +
            0.228 * hurt +
            0.99 * burst +
            0.847 * cheer,
          0.643 - 0.255 * hit - 0.35 * cheer,
        )
      } else {
        hand.set(
          0.892 -
            0.341 * swing -
            0.115 * wind +
            0.354 * snare +
            0.372 * toss +
            0.303 * rushing -
            0.183 * evade -
            0.119 * rising -
            0.184 * hit -
            0.215 * guard +
            0.113 * burst,
          (santa ? 0.691 : 0.487) +
            0.04 * bounce +
            0.53 * wind +
            0.826 * rising +
            0.308 * toss +
            0.247 * guard +
            0.291 * falling +
            0.41 * hurt +
            0.78 * burst +
            0.73 * cheer +
            0.336 * rushing +
            0.216 * evade,
          -0.098,
        )
      }
      if (bunny) {
        if (near) {
          hand.x += 0.177 + 0.117 * jab - 1.482 * kick - 0.211 * wind
          hand.y += 0.19 + 0.082 * jab + 0.236 * kick + 0.561 * barrage - 0.334 * volley
          hand.z -= 0.12
          if (portrait) hand.set(-0.67, 0.822 + 0.022 * bounce, 0.435)
        } else {
          hand.x += -0.096 + 0.594 * volley - 0.221 * kick
          hand.y += 0.052 + 0.692 * barrage - 0.55 * volley + 0.346 * kick - 0.457 * toss
        }
      } else if (frost) {
        if (near) {
          hand.x -= 0.197 + 0.062 * wind + 0.377 * nova
          hand.y += 0.134 + 0.193 * hit + 0.274 * nova
        } else {
          hand.y += 0.031 + 0.166 * hit - 0.496 * toss
          hand.x += 0.039 + 0.298 * hit - 0.19 * toss
        }
      }
      if (leprechaun) {
        if (near) {
          hand.y += 0.09 + 0.27 * strike
          if (portrait) hand.set(-0.71, 0.79 + 0.025 * bounce, 0.44)
        } else {
          const flick =
            cos(((f.frame - FIGHTERS.leprechaun.moves.special.startup) * 2 * PI) / BARRAGE.interval) * toss
          hand.y += 0.12 - 0.33 * toss - 0.26 * flick
          hand.x += 0.148 * flick - 0.1
        }
      }
      if (horseman) {
        if (near) {
          hand.x += -0.196 - 0.18 * wind + 0.546 * hit - 0.3 * ride
          hand.y += 0.18 + 0.141 * strike + 0.46 * ride
          if (portrait) hand.set(-0.712, 0.391 + 0.04 * bounce, 0.478)
        } else {
          hand.x -= 0.524 * ride
          hand.y -= 0.37 * toss + 0.104 * ride
        }
      }
      if (cupid) {
        if (near) {
          hand.x += 0.146 + 0.285 * shot - 0.324 * wind
          hand.y += 0.231 + 0.229 * wind + 0.313 * multishot
          hand.z -= 0.214
        } else {
          hand.x += 0.161 + 0.345 * shot
          hand.y += 0.194 + 0.178 * multishot - 0.185 * toss
        }
      } else if (sage || nature) {
        if (near) {
          hand.x -= 0.223 + 0.217 * wind + 0.253 * burst
          hand.y += 0.166 + 0.299 * strike
          if (portrait) hand.set(-0.691, 0.558 + 0.025 * bounce, 0.387)
        } else {
          hand.y += 0.141 - 0.32 * toss
          hand.x += 0.178 * toss - 0.078
        }
      } else if (reaper) {
        if (near) {
          hand.x += -0.227 + 0.442 * hit + 1.237 * reap + 1.068 * rushing
          hand.y += 0.132 + 0.171 * hit + 0.137 * reap + 0.193 * rushing
          if (portrait) hand.set(-0.647, 0.477 + 0.021 * bounce, 0.341)
        } else hand.x -= 0.159 + 0.381 * rushing
      } else if (turkey) {
        hand.y += 0.159 + 0.174 * wind - 0.183 * rushing
        if (inAir && action === 'fall') {
          hand.x += near ? -0.687 : 0.29
          hand.y += 0.32
        }
      } else if (ginger) {
        if (near) {
          hand.x -= 0.152 - 0.231 * hit
          hand.y += 0.124 + 0.21 * hit
        } else hand.y += 0.098
      } else if (snow) {
        if (near) hand.y += 0.273 - 0.384 * shot
        else {
          hand.y += 0.226 + 0.237 * multishot - 0.434 * shot
          hand.x += 0.363 * shot - 0.186
        }
      } else if (soldier) {
        if (near) {
          hand.y += 0.139 + 0.148 * hit + 0.221 * rushing
          hand.x += -0.175 + 0.814 * rushing
        } else {
          hand.y += 0.117 - 0.17 * toss
          hand.x += 0.231 * toss
        }
      }
      hand.applyQuaternion(body.quaternion).add(body.position)
      elbow.lerpVectors(shoulder, hand, 0.52)
      elbow.x -= (near ? 0.297 : 0.136) * (1 - strike)
      elbow.y -= 0.314 * (1 - strike) * (1 - 0.73 * hurt)
      elbow.z += near ? 0.119 : -0.11
      stretch(upper, shoulder, elbow, delta)
      stretch(lower, elbow, hand, delta)
      fist.rotation.set(
        0.082 * wind - 0.102 * hit,
        near ? -0.577 + 0.511 * hit : -0.304,
        near ? -0.324 * hit : 0.36 + rising,
      )

      if (frost) {
        fist.rotation.y = near ? -0.332 : 0.124
        fist.rotation.z = near ? 0.033 * hit - 0.245 + 0.774 * burst : 0.081 - 0.313 * toss + 0.413 * burst
      }
      if (bow && !near) {
        bow.position.copy(hand)
        bow.rotation.set(0.11, 0.237 - 0.362 * shot, -0.262 + 0.041 * bounce + 0.262 * shot - 0.864 * hit)
      }
      if (prop && near === (sage || portrait)) {
        prop.position.copy(hand)
        prop.visible = portrait || (!hurt && !guard)
        if (sage) {
          prop.position.y += 0.418 + 0.051 * bounce + 0.086 * burst
          prop.rotation.set(0.13, time * 0.77, 0.067 * bounce + PI * burst)
          prop.scale.setScalar(1 + 0.231 * burst)
        } else if (nature) {
          prop.position.y += 0.327 + 0.051 * bounce
          prop.rotation.set(0.087, 0.241, 0.89 * time)
          prop.scale.setScalar(1 - 0.642 * toss + 0.585 * burst)
        } else {
          prop.visible = portrait || ((action === 'special' || action === 'ultimate') && shot < 0.562)
          prop.position.y += 0.269
        }
      }
      // Lift the egg or the lucky coin beside the face for the gallery.
      const posing = (bunny || leprechaun) && portrait
      if (near === posing && focus) {
        focus.position.copy(hand)
        focus.rotation.y = posing ? 0.31 : time * (bunny ? 4.6 : 2.44)
        if (leprechaun) {
          focus.visible = posing || (!hurt && !guard && !hit && !evade)
          focus.position.y += posing ? 0.264 : 0.312 + 0.073 * bounce
          focus.rotation.y = posing ? 0.27 : time * 5
          focus.scale.setScalar(posing ? 1.22 : 1 + 0.5 * burst)
        } else if (bunny) {
          focus.scale.setScalar(posing ? 1.17 : 1)
          focus.visible =
            posing ||
            (action === 'special' && f.frame < FIGHTERS.bunny.moves.special.startup) ||
            (action === 'ultimate' &&
              (release < 0 ||
                (release < (VOLLEY.lifts.length - 1) * VOLLEY.interval && release % VOLLEY.interval > 2)))
          focus.position.y += posing ? 0.296 : 0.214
          if (posing) focus.position.x -= 0.045
        } else {
          focus.visible = !hurt && !guard
          focus.position.x += 0.09 + 0.154 * pulse
          focus.position.y += 0.368 + 0.048 * sin(time * 5) - 0.217 * toss
          focus.scale.setScalar(1 + 0.346 * wind + 0.44 * burst - 0.513 * toss)
        }
      }
      if (!near) continue
      if (spectral) {
        spectral.position.copy(hand)
        spectral.rotation.z =
          (portrait ? (reaper ? 0.664 : 0.466) : 0.79) +
          0.048 * bounce +
          0.123 * swing +
          0.168 * wind -
          2.23 * hit -
          1.94 * reap -
          2.021 * (reaper ? rushing : 0) -
          0.32 * cheer -
          0.267 * ride
        spectral.rotation.y = 0.107 + 0.315 * guard - 0.116 * slam
      }
      if (cane) {
        const heavy = action === 'heavy'
        cane.position.copy(hand)
        cane.rotation.z =
          0.752 +
          0.066 * bounce +
          0.24 * swing +
          (heavy ? -0.528 : 0.376) * wind -
          (heavy ? 2.32 : 1.948) * hit -
          0.285 * cheer
        cane.rotation.y = 0.223 - 0.841 * guard - 0.248 * slam
      }
      if (chain) {
        // Integrate orientations along a fixed-length chain. As the arm
        // lashes out, the links gradually unwind into the move's hitbox.
        const lash = max(hit, snare, burst)
        let x = hand.x,
          y = hand.y
        for (let i = 0; i < chain.count; i++) {
          const t = (i + 1) / chain.count
          const trail = -1.67 - 2.565 * t + 0.156 * sin(4 * time + t) - 0.552 * duck
          const angle = trail * (1 - lash) + (0.211 - 0.573 * slam - 2.27 * burst) * lash
          x += 0.145 * cos(angle)
          y += 0.145 * sin(angle)
          matrix
            .makeRotationZ(angle)
            .multiply(links[i % 2])
            .setPosition(x, y, hand.z - 0.179 * t)
          chain.setMatrixAt(i, matrix)
        }
        chain.instanceMatrix.needsUpdate = true
      }
    }
  }
  return { root, update }
}
