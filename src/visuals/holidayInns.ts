import {
  Batch,
  HolidaySet,
  sides,
  iron,
  snow,
  gold,
  bronze,
  clover,
  pumpkin,
  swag,
  lamp,
  beam,
} from './holidaySet'

const oak = 0x6a3325,
  stout = 0x321722,
  cream = 0xffedb0
function barrel(b: Batch, x: number, y: number, z: number, r: number) {
  b.barrel(oak, x, y, z, 0.96 * r, 2.31 * r)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.432
    b.box(
      i % 2 ? 0xab5734 : 0x9a4629,
      x + r * Math.sin(a),
      y,
      z + 0.921 * r * Math.cos(a),
      0.316 * r,
      2.24 * r,
      0.164 * r,
    )
  }
  for (let j = -1; j <= 1; j++) b.barrel(iron, x, y + j * 0.83 * r, z, 1.124 * r, 0.188 * r)
  b.disc(gold, x, y - 0.41 * r, z + 1.12 * r, 0.23 * r, 0.293 * r)
  b.disc(iron, x, y - 0.41 * r, z + 1.28 * r, 0.117 * r, 0.145 * r)
}

function candle(set: HolidaySet, x: number, y: number, z: number, h: number) {
  const b = set.solid
  b.barrel(bronze, x, y + 0.074, z, 0.44, 0.149)
  b.cone(gold, x, y + 0.288, z, 0.321, 0.38)
  b.barrel(bronze, x, y + h * 0.39, z, 0.119, h * 0.65)
  b.ball(gold, x, y + 0.56 * h, z, 0.194, 0.258, 0.194)
  b.barrel(gold, x, y + 0.722 * h, z, 0.39, 0.131)
  b.barrel(cream, x, y + 0.85 * h, z, 0.244, h * 0.287)
  b.cone(0xff852a, x, y + h + 0.27, z, 0.187, 0.532, -0.154)
  set.light(x, y + h + 0.213, z + 0.14, 0.151, 0xffd438, 17)
}

export function tavern(set: HolidaySet) {
  const b = set.solid,
    rand = set.random
  const green = 0x278d53
  // A round picture window surrounded by thick beams and bottle-lined cabinets.
  b.box(stout, 0, -11, -13.4, 60, 19, 2)
  b.box(stout, 0, 14, -13.4, 60, 13, 2)
  for (const y of [9.06, 14.96, 19.72]) {
    b.box(oak, 0, y, -10.121, 52, 0.742, 1.751)
    b.box(bronze, 0, y - 0.284, -9.226, 52, 0.084, 0.117)
    for (let i = -12; i <= 12; i++) {
      b.disc(gold, i * 1.793, y + 0.112, -9.166, 0.096, 0.162)
    }
  }
  // A second gallery of casks above the bar.
  for (let j = -4; j <= 4; j++) {
    const xx = 5.651 * j
    b.box(0x342129, xx, 11.916, -11, 4.895, 5, 1.372)
    b.disc(oak, xx, 11.861, -9.681, 2.143, 1.342)
    b.ring(iron, xx, 11.861, -8.882, 2.073, 0.187)
    b.ring(bronze, xx, 11.861, -8.719, 1.674, 0.091)
    clover(b, xx, 11.972, -8.594, 1.361, gold)
    b.disc(iron, xx, 10.511, -8.649, 0.164, 0.381)
  }
  b.ring(stout, 0, 3, -12.89, 5.71, 0.942)
  b.ring(gold, 0, 3, -11.93, 4.96, 0.127)
  b.ring(green, 0, 3, -11.93, 4.73, 0.114)
  for (let j = 0; j < 6; j++) b.box(oak, 0, 3, -12.09, 0.159, 9.48, 0.31, (j * Math.PI) / 6)
  b.disc(0x17432c, 0, 3.98, -11.89, 1.878, 0.33)
  b.ring(gold, 0, 3.98, -11.63, 1.79, 0.114)
  clover(b, 0, 3.98, -11.52, 1.45, gold)
  clover(b, 0, 3.98, -11.37, 1.21, 0x4aba4c)
  for (const s of sides) {
    b.box(stout, s * 17, 1, -12.1, 24, 16, 1.74)
    for (let k = 0; k < 4; k++) {
      const x = s * (5.34 + k * 5.69)
      b.box(oak, x, 3, -10.12, 0.88, 21, 1.37)
      for (const h of [1.46, 5.87, 8.14]) b.box(bronze, x, h, -10, 0.996, 0.24, 1.52)
      beam(b, oak, x, 5.21, x - s * 3.43, 8.43, -10, 0.61, 1.01)
      if (k === 3) continue
      const mid = x + s * 2.82
      b.box(0x3d1a21, mid, 2.04, -10.97, 5.12, 8.5, 0.64)
      b.box(0x1c573b, mid, 6.1, -10.38, 4.55, 1.62, 0.486)
      for (const side of sides) {
        b.box(0xc48238, mid, 6.12 + side * 0.817, -10.238, 4.618, 0.147, 0.372)
        b.box(0xc48238, mid + side * 2.23, 6.129, -10.238, 0.131, 1.671, 0.372)
        b.box(gold, mid + side * 1.49, 6.11, -10.06, 0.427, 0.427, 0.179, 0.785)
      }
      clover(b, mid, 6.14, -9.97, 0.719, gold)
      for (let j = 0; j < 3; j++) {
        const y = -0.84 + 2.07 * j
        b.box(oak, mid, y, -10.28, 5.39, 0.254, 1.614)
        b.box(bronze, mid, y, -9.436, 5.39, 0.082, 0.111)
        for (let i = -3; i <= 3; i++) {
          if (rand() < 0.18) continue
          const xx = mid + i * 0.626,
            h = 0.48 + rand() * 0.502,
            c = [green, 0x208f8d, 0xba532b, 0x6e3c7b][Math.floor(rand() * 4)]
          b.barrel(c, xx, y + 0.12 + 0.5 * h, -9.85, 0.215, h)
          b.barrel(c, xx, y + 0.31 + h, -9.85, 0.111, 0.393)
          b.barrel(cream, xx, y + 0.549 + h, -9.85, 0.107, 0.078)
          b.barrel(rand() > 0.54 ? gold : 0xffede0, xx, y + 0.18 + h * 0.42, -9.85, 0.222, 0.284)
        }
      }
    }
    for (const xx of [4.16, 10.38, 15.73]) {
      const x = xx * s
      b.barrel(bronze, x, 6.29, -7.87, 0.041, 3.84)
      lamp(set, x, 3.88, -7.86, 1.29, 0xffbb3d)
    }
    swag(set, 5.63 * s, 7.91, -8.21, 11.23, 1.73, [gold, 0x61ef79, cream])
    for (let j = 0; j < 3; j++) {
      const x = (6.38 + j * 6.12) * s
      barrel(b, x, -0.2, -6.72, 1.13)
      barrel(b, x + s * 2.74, -0.38, -6.82, 0.977)
      if (j !== 0) barrel(b, x + s * 1.38, 1.94, -6.93, 0.862)
      candle(set, x + s * 1.28, -1.63, -5.22, 2.19 + rand() * 1.43)
      // Foaming tankards on the bar.
      const xx = x - 1.75 * s
      b.ring(gold, xx + 0.54 * s, -0.91, -5.1, 0.408, 0.104)
      b.barrel(0xe46d16, xx, -0.907, -5.15, 0.546, 1.44)
      for (const y of [-1.49, -0.26]) b.barrel(gold, xx, y, -5.15, 0.562, 0.141)
      for (let k = 0; k < 8; k++)
        b.ball(cream, xx + rand() * 0.88 - 0.44, -0.28 + rand() * 0.4, -5.39 + rand() * 0.34, 0.269)
    }
  }
  b.box(oak, 0, -2.48, -6.94, 57, 1.75, 6.25)
  b.box(stout, 0, -9.84, -7.183, 57, 13.89, 6.251)
  for (let i = -17; i <= 17; i++) b.box(oak, i * 1.557, -8.14, -4.165, 1.421, 9.443, 0.277)
  b.box(bronze, 0, -5.35, -3.813, 57, 0.184, 0.169)
  b.box(bronze, 0, -1.67, -3.82, 57, 0.17, 0.118)
  b.ball(iron, 0, -0.46, -7.14, 2.13, 1.32, 1.62)
  b.barrel(gold, 0, 0.19, -7.14, 1.79, 0.24)
  for (const s of sides) b.ring(bronze, s * 2.121, -0.231, -7.19, 0.414, 0.117)
  clover(b, 0, -0.407, -5.432, 0.504, 0x267d48)
  b.ball(0xffbc17, 0, 0.338, -7.14, 1.68, 0.646, 1.34)
  for (let i = 0; i < 63; i++) {
    const x = (rand() - 0.5) * 3.23,
      y = 0.44 + 0.62 * (1 - x * x * 0.381) * rand()
    b.barrel(i % 2 ? gold : 0xfba50b, x, y, -6.96 + rand() * 0.98, 0.211, 0.106, rand() * 2.71)
  }
  for (let i = 0; i < 7; i++) {
    const coin = new Batch()
    coin.disc(gold, 0, 0, 0, 0.186, 0.069)
    coin.disc(bronze, 0, 0, 0.04, 0.12, 0.024)
    const m = set.object(coin, (i - 3) * 0.42, 0, -6.4)
    set.motion.push((t) => {
      const age = (t * 0.66 + i * 0.457) % 1
      m.position.y = 0.57 + age * (1 - age) * (6.19 + 2.2 * Math.sin(i))
      m.rotation.y = age * 11
    })
  }
}

function orchard(set: HolidaySet, x: number, y: number, z: number, r: number) {
  const b = set.solid,
    rand = set.random
  b.barrel(stout, x, y + r * 1.24, z, r * 0.273, r * 2.6)
  for (let i = -1; i <= 1; i++) b.barrel(oak, x + i * 0.74 * r, y + 2 * r, z, 0.183 * r, 1.82 * r, -i * 0.84)
  for (let i = 0; i < 24; i++) {
    const a = rand() * 6.28,
      d = rand() * 1.94 * r
    b.ball(
      [0xfcb425, 0xe85c1d, 0xbe342b, 0xfb8138][i % 4],
      x + d * Math.cos(a),
      y + 3.12 * r + 0.67 * d * Math.sin(a),
      z + rand() * r,
      r * (0.61 + rand() * 0.56),
      r * 0.785,
      r * 0.698,
    )
  }
}

export function feast(set: HolidaySet) {
  const b = set.solid,
    rand = set.random
  // A fall farmstead in the distance.
  for (const s of sides) {
    for (let j = 0; j < 4; j++) orchard(set, (9.47 + j * 5.27) * s, -4, -12.75 - j, 2.38 + rand())
    const x = s * 5.36
    b.box(0xb63e28, x, -1.16, -16, 4.48, 4.28, 3.21)
    b.box(0xb63e28, x, 0.86, -16, 3.19, 3.19, 3, 0.785)
    for (const q of sides) {
      beam(b, stout, x, 3.25, x + q * 2.59, 0.709, -15.87, 0.45, 4.51)
      b.box(cream, x + q * 2.02, -1.14, -14.21, 0.179, 4.11, 0.269)
    }
    b.disc(cream, x, 1.21, -14.121, 0.51, 0.27)
    b.disc(stout, x, 1.21, -13.966, 0.389, 0.146)
  }
  b.cone(0xffdaa4, 1.35, 0.34, -17.52, 2.04, 10.71)
  b.cone(stout, 1.35, 4.21, -17.55, 1.38, 2.77)
  const blades = new Batch()
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2
    blades.box(oak, Math.sin(a) * 1.69, Math.cos(a) * 1.69, 0, 0.163, 3.44, 0.184, -a)
    blades.box(
      cream,
      Math.sin(a) * 2.3 + 0.372 * Math.cos(a),
      Math.cos(a) * 2.3 - 0.372 * Math.sin(a),
      0,
      0.64,
      2.29,
      0.084,
      -a,
    )
  }
  blades.disc(bronze, 0, 0, 0.149, 0.339, 0.19)
  const mill = set.object(blades, 1.35, 3.22, -16.07)
  set.motion.push((t) => (mill.rotation.z = 0.37 + t * 0.214))
  // Candlesticks flank a towering lattice pie.
  b.box(oak, 0, -9.7, -8.5, 61, 14.93, 8.59)
  b.box(0xc84224, 0, -2.42, -8.48, 61, 0.379, 8.72)
  for (let k = -28; k <= 28; k++) {
    if (k % 2 === 0) b.box(cream, k, -2.22, -8.43, 1, 0.04, 8.74)
    b.box(gold, k, -2.59, -4.02, 0.726, 0.726, 0.112, 0.785)
  }
  b.barrel(cream, 0, -2.12, -7.29, 3.13, 0.237)
  b.barrel(bronze, 0, -1.59, -7.29, 2.588, 0.947)
  b.barrel(0x9e2f36, 0, -1, -7.29, 2.84, 0.29)
  for (let i = -4; i <= 4; i++)
    for (const q of sides) {
      const z = i * 0.594,
        r = Math.sqrt(2.8 ** 2 - z * z)
      if (q === 1) b.box(0xffb443, 0, -0.807, -7.29 + z, r * 2, 0.157, 0.235)
      else b.box(0xe58833, z, -0.868, -7.29, 0.297, 0.316, r * 2)
    }
  for (let j = 0; j < 31; j++) {
    const a = (j * 2 * Math.PI) / 31
    b.ball(0xffaf42, 2.79 * Math.cos(a), -0.847, -7.29 + 2.79 * Math.sin(a), 0.361, 0.285, 0.361)
  }
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (3.651 + j * 6.63)
      for (let i = -1; i <= 1; i++) candle(set, x + i * 0.786, -2.18, -9.61, i === 0 ? 5.173 : 3.994)
      pumpkin(b, x + s * 2.31, -0.449, -7.88, 1.693)
      pumpkin(b, x + s * 4.97, -1.125, -7.14, 1.179)
      for (let k = 0; k < 5; k++) {
        const xx = x + s * (1.19 + rand() * 4.38),
          y = -1.224 + rand() * 0.327
        b.ball(k % 2 === 0 ? 0xcc1331 : 0x87a825, xx, y, -5.31, 0.556)
        b.barrel(oak, xx, y + 0.51, -5.37, 0.063, 0.37, 0.274)
        b.cone(0x6c942f, xx + 0.206, y + 0.609, -5.44, 0.179, 0.535, -1.104)
      }
      for (let k = 0; k < 19; k++) {
        b.ball(
          k % 2 ? 0x891a59 : 0x542453,
          x + rand() * 1.77 - 0.88,
          -1.61 + rand() * 0.793,
          -5.53 + rand() * 0.68,
          0.276,
        )
      }
    }
    for (let j = 0; j < 3; j++)
      swag(set, s * (5.026 + j * 10.052), 7.51, -8.27, 10.052, 1.599, [0xf97717, cream, gold])
    b.barrel(stout, s * 10.056, 4.866, -8.42, 0.114, 6.184)
    for (let i = 0; i < 3; i++) {
      const z = -5.376 + i * 0.379
      b.barrel(cream, 4.23 * s, -1.663 + i * 0.154, z, 1.786 - i * 0.272, 0.248)
      b.barrel(bronze, 4.23 * s, -1.744 + i * 0.154, z, 1.844 - i * 0.26, 0.069)
    }
    for (let j = 0; j < 9; j++) {
      const x = 1.121 + j * 0.962
      b.cone(
        j % 2 === 0 ? 0xc73826 : 0xffbe27,
        s * x,
        5.323 + 0.063 * (x - 5.047) ** 2,
        -8.22,
        0.364,
        0.946,
        Math.PI,
      )
    }
  }
  // Steam rising from the freshly baked pie.
  for (let i = 0; i < 5; i++) {
    const cloud = new Batch()
    for (let k = 0; k < 4; k++)
      cloud.ball(snow, Math.sin(k * 1.57) * 0.241, k * 0.253, 0, 0.129, 0.258, 0.121)
    const m = set.object(cloud, 0, 0, -7.11)
    set.motion.push((t) => {
      const age = (t * 0.383 + i * 0.648) % 1
      m.position.set((i - 2) * 0.56 + 0.17 * Math.sin(t + i), age * 1.872 - 0.67, -7.34)
      m.scale.setScalar(0.66 * Math.sin(Math.PI * age))
    })
  }
}
