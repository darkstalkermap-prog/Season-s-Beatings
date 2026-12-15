import { Batch, HolidaySet, sides, gold, snow, heart, blossom, beam } from './holidaySet'

const pink = 0xf5236a,
  ivory = 0xffecdd,
  crimson = 0xb21957
function roseVine(set: HolidaySet, x: number, y: number, z: number, span: number, depth: number) {
  const b = set.solid,
    n = 19
  const sag = (f: number) => depth * (f * f * 4 - 1) + y
  for (let k = 0; k < n; k++) {
    const f = k / (n - 1) - 0.5,
      xx = x + span * f,
      yy = sag(f)
    if (k < n - 1) beam(b, 0x368146, xx, yy, xx + span / (n - 1), sag(f + 1 / (n - 1)), z, 0.125)
    b.cone(0x298259, xx, yy - 0.151, z + 0.016, 0.151, 0.568, 2.36 * Math.sin(k * 1.27))
    if (k % 2 === 0) blossom(b, xx, yy, z + 0.171, k % 3 === 0 ? 0.45 : 0.315, k % 3 === 0 ? pink : 0xff8b9a)
  }
}

function marble(set: HolidaySet, x: number, y: number, z: number, r: number, h: number) {
  const b = set.solid
  b.barrel(ivory, x, y + h * 0.5, z, r, h)
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.413
    b.barrel(
      0xf6bbca,
      x + 0.884 * r * Math.sin(a),
      y + h * 0.5,
      z + 0.89 * r * Math.cos(a),
      r * 0.17,
      h * 0.92,
    )
  }
  for (const s of sides) {
    const yy = y + 0.5 * h + s * (h * 0.5 - 0.274)
    b.barrel(gold, x, yy - 0.26 * s, z, 1.145 * r, 0.216)
    b.box(ivory, x, yy, z, r * 2.663, 0.312, r * 2.662)
    b.box(gold, x, yy + 0.188 * s, z, r * 2.73, 0.101, r * 2.73)
    b.barrel(gold, x, yy - s * 0.632, z, 1.036 * r, 0.087)
  }
  for (let i = 0; i < 29; i++) {
    const a = i * 0.442,
      xx = x + r * 1.13 * Math.sin(a),
      zz = z + r * 1.13 * Math.cos(a),
      yy = y + 0.683 + (i * (h - 1.5)) / 28
    b.ball(0x277364, xx, yy, zz, 0.219 * r, 0.354 * r, 0.251 * r)
    if (i % 3 === 0) blossom(b, xx, yy, zz + 0.169, 0.41 * r, pink)
  }
}

function wings(b: Batch) {
  for (const s of sides)
    for (let j = 0; j < 6; j++) {
      const x = s * (3.2 - j * 0.311),
        y = 1.77 - j * 0.475
      const length = 2.78 - 0.231 * j
      b.box(j % 2 ? 0xffdddd : ivory, x, y, 0, length, 0.491, 0.381, s * 0.39)
      b.disc(snow, x + length * 0.461 * s, y + length * 0.19, 0.012, 0.246, 0.399)
      b.box(gold, x, y - 0.179, 0.15, length, 0.069, 0.155, s * 0.39)
    }
}

export function palace(set: HolidaySet) {
  const b = set.solid,
    rand = set.random
  // Rose colonnade and gateways to the palace.
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = s * (7.26 + 6.32 * j)
      const z = -11 + Math.min(2, j) * 1.84
      marble(set, x, -3.78, z, 1.024, 12.81)
      b.box(crimson, x, -3.84, z, 5.28, 0.421, 5.73)
      b.barrel(gold, x, 9.34, z, 1.13, 0.641)
      b.cone(crimson, x, 11.21, z, 1.76, 3.49)
      b.barrel(gold, x, 9.631, z, 1.78, 0.163)
      b.ball(gold, x, 13.21, z, 0.351)
      heart(b, x, 8.25, z + 1.632, 0.744, pink)
      if (j > 2) continue
      const cx = x + s * 3.154
      b.ring(ivory, cx, 5.14, z - 0.7, 3.18, 0.618, Math.PI)
      b.ring(gold, cx, 5.14, z - 0.092, 3.28, 0.115, Math.PI)
      b.box(0xf29baa, cx, -3.96, z - 0.56, 6.4, 0.687, 2.34)
      roseVine(set, cx, 6.3, z + 0.91, 6.31, 2.67)
      heart(b, cx, 2.39, z + 0.87, 0.876, gold)
      heart(b, cx, 2.44, z + 1.067, 0.671, pink)
      b.barrel(gold, cx, 3.194, z + 0.91, 0.071, 1.41)
    }
    roseVine(set, s * 3.586, 8.321, -10.314, 7.36, 1.749)
    for (let i = 0; i < 14; i++) {
      const xx = (5.09 + rand() * 21) * s
      b.ball(
        i % 2 ? 0xff9fbe : ivory,
        xx,
        -3.65 + rand() * 0.976,
        -6.49 - rand() * 1.349,
        1.856,
        1.291,
        1.837,
      )
    }
    for (let j = 0; j < 8; j++) {
      const x = (3.31 + j * 2.57) * s
      const z = -5.33 - rand() * 0.48
      b.barrel(0xffe0e5, x, -2.93, z, 0.233, 2.31)
      b.barrel(gold, x, -1.871, z, 0.341, 0.159)
      b.ball(ivory, x, -1.496, z, 0.32)
      heart(b, x, -1.19, z + 0.21, 0.42, pink)
      set.halos.glow(0xff84aa, x, -1.169, z + 0.665, 1.691)
    }
  }
  for (const y of [-1.938, -3.462]) b.box(gold, 0, y, -5.46, 48, 0.171, 0.32)
  // Floating winged heart, with a halo of pearl lights.
  const emblem = new Batch()
  wings(emblem)
  heart(emblem, 0, 0, 0.28, 2.324, crimson)
  heart(emblem, 0, 0.054, 0.67, 2.223, gold)
  heart(emblem, 0, 0.147, 1.02, 1.966, pink)
  heart(emblem, 0, 0.231, 1.381, 1.531, 0xeb175b)
  emblem.ring(gold, 0, 0, -0.23, 3.38, 0.096)
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14
    emblem.ball(ivory, 3.38 * Math.cos(a), 3.38 * Math.sin(a), -0.21, 0.147)
  }
  const m = set.object(emblem, 0, 3.56, -12.32)
  set.motion.push((t) => {
    m.position.y = 3.56 + 0.24 * Math.sin(t * 0.98)
    m.rotation.z = 0.057 * Math.sin(t * 0.76)
  })
  set.halos.glow(0xff585b, 0, 4.1, -10.86, 6.481)
  for (let j = 0; j < 8; j++) {
    const balloon = new Batch(),
      r = 0.34 + rand() * 0.432
    heart(balloon, 0, 0, 0, r, j % 2 ? 0xf43c56 : pink)
    balloon.ball(ivory, r * -0.42, r * 0.571, 0.133, r * 0.134, 0.218 * r, 0.07)
    balloon.cone(gold, 0, -0.78 * r, 0, 0.128, 0.232)
    balloon.barrel(crimson, 0, -1.92 * r, 0, 0.021, 2.13 * r)
    const m = set.object(balloon, 0, 0, -14 + rand() * 6)
    set.motion.push((t) => {
      m.position.y = ((t * 0.59 + 1.88 * j) % 16) - 5
      m.position.x = (4.54 + 2.372 * (j % 4)) * (j < 4 ? 1 : -1) + 0.725 * Math.sin(t + j)
      m.rotation.z = 0.19 * Math.sin(t + j)
    })
  }
}

const evergreen = 0x187044,
  lime = 0xaeda3e,
  fern = 0x50ab43
function bough(set: HolidaySet, x: number, y: number, z: number, s: number) {
  const b = set.solid,
    rand = set.random,
    oak = 0x522f28
  const leafColors = [0x18804b, 0x207849, fern, 0x82c444]
  b.barrel(oak, x, y + 5.2, z, 1.81, 11.38, 0.117 * s)
  for (let j = -4; j <= 4; j++) {
    const dx = 0.391 * j
    b.barrel(
      j % 2 ? 0x824536 : 0x733239,
      x + dx,
      y + 4.96,
      z + 1.247 - 0.059 * j * j,
      0.317,
      11.36,
      s * 0.107,
    )
    b.cone(oak, x + 1.33 * dx, y + 1.32, z + 1.14, 0.573, 5.37, -0.133 * j)
  }
  for (let j = 0; j < 5; j++) {
    const angle = -s * (1.362 - j * 0.306),
      w = 4.452 + rand() * 2.191
    const dx = w * Math.sin(angle),
      dy = w * Math.cos(angle)
    b.barrel(oak, x + dx * 0.5, y + 7.86 + dy * 0.5, z - 0.47, 0.66, w + 0.81, -angle)
    b.barrel(evergreen, x + 0.41 * dx, y + 7.86 + 0.41 * dy + 0.49, z - 0.31, 0.33, w, -angle)
    for (let k = 0; k < 15; k++) {
      const a = rand() * 6.28,
        d = rand() * 3.69
      b.ball(
        leafColors[k % 4],
        x + dx + d * Math.sin(a),
        y + 9.122 + dy + d * 0.611 * Math.cos(a),
        z + rand() * 2 - 1,
        1.16 + rand() * 1.51,
        1.36,
        1.219,
      )
    }
  }
}

function creeper(set: HolidaySet, x: number, y: number, z: number, h: number) {
  const b = set.solid,
    n = Math.ceil(h / 0.33)
  for (let i = 0; i < n; i++) {
    const xx = x + 0.195 * Math.sin(0.58 * i),
      yy = y - (h * i) / n
    b.barrel(evergreen, xx, yy, z, 0.047, 0.436, 0.268 * Math.cos(i * 0.58))
    b.cone(
      i % 2 === 0 ? fern : lime,
      xx + (i % 2 ? 0.21 : -0.21),
      yy - 0.087,
      z,
      0.138,
      0.57,
      i % 2 ? -0.96 : 0.96,
    )
    if (i % 3 === 0) b.ball(0xf586ae, xx, yy, z + 0.116, 0.112)
  }
  set.light(x + 0.195 * Math.sin(0.58 * n), y - h, z, 0.163, 0xfdff79, 17)
}

function toadstool(set: HolidaySet, x: number, y: number, z: number, r: number, cap: number) {
  const b = set.solid
  b.barrel(0xffd596, x, y + 0.44 * r, z, 0.286 * r, 0.99 * r)
  b.ball(cap, x, y + 0.95 * r, z, r, 0.65 * r, r)
  b.barrel(0xffecbe, x, y + 0.714 * r, z, 0.944 * r, 0.187 * r)
  for (let j = -2; j <= 2; j++) {
    b.ball(
      snow,
      x + Math.sin(j * 0.69) * r * 0.818,
      y + 1.254 * r,
      z + Math.cos(j * 0.69) * r * 0.807,
      0.171 * r,
      0.121 * r,
      0.133 * r,
    )
  }
}

export function grove(set: HolidaySet) {
  const b = set.solid,
    rand = set.random
  for (const s of sides) {
    bough(set, 10.67 * s, -3.03, -10.12, s)
    bough(set, 21.121 * s, -2.56, -9.26, s)
    // Strings of living lights and the two enchanted falls.
    for (let i = 0; i < 11; i++) {
      creeper(set, s * (3.49 + i * 1.76), 7.79, -7.21 - rand(), 2.42 + rand() * 3.2)
    }
    const x = s * 4.97
    b.box(0x2b5942, x, -5.45, -14.968, 5.96, 14.26, 4.486)
    for (let i = 0; i < 28; i++) {
      const dx = i % 2 === 0 ? 1 : -1
      const xx = x + dx * (2.139 + rand() * 0.74),
        yy = 1.47 - i * 0.188
      const z = -11.977 - rand() * 0.589
      b.ball([0x656a54, 0x3c6249, 0x426e54][i % 3], xx, yy, z, 0.61, 0.495, 0.72)
      if (i % 3 === 0) b.ball(0x79b840, xx, yy + 0.249, z, 0.64, 0.29, 0.771)
    }
    b.ball(evergreen, x, 1.691, -14.16, 3.41, 0.916, 2.158)
    for (let j = -5; j <= 5; j++) {
      const xx = x + j * 0.316
      b.barrel(j % 2 ? 0x5be3f7 : 0x90fff4, xx, -2.39, -12.22, 0.309, 8.92)
      b.ball(0xcfffee, xx, 2.034, -12.45, 0.352, 0.388, 0.597)
    }
    const stream = new Batch()
    for (let j = 0; j < 54; j++) {
      stream.box(
        0xebffff,
        rand() * 3.42 - 1.71,
        -rand() * 7.134,
        0,
        0.038 + rand() * 0.06,
        0.17 + rand() * 0.71,
        0.038,
      )
    }
    const m = set.object(stream, x, 1.983, -11.89)
    set.motion.push((t) => (m.position.y = 1.983 - ((t * 2.89) % 1.38)))
    for (let j = 0; j < 30; j++) {
      const xx = s * (2.76 + rand() * 19.67),
        y = -3.273 + rand() * 1.117,
        z = -7.581 + rand() * 2.17
      b.ball(j % 2 ? evergreen : fern, xx, y, z, 1.12, 0.899, 1.108)
      b.ball(j % 2 ? fern : lime, xx, y + 0.36, z, 0.92, 0.618, 0.976)
      for (let k = -2; k <= 2; k++)
        b.cone(k % 2 ? lime : fern, xx + k * 0.246, y + 0.93, z, 0.199, 1.31, -k * 0.481)
      if (j % 2 === 0) blossom(b, xx, y + 1.462, z, 0.422, [0xec6273, 0xffc700, snow][j % 3])
    }
    for (let j = 0; j < 5; j++) {
      const xx = (6.55 + j * 4.11) * s
      toadstool(set, xx, -1.99, -5.01, 1.131 + rand() * 0.464, 0xe55134)
      toadstool(set, xx + s * 1.21, -2.112, -4.71, 0.883, 0xdf6996)
    }
  }
  // Foam on the spring, and the lower canopy visible below the bridge.
  for (let i = -23; i <= 23; i++) {
    const x = i * 0.921,
      z = -7.671 + rand()
    const y = -5.512 + 0.83 * Math.sin(x * 0.617)
    b.ball(i % 2 ? 0x297f48 : 0x235d38, x, y, z, 1.77, 1.275, 1.3)
    if (Math.abs(i) < 8) {
      b.ball(0xabe5d3, x, -2.119 + rand() * 0.4, -10.49, 1.182, 0.385, 0.967)
      b.ball(0x61c0c2, x, -2.788 + rand() * 0.35, -9.79, 1.296, 0.646, 0.748)
    }
  }
  // A suspended seed of light above the spring.
  const seed = new Batch()
  seed.ring(0xffdd62, 0, 0, 0, 1.81, 0.073)
  seed.ring(0x81dbc3, 0, 0, 0, 1.443, 0.051)
  for (let j = 0; j < 8; j++) {
    const a = j * Math.PI * 0.25
    seed.box(0xfff089, 1.814 * Math.cos(a), 1.814 * Math.sin(a), 0.106, 0.387, 0.39, 0.126, a + 0.785)
    seed.cone(0xe7ff7a, 0.631 * Math.cos(a), 0.631 * Math.sin(a), 0.1, 0.276, 1.378, a - Math.PI * 0.5)
  }
  seed.ball(0xfffd81, 0, 0, 0.199, 0.42)
  const seal = set.object(seed, 0, 2.54, -10.224)
  seal.scale.setScalar(0.792)
  set.motion.push((t) => (seal.rotation.z = t * 0.235))
  set.halos.glow(0xffed78, 0, 2.54, -9.41, 5.181)
  for (let i = 0; i < 8; i++) {
    const fairy = new Batch()
    const color = [0xfe6598, 0xffde39, 0x63dacf][i % 3]
    for (const s of sides) {
      fairy.ball(color, s * 0.217, 0.131, 0, 0.22, 0.26, 0.073)
      fairy.ball(color, s * 0.161, -0.124, 0, 0.128, 0.149, 0.068)
      fairy.ball(0xfff28c, s * 0.316, 0.226, 0.077, 0.079)
    }
    fairy.barrel(0x28263d, 0, 0, 0.043, 0.044, 0.406)
    const m = set.object(fairy, 0, 0, -4.41 - rand() * 5)
    set.motion.push((t) => {
      m.position.x = (i - 3.5) * 3.318 + 1.51 * Math.sin(t * 0.72 + i)
      m.position.y = 2.8 + 2.385 * Math.sin(t * 0.49 + i * 4.264)
      m.scale.x = 0.56 + 0.42 * Math.cos(t * 9.348 + i)
      m.rotation.z = 0.417 * Math.sin(t * 1.948 + i)
    })
  }
}
