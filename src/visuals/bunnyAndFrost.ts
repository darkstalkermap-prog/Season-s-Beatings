import { Sculpt } from './sculpt'

const white = 0xfffbeb,
  pearl = 0xb7d5ff,
  gold = 0xffbc1b,
  sun = 0xffdc52,
  ochre = 0xe18409
const green = 0x047346,
  lightGreen = 0x20b35c,
  pine = 0x013835,
  leather = 0x743427,
  chocolate = 0x3d191a
const blue = 0x124cc3,
  navy = 0x171e52,
  dusk = 0x263c8e,
  silver = 0xd1f6ff,
  ice = 0x35f2ff,
  teal = 0x009dc6
const sides = [-1, 1]
const { PI, sin, cos } = Math

function paintedEgg(m: Sculpt, x: number, z: number, color: number) {
  m.ball(color, [x, 0.136, z], [0.079, 0.105, 0.078], 0, 10)
  m.ring(sun, [x, 0.129, z], 0.074, 0.012, [1, 1, 1], [PI / 2, 0, 0])
  for (const s of sides) m.gem(white, [x, 0.129 + s * 0.04, z + 0.07], [0.017, 0.023, 0.015])
}

function snowflake(m: Sculpt) {
  m.ring(navy, [0, 0.582, 0.407], 0.089, 0.032)
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    m.gem(silver, [0.086 * sin(a), 0.582 + 0.086 * cos(a), 0.434], [0.026, 0.079, 0.026], -a)
    m.gem(ice, [0.127 * sin(a), 0.582 + 0.127 * cos(a), 0.447], [0.012, 0.022, 0.013], -a)
  }
  m.gem(white, [0, 0.582, 0.439], [0.08, 0.088, 0.046])
  m.gem(ice, [0, 0.582, 0.473], [0.058, 0.061, 0.037])
}

export function tailoredCoat(bunny: boolean) {
  const m = new Sculpt()
  const cloth = bunny ? green : blue,
    trim = bunny ? gold : silver
  m.profile(cloth, [
    [-0.069, 0.258, 0.218, 0.46],
    [0.03, 0.324, 0.274],
    [0.218, 0.296, 0.258, 0.71],
    [0.412, 0.364, 0.304],
    [0.567, 0.42, 0.289],
    [0.654, 0.391, 0.234],
    [0.752, 0.149, 0.172, 0.61],
  ])
  m.coat(cloth, trim, bunny ? 0.456 : 0.761)
  m.ball(bunny ? white : navy, [0, 0.439, 0.219], [0.173, 0.286, 0.104])
  for (const s of sides) {
    m.tuft(bunny ? pine : navy, [
      [s * 0.046, 0.181, 0.253, 0.019],
      [s * 0.142, 0.481, 0.27, 0.079],
      [s * 0.312, 0.618, 0.166, 0.088],
      [s * 0.332, 0.807, 0.028, 0.039],
      [s * 0.379, 0.851, -0.071, 0],
    ])
    m.tuft(trim, [
      [s * 0.029, 0.18, 0.265, 0.013],
      [s * 0.118, 0.449, 0.347, 0.016],
      [s * 0.282, 0.639, 0.268, 0.02],
      [s * 0.336, 0.791, 0.11, 0.014],
      [s * 0.379, 0.848, -0.07, 0],
    ])
    for (let i = 0; i < 3; i++) {
      m.ball(
        trim,
        [s * (0.075 + 0.046 * i), 0.278 + i * 0.09, 0.302 + 0.019 * i],
        [0.029, 0.032, 0.023],
        0,
        8,
      )
    }
  }
  m.band(bunny ? chocolate : navy, [0, 0.119, 0], [0.329, 0.155, 0.293])
  for (const s of sides) m.band(trim, [0, 0.12 + 0.07 * s, 0], [0.331, 0.018, 0.296])
  if (bunny) {
    m.band(gold, [0.04, 0.123, 0.3], [0.084, 0.114, 0.031])
    m.band(chocolate, [0.04, 0.123, 0.322], [0.052, 0.064, 0.022])
    for (let i = 0; i < 3; i++) {
      const a = -0.462 - i * 0.589
      paintedEgg(m, 0.353 * sin(a), 0.303 * cos(a), [0xf52790, 0x12dacf, 0xa352ec][i])
    }
    m.ball(white, [-0.123, 0.071, -0.391], [0.188, 0.209, 0.211])
    for (let i = 0; i < 8; i++) {
      const a = (PI * i) / 4
      m.tuft(
        white,
        [
          [-0.14, 0.04, -0.409, 0.067],
          [-0.142 + 0.12 * cos(a), 0.08 + 0.13 * sin(a), -0.49, 0.084],
          [-0.156 + 0.203 * cos(a), 0.125 + 0.207 * sin(a), -0.527, 0],
        ],
        4,
        6,
      )
    }
  } else {
    m.gem(silver, [0, 0.106, 0.289], [0.122, 0.139, 0.036])
    m.gem(ice, [0, 0.106, 0.318], [0.075, 0.081, 0.025])
    // A raised ruff of snow-tipped fur behind the ice shards.
    for (let i = 0; i < 17; i++) {
      const a = 0.973 + ((2 * PI - 1.946) * i) / 16
      m.tuft(
        i % 2 ? pearl : silver,
        [
          [0.289 * sin(a), 0.607, 0.191 * cos(a), 0.093],
          [0.367 * sin(a), 0.745, 0.304 * cos(a), 0.11],
          [0.421 * sin(a), 0.866, 0.356 * cos(a), 0.057],
          [0.504 * sin(a), 0.95 - 0.13 * cos(a), 0.489 * cos(a), 0],
        ],
        7,
        6,
      )
    }
  }
  for (const s of sides) {
    if (bunny) {
      // Tiny gilded leaves trace both lapels.
      for (let j = 0; j < 4; j++) {
        const x = s * (0.139 + j * 0.038),
          y = 0.284 + j * 0.067
        m.tuft(
          gold,
          [
            [x, y, 0.287, 0.007],
            [x + s * 0.043, y + 0.031, 0.288, 0.016],
            [x + s * 0.064, y + 0.074, 0.245, 0],
          ],
          6,
          5,
        )
      }
      m.tuft(gold, [
        [s * 0.222, 0.611, 0.236, 0.012],
        [s * 0.409, 0.624, 0.133, 0.021],
        [s * 0.512, 0.621, -0.012, 0.015],
      ])
      m.tuft(green, [
        [s * 0.217, 0.583, 0.124, 0.102],
        [s * 0.422, 0.621, 0.051, 0.158],
        [s * 0.512, 0.797, -0.081, 0.083],
        [s * 0.516, 0.901, -0.137, 0],
      ])
      m.tuft(gold, [
        [s * 0.316, 0.433, 0.177, 0.01],
        [s * 0.479, 0.6, 0.193, 0.024],
        [s * 0.533, 0.776, 0.019, 0.019],
        [s * 0.516, 0.901, -0.137, 0],
      ])
      for (let k = 0; k < 4; k++)
        m.gem(
          sun,
          [s * (0.424 + k * 0.027), 0.568 + k * 0.062, 0.202 - 0.047 * k],
          [0.022, 0.055, 0.014],
          s * 0.32,
        )
      m.tuft(gold, [
        [s * 0.236, 0.584, 0.221, 0.013],
        [s * 0.452, 0.526, 0.167, 0.018],
        [s * 0.537, 0.468, -0.048, 0.005],
      ])
    } else {
      for (let j = 0; j < 3; j++) {
        const x = s * (0.452 + 0.05 * j),
          y = 0.717 - 0.052 * j
        m.gem(silver, [x, y, 0.051], [0.082, 0.253 - 0.046 * j, 0.064], -s * 0.435)
        m.gem(ice, [x + 0.025 * s, y + 0.031, 0.084], [0.06, 0.221 - 0.05 * j, 0.045], -s * 0.435)
        m.gem(0x2898f0, [x - 0.019 * s, y + 0.014, 0.104], [0.033, 0.181 - 0.043 * j, 0.033], -s * 0.39)
      }
      for (let i = 0; i < 6; i++) {
        m.tuft(
          i % 2 ? pearl : silver,
          [
            [s * 0.273, 0.496 - i * 0.012, 0.124 - i * 0.033, 0.082],
            [s * 0.422, 0.587 - i * 0.01, 0.193 - i * 0.031, 0.068],
            [s * 0.557, 0.593 - i * 0.017, 0.165 - i * 0.036, 0.043],
            [s * 0.632, 0.658 - i * 0.021, 0.129 - i * 0.032, 0],
          ],
          8,
          6,
        )
      }
    }
  }
  if (bunny) {
    m.ring(ochre, [0, 0.542, 0], 0.347, 0.093, [1, 1, 1], [PI / 2 - 0.022, 0.117, 0])
    m.ring(gold, [0, 0.558, 0], 0.373, 0.087, [1, 1, 1], [PI / 2 - 0.064, -0.096, 0])
    m.tuft(sun, [
      [-0.367, 0.529, 0.118, 0.044],
      [-0.208, 0.459, 0.342, 0.061],
      [0.043, 0.47, 0.386, 0.044],
      [0.24, 0.538, 0.277, 0],
    ])
    m.tuft(gold, [
      [-0.314, 0.569, 0.248, 0.041],
      [-0.072, 0.549, 0.37, 0.057],
      [0.31, 0.59, 0.258, 0.055],
    ])
  }
  for (const i of [0, 1]) {
    m.ring(
      bunny ? (i ? sun : gold) : i ? ice : teal,
      [0, 0.621 + i * 0.067, 0],
      0.295,
      0.085,
      [1, 1, 1],
      [PI / 2 - 0.021, 0.093 - i * 0.18, 0],
    )
  }
  if (!bunny) snowflake(m)
  return m
}

export function ribbon(bunny: boolean) {
  const m = new Sculpt()
  for (const i of [0, 1]) {
    const d = bunny ? 0.944 : 1.14
    m.tuft(
      bunny ? (i ? gold : ochre) : i ? ice : teal,
      [
        [0, 0, 0, 0.077],
        [-0.281, 0.015, -0.088, 0.098],
        [-0.57, -0.054 + i * 0.083, -0.143, 0.117],
        [-d, -0.187 + i * 0.176, -0.204, 0.077],
        [-d - 0.219, -0.135 + i * 0.28, -0.285, 0],
      ],
      16,
    )
    m.tuft(
      bunny ? sun : silver,
      [
        [-0.176, -0.051, -0.061, 0.011],
        [-0.547, -0.131 + i * 0.083, -0.061, 0.015],
        [-d, -0.236 + i * 0.176, -0.147, 0.012],
        [-d - 0.222, -0.145 + i * 0.28, -0.283, 0],
      ],
      10,
      5,
    )
  }
  return m
}

export function duelistArm(bunny: boolean, near: boolean) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    fist = new Sculpt()
  const trim = bunny ? gold : silver
  upper.profile(bunny ? green : blue, [
    [-0.421, 0.04, 0.041],
    [-0.298, 0.162, 0.166],
    [0.028, 0.198, 0.197],
    [0.273, 0.201, 0.193],
    [0.429, 0.154, 0.157, 0.68],
    [0.49, 0.137, 0.132, 0.55],
    [0.563, 0.157, 0.158],
    [0.846, 0.118, 0.128],
    [1.187, 0.093, 0.091, 0.58],
  ])
  upper.band(trim, [0, 0.367, 0], [0.186, 0.097, 0.186], 0.919)
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    if (bunny) {
      upper.tuft(
        lightGreen,
        [
          [0.069 * cos(a), -0.319, 0.069 * sin(a), 0.019],
          [0.188 * cos(a), -0.089, 0.188 * sin(a), 0.029],
          [0.201 * cos(a), 0.251, 0.201 * sin(a), 0],
        ],
        5,
        5,
      )
    } else {
      upper.tuft(
        pearl,
        [
          [0.142 * cos(a), 0.214, 0.142 * sin(a), 0.058],
          [0.198 * cos(a), 0.239, 0.198 * sin(a), 0.055],
          [0.237 * cos(a), 0.077, 0.237 * sin(a), 0],
        ],
        5,
        6,
      )
    }
  }
  lower.profile(bunny ? white : dusk, [
    [-0.371, 0.031, 0.033],
    [-0.142, 0.127, 0.12],
    [0.139, 0.152, 0.142],
    [0.413, 0.139, 0.136],
    [1.037, 0.096, 0.094],
  ])
  lower.profile(bunny ? leather : navy, [
    [0.172, 0.132, 0.136],
    [0.211, 0.188, 0.181],
    [0.333, 0.18, 0.173],
    [0.821, 0.154, 0.152],
    [0.91, 0.133, 0.132],
  ])
  for (const y of [0.261, 0.803]) lower.band(trim, [0, y, 0], [0.203 - 0.052 * y, 0.084, 0.199 - 0.05 * y])
  for (const s of sides) lower.gem(bunny ? gold : ice, [s * 0.168, 0.536, 0], [0.038, 0.18, 0.067])
  if (bunny) {
    fist.ball(chocolate, [0, 0, 0], [0.155, 0.165, 0.157])
    for (let i = -1.5; i <= 1.5; i++) {
      const z = i * 0.074
      fist.tuft(leather, [
        [0.008, 0.091, z, 0.061],
        [0.106, 0.096, z, 0.066],
        [0.169, 0.027, z, 0.054],
        [0.136, -0.056, z, 0.042],
      ])
      fist.ball(gold, [0.106, 0.141, z], [0.026, 0.024, 0.024], 0, 7)
    }
    for (let i = 0; i < 8; i++) {
      const x = cos((i * PI) / 4),
        z = sin((i * PI) / 4)
      lower.ball(gold, [x * 0.171, 0.413, z * 0.17], [0.023, 0.03, 0.023], 0, 7)
    }
    fist.tuft(leather, [
      [0.002, 0.016, 0.113, 0.083],
      [0.116, 0.013, 0.133, 0.067],
      [0.157, -0.048, 0.087, 0.052],
    ])
  } else {
    // Open casting palm and articulated, tapered fingers.
    fist.ball(navy, [0, 0, 0], [0.161, 0.087, 0.126], 0.134)
    for (let i = -1.5; i <= 1.5; i++) {
      const z = i * 0.065
      const l = 0.301 - 0.042 * Math.abs(i)
      fist.tuft(i < 0 ? pearl : silver, [
        [0.076, 0, z, 0.042],
        [0.18, 0.032, z * 1.18, 0.039],
        [l, 0.128 + i * 0.018, z * 1.29, 0.026],
        [l, 0.169 + i * 0.012, z * 1.34, 0.009],
      ])
    }
    const s = near ? 1 : -1
    fist.tuft(pearl, [
      [-0.025, 0.01, s * 0.077, 0.058],
      [0.056, 0.074, s * 0.145, 0.051],
      [0.096, 0.149, s * 0.145, 0.009],
    ])
  }
  return { upper, lower, fist }
}

export function duelistLeg(bunny: boolean) {
  const leg = new Sculpt(),
    shin = new Sculpt(),
    foot = new Sculpt()
  const color = bunny ? chocolate : navy,
    trim = bunny ? gold : ice
  leg.profile(bunny ? white : dusk, [
    [-0.272, 0.096, 0.105, 0.38],
    [0.097, 0.164, 0.162, 0.41],
    [0.487, 0.18, 0.175],
    [0.758, 0.147, 0.139],
    [0.831, 0.139, 0.136, 0.62],
    [1.057, 0.154, 0.146],
    [1.29, 0.116, 0.099],
    [1.382, 0.009, 0.008, 0.39],
  ])
  shin.profile(color, [
    [-0.267, 0.086, 0.091],
    [0.161, 0.172, 0.161],
    [0.493, 0.138, 0.127],
    [0.849, 0.109, 0.108],
    [1.161, 0.111, 0.126],
  ])
  shin.profile(bunny ? leather : blue, [
    [-0.088, 0.156, 0.14],
    [-0.026, 0.194, 0.181],
    [0.171, 0.181, 0.174],
    [0.261, 0.114, 0.127],
  ])
  for (const y of [0.201, 0.7]) shin.band(trim, [0, y, 0], [0.193 - y * 0.077, 0.068, 0.187 - y * 0.073])
  foot.ball(color, [0.094, 0.145, 0], [0.237, 0.134, 0.142])
  foot.band(0x19132b, [0.112, 0.041, 0], [0.272, 0.076, 0.161])
  foot.band(trim, [0.112, 0.081, 0], [0.26, 0.017, 0.152])
  foot.ball(bunny ? leather : blue, [0.26, 0.142, 0], [0.134, 0.098, 0.146], -0.107)
  foot.gem(trim, [0.09, 0.167, 0.139], [0.064, 0.044, 0.018])
  return { leg, shin, foot }
}

/** Faceted ornaments revolve about the forward hand between spells. */
export function crystals() {
  const m = new Sculpt()
  m.gem(ice, [0, 0, 0], [0.104, 0.201, 0.102])
  m.gem(silver, [0, 0.042, 0.032], [0.053, 0.134, 0.078])
  for (let i = 0; i < 3; i++) {
    const a = (i * PI * 2) / 3
    m.gem(i ? ice : pearl, [0.149 * cos(a), -0.074, 0.149 * sin(a)], [0.032, 0.075, 0.03])
  }
  return m
}

export function castingEgg() {
  const m = new Sculpt()
  m.ball(0xf72995, [0, 0, 0], [0.161, 0.219, 0.161], 0, 16)
  // Two scalloped enamel bands frame a ring of five-petalled flowers.
  for (const s of sides) {
    m.patch(96, 6, (i, j) => {
      const a = (i * PI) / 48
      const y = s * (0.108 + 0.019 * Math.sin(8 * a)) + (j - 3) * 0.009
      const r = 0.165 * Math.sqrt(1 - (y / 0.219) ** 2)
      return [sin(a) * r, y, cos(a) * r, j === 0 || j === 6 ? sun : ice]
    })
    m.ring(gold, [0, 0.164 * s, 0], 0.104, 0.009, [1, 1, 1], [PI / 2, 0, 0])
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    for (let j = 0; j < 5; j++) {
      const t = (j * PI * 2) / 5
      const u = a + 0.177 * sin(t)
      m.ball(sun, [0.161 * sin(u), 0.029 * cos(t), 0.161 * cos(u)], [0.017, 0.017, 0.017], 0, 7)
    }
    m.ball(ochre, [0.171 * sin(a), 0, 0.171 * cos(a)], [0.019, 0.019, 0.019], 0, 8)
    m.gem(white, [0.164 * sin(a + PI / 8), 0, 0.164 * cos(a + PI / 8)], [0.013, 0.02, 0.013])
  }
  return m
}
