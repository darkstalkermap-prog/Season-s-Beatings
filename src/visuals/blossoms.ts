import { Sculpt } from './sculpt'
import {
  armature,
  eye,
  flower,
  gait,
  gemSetting,
  gleam,
  gold,
  heart,
  ink,
  leaf,
  pearl,
  petal,
  red,
  sides,
  skirt,
  wine,
} from './festivalDetails'

const { PI, sin, cos, sqrt, abs, exp, max } = Math
const rose = 0xed0048,
  ruby = 0xc40738,
  skin = 0xffab77,
  tan = 0xc67948,
  laurel = 0x064e35,
  lime = 0x9cdb32,
  grass = 0x49af33,
  blonde = 0xffb324,
  straw = 0xffde72,
  amber = 0xbd560d

/** Broad smile, arched cheekbones and a tapered jaw. All three-quarter
 * details wrap onto the same surface as the underlying complexion. */
function enchantress(m: Sculpt, nature: boolean) {
  const complexion = nature ? tan : skin
  const shadow = nature ? 0xa54d38 : 0xe16e49
  const eyebrow = nature ? 0x174126 : 0x542310
  const rouge = nature ? 0xc24238 : 0xff5b53
  const gauss = (t: number) => exp(-t * t)
  const width = (y: number) => 0.323 - 0.298 * gauss((y + 0.356) / 0.071) - 0.049 * gauss((y + 0.207) / 0.112)
  const depth = (x: number, y: number) => {
    const v = abs(x)
    const cheek = gauss((v - 0.19) / 0.091) * gauss((y + 0.043) / 0.065)
    const jaw = 0.042 * gauss((y + 0.267) / 0.081)
    const nose =
      0.087 * gauss(x / 0.054) * gauss((y + 0.067) / 0.045) +
      0.043 * gauss(x / 0.036) * gauss((y + 0.01) / 0.085)
    return (
      0.286 * sqrt(max(0, 1 - (x / width(y)) ** 2)) +
      jaw +
      0.033 * cheek +
      nose +
      0.034 * gauss((y + 0.142) / 0.061) * gauss(x / 0.155)
    )
  }
  m.ball(complexion, [0, 0.037, -0.022], [0.32, 0.316, 0.283], 0, 18)
  m.patch(52, 36, (i, j) => {
    const y = -0.325 + 0.017 * j,
      x = width(y) * (i / 26 - 1)
    const d = abs(x)
    let c = complexion
    if (y < -0.306 || d > 0.27) c = shadow
    if ((x / 0.075) ** 2 + ((y + 0.069) / 0.042) ** 2 < 1) c = nature ? 0xd67145 : 0xff916b
    if (((d - 0.186) / 0.085) ** 2 + ((y + 0.043) / 0.054) ** 2 < 1) c = nature ? 0xcc6e48 : 0xff8965
    if (d < 0.243 && d > 0.052 && abs(y - 0.036 - (d - 0.127) * 0.282) < 0.065)
      c = nature ? 0x7b412e : 0xc75742
    return [x, y, depth(x, y), c]
  })
  m.ball(complexion, [0, -0.25, 0.224], [0.143, 0.081, 0.089], 0, 14)
  for (const s of sides) {
    m.ball(complexion, [s * 0.313, -0.012, 0.022], [0.047, 0.081, 0.053], -0.14 * s)
    eye(m, s, [0.143, 0.031, 0.27], 0.092, 0.041, nature ? 0.027 : 0.031, nature ? 0x7be86f : 0xffab1a)
    for (let i = 0; i < 3; i++) {
      const x = 0.178 + 0.023 * i
      m.tuft(
        ink,
        [
          [s * x, 0.069, 0.27 - 0.019 * i, 0.009],
          [s * (x + 0.03), 0.073 + 0.007 * i, 0.247 - 0.015 * i, 0.011],
          [s * (x + 0.061), 0.109 - 0.004 * i, 0.214 - 0.019 * i, 0],
        ],
        5,
        5,
      )
    }
    m.tuft(
      eyebrow,
      [
        [s * 0.037, 0.081, 0.293, 0.007],
        [s * 0.073, 0.092, 0.297, 0.019],
        [s * 0.168, 0.141, 0.258, 0.026],
        [s * 0.224, 0.143, 0.214, 0.017],
        [s * 0.271, 0.115, 0.165, 0],
      ],
      12,
      7,
    )
    m.tuft(
      shadow,
      [
        [s * 0.019, -0.088, 0.361, 0],
        [s * 0.047, -0.076, 0.335, 0.009],
        [s * 0.069, -0.069, 0.303, 0],
      ],
      7,
      5,
    )
    m.tuft(
      shadow,
      [
        [s * 0.052, 0.004, 0.315, 0],
        [s * 0.122, -0.009, 0.297, 0.005],
        [s * 0.164, 0.001, 0.267, 0],
      ],
      6,
      5,
    )
    m.tuft(
      ink,
      [
        [s * 0.083, 0.051, 0.304, 0.004],
        [s * 0.15, 0.071, 0.281, 0.012],
        [s * 0.219, 0.076, 0.231, 0.014],
        [s * 0.264, 0.101, 0.189, 0],
      ],
      8,
      6,
    )
    m.ring(gold, [s * 0.329, -0.081, 0.071], 0.033, 0.009)
    if (nature) {
      for (let j = 0; j < 3; j++)
        m.ball(
          gleam,
          [s * (0.166 + 0.025 * j), -0.055 + 0.01 * j, 0.291 - 0.014 * j],
          [0.009, 0.008, 0.006],
          0,
          6,
        )
      gemSetting(m, [s * 0.334, -0.117, 0.091], 0.035, 0x4bff96)
    } else {
      heart(m, [s * 0.201, -0.047, 0.273], 0.036, rose, ruby)
      heart(m, [s * 0.334, -0.15, 0.107], 0.058, rose)
    }
  }
  const lip = nature ? 0x9d1635 : 0xd31232
  const w = nature ? 0.151 : 0.163
  m.patch(48, 14, (i, j) => {
    const u = i / 24 - 1,
      t = j / 14
    const x = u * w,
      y = -0.151 + 0.043 * u * u + 0.014 * u + (t - 0.5) * (nature ? 0.078 : 0.085) * (1 - u * u) ** 0.69
    const z = depth(x, y) + 0.007 + 0.014 * (1 - u * u)
    let c = pearl
    if (j === 8 || i % 6 === 0) c = 0xca9b84
    if (j === 4 || j === 11 || abs(u) > 0.79) c = 0x500d20
    if (j <= 3 || j > 11 || abs(u) > 0.94) c = j === 1 ? rouge : lip
    return [x, y, z + (j < 4 || j > 11 ? 0.008 : 0), c]
  })
  m.tuft(
    rouge,
    [
      [-0.087, -0.181, 0.322, 0],
      [-0.031, -0.188, 0.344, 0.011],
      [0.042, -0.184, 0.342, 0.008],
      [0.088, -0.16, 0.328, 0],
    ],
    10,
    6,
  )
}

function locks(m: Sculpt, nature: boolean) {
  const base = nature ? laurel : amber
  const mid = nature ? leaf : blonde
  const light = nature ? grass : straw
  m.ball(base, [0, 0.066, -0.169], [0.39, 0.41, 0.377], 0, 16)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.381,
      h = 0.043 * cos(2 * i)
    m.tuft(
      i % 2 ? light : mid,
      [
        [0.216 * sin(a), 0.268, 0.046, 0.073],
        [0.298 * sin(a), 0.418 + h, -0.084, 0.103],
        [0.372 * sin(a), 0.308 + h, -0.299, 0.106],
        [0.402 * sin(a), 0.236 + h, -0.424, 0.109],
        [0.456 * sin(a), 0.092 + h, -0.55, 0.074],
        [0.512 * sin(a), -0.134 + h, -0.678, 0],
      ],
      14,
      7,
    )
  }
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.257,
      x = sin(a),
      z = -cos(a),
      t = i * 2.197
    m.tuft(
      i % 2 ? mid : base,
      [
        [x * 0.201, 0.316, z * 0.214, 0.133],
        [x * 0.341, 0.087, z * 0.329 - 0.082, 0.131],
        [x * 0.401 + 0.053 * cos(t), -0.095, z * 0.397 - 0.167, 0.126],
        [x * 0.451, -0.263 + 0.067 * sin(t), z * 0.402 - 0.203, 0.101],
        [x * 0.528 + 0.034 * cos(t), -0.416 + 0.075 * sin(t), z * 0.446 - 0.275, 0.069],
        [x * 0.546, -0.534 + 0.101 * sin(t), z * 0.487 - 0.176, 0],
      ],
      14,
      8,
    )
  }
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const a = i * 1.87 + 0.4 * s
      const y = 0.215 - i * 0.069,
        h = 0.069 * cos(a),
        z = 0.133 - i * 0.058
      m.tuft(
        i % 3 === 1 ? light : mid,
        [
          [s * 0.265, y, z, 0.081],
          [s * 0.376, y - 0.022, z - 0.072, 0.094],
          [s * (0.436 + h), y - 0.024 + h, z - 0.204, 0.104],
          [s * 0.461, y - 0.137 - 0.022 * sin(a), z - 0.348, 0.093],
          [s * (0.523 + h), y - 0.181, z - 0.507, 0.063],
          [s * 0.506, y - 0.109 + h, z - 0.632, 0.042],
          [s * 0.457, y - 0.042 + h, z - 0.573, 0],
        ],
        16,
        8,
      )
      if (nature)
        petal(
          m,
          [s * 0.357, y - 0.143, z + 0.021],
          s * (2.26 + 0.412 * sin(a)),
          0.216,
          0.069,
          i % 2 ? grass : leaf,
          lime,
          s * 0.77,
          0.39,
        )
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.18 - 0.058 * i,
        z = 0.103 - 0.016 * i
      m.tuft(
        i % 2 ? mid : light,
        [
          [s * 0.259, y, z + 0.021, 0.032],
          [s * 0.357, y + 0.036, z + 0.036, 0.048],
          [s * (0.433 + 0.031 * cos(i)), y + 0.091, z - 0.068, 0.056],
          [s * 0.47, y - 0.045, z - 0.197, 0.043],
          [s * 0.536, y - 0.12, z - 0.301, 0.023],
          [s * 0.58, y - 0.043, z - 0.318, 0],
        ],
        14,
        6,
      )
    }
    m.tuft(
      light,
      [
        [s * 0.03, 0.24, 0.23, 0.041],
        [s * 0.15, 0.214, 0.238, 0.067],
        [s * 0.255, 0.183, 0.197, 0.08],
        [s * 0.341, 0.111, 0.127, 0.062],
        [s * 0.372, 0.041, 0.036, 0.036],
        [s * 0.328, 0.021, 0.007, 0],
      ],
      15,
      7,
    )
    m.tuft(
      mid,
      [
        [s * 0.241, 0.185, 0.157, 0.038],
        [s * 0.282, 0.057, 0.148, 0.054],
        [s * 0.257, -0.055, 0.164, 0.041],
        [s * 0.279, -0.136, 0.127, 0.027],
        [s * 0.322, -0.171, 0.094, 0.017],
        [s * 0.359, -0.155, 0.122, 0],
      ],
      14,
      7,
    )
    for (let i = 0; i < 3; i++) {
      const t = i * 0.056
      m.tuft(
        i === 1 ? light : mid,
        [
          [s * (0.052 + t), 0.237, 0.195 - t, 0.087],
          [s * (0.127 + t), 0.338, 0.142 - t, 0.102],
          [s * (0.161 + t), 0.431, 0.008 - t, 0.099],
          [s * (0.228 + t), 0.421, -0.139 - t, 0.078],
          [s * (0.306 + t), 0.366, -0.261 - t, 0.051],
          [s * (0.371 + t), 0.402, -0.301 - t, 0],
        ],
        12,
        7,
      )
    }
  }
}

function diadem(m: Sculpt, nature: boolean) {
  for (const y of [0.205, 0.244]) m.ring(gold, [0, y, 0.002], 0.319, 0.018, [1, 1, 1], [PI / 2, 0, 0])
  if (nature) {
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.325
      const at: [number, number, number] = [0.317 * sin(a), 0.257 + 0.035 * cos(a * 5), 0.348 * cos(a)]
      petal(m, at, 0.638 * cos(a * 4), 0.236, 0.066, grass, lime, a, 0.23)
      flower(m, at, i % 2 ? 0.083 : 0.114, [0xff638d, 0xffc71e, pearl, 0xee5aa8][(i + 8) % 4], a)
    }
    for (const s of sides) {
      flower(m, [s * 0.258, 0.314, 0.308], 0.145, 0xff3297, 0.53 * s)
      flower(m, [s * 0.419, 0.147, 0.158], 0.086, 0xeb388d, 0.723 * s)
      flower(m, [s * 0.463, -0.12, 0.038], 0.072, 0xff52a6, 1.12 * s)
      for (let i = 0; i < 3; i++)
        petal(
          m,
          [s * 0.326, -0.084 - i * 0.038, 0.115],
          s * (2.861 - i * 0.376),
          0.129,
          0.032,
          gold,
          gleam,
          s * 0.438,
        )
      m.tuft(gold, [
        [0, 0.164, 0.306, 0.005],
        [s * 0.101, 0.253, 0.31, 0.017],
        [s * 0.226, 0.247, 0.231, 0.014],
        [s * 0.309, 0.261, 0.163, 0],
      ])
    }
    gemSetting(m, [0, 0.191, 0.312], 0.049, 0x3bca83)
  } else {
    for (const s of sides) {
      for (let j = 0; j < 2; j++)
        m.tuft(
          gold,
          [
            [0, 0.221 + j * 0.043, 0.32, 0.024],
            [s * 0.126, 0.267 + j * 0.042, 0.314, 0.018],
            [s * 0.252, 0.217 + j * 0.037, 0.231, 0.022],
            [s * 0.33, 0.238 + j * 0.031, 0.124, 0.012],
          ],
          10,
          6,
        )
      for (let i = 0; i < 6; i++) {
        const x = 0.222 + i * 0.028,
          y = 0.247 + i * 0.015,
          z = 0.207 - 0.01 * i
        m.tuft(
          i % 2 ? pearl : 0xffe8ee,
          [
            [s * x, y, z, 0.033],
            [s * (x + 0.078), y + 0.051, z - 0.062, 0.057],
            [s * (x + 0.123), y + 0.109 + 0.018 * i, z - 0.141, 0.031],
            [s * (x + 0.246), y + 0.21 + 0.031 * i, z - 0.186, 0],
          ],
          9,
          6,
        )
      }
      for (let i = 0; i < 3; i++)
        petal(
          m,
          [s * 0.222, 0.217, 0.267],
          s * (0.768 + i * 0.311),
          0.211,
          0.034,
          gold,
          gleam,
          s * 0.716,
          0.079,
        )
      gemSetting(m, [s * 0.177, 0.247, 0.296], 0.035, rose)
    }
    heart(m, [0, 0.288, 0.352], 0.113, rose)
    for (const s of sides) {
      m.tuft(gold, [
        [s * 0.176, 0.232, 0.281, 0.012],
        [s * 0.217, 0.272, 0.256, 0.014],
        [s * 0.279, 0.37, 0.207, 0.014],
        [s * 0.366, 0.365, 0.128, 0],
      ])
    }
    for (let i = 0; i < 3; i++) {
      m.ring(
        i === 1 ? straw : blonde,
        [0.012, 0.477 - i * 0.029, -0.172],
        0.134 + i * 0.018,
        0.044,
        [1.16, 1, 1],
        [0.35, 0.225, 0.39 * i],
      )
    }
  }
}

function springHead(nature: boolean) {
  const m = new Sculpt()
  enchantress(m, nature)
  locks(m, nature)
  diadem(m, nature)
  return m
}

function springChest(nature: boolean) {
  const m = new Sculpt()
  const color = nature ? leaf : ruby,
    shade = nature ? laurel : wine
  const complexion = nature ? tan : skin
  skirt(m, color, shade, gold, nature ? 0.879 : 0.499, nature ? 0.631 : 0.482, nature ? 10 : 8)
  m.profile(color, [
    [-0.019, 0.335, 0.26, 0.61],
    [0.086, 0.294, 0.22],
    [0.228, 0.222, 0.183, 0.86],
    [0.379, 0.255, 0.196, 0.57],
    [0.522, 0.326, 0.265],
    [0.611, 0.352, 0.241],
    [0.701, 0.286, 0.204],
    [0.735, 0.147, 0.126],
  ])
  m.profile(complexion, [
    [0.552, 0.273, 0.225],
    [0.677, 0.337, 0.187],
    [0.782, 0.138, 0.12],
    [0.952, 0.137, 0.127, 0.76],
  ])
  for (const s of sides) {
    m.tuft(gold, [
      [s * 0.008, 0.117, 0.227, 0.012],
      [s * 0.164, 0.277, 0.149, 0.019],
      [s * 0.202, 0.475, 0.19, 0.017],
      [s * 0.299, 0.622, 0.107, 0.011],
    ])
    m.tuft(gold, [
      [0, 0.489, 0.281, 0.013],
      [s * 0.099, 0.581, 0.262, 0.021],
      [s * 0.254, 0.63, 0.208, 0.022],
      [s * 0.343, 0.677, 0.068, 0.015],
    ])
    m.tuft(shade, [
      [s * 0.068, 0.726, 0.179, 0.023],
      [s * 0.228, 0.746, 0.072, 0.051],
      [s * 0.285, 0.784, -0.118, 0.079],
      [0, 0.746, -0.208, 0.093],
    ])
    for (let i = 0; i < 4; i++) {
      const h = 0.706 - i * 0.016
      petal(
        m,
        [s * (0.102 + 0.039 * i), h, 0.178],
        s * (1.242 + 0.178 * i),
        0.207,
        0.056,
        nature ? grass : pearl,
        nature ? lime : 0xffecd7,
        s * 0.5,
      )
    }
    for (let i = 0; i < 3; i++) {
      petal(
        m,
        [s * (0.039 + i * 0.052), 0.117, 0.22 - i * 0.014],
        s * (2.9 - 0.252 * i),
        nature ? 0.36 : 0.187,
        0.063,
        nature ? grass : rose,
        gold,
        0.287 * s,
        0.16,
      )
    }
  }
  for (const s of sides) {
    // Gilt scrollwork over the panels, with a second layer of folded petals.
    for (let i = 0; i < 2; i++) {
      const x = 0.12 + i * 0.044
      m.tuft(
        gold,
        [
          [s * x, 0.241, 0.162, 0.006],
          [s * (x + 0.026), 0.349, 0.176, 0.016],
          [s * (x - 0.021), 0.425, 0.213, 0.012],
          [s * (x - 0.062), 0.418, 0.223, 0.009],
          [s * (x - 0.069), 0.386, 0.204, 0],
        ],
        10,
        6,
      )
    }
    for (let i = 0; i < 5; i++) {
      const a = 0.303 * i,
        x = 0.338 * sin(a)
      const l = nature ? 0.397 : 0.235
      petal(
        m,
        [s * x, 0.167, 0.227 * cos(a)],
        s * (2.92 - 0.17 * i),
        l,
        0.081,
        nature ? (i % 2 ? leaf : grass) : ruby,
        gold,
        s * a,
        -0.27,
      )
    }
  }
  m.band(gold, [0, 0.175, 0], [0.268, 0.064, 0.219])
  m.band(shade, [0, 0.766, 0], [0.161, 0.084, 0.143])
  if (nature) {
    flower(m, [0, 0.64, 0.246], 0.117, 0xff64a1)
    gemSetting(m, [0, 0.184, 0.228], 0.049, 0x42f6cb)
  } else {
    heart(m, [0, 0.644, 0.249], 0.096, rose)
    heart(m, [0, 0.173, 0.227], 0.062, red)
  }
  return m
}

function springArm(s: number, nature: boolean) {
  const { upper, lower, fist } = armature(
    s,
    nature ? tan : skin,
    nature ? laurel : ruby,
    nature ? leaf : rose,
    gold,
    0.919,
  )
  upper.profile(nature ? laurel : ruby, [
    [-0.311, 0.042, 0.041],
    [-0.237, 0.134, 0.137],
    [-0.115, 0.182, 0.177],
    [0.121, 0.204, 0.194],
    [0.214, 0.188, 0.18],
  ])
  upper.band(gold, [0, 0.207, 0], [0.201, 0.042, 0.19])
  upper.band(gold, [0, 0.628, 0], [0.132, 0.056, 0.135])
  for (let i = 0; i < 9; i++) {
    const a = (i * PI * 2) / 9,
      x = sin(a),
      z = cos(a)
    upper.tuft(
      nature ? (i % 2 ? grass : leaf) : pearl,
      [
        [x * 0.162, 0.193, z * 0.154, 0.036],
        [x * 0.19, 0.289, z * 0.189, 0.049],
        [x * 0.215, 0.396, z * 0.193, 0.027],
        [x * 0.222, 0.526, z * 0.206, 0],
      ],
      7,
      5,
    )
    lower.gem(nature ? lime : gleam, [0.122 * x, 0.548, 0.123 * z], [0.019, 0.14, 0.021])
    upper.tuft(
      nature ? leaf : gold,
      [
        [x * 0.073, -0.246, z * 0.071, 0.033],
        [x * 0.154, -0.126, z * 0.134, 0.038],
        [x * 0.203, 0.068, z * 0.192, 0.019],
        [x * 0.217, 0.213, z * 0.208, 0],
      ],
      7,
      5,
    )
  }
  return { upper, lower, fist }
}

export const cupidHead = () => springHead(false)
export const cupidChest = () => springChest(false)
export const cupidArm = (s: number) => springArm(s, false)
export const cupidLeg = () => gait(wine, ruby, gold, 0.98)
export const natureHead = () => springHead(true)
export const natureChest = () => springChest(true)
export const natureArm = (s: number) => springArm(s, true)
export const natureLeg = () => gait(laurel, leaf, gold, 0.959)

/** Pivot at the shoulder blade. Two rows of overlapping primaries and
 * coverts make each wing readable even on a crowded stage. */
export function doveWing() {
  const m = new Sculpt()
  m.tuft(
    pearl,
    [
      [0, 0, 0, 0.114],
      [0.265, 0.161, -0.149, 0.142],
      [0.488, 0.621, -0.321, 0.119],
      [0.609, 1.04, -0.455, 0.051],
      [0.705, 1.25, -0.529, 0],
    ],
    19,
    9,
  )
  for (let i = 0; i < 10; i++) {
    const t = i / 9
    const x = 0.166 + 0.382 * t,
      y = 0.144 + 0.846 * t,
      z = -0.106 - 0.328 * t
    const q = 0.857 * sin(0.177 + 2.689 * t)
    m.tuft(
      i % 2 ? pearl : 0xffebf3,
      [
        [x, y, z, 0.065],
        [x + 0.149, y - 0.008 + 0.124 * t, z - 0.081, 0.097],
        [x + 0.129 + 0.563 * q, y - 0.126 + 0.287 * t, z - 0.231, 0.084],
        [x + 0.165 + 0.792 * q, y - 0.193 + 0.44 * t, z - 0.308, 0.048],
        [x + 0.163 + 0.941 * q, y - 0.234 + 0.55 * t, z - 0.344, 0],
      ],
      13,
      7,
    )
    m.tuft(
      0xfffbfb,
      [
        [x - 0.031, y - 0.011, z + 0.036, 0.036],
        [x + 0.126, y + 0.04, z + 0.014, 0.076],
        [x + 0.206 + 0.23 * q, y + 0.115 * t, z - 0.018, 0.054],
        [x + 0.241 + 0.48 * q, y + 0.149 * t, z - 0.145, 0],
      ],
      9,
      6,
    )
  }
  return m
}

export function roseBow() {
  const m = new Sculpt()
  for (const s of sides) {
    m.tuft(
      gold,
      [
        [0, 0, 0, 0.052],
        [0.094, s * 0.233, 0, 0.041],
        [0.065, s * 0.453, 0, 0.054],
        [-0.088, s * 0.623, 0, 0.028],
        [-0.165, s * 0.717, 0, 0.018],
        [-0.122, s * 0.795, 0, 0],
      ],
      18,
      9,
    )
    m.tuft(
      rose,
      [
        [0.024, s * 0.041, 0.037, 0.023],
        [0.113, s * 0.242, 0.029, 0.032],
        [0.068, s * 0.457, 0.029, 0.043],
        [-0.124, s * 0.66, 0, 0],
      ],
      12,
      7,
    )
    m.tuft(
      pearl,
      [
        [-0.151, s * 0.729, 0, 0.006],
        [-0.16, s * 0.331, 0, 0.006],
        [-0.155, 0, 0, 0.006],
      ],
      5,
      5,
    )
    heart(m, [0.083, s * 0.411, 0.058], 0.071, rose)
  }
  return m
}

export function blossom() {
  const m = new Sculpt()
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4
    petal(m, [0, 0, 0], a, 0.251, 0.06, grass, lime, 0, -0.08)
  }
  flower(m, [0, 0, 0.055], 0.166, 0xfe5190)
  m.ball(lime, [0, 0, 0], [0.071, 0.086, 0.079], 0, 10)
  return m
}
