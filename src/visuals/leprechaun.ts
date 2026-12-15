import { Sculpt } from './sculpt'

const { PI, cos, sin, sqrt } = Math
const sides = [-1, 1]
const ink = 0x170e1f,
  velvet = 0x027546,
  bottle = 0x003e34,
  leaf = 0x22ac4a,
  gold = 0xffbe25,
  gleam = 0xffe671,
  brass = 0xc36908,
  cream = 0xfffae1,
  leather = 0x6b301d,
  hide = 0x381925
const skin = 0xffae79,
  blush = 0xf6795d,
  lip = 0x982d25,
  ginger = 0xe94806,
  copper = 0x942107,
  flame = 0xff8513

/** Three heart-shaped leaves folded toward their veins. The same die is
 * used for a fresh sprig on his hat and the gold on his coat and coin. */
function clover(m: Sculpt, x: number, y: number, z: number, r: number, yaw = 0, fresh = false) {
  const base = fresh ? 0x54b508 : gold
  const edge = fresh ? 0xceff43 : gleam
  const dx = cos(yaw),
    dz = sin(yaw)
  for (const a of [-1.98, 0, 1.98]) {
    m.patch(10, 5, (i, j) => {
      const u = i / 5 - 1,
        v = j / 5
      const t = v * (1 - 0.2 * (1 - Math.abs(u)) ** 5)
      const d = r * u * (0.05 + 0.52 * sin(1.86 * v))
      const h = r * (t - 0.31 * u ** 4 * v)
      const p = d * cos(a) + h * sin(a)
      const q = r * (0.065 + sin(v * PI) * (0.055 + 0.17 * sin(Math.abs(u) * PI)))
      return [
        x + dx * p + dz * q,
        y + h * cos(a) - d * sin(a),
        z - dz * p + dx * q,
        j === 5 || Math.abs(u) === 1 ? edge : u === 0 ? (fresh ? bottle : brass) : base,
      ]
    })
  }
  m.tuft(
    base,
    [
      [x, y, z, 0.08 * r],
      [x, y - 0.65 * r, z, 0.064 * r],
      [x - 0.27 * r * dx, y - r, z + 0.27 * r * dz, 0.018 * r],
    ],
    5,
    6,
  )
}

function buckle(m: Sculpt, y: number, z: number, w: number, h: number, thickness: number) {
  for (const s of sides) {
    m.band(gold, [s * (w - thickness), y, z], [thickness, h * 2, thickness])
    m.band(gold, [0, y + s * (h - thickness), z], [thickness, w * 2, thickness], 1, PI / 2)
  }
  m.tuft(
    gleam,
    [
      [-w, y, z, thickness * 0.61],
      [-w * 0.56, y, z + thickness, thickness * 0.62],
      [0, y, z + thickness, 0],
    ],
    5,
  )
}

function hat(m: Sculpt) {
  // One continuous felt surface. A ripple in the rolled brim lifts over
  // the ears and the brows, leaving the face clearly visible from above.
  const profile = [
    [0.163, 0.16, bottle],
    [0.36, 0.193, bottle],
    [0.535, 0.212, bottle],
    [0.57, 0.218, gold],
    [0.571, 0.234, gleam],
    [0.542, 0.246, leaf],
    [0.353, 0.236, velvet],
    [0.361, 0.248, ink],
    [0.366, 0.326, ink],
    [0.372, 0.449, ink],
    [0.37, 0.465, 0x382436],
    [0.368, 0.47, bottle],
    [0.386, 0.576, 0x109c47],
    [0.426, 0.693, 0x159e42],
    [0.458, 0.741, 0x068446],
    [0.454, 0.776, velvet],
    [0.416, 0.789, 0x056442],
    [0, 0.789, bottle],
  ]
  m.patch(40, profile.length - 1, (i, j) => {
    const a = ((i - 20) * PI) / 20,
      [r, h, c] = profile[j]
    const wave = Math.max(0, r - 0.36) * (0.265 + 0.14 * cos(a * 3) + 0.101 * sin(a))
    const lean = Math.max(0, h - 0.45)
    return [
      r * sin(a) - lean * 0.21,
      h + (j < 7 ? wave : -0.2 * lean * sin(a) * Math.min(1, r / 0.416)),
      r * cos(a),
      c,
    ]
  })
  buckle(m, 0.407, 0.377, 0.144, 0.105, 0.025)
  // Fit each scroll and gold leaf to the tilted, flared crown.
  const motif = (a: number, h: number, depth: number = 0): [number, number, number] => {
    const r = 0.39 + (h - 0.58) * 0.32 + depth
    return [r * sin(a) - (h - 0.45) * 0.21, h - (h - 0.45) * sin(a) * 0.2, r * cos(a)]
  }
  for (const s of sides) {
    for (const [a, y, r] of [
      [0.496, 0.599, 0.077],
      [1.044, 0.617, 0.059],
      [1.512, 0.572, 0.072],
    ]) {
      m.patch(24, 2, (i, j) => {
        const t = i / 24,
          b = (1.98 * t - 0.5) * PI,
          d = r * (1 - 0.84 * t) + 0.009 * (s < 0 ? j : 2 - j)
        const point = motif(s * (a + (d * cos(b)) / 0.39), y + d * sin(b), 0.004 * Number(j === 1))
        return [...point, j === 1 ? gleam : gold]
      })
    }
    // Tiny embroidered leaves and studs catch the key light.
    for (const [a, h, t] of [
      [0.264, 0.666, -0.38],
      [0.454, 0.706, 0.78],
      [0.758, 0.562, 0.15],
      [0.852, 0.673, -0.494],
      [1.259, 0.676, 0.664],
    ]) {
      m.gem(gold, motif(a * s, h), [0.016, 0.031, 0.017], t * s)
    }
    for (const a of [0.545, 0.777, 1.005]) {
      m.ball(brass, [0.371 * sin(s * a), 0.397, 0.371 * cos(a)], [0.014, 0.014, 0.014], 0, 6)
    }
  }
  clover(m, -0.033, 0.608, 0.41, 0.09)
  clover(m, -0.362, 0.476, 0.221, 0.177, -1.014, true)
}

function ear(m: Sculpt, s: number) {
  // Concave auricle, softly rolled rim and a pointed tip.
  const lining = [blush, skin, 0xfc9873, lip, 0x852021, 0xcf4435, blush, skin, blush]
  const ridge = [0.036, 0.093, 0.074, 0.037, 0.022, 0.028, 0.066, 0.092, 0.036]
  m.patch(16, 16, (i, j) => {
    const t = s < 0 ? 1 - i / 16 : i / 16,
      k = j > 8 ? 16 - j : j
    const bulge = (0.76 + 0.48 * sin(t * PI)) * (1 - t)
    const z = j > 8 ? 0.036 - 0.089 * sin((k * PI) / 8) : ridge[k]
    return [
      s * (0.307 + 0.303 * t),
      -0.032 + 0.247 * t * t + (k / 4 - 1) * 0.183 * bulge,
      0.089 - 0.112 * t + bulge * z,
      j > 8 ? blush : lining[k],
    ]
  })
  m.tuft(
    skin,
    [
      [s * 0.357, -0.083, 0.136, 0.018],
      [s * 0.395, -0.073, 0.11, 0.022],
      [s * 0.407, -0.006, 0.092, 0.018],
      [s * 0.446, 0.045, 0.072, 0],
    ],
    9,
  )
}

const fade = (x: number) => Math.exp(-x * x)

function faceZ(x: number, y: number) {
  const dx = Math.abs(x)
  const eye = y - 0.042 - 0.35 * (dx - 0.146)
  const base = 0.346 * sqrt(Math.max(0, 1 - (x / 0.371) ** 2 - (y / 0.353) ** 2))
  const socket = fade((dx - 0.159) / 0.115) * fade(eye / 0.055)
  const smile = fade((dx - 0.211) / 0.103) * fade((y + 0.053 - 0.19 * (dx - 0.206)) / 0.052)
  const bridge = fade(x / 0.058) * fade((y - 0.022) / 0.144)
  const tip = sqrt(Math.max(0, 1 - (x / 0.084) ** 2 - ((y + 0.063) / 0.052) ** 2))
  const wing = fade((dx - 0.081) / 0.041) * fade((y + 0.068) / 0.038)
  const jaw = fade(x / 0.199) * fade((y + 0.215) / 0.099)
  return base - 0.02 * socket + 0.055 * smile + 0.044 * bridge + 0.118 * tip + 0.055 * wing + 0.029 * jaw
}

function face(m: Sculpt) {
  // Wrap the creases, eyes and freckles around the same lifted cheeks.
  m.patch(60, 48, (i, j) => {
    const y = -0.313 + j * 0.0125,
      x = (i / 30 - 1) * 0.369 * sqrt(1 - (y / 0.353) ** 2)
    const dx = Math.abs(x)
    let tint = skin
    if (dx > 0.3 || y > 0.18) tint = 0xf07e4d
    if (Math.abs(y - 0.042 - 0.35 * (dx - 0.146)) < 0.08 && dx > 0.033 && dx < 0.25) tint = 0xb44823
    if (((dx - 0.241) / 0.09) ** 2 + ((y + 0.039) / 0.046) ** 2 < 1) tint = 0xff7053
    if ((x / 0.118) ** 2 + ((y + 0.056) / 0.072) ** 2 < 1) tint = 0xf85644
    if ((x / 0.068) ** 2 + ((y + 0.026) / 0.034) ** 2 < 1) tint = blush
    return [x, y, faceZ(x, y), tint]
  })
  for (const s of sides) {
    const line = (color: number, pts: [number, number, number][]) =>
      m.tuft(
        color,
        pts.map(([x, y, r]) => [x * s, y, faceZ(x, y) + 0.006, r]),
        9,
        5,
      )
    line(0xb64323, [
      [0.018, 0.098, 0],
      [0.032, 0.051, 0.005],
      [0.015, 0.011, 0],
    ])
    line(lip, [
      [0.049, -0.093, 0],
      [0.076, -0.077, 0.015],
      [0.099, -0.076, 0.009],
      [0.115, -0.092, 0],
    ])
    line(ink, [
      [0.045, -0.093, 0],
      [0.071, -0.086, 0.008],
      [0.095, -0.085, 0],
    ])
    line(0xffba7e, [
      [0.072, -0.058, 0],
      [0.092, -0.056, 0.007],
      [0.112, -0.067, 0],
    ])
    line(0xb64828, [
      [0.229, 0.043, 0],
      [0.264, 0.027, 0.005],
      [0.305, 0.033, 0],
    ])
    line(0xc35e34, [
      [0.162, -0.024, 0],
      [0.221, 0.001, 0.007],
      [0.286, 0.011, 0],
    ])
    line(0xffc193, [
      [0.126, -0.037, 0],
      [0.203, -0.019, 0.009],
      [0.259, 0.009, 0],
    ])
    for (const [x, y] of [
      [0.203, -0.037],
      [0.241, -0.022],
      [0.268, -0.046],
      [0.231, -0.053],
    ])
      m.ball(0xaf331a, [s * x, y, faceZ(x, y) + 0.004], [0.009, 0.007, 0.009], 0, 6)
  }
  m.ball(0xffc290, [-0.019, -0.039, faceZ(-0.019, -0.039)], [0.022, 0.01, 0.008], 0.34, 8)
}

function eyes(m: Sculpt, s: number) {
  const center = s * 0.15
  const lift = s < 0 ? 0.012 : 0
  m.patch(40, 18, (i, j) => {
    const u = i / 20 - 1,
      v = j / 9 - 1
    const x = center + 0.105 * u
    const y = 0.038 + lift + 0.035 * u * s + v * (0.051 + lift) * Math.pow(1 - u * u, 0.61)
    const dx = x - center + s * 0.013,
      dy = y - 0.039 - lift
    const r = Math.hypot(dx, dy)
    let c = cream
    if (r < 0.051) c = bottle
    if (r < 0.042) c = dy < 0 ? 0x5cff2d : 0x0dd647
    if (r < 0.027) c = ink
    if (Math.hypot(dx + 0.016, dy - 0.012) < 0.012) c = 0xffffff
    if (j === 0 || j >= 16 || Math.abs(u) > 0.91) c = ink
    return [x, y, faceZ(x, y) + 0.009 + 0.046 * (1 - u * u) * (1 - v * v), c]
  })
  m.tuft(copper, [
    [s * 0.017, 0.05, 0.36, 0.019],
    [s * 0.091, 0.084 + lift, 0.359, 0.046],
    [s * 0.199, 0.152 + lift, 0.298, 0.05],
    [s * 0.31, 0.18, 0.193, 0],
  ])
  m.tuft(ginger, [
    [s * 0.01, 0.109, 0.363, 0],
    [s * 0.069, 0.094 + lift, 0.376, 0.046],
    [s * 0.181, 0.167 + lift, 0.327, 0.055],
    [s * 0.279, 0.192, 0.248, 0.038],
    [s * 0.341, 0.216, 0.21, 0],
  ])
  for (let i = 0; i < 3; i++) {
    const a = i * 0.053,
      b = i * 0.025
    m.tuft(
      i === 1 ? flame : 0xff6606,
      [
        [s * (0.052 + a), 0.068 + b + lift, 0.408 - b, 0],
        [s * (0.107 + a), 0.112 + b + lift, 0.411 - b, 0.021],
        [s * (0.154 + a), 0.165 + b + lift, 0.379 - b, 0.017],
        [s * (0.192 + a), 0.186 + b - 0.005 * Number(s > 0), 0.347 - b, 0],
      ],
      9,
      6,
    )
  }
}

function grin(m: Sculpt) {
  // Inset the teeth into a crescent and carve individual grooves.
  m.patch(64, 12, (i, j) => {
    const u = i / 32 - 1,
      v = j / 12,
      h = (1 - u * u) ** 0.58
    const y = -0.201 + 0.105 * u * u - 0.02 * u + (v - 0.5) * 0.127 * h
    const edge = j === 0 || j === 12 || Math.abs(u) > 0.93
    const seam = i % 8 === 0 || j === 5
    const z = 0.383 - 0.114 * u * u - 0.016 * (1 - v) - 0.006 * Number(seam)
    return [
      0.23 * u,
      y,
      z,
      edge ? lip : j === 1 || j === 11 || Math.abs(u) > 0.82 ? ink : seam ? 0xcf9073 : cream,
    ]
  })
}

export function leprechaunHead() {
  const m = new Sculpt()
  m.ball(ginger, [0, -0.024, -0.086], [0.396, 0.371, 0.337], 0, 18)
  m.ball(ginger, [0, 0.123, -0.041], [0.377, 0.205, 0.333], 0, 16)
  face(m)
  m.ball(skin, [0, -0.183, 0.144], [0.252, 0.15, 0.17])
  m.ball(copper, [0, -0.257, 0.016], [0.353, 0.203, 0.303])
  m.ball(skin, [0, -0.202, 0.217], [0.214, 0.104, 0.129])
  m.ball(ginger, [0, -0.327, 0.208], [0.255, 0.118, 0.118])
  m.tuft(
    0xff8359,
    [
      [-0.209, -0.114, 0.247, 0],
      [-0.128, -0.237, 0.318, 0.023],
      [0, -0.277, 0.319, 0.036],
      [0.121, -0.243, 0.313, 0.025],
      [0.208, -0.157, 0.243, 0],
    ],
    19,
  )
  for (const s of sides) {
    m.tuft(ginger, [
      [s * 0.014, 0.205, 0.245, 0.035],
      [s * 0.142, 0.19, 0.26, 0.061],
      [s * 0.245, 0.17, 0.18, 0.086],
      [s * 0.359, 0.154, 0.102, 0.069],
      [s * 0.469, 0.193, 0.041, 0],
    ])
    ear(m, s)
    eyes(m, s)
    for (let i = 0; i < 4; i++) {
      const h = i * 0.089
      m.tuft(
        i % 2 ? ginger : copper,
        [
          [s * 0.211, 0.061 - h, -0.146, 0.122],
          [s * (0.334 + h * 0.23), -h, -0.201, 0.108],
          [s * (0.415 + h * 0.33), -0.051 - h, -0.271, 0.064],
          [s * (0.417 + h * 0.34), -0.033 - h, -0.346, 0.027],
          [s * (0.39 + h * 0.4), 0.024 - h, -0.39 - 0.015 * i, 0],
        ],
        13,
        7,
      )
    }
    for (let i = 0; i < 3; i++) {
      const h = 0.099 * i
      m.tuft(
        i === 1 ? 0xf35707 : ginger,
        [
          [s * 0.319, 0.041 - h, -0.036, 0.073],
          [s * (0.366 - 0.121 * h), -0.057 - h, -0.084, 0.085],
          [s * 0.399, -0.103 - h, -0.157, 0.052],
          [s * 0.468, -0.121 - h, -0.224, 0.023],
          [s * 0.468, -0.092 - h, -0.285, 0],
        ],
        11,
        7,
      )
    }
    // Swooping temple locks, sideburns, beard and curled whiskers.
    m.tuft(ginger, [
      [s * 0.18, 0.196, 0.14, 0.081],
      [s * 0.302, 0.128, 0.16, 0.075],
      [s * 0.397, 0.143, 0.122, 0.04],
      [s * 0.457, 0.186, 0.103, 0],
    ])
    m.tuft(flame, [
      [s * 0.295, 0.177, 0.22, 0],
      [s * 0.362, 0.144, 0.186, 0.018],
      [s * 0.43, 0.177, 0.141, 0],
    ])
    m.tuft(ginger, [
      [s * 0.327, 0.09, 0.117, 0.041],
      [s * 0.331, -0.084, 0.138, 0.067],
      [s * 0.386, -0.181, 0.108, 0.063],
      [s * 0.469, -0.145, 0.032, 0],
    ])
    for (let i = 0; i < 3; i++) {
      const d = i * 0.076
      const x = s * (0.342 - d * 1.31),
        y = -0.284 - d * 0.926,
        z = 0.25 + d * 0.85
      m.tuft(
        i === 1 ? 0xff6208 : ginger,
        [
          [s * (0.287 - d), -0.097 - d, 0.156 + d * 0.61, 0.062],
          [s * (0.26 - d), -0.214 - d * 0.89, 0.218 + d * 0.67, 0.082],
          [x, y, z, 0.062],
          [x + s * (0.066 - d * 0.2), y - 0.016 - d * 0.11, z + 0.02 + d * 0.18, 0.032],
          [x + s * 0.095, y + 0.039 - d * 0.31, z + 0.034, 0],
        ],
        15,
        8,
      )
      m.tuft(
        flame,
        [
          [s * (0.248 - d), -0.169 - d, 0.277 + d * 0.64, 0],
          [s * (0.257 - d), -0.239 - d * 0.79, 0.306 + d * 0.62, 0.019],
          [x, y, z + 0.066, 0.012],
          [x + s * 0.081, y + 0.001 - d * 0.18, z + 0.056, 0],
        ],
        11,
        5,
      )
    }
    m.tuft(copper, [
      [s * 0.01, -0.084, 0.366, 0.03],
      [s * 0.116, -0.107, 0.363, 0.051],
      [s * 0.247, -0.095, 0.326, 0.032],
      [s * 0.343, -0.038, 0.321, 0],
    ])
    m.tuft(
      ginger,
      [
        [-s * 0.007, -0.115, 0.391, 0.032],
        [s * 0.107, -0.106, 0.382, 0.05],
        [s * 0.217, -0.098, 0.35, 0.037],
        [s * 0.319, -0.066, 0.342, 0.026],
        [s * 0.346, -0.005, 0.34, 0.015],
        [s * 0.308, 0.022, 0.348, 0],
      ],
      18,
    )
    m.tuft(flame, [
      [s * 0.071, -0.089, 0.42, 0],
      [s * 0.16, -0.097, 0.406, 0.012],
      [s * 0.271, -0.083, 0.379, 0.009],
      [s * 0.341, -0.025, 0.358, 0],
    ])
  }
  grin(m)
  m.tuft(
    ginger,
    [
      [0, -0.361, 0.226, 0.092],
      [0, -0.362, 0.312, 0.093],
      [0.03, -0.41, 0.398, 0.067],
      [0.023, -0.476, 0.413, 0.036],
      [-0.025, -0.512, 0.403, 0],
    ],
    14,
  )
  m.tuft(flame, [
    [-0.063, -0.311, 0.307, 0],
    [-0.013, -0.341, 0.377, 0.019],
    [0.029, -0.399, 0.444, 0.019],
    [0.012, -0.464, 0.449, 0],
  ])
  hat(m)
  return m
}

export function leprechaunCoat() {
  const m = new Sculpt()
  m.profile(velvet, [
    [-0.071, 0.279, 0.208, 0.41],
    [0.021, 0.33, 0.26],
    [0.153, 0.307, 0.256, 0.69],
    [0.35, 0.353, 0.287],
    [0.562, 0.411, 0.302],
    [0.654, 0.369, 0.234],
    [0.75, 0.162, 0.171, 0.63],
  ])
  m.coat(velvet, gold, 0.571)
  m.ball(bottle, [0, 0.428, 0.218], [0.203, 0.293, 0.106])
  // High turned collar, rolled lapels and twin rows of chased buttons.
  for (const s of sides) {
    m.tuft(bottle, [
      [s * 0.044, 0.145, 0.253, 0.034],
      [s * 0.169, 0.437, 0.256, 0.083],
      [s * 0.262, 0.575, 0.194, 0.09],
      [s * 0.298, 0.703, 0.119, 0.104],
      [s * 0.361, 0.85, -0.101, 0.076],
      [s * 0.411, 0.892, -0.178, 0],
    ])
    m.tuft(
      gold,
      [
        [s * 0.039, 0.153, 0.264, 0.012],
        [s * 0.155, 0.411, 0.334, 0.018],
        [s * 0.265, 0.554, 0.289, 0.016],
        [s * 0.218, 0.594, 0.29, 0.014],
        [s * 0.297, 0.76, 0.21, 0.02],
        [s * 0.366, 0.882, -0.058, 0.017],
        [s * 0.407, 0.893, -0.168, 0.003],
      ],
      22,
      6,
    )
    clover(m, s * 0.301, 0.674, 0.234, 0.063, s * 0.55)
    for (let i = 0; i < 3; i++) {
      const x = s * (0.124 + 0.054 * i),
        y = 0.243 + i * 0.094,
        z = 0.258 + 0.014 * i
      m.ball(brass, [x, y, z], [0.046, 0.047, 0.041], 0, 8)
      m.ball(gold, [x, y, z + 0.021], [0.037, 0.039, 0.028], 0, 8)
    }
  }
  // Layered cream cravat with fluted scallops and a jeweled knot.
  for (let i = 0; i < 3; i++) {
    m.patch(24, 5, (u, v) => {
      const t = v / 5,
        d = u / 12 - 1,
        fold = cos(4 * d * PI)
      const x = d * (0.155 - 0.015 * i) * (1 - 0.72 * t)
      return [
        x,
        0.255 + 0.088 * i + 0.193 * t + (1 - t) * (0.04 * d * d - 0.013 * fold),
        0.354 + 0.02 * i + (1 - t) * (0.044 + 0.022 * fold - 0.049 * d * d),
        v === 5 ? 0xb5b1c4 : cream,
      ]
    })
  }
  m.ball(cream, [0, 0.577, 0.31], [0.127, 0.097, 0.092])
  m.ring(gold, [0, 0.524, 0.396], 0.057, 0.012)
  m.gem(0x17d568, [0, 0.523, 0.395], [0.059, 0.058, 0.039])
  m.band(hide, [0, 0.116, 0], [0.346, 0.14, 0.299])
  for (const s of sides) m.band(brass, [0, 0.116 + s * 0.059, 0], [0.35, 0.021, 0.302])
  buckle(m, 0.116, 0.307, 0.107, 0.079, 0.018)
  for (const s of sides)
    for (const a of [0.51, 0.86, 1.21])
      m.gem(gold, [s * 0.347 * sin(a), 0.117, 0.3 * cos(a)], [0.024, 0.032, 0.024])
  return m
}

export function leprechaunArm(near: boolean) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    fist = new Sculpt()
  upper.profile(velvet, [
    [-0.451, 0.024, 0.025],
    [-0.327, 0.146, 0.15],
    [-0.136, 0.198, 0.201],
    [0.106, 0.21, 0.213],
    [0.254, 0.197, 0.201],
    [0.317, 0.148, 0.146, 0.43],
    [0.48, 0.159, 0.16],
    [0.57, 0.136, 0.137, 0.8],
    [0.671, 0.143, 0.141],
    [1.201, 0.084, 0.096, 0.54],
  ])
  upper.band(gold, [0, 0.225, 0], [0.217, 0.074, 0.217], 0.972)
  // A chain of gold leaf embroidery around each shoulder.
  upper.patch(48, 2, (i, j) => {
    const a = (i * PI) / 24,
      y = 0.119 * cos(a * 6) - 0.042 + 0.024 * (j - 1)
    const r = 0.216 + y * 0.044
    return [r * sin(a), y, r * cos(a), j === 1 ? gleam : brass]
  })
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    for (const s of sides) {
      const b = a + s * 0.124
      upper.gem(gold, [0.213 * sin(b), -0.032, 0.213 * cos(b)], [0.021, 0.068, 0.022], s * 0.175)
    }
    upper.gem(gleam, [0.21 * sin(a), -0.082, 0.21 * cos(a)], [0.022, 0.106, 0.025])
  }
  lower.profile(velvet, [
    [-0.32, 0.041, 0.037],
    [-0.144, 0.133, 0.124],
    [0.119, 0.144, 0.143],
    [0.321, 0.133, 0.135],
    [0.425, 0.147, 0.142],
    [0.629, 0.153, 0.15],
    [0.681, 0.112, 0.114],
  ])
  lower.profile(leather, [
    [0.262, 0.13, 0.131, 0.51],
    [0.294, 0.185, 0.187],
    [0.444, 0.173, 0.175],
    [0.586, 0.15, 0.153],
    [0.674, 0.159, 0.157],
    [0.735, 0.143, 0.149, 0.54],
    [0.817, 0.153, 0.155],
    [1.114, 0.113, 0.114],
  ])
  lower.band(gold, [0, 0.332, 0], [0.191, 0.081, 0.193], 0.983)
  lower.band(hide, [0, 0.694, 0], [0.167, 0.18, 0.169])
  for (const y of [0.619, 0.771]) lower.band(brass, [0, y, 0], [0.17, 0.038, 0.172])
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    lower.gem(gold, [0.161 * sin(a), 0.698, 0.162 * cos(a)], [0.038, 0.068, 0.038])
  }
  fist.ball(hide, [0, 0, 0], [0.153, 0.155, 0.151])
  for (let i = -1.5; i < 2; i++) {
    const z = i * 0.073
    fist.tuft(
      leather,
      [
        [0.004, 0.079, z, 0.059],
        [0.111, 0.078, z, 0.057],
        [0.166, 0.026, z, 0.051],
        [0.145, -0.051, z, 0.044],
        [0.102, -0.057, z, 0.019],
      ],
      10,
      7,
    )
    fist.tuft(
      0xb4632b,
      [
        [-0.041, 0.115, z, 0],
        [0.035, 0.14, z, 0.009],
        [0.11, 0.137, z, 0],
      ],
      5,
      5,
    )
  }
  const s = near ? 1 : -1
  fist.tuft(leather, [
    [0.006, -0.022, s * 0.094, 0.081],
    [0.098, 0.012, s * 0.131, 0.063],
    [0.158, -0.042, s * 0.081, 0.046],
    [0.138, -0.08, s * 0.072, 0.007],
  ])
  fist.ring(gold, [0.131, 0.062, s * 0.036], 0.056, 0.014, [1, 1, 1], [PI / 2, 0, 0])
  fist.gem(leaf, [0.149, 0.124, s * 0.036], [0.036, 0.026, 0.036])
  return { upper, lower, fist }
}

export function leprechaunLeg() {
  const leg = new Sculpt(),
    shin = new Sculpt(),
    foot = new Sculpt()
  leg.profile(bottle, [
    [-0.298, 0.087, 0.092, 0.46],
    [0.139, 0.164, 0.166],
    [0.368, 0.178, 0.173],
    [0.512, 0.175, 0.169],
    [0.73, 0.137, 0.143, 0.62],
    [0.821, 0.157, 0.147],
    [1.106, 0.137, 0.14],
    [1.292, 0.066, 0.075, 0.48],
  ])
  leg.band(leaf, [0, 0.586, 0], [0.17, 0.043, 0.167])
  shin.profile(ink, [
    [-0.215, 0.109, 0.116],
    [0.102, 0.165, 0.164],
    [0.53, 0.128, 0.124],
    [0.615, 0.138, 0.139],
    [0.739, 0.12, 0.12],
    [1.119, 0.124, 0.129],
  ])
  shin.profile(hide, [
    [-0.069, 0.152, 0.147],
    [0.001, 0.188, 0.174],
    [0.169, 0.18, 0.172],
    [0.237, 0.143, 0.141],
  ])
  shin.band(gold, [0, 0.186, 0], [0.186, 0.051, 0.176])
  shin.band(brass, [0, 0.023, 0], [0.193, 0.041, 0.179])
  foot.band(ink, [0.103, 0.043, 0], [0.277, 0.077, 0.157])
  foot.band(brass, [0.104, 0.081, 0], [0.265, 0.016, 0.16])
  foot.ball(ink, [0.055, 0.151, 0], [0.211, 0.14, 0.151])
  foot.ball(ink, [0.239, 0.136, 0], [0.145, 0.098, 0.144])
  foot.tuft(ink, [
    [0.241, 0.148, 0, 0.08],
    [0.337, 0.154, 0, 0.077],
    [0.389, 0.207, 0, 0.046],
    [0.367, 0.267, 0, 0],
  ])
  foot.ball(gold, [0.366, 0.262, 0], [0.031, 0.031, 0.031], 0, 8)
  buckle(foot, 0.179, 0.148, 0.081, 0.058, 0.016)
  return { leg, shin, foot }
}

/** Reversible die-struck shilling with a milled edge. */
export function luckyCoin() {
  const m = new Sculpt()
  m.patch(64, 3, (i, j) => {
    const a = (i * PI) / 32,
      r = j === 0 || j === 3 ? 0.168 : 0.18
    return [r * cos(a), r * sin(a), 0.018 * (j - 1.5), i % 2 ? brass : gold]
  })
  for (const s of sides) {
    m.patch(32, 2, (i, j) => {
      const a = (s * i * PI) / 16,
        r = (2 - j) * 0.084
      return [r * cos(a), r * sin(a), s * 0.027, j === 0 ? brass : 0xd58408]
    })
    m.ring(gleam, [0, 0, 0.027 * s], 0.16, 0.011)
    m.ring(brass, [0, 0, 0.027 * s], 0.129, 0.006)
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8
      m.gem(gleam, [0.144 * sin(a), 0.144 * cos(a), s * 0.028], [0.006, 0.017, 0.007], -a + 1.31)
    }
    clover(m, 0, 0, s * 0.029, 0.115, s < 0 ? PI : 0)
  }
  return m
}
