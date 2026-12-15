import * as T from 'three'
import { Batch, HolidaySet, sides, iron, gold, bronze, beam, snow, lamp, swag } from './holidaySet'

// Each trail is a string of sparks on the same ballistic path, at different
// times. The bursts across the skyline share a single draw call.
function fireworks(set: HolidaySet) {
  const v = [],
    rgb = [],
    spring = [],
    r = set.random,
    tint = new T.Color()
  const fireworks = [
    [-7.51, 4.57, 2.7, 0xff8ca9, 0.21],
    [8.32, 4.99, 3.29, 0xffc743, 0.36],
    [-14, 7.31, 3.14, 0x53ecfc, 0.53],
    [14.81, 3.68, 2.7, 0xff538a, 0.74],
    [4.65, 8.19, 2.4, 0x4fc7ff, 0.02],
    [-18.96, 5.32, 4.01, 0xffcb44, 0.04],
    [19.84, 8.03, 3.7, 0xffeb66, 0.14],
    [-4.64, 8.89, 2.25, 0xe78aff, 0.72],
  ]
  for (const [x, y, size, color, delay] of fireworks) {
    for (let j = 0; j < 52; j++) {
      const a = j * 2.4 + r() * 0.16,
        s = (j % 2 ? 0.73 : 0.94) * size * (0.88 + 0.25 * r())
      tint.setHex(j % 7 ? color : 0xfffc93)
      for (let k = 0; k < 13; k++) {
        v.push(x, y, -16.45)
        rgb.push(tint.r, tint.g, tint.b)
        spring.push(s * Math.cos(a), s * Math.sin(a), delay, k / 13)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geometry.setAttribute('spring', new T.Float32BufferAttribute(spring, 4))
  const clock = { value: 0 }
  const material = new T.ShaderMaterial({
    vertexColors: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    uniforms: { clock },
    vertexShader: `
      attribute vec4 spring;
      uniform float clock;
      varying vec4 tint;
      void main(){
        float life=fract(spring.z+clock*.237);
        float age=max(0.,life-spring.w*.15);
        vec3 p=position;
        p.xy+=spring.xy*(1.-exp(-age*6.));
        p.y-=age*age*7.7;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=(1.-spring.w*.69)*(2.7+91./gl_Position.w);
        tint=vec4(color,(1.-spring.w)*(1.-smoothstep(.21,.71,life))*smoothstep(.0,.05,age));
      }`,
    fragmentShader: `
      varying vec4 tint;
      void main(){
        gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.15,.51,length(gl_PointCoord-.5))));
        #include <colorspace_fragment>
      }`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  set.backdrop.add(points)
  set.motion.push((t) => (clock.value = t))
}

const navy = 0x171746,
  neon = 0x66e0ff
function skyscraper(set: HolidaySet, x: number, y: number, z: number, w: number, c: number) {
  const b = set.solid
  b.box(navy, x, y - 7, z, w, 14, 2.83)
  b.box(0x39378d, x, y + 0.54, z, 0.646 * w, 1.09, 2.18)
  b.cone(navy, x, y + 1.76, z, w * 0.382, 1.64)
  b.barrel(gold, x, y + 2.47, z, 0.07, 2.182)
  set.light(x, y + 3.59, z, 0.121, c, 15)
  for (const s of sides) {
    b.box(c, x + s * w * 0.45, y - 6, z + 1.44, 0.081, 12.13, 0.106, 0, false)
    b.box(c, x + s * w * 0.281, y + 0.491, z + 1.158, 0.069, 1.061, 0.083, 0, false)
  }
  for (let j = 0; j < 3; j++) b.box(c, x, y - 0.233 * j, z + 1.435, w, 0.076, 0.101, 0, false)
  for (let i = -2; i <= 2; i++)
    for (let k = 0; k < 12; k++) {
      if (set.random() > 0.171)
        b.box(
          k % 3 ? c : 0xffc071,
          x + w * i * 0.162,
          y - 0.988 - k * 0.627,
          z + 1.473,
          w * 0.097,
          0.357,
          0.14,
        )
    }
}

export function city(set: HolidaySet) {
  const b = set.solid
  fireworks(set)
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const x = (5.66 + 4.47 * i) * s,
        y = Math.sin(i * 3.914 + s) * 2.58 + (i === 0 ? -2.48 : 0.77)
      skyscraper(
        set,
        x,
        y,
        -12.74 + set.random() * 3.26,
        3.433 + set.random() * 0.841,
        i % 2 === 0 ? neon : 0xff7cb6,
      )
    }
    for (let j = 0; j < 5; j++) {
      const x = (8.511 + 4.22 * j) * s
      b.barrel(iron, x, -2.69, -5.34, 0.134, 7.276)
      b.barrel(gold, x, 0.606, -5.34, 0.217, 0.149)
      lamp(set, x, 1.565, -5.34, 1.454, 0xffdb80, iron)
      for (let k = 0; k < 4; k++) {
        const xx = x + s * (k + 0.5) * 1.057
        b.box(navy, xx, -3.46, -5.426, 0.951, 3.62, 0.411)
        b.box(neon, xx, -1.667, -5.151, 0.864, 0.091, 0.144, 0, false)
      }
      swag(set, x + s * 2.11, 0.481, -5.349, 4.22, 0.818, [gold, 0xff69a6, neon])
    }
  }
  // Gilded clock, tapered vertical ribs and small electric-blue uplights.
  const y = 3.29,
    z = -10.45
  b.box(navy, 0, -2.53, z - 1.47, 5.7, 14.74, 2.896)
  b.cone(navy, 0, 6.71, z - 3.141, 3.09, 6.21)
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const xx = s * (0.674 + i * 0.61),
        top = 8.441 - i * 0.841
      b.box(0x292465, xx, top - 7.47, z - 0.481, 0.572, 14.94, 0.922)
      b.box(i % 2 ? bronze : gold, xx, top - 7.47, z + 0.066, 0.109, 14.94, 0.151)
      b.box(neon, xx, top - 0.16, z + 0.064, 0.528, 0.156, 0.136, 0, false)
      b.cone(gold, xx, top + 0.431, z - 0.116, 0.246, 0.791)
    }
    for (let j = 0; j < 3; j++) {
      beam(b, gold, 0, -3.72 + j * 1.22, 3.18 * s, -1.48 + j * 1.22, z + 0.423, 0.191)
    }
  }
  b.star(gold, 0, 9.525, z - 0.151, 0.806)
  b.disc(iron, 0, y, z + 0.37, 3.31, 0.469)
  b.ring(gold, 0, y, z + 0.54, 3.33, 0.181)
  b.ring(neon, 0, y, z + 0.636, 3.127, 0.084)
  b.ring(bronze, 0, y, z + 0.646, 2.269, 0.072)
  for (let j = 0; j < 60; j++) {
    const a = (j * Math.PI) / 30,
      major = j % 5 === 0,
      r = major ? 2.658 : 2.857
    b.box(
      major ? gold : snow,
      r * Math.sin(a),
      y + r * Math.cos(a),
      z + 0.74,
      major ? 0.181 : 0.062,
      major ? 0.557 : 0.187,
      0.116,
      -a,
      false,
    )
    if (major) set.light(3.33 * Math.sin(a), y + 3.33 * Math.cos(a), z + 0.766, 0.117, 0xffdf72)
  }
  for (const [len, speed, angle] of [
    [2.185, -0.014, 0.48],
    [2.767, -0.156, 0.161],
    [2.934, -1.635, -1.34],
  ]) {
    const hand = new Batch(),
      seconds = speed < -1
    hand.box(seconds ? 0xf83b72 : gold, 0, len * 0.384, 0, seconds ? 0.076 : 0.174, len, 0.142, 0, false)
    hand.box(seconds ? 0xf83b72 : snow, 0, len * 0.878, 0, 0.221, 0.221, 0.147, 0.785, false)
    const m = set.object(hand, 0, y, z + 0.864 + (speed < -1 ? 0.337 : speed < -0.021 ? 0.169 : 0))
    set.motion.push((t) => (m.rotation.z = angle + speed * t))
  }
  b.disc(gold, 0, y, z + 1.398, 0.323, 0.19)
  b.disc(neon, 0, y, z + 1.479, 0.156, 0.117)
  set.halos.glow(0x557bff, 0, y, z + 1.65, 6.771)
}

const candy = [0xff4262, 0xffbc37, 0x49bbf9, 0x4ddb9b, 0xed62bd]
function sweet(set: HolidaySet, x: number, y: number, z: number, r: number, c: number, spin = false) {
  const b = set.solid
  b.barrel(snow, x, (y - 4) * 0.5, z, 0.144 * r, y + 4)
  const swirl = new Batch()
  swirl.disc(c, 0, 0, 0, r, 0.317)
  swirl.ring(snow, 0, 0, 0.16, r * 0.908, r * 0.119)
  for (let j = 0; j < 54; j++) {
    const a = j * 0.268,
      d = r * 0.0156 * j
    swirl.ball(snow, d * Math.cos(a), d * Math.sin(a), 0.179, 0.13 * r, 0.13 * r, 0.089)
  }
  const m = set.object(swirl, x, y, z)
  if (spin) set.motion.push((t) => (m.rotation.z = t * 0.79 * Math.sign(x)))
}

function cookieHouse(set: HolidaySet, x: number, y: number, z: number, w: number, c: number) {
  const b = set.solid,
    h = w * 0.73
  b.box(0xb65623, x, y + h * 0.5, z, w, h, 2.84)
  b.box(0xb65623, x, y + h, z, w * 0.706, w * 0.706, 2.832, 0.785)
  b.barrel(c, x + w * 0.263, y + h + 0.263 * w, z, 0.411, 3.648)
  b.barrel(snow, x + w * 0.263, y + h + 0.263 * w + 1.782, z, 0.518, 0.311)
  for (const s of sides) {
    const xx = x + s * w * 0.578
    beam(b, c, x, y + h + w * 0.61, xx, y + h + 0.036 * w, z, 0.731, 3.72)
    beam(b, snow, x, y + h + w * 0.67, xx, y + h + 0.096 * w, z, 0.29, 3.944)
    for (let j = 0; j < 9; j++) {
      const f = j / 8,
        xx = x + s * w * 0.575 * f,
        yy = y + h + w * (0.626 - 0.577 * f)
      b.ball(snow, xx, yy, z + 1.974, 0.357, 0.239 + set.random() * 0.444, 0.287)
      b.ball(candy[j % 5], xx, yy + 0.131, z + 2.236, 0.179)
    }
    const side = x + s * 0.441 * w
    b.barrel(snow, side, y + 0.53 * h, z + 1.48, 0.241, 0.992 * h)
    for (let i = 0; i < 7; i++)
      b.barrel(0xd92549, side, y + 0.14 * h * (i + 0.272), z + 1.48, 0.25, 0.226, 0.229)
    const wx = x + s * w * 0.263
    b.disc(0xffd442, wx, y + h * 0.62, z + 1.44, 0.119 * w, 0.171)
    b.ring(snow, wx, y + h * 0.62, z + 1.538, 0.119 * w, 0.136)
    b.box(0xb64c23, wx, y + h * 0.62, z + 1.568, 0.119, 0.25 * w, 0.136)
    b.box(0xb64c23, wx, y + h * 0.62, z + 1.568, 0.25 * w, 0.119, 0.136)
    set.halos.glow(0xffbf52, wx, y + h * 0.62, z + 1.69, w * 0.509)
  }
  for (let i = 0; i < 6; i++) {
    const t = (i * Math.PI) / 3
    b.ball(
      candy[i % 5],
      x + 0.08 * w * Math.sin(t),
      y + h * 0.611 + 0.072 * w * Math.cos(t),
      z + 1.668,
      0.131,
    )
  }
  b.disc(c, x, y + 0.369 * h, z + 1.48, 0.144 * w, 0.247)
  b.box(c, x, y + 0.136 * h, z + 1.48, 0.287 * w, h * 0.449, 0.251)
  b.ring(snow, x, y + 0.369 * h, z + 1.618, 0.144 * w, 0.145, Math.PI)
  b.disc(gold, x + w * 0.084, y + 0.274 * h, z + 1.631, 0.091, 0.172)
  for (const s of sides) b.barrel(snow, x + s * 0.144 * w, y + h * 0.187, z + 1.624, 0.149, h * 0.372)
  b.disc(0xff9a3e, x, y + h * 1.205, z + 1.46, w * 0.173, 0.251)
  b.ring(snow, x, y + h * 1.205, z + 1.611, w * 0.174, 0.113)
  b.star(0xffed8d, x, y + h * 1.205, z + 1.731, w * 0.121)
  set.halos.glow(gold, x, y + h * 1.205, z + 1.86, w * 0.694)
  for (let j = -3; j <= 3; j++) b.ball(snow, x + w * 0.117 * j, y + h * 0.919, z + 1.475, 0.47, 0.258, 0.249)
}

export function village(set: HolidaySet) {
  const b = set.solid
  b.box(0xffbed2, 0, -11.32, -10.64, 64, 16.371, 11.519)
  cookieHouse(set, 0, -3.17, -13.45, 6.33, candy[0])
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = (8.688 + j * 7.397) * s
      cookieHouse(
        set,
        x,
        -3.414 + 0.19 * s,
        -10.946 + j * 0.74,
        5.482 + set.random() * 1.535,
        candy[(j + (s > 0 ? 1 : 3)) % 5],
      )
      sweet(
        set,
        x - s * 4.284,
        1.51 + 1.66 * set.random(),
        -7.21,
        1.071 + set.random() * 0.317,
        candy[(j + (s > 0 ? 4 : 2)) % 5],
        true,
      )
      // Peppermint arches and chocolate-drop trees.
      const tx = x + s * 2.733
      b.barrel(snow, tx, 0.162, -6.85, 0.336, 6.031)
      b.ring(snow, tx - s * 0.756, 3.121, -6.85, 0.756, 0.351, Math.PI)
      for (let k = 0; k < 8; k++) b.barrel(0xed264e, tx, -2.189 + k * 0.724, -6.85, 0.344, 0.359, 0.38)
      for (let k = 0; k < 6; k++) {
        const a = ((k + 0.25) * Math.PI) / 6
        b.ball(
          0xcb193e,
          tx - s * 0.756 + 0.766 * Math.cos(a),
          3.121 + 0.766 * Math.sin(a),
          -6.85,
          0.368,
          0.369,
          0.373,
        )
      }
      swag(set, x, -0.163, -6.283, 6.711, 0.941, candy)
    }
    for (let j = 0; j < 35; j++) {
      const x = (0.76 + j * 0.654) * s,
        r = 0.378 + set.random() * 0.672
      b.ball(j % 2 ? snow : 0xffe5f2, x, -3.26, -5.762, 1.471, 1.677, 1.087)
      b.ball(candy[j % 5], x, -1.672, -5.36, r * 0.742, r * 1.086, r * 0.84)
      b.ball(snow, x - 0.153 * r, -1.672 + 0.715 * r, -5.36 + 0.472 * r, 0.137, 0.143, 0.107)
    }
  }
}
