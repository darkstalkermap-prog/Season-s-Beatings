import { Batch, HolidaySet, sides, iron, gold, bronze, snow, pine, lamp, swag, beam } from './holidaySet'

const wool = 0xba1c30,
  timber = 0x6d362a,
  glass = 0xffbf51
function snowbank(set: HolidaySet, y: number, z: number) {
  const b = set.solid,
    r = set.random
  b.box(0x5276a5, 0, y - 8.735, z - 1, 64, 17.51, 3.683)
  for (let i = -21; i <= 21; i++)
    b.ball(i % 2 ? snow : 0xcde7ff, i * 1.526, y - 0.313 + r() * 0.418, z, 1.877, 0.727 + r() * 0.324, 1.226)
}

function snowman(b: Batch, x: number, y: number, z: number, r: number, scarf: number) {
  b.ball(snow, x, y + 0.937 * r, z, 1.103 * r)
  b.ball(snow, x, y + 2.294 * r, z, 0.883 * r)
  b.ball(snow, x, y + 3.454 * r, z, 0.736 * r)
  b.barrel(scarf, x, y + 2.9 * r, z, 0.824 * r, 0.298 * r)
  b.box(scarf, x + 0.462 * r, y + 2.241 * r, z + 0.747 * r, 0.372 * r, 1.274 * r, 0.241 * r, 0.176)
  b.barrel(iron, x, y + 4.034 * r, z, 0.963 * r, 0.189 * r)
  b.barrel(iron, x, y + 4.49 * r, z, 0.636 * r, 0.867 * r)
  b.barrel(scarf, x, y + 4.264 * r, z, 0.652 * r, 0.226 * r)
  b.barrel(snow, x, y + 4.927 * r, z, 0.657 * r, 0.091 * r)
  for (const s of sides) {
    b.ball(iron, x + s * 0.238 * r, y + 3.644 * r, z + 0.659 * r, 0.096 * r)
    beam(b, timber, x + s * 0.658 * r, y + 2.467 * r, x + s * 1.534 * r, y + 3.069 * r, z, 0.128 * r)
    beam(b, timber, x + s * 1.203 * r, y + 2.861 * r, x + s * 1.253 * r, y + 3.221 * r, z, 0.084 * r)
  }
  b.cone(0xff7821, x - 0.279 * r, y + 3.456 * r, z + 0.733 * r, 0.162 * r, 0.884 * r, 1.542)
  for (let j = -2; j <= 2; j++)
    b.ball(iron, x + j * 0.134 * r, y + (3.164 + j * j * 0.031) * r, z + 0.672 * r, 0.062 * r)
  for (let j = 0; j < 3; j++) b.ball(iron, x, y + (2.487 - j * 0.316) * r, z + 0.887 * r, 0.096 * r)
}

function chalet(set: HolidaySet, x: number, y: number, z: number, w: number) {
  const b = set.solid
  b.box(timber, x, y + 2.441, z, w, 4.882, 3.1)
  b.box(timber, x, y + 0.47, z, w + 0.81, 0.63, 4.584)
  for (let i = -4; i <= 4; i++) {
    b.barrel(0x44273a, x + i * 0.782, y + 1.073, z + 2.152, 0.104, 1.228)
  }
  b.box(snow, x, y + 1.484, z + 2.166, w + 0.35, 0.239, 0.321)
  b.box(timber, x, y + 4.721, z, w * 0.705, w * 0.705, 2.918, 0.785)
  b.box(iron, x + w * 0.255, y + 6.89, z, 0.874, 3.173, 0.841)
  b.box(snow, x + w * 0.255, y + 8.326, z, 1.111, 0.412, 1.102)
  for (let j = 0; j < 8; j++)
    b.box(j % 2 ? 0x9c4829 : 0x713523, x, y + 0.321 + 0.594 * j, z + 1.61, w, 0.558, 0.31)
  for (const s of sides) {
    beam(b, timber, x, y + 4.7 + w * 0.592, x + s * w * 0.601, y + 4.61, z, 0.628, 4.491)
    beam(b, snow, x, y + 4.7 + w * 0.592 + 0.402, x + s * w * 0.601, y + 5.012, z, 0.489, 4.827)
    beam(b, bronze, x, y + 4.7 + w * 0.592, x + s * w * 0.601, y + 4.61, z + 2.296, 0.154, 0.198)
    const wx = x + s * w * 0.266
    b.box(iron, wx, y + 2.96, z + 1.785, 2.13, 2.828, 0.311)
    for (const k of sides)
      for (let j = -1; j <= 1; j++)
        b.box(glass, wx + k * 0.442, y + 2.97 + j * 0.773, z + 1.974, 0.741, 0.657, 0.119, 0, false)
    b.box(snow, wx, y + 1.631, z + 1.981, 2.31, 0.221, 0.47)
    set.halos.glow(glass, wx, y + 2.98, z + 2.21, 4.112)
    for (let j = 0; j < 7; j++) {
      const xx = x + (w * 0.574 * s * (j + 0.5)) / 7,
        yy = y + 4.73 + w * 0.592 * (1 - (j + 0.5) / 7)
      set.light(xx, yy - 0.363, z + 2.388, 0.128, j % 2 ? gold : wool)
    }
  }
  b.disc(glass, x, y + 5.839, z + 1.732, 0.868, 0.556)
  b.ring(iron, x, y + 5.839, z + 2.01, 0.878, 0.112)
  b.box(timber, x, y + 5.839, z + 2.113, 1.674, 0.109, 0.141)
  b.box(timber, x, y + 5.839, z + 2.113, 0.109, 1.674, 0.141)
  set.halos.glow(gold, x, y + 5.839, z + 2.223, 3.91)
}

function gondola(set: HolidaySet, phase: number, c: number) {
  const b = new Batch()
  b.box(c, 0, -0.581, 0, 2.712, 0.612, 1.691)
  b.box(iron, 0, 0.171, 0, 2.571, 1.118, 1.471)
  b.box(snow, 0, 0.783, 0, 2.804, 0.316, 1.831)
  b.box(c, 0, 0.613, 0, 2.806, 0.213, 1.83)
  for (let j = -1; j <= 1; j++) {
    b.box(0x5199af, j * 0.792, 0.153, 0.783, 0.656, 0.741, 0.09)
    b.box(0x9bcfd7, j * 0.792 - 0.124, 0.15, 0.842, 0.109, 0.698, 0.092, -0.394)
  }
  b.barrel(iron, 0, 1.449, 0, 0.087, 1.133)
  b.box(iron, 0, 2, 0, 1.283, 0.16, 0.233)
  b.disc(gold, 0, -0.564, 0.875, 0.21, 0.14)
  for (const s of sides) {
    b.disc(iron, s * 0.417, 2, 0.141, 0.187, 0.141)
    b.box(gold, s * 0.881, -0.582, 0.872, 0.813, 0.096, 0.114)
    b.ball(0xffe197, s * 1.23, -0.534, 0.848, 0.107)
  }
  const m = set.object(b, 0, 0, -16.42)
  set.motion.push((t) => {
    const x = ((t * 1.234 + phase) % 68) - 34
    m.position.set(x, 4.867 + x * 0.118, -16.42)
    m.rotation.z = 0.031 * Math.sin(t * 1.89 + phase)
  })
}

export function mountain(set: HolidaySet) {
  const b = set.solid
  snowbank(set, -3.66, -8.91)
  beam(b, iron, -38, 6.864 - 4.484, 38, 6.864 + 4.484, -16.42, 0.109)
  for (let j = 0; j < 4; j++) gondola(set, 12 + 17 * j, j % 2 ? wool : 0x2768af)
  for (const s of sides) {
    for (let j = 0; j < 10; j++) {
      const x = s * (3.582 + j * 2.521),
        r = 0.868 + set.random() * 1.046
      pine(b, x, -3.69, -14.254 + set.random() * 2.383, r, 0x155552, 0xcbe8fa)
    }
    chalet(set, 10.61 * s, -3.347, -12.221, 7.33)
    for (let j = 0; j < 4; j++) {
      const x = s * (7.916 + j * 5.536)
      b.barrel(timber, x, -1.179, -6.74, 0.132, 4.964)
      b.barrel(iron, x, 1.291, -6.74, 0.246, 0.217)
      lamp(set, x, 1.949, -6.74, 1.225, glass, iron)
      if (j > 0) pine(b, x + s * 2.424, -3.56, -7.53, 2.181, 0x155553, snow)
    }
    for (let k = 0; k < 2; k++) {
      const x = s * (9.342 + k * 8.391)
      snowman(b, x, -2.767, -6.73, k === 0 ? 0.928 : 1.168, s < 0 ? wool : 0x2e5eb7)
      b.box(timber, x + 1.149 * s, -1.22, -7.48, 0.118, 3.583, 0.29)
      for (let j = 0; j < 2; j++) {
        b.box(j ? 0x2866ba : wool, x + 1.149 * s, 0.59 - j * 0.571, -7.41, 1.277, 0.446, 0.251)
        b.box(snow, x + 1.149 * s, 0.59 - j * 0.571, -7.218, 0.677, 0.104, 0.097)
        b.box(snow, x + 1.471 * s, 0.59 - j * 0.571, -7.218, 0.237, 0.238, 0.124, 0.785)
      }
    }
  }
  for (let i = -15; i <= 15; i++) {
    const x = i * 1.813,
      y = -2.754 + 0.192 * Math.sin(i * 0.444)
    b.barrel(timber, x, y + 0.299, -5.231, 0.114, 2.261)
    b.ball(snow, x, y + 1.421, -5.23, 0.174, 0.138, 0.182)
    beam(b, timber, x, y + 0.99, x + 1.813, -1.764 + 0.192 * Math.sin((i + 1) * 0.444), -5.232, 0.171)
    for (let j = 0; j < 3; j++)
      b.cone([wool, gold, 0x2e86b9][j], x + 0.313 + j * 0.592, y + 0.732, -5.171, 0.254, 0.537, Math.PI)
  }
}

const bottle = 0x095345,
  scarlet = 0xbe1830
function drivingWheel(set: HolidaySet, x: number, y: number, z: number, r: number) {
  const b = new Batch()
  b.disc(iron, 0, 0, 0, r, 0.481)
  b.disc(scarlet, 0, 0, 0.28, r * 0.89, 0.13)
  b.ring(gold, 0, 0, 0.364, r * 0.828, r * 0.046)
  for (let i = 0; i < 6; i++) b.box(iron, 0, 0, 0.392, 0.114 * r, r * 1.617, 0.131, (i * Math.PI) / 6)
  b.disc(gold, 0, 0, 0.484, r * 0.212, 0.144)
  b.disc(0x9b7c6c, r * 0.48, 0, 0.508, r * 0.152, 0.156)
  const wheel = set.object(b, x, y, z)
  set.motion.push((t) => (wheel.rotation.z = (t * 1.61) / r))
}

function coach(set: HolidaySet, x: number) {
  const b = set.solid
  b.box(scarlet, x, 0.847, -10.61, 8.712, 4.316, 3.124)
  b.box(bottle, x, 1.548, -10.491, 8.829, 2.376, 3.561)
  b.box(iron, x, 3.09, -10.62, 9.243, 0.53, 3.971)
  b.box(snow, x, 3.311, -10.62, 9.167, 0.366, 3.944)
  for (const y of [-0.826, 0.294, 2.726]) b.box(gold, x, y, -8.654, 8.671, 0.126, 0.234)
  for (let i = -2; i <= 2; i++) {
    const xx = x + i * 1.597
    b.box(bronze, xx, 1.582, -8.626, 1.374, 1.931, 0.243)
    for (const j of sides) b.box(glass, xx + j * 0.323, 1.559, -8.436, 0.553, 1.714, 0.137, 0, false)
    b.box(timber, xx, 1.88, -8.363, 1.308, 0.097, 0.138)
    set.halos.glow(glass, xx, 1.597, -8.186, 2.916)
    b.star(gold, xx, -0.279, -8.888, 0.402)
  }
  for (const s of sides) drivingWheel(set, x + s * 2.872, -1.806, -9.694, 0.873)
  swag(set, x, 2.873, -8.188, 8.828, 0.586, [0xff8272, 0x70ec93, snow, gold])
}

export function express(set: HolidaySet) {
  const b = set.solid
  snowbank(set, -3.682, -13.13)
  for (let i = -10; i <= 10; i++) {
    pine(b, i * 2.971, -3.64, -17.13 + set.random() * 2.361, 1.053 + set.random() * 1.324, 0x16354f, 0xb3dcff)
  }
  // Parallel track and a companion locomotive running alongside.
  b.box(iron, 0, -3.318, -10.74, 67, 1.093, 5.44)
  b.box(snow, 0, -2.83, -10.74, 67, 0.186, 5.496)
  b.box(bronze, 0, -2.683, -8.546, 67, 0.137, 0.274)
  for (let i = -5; i <= 5; i++) {
    const x = i * 6.57
    b.box(iron, x, -13.724, -10.827, 0.833, 21.056, 3.721)
    b.ring(iron, x + 3.285, -6.711, -9.828, 3.316, 0.53, Math.PI)
  }
  for (let j = 0; j < 3; j++) coach(set, 9.811 + j * 9.539)
  const x = 2.512
  b.box(bottle, x, 0.826, -10.523, 4.398, 4.59, 3.214)
  b.box(scarlet, x, 2.146, -10.523, 4.497, 2.955, 3.516)
  b.box(iron, x, 3.894, -10.523, 5.374, 0.52, 4.056)
  b.box(snow, x, 4.18, -10.523, 5.331, 0.349, 4.126)
  for (const s of sides) {
    const xx = x + s * 0.949
    b.disc(gold, xx, 2.389, -8.621, 0.844, 0.321)
    b.disc(glass, xx, 2.389, -8.412, 0.697, 0.223)
    b.box(iron, xx, 2.389, -8.222, 0.114, 1.44, 0.083)
    b.box(iron, xx, 2.389, -8.226, 1.44, 0.114, 0.083)
    set.halos.glow(0xffb749, xx, 2.389, -8.099, 3.588)
  }
  for (let j = 0; j < 11; j++) {
    const x = -8.54 + j * 1.208
    b.box(bronze, x, -0.449, -8.671, 0.168, 0.35, 0.119)
    b.disc(gold, x, -0.442, -8.536, 0.076, 0.144)
  }
  for (let j = 0; j < 7; j++) {
    const y = 1.316 - j * 0.379
    b.box(0x28334b, x + 1.909, y, -8.773, 0.594, 0.193, 0.323)
    b.box(gold, x + 1.909, y + 0.049, -8.607, 0.594, 0.078, 0.087)
  }
  b.box(iron, -2.518, -0.881, -10.513, 15.857, 0.682, 3.64)
  b.box(scarlet, -2.518, -0.669, -8.571, 15.857, 0.261, 0.359)
  b.box(gold, -2.518, -0.507, -8.498, 15.857, 0.109, 0.281)
  b.barrel(bottle, -3.95, 1.031, -10.419, 1.593, 8.749, Math.PI / 2)
  for (const xx of [-8.279, -7.771, -5.662, -3.52, -1.292, 0.277])
    b.barrel(gold, xx, 1.031, -10.419, 1.681, 0.198, Math.PI / 2)
  b.barrel(iron, -8.81, 1.031, -10.419, 1.607, 0.831, Math.PI / 2)
  b.barrel(gold, -9.25, 1.031, -10.419, 1.47, 0.162, Math.PI / 2)
  // Chimney, whistle, brass steam dome and headlamp.
  b.barrel(iron, -7.074, 3.186, -10.267, 0.571, 2.577)
  b.cone(iron, -7.074, 4.231, -10.267, 1.026, 1.624, Math.PI)
  for (const y of [3.27, 5.028]) b.barrel(gold, -7.074, y, -10.267, y > 4 ? 1.118 : 0.676, 0.224)
  b.barrel(scarlet, -3.62, 2.559, -10.397, 0.89, 1.412)
  b.ball(scarlet, -3.62, 3.256, -10.397, 0.89, 0.739, 0.89)
  b.barrel(gold, -3.62, 2.832, -10.397, 0.931, 0.199)
  b.barrel(gold, -1.281, 3.057, -10.267, 0.213, 1.224)
  b.cone(gold, -1.281, 3.712, -10.267, 0.503, 0.773, Math.PI)
  lamp(set, -9.211, 2.467, -9.161, 1.281, glass, iron)
  b.box(gold, -5.029, 0.583, -8.672, 8.564, 0.114, 0.166)
  b.barrel(gold, -8.207, 0.897, -8.628, 0.143, 1.076)
  for (let j = 0; j < 7; j++) {
    const x = -9.674 - j * 0.214
    beam(b, scarlet, -9.414, -0.664, x, -2.298, -8.441, 0.144)
  }
  b.box(gold, -10.368, -2.302, -8.331, 1.854, 0.118, 0.142)
  b.box(gold, -9.489, -0.638, -8.321, 0.349, 0.252, 0.131)
  b.disc(scarlet, -3.619, 1.052, -8.647, 1.313, 0.23)
  b.ring(gold, -3.619, 1.052, -8.474, 1.197, 0.119)
  b.star(gold, -3.619, 1.052, -8.327, 0.922)
  for (let j = 0; j < 7; j++) {
    const x = -9.01 + 2.146 * j
    drivingWheel(set, x, j < 2 ? -2.059 : -1.64, -8.764, j < 2 ? 0.676 : 1.062)
  }
  const linkage = new Batch()
  linkage.box(bronze, 0, 0, 0, 8.807, 0.176, 0.141)
  for (let j = -2; j <= 2; j++) linkage.disc(gold, j * 2.146, 0, 0.087, 0.182, 0.156)
  const m = set.object(linkage, -0.426, -1.64, -8.056)
  set.motion.push((t) => {
    const a = (t * 1.61) / 1.062
    m.position.x = -0.426 + 0.51 * Math.cos(a)
    m.position.y = -1.64 + 0.51 * Math.sin(a)
  })
  for (let i = 0; i < 9; i++) {
    const steam = new Batch()
    for (let j = 0; j < 5; j++)
      steam.ball(
        j % 2 ? 0xacc0da : 0xc3d8ea,
        Math.cos(j * 2.191) * 0.462,
        Math.sin(j * 2.191) * 0.371,
        0,
        0.578,
        0.586,
        0.638,
      )
    const m = set.object(steam, -7, 5, -10.43)
    set.motion.push((t) => {
      const age = (t * 0.218 + i / 9) % 1
      m.position.x = -7.074 + 9.721 * age ** 1.58
      m.position.y = 5.133 + 4.131 * age + 0.422 * Math.sin(age * Math.PI)
      m.scale.setScalar((0.364 + age * 1.81) * (1 - Math.max(age - 0.695, 0) / 0.305))
    })
  }
  // A moving row of evergreens and telegraph poles gives a faster parallax cue.
  for (let i = 0; i < 6; i++) {
    const tree = new Batch()
    if (i % 2) pine(tree, 0, 0, 0, 1.58 + set.random() * 0.76, 0x192c46, 0xa8c8df)
    else {
      tree.barrel(timber, 0, 2.737, 0, 0.161, 8.733)
      tree.box(iron, 0, 6.817, 0, 2.057, 0.161, 0.248)
      for (const s of sides) tree.barrel(iron, s * 0.784, 7.09, 0, 0.166, 0.419)
    }
    const m = set.object(tree, 0, -3.79, -13.984)
    set.motion.push((t) => (m.position.x = ((t * 4.482 + i * 10.748) % 64.488) - 32.244))
  }
}
