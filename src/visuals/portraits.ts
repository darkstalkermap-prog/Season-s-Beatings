import { Sculpt } from './sculpt'

const sides = [-1, 1]
const white = 0xfcfbef,
  shadow = 0xb7c9ed,
  snow = 0xe9fdff
const ink = 0x130f2e,
  cyan = 0x32efff
const pink = 0xff7897,
  skin = 0xbbe2ff

/** The face is modeled looking along +Z. Irises bias toward the opposing lane. */
function eyes(m: Sculpt, bunny: boolean) {
  const width = bunny ? 0.137 : 0.125
  const h = bunny ? 0.088 : 0.056
  const y = bunny ? 0.036 : 0.014
  const z = bunny ? 0.325 : 0.27
  for (const s of sides) {
    const center = s * (bunny ? 0.148 : 0.129)
    // Fit the lids to the curve of each face. A single convex surface carries
    // the lash line, iris and catchlight even when seen almost in profile.
    m.patch(40, 18, (i, j) => {
      const u = i / 20 - 1
      const v = j / 9 - 1
      const x = center + u * width
      const height = Math.pow(1 - u * u, 0.63)
      const dy = u * s * 0.047 + v * h * height
      const depth = bunny
        ? 0.013 + 0.361 * Math.sqrt(1 - (x / 0.411) ** 2 - ((dy + 0.01) / 0.371) ** 2)
        : 0.317 * Math.sqrt(1 - (x / 0.34) ** 2) - dy * 0.06
      const front = depth + 0.009 + (bunny ? 0.044 : 0.032) * (1 - u * u) * (1 - v * v)
      const dx = x - center + s * 0.023
      const r = Math.hypot(dx, dy) / (bunny ? 0.073 : 0.051)
      let tint = bunny ? white : 0x5782bd
      if (r < 1) tint = bunny ? 0x00635e : 0x045db9
      if (r < 0.84) tint = bunny ? 0x0bfc91 : cyan
      if (r < 0.5) tint = bunny ? ink : snow
      if (r >= 1 && j > 11) tint = bunny ? 0xc2929d : 0x272962
      if (Math.hypot(dx - 0.013, dy + 0.008) < 0.015) tint = snow
      if (j < 2 || j > 15 || Math.abs(u) >= 0.91) tint = ink
      return [x, y + dy, front, tint]
    })
    const brow = bunny ? 0x814340 : 0x100c30
    m.tuft(brow, [
      [s * 0.015, y + 0.008, z + 0.041, 0.012],
      [s * 0.09, y + 0.048, z + 0.077, 0.038],
      [s * 0.208, y + 0.104, z + (bunny ? 0.03 : -0.005), 0.048],
      [s * 0.346, y + 0.142, z - (bunny ? 0.052 : 0.109), 0],
    ])
    if (bunny) {
      m.tuft(white, [
        [s * 0.019, y + 0.072, z + 0.033, 0.033],
        [s * 0.116, y + 0.118, z + 0.055, 0.061],
        [s * 0.245, y + 0.158, z - 0.012, 0.058],
        [s * 0.362, y + 0.227, z - 0.12, 0],
      ])
    }
  }
}

/** Each ear pivots independently at the base, with a recessed pink lining. */
export function rabbitEar() {
  const m = new Sculpt()
  const rings: [number, number, number][] = []
  for (let i = 0; i <= 19; i++) {
    const t = i / 19
    const width = 0.162 * Math.sqrt(1 - Math.pow(2 * t - 1, 2)) + 0.062 * (1 - t)
    rings.push([t, width, 0.568 * width])
  }
  m.profile(white, rings)
  m.tuft(
    pink,
    [
      [0, 0.054, 0.023, 0.018],
      [0, 0.272, 0.037, 0.096],
      [0, 0.476, 0.035, 0.133],
      [0, 0.728, 0.035, 0.106],
      [0, 0.89, 0.044, 0.046],
      [0, 0.955, 0.04, 0],
    ],
    25,
    12,
  )

  // Bend the outer shell and lining together along an arc. Each cross
  // section stays perpendicular to the ear's spine, including at the tip.
  const g = m.bake(),
    v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      t = v.getY(i),
      z = v.getZ(i),
      a = t * 1.87
    if (z > 0.042 && t > 0.147 && Math.abs(x) < 0.157 * Math.sin(Math.PI * t) ** 0.48) {
      g.attributes.color.setXYZ(i, 0.98, 0.163 + t * 0.047, 0.296 + t * 0.072)
    }
    v.setXYZ(i, x - 0.35 * t * t, (0.788 + z) * Math.sin(a), (0.897 + z) * Math.cos(a) - 0.897)
  }
  g.computeVertexNormals()
  return g
}

export function rabbitHead() {
  const m = new Sculpt()
  m.ball(shadow, [0, -0.011, -0.031], [0.42, 0.389, 0.377], 0, 16)
  m.ball(white, [0, 0.026, 0.013], [0.411, 0.371, 0.361], 0, 18)
  m.ball(white, [0, -0.233, 0.167], [0.294, 0.197, 0.266])
  for (const s of sides) {
    // Vary the length, curl and sweep within each fan of cheek fluff.
    for (let i = 0; i < 6; i++) {
      const a = i * 1.23 + 0.14 * s
      const y = 0.034 - i * 0.054
      const x = 0.392 + 0.059 * Math.cos(a)
      const sweep = 0.05 * Math.sin(a) - i * 0.034
      m.tuft(i % 2 ? white : snow, [
        [s * 0.219, y, 0.114, 0.109],
        [s * 0.335, y - 0.035, 0.12, 0.126],
        [s * x, y - 0.042 + sweep * 0.27, -0.035, 0.104],
        [s * (x + 0.062), y + sweep * 0.6, -0.116, 0.065],
        [s * (0.487 + 0.061 * Math.cos(a)), y + sweep - 0.021, -0.339 + 0.043 * Math.sin(a), 0],
      ])
      m.tuft(white, [
        [s * 0.18, y, 0.207, 0.048],
        [s * 0.298, y + 0.025, 0.178, 0.055],
        [s * 0.421, y - 0.035 + sweep * 0.58, 0.038, 0.042],
        [s * (0.49 + 0.06 * Math.sin(a)), y - 0.094 + sweep, -0.093, 0],
      ])
    }
    for (let i = 0; i < 3; i++) {
      const y = -0.119 - i * 0.051
      m.tuft(white, [
        [s * 0.219, y, 0.165, 0.063],
        [s * 0.366, y - 0.074, 0.088, 0.088],
        [s * (0.424 - i * 0.035), y - 0.163, 0.019, 0.058],
        [s * (0.483 - i * 0.057), y - 0.228, -0.073, 0],
      ])
    }
    m.tuft(snow, [
      [s * 0.254, -0.087, 0.259, 0.021],
      [s * 0.371, -0.086, 0.153, 0.047],
      [s * 0.448, -0.116, 0.043, 0.039],
      [s * 0.571, -0.211, -0.1, 0],
    ])
    m.tuft(white, [
      [s * 0.259, -0.109, 0.17, 0.05],
      [s * 0.38, -0.16, 0.114, 0.062],
      [s * 0.467, -0.22, 0.049, 0.046],
      [s * 0.552, -0.249, -0.064, 0],
    ])
    m.tuft(0xffc5c9, [
      [s * 0.207, -0.057, 0.278, 0.016],
      [s * 0.323, -0.074, 0.212, 0.03],
      [s * 0.479, -0.072, 0.051, 0],
    ])
  }
  eyes(m, true)
  m.tuft(
    0x522037,
    [
      [-0.287, -0.096, 0.254, 0],
      [-0.226, -0.189, 0.343, 0.052],
      [-0.112, -0.269, 0.384, 0.079],
      [0.009, -0.268, 0.4, 0.084],
      [0.167, -0.229, 0.381, 0.061],
      [0.257, -0.129, 0.273, 0],
    ],
    21,
    10,
  )
  m.tuft(
    white,
    [
      [-0.269, -0.137, 0.292, 0],
      [-0.194, -0.217, 0.406, 0.036],
      [-0.106, -0.264, 0.447, 0.039],
      [0, -0.264, 0.458, 0.032],
      [0.128, -0.243, 0.414, 0.031],
      [0.236, -0.168, 0.315, 0],
    ],
    18,
    10,
  )
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = 0.095 + j * 0.051
      m.tuft(
        0x88575f,
        [
          [s * x, -0.297 + j * 0.022, 0.465 - j * 0.034, 0.002],
          [s * x, -0.258 + j * 0.021, 0.489 - j * 0.025, 0.005],
          [s * x, -0.218 + j * 0.021, 0.461 - j * 0.026, 0],
        ],
        4,
        5,
      )
    }
    m.band(white, [s * 0.044, -0.255, 0.489], [0.041, 0.153, 0.026], 1.092, s * 0.048)
    m.ball(white, [s * 0.108, -0.145, 0.375], [0.151, 0.085, 0.123], s * 0.131)
    for (let i = 0; i < 3; i++) {
      const x = 0.166 + i * 0.025,
        y = -0.121 - (i % 2) * 0.039
      m.ball(0x865973, [s * x, y, 0.469 - 0.014 * i], [0.012, 0.012, 0.01], 0, 7)
    }
    for (let i = 0; i < 2; i++) {
      m.tuft(
        white,
        [
          [s * 0.149, -0.129 - i * 0.032, 0.436, 0.01],
          [s * 0.351, -0.132 - i * 0.056, 0.364, 0.009],
          [s * 0.552, -0.093 - i * 0.123, 0.294, 0],
        ],
        5,
        5,
      )
    }
  }
  m.ball(0xbc4565, [0, -0.093, 0.458], [0.092, 0.066, 0.055])
  m.ball(pink, [0, -0.081, 0.469], [0.087, 0.043, 0.048])
  m.ball(white, [-0.016, -0.068, 0.513], [0.027, 0.01, 0.008], 0, 8)
  for (let i = -1; i <= 1; i++) {
    m.tuft(i ? white : snow, [
      [i * 0.129, 0.225, 0.154, 0.115],
      [i * 0.091, 0.322, 0.174, 0.086],
      [i * 0.133 - 0.078, 0.402, 0.128, 0.051],
      [i * 0.147 - 0.184, 0.441, 0.051, 0],
    ])
  }
  return m
}

export function winterHead() {
  const m = new Sculpt()
  // Angular cheekbones and a defined jaw under the swept hairline.
  m.profile(skin, [
    [-0.454, 0.021, 0.028, 0.43, 0.184],
    [-0.421, 0.144, 0.166, 0.81, 0.13],
    [-0.338, 0.226, 0.236, 1, 0.087],
    [-0.279, 0.266, 0.257, 1, 0.056],
    [-0.209, 0.304, 0.292, 1, 0.026],
    [-0.143, 0.328, 0.311, 1, 0.008],
    [-0.072, 0.341, 0.322],
    [0.039, 0.34, 0.314],
    [0.176, 0.338, 0.307],
    [0.308, 0.246, 0.225],
    [0.375, 0.022, 0.019],
  ])
  m.tuft(skin, [
    [0, 0.067, 0.29, 0.044],
    [0, -0.017, 0.326, 0.039],
    [0, -0.093, 0.373, 0.059],
    [0, -0.128, 0.343, 0.018],
  ])
  for (const s of sides)
    m.tuft(
      0x5e86b4,
      [
        [s * 0.015, -0.116, 0.411, 0.003],
        [s * 0.041, -0.105, 0.398, 0.009],
        [s * 0.072, -0.08, 0.353, 0],
      ],
      5,
      5,
    )
  eyes(m, false)
  // Wrap the grin along the jaw. Narrow, cool recesses separate the teeth.
  m.patch(48, 10, (i, j) => {
    const u = i / 24 - 1,
      v = j / 10
    const x = u * 0.204
    const y = -0.289 + 0.126 * u * u + 0.112 * (1 - u * u) * v - 0.037 * u
    const z = 0.326 - 0.068 * u * u - 0.006 * u ** 4 + 0.014 * Math.sin(v * Math.PI)
    const tint =
      j === 0 || j === 10
        ? 0x243158
        : j === 1 || j === 9
          ? ink
          : i % 6 === 0
            ? 0xaec9ed
            : j === 4
              ? 0xb2c9e2
              : white
    return [x, y, z, tint]
  })
  for (const s of sides) {
    m.tuft(skin, [
      [s * 0.305, -0.074, 0, 0.063],
      [s * 0.349, 0.019, -0.017, 0.068],
      [s * 0.422, 0.109, -0.054, 0],
    ])
    m.tuft(0x5197eb, [
      [s * 0.311, -0.016, 0.061, 0.011],
      [s * 0.342, 0.021, 0.046, 0.026],
      [s * 0.386, 0.078, -0.016, 0],
    ])
    m.gem(cyan, [s * 0.34, -0.11, 0.039], [0.028, 0.083, 0.025], s * 0.125)
    // Branching rime follows the cheek surface, just below the temples.
    for (const d of [-1, 1]) {
      m.tuft(
        d === 1 ? cyan : 0x659bec,
        [
          [0.17 * s, -0.1 + d * 0.006, 0.284, 0.002],
          [0.213 * s, -0.086 + d * 0.006, 0.252, 0.007],
          [0.237 * s, -0.108 + d * 0.006, 0.233, 0.005],
          [0.287 * s, -0.067 + d * 0.006, 0.178, 0.005],
          [0.319 * s, -0.084 + d * 0.006, 0.118, 0.001],
        ],
        14,
        5,
      )
    }
    m.tuft(
      0xb4f8ff,
      [
        [0.235 * s, -0.107, 0.235, 0.005],
        [0.26 * s, -0.14, 0.207, 0.005],
        [0.253 * s, -0.181, 0.203, 0],
      ],
      6,
      5,
    )
    m.tuft(
      0xb4f8ff,
      [
        [0.279 * s, -0.066, 0.19, 0.005],
        [0.284 * s, -0.017, 0.181, 0.004],
        [0.311 * s, 0.023, 0.132, 0],
      ],
      6,
      5,
    )
    m.gem(snow, [0.28 * s, -0.07, 0.189], [0.009, 0.021, 0.01], s * 0.32)
    m.gem(cyan, [0.291 * s, -0.135, 0.156], [0.006, 0.012, 0.006])
  }
  m.ball(0x89b6f4, [0, 0.19, -0.068], [0.368, 0.322, 0.359], 0, 16)
  for (let i = 0; i < 5; i++) {
    const x = -0.237 + 0.098 * i,
      y = 0.339 + 0.084 * Math.sin(i * 2)
    const d = 0.075 * Math.cos(i * 1.86)
    m.tuft(i % 2 ? snow : 0xbad3fc, [
      [x, 0.174, 0.152, 0.116],
      [x - 0.033, y, 0.131, 0.121],
      [x - 0.08, y + 0.11, -0.064, 0.112],
      [x - 0.153 + d, y + 0.134, -0.29, 0.089],
      [x - 0.211, y + 0.203 + d, -0.484, 0.036],
      [x - 0.187 + d, y + 0.283 - d, -0.582, 0],
    ])
  }
  // Layer overlapping locks in arcs from the widow’s peak to the nape.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.083
    const y = 0.308 - 0.019 * i * i
    m.tuft(i % 2 ? 0xc2defd : snow, [
      [x, 0.138, 0.164, 0.092],
      [x + 0.058, y + 0.036, 0.16, 0.115],
      [x + 0.039, y + 0.15, 0.009, 0.115],
      [x - 0.086, y + 0.19, -0.24, 0.085],
      [x - 0.156, y + 0.203, -0.433, 0.048],
      [x - 0.227, y + 0.281 + 0.042 * Math.sin(i), -0.698, 0],
    ])
    m.tuft(i % 2 ? shadow : snow, [
      [x, 0.238, -0.15, 0.131],
      [x, 0.355, -0.285, 0.106],
      [x - 0.089, 0.41, -0.479, 0.077],
      [x - 0.164, 0.489, -0.698, 0],
    ])
    m.tuft(snow, [
      [x + 0.057, y + 0.004, 0.168, 0.032],
      [x + 0.068, y + 0.156, 0.138, 0.055],
      [x + 0.021, y + 0.238, -0.091, 0.037],
      [x - 0.081, y + 0.286, -0.312, 0],
    ])
  }
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const wave = 0.071 * Math.sin(i * 1.94)
      const length = 0.603 + 0.099 * Math.cos(i * 1.589)
      m.tuft(i % 2 ? snow : shadow, [
        [s * 0.248, 0.137 - i * 0.057, -0.061, 0.109],
        [s * 0.326, 0.162 - i * 0.074, -0.172, 0.116],
        [s * (0.347 + wave), 0.125 - i * 0.067 + wave, -0.367, 0.082],
        [s * (0.35 - wave), 0.123 - i * 0.076, -0.501, 0.046],
        [s * 0.31, 0.168 - i * 0.116 + wave, -length, 0],
      ])
      m.tuft(snow, [
        [s * 0.277, 0.135 - i * 0.051, 0.011, 0.041],
        [s * 0.343, 0.207 - i * 0.066, -0.119, 0.049],
        [s * 0.406, 0.163 - i * 0.091 - wave, -0.317, 0.027],
        [s * (0.395 + wave), 0.264 - i * 0.131, -0.437, 0],
      ])
    }
    m.tuft(snow, [
      [s * 0.269, 0.141, 0.126, 0.078],
      [s * 0.346, 0.154, -0.045, 0.112],
      [s * 0.394, 0.224, -0.316, 0.078],
      [s * 0.418, 0.169, -0.489, 0.054],
      [s * 0.504, 0.139, -0.71, 0],
    ])
    m.tuft(white, [
      [s * 0.294, 0.245, 0.041, 0.091],
      [s * 0.302, 0.121, 0.154, 0.073],
      [s * 0.291, -0.064, 0.178, 0],
    ])
  }
  for (const s of sides) {
    m.tuft(snow, [
      [s * 0.091, 0.209, 0.221, 0.056],
      [s * 0.222, 0.327, 0.172, 0.112],
      [s * 0.341, 0.325, 0.044, 0.078],
      [s * 0.402, 0.361, -0.181, 0.043],
      [s * 0.47, 0.483, -0.321, 0],
    ])
    m.tuft(white, [
      [s * 0.239, 0.117, 0.247, 0.03],
      [s * 0.343, 0.204, 0.112, 0.067],
      [s * 0.417, 0.229, -0.115, 0.05],
      [s * 0.44, 0.341, -0.393, 0],
    ])
  }
  m.tuft(snow, [
    [0, 0.191, 0.234, 0.035],
    [-0.054, 0.268, 0.251, 0.091],
    [-0.117, 0.368, 0.203, 0.083],
    [-0.087, 0.504, 0.063, 0],
  ])
  m.tuft(white, [
    [0.038, 0.226, 0.236, 0.059],
    [0.026, 0.319, 0.286, 0.088],
    [-0.052, 0.408, 0.244, 0.068],
    [-0.161, 0.477, 0.117, 0],
  ])
  m.tuft(snow, [
    [0.025, 0.312, 0.195, 0.093],
    [-0.086, 0.319, 0.288, 0.102],
    [-0.235, 0.232, 0.319, 0.077],
    [-0.29, 0.101, 0.172, 0],
  ])
  m.tuft(white, [
    [0.047, 0.212, 0.263, 0.076],
    [0.178, 0.352, 0.34, 0.083],
    [0.322, 0.292, 0.227, 0.06],
    [0.386, 0.111, 0.081, 0],
  ])
  return m
}
