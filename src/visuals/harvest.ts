import { Sculpt } from './sculpt'
import {
  armature,
  brass,
  buckle,
  eye,
  gait,
  gold,
  ink,
  leaf,
  pearl,
  red,
  sides,
  wine,
} from './festivalDetails'
import { topHat } from './parade'

const { PI, sin, cos, abs, sqrt, max } = Math
const icing = 0xfff8ea,
  ginger = 0xd57324,
  crust = 0x863617,
  biscuit = 0xfe9c3b,
  mint = 0x3ccb26,
  berry = 0xf51833,
  cocoa = 0x472028,
  blue = 0x3182d7,
  shade = 0x19336f,
  auburn = 0x813916,
  brown = 0x442537,
  dress = 0x242039

function drop(m: Sculpt, x: number, y: number, z: number, r: number, c: number) {
  m.ball(c, [x, y, z], [r, r, r * 0.827], 0, 9)
  m.ball(icing, [x - 0.25 * r, y + 0.31 * r, z + 0.677 * r], [r * 0.193, r * 0.168, r * 0.11], 0, 6)
}

/** A thin piped scroll of royal icing. */
function scroll(m: Sculpt, s: number, x: number, y: number, z: number, r: number) {
  m.tuft(
    icing,
    Array.from({ length: 10 }, (_, i) => {
      const t = i / 9,
        a = 8.6 * t
      return [
        s * (x + r * cos(a) * (1 - t)),
        y + r * sin(a) * (1 - t),
        z - 0.029 * cos(a) * (1 - t),
        0.012 + 0.01 * sin(PI * t),
      ]
    }),
    18,
    6,
  )
}

export function biscuitHead() {
  const m = new Sculpt()
  // A cinnamon centre fading to a darker toasted rim, with tiny sugar flecks.
  m.patch(88, 38, (i, j) => {
    const a = (i * PI) / 44,
      h = (j / 38 - 0.5) * PI
    const tint = cos(a) < 0.031 ? crust : sin(97.4 * i + 116.9 * j) > 0.931 ? biscuit : ginger
    return [0.449 * sin(a) * cos(h), 0.425 * sin(h), 0.338 * cos(a) * cos(h), tint]
  })
  const depth = (x: number, y: number) => 0.338 * sqrt(max(0.006, 1 - (x / 0.449) ** 2 - (y / 0.425) ** 2))
  for (const d of [-1, 1]) {
    const knots: [number, number, number, number][] = []
    for (let i = 0; i <= 32; i++) {
      const a = (i * PI) / 16,
        x = 0.401 * sin(a),
        y = 0.379 * cos(a)
      knots.push([x, y, d * depth(x, y), 0.019])
    }
    m.tuft(icing, knots, 62, 5)
  }
  for (const s of sides) {
    eye(m, s, [0.165, 0.041, 0.316], 0.122, 0.072, 0.048, 0x36fa44)
    m.tuft(crust, [
      [s * 0.006, 0.039, 0.346, 0.012],
      [s * 0.093, 0.087, 0.351, 0.046],
      [s * 0.211, 0.169, 0.276, 0.038],
      [s * 0.301, 0.133, 0.218, 0.009],
    ])
    m.tuft(
      icing,
      [
        [s * 0.012, 0.056, 0.354, 0.014],
        [s * 0.076, 0.087, 0.367, 0.036],
        [s * 0.208, 0.173, 0.294, 0.043],
        [s * 0.285, 0.165, 0.224, 0.026],
        [s * 0.325, 0.12, 0.201, 0],
      ],
      13,
      7,
    )
    scroll(m, s, 0.142, 0.273, 0.241, 0.081)
    for (let i = 0; i < 7; i++) {
      const x = s * (0.309 + 0.048 * cos(i * 2.15)),
        y = -0.098 + 0.078 * sin(i * 2.15)
      drop(m, x, y, depth(x, y), i % 2 ? 0.022 : 0.029, [mint, red, pearl, leaf][i % 4])
    }
  }
  m.tuft(
    icing,
    [
      [-0.316, 0.189, 0.178, 0.009],
      [-0.26, 0.242, 0.179, 0.023],
      [-0.181, 0.271, 0.212, 0.019],
      [0, 0.298, 0.245, 0.018],
      [0.181, 0.271, 0.212, 0.019],
      [0.281, 0.238, 0.179, 0.026],
      [0.32, 0.189, 0.178, 0],
    ],
    23,
    6,
  )
  m.ball(0xbd561c, [0, -0.036, 0.333], [0.056, 0.046, 0.039])
  const arc = (u: number, t: number) =>
    -0.177 + 0.099 * u * u + 0.013 * u + (t - 0.5) * 0.141 * (1 - u * u) ** 0.66
  m.patch(56, 12, (i, j) => {
    const u = i / 28 - 1,
      x = 0.259 * u,
      y = arc(u, j / 12)
    let c = i % 6 === 0 || j === 6 ? 0xa3583e : pearl
    if (j === 0 || j === 12 || abs(u) > 0.84) c = cocoa
    return [x, y, depth(x, y) + 0.013 + 0.013 * sin((j * PI) / 12), c]
  })
  for (const t of [0, 1]) {
    m.tuft(
      icing,
      Array.from({ length: 17 }, (_, i) => {
        const u = i / 8 - 1,
          x = 0.26 * u,
          y = arc(u, t)
        return [x, y, depth(x, y) + 0.024, 0.021]
      }),
      27,
      7,
    )
  }
  for (let i = 0; i < 36; i++) {
    const a = i * 2.402,
      r = 0.322 + 0.047 * cos(i * 1.37),
      x = r * sin(a),
      y = r * cos(a)
    m.ball(i % 3 ? 0xffbc6b : crust, [x, y, depth(x, y)], [0.008, 0.009, 0.008], 0, 5)
  }
  return m
}

export function biscuitChest() {
  const m = new Sculpt()
  m.profile(ginger, [
    [-0.154, 0.318, 0.211, 0.53],
    [-0.065, 0.413, 0.252],
    [0.247, 0.381, 0.292],
    [0.472, 0.435, 0.271],
    [0.616, 0.431, 0.25],
    [0.757, 0.213, 0.156, 0.59],
  ])
  for (const s of sides) {
    for (let i = 0; i < 3; i++) scroll(m, s, 0.227, 0.052 + i * 0.186, 0.222, 0.081)
    m.tuft(icing, [
      [s * 0.283, -0.065, 0.191, 0.018],
      [s * 0.342, 0.142, 0.148, 0.023],
      [s * 0.31, 0.342, 0.224, 0.026],
      [s * 0.391, 0.556, 0.128, 0.013],
    ])
  }
  for (let i = 0; i < 3; i++) drop(m, 0, 0.066 + i * 0.188, 0.28, 0.084, i === 1 ? mint : berry)
  for (let i = 0; i < 3; i++)
    m.ring(
      i % 2 ? wine : red,
      [0, 0.615 + i * 0.063, 0],
      0.319,
      0.081,
      [1.159, 1, 1],
      [PI / 2 + 0.097, 0.117 - 0.032 * i, 0],
    )
  m.band(icing, [0, -0.071, 0], [0.419, 0.032, 0.264])
  return m
}

function candyDisk(m: Sculpt, s: number, x: number, y: number, z: number, r: number) {
  m.patch(48, 9, (i, j) => {
    const a = ((-i * PI) / 24) * s,
      d = j / 9
    const c = sin(5 * a + 4 * d) > 0 ? berry : pearl
    return [s * (x + r * 0.36 * sqrt(max(0, 1 - d * d))), y + r * 1.559 * d * sin(a), z + r * d * cos(a), c]
  })
}

export function biscuitArm(s: number) {
  const { upper, lower, fist } = armature(s, ginger, ginger, ginger, icing, 1.264)
  // Striped peppermint caps with a rolled gilt edge.
  upper.patch(40, 9, (i, j) => {
    const a = (i * PI) / 20,
      h = j / 9
    const r = 0.254 * (0.141 + 0.859 * sin(PI * h * 0.583))
    return [r * sin(a), -0.428 + h * 0.619, r * cos(a), i % 4 < 2 ? berry : pearl]
  })
  upper.band(gold, [0, 0.172, 0], [0.263, 0.075, 0.264])
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    const r = 0.164
    upper.ball(berry, [r * cos(a), 0.193, r * sin(a)], [0.047, 0.066, 0.051], 0, 8)
  }
  candyDisk(upper, 1, 0.213, 0.491, 0, 0.128)
  candyDisk(upper, -1, 0.213, 0.491, 0, 0.128)
  lower.tuft(
    icing,
    Array.from({ length: 18 }, (_, i) => {
      const t = i / 17,
        a = t * PI * 4,
        d = 0.197 - 0.057 * t
      return [d * sin(a), 0.14 + t * 0.628, d * cos(a), 0.024]
    }),
    32,
    6,
  )
  for (const i of [-1, 0, 1]) fist.ball(icing, [0.063 * i, 0.109, 0.131], [0.039, 0.026, 0.049], 0, 8)
  return { upper, lower, fist }
}
export function biscuitFoot() {
  const { leg, shin, foot } = gait(ginger, ginger, icing, 1.266)
  for (const y of [0.381, 0.462, 0.54])
    shin.band(y === 0.462 ? icing : red, [0, y, 0], [0.184 - y * 0.025, 0.084, 0.172])
  foot.band(crust, [0.067, 0.046, 0], [0.293, 0.091, 0.183])
  return { leg, shin, foot }
}

/** Bold scarlet snood and wattle on the powder-blue featherless head. */
export function gobblerHead() {
  const m = new Sculpt()
  // Ivory down defines the edge between the bare skin and dark tail.
  m.ball(blue, [0, -0.135, 0.011], [0.352, 0.315, 0.283], 0, 16)
  m.ball(shade, [0, -0.034, -0.054], [0.341, 0.34, 0.329], 0, 18)
  m.ball(blue, [0, -0.052, 0.024], [0.327, 0.316, 0.308], 0, 20)
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const y = 0.143 - 0.069 * i
      m.tuft(
        i % 2 ? 0x7fa5da : 0x3e61b0,
        [
          [s * 0.217, y, 0.051, 0.064],
          [s * 0.321, y - 0.083, -0.079, 0.079],
          [s * 0.352, y - 0.116, -0.189, 0.041],
          [s * 0.385, y - 0.109, -0.318 + 0.03 * cos(i), 0],
        ],
        9,
        6,
      )
      m.ball(i % 2 ? red : wine, [s * 0.299, y - 0.04, -0.031], [0.063, 0.073, 0.067], 0, 8)
    }
    eye(m, s, [0.153, 0.042, 0.308], 0.113, 0.063, 0.036, 0xffad13)
    m.tuft(
      shade,
      [
        [s * 0.022, 0.047, 0.338, 0.012],
        [s * 0.092, 0.078, 0.344, 0.049],
        [s * 0.199, 0.135, 0.284, 0.054],
        [s * 0.277, 0.126, 0.206, 0.039],
        [s * 0.336, 0.078, 0.141, 0],
      ],
      14,
      7,
    )
    m.tuft(0x5d9ffe, [
      [s * 0.043, 0.086, 0.364, 0.015],
      [s * 0.139, 0.13, 0.321, 0.029],
      [s * 0.233, 0.164, 0.251, 0.018],
      [s * 0.275, 0.153, 0.2, 0],
    ])
    m.tuft(0x93a1e0, [
      [s * 0.098, -0.007, 0.318, 0.023],
      [s * 0.192, 0.015, 0.27, 0.021],
      [s * 0.287, 0.063, 0.167, 0],
    ])
    m.tuft(blue, [
      [s * 0.193, -0.036, 0.254, 0.066],
      [s * 0.254, -0.093, 0.179, 0.074],
      [s * 0.254, -0.206, 0.071, 0.049],
      [s * 0.136, -0.391, 0.063, 0.038],
    ])
    for (let j = 0; j < 4; j++)
      m.ball(red, [s * (0.243 - 0.023 * j), -0.159 - 0.066 * j, 0.101], [0.079, 0.078, 0.092], 0, 10)
    m.tuft(wine, [
      [s * 0.234, -0.207, 0.113, 0.072],
      [s * 0.171, -0.352, 0.106, 0.082],
      [s * 0.121, -0.421, 0.138, 0.061],
      [s * 0.043, -0.422, 0.161, 0.057],
    ])
  }
  // The grin lies between gold ridges. Both halves taper into a hooked bill.
  const z = (u: number) => 0.425 - 0.188 * u * u
  m.patch(48, 10, (i, j) => {
    const u = i / 24 - 1,
      t = j / 10
    const y = -0.161 + 0.106 * u * u + 0.021 * u + (t - 0.5) * 0.123 * (1 - u * u) ** 0.6
    const c = abs(u) > 0.82 || j === 0 || j === 10 ? ink : j === 5 || i % 5 === 0 ? 0xa9674c : pearl
    return [u * 0.231, y, z(u) + 0.018 * sin(t * PI), c]
  })
  for (const s of sides) {
    m.tuft(gold, [
      [0, -0.251, 0.394, 0.027],
      [s * 0.116, -0.217, 0.368, 0.034],
      [s * 0.219, -0.107, 0.247, 0.029],
      [s * 0.244, -0.031, 0.221, 0],
    ])
    m.tuft(gold, [
      [s * 0.224, -0.041, 0.229, 0.024],
      [s * 0.131, -0.062, 0.366, 0.051],
      [s * 0.061, -0.066, 0.435, 0.047],
      [0, -0.077, 0.497, 0.032],
    ])
  }
  m.tuft(
    gold,
    [
      [0, -0.043, 0.28, 0.097],
      [0, -0.061, 0.395, 0.092],
      [0, -0.11, 0.495, 0.057],
      [0, -0.192, 0.571, 0.028],
      [0, -0.247, 0.592, 0],
    ],
    14,
    9,
  )
  for (const s of sides) m.ball(0x5e2114, [s * 0.054, -0.027, 0.446], [0.018, 0.011, 0.012], 0.49 * s, 8)
  m.tuft(
    berry,
    [
      [-0.012, 0.226, 0.194, 0.054],
      [-0.018, 0.142, 0.291, 0.047],
      [-0.043, 0.043, 0.343, 0.046],
      [-0.085, -0.019, 0.429, 0.039],
      [-0.128, -0.102, 0.453, 0.034],
      [-0.119, -0.218, 0.439, 0.026],
      [-0.138, -0.246, 0.448, 0.039],
    ],
    21,
    7,
  )
  for (let i = -1; i <= 1; i++) {
    m.tuft(i ? red : berry, [
      [i * 0.099, -0.224, 0.213, 0.039],
      [i * 0.083, -0.322, 0.225, 0.084],
      [i * 0.092, -0.461, 0.257, 0.096],
      [i * 0.081, -0.53, 0.306, 0.078],
      [i * 0.054, -0.599 + 0.044 * i * i, 0.286, 0],
    ])
  }
  topHat(m, true)
  return m
}

export function gobblerChest() {
  const m = new Sculpt()
  m.profile(dress, [
    [-0.182, 0.27, 0.24],
    [-0.083, 0.501, 0.337],
    [0.119, 0.492, 0.336],
    [0.403, 0.449, 0.321],
    [0.531, 0.431, 0.283],
    [0.71, 0.261, 0.168],
  ])
  m.ball(ink, [0, 0.034, -0.141], [0.396, 0.271, 0.337])
  m.band(knot, [0, 0.282, 0], [0.492, 0.162, 0.354])
  buckle(m, 0.28, 0.364, 0.123, 0.075)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      drop(m, s * (0.29 + 0.021 * i), 0.013 + 0.161 * i, 0.27, 0.039, gold)
    }
    m.patch(12, 6, (i, j) => {
      const u = (s === 1 ? i : 12 - i) / 12,
        t = j / 6
      return [
        s * (0.037 + 0.398 * u),
        0.531 - 0.185 * sin(PI * u) + 0.204 * t,
        0.364 - 0.213 * u * u - 0.098 * t + 0.081 * sin(PI * u),
        j === 0 ? gold : pearl,
      ]
    })
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 4
      m.tuft(i % 2 ? auburn : brown, [
        [s * 0.263, -0.036, 0.06, 0.107],
        [s * 0.324, -0.104, 0.023 + i * 0.029, 0.101],
        [s * (0.31 + 0.09 * cos(a)), -0.27 + 0.04 * i, 0.014, 0],
      ])
    }
  }
  m.band(red, [0, 0.628, 0], [0.225, 0.408, 0.197])
  return m
}
const knot = 0x6d361f
export function gobblerArm(s: number) {
  const { upper, lower, fist } = armature(s, auburn, brown, brown, brass, 1.093)
  for (let i = 0; i < 9; i++) {
    const a = (i * PI * 2) / 9,
      x = sin(a),
      z = cos(a)
    for (let j = 0; j < 2; j++) {
      const y = j * 0.24,
        r = 0.21 - 0.024 * j
      upper.tuft(
        (t) => (t > 0.83 ? biscuit : (i + j) % 2 ? brown : auburn),
        [
          [x * 0.067, y - 0.279, z * 0.059, 0.09],
          [x * 0.163, y - 0.096, z * 0.149, 0.086],
          [x * r, y + 0.049, z * r, 0.069],
          [x * (r + 0.057), y + 0.233, z * (r + 0.047), 0.044],
          [x * (r + 0.085), y + 0.322, z * (r + 0.07), 0],
        ],
        10,
        6,
      )
    }
    lower.tuft(
      i % 2 ? auburn : brown,
      [
        [x * 0.099, 0.115, z * 0.091, 0.054],
        [x * 0.149, 0.508, z * 0.137, 0.064],
        [x * 0.174, 0.789, z * 0.141, 0.035],
        [x * 0.196, 0.909, z * 0.16, 0],
      ],
      7,
      6,
    )
  }
  return { upper, lower, fist }
}
export function gobblerFoot() {
  const { leg, shin, foot } = gait(brown, gold, brass, 1.03)
  for (let i = -1; i <= 1; i++) {
    foot.tuft(gold, [
      [0, 0.154, 0, 0.072],
      [0.137, 0.103, 0.069 * i, 0.078],
      [0.28, 0.091, 0.13 * i, 0.049],
      [0.332 - 0.037 * i * i, 0.042, 0.152 * i, 0],
    ])
  }
  return { leg, shin, foot }
}

export function fan() {
  const m = new Sculpt()
  // A paired, overlapping fan of secondary and primary tail feathers. Painted
  // bands follow each feather's scalloped edge rather than forming flat stripes.
  for (let row = 0; row < 2; row++) {
    const count = row ? 7 : 10
    for (let i = -count; i <= count; i++) {
      const a = (i / count) * 1.333,
        d = row ? 1.192 : 1.797 - 0.123 * cos(a * 2) + 0.019 * cos(i * 2.6)
      const shade = [brown, knot, auburn, ink, 0xffdc9b, auburn, knot, ink, 0xffe2ab]
      for (const s of sides)
        m.patch(6, 18, (x, y) => {
          const u = (x / 3 - 1) * s,
            t = y / 18
          const h = (d - 0.057 * u * u) * t
          const w = 0.161 * u * sqrt(max(0.001, 1 - (t * 1.71 - 0.796) ** 4))
          const c =
            t > 0.933
              ? 8
              : t > 0.836
                ? 7
                : t > 0.724
                  ? 6
                  : t > 0.616
                    ? 5
                    : t > 0.528
                      ? 4
                      : t > 0.419
                        ? 3
                        : t > 0.322
                          ? 2
                          : t > 0.13
                            ? 1
                            : 0
          const z = -0.48 * h - 0.126 * abs(sin(a)) + 0.133 * row + 0.044 * s * (1 - u * u)
          return [h * sin(a) + w * cos(a), h * cos(a) - w * sin(a), z, shade[c]]
        })
    }
  }
  return m
}
