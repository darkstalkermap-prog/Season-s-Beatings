import { Sculpt } from './sculpt'

const { PI, sin, cos, sqrt, abs, exp, max } = Math
const sides = [-1, 1]
const milk = 0xfff8e7,
  shadow = 0xc9c9e3,
  blush = 0xffc0a5,
  ash = 0xc293cc
const plum = 0x32143e,
  mane = 0x241333,
  grape = 0x582675,
  ink = 0x190d23
type Knot = [x: number, y: number, z: number, radius: number]

/** Break up a large lock with a second, thinner curl over its lit edge. */
function curl(m: Sculpt, c: number, edge: number, path: Knot[], s = 1) {
  m.tuft(c, path, 13, 8)
  m.tuft(
    edge,
    path.map(([x, y, z, r], i) => {
      const t = i / (path.length - 1)
      const a = 1.21 * sin(t * 4.1 + x * 7)
      return [
        x + s * r * 0.69 * sin(a) + s * 0.028 * t * t * t,
        y + r * 0.65 * cos(a) + 0.047 * t ** 5,
        z + r * 0.63 - 0.018 * t,
        r * 0.25,
      ]
    }),
    9,
    5,
  )
}

const spot = (v: number) => exp(-v * v)

/** One continuous surface carries the forehead, sockets, nose and cheeks.
 * Eye and crease meshes follow the same depth field around the temples. */
function face(m: Sculpt, krampus: boolean) {
  const depth = (x: number, y: number) => {
    x = abs(x)
    const base = 0.373 * sqrt(max(0.001, 1 - (x / 0.4) ** 2)) - 0.202 * y * y
    const brow = y - 0.044 - 0.47 * (x - 0.108)
    const socket = spot((x - 0.158) / 0.113) * spot(brow / 0.046)
    const cheek = spot((x - 0.206) / 0.112) * spot((y + 0.046 - 0.14 * x) / 0.057)
    const bridge = spot(x / 0.059) * spot((y + 0.018) / 0.165)
    const tip = krampus
      ? spot(x / 0.122) * spot((y + 0.079) / 0.078)
      : sqrt(max(0, 1 - (x / 0.107) ** 2 - ((y + 0.051) / 0.072) ** 2))
    const ridge = spot((brow - 0.081) / 0.052) * spot((x - 0.087) / 0.159)
    return (
      base +
      0.062 * cheek +
      0.044 * ridge -
      0.026 * socket +
      (krampus ? 0.078 : 0.04) * bridge +
      (krampus ? 0.142 : 0.112) * tip +
      0.033 * spot(x / 0.123) * spot((y + 0.054) / 0.078) +
      0.042 * spot((x - 0.102) / 0.05) * spot((y + 0.062) / 0.051) +
      (krampus ? 0.075 : 0.044) * spot((y + 0.161) / 0.08) * spot(x / 0.21)
    )
  }
  m.patch(72, 40, (i, j) => {
    const x = 0.4 * (i / 36 - 1),
      y = -0.229 + j * (krampus ? 0.0114 : 0.0127) - 0.066 * (x / 0.4) ** 6 * (j / 40) ** 6
    const t = abs(x)
    const brow = y - 0.049 - 0.46 * (t - 0.143)
    let c = krampus ? 0xb3659b : 0xff9d70
    if (t > 0.308 || y > 0.185) c = krampus ? 0x783a75 : 0xf08060
    if (y < -0.09) c = krampus ? 0xd38aab : 0xe1634f
    if (brow < -0.031 && y > -0.074 && t > 0.109 && t < 0.277) c = krampus ? 0xdd7397 : 0xff5a43
    if (abs(brow) < 0.066 && t < 0.282 && t > 0.042) c = krampus ? 0x632343 : 0xc65442
    if (abs(brow) < 0.046 && t < 0.261 && t > 0.046) c = krampus ? 0x36112c : 0x761e2b
    if ((t / 0.139) ** 2 + ((y + 0.07) / 0.073) ** 2 < 1) c = krampus ? 0xb23d6c : 0xed3c35
    if ((t / 0.081) ** 2 + ((y + 0.042) / 0.031) ** 2 < 1) c = krampus ? 0xe45c83 : 0xff6253
    return [x, y, depth(x, y), c]
  })
  for (const s of sides) {
    const crease = (col: number, profile: [number, number, number][], off = 0.004) =>
      m.tuft(
        col,
        profile.map(([x, y, r]) => [s * x, y, depth(x, y) + off, r]),
        10,
        6,
      )
    // Hooked nostril, pinched bridge and furrows above the nose.
    crease(
      krampus ? 0x691734 : 0xaa2a22,
      [
        [0.047, -0.123, 0],
        [0.08, -0.092, 0.013],
        [0.106, -0.081, 0.013],
        [0.121, -0.085, 0.006],
        [0.129, -0.094, 0],
      ],
      0.001,
    )
    crease(
      ink,
      [
        [0.063, -0.112, 0],
        [0.084, -0.095, 0.009],
        [0.105, -0.085, 0.007],
        [0.118, -0.091, 0],
      ],
      0.009,
    )
    crease(
      krampus ? 0xff7292 : 0xff9066,
      [
        [0.06, -0.086, 0],
        [0.083, -0.062, 0.008],
        [0.105, -0.059, 0.008],
        [0.137, -0.074, 0],
      ],
      0.003,
    )
    crease(krampus ? plum : 0x9d402d, [
      [0.006, 0.012, 0],
      [0.025, 0.042, 0.007],
      [0.03, 0.097, 0.005],
      [0.021, 0.13, 0],
    ])
    crease(krampus ? 0x793a72 : 0xffaa7c, [
      [0.023, 0.04, 0],
      [0.042, 0.091, 0.014],
      [0.046, 0.136, 0.009],
      [0.032, 0.188, 0],
    ])
    crease(krampus ? plum : 0xad382f, [
      [0.252, 0.078, 0],
      [0.288, 0.067, 0.005],
      [0.332, 0.071, 0],
    ])
    crease(krampus ? plum : 0xcc3e32, [
      [0.232, 0.049, 0],
      [0.277, 0.028, 0.004],
      [0.313, 0.024, 0],
    ])
    // Lift the eyelids towards the outside and paint the iris into the
    // convex cornea. This keeps the lower lid visible in profile.
    m.patch(34, 16, (i, j) => {
      const u = (i / 17 - 1) * s,
        v = j / 8 - 1
      const x = 0.16 + u * (krampus ? 0.095 : 0.086)
      const center = 0.056 + (krampus ? 0.045 : 0.033) * u
      const y = center + v * (krampus ? 0.046 : 0.036) * (1 - u * u) ** 0.64
      const z = depth(x, y) + 0.01 + 0.036 * (1 - u * u) * (1 - v * v)
      const dx = x - 0.151,
        dy = y - 0.054
      const r = Math.hypot(dx, dy)
      let c = krampus ? 0xc63b06 : 0xf8ebdd
      if (r < (krampus ? 0.047 : 0.036)) c = krampus ? 0xff9800 : 0x0b172e
      if (r < (krampus ? 0.036 : 0.027)) c = krampus ? 0xffec78 : 0x3884b5
      if (r < (krampus ? 0.024 : 0.019)) c = krampus ? 0xfff6a3 : ink
      if (!krampus && dy > 0.017 && r > 0.04) c = 0xd3c2bf
      if (Math.hypot(dx + s * 0.011, dy - 0.009) < 0.009) c = milk
      if (j < 2 || j > 14 || abs(u) > 0.885) c = krampus ? 0x270918 : ink
      if (j === 0 || j === 16) c = krampus ? 0x942328 : 0x773029
      return [x * s, y, z, c]
    })
    crease(
      krampus ? 0xcc4353 : 0xec926c,
      [
        [0.087, 0.001, 0],
        [0.144, 0.011, 0.009],
        [0.211, 0.049, 0.011],
        [0.243, 0.075, 0],
      ],
      0.007,
    )
    if (krampus) {
      // Lift the cheekbone beneath the fiery socket.
      crease(
        0xf27d88,
        [
          [0.104, -0.029, 0],
          [0.166, -0.009, 0.018],
          [0.237, 0.032, 0.016],
          [0.28, 0.018, 0],
        ],
        0.008,
      )
      crease(0x731933, [
        [0.112, -0.047, 0],
        [0.166, -0.035, 0.006],
        [0.232, 0.003, 0.005],
        [0.27, 0.003, 0],
      ])
    }
    crease(
      krampus ? 0x260c2c : 0x6e2622,
      [
        [0.048, 0.029, 0],
        [0.106, 0.062, 0.015],
        [0.146, 0.093, 0.017],
        [0.207, 0.128, 0.017],
        [0.263, 0.121, 0.009],
        [0.303, 0.145, 0],
      ],
      0.017,
    )
    // Raised brows taper out into loose wisps beyond the temple.
    const brow = krampus ? plum : milk
    curl(
      m,
      brow,
      krampus ? grape : 0xffedce,
      [
        [s * 0.015, 0.033, 0.438, 0.001],
        [s * 0.079, 0.081, 0.422, 0.039],
        [s * 0.163, 0.154, 0.374, 0.051],
        [s * 0.228, 0.171, 0.306, 0.045],
        [s * 0.316, 0.143, 0.233, 0.032],
        [s * 0.388, 0.192, 0.169, 0],
      ],
      s,
    )
    for (let i = 0; i < 3; i++) {
      const x = 0.058 + i * 0.055,
        y = 0.069 + i * 0.032
      m.tuft(
        brow,
        [
          [s * x, y, 0.426 - i * 0.025, 0.019],
          [s * (x + 0.045), y + 0.058, 0.422 - i * 0.029, 0.026],
          [s * (x + 0.093), y + 0.102, 0.385 - i * 0.04, 0.011],
          [s * (x + 0.108), y + 0.138, 0.354 - i * 0.047, 0],
        ],
        8,
        6,
      )
    }
  }
  // Short broken glint across the rounded tip.
  m.ball(
    krampus ? 0xf48699 : 0xff9378,
    [-0.028, -0.035, depth(-0.028, -0.035)],
    [0.019, 0.01, 0.005],
    -0.08,
    8,
  )
  m.ball(0xffd6b5, [-0.009, -0.045, depth(-0.009, -0.045)], [0.007, 0.005, 0.003], 0, 8)
}

/** The lip and gum lines, enamel, and lower jaw all wrap around the same
 * curved bite. Krampus opens his jaw wider and has long upper canines. */
function grin(m: Sculpt, krampus: boolean) {
  const width = krampus ? 0.265 : 0.197
  const top = (u: number) => (krampus ? -0.179 + 0.15 * u * u : -0.148 + 0.055 * u * u)
  const bottom = (u: number) => (krampus ? -0.353 + 0.324 * u ** 4 : -0.244 + 0.151 * u ** 4)
  const lip = (u: number, v: number) => bottom(u) * (1 - v) + top(u) * v
  const depth = (u: number, v: number) =>
    (krampus ? 0.45 : 0.436) - (krampus ? 0.159 : 0.106) * u * u + v * (krampus ? 0.083 : 0.018)
  const lipTint = krampus ? 0xe37590 : 0xef6452
  m.patch(44, 16, (i, j) => {
    const u = i / 22 - 1,
      v = j / 16
    let tint = krampus ? 0x350c24 : 0x391322
    if (j <= 2 || j >= 14) tint = krampus ? 0x881933 : 0x863737
    if (j >= 4 && j <= 6 && abs(u) < 0.45 && krampus) tint = 0xbf2847
    if (abs(u) > 0.9) tint = ink
    return [u * width, lip(u, v), depth(u, v), tint]
  })
  for (const row of [0, 1]) {
    const d = row ? 1 : -1
    m.patch(42, 5, (i, j) => {
      const u = i / 21 - 1
      const a = (row ? j : 5 - j) / 5
      const gap = krampus ? 0.046 : 0.047
      const y = lip(u, row) + d * a * gap
      const z = depth(u, row) + 0.012 + 0.013 * sin(PI * a) - a * a * (row ? 0.035 : 0.059)
      return [
        u * (width + a * 0.033),
        y,
        z,
        [0x732031, 0xc7383c, lipTint, lipTint, krampus ? 0xd68baf : 0xfa9578, krampus ? 0xae6494 : 0xea7855][
          row ? j : 5 - j
        ],
      ]
    })
    for (const s of sides) {
      const n = krampus ? 6 : 5
      for (let i = 0; i < n; i++) {
        const l = (i / n) * 0.943,
          r = ((i + 1) / n) * 0.943
        const fang = krampus && i === (row ? 2 : 3)
        m.patch(6, 5, (a, b) => {
          const p = (a / 3 - 1) * s,
            t = row ? 1 - b / 5 : b / 5
          const taper = krampus
            ? 1.027 - t ** 1.62 * (fang ? 1.025 : 0.95)
            : 1.011 - 0.043 * t - 0.11 * t ** 7
          const u = (l + r) / 2 + p * (r - l) * 0.495 * taper
          const length = krampus
            ? fang
              ? row
                ? 0.112
                : 0.085
              : 0.063 - i * 0.002
            : (top(u) - bottom(u)) * (row ? 0.534 : 0.447)
          const y = lip(u, row) - d * t * length * (1 - 0.087 * p * p)
          const z = depth(u, row) + 0.01 + 0.014 * (1 - p * p) + 0.008 * sin(PI * t) + (fang ? 0.006 : 0)
          return [s * u * width, y, z, abs(p) > 0.96 ? 0xb98d7d : t < 0.15 ? 0xecc3a8 : milk]
        })
      }
    }
  }
  for (const s of sides) {
    // Smile folds close the mouth corners into the cheek.
    const y = top(1),
      z = depth(1, 0.5)
    m.tuft(
      krampus ? 0xc17293 : 0xf48765,
      [
        [s * 0.096, bottom(0.43) - 0.039, depth(0.43, 0) - 0.061, 0.039],
        [s * (width * 0.78), bottom(0.78) - 0.025, depth(0.78, 0) - 0.023, 0.043],
        [s * width, y - 0.041, z - 0.016, 0.033],
        [s * (width + 0.014), y + 0.025, z - 0.006, 0.014],
        [s * (width - 0.039), y + 0.024, z + 0.039, 0],
      ],
      16,
      8,
    )
  }
}

/** Fill out the nape in staggered layers that meet the cheek locks. */
function nape(m: Sculpt, krampus: boolean) {
  for (let row = 0; row < 3; row++) {
    for (let i = -3; i <= 3; i++) {
      const u = (i + 0.22 * cos(row * 3.7 + i)) * 0.314
      const a = 1.355 * u
      const h = 0.047 * sin(i * 2.65 + row * 2.3)
      const y = (krampus ? 0.287 : 0.084) - row * (krampus ? 0.173 : 0.139)
      const d = krampus ? 0.184 : 0.067
      const tint = krampus ? (i % 2 ? mane : plum) : row === 1 ? 0xf6ebee : milk
      m.tuft(
        tint,
        [
          [0.325 * sin(a), y, -d - 0.223 * cos(a), 0.061],
          [0.384 * sin(a + 0.018), y + 0.051 + h, -d - 0.354 * cos(a), 0.14],
          [0.451 * sin(a - 0.03), y + 0.015 + h, -d - 0.419 * cos(a), 0.117],
          [0.479 * sin(a - 0.129), y - 0.117 + h, -d - 0.488 * cos(a), 0.091],
          [0.516 * sin(a - 0.112), y - 0.196 + h, -d - 0.562 * cos(a), 0.042],
          [0.57 * sin(a - 0.02), y - 0.253 + 1.64 * h, -d - 0.633 * cos(a), 0],
        ],
        11,
        7,
      )
    }
  }
}

function silverBeard(m: Sculpt) {
  m.ball(shadow, [0, -0.312, 0.075], [0.46, 0.302, 0.337])
  for (const s of sides) {
    // Back wave, cheek locks and the windblown ends behind the ears.
    for (let i = 0; i < 7; i++) {
      const y = 0.105 - 0.072 * i
      const a = i * 2.31 + s * 0.27
      const x = 0.393 + 0.023 * sin(a)
      const sweep = 0.059 * sin(a) - i * 0.018
      curl(
        m,
        i % 2 ? 0xf6ebea : milk,
        0xfffef8,
        [
          [s * 0.298, y, 0.117, 0.103],
          [s * x, y - 0.034, 0.021, 0.124],
          [s * (x + 0.035), y + 0.037 * sin(a), -0.154, 0.119],
          [s * (x + 0.064), y - 0.053 + sweep, -0.29, 0.092],
          [s * (x + 0.041), y - 0.079 + sweep, -0.412, 0.042],
          [s * (x + 0.12), y + 0.028 + sweep, -0.56 - 0.072 * cos(a), 0],
        ],
        s,
      )
    }
    for (let i = 0; i < 5; i++) {
      const x = 0.316 - 0.047 * i
      const y = -0.027 - 0.065 * i
      const z = 0.18 + 0.049 * i
      const a = i * 1.79 + s * 0.264
      curl(
        m,
        i % 2 ? 0xfff3df : milk,
        0xfffbf4,
        [
          [s * x, y, z, 0.077],
          [s * (x + 0.06), y - 0.089, z + 0.024, 0.094],
          [s * (x + 0.159), y - 0.143, z - 0.072, 0.098],
          [s * (x + 0.232), y - 0.216 - 0.049 * sin(a), z - 0.151, 0.061],
          [s * (x + 0.258), y - 0.275 - 0.05 * sin(a), z - 0.268, 0.042],
          [s * (x + 0.327), y - 0.212 - 0.09 * cos(a), z - 0.333, 0],
        ],
        s,
      )
    }
    curl(
      m,
      milk,
      0xfff8f0,
      [
        [s * 0.017, -0.279, 0.334, 0.065],
        [s * 0.091, -0.353, 0.385, 0.083],
        [s * 0.155, -0.428, 0.398, 0.094],
        [s * 0.196, -0.53, 0.368, 0.073],
        [s * 0.249, -0.595, 0.286, 0.039],
        [s * 0.334, -0.605, 0.287, 0],
      ],
      s,
    )
    // Smaller bronze-lit wisps cut across the long cheek waves.
    for (let j = 0; j < 5; j++) {
      const x = 0.15 + 0.041 * j,
        y = -0.274 + 0.037 * j,
        z = 0.33 - 0.038 * j
      const h = 0.032 * sin(3.2 * j + 0.44 * s)
      m.tuft(
        j % 2 ? milk : 0xffefe2,
        [
          [s * x, y, z, 0.021],
          [s * (x + 0.033), y - 0.062 + h, z + 0.074, 0.032],
          [s * (x + 0.117), y - 0.109 + h, z + 0.061, 0.026],
          [s * (x + 0.197), y - 0.108 + h, z + 0.023, 0.018],
          [s * (x + 0.255), y - 0.182 + h, z - 0.036, 0],
        ],
        9,
        5,
      )
    }
    // Upturned moustache sweeps back from the inside of the nose.
    curl(
      m,
      0xfff4df,
      0xffffff,
      [
        [s * 0.009, -0.111, 0.489, 0.032],
        [s * 0.089, -0.101, 0.462, 0.052],
        [s * 0.189, -0.089, 0.412, 0.061],
        [s * 0.298, -0.109, 0.356, 0.063],
        [s * 0.365, -0.09, 0.312, 0.049],
        [s * 0.406, -0.042, 0.292, 0.03],
        [s * 0.427, 0.031, 0.298, 0],
      ],
      s,
    )
    m.tuft(milk, [
      [s * 0.136, -0.109, 0.462, 0.011],
      [s * 0.249, -0.124, 0.423, 0.023],
      [s * 0.369, -0.155, 0.357, 0.029],
      [s * 0.461, -0.115, 0.276, 0.017],
      [s * 0.51, -0.035, 0.244, 0],
    ])
    curl(
      m,
      milk,
      0xffffff,
      [
        [s * 0.24, -0.084, 0.244, 0.045],
        [s * 0.305, -0.16, 0.227, 0.087],
        [s * 0.42, -0.164, 0.139, 0.096],
        [s * 0.491, -0.074, 0.036, 0.076],
        [s * 0.517, -0.085, -0.139, 0.042],
        [s * 0.513, -0.039, -0.307, 0],
      ],
      s,
    )
    curl(
      m,
      milk,
      0xffffff,
      [
        [s * 0.179, -0.164, 0.31, 0.061],
        [s * 0.253, -0.298, 0.282, 0.099],
        [s * 0.389, -0.306, 0.187, 0.119],
        [s * 0.526, -0.384, 0.104, 0.077],
        [s * 0.54, -0.437, -0.016, 0.036],
        [s * 0.569, -0.404, -0.15, 0],
      ],
      s,
    )
    m.tuft(milk, [
      [s * 0.27, 0.181, 0.184, 0.051],
      [s * 0.362, 0.13, 0.145, 0.064],
      [s * 0.426, 0.143, 0.041, 0.046],
      [s * 0.465, 0.224, -0.088, 0],
    ])
    m.tuft(milk, [
      [s * 0.267, 0.182, 0.179, 0.043],
      [s * 0.371, 0.079, 0.207, 0.038],
      [s * 0.426, 0.109, 0.133, 0.018],
      [s * 0.469, 0.164, 0.063, 0],
    ])
    m.tuft(milk, [
      [s * 0.27, -0.028, 0.241, 0.001],
      [s * 0.312, -0.073, 0.227, 0.039],
      [s * 0.351, -0.107, 0.186, 0.056],
      [s * 0.47, -0.082, 0.084, 0.03],
      [s * 0.522, -0.043, 0.021, 0],
    ])
    m.tuft(milk, [
      [s * 0.24, -0.064, 0.232, 0.045],
      [s * 0.34, -0.158, 0.232, 0.074],
      [s * 0.47, -0.119, 0.072, 0.038],
      [s * 0.556, 0.012, -0.021, 0],
    ])
    m.tuft(0xffac86, [
      [s * 0.416, 0.025, 0.141, 0.005],
      [s * 0.45, 0.086, 0.146, 0.014],
      [s * 0.464, 0.103, 0.089, 0.013],
      [s * 0.462, 0.066, 0.047, 0.011],
      [s * 0.445, 0.003, 0.057, 0],
    ])
    // The ears are exposed between the hat and sideburns.
    m.ball(0xf38363, [s * 0.396, 0.044, 0.103], [0.062, 0.087, 0.104], 0, 14)
    m.tuft(0xb54543, [
      [s * 0.43, 0.017, 0.149, 0.011],
      [s * 0.444, 0.076, 0.125, 0.014],
      [s * 0.452, 0.077, 0.083, 0.014],
      [s * 0.447, 0.018, 0.111, 0.008],
    ])
  }
  curl(
    m,
    milk,
    0xffffff,
    [
      [0, -0.288, 0.366, 0.066],
      [0.013, -0.394, 0.419, 0.099],
      [-0.033, -0.507, 0.43, 0.105],
      [-0.066, -0.633, 0.378, 0.056],
      [-0.11, -0.687, 0.397, 0.029],
      [-0.165, -0.693, 0.44, 0],
    ],
    -1,
  )
}

function velvetCap(m: Sculpt) {
  // The satin folds spiral with the droop of the cap. Rotate cross sections
  // gradually to keep the cloth smooth where the crown folds over itself.
  m.patch(56, 24, (i, j) => {
    const t = j / 24,
      a = (2 * PI * i) / 56
    const tilt = t * 1.937
    const drape = cos(7 * a + 6.8 * t + 1.27 * sin(PI * t + a))
    const crease = cos(3 * a - 4 * t)
    const fold = 0.036 * drape + 0.079 * crease + 0.027 * cos(13 * a + 9 * t)
    const radius = 0.361 * (1 - t) ** 0.78 + 0.029
    const r = radius * (1 + fold * sin(PI * t))
    const x = -0.641 * t ** 1.65 + r * cos(a) * cos(tilt)
    const y = 0.242 + 0.257 * sin(t * PI) - 0.085 * t + r * cos(a) * sin(tilt)
    const z = -0.029 - 0.227 * t - r * sin(a)
    const tint = drape < -0.68 ? 0xb10625 : crease < -0.457 ? 0xd20320 : drape > 0.553 ? 0xf52838 : 0xe60723
    return [x, y, z, tint]
  })
  const c = 0.644
  m.ball(milk, [-c, 0.146, -0.265], [0.129, 0.127, 0.129], 0, 14)
  for (let i = 0; i < 46; i++) {
    const a = 2.4 * i,
      b = sin(a),
      d = cos(a),
      z = 1 - (2 * i) / 46,
      r = sqrt(1 - z * z)
    m.tuft(
      i % 2 ? milk : 0xffeee1,
      [
        [-c + 0.082 * b * r, 0.146 + 0.085 * d * r, -0.265 + 0.08 * z, 0.046],
        [-c + 0.116 * b * r, 0.146 + 0.117 * d * r, -0.265 + 0.119 * z, 0.048],
        [-c + 0.161 * sin(a + 0.49) * r, 0.146 + 0.159 * cos(a + 0.49) * r, -0.269 + 0.168 * z, 0],
      ],
      5,
      6,
    )
  }
  const brim = (a: number) => 0.241 + 0.069 * cos(a) + 0.04 * sin(a)
  m.tuft(
    milk,
    Array.from({ length: 24 }, (_, i) => {
      const a = (i * 2 * PI) / 22
      return [0.356 * sin(a), brim(a), 0.361 * cos(a), 0.104]
    }),
    40,
    10,
  )
  for (let i = 0; i < 41; i++) {
    const a = (2 * i * PI) / 41,
      y = brim(a)
    const scale = 0.008 * sin(a * 13)
    m.tuft(
      i % 2 ? 0xffefdf : milk,
      [
        [0.347 * sin(a - 0.052), y - 0.074, 0.355 * cos(a - 0.052), 0.041],
        [0.403 * sin(a - 0.012), y - 0.059, 0.4 * cos(a - 0.012), 0.052],
        [0.43 * sin(a + 0.02), y + scale, 0.425 * cos(a + 0.02), 0.047],
        [0.433 * sin(a + 0.083), y + 0.039, 0.43 * cos(a + 0.083), 0.036],
        [0.409 * sin(a + 0.144), y + 0.081 + scale, 0.413 * cos(a + 0.144), 0],
      ],
      7,
      6,
    )
    m.tuft(
      milk,
      [
        [0.375 * sin(a - 0.099), y + 0.077, 0.374 * cos(a - 0.099), 0.028],
        [0.4 * sin(a - 0.046), y + 0.058, 0.399 * cos(a - 0.046), 0.042],
        [0.459 * sin(a - 0.002), y + 0.017 + scale, 0.457 * cos(a - 0.002), 0],
      ],
      5,
      6,
    )
  }
}

export function santaHead() {
  const m = new Sculpt()
  m.ball(shadow, [0, -0.004, -0.096], [0.409, 0.381, 0.374])
  face(m, false)
  grin(m, false)
  nape(m, false)
  silverBeard(m)
  velvetCap(m)
  return m
}

/** The horns follow an ellipse in profile and splay away from the skull.
 * Separate bevel rings and the two-tone ridge catch the rim light as he turns. */
function horn(m: Sculpt, s: number) {
  const bands = 17,
    facets = 20
  const radii = [0.946, 1.011, 1.025, 1, 0.963, 0.946]
  const copper = [0x39172b, 0xbf6814, 0xffd976, 0xfca631, 0xb86218, 0x39172b]
  const enamel = [0x220d26, 0x521635, 0x942739, 0x79213b, 0x57132c, 0x220d26]
  m.patch(facets, bands * 5, (i, j) => {
    const n = j % 5
    const phase = [0, 0.077, 0.184, 0.807, 0.935][n]
    const a = (2 * PI * i) / facets
    const t = (Math.floor(j / 5) + phase + 0.073 * sin(3 * a) * sin((j * PI) / (bands * 5))) / bands
    const angle = 1.431 - 2.623 * t
    const length = 0.679,
      height = 0.482
    const c = cos(angle),
      b = sin(angle)
    const x = s * (0.213 + 0.437 * (2 - t) * t),
      y = 0.213 + height * c,
      z = -0.499 + length * b
    const r = (0.162 + 0.019 * sin(PI * 2 * t)) * max(0.0001, 1 - t ** 1.74) ** 0.845 * radii[n]
    // Unit vectors on the outside of the arc and transverse to it.
    const d = Math.hypot(length * c, height * b)
    const ny = (length * c) / d,
      nz = (height * b) / d
    const dx = (s * 0.874 * (1 - t)) / 2.623
    const ds = Math.hypot(dx, d)
    const crest = cos(a) > 0.64
    const panel = crest && t < 0.9
    const v = r * cos(a) * (panel ? 1.065 : 1),
      w = r * sin(a)
    let tint = panel ? copper[n] : enamel[n]
    if (!panel && cos(a) < -0.2) tint = n < 2 ? 0x230e27 : 0x501430
    if (t > 0.846) tint = n ? 0x52243a : 0x321729
    return [x + (w * d) / ds, y + ny * v - (w * dx * nz) / ds, z + nz * v + (w * dx * ny) / ds, tint]
  })
}

function pointedEar(m: Sculpt, s: number) {
  const ear = (t: number, v: number) => {
    const x = 0.316 + 0.474 * t
    const h = (0.143 + 0.057 * sin(PI * t)) * (1 - t) ** 0.9
    const y = 0.031 + 0.296 * t + v * h - 0.028 * sin(PI * t)
    const z = 0.036 - 0.067 * t - 0.24 * t * t
    return [s * x, y, z] as const
  }
  // Shell, recessed interior, helix and a fork of cartilage.
  const skin = [
    0x841642, 0xea4a69, 0xff8590, 0xcd3658, 0x9c1c44, 0xa81c42, 0xc42449, 0xb62042, 0xe24d6c, 0xff8b93,
    0xdd7092,
  ]
  for (const side of sides) {
    m.patch(14, 10, (i, j) => {
      const t = side * s > 0 ? i / 14 : 1 - i / 14,
        v = j / 5 - 1
      const [x, y, z] = ear(t, v)
      const bulge = (1 - t) ** 0.61
      const rim = 0.071 * spot((abs(v) - 0.72) / 0.23)
      return [x, y, z + (side > 0 ? rim : -0.093 * (1 - v * v)) * bulge, side > 0 ? skin[j] : grape]
    })
  }
  for (const v of [-0.73, 0.82]) {
    const path: Knot[] = []
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        [x, y, z] = ear(t, v)
      path.push([x, y, z + 0.056 * (1 - t) ** 0.59, 0.022 * (1 - t) ** 0.72])
    }
    m.tuft(v > 0 ? 0xbc588c : 0xd84769, path)
  }
  m.tuft(0xf26a76, [
    [s * 0.343, -0.034, 0.042, 0.018],
    [s * 0.433, 0.024, 0.034, 0.026],
    [s * 0.556, 0.087, -0.032, 0.011],
    [s * 0.699, 0.202, -0.124, 0],
  ])
}

function wildMane(m: Sculpt) {
  m.ball(mane, [0, -0.025, -0.166], [0.504, 0.494, 0.452], 0, 18)
  m.profile(0xb16b92, [
    [-0.475, 0.072, 0.079, 0.73, 0.23],
    [-0.41, 0.157, 0.132, 1, 0.245],
    [-0.367, 0.198, 0.155, 1, 0.25],
    [-0.31, 0.238, 0.191, 1, 0.211],
    [-0.244, 0.272, 0.186, 1, 0.197],
    [-0.188, 0.293, 0.157, 1, 0.195],
  ])
  curl(m, ash, 0xffc2d4, [
    [0, -0.398, 0.372, 0.028],
    [0.015, -0.472, 0.398, 0.054],
    [-0.023, -0.558, 0.416, 0.041],
    [-0.019, -0.627, 0.391, 0.019],
    [0.014, -0.667, 0.406, 0],
  ])
  for (const s of sides) {
    m.tuft(plum, [
      [s * 0.115, 0.138, 0.24, 0.062],
      [s * 0.214, 0.218, 0.174, 0.167],
      [s * 0.313, 0.288, 0.049, 0.134],
      [s * 0.404, 0.24, -0.247, 0.086],
      [s * 0.489, 0.307, -0.41, 0],
    ])
    for (let i = 0; i < 4; i++) {
      const y = 0.35 - i * 0.135
      const z = -0.211 - 0.046 * i
      curl(
        m,
        i % 2 ? 0x472469 : plum,
        grape,
        [
          [s * 0.333, y, z, 0.106],
          [s * 0.503, y + 0.036, z - 0.081, 0.103],
          [s * 0.558, y - 0.025, z - 0.187, 0.093],
          [s * 0.62, y + 0.01, z - 0.327, 0.074],
          [s * 0.645, y + 0.132 + 0.056 * sin(i * 2), z - 0.505, 0],
        ],
        s,
      )
    }
    // Temple and cheek locks curl over the base of each ear.
    for (let i = 0; i < 8; i++) {
      const a = i * 1.589 + 0.128 * s
      const y = 0.301 - 0.088 * i
      const z = -0.022 - 0.048 * sin(a)
      const h = 0.108 * sin(a) - 0.121 * (i / 7)
      const reach = 0.37 + 0.066 * cos(a)
      curl(
        m,
        i % 3 === 1 ? grape : mane,
        i % 2 ? 0x6e3e95 : 0x4f2473,
        [
          [s * 0.291, y, z, 0.139],
          [s * 0.367, y + 0.031, z - 0.146, 0.145],
          [s * (reach + 0.111), y + h * 0.475, z - 0.329, 0.116],
          [s * (reach + 0.119), y + 0.079 + h, z - 0.517, 0.092],
          [s * (reach + 0.175), y + 0.071 + h, z - 0.683, 0.049],
          [s * (reach + 0.225), y + 0.146 + h, z - 0.776 - 0.125 * sin(a), 0],
        ],
        s,
      )
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 2.21
      const y = -0.036 - 0.062 * i
      const x = 0.279 - 0.014 * i
      const z = 0.122 + 0.037 * i
      curl(
        m,
        i % 2 ? 0x522268 : plum,
        i % 2 ? 0x764695 : 0x8e53ac,
        [
          [s * x, y, z, 0.072],
          [s * (x + 0.089), y - 0.021, z - 0.053, 0.116],
          [s * (x + 0.153), y - 0.081, z - 0.138, 0.093],
          [s * (x + 0.204), y - 0.127 + 0.051 * cos(a), z - 0.26, 0.073],
          [s * (x + 0.288), y - 0.121 + 0.078 * cos(a), z - 0.435, 0.045],
          [s * (x + 0.303), y - 0.198 + 0.115 * sin(a), z - 0.534, 0],
        ],
        s,
      )
    }
    curl(
      m,
      mane,
      grape,
      [
        [s * 0.241, 0.115, 0.222, 0.046],
        [s * 0.342, 0.137, 0.193, 0.065],
        [s * 0.445, 0.186, 0.15, 0.049],
        [s * 0.506, 0.261, 0.021, 0.028],
        [s * 0.542, 0.289, -0.042, 0],
      ],
      s,
    )
    curl(
      m,
      plum,
      grape,
      [
        [s * 0.235, 0.038, 0.235, 0.048],
        [s * 0.354, 0.053, 0.209, 0.056],
        [s * 0.475, 0.044, 0.164, 0.045],
        [s * 0.554, 0.098, 0.083, 0.027],
        [s * 0.553, 0.183, 0.062, 0],
      ],
      s,
    )
    for (let i = 0; i < 4; i++) {
      const slide = i * 0.041
      curl(
        m,
        i % 2 ? mane : grape,
        0x693487,
        [
          [s * (0.267 - slide * 0.45), -0.054 - slide * 1.63, 0.243 + slide * 0.47, 0.029],
          [s * (0.328 - slide * 0.32), -0.117 - slide * 1.65, 0.232 + slide * 0.49, 0.077],
          [s * 0.393, -0.239 - slide * 1.5, 0.146 + slide * 0.49, 0.066],
          [s * (0.466 - 0.44 * slide), -0.286 - slide * 1.64, 0.144 - slide * 0.13, 0.029],
          [s * (0.549 - 0.43 * slide), -0.238 - slide * 2.24, 0.051, 0],
        ],
        s,
      )
    }
    for (let i = 0; i < 3; i++) {
      const x = 0.072 * i,
        y = -0.396 + 0.022 * i
      curl(
        m,
        i % 2 ? 0x8659a6 : ash,
        0xe2b8c6,
        [
          [s * x, y + 0.039, 0.338 - 0.024 * i, 0.045],
          [s * (x + 0.013), y - 0.034, 0.33 - 0.025 * i, 0.068],
          [s * (x + 0.044), y - 0.143, 0.32 - 0.035 * i, 0.043],
          [s * (x + 0.063), y - 0.211 + i * 0.022, 0.288 - 0.026 * i, 0.02],
          [s * (x + 0.13), y - 0.255 + i * 0.062, 0.324 - i * 0.047, 0],
        ],
        s,
      )
    }
  }
  m.ball(mane, [0, 0.159, 0.146], [0.327, 0.25, 0.216], 0, 16)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const u = i / 4
      const x = 0.141 + 0.068 * u,
        y = 0.173 + 0.11 * u
      // Fine split ends frame the transition from temple to forehead.
      m.tuft(
        i % 2 ? grape : mane,
        [
          [s * x, y, 0.337 - 0.021 * u, 0.009],
          [s * (x + 0.038), y + 0.008, 0.327 - 0.018 * u, 0.042],
          [s * (x + 0.138), y + 0.057, 0.262 - 0.021 * u, 0.034],
          [s * (x + 0.224), y + 0.101 + 0.025 * cos(i * 3), 0.199 - 0.042 * u, 0],
        ],
        8,
        6,
      )
    }
  }
  for (let i = -4; i <= 4; i++) {
    const q = i / 4,
      h = 0.021 * sin(2 * i)
    m.tuft(i % 2 ? 0x512269 : plum, [
      [0.138 * q, 0.082 + 0.115 * abs(q) + h, 0.378 - 0.017 * q * q, 0.002],
      [0.144 * q - 0.015, 0.16 + 0.109 * abs(q) + h, 0.36 - 0.025 * q * q, 0.024],
      [0.147 * q - 0.012, 0.281 + 0.051 * abs(q) + h, 0.341 - 0.038 * q * q, 0.034],
      [0.132 * q + 0.06, 0.382 + h, 0.318 - 0.051 * q * q, 0],
    ])
  }
  // A widow's peak and several overlapping waves between the horns.
  for (let i = -3; i <= 3; i++) {
    const q = i / 3
    const h = 0.055 * sin(i * 2.17)
    curl(
      m,
      i % 2 ? mane : plum,
      i % 2 ? 0x65378f : 0x3f266c,
      [
        [q * 0.142, 0.118 + 0.107 * abs(q), 0.343 - 0.018 * q * q, 0.002],
        [q * 0.156, 0.191 + 0.053 * abs(q), 0.327 - 0.049 * q * q, 0.062],
        [q * 0.178 - 0.031, 0.27 + 0.056 * abs(q), 0.312 - 0.056 * q * q, 0.088],
        [q * 0.239 - 0.031, 0.427 + h, 0.119 - 0.047 * q * q, 0.098],
        [q * 0.216 - 0.023, 0.513 + h, -0.062, 0.063],
        [q * 0.244 + 0.039, 0.535 + h, -0.192, 0.041],
        [q * 0.325 + 0.045, 0.593 + h, -0.288 - 0.11 * cos(i), 0],
      ],
      i < 0 ? -1 : 1,
    )
  }
}

export function krampusHead() {
  const m = new Sculpt()
  face(m, true)
  grin(m, true)
  wildMane(m)
  nape(m, true)
  for (const s of sides) {
    pointedEar(m, s)
    horn(m, s)
  }
  return m
}
