import * as T from 'three'
import { Batch, HolidaySet, sides, iron, pumpkin, lamp, beam } from './holidaySet'

function thorn(set: HolidaySet, x: number, y: number, z: number, h: number, s: number) {
  const b = set.solid,
    rand = set.random
  const bark = 0x2b1732
  function branch(x: number, y: number, len: number, angle: number, w: number, depth: number) {
    const xx = x + Math.sin(angle) * len,
      yy = y + Math.cos(angle) * len
    b.barrel(bark, (x + xx) * 0.5, (y + yy) * 0.5, z, w, len + w, -angle)
    b.cone(0x65354b, (x + xx) * 0.5 + s * 0.33 * w, (y + yy) * 0.5, z + w * 0.86, w * 0.23, len, -angle)
    if (depth > 0) {
      branch(
        xx,
        yy,
        len * (0.61 + rand() * 0.37),
        angle * 0.46 + s * (rand() - 0.42) * 1.237,
        w * 0.71,
        depth - 1,
      )
      branch(
        xx,
        yy,
        len * (0.4 + rand() * 0.38),
        angle * 0.47 - s * (0.49 + rand() * 0.797),
        w * 0.52,
        depth - 1,
      )
    } else
      b.cone(bark, xx + Math.sin(angle) * len * 0.45, yy + Math.cos(angle) * len * 0.45, z, w, len, -angle)
  }
  branch(x, y, h * 0.364, -s * 0.134, h * 0.045, 3)
  branch(x - 0.37 * s, y + 0.389 * h, 0.177 * h, s * 1.13, h * 0.024, 3)
  for (let i = 0; i < 5; i++) b.cone(bark, x + (i - 2) * 0.28, y + 0.31, z, 0.35, 2.24, 0.4 * (i - 2))
}

function rail(b: Batch, x: number, y: number, z: number, w: number) {
  for (let i = -w; i <= w; i++) {
    const h = 1.46 + 0.26 * Math.cos(i * 0.67)
    b.barrel(iron, x + i * 0.53, y + h * 0.5, z, 0.061, h)
    b.cone(iron, x + i * 0.53, y + h, z, 0.128, 0.418)
  }
  for (const h of [0.41, 1.14]) b.box(iron, x, y + h, z, 1.08 * w, 0.109, 0.11)
}

function fog(set: HolidaySet, tint: number) {
  // A second drifting layer stays below the fighter silhouettes.
  const clock = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { clock, tint: { value: new T.Color(tint) } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform float clock;
      uniform vec3 tint;
      void main(){
        float dx=coord.x+.42*clock;
        float h=coord.y+.51*sin(.41*dx)+.19*sin(dx*1.13-.54*clock);
        float f=(1.-smoothstep(.1,2.3,abs(h)))*(.25+.09*cos(coord.y*7.-dx));
        gl_FragColor=vec4(tint,f);
        #include <colorspace_fragment>
      }`,
  })
  const veil = new T.Mesh(new T.PlaneGeometry(82, 9), material)
  veil.position.set(0, -1.93, -3.25)
  set.backdrop.add(veil)
  set.motion.push((t) => (clock.value = t))
}

export function hollow(set: HolidaySet) {
  const b = set.solid
  fog(set, 0xbe547a)
  // The old post road and its covered bridge.
  b.box(0x552b42, 0, -4.2, -12.9, 77, 2, 4)
  b.box(0x37182f, 0, -8.84, -11.4, 77, 8.4, 4)
  b.box(0x321e36, 0, -3.13, -12.06, 22.8, 0.49, 4.9)
  for (const s of sides) {
    const x = 11.38 * s
    b.box(0x48243c, x, -0.47, -10.1, 5.41, 6.25, 0.89)
    for (let j = -3; j <= 3; j++) {
      b.box(j % 2 ? 0x652d37 : 0x7b3938, x + 0.73 * j, -0.62, -9.52, 0.67, 5.82, 0.49)
    }
    for (const q of sides) {
      beam(b, 0x321735, x + q * 3.4, 2.27, x, 4.68, -9.36, 0.58, 2.81)
      beam(b, 0x9c4841, x + q * 3.4, 2.46, x, 4.88, -8.02, 0.126, 0.31)
    }
    b.disc(0xffb338, x, 2.12, -9.1, 1.06, 0.11)
    b.ring(0x27182e, x, 2.12, -8.96, 1.02, 0.147)
    b.box(iron, x, 2.12, -8.93, 2.07, 0.119, 0.181)
    b.box(iron, x, 2.12, -8.93, 0.119, 2.07, 0.181)
    set.halos.glow(0xff7c24, x, 2.12, -8.82, 4.48)
    for (const q of sides) {
      b.box(0x2f1b34, x + q * 1.61, -1.45, -9.11, 0.417, 4.63, 0.47)
      beam(b, 0x37233d, x, 1, x + q * 1.6, -2.6, -9, 0.272)
    }
    for (const xx of [6.73, 14.11, 20.42, 27.85]) {
      thorn(set, s * xx, -3.12, -7.82, xx < 10 ? 10.8 : 13.77, s)
      const lx = (xx - 1.97) * s
      beam(b, 0x27152c, s * xx, 2.98, lx, 5.08, -7.51, 0.118)
      b.barrel(iron, lx, 4.38, -7.51, 0.047, 1.42)
      lamp(set, lx, 3.22, -7.43, 0.83, 0xff9f2b, 0x512d39)
    }
    for (let i = 0; i < 5; i++) {
      const x = (6.717 + i * 3.228) * s
      b.box(0x311626, x, -3.46, -6.61, 3.35, 1.66, 2.63)
      b.box(0x54233c, x, -1.871, -6.41, 1.73, 1.991, 1.846)
      b.box(0x8c4130, x, -0.905, -6.41, 1.995, 0.244, 2.036)
      pumpkin(b, x, 0.141, -6.13, 1.071, true)
      set.halos.glow(0xff8921, x, 0.139, -4.756, 2.54)
      pumpkin(b, x + s * 1.19, -2.28, -5.22, 0.56)
      b.cone(0x392245, x, -4.99, -6.18, 1.21, 3.75, Math.PI)
    }
  }
  rail(b, 0, -2.39, -8.55, 13)
  for (let i = -3; i <= 3; i++) {
    b.box(0x2c1433, i * 3.6, -2.934, -8.55, 0.29, 2.214, 0.282)
    b.ball(0x923338, i * 3.6, -1.816, -8.55, 0.264)
  }
  for (let i = 0; i < 5; i++) {
    const bat = new Batch()
    for (const s of sides) {
      bat.cone(0x201333, s * 0.34, 0.086, 0, 0.139, 0.81, s * 1.96)
      bat.cone(0x201333, s * 0.58, 0.137, 0.086, 0.097, 0.435, s * 1.04)
    }
    bat.ball(0x201333, 0, 0, 0, 0.092, 0.156, 0.123)
    const m = set.object(bat, 0, 0, -14 - i * 0.6)
    set.motion.push((t) => {
      m.position.x = ((t * 2.62 + i * 9.12 + 19) % 51) - 25
      m.position.y = 3.21 + i * 0.66 + 0.48 * Math.sin(t * 2 + i)
      m.scale.y = 0.17 + 0.85 * Math.sin(t * 11 + i)
    })
  }
}

function ghost(set: HolidaySet, x: number, y: number, z: number, scale: number) {
  const b = new Batch()
  b.ball(0x91ffe4, 0, 0.49, 0, 0.49, 0.58, 0.45)
  b.cone(0x75f4cc, 0, 0.31, 0, 0.588, 1.32)
  for (const i of [-1, 0, 1])
    b.cone(0x79e4e1, i * 0.343, -0.44, 0, 0.226, i === 0 ? 0.593 : 0.463, Math.PI - 0.29)
  for (const s of sides) {
    b.ball(0x0d2743, s * 0.19, 0.562, 0.398, 0.078, 0.179, 0.089)
    b.cone(0x99ffef, s * 0.47, 0.27, 0, 0.165, 0.742, -s * 1.14)
  }
  const m = set.object(b, x, y, z)
  m.scale.setScalar(scale)
  set.motion.push((t) => {
    m.position.y = y + 0.54 * Math.sin(1.38 * t + z)
    m.position.x = x + 1.08 * Math.cos(0.73 * t + x)
    m.rotation.z = 0.18 * Math.cos(1.96 * t + z)
  })
}

export function cemetery(set: HolidaySet) {
  const b = set.solid,
    stone = 0x565271,
    green = 0x50e6ce
  fog(set, 0x63bcce)
  b.box(0x211c3b, 0, -11.21, -9.95, 80, 16.32, 8.82)
  rail(b, 0, -3.18, -8.81, 36)
  // Broken cathedral portal with a glowing rose window.
  for (const s of sides) {
    const x = 4.16 * s
    for (let i = 0; i < 11; i++) {
      b.box(i % 2 === 0 ? stone : 0x36335a, x, -2.84 + 0.773 * i, -12, 1.85, 0.725, 1.61)
    }
    b.barrel(0x343358, x + 0.68 * s, 1.31, -10.93, 0.35, 9.46)
    for (const y of [-1.66, 3.27, 4.12]) b.box(iron, x, y, -11.94, 2.57, 0.425, 2.34)
    b.cone(0x282049, x, 6.74, -12, 1.19, 4.38)
    b.cone(0x61bea9, x, 9.03, -12, 0.11, 0.74)
    for (const xx of [9.41, 16.34, 23]) {
      thorn(set, xx * s, -3.82, -9.22, 11.6, s)
      const lx = (xx - 1.59) * s
      b.box(stone, lx, -0.77, -6.36, 0.227, 4.79, 0.18)
      lamp(set, lx, 2.43, -6.28, 1.11, green, iron)
    }
  }
  b.ring(stone, 0, 3.63, -12, 4.16, 0.664, Math.PI)
  for (let j = 0; j < 11; j++) {
    const a = ((j + 0.5) * Math.PI) / 11
    b.box(
      j % 2 ? iron : 0x423952,
      4.123 * Math.cos(a),
      3.63 + 4.123 * Math.sin(a),
      -11.408,
      1.221,
      1.014,
      0.344,
      a,
    )
    b.box(0x6484b9, 4.123 * Math.cos(a), 3.63 + 4.123 * Math.sin(a), -11.196, 0.251, 0.251, 0.097, a + 0.785)
  }
  for (const s of sides) {
    b.barrel(iron, 2.92 * s, 1.069, -11.07, 0.149, 6.64)
    beam(b, iron, 2.92 * s, 4.383, s * 1.23, 6.61, -11.07, 0.179)
    beam(b, iron, 2.92 * s, 1.787, 0, 3.832, -11.07, 0.207)
    b.cone(0x75d5bd, 2.92 * s, 4.435, -11.05, 0.203, 0.942)
    for (let i = 0; i < 5; i++) {
      const x = (0.362 + 0.493 * i) * s
      b.barrel(iron, x, -1.277, -10.974, 0.078, 3.513 + 0.3 * i)
      b.cone(iron, x, 0.472 + 0.15 * i, -10.973, 0.162, 0.388)
    }
    b.box(iron, s * 1.494, -0.152, -10.923, 2.98, 0.206, 0.184)
  }
  b.ring(0x363659, 0, 3.63, -11.68, 3.52, 0.29, Math.PI)
  b.disc(iron, 0, 4.72, -11.8, 2.59, 0.41)
  b.ring(green, 0, 4.72, -11.48, 2.31, 0.115)
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6
    b.box(
      j % 2 === 0 ? 0x47dec5 : 0x537ed9,
      1.52 * Math.sin(a),
      4.72 + 1.52 * Math.cos(a),
      -11.51,
      0.381,
      1.23,
      0.12,
      -a,
    )
    b.box(
      0x9eead3,
      1.56 * Math.sin(a),
      4.72 + 1.56 * Math.cos(a),
      -11.37,
      0.246,
      0.246,
      0.19,
      -a + Math.PI / 4,
    )
  }
  b.ring(0x609ddc, 0, 4.72, -11.32, 0.75, 0.17)
  b.box(green, 0, 4.72, -11.39, 0.68, 0.68, 0.164, Math.PI / 4)
  set.halos.glow(0x5abfe7, 0, 4.72, -10.77, 5.21)
  for (let j = -10; j <= 10; j++) {
    const x = j * 2.1 + 0.41 * Math.cos(j * 4.7),
      h = 1.96 + set.random() * 1.33,
      z = -5.62 - set.random() * 1.6
    const a = 0.36 * Math.sin(j * 9.1)
    b.box(stone, x, -3.33 + h * 0.5, z, 1.38, h, 0.53, a)
    b.disc(stone, x - 0.5 * h * Math.sin(a), -3.33 + h, z, 0.684, 0.53)
    b.box(iron, x, -3.45 + h, z + 0.28, 0.17, 1.14, 0.11, a)
    b.box(iron, x, -3.29 + h, z + 0.28, 0.77, 0.17, 0.12, a)
    b.box(iron, x, -3.45, z, 1.84, 0.39, 0.79)
    for (let k = 0; k < 3; k++) {
      const xx = x - 0.55 + 0.25 * k,
        y = -3.14 + set.random() * 0.28
      b.barrel(0xefe0bc, xx, y, z + 0.62, 0.083, 0.41)
      set.light(xx, y + 0.29, z + 0.62, 0.082, green, 14)
    }
  }
  ghost(set, -6.1, 1.57, -6.6, 0.81)
  ghost(set, 6.1, 1.86, -7.66, 0.98)
  ghost(set, -14.2, 3, -7.9, 1.32)
  ghost(set, 13.6, 2.26, -5.23, 1.23)
}
