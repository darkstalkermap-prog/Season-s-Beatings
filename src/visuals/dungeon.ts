import * as T from 'three'
import { STAGES } from '../sim/rules'
import { WorkshopMesh as Batch } from './workshopMesh'
import { Sculpt } from './sculpt'
import { ironwork, molten, torchFire, sparks } from './dungeonFire'

const iron = 0x271e38,
  stone = 0x564370,
  bronze = 0xbc6534,
  gold = 0xffbc4a
const amethyst = 0xe46aff,
  coal = 0x160e26,
  fire = 0xff6622
const sides = [-1, 1]

function chain(b: Batch, x: number, y: number, z: number, width: number, sag: number, radius: number) {
  const count = Math.round(width / (radius * 3))
  for (let i = 0; i <= count; i++) {
    const t = i / count - 0.5
    const px = x + t * width,
      py = y + sag * (4 * t * t - 1)
    b.ring(i % 4 === 0 ? bronze : stone, px, py, z, radius, 0.29 * radius)
    if (i < count) {
      const dx = width / count,
        dy = ((8 * t + 4 / count) * sag) / count
      b.barrel(
        iron,
        px + dx / 2,
        py + dy / 2,
        z + 0.06,
        radius * 0.33,
        Math.hypot(dx, dy) * 0.93,
        Math.atan2(dy, dx) - Math.PI / 2,
      )
    }
  }
}

function arch(b: Batch, x: number, y: number, z: number, width: number, height: number) {
  for (const s of sides) {
    const r = width / 2
    let px = x + s * r,
      py = y
    b.box(stone, px, y - 6, z, 0.91, 12, 0.9)
    for (let i = 1; i <= 11; i++) {
      const t = i / 11
      const xx = x + s * r * (1 - t * t),
        yy = y + height * (1.48 * t - 0.48 * t * t)
      const dx = xx - px,
        dy = yy - py,
        a = Math.atan2(dy, dx)
      const mx = (xx + px) / 2,
        my = (yy + py) / 2,
        length = Math.hypot(dx, dy)
      b.box(i % 2 ? stone : 0x735577, mx, my, z, length - 0.022, 0.9, 0.82, a)
      b.box(bronze, mx + s * 0.22, my + 0.15 * t, z + 0.44, length + 0.035, 0.12, 0.15, a)
      b.box(iron, mx - s * 0.3, my - 0.22 * t, z + 0.46, length + 0.035, 0.19, 0.16, a)
      px = xx
      py = yy
    }
    for (const h of [-1, 0, 0.37]) b.box(bronze, x + s * r, y + h, z, 1.3, 0.23, 1.04)
  }
  b.box(iron, x, y + height, z + 0.44, 1.12, 1.12, 0.51, Math.PI / 4)
  b.box(bronze, x, y + height, z + 0.74, 0.79, 0.79, 0.21, Math.PI / 4)
  b.box(0xb5325f, x, y + height, z + 0.88, 0.52, 0.52, 0.17, Math.PI / 4)
}

function banner(b: Batch, x: number, z: number, top: number) {
  b.box(0xa61b42, x, top - 2.38, z, 2.66, 4.82, 0.16)
  b.box(0xa61b42, x, top - 4.68, z, 1.87, 1.87, 0.14, Math.PI / 4)
  b.barrel(bronze, x, top + 0.04, z, 0.125, 3.55, Math.PI / 2)
  for (const s of sides) {
    b.ball(gold, x + s * 1.8, top + 0.04, z, 0.19)
    b.box(bronze, x + s * 1.15, top - 2.36, z + 0.09, 0.085, 4.64, 0.06)
    b.box(bronze, x + s * 0.58, top - 5.22, z + 0.09, 0.09, 1.66, 0.06, (-s * Math.PI) / 4)
    b.cone(gold, x + s * 0.54, top - 1.95, z + 0.13, 0.215, 1.32, -s * 0.49)
    b.box(gold, x + s * 0.29, top - 2.66, z + 0.15, 0.13, 0.89, 0.08, -s * 0.62)
  }
  b.ring(gold, x, top - 3.09, z + 0.13, 0.37, 0.101)
  b.cone(gold, x, top - 3.76, z + 0.13, 0.17, 0.78, Math.PI)
}

function roseWindow(b: Batch, bloom: Batch, x: number, y: number, z: number) {
  b.disc(coal, x, y, z, 1.76, 0.34)
  b.ring(bronze, x, y, z + 0.13, 1.67, 0.12)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const xx = x - Math.sin(a) * 0.98,
      yy = y + Math.cos(a) * 0.98
    b.box(i % 2 ? 0x90276d : 0xe24d4c, xx, yy, z + 0.21, 0.39, 0.92, 0.081, a)
    b.box(gold, xx, yy, z + 0.27, 0.12, 0.54, 0.06, a)
    b.box(iron, xx, yy, z + 0.28, 0.28, 0.28, 0.07, a + Math.PI / 4)
  }
  b.ring(bronze, x, y, z + 0.24, 0.51, 0.085)
  b.box(fire, x, y, z + 0.23, 0.49, 0.49, 0.1, Math.PI / 4)
  bloom.glow(0xc3386c, x, y, z + 0.39, 2.5)
}

function vault(b: Batch, lava: Batch, bloom: Batch) {
  b.box(coal, 0, 0, -13, 115, 82, 1)
  for (let i = 0; i < 15; i++) {
    for (let j = -10; j <= 10; j++) {
      const shade = (i * 17 + j * 3) % 4
      b.box(
        shade === 0 ? 0x423257 : 0x33294e,
        j * 3 + (i % 2) * 1.5,
        i * 1.56 - 5,
        -12.45,
        2.93,
        1.49,
        0.52 + shade * 0.03,
      )
    }
  }
  // Buried forge and the barred gate beneath the stone mask.
  arch(b, 0, 1.6, -9.2, 15.5, 9)
  lava.box(fire, 0, -1.95, -8.54, 5.96, 8.91, 0.2)
  b.box(iron, 0, 2.21, -8, 6.45, 0.82, 1.31)
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.65
    b.barrel(iron, x, -1.52, -7.85, 0.097, 7.88)
    b.barrel(bronze, x, 0.67, -7.85, 0.154, 0.19)
    b.cone(iron, x, 1.31, -7.85, 0.225, 1.7, Math.PI)
  }
  b.box(iron, 0, -1.95, -7.83, 6.5, 0.22, 0.47)
  for (const s of sides) {
    // Chutes delivering molten iron to the pool.
    lava.box(fire, 5.1 * s, -0.65, -8.19, 0.95, 9.45, 0.38)
    b.box(iron, 5.1 * s, 4.3, -8.44, 1.83, 0.84, 1.47)
    b.box(bronze, 5.1 * s, 4.43, -8.21, 1.92, 0.18, 1.37)
    b.box(coal, 5.1 * s, 4.02, -7.69, 1.25, 0.22, 0.16)
    bloom.glow(0xff4417, 5.1 * s, 3.88, -7.48, 2.25)
    for (const xx of [3.24, 4.38, 5.82]) {
      b.barrel(stone, xx * s, -0.72, -8.12, 0.35, 9.77)
      for (const h of [-2.7, 1.28, 2.09, 3.95]) b.barrel(bronze, xx * s, h, -8.12, 0.399, 0.22)
    }
    for (const x of [11.8, 20.2, 28.6]) {
      arch(b, x * s, 0.65, -10.8, 8.4, 6.5)
      lava.box(fire, x * s, -2.2, -11.48, 6.44, 7.84, 0.34)
      for (let j = -4; j <= 4; j++) b.barrel(iron, x * s + j * 0.72, -2.1, -10.89, 0.14, 7.6)
      b.box(stone, x * s, 1.79, -10.88, 7.93, 0.89, 0.8)
      b.box(bronze, x * s, 1.48, -10.78, 7.93, 0.19, 1.18)
      if (x === 11.8) roseWindow(b, bloom, x * s, 4.35, -10.54)
      else banner(b, x * s, -10.1, 7.02)
      b.barrel(iron, x * s, 10.45, -8.81, 0.092, 2.36)
      chain(b, (x + 4.2) * s, 9.3, -8.81, 8.4, 3.55, 0.19)
      for (const h of [-3.4, 1.4, 2.2, 6.3, 10.68]) {
        b.box(iron, (x + 4.2) * s, h, -8.25, 2.42, 0.55, 2.1)
        b.box(bronze, (x + 4.2) * s, h + 0.23, -8.25, 2.47, 0.11, 2.14)
      }
      b.barrel(stone, (x + 4.2) * s, 4, -8.25, 1.04, 26)
    }
    b.barrel(stone, 7.82 * s, 7.2, -8.28, 0.92, 28)
    for (const h of [-2, 1.8, 2.5, 6.97, 8.63]) b.barrel(bronze, 7.82 * s, h, -8.28, 1.15, 0.32)
    banner(b, 8.04 * s, -7.13, 8.53)
    for (const x of [10.13, 20.62]) {
      b.barrel(bronze, s * x, 11.14, -6.7, 0.125, 1.42)
      b.disc(iron, s * x, 11.71, -7.23, 0.28, 1.3)
    }
    chain(b, 5.06 * s, 10.45, -6.72, 10.12, 4.26, 0.215)
    chain(b, 15.4 * s, 10.45, -6.7, 10.5, 3.2, 0.214)
    for (let i = 0; i < 7; i++) {
      const x = (2.3 + i * 1.85) * s
      b.box(0x4c344f, x, 15, -10.34, 0.65, 16, 1, -s * 0.47)
    }
  }
  b.disc(bronze, 0, 10.5, -7.56, 0.21, 1.92)
  b.box(iron, 0, 11.88, -8.82, 98, 0.94, 1.81)
  b.box(bronze, 0, 11.5, -8.82, 98, 0.17, 1.87)
  // Keep the lava falls behind z=0 so fighters can recover right up to
  // the lower blast boundary without being obscured by the pool.
  lava.box(fire, 0, -5.72, -9.5, 110, 1.01, 14)
  lava.box(fire, 0, -18, -2.69, 110, 25.57, 0.34)
}

function guardian(b: Batch, gems: Batch, bloom: Batch, sculpture: Sculpt) {
  // The gate's teeth double as the points of the portcullis.
  b.ball(0x724355, 0, 3.54, -6.7, 2.78, 2.11, 1.34)
  b.ball(iron, 0, 2.87, -6.11, 2.47, 1.35, 1.18)
  b.box(stone, 0, 3.73, -5.27, 1.08, 1.08, 0.71, Math.PI / 4)
  b.box(bronze, 0, 4.41, -5.36, 0.83, 0.83, 0.41, Math.PI / 4)
  b.box(coal, 0, 4.41, -5.09, 0.61, 0.61, 0.23, Math.PI / 4)
  gems.box(fire, 0, 4.41, -4.93, 0.32, 0.32, 0.17, Math.PI / 4)
  b.ball(stone, 0, 2.35, -5.39, 1.06, 0.47, 0.7)
  b.ball(iron, 0, 2.68, -4.89, 0.75, 0.4, 0.39)
  for (const s of sides) {
    b.cone(stone, 2.74 * s, 3.44, -6.48, 0.67, 2.49, -1.03 * s)
    b.ball(0x664455, 1.84 * s, 2.5, -5.97, 0.62, 0.83, 0.76)
    b.box(coal, 1.16 * s, 3.24, -5.14, 1.91, 0.79, 0.39, s * 0.32)
    sculpture.ball(coal, [1.17 * s, 3.26, -5.08], [1.043, 0.5, 0.24], s * 0.32)
    sculpture.ball(0xff882c, [1.18 * s, 3.25, -4.86], [0.7, 0.206, 0.11], s * 0.32)
    gems.ball(0xffda66, 1.18 * s, 3.24, -4.73, 0.15, 0.206, 0.086, false)
    b.box(coal, 1.16 * s, 3.5, -4.72, 1.48, 0.27, 0.08, s * 0.32)
    b.box(0x785464, 1.26 * s, 3.95, -5.22, 1.96, 0.46, 0.61, s * 0.36)
    b.box(bronze, 1.26 * s, 4.13, -5.15, 2.17, 0.1, 0.62, s * 0.36)
    bloom.glow(0xff460d, 1.2 * s, 3.22, -4.64, 2.27)
    b.cone(0xe09b70, 1.78 * s, 1.71, -5.8, 0.33, 1.57, Math.PI + s * 0.16)
    b.cone(0x995347, 0.88 * s, 1.91, -5.78, 0.22, 1, Math.PI)
    b.ball(coal, 0.29 * s, 2.6, -4.52, 0.16, 0.11, 0.084)
    b.ring(bronze, s * 2.58, 2.97, -6.06, 0.27, 0.078)
    b.box(bronze, 1.35 * s, 4.51, -5.52, 0.41, 0.41, 0.26, Math.PI / 4)
    sculpture.tuft(
      (t) => (t > 0.89 ? gold : Math.floor(t * 19) % 3 ? 0x633949 : 0xa95e38),
      [
        [1.75 * s, 4.24, -6.2, 0.68],
        [2.86 * s, 4.76, -6.31, 0.64],
        [3.31 * s, 5.48, -6.34, 0.49],
        [3.14 * s, 6.16, -6.42, 0.34],
        [2.38 * s, 6.56, -6.5, 0.21],
        [2.09 * s, 7.12, -6.54, 0.003],
      ],
      38,
      9,
    )
  }
  b.ring(bronze, 0, 2.06, -4.57, 0.48, 0.139)
}

function brazier(b: Batch, flame: Sculpt, bloom: Batch, x: number, z: number) {
  b.barrel(iron, x, -2.8, z, 0.43, 5.05)
  for (const y of [-3.9, -1, -0.69]) b.barrel(bronze, x, y, z, 0.53, 0.158)
  b.cone(iron, x, -0.21, z, 0.99, 0.96, Math.PI)
  b.barrel(bronze, x, 0.21, z, 1.03, 0.2)
  b.barrel(iron, x, 0.06, z, 0.91, 0.17)
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI * 2) / 7
    b.cone(bronze, x + Math.cos(a) * 0.88, 0.38, z + Math.sin(a) * 0.88, 0.102, 0.54)
  }
  for (let i = -2; i <= 2; i++) {
    const xx = x + i * 0.23,
      h = 2.43 - Math.abs(i) * 0.53
    flame.tuft(
      0xff8214,
      [
        [xx, 0.23, z, 0.29],
        [xx + 0.16, 0.76, z, 0.3],
        [xx - 0.13, h * 0.81, z, 0.12],
        [xx + 0.1, h, z, 0.001],
      ],
      9,
      6,
    )
    flame.tuft(
      0xffdf5d,
      [
        [xx, 0.26, z + 0.34, 0.24],
        [xx + 0.074, 0.61, z + 0.34, 0.18],
        [xx - 0.03, h * 0.71, z + 0.34, 0.001],
      ],
      6,
      6,
    )
  }
  bloom.glow(0xff5917, x, 0.88, z + 0.85, 4.54)
}

function deck(b: Batch, gems: Batch, glow: Batch) {
  const { edge, platforms } = STAGES.dungeon
  const width = edge * 2
  b.box(coal, 0, -1.17, -0.34, width, 1.87, 3)
  b.box(bronze, 0, -1.87, -0.34, width + 0.08, 0.18, 3.14)
  b.box(stone, 0, -2.08, -0.34, width - 0.53, 0.33, 2.96)
  const count = Math.round(width / 1.25)
  for (let i = 0; i < count; i++) {
    const x = -edge + ((i + 0.5) * width) / count
    b.box(i % 2 ? 0xa49ccd : 0x9b95ca, x, -0.16, -0.34, width / count - 0.019, 0.32, 3.16)
    b.box(iron, x, -1.16, 1.23, width / count - 0.1, 0.86, 0.19)
    b.box(bronze, x, -1.16, 1.35, 0.524, 0.524, 0.13, Math.PI / 4)
    b.box(coal, x, -1.16, 1.43, 0.4, 0.4, 0.13, Math.PI / 4)
    gems.box(fire, x, -1.16, 1.51, 0.22, 0.22, 0.1, Math.PI / 4)
    glow.glow(0xff4310, x, -1.16, 1.61, 1.11)
  }
  b.box(gold, 0, -0.39, -0.34, width + 0.09, 0.14, 3.24)
  gems.box(0xff6b19, 0, -0.53, -0.34, width + 0.02, 0.082, 3.18)
  // The piers match the chain anchors and leave the underside open.
  for (const x of [0, -5.9, 5.9, -11.55, 11.55]) {
    b.box(iron, x, -9.79, -1.95, 1.52, 15.84, 1.62)
    b.box(bronze, x, -2.36, -1.38, 1.86, 0.17, 2.12)
    b.box(iron, x, -2.52, -1.39, 1.84, 0.34, 2)
    b.box(bronze, x, -2.81, -1.42, 1.71, 0.15, 1.93)
    for (const side of sides) b.box(0x683852, x + 0.5 * side, -5.71, -1.14, 0.096, 5.5, 0.13)
  }
  b.disc(iron, 0, -1.27, 1.68, 0.946, 0.19)
  b.ring(bronze, 0, -1.27, 1.84, 0.794, 0.104)
  b.disc(coal, 0, -1.27, 1.84, 0.702, 0.15)
  b.ring(gold, 0, -1.35, 1.98, 0.31, 0.071)
  b.cone(gold, 0, -1.86, 1.99, 0.11, 0.58, Math.PI)
  gems.box(fire, 0, -1.35, 1.98, 0.217, 0.217, 0.09, Math.PI / 4)
  glow.glow(0xff4200, 0, -1.35, 2.12, 1.69)
  for (const s of sides) {
    b.cone(gold, s * 0.422, -0.957, 2.01, 0.146, 0.865, -s * 0.72)
    for (const x of [2.5, 5, 7.5, 10]) {
      b.box(iron, s * x, -1.141, 1.32, 0.219, 1.126, 0.232)
      for (const y of [-0.727, -1.55]) b.disc(bronze, s * x, y, 1.49, 0.075, 0.14)
    }
    for (const x of [3, 9]) chain(b, x * s, -1.71, 1.45, 6, 1.09, 0.15)
  }
  for (const { left, right, y } of platforms) {
    const x = (left + right) / 2,
      w = right - left
    const trim = y > 4 ? amethyst : 0xff9c29
    b.box(coal, x, y - 0.32, -1.45, w, 0.24, 1.57)
    b.box(0xbda9da, x, y - 0.099, -1.45, w + 0.04, 0.198, 1.61)
    gems.box(trim, x, y - 0.235, -1.45, w + 0.05, 0.088, 1.65)
    for (const s of sides) {
      const xx = x + s * (w * 0.5 - 0.15)
      b.box(bronze, xx, y - 0.25, -1.44, 0.34, 0.34, 1.68, Math.PI / 4)
      gems.box(trim, xx, y - 0.25, -0.552, 0.187, 0.187, 0.11, Math.PI / 4)
      glow.glow(trim, xx, y - 0.25, -0.49, 1)
    }
    for (let i = -2; i <= 2; i++)
      gems.box(trim, x + i * 0.45, y - 0.37, -0.631, 0.106, 0.106, 0.099, Math.PI / 4)
  }
}

export function createDungeon() {
  const root = new T.Group()
  const clock = { value: 0 }
  const masonry = new Batch(),
    gems = new Batch(),
    glow = new Batch(),
    lava = new Batch()
  const statue = new Sculpt(),
    flames = new Sculpt()
  const stoneMaterial = ironwork(clock)
  const enamel = new T.MeshBasicMaterial({ vertexColors: true })
  vault(masonry, lava, glow)
  guardian(masonry, gems, glow, statue)
  for (const s of sides) {
    brazier(masonry, flames, glow, s * 6, -4.88)
    brazier(masonry, flames, glow, s * 15.73, -6.2)
  }
  const chamber = new T.Group()
  chamber.userData.backdrop = true
  statue.finish(chamber, stoneMaterial)
  flames.finish(chamber, torchFire(clock))
  const embers = sparks(clock),
    halos = glow.mesh()
  chamber.add(
    new T.Mesh(masonry.mesh().geometry, stoneMaterial),
    new T.Mesh(lava.mesh().geometry, molten(clock)),
    new T.Mesh(gems.mesh().geometry, enamel),
    halos,
    embers,
  )
  const surface = new Batch(),
    trim = new Batch(),
    lights = new Batch()
  deck(surface, trim, lights)
  const lamps = lights.mesh()
  root.add(
    chamber,
    new T.Mesh(surface.mesh().geometry, stoneMaterial),
    new T.Mesh(trim.mesh().geometry, enamel),
    lamps,
  )
  return {
    root,
    update(time: number, reduced: boolean) {
      clock.value = reduced ? 0 : time
      embers.visible = !reduced
      lamps.material.opacity = halos.material.opacity = reduced ? 0.44 : 0.75 + 0.04 * Math.sin(8 * time)
    },
  }
}
