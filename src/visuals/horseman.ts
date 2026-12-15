import { Sculpt } from './sculpt'

const { abs, sin, cos, PI, pow, sqrt } = Math
const gold = 0xffb528,
  burnish = 0xa65b20,
  glint = 0xffea85,
  iron = 0x332947,
  edge = 0x665778,
  black = 0x191329
const violet = 0x5d1c89,
  plum = 0x32134c,
  crimson = 0xa41151
const both = [-1, 1]

// Sample both the fruit and the carving in azimuth and height. The zigzag
// face follows the ribs all the way around the temples as the model turns.
function rind(a: number, y: number, depth = 0): [number, number, number] {
  const h = y / 0.408,
    polar = sqrt(Math.max(0, 1 - h * h))
  const lobes = pow(0.5 + 0.5 * cos(10 * a + 0.15 * h), 2)
  const r = (0.458 + 0.041 * lobes) * pow(polar, 0.83) * (1 + 0.11 * h) + depth
  return [sin(a) * r, y, cos(a) * r * 0.965]
}
export function lantern() {
  const m = new Sculpt()
  const orange = [0x8b200c, 0xac2606, 0xdf3705, 0xf24c06, 0xff680b, 0xff851d]
  m.patch(120, 36, (i, j) => {
    const a = (i / 60 - 1) * PI,
      lat = (j / 36 - 0.5) * PI
    const rib = 0.5 + 0.5 * cos(10 * a + 0.15 * sin(lat))
    const point = rind(a, 0.408 * sin(lat))
    point[1] -= 0.068 * pow(Math.abs(sin(lat)), 18)
    return [
      ...point,
      orange[Math.max(0, Math.min(5, Math.floor(1 + 3.4 * rib + sin(lat) * 1.5 + 0.32 * sin(39 * a + lat))))],
    ]
  })
  for (const s of both) {
    const contour = (a: number, y: number, r: number): [number, number, number, number] => [
      ...rind(s * a, y, 0.005),
      r,
    ]
    m.tuft(0x9b2006, [
      contour(0.01, 0.125, 0.004),
      contour(0.125, 0.066, 0.038),
      contour(0.43, 0.166, 0.044),
      contour(0.81, 0.241, 0.048),
      contour(1.084, 0.285, 0.001),
    ])
    m.tuft(0xf45c0e, [
      contour(0.018, 0.164, 0.004),
      contour(0.132, 0.113, 0.043),
      contour(0.515, 0.22, 0.054),
      contour(0.85, 0.272, 0.038),
      contour(1.16, 0.307, 0.002),
    ])
    m.tuft(0xd43e00, [
      contour(0.46, -0.061, 0.004),
      contour(0.728, -0.02, 0.031),
      contour(1.06, 0.099, 0.025),
      contour(1.29, 0.105, 0),
    ])
  }
  // Ridged, curling stem.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      x = sin(a),
      z = cos(a)
    m.tuft(
      i % 2 ? 0x45421a : 0x706521,
      [
        [x * 0.127, 0.355, z * 0.127, 0.032],
        [x * 0.05, 0.422, z * 0.05, 0.037],
        [0.035 + x * 0.035, 0.52, 0.026 * z, 0.029],
        [0.172 + x * 0.021, 0.578, z * 0.021, 0.021],
        [0.227 + x * 0.015, 0.508, z * 0.013, 0.015],
        [0.163, 0.486, 0.01, 0],
      ],
      18,
      6,
    )
  }
  return m
}

export function cuirass() {
  const m = new Sculpt()
  m.coat(plum, burnish, 1.16)
  m.profile(iron, [
    [-0.084, 0.31, 0.251, 0.4],
    [0.139, 0.287, 0.238],
    [0.292, 0.343, 0.239, 0.64],
    [0.536, 0.473, 0.32],
    [0.69, 0.455, 0.274],
    [0.794, 0.261, 0.179],
    [0.82, 0, 0],
  ])
  m.band(black, [0, 0.106, 0], [0.342, 0.137, 0.29])
  m.ring(gold, [0, 0.106, 0.285], 0.087, 0.02, [1.34, 1, 1])
  m.gem(0xed4423, [0, 0.106, 0.309], [0.063, 0.086, 0.04])
  for (const s of both) {
    for (let i = 0; i < 3; i++) {
      const y = 0.197 + i * 0.111,
        w = 0.338 + 0.05 * i,
        z = 0.264 + 0.038 * i
      m.tuft(i === 2 ? gold : burnish, [
        [0, y, z, 0.019],
        [s * 0.11, y + 0.071, z - 0.009, 0.02],
        [s * (w - 0.04), y + 0.099, z * 0.6, 0.014],
        [s * w, y + 0.158, 0, 0.005],
      ])
    }
    m.tuft(gold, [
      [0, 0.16, 0.262, 0],
      [s * 0.047, 0.36, 0.315, 0.018],
      [s * 0.068, 0.49, 0.336, 0.016],
      [s * 0.042, 0.644, 0.36, 0],
    ])
    m.tuft(violet, [
      [0, 0.542, 0.355, 0.083],
      [s * 0.267, 0.566, 0.313, 0.097],
      [s * 0.493, 0.681, 0.139, 0.136],
      [s * 0.388, 0.769, -0.192, 0.123],
      [0, 0.783, -0.249, 0.067],
    ])
    m.tuft(0x9935b2, [
      [0, 0.59, 0.388, 0],
      [s * 0.218, 0.643, 0.34, 0.034],
      [s * 0.428, 0.713, 0.215, 0.044],
      [s * 0.463, 0.789, -0.04, 0],
    ])
  }
  // A tall collar with a wine-red lining that splits at the throat.
  for (const inner of [false, true]) {
    m.patch(56, 9, (i, j) => {
      const u = (inner ? 56 - i : i) / 56,
        t = j / 9,
        a = 0.64 + (2 * PI - 1.28) * u,
        r = 0.265 + t * 0.513 + (inner ? -0.018 : 0)
      return [
        sin(a) * r,
        0.61 + t * (0.641 - 0.108 * cos(a) + 0.09 * cos(4 * a)) - 0.107 * cos(a),
        r * cos(a) * 0.68 - 0.063,
        j === 9 || i === 0 || i === 56 ? gold : inner ? crimson : plum,
      ]
    })
  }
  m.ball(black, [0, 0.576, 0.439], [0.141, 0.145, 0.052])
  m.ring(gold, [0, 0.576, 0.466], 0.136, 0.019)
  for (let i = 0; i < 12; i++)
    m.ball(
      glint,
      [sin((i * PI) / 6) * 0.134, 0.576 + 0.134 * cos((i * PI) / 6), 0.484],
      [0.013, 0.013, 0.013],
      0,
      6,
    )
  m.gem(gold, [0, 0.577, 0.498], [0.066, 0.103, 0.03])
  m.gem(0xff3605, [0, 0.577, 0.512], [0.044, 0.067, 0.038])
  m.tuft(
    (t) => (t < 0.35 ? 0xff8012 : 0xffcd14),
    [
      [0, 0.713, 0.198, 0.116],
      [0, 0.839, 0.087, 0.152],
      [0, 0.99, 0.051, 0.131],
      [0, 1.141, 0, 0.058],
    ],
  )
  return m
}

export function riderArm(near: boolean) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    fist = new Sculpt()
  const s = near ? 1 : -1
  upper.profile(plum, [
    [-0.36, 0.086, 0.088],
    [0.008, 0.184, 0.184],
    [0.425, 0.202, 0.202],
    [0.94, 0.147, 0.154],
    [1.23, 0.08, 0.08],
  ])
  upper.profile(iron, [
    [-0.51, 0.014, 0.014],
    [-0.46, 0.134, 0.134],
    [-0.32, 0.235, 0.235],
    [-0.018, 0.299, 0.299],
    [0.25, 0.308, 0.308],
    [0.376, 0.316, 0.316],
    [0.378, 0.279, 0.279, 0.33],
    [0.521, 0.274, 0.274],
    [0.565, 0.286, 0.286],
    [0.578, 0.157, 0.157, 0.31],
  ])
  upper.band(gold, [0, 0.336, 0], [0.321, 0.087, 0.321])
  upper.band(burnish, [0, 0.577, 0], [0.292, 0.045, 0.292])
  upper.band(edge, [0, 0.178, 0], [0.311, 0.061, 0.311])
  for (let i = 0; i < 10; i++) {
    const a = i * PI * 0.2,
      x = sin(a),
      z = cos(a)
    upper.ball(glint, [0.298 * x, 0.127, 0.298 * z], [0.024, 0.03, 0.024], 0, 7)
    if (i % 2 === 0)
      upper.tuft(
        gold,
        [
          [0.06 * x, -0.487, 0.06 * z, 0.026],
          [0.245 * x, -0.302, 0.245 * z, 0.023],
          [0.302 * x, -0.05, 0.302 * z, 0.017],
          [0.317 * x, 0.229, 0.317 * z, 0],
        ],
        9,
        6,
      )
  }
  // Gilded bat silhouettes curve around the shoulder plates.
  for (let i = 0; i < 5; i++) {
    const a = (2 * PI * (i + 0.5)) / 5
    upper.patch(16, 4, (u, v) => {
      const t = (u - 8) / 8,
        x = abs(t),
        angle = a + t * 0.514
      const bottom = -0.325 + 0.233 * x + 0.043 * sin(2 * PI * x)
      const top = 0.084 - 0.187 * x - 0.069 * abs(sin(2 * PI * x))
      const y = bottom + ((top - bottom) * v) / 4
      const r = 0.312 - 0.49 * y * y
      return [sin(angle) * r, y, cos(angle) * r, v === 4 ? glint : v === 0 ? burnish : gold]
    })
  }
  lower.profile(black, [
    [-0.213, 0.042, 0.042],
    [0.167, 0.173, 0.172],
    [0.467, 0.173, 0.177],
    [0.893, 0.133, 0.138],
    [1.04, 0.121, 0.121],
  ])
  lower.profile(iron, [
    [0.119, 0.166, 0.173],
    [0.188, 0.233, 0.226],
    [0.255, 0.226, 0.219],
    [0.677, 0.209, 0.207],
    [0.869, 0.172, 0.168],
  ])
  for (const [r, y] of [
    [0.237, 0.231],
    [0.217, 0.661],
    [0.185, 0.837],
  ]) {
    lower.band(gold, [0, y, 0], [r, 0.076, r], 0.98)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    lower.gem(edge, [0.215 * sin(a), 0.434, 0.215 * cos(a)], [0.039, 0.166, 0.039])
    lower.ball(glint, [0.228 * sin(a), 0.447, 0.228 * cos(a)], [0.028, 0.029, 0.028], 0, 7)
  }
  fist.ball(black, [0, 0, 0], [0.16, 0.17, 0.158])
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.081
    fist.ball(iron, [x, 0.032, s * 0.09], [0.062, 0.144, 0.107], -0.078)
    fist.ball(edge, [x, 0.087, s * 0.139], [0.056, 0.067, 0.076], -0.078)
    fist.ball(burnish, [x, 0.013, s * 0.19], [0.044, 0.016, 0.014], 0, 7)
  }
  fist.ball(black, [0.112, -0.01, -s * 0.098], [0.095, 0.132, 0.089], 0.385)
  return { upper, lower, fist }
}
export function riderLeg() {
  const leg = new Sculpt(),
    shin = new Sculpt(),
    foot = new Sculpt()
  leg.profile(black, [
    [-0.26, 0.07, 0.071],
    [0.021, 0.171, 0.181],
    [0.45, 0.18, 0.194],
    [0.894, 0.132, 0.145],
    [1.18, 0.116, 0.116],
  ])
  leg.band(edge, [0, 0.47, 0], [0.185, 0.079, 0.188])
  shin.profile(iron, [
    [-0.284, 0.07, 0.07],
    [-0.14, 0.219, 0.201],
    [0.06, 0.228, 0.196],
    [0.24, 0.178, 0.178],
    [0.92, 0.123, 0.134],
    [1.126, 0.13, 0.132],
  ])
  shin.band(gold, [0, 0.193, 0], [0.197, 0.057, 0.188])
  shin.band(burnish, [0, 0.854, 0], [0.152, 0.102, 0.146])
  shin.gem(gold, [0.192, 0.02, 0], [0.078, 0.29, 0.132])
  shin.gem(plum, [0.229, 0.021, 0], [0.058, 0.194, 0.088])
  foot.ball(black, [0.106, 0.14, 0], [0.261, 0.134, 0.16])
  foot.band(black, [0.116, 0.04, 0], [0.282, 0.074, 0.181])
  foot.band(burnish, [0.129, 0.073, 0], [0.275, 0.033, 0.17])
  foot.ball(iron, [0.282, 0.14, 0], [0.159, 0.085, 0.156], -0.08)
  foot.gem(gold, [0.243, 0.215, 0], [0.141, 0.046, 0.062])
  return { leg, shin, foot }
}

// The long folded mantle fans out from under the brooch.
export function mantle() {
  const m = new Sculpt()
  for (const back of [true, false]) {
    m.patch(40, 20, (i, j) => {
      const u = (back ? i : 40 - i) / 40,
        t = 1 - j / 20
      const fold = cos(12 * PI * u),
        fall = 1.33 - 0.26 * u + 0.113 * cos(6 * PI * u)
      return [
        -t * (1.02 + 0.31 * u + 0.15 * fold) - 0.17 * sin(PI * t),
        -fall * t + 0.075 * fold,
        (u - 0.5) * (0.76 + t * 0.57) - 0.27 * t,
        i === 0 || i === 40 || j === 1
          ? burnish
          : j === 0
            ? black
            : fold > 0.4
              ? 0x702499
              : fold > -0.6
                ? violet
                : plum,
      ]
    })
  }
  return m
}

export function specter() {
  const m = new Sculpt()
  const colors = [0x4e30b4, 0xa76bff, 0xf7d9ff, 0xfff6ef]
  m.tuft(black, [
    [0, -0.264, 0, 0.058],
    [0, 0.219, 0, 0.054],
  ])
  m.gem(gold, [0, -0.27, 0], [0.071, 0.121, 0.071])
  for (const s of both) {
    m.tuft(gold, [
      [0, 0.176, 0, 0.047],
      [s * 0.16, 0.195, 0, 0.034],
      [s * 0.24, 0.264, 0, 0.018],
      [s * 0.257, 0.337, 0, 0],
    ])
    m.tuft(iron, [
      [0, 0.211, 0, 0.035],
      [s * 0.141, 0.256, 0, 0.034],
      [s * 0.228, 0.421, 0, 0],
    ])
    m.patch(6, 24, (i, j) => {
      const t = j / 24,
        u = (s * (i - 3)) / 3
      const r = (0.087 + 0.044 * pow(1 - t, 8) + 0.021 * sin(t * PI)) * Math.min(1, (1 - t) * 3.4)
      return [u * r + 0.168 * pow(t, 4), 0.236 + t * 1.321, s * (1 - abs(u)) * 0.046, colors[abs(i - 3)]]
    })
  }
  m.gem(0xff6214, [0, 0.223, 0], [0.08, 0.147, 0.076])
  return m
}

export function glow() {
  const m = new Sculpt()
  // Embers glow in the carved channels. Recesses are edged in dark baked rind.
  function cut(start: number, end: number, cols: number, contour: (u: number) => [number, number]) {
    const fire = [
      0x591106, 0x841104, 0xfa3d00, 0xffbc0d, 0xfff040, 0xfffeb5, 0xfff484, 0xffce12, 0xff6a00, 0xa52005,
      0x661007,
    ]
    m.patch(cols, 10, (i, j) => {
      const u = i / cols,
        a = start + u * (end - start),
        [bottom, top] = contour(u)
      const y = bottom + ((top - bottom) * j) / 10
      return [...rind(a, y, 0.012 + (0.009 * abs(j - 5)) / 5), fire[j]]
    })
  }
  cut(-1.23, 1.23, 100, (u) => {
    const x = abs(2 * u - 1)
    const arc = -0.197 + 0.194 * x * x + 0.037 * pow(x, 10)
    const width = pow(Math.max(0, 1 - x * x), 0.5)
    const teeth = abs(2 * ((u * 10) % 1) - 1)
    return [arc - (0.052 + 0.084 * teeth) * width, arc + (0.028 + 0.096 * teeth) * width]
  })
  cut(-0.13, 0.13, 14, (u) => [-0.071 - 0.018 * sin(PI * u), -0.067 + 0.093 * (1 - abs(2 * u - 1))])
  for (const s of both) {
    cut(s < 0 ? -1.04 : 0.092, s < 0 ? -0.092 : 1.04, 44, (u) => {
      const t = s < 0 ? 1 - u : u
      const line = 0.019 + 0.19 * t * t
      const width = pow(Math.max(0, sin(t * PI)), 0.77)
      return [line - 0.074 * width, line + 0.102 * width]
    })
    const iris = rind(s * 0.475, 0.062, 0.024)
    m.ball(0xffffe6, iris, [0.026, 0.028, 0.012], 0, 12)
    // Hot streams and sparks break up the main silhouette.
    for (let i = 0; i < 7; i++) {
      const x = s * (0.16 + 0.054 * i),
        h = 0.21 + 0.17 * cos(i * 5)
      m.tuft(
        (t) => (t < 0.34 ? 0xffbf19 : t < 0.59 ? 0xff5e04 : 0xfd2200),
        [
          [x * 0.57, -0.361, -0.205, 0.024],
          [x, -0.107, -0.31, 0.036],
          [x * 1.11, h * 0.45, -0.373, 0.024],
          [x * 0.948, h, -0.438, 0.014],
          [x * 1.024, h + 0.112, -0.39, 0],
        ],
        16,
        6,
      )
      m.gem(
        i % 2 ? 0xff9200 : 0xffdf54,
        [x * 1.193, h + 0.137, -0.36 - 0.143 * sin(i)],
        [0.008, 0.023, 0.009],
        s * 0.38,
      )
    }
    // Licks of flame sweeping up off the exposed collar behind the pumpkin.
    for (let i = 0; i < 5; i++) {
      const x = s * (0.093 + i * 0.078),
        y = 0.29 + 0.167 * sin(i * 4),
        z = -0.443 + i * 0.033
      m.tuft(
        (t, a) =>
          t < 0.53 ? (a < 0.37 ? 0xff9208 : 0xffcc1b) : t < 0.8 ? (a < 0.5 ? 0xff4803 : 0xff7204) : 0xff2603,
        [
          [x * 0.58, -0.48, z + 0.18, 0.076],
          [x * 1.4, -0.19, z, 0.121],
          [x * 1.32, 0.04, z - 0.148, 0.074],
          [x * 1.32, y - 0.121, z - 0.075, 0.054],
          [x * 1.18, y - 0.046, z - 0.02, 0.023],
          [x * 1.28, y + 0.055, z - 0.15, 0],
        ],
      )
    }
  }
  for (const s of both) {
    for (let i = 0; i < 4; i++) {
      const x = s * (0.035 + 0.052 * i)
      m.tuft(
        (t) => (t > 0.82 ? 0xff8414 : i % 2 ? 0xffcc2a : 0xff6c00),
        [
          [x * 0.7, -0.65, 0.057, 0.01],
          [x * 1.2, -0.48, 0.072, 0.074],
          [x, -0.396, 0.11, 0.067],
          [x + 0.045, -0.271, 0.165, 0],
        ],
      )
    }
  }
  return m
}
