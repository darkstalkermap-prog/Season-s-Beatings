import { fighterMaterial } from './fighterMaterial'
import * as THREE from 'three'
import { FIGHTERS, VOLLEY, isAttack } from '../sim/rules'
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
  shade = 0xc6d4ec,
  leather = 0x24172c
const fir = 0x00704a,
  fur = 0x7946bd,
  mane = 0x482065,
  dark = 0x211637
const flame = 0xff4800,
  coal = 0x170e25,
  ivory = 0xffdd9c
const sides = [-1, 1] as const
const { PI, sin, cos, max } = Math

function santaHead() {
  const m = new Sculpt()
  m.ball(shade, [0, -0.03, -0.09], [0.42, 0.42, 0.35])
  m.ball(0xffa374, [0, 0, 0], [0.396, 0.366, 0.358])
  m.ball(shade, [0, -0.24, 0.14], [0.421, 0.385, 0.31], 0, 16)
  for (const s of sides) {
    // Cheek, sideburn, fierce eyes and swept-back brows.
    m.ball(0xee6356, [s * 0.212, -0.052, 0.25], [0.126, 0.084, 0.085], s * 0.2)
    m.ball(0xff9569, [s * 0.366, 0.001, -0.01], [0.063, 0.085, 0.073])
    m.tuft(white, [
      [s * 0.33, 0.2, 0.085, 0.086],
      [s * 0.322, -0.05, 0.146, 0.069],
      [s * 0.426, -0.185, 0.11, 0.071],
      [s * 0.501, -0.15, 0.061, 0],
    ])
    m.ball(leather, [s * 0.145, 0.054, 0.31], [0.127, 0.099, 0.053], s * 0.23)
    m.ball(white, [s * 0.145, 0.047, 0.327], [0.116, 0.068, 0.058], s * 0.23)
    m.ball(0x066481, [s * 0.125, 0.044, 0.354], [0.06, 0.069, 0.043])
    m.ball(coal, [s * 0.12, 0.043, 0.368], [0.042, 0.054, 0.035])
    m.ball(white, [s * 0.12 - 0.012, 0.074, 0.399], [0.018, 0.018, 0.012], 0, 8)
    m.tuft(white, [
      [s * 0.012, 0.03, 0.356, 0.025],
      [s * 0.095, 0.099, 0.388, 0.067],
      [s * 0.247, 0.178, 0.32, 0.064],
      [s * 0.401, 0.206, 0.182, 0.002],
    ])
    // Overlapping locks form the beard's scalloped edge.
    for (let i = 0; i < 3; i++) {
      const x = s * (0.106 + i * 0.098),
        z = 0.34 - i * 0.07
      m.tuft(i === 1 ? 0xeaf1ff : white, [
        [x, -0.192, z, 0.102],
        [x * 1.13, -0.35 + i * 0.049, z + 0.073, 0.133],
        [x * 1.18, -0.495 + i * 0.08, z + 0.056, 0.085],
        [x * 1.46, -0.584 + i * 0.11, z - 0.017, 0],
      ])
    }
  }
  m.tuft(white, [
    [0, -0.32, 0.366, 0.132],
    [0, -0.555, 0.386, 0.129],
    [-0.086, -0.677, 0.422, 0.062],
    [-0.133, -0.71, 0.503, 0],
  ])
  // An upturned, confident grin under his moustache.
  m.tuft(
    0x612337,
    [
      [-0.227, -0.142, 0.391, 0.01],
      [-0.139, -0.2, 0.443, 0.068],
      [0.017, -0.226, 0.468, 0.084],
      [0.151, -0.198, 0.43, 0.058],
      [0.209, -0.146, 0.408, 0.004],
    ],
    20,
    10,
  )
  m.tuft(
    white,
    [
      [-0.204, -0.146, 0.435, 0.002],
      [-0.13, -0.193, 0.486, 0.05],
      [0.018, -0.216, 0.503, 0.064],
      [0.126, -0.203, 0.466, 0.041],
      [0.186, -0.158, 0.437, 0.002],
    ],
    20,
    12,
  )
  for (const side of sides) {
    for (let i = 0; i < 4; i++) {
      const x = side * (0.152 + 0.051 * i)
      m.tuft(i % 2 ? white : shade, [
        [x, -0.194, 0.372, 0.061],
        [x * 1.17, -0.36, 0.343, 0.068],
        [x * 1.25, -0.578 + i * 0.057, 0.311 - i * 0.038, 0.052],
        [x * 1.59, -0.667 + i * 0.071, 0.343 - i * 0.075, 0],
      ])
      m.tuft(i % 2 ? white : shade, [
        [side * 0.316, 0.134 - 0.04 * i, 0.045, 0.071],
        [side * 0.401, -0.022 - i * 0.042, -0.053, 0.084],
        [side * 0.412, -0.033 - i * 0.05, -0.24, 0.069],
        [side * 0.374, -0.017 - i * 0.062, -0.478, 0],
      ])
    }
  }
  for (const s of sides) {
    m.tuft(0xfff4d6, [
      [s * 0.024, -0.095, 0.395, 0.065],
      [s * 0.153, -0.111, 0.446, 0.093],
      [s * 0.368, -0.119, 0.377, 0.075],
      [s * 0.501, -0.088, 0.291, 0.048],
      [s * 0.599, -0.01, 0.22, 0],
    ])
  }
  m.ball(0xfb6159, [0, -0.027, 0.442], [0.128, 0.094, 0.104])
  m.ball(0xffba8a, [-0.031, -0.003, 0.535], [0.041, 0.026, 0.009], 0, 8)
  // Floppy velvet cap with a doubled-over tip and a fur pompon.
  m.tuft(
    red,
    [
      [0, 0.201, -0.025, 0.394],
      [0, 0.367, -0.016, 0.337],
      [-0.092, 0.485, -0.057, 0.221],
      [-0.341, 0.53, -0.088, 0.126],
      [-0.518, 0.492, -0.127, 0.079],
      [-0.63, 0.337, -0.154, 0.031],
    ],
    22,
    16,
  )
  m.ball(white, [-0.636, 0.29, -0.154], [0.129, 0.127, 0.126])
  m.ring(white, [0, 0.246, 0], 0.34, 0.076, [1, 0.96, 1], [PI / 2, 0, 0])
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    m.ball(white, [0.343 * sin(a), 0.249 + 0.019 * sin(a), 0.33 * cos(a)], [0.112, 0.105, 0.1], 0, 10)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12
    m.tuft(
      white,
      [
        [0.387 * sin(a), 0.248, 0.384 * cos(a), 0.043],
        [0.407 * sin(a + 0.02), 0.292, 0.395 * cos(a + 0.02), 0.046],
        [0.424 * sin(a + 0.077), 0.369, 0.417 * cos(a + 0.077), 0],
      ],
      5,
      6,
    )
  }
  // Holly sprig on the nearer temple.
  m.ball(fir, [-0.323, 0.359, 0.258], [0.052, 0.126, 0.036], 0.38)
  m.ball(fir, [-0.385, 0.313, 0.227], [0.046, 0.113, 0.045], 1.39)
  for (const s of sides)
    m.ball(red, [-0.31 + 0.038 * s, 0.274, 0.312 - 0.017 * s], [0.043, 0.045, 0.046], 0, 8)
  m.ball(gold, [-0.319, 0.319, 0.33], [0.036, 0.035, 0.036], 0, 8)
  return m
}

function krampusHead() {
  const m = new Sculpt()
  m.ball(mane, [0, -0.017, -0.116], [0.488, 0.459, 0.433])
  m.ball(fur, [0, 0, 0], [0.381, 0.362, 0.357])
  m.ball(0xb65a9d, [0, -0.115, 0.19], [0.297, 0.228, 0.251])
  m.tuft(dark, [
    [0, -0.268, 0.248, 0.18],
    [0, -0.415, 0.31, 0.113],
    [0, -0.51, 0.363, 0.039],
    [0, -0.55, 0.425, 0],
  ])
  // A crescent grin, broken up by individually sculpted fangs.
  m.ball(coal, [0, -0.201, 0.334], [0.326, 0.166, 0.161])
  m.ball(0xd1224a, [0, -0.299, 0.429], [0.173, 0.034, 0.049], 0.156)
  for (const s of sides) {
    for (const i of [0, 1, 2]) {
      const x = 0.043 + 0.068 * i,
        z = 0.486 - i * i * 0.008
      m.tuft(ivory, [
        [s * x, -0.095, z - 0.024, 0.039],
        [s * x, -0.131, z, 0.03],
        [s * (x - 0.016), -0.18 - i * 0.009, z + 0.008, 0],
      ])
    }
    m.tuft(ivory, [
      [s * 0.176, -0.293, 0.354, 0.057],
      [s * 0.235, -0.216, 0.436, 0.048],
      [s * 0.27, -0.089, 0.479, 0],
    ])
    for (let i = 0; i < 3; i++) {
      const x = s * (0.053 + 0.06 * i)
      m.tuft(white, [
        [x, -0.302, 0.425, 0.036],
        [x, -0.274, 0.454, 0.03],
        [x, -0.244 + i * 0.007, 0.482, 0],
      ])
    }
    m.tuft(fur, [
      [s * 0.31, 0.025, -0.05, 0.135],
      [s * 0.512, 0.102, -0.067, 0.093],
      [s * 0.872, 0.211, -0.302, 0],
    ])
    m.tuft(0xec5272, [
      [s * 0.365, 0.018, 0.022, 0.055],
      [s * 0.502, 0.087, 0.02, 0.042],
      [s * 0.796, 0.181, -0.194, 0],
    ])
    m.ring(gold, [s * 0.534, -0.013, -0.005], 0.072, 0.017, [0.89, 1.14, 1], [0, s * 0.35, 0])
    for (let i = 0; i < 3; i++) {
      m.tuft(i === 1 ? fur : mane, [
        [s * 0.311, -0.025 - i * 0.094, 0.111 - i * 0.094, 0.137],
        [s * 0.415, -0.116 - i * 0.104, 0.131 - i * 0.117, 0.106],
        [s * (0.584 - i * 0.04), -0.149 - i * 0.141, 0.028 - i * 0.117, 0],
      ])
    }
    m.ball(coal, [s * 0.156, 0.054, 0.313], [0.18, 0.109, 0.071], s * 0.381)
    m.ball(flame, [s * 0.153, 0.043, 0.345], [0.142, 0.078, 0.058], s * 0.381)
    m.ball(0xffc000, [s * 0.15, 0.036, 0.36], [0.125, 0.055, 0.06], s * 0.381)
    m.ball(glint, [s * 0.134, 0.033, 0.381], [0.088, 0.036, 0.05], s * 0.381)
    m.tuft(0x401151, [
      [s * 0.003, 0.056, 0.35, 0.031],
      [s * 0.114, 0.097, 0.37, 0.062],
      [s * 0.28, 0.19, 0.276, 0.079],
      [s * 0.414, 0.23, 0.12, 0.005],
    ])
    m.tuft(flame, [
      [s * 0.152, -0.066, 0.373, 0.014],
      [s * 0.25, -0.04, 0.347, 0.02],
      [s * 0.351, 0.004, 0.18, 0.001],
    ])
    // Swept mane and beard frame the grin.
    for (let i = 0; i < 5; i++) {
      const z = -0.181 - 0.054 * i
      const y = 0.22 - i * 0.121
      m.tuft(i % 2 ? mane : fur, [
        [s * 0.284, y, z, 0.131],
        [s * 0.402, y - 0.074, z - 0.074, 0.126],
        [s * 0.462, y - 0.086, z - 0.271, 0.08],
        [s * 0.554, y - 0.008, z - 0.463, 0],
      ])
    }
    m.tuft(0xb974d2, [
      [s * 0.171, -0.277, 0.206, 0.065],
      [s * 0.149, -0.381, 0.247, 0.083],
      [s * 0.179, -0.457, 0.381, 0],
    ])
    // Curving ram horns with ridged brass inlay and hot tips.
    const horn = (t: number) => {
      if (t > 0.9) return gold
      if (t > 0.76) return flame
      if (t < 0.14) return t < 0.061 ? brass : gold
      return (t * 8) % 1 < 0.35 ? 0xf19537 : 0x621934
    }
    m.tuft(
      horn,
      [
        [s * 0.193, 0.232, -0.042, 0.162],
        [s * 0.386, 0.352, -0.087, 0.168],
        [s * 0.584, 0.535, -0.24, 0.135],
        [s * 0.594, 0.649, -0.556, 0.084],
        [s * 0.604, 0.587, -0.866, 0.041],
        [s * 0.614, 0.383, -1.043, 0],
      ],
      38,
      12,
    )
  }
  m.ball(0xc54e91, [0, -0.047, 0.384], [0.184, 0.084, 0.115])
  m.ball(coal, [0, -0.044, 0.455], [0.112, 0.067, 0.08])
  m.ball(0xd14e8a, [-0.022, -0.019, 0.525], [0.046, 0.018, 0.012], 0, 8)
  m.ring(gold, [0, -0.126, 0.512], 0.067, 0.02)
  for (let i = -3; i <= 3; i++) {
    m.tuft(i % 2 ? mane : fur, [
      [i * 0.058, 0.182, 0.215, 0.066],
      [i * 0.084, 0.387, 0.096, 0.081],
      [i * 0.122, 0.492, -0.176, 0.055],
      [i * 0.158, 0.592, -0.435, 0],
    ])
  }
  for (const i of [-1, 0, 1]) {
    m.tuft(i ? fur : 0xbd60d2, [
      [i * 0.108, 0.231, 0.084, 0.143],
      [i * 0.127, 0.386, -0.057, 0.131],
      [i * 0.158, 0.45, -0.327, 0.084],
      [i * 0.187, 0.439, -0.554, 0],
    ])
  }
  return m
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
      ])
    }
  } else {
    m.ball(mane, [0, 0.513, 0.003], [0.59, 0.326, 0.382])
    for (let i = 0; i < 18; i++) {
      const a = (i * PI) / 9
      m.tuft(i % 2 ? mane : fur, [
        [0.351 * sin(a), 0.614, 0.208 * cos(a), 0.127],
        [0.511 * sin(a), 0.714, 0.333 * cos(a), 0.121],
        [0.631 * sin(a), 0.741, 0.431 * cos(a), 0.074],
        [0.767 * sin(a), 0.849, 0.471 * cos(a), 0],
      ])
      m.tuft(i % 2 ? dark : mane, [
        [0.377 * sin(a), 0.101, 0.304 * cos(a), 0.094],
        [0.451 * sin(a), -0.054, 0.37 * cos(a), 0.093],
        [0.542 * sin(a), -0.206 - 0.068 * sin(a * 5), 0.414 * cos(a), 0],
      ])
    }
    for (const s of sides) {
      for (const i of [0, 1]) {
        m.tuft(i ? fur : mane, [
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
    // A broken chain and great brass bell hang from the ruff.
    for (let i = -5; i <= 5; i++) {
      m.ring(
        i % 2 ? gold : brass,
        [i * 0.087, 0.324 + i * i * 0.011, 0.408 - i * i * 0.0063],
        0.059,
        0.019,
        [1.22, 1, 1],
        [i % 2 ? 0.318 : 0.986, 0, 0.205 * i],
      )
    }
    m.ball(brass, [0, 0.274, 0.48], [0.138, 0.138, 0.134])
    m.band(gold, [0, 0.214, 0.48], [0.165, 0.15, 0.16], 0.876)
    m.ring(glint, [0, 0.151, 0.48], 0.15, 0.021, [1, 1, 1], [PI / 2, 0, 0])
    m.ball(iron, [0, 0.13, 0.48], [0.067, 0.071, 0.064])
  }
  m.band(leather, [0, 0.147, 0], [0.495, 0.163, 0.413], 1.024)
  for (const s of sides) {
    m.band(santa ? gold : steel, [0, 0.145 + s * 0.078, 0], [0.505, 0.014, 0.42])
    for (let i = 0; i < 3; i++) {
      const a = s * (0.588 + i * 0.531)
      m.ball(santa ? gold : steel, [0.503 * sin(a), 0.15, 0.424 * cos(a)], [0.033, 0.034, 0.03], 0, 8)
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
    for (const s of sides) {
      upper.tuft(fur, [
        [0, 0.2, 0.08, 0.128],
        [s * 0.165, 0.212, 0.122, 0.097],
        [s * 0.333, 0.096, 0.125, 0],
      ])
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

/** A joint rig with world-space hands and planted feet. Combat is authoritative:
 * animation samples the current simulation frame, never advancing the move timer. */
export function createFighter(id: FighterId) {
  const santa = id === 'santa',
    krampus = id === 'krampus',
    bunny = id === 'bunny',
    frost = id === 'frost'
  const agile = bunny || frost
  const root = new THREE.Group()
  const body = new THREE.Group()
  const material = fighterMaterial()
  root.add(body)
  const chest = (agile ? tailoredCoat(bunny) : torso(santa)).finish(body, material)
  if (!agile) chest.scale.set(1.113, 1.18, 1.084)
  else if (frost) chest.scale.set(1.056, 1.173, 1.044)
  const sculptHead = { santa: santaHead, krampus: krampusHead, bunny: rabbitHead, frost: winterHead }
  const head = sculptHead[id]().finish(body, material)
  const ears = bunny
    ? sides.map(() => {
        const ear = new THREE.Mesh(rabbitEar(), material)
        head.add(ear)
        return ear
      })
    : []
  const focus = agile ? (bunny ? castingEgg() : crystals()).finish(root, material) : null
  const cane = santa ? peppermint().finish(root, material) : null
  const scarf = santa ? null : (krampus ? sash() : ribbon(bunny)).finish(body, material)
  let chain: THREE.InstancedMesh | undefined
  if (krampus) {
    chain = new THREE.InstancedMesh(chainLink().bake(), material, 9)
    chain.frustumCulled = false
    root.add(chain)
  }
  const limbs = sides.map((side) => {
    const { upper, lower, fist } = agile ? duelistArm(bunny, side === -1) : arms(santa, -side)
    const { leg, foot, shin } = agile ? duelistLeg(bunny) : legs(santa)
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
    const bounce = sin(time * (bunny ? 9.8 : frost ? 4.1 : santa ? 4.8 : 6.2))
    const stride = time * (bunny ? 20 : frost ? 16 : santa ? 14 : 17)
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
    const rushing = (santa && action === 'ultimate') || (krampus && action === 'special') ? strike : 0
    const toss = (santa || agile) && action === 'special' ? strike : 0
    const burst = (krampus || frost) && action === 'ultimate' ? strike : 0
    const kick = bunny ? slam : 0
    const jab = bunny && action === 'light' ? strike : 0
    const nova = frost ? slam : 0
    const barrage = bunny && action === 'ultimate' ? strike : 0
    const release = f.frame - FIGHTERS.bunny.moves.ultimate.startup
    const volley = barrage * (0.5 + 0.5 * cos((2 * PI * release) / VOLLEY.interval))
    const pulse = frost ? strike : 0
    const dive = running ? 0.28 : 0.51 * rushing + 0.29 * evade
    const squat = 0.25 * duck + 0.101 * guard + 0.092 * wind + 0.12 * slam
    const bob = (bunny ? 0.058 : 0.037) * bounce + 0.078 * Math.abs(swing) + 0.103 * cheer * bounce
    // Counterbalance the forward lean over the heels. Keep the two faces
    // readable when both players are pushing against the same contact plane.
    const offset =
      (agile ? 0.128 : santa ? 0.125 : 0.237) * (1 - strike) + (running ? 0.286 : 0) + 0.267 * duck
    const height = bunny ? 0.859 : frost ? 1.031 : 0.922
    body.position.set(0.162 * strike - 0.064 * wind - offset, height + bob - squat + 0.192 * kick, 0)
    body.rotation.z =
      (frost ? -0.04 : bunny ? -0.138 : santa ? -0.104 : -0.194) +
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
      krampus ? 0.16 : 0.058,
      (bunny ? 1.022 : frost ? 1.226 : santa ? 1.148 : 1.051) + 0.018 * bounce - 0.088 * guard,
      0.058,
    )
    head.rotation.set(
      (frost ? -0.16 : bunny ? -0.046 : 0) + 0.084 * guard + 0.28 * rushing - 0.24 * cheer - 0.23 * hurt,
      0.684 + 0.138 * strike - 0.34 * cheer,
      -0.35 * body.rotation.z + 0.039 * bounce,
    )

    for (let i = 0; i < ears.length; i++) {
      const side = sides[i]
      ears[i].position.set(0.172 * side, 0.239, -0.076)
      ears[i].rotation.set(
        -0.129 + 0.178 * i - dive * 0.69 - 0.082 * bounce - 0.217 * kick,
        0.022 * side,
        -0.299 * side + 0.051 * sin(time * 6 + i),
      )
    }
    if (scarf) {
      scarf.position.set(agile ? -0.19 : -0.291, bunny ? 0.69 : frost ? 0.818 : 0.758, -0.243)
      scarf.rotation.z = 0.414 - 0.307 * dive + 0.096 * sin(time * 6) - 0.311 * hit - 0.391 * rushing
      scarf.rotation.x = 0.153 * sin(time * 4)
    }

    for (const { side, leg, shin, foot, upper, lower, fist } of limbs) {
      const near = side === -1
      const lift = running ? 0.344 * max(0, side * cos(stride)) : 0
      const split = running ? 0.132 + 0.654 * swing : (frost ? 0.409 : 0.464) + 0.141 * duck + 0.116 * slam
      foot.position.set(
        side * split - 0.246 * rushing - 0.215 * evade,
        lift + (inAir ? (near ? 0.234 - 0.133 * falling : 0.073 + 0.146 * falling) : 0) + 0.1 * rising,
        -0.194 * side,
      )
      foot.rotation.set(0, near ? -0.447 : 0.15, lift * side + (inAir ? (near ? -0.91 : 0.27) : 0))
      if (kick && !near) {
        // Drive the front boot from the floor to an upward follow-through.
        const move = FIGHTERS.bunny.moves.heavy
        const sweep = smooth(f.frame, move.startup - 1, move.startup + move.active / 2)
        foot.position.x += kick * (0.836 - 0.248 * sweep)
        foot.position.y += kick * (0.769 + 0.953 * sweep)
        foot.rotation.z += kick * (1.009 + 0.453 * sweep)
      }
      hip
        .set(side * 0.211, 0.134, -side * 0.105)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      ankle.set(0, 0.184, 0).applyQuaternion(foot.quaternion).add(foot.position)
      knee.lerpVectors(hip, ankle, 0.511)
      const bend = 0.129 + 0.467 * lift + 0.164 * duck + (inAir ? 0.141 : 0)
      knee.x += near ? bend * 0.5 : bend + 0.178 * kick
      if (!near) knee.y += 0.304 * kick
      knee.z += near ? bend : -0.46 * bend
      stretch(leg, hip, knee, delta)
      stretch(shin, knee, ankle, delta)

      shoulder
        .set((agile ? 0.411 : 0.525) * side, bunny ? 0.581 : 0.641, 0)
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
      // In the portrait pose, hold the painted egg beside the face.
      const posing = bunny && portrait
      if (near === posing && focus) {
        focus.position.copy(hand)
        focus.rotation.y = posing ? 0.31 : time * (bunny ? 4.6 : 2.44)
        if (bunny) {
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
