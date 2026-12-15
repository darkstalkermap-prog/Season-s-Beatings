import * as T from 'three'
import { WorkshopMesh as Batch } from './workshopMesh'
import { seeded, type Clock } from './kingdomSky'

const navy = 0x17275f,
  blue = 0x3956a6,
  sky = 0x57c9ef,
  white = 0xddffff,
  violet = 0xaba7fd,
  light = 0xffdc9e
const sides = [-1, 1]

type Ring = [y: number, radius: number, color: number]

/** Faceted solids with stepped cross-sections. Vertical shading simulates
 * light passing through the ice without needing transparent object sorting. */
class Crystal {
  private xyz: number[] = []
  private rgb: number[] = []
  private index: number[] = []
  private color = new T.Color()

  column(x: number, y: number, z: number, rings: Ring[], lean = 0, sides = 8, cut = 0) {
    const step = (2 * Math.PI) / sides
    for (let j = 0; j < sides; j++) {
      const angle = step * j
      const face = 0.29 + 0.52 * Math.max(0, Math.cos(angle - 0.89)) + 0.51 * (j % 2)
      for (let i = 0; i < rings.length; i++) {
        const [h, r, c] = rings[i]
        const base = this.xyz.length / 3
        const u = x + h * lean
        for (const offset of [-0.5, 0.5]) {
          const a = angle + step * offset
          const bevel = i < 2 ? 0 : cut * r * Math.sin(a + x)
          this.xyz.push(u + r * Math.sin(a), y + h + bevel, z + r * Math.cos(a))
          this.color.setHex(c).multiplyScalar(face * (offset < 0 ? 1.32 : 0.82))
          this.rgb.push(this.color.r, this.color.g, this.color.b)
        }
        if (i) this.index.push(base - 2, base - 1, base, base, base - 1, base + 1)
      }
    }
  }

  mesh(material: T.Material) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setIndex(this.index)
    return new T.Mesh(g, material)
  }
}

function tower(
  crystal: Crystal,
  b: Batch,
  glow: Batch,
  x: number,
  z: number,
  tip: number,
  r: number,
  shade: number,
) {
  const cap = tip - r * 3.28
  const h = cap + 5
  // A tapered roof rises over a flared gallery and a ring of tall windows.
  crystal.column(x, -5, z, [
    [0, r * 1.15, navy],
    [h - r * 2.6, r, blue],
    [h - 2.51 * r, r * 1.05, shade],
    [h - 2.34 * r, r * 1.05, white],
    [h - 2.26 * r, r * 0.96, navy],
    [h - 0.61 * r, r * 0.93, shade],
    [h - 0.57 * r, r, white],
    [h - 0.28 * r, r * 1.25, shade],
    [h - 0.16 * r, r * 1.25, white],
    [h - 0.15 * r, r * 1.1, navy],
    [h, r * 1.12, blue],
    [h + 0.1 * r, r * 1.38, shade],
    [h + 1.66 * r, r * 0.4, blue],
    [h + 3.28 * r, 0, white],
  ])
  const w = r * 0.126
  crystal.column(x, cap, z, [
    [0.66 * r, 1.03 * r, navy],
    [0.715 * r, 1.01 * r, white],
    [0.79 * r, 0.97 * r, sky],
  ])
  b.ball(light, x, tip + 0.13 * r, z, 0.054 * r, 0.139 * r, 0.054 * r, false)
  for (const i of [-1, 0, 1]) {
    const xx = x + i * 0.64 * r,
      zz = z + (i === 0 ? 0.911 : 0.712) * r
    b.box(navy, xx, cap - 1.45 * r, zz, w * 2.75, 1.2 * r, w)
    b.box(0xffb365, xx, cap - 1.54 * r, zz + w * 0.45, w * 1.56, 0.93 * r, w, 0, false)
    b.box(white, xx, cap - 1.46 * r, zz + w * 0.99, w * 0.23, 0.84 * r, w * 0.18)
    glow.glow(0xff9f63, xx, cap - 1.56 * r, zz + w * 1.24, 0.93 * r)
    b.box(sky, xx, cap - r, zz + w * 0.51, w * 1.18, w * 1.18, w, 0.785, false)
    b.box(blue, xx, cap - 1.65 * r, zz + w * 1.01, w * 2, 0.076 * r, w * 0.52)
  }
  b.ball(white, x, tip, z, 0.093 * r, 0.16 * r, 0.093 * r, false)
  glow.glow(0x7efaff, x, tip, z + 0.13, r * 1.7)
  for (const s of sides) {
    crystal.column(x + r * 0.91 * s, cap - 0.32 * r, z + 0.49 * r, [
      [0, r * 0.18, blue],
      [0.36 * r, r * 0.22, shade],
      [1.34 * r, 0, white],
    ])
    b.box(sky, x + s * 0.222 * r, cap + 1.24 * r, z + 0.67 * r, 0.068 * r, 0.86 * r, 0.07 * r, s * 0.21)
    b.box(white, x + s * 0.167 * r, cap + 1.94 * r, z + 0.321 * r, 0.044 * r, 0.52 * r, 0.071 * r, s * 0.209)
  }
}

function palace(crystal: Crystal, b: Batch, glow: Batch) {
  // Distant needles and battlements behind the central hall.
  const rand = seeded(1682)
  for (let i = 0; i < 26; i++) {
    const x = -9 + i * 0.72
    const h = 6 + rand() * 3 - Math.abs(x) * 0.45,
      r = 0.2 + rand() * 0.4
    crystal.column(x, -4, -19 - rand(), [
      [0, r, navy],
      [h - 0.92, r * 0.89, blue],
      [h + 1, 0.04, sky],
    ])
  }
  tower(crystal, b, glow, 0, -16.1, 7.63, 1.16, violet)
  b.box(white, 0, 7.63, -16.1, 0.066, 0.91, 0.059)
  b.box(white, 0, 7.63, -16.1, 0.57, 0.062, 0.051)
  b.box(light, 0, 7.63, -16.02, 0.198, 0.198, 0.081, Math.PI / 4, false)
  for (const s of sides) {
    tower(crystal, b, glow, s * 4.45, -16.1, 5.03, 0.82, violet)
    tower(crystal, b, glow, s * 2.76, -15.8, 4.94, 0.46, sky)
    tower(crystal, b, glow, s * 7.8, -18, 3.34, 0.67, sky)
    tower(crystal, b, glow, s * 5.96, -14.6, 2.29, 0.59, sky)
    tower(crystal, b, glow, s * 1.49, -14.55, 5.78, 0.54, sky)
    tower(crystal, b, glow, s * 3.03, -13.26, 3.36, 0.682, violet)
    tower(crystal, b, glow, s * 6.94, -12.86, 0.74, 0.55, violet)
    b.box(blue, 4.74 * s, -2.7, -14.1, 4.51, 5.65, 0.58)
    b.box(navy, 4.74 * s, -2.56, -14.1, 4.53, 0.13, 0.71)
    b.box(violet, 4.74 * s, -2.39, -14.1, 4.53, 0.12, 0.82)
    b.box(white, 4.74 * s, 0.18, -14.1, 4.53, 0.21, 0.65)
    for (let j = 0; j < 8; j++) {
      const x = (2.68 + 0.56 * j) * s
      b.box(blue, x, 0.38, -14.14, 0.28, 0.52, 0.58)
      b.box(violet, x, 0.67, -14.14, 0.3, 0.1, 0.66)
      b.box(navy, x, -1.28, -13.76, 0.32, 1.56, 0.23)
      b.box(j % 2 ? sky : light, x, -1.28, -13.63, 0.162, 1.25, 0.13, 0, false)
    }
  }
  b.box(blue, 0, -1.86, -13.3, 5.63, 6.1, 1.47)
  b.box(sky, 0, 0.76, -12.54, 5.63, 0.12, 0.22)
  b.box(blue, 0, 1.08, -13.3, 3.98, 3.98, 1.33, Math.PI / 4)
  for (const s of sides) {
    b.box(violet, s * 1.39, 2.49, -12.54, 4.13, 0.26, 0.48, (-s * Math.PI) / 4)
    b.box(white, s * 1.42, 2.56, -12.48, 4.14, 0.09, 0.47, (-s * Math.PI) / 4)
    b.box(navy, s * 1.33, 2.34, -12.59, 3.88, 0.16, 0.49, (-s * Math.PI) / 4)
    b.box(navy, s * 2.15, -1.51, -12.26, 0.59, 4.65, 0.5)
    b.box(sky, s * 2.15, -1.73, -11.98, 0.213, 4.21, 0.1, 0, false)
    // Banners break up the silver walls behind the gate.
    b.box(navy, s * 2.15, -0.69, -11.87, 0.84, 2.64, 0.11)
    b.box(navy, s * 2.15, -2.01, -11.87, 0.59, 0.59, 0.1, Math.PI / 4)
    b.box(violet, s * 2.15, 0.63, -11.79, 1.08, 0.135, 0.19)
    for (const t of sides) {
      b.box(violet, s * 2.15 + t * 0.35, -0.68, -11.8, 0.047, 2.56, 0.08)
      b.box(violet, s * 2.15, -0.58, -11.77, 0.084, 1.05, 0.083, (t * Math.PI) / 3)
    }
    b.box(violet, s * 2.15, -0.58, -11.77, 0.084, 1.21, 0.086)
    b.box(white, s * 2.15, -0.58, -11.72, 0.203, 0.203, 0.123, Math.PI / 4)
    b.box(blue, s * 1.37, -2.84, -11.8, 0.36, 3.54, 0.4)
  }
  b.box(navy, 0, -3.09, -12.45, 2.76, 4.79, 0.72)
  b.disc(navy, 0, -0.82, -12.53, 1.37, 0.77)
  b.ring(violet, 0, -0.82, -11.89, 1.36, 0.12, Math.PI)
  for (let i = -3; i <= 3; i++) {
    const h = 0.03 - Math.abs(i) * 0.18
    b.box(i % 2 === 0 ? light : sky, i * 0.324, h - 2.12, -12.03, 0.163, 4.08, 0.18, 0, false)
  }
  b.ring(white, 0, 1.97, -12.32, 0.77, 0.091)
  b.ring(sky, 0, 1.97, -12.46, 1.01, 0.036)
  b.ring(white, 0, -0.82, -11.92, 1.13, 0.054, Math.PI)
  b.box(sky, 0, -1.76, -11.94, 2.53, 0.079, 0.101)
  b.box(sky, 0, -0.81, -11.94, 2.53, 0.079, 0.101)
  b.disc(navy, 0, 1.97, -12.37, 0.74, 0.16)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    b.box(sky, 0.395 * Math.sin(a), 1.97 + 0.395 * Math.cos(a), -12.23, 0.083, 0.535, 0.09, -a, false)
    for (const s of sides)
      b.box(
        white,
        0.414 * Math.sin(a) + s * 0.083 * Math.cos(a),
        1.97 + 0.414 * Math.cos(a) - s * 0.083 * Math.sin(a),
        -12.19,
        0.062,
        0.24,
        0.074,
        -a - s * 0.78,
        false,
      )
  }
  b.ball(white, 0, 1.97, -12.16, 0.154)
  glow.glow(0x6ceeff, 0, 1.97, -11.98, 3.22)
  glow.glow(0xffaf58, 0, -1.14, -11.74, 2.39)
  glow.glow(0x70c2ff, 0, 5.2, -14.22, 4.1)
}

function cliffs(crystal: Crystal, b: Batch, glow: Batch) {
  const rand = seeded(3417)
  // A stepped glacial ridge under the castle.
  for (let i = 0; i < 74; i++) {
    const x = (i - 36.5) * 0.57
    const height = 11.51 + 0.89 * rand() + 0.59 * Math.cos(x * 1.83) - 0.24 * Math.abs(x)
    const w = 0.46 + rand() * 0.42
    crystal.column(
      x,
      -15,
      -11.48 + rand() * 0.58,
      [
        [0, w * 0.7, navy],
        [height - 0.42, w, blue],
        [height, 0, sky],
      ],
      0,
      6,
    )
  }
  for (const s of sides) {
    // Crystal crowns emerge from the frozen lake in the nearer depth planes.
    for (const [x, y, z, r] of [
      [7.6, -1.9, -9, 0.72],
      [10.55, 2.5, -10.86, 1.36],
      [15, 4.95, -7.6, 1.77],
      [23, 5.2, -11.6, 2.17],
      [29, 2.4, -7.9, 1.77],
      [39, 6, -11.2, 2.94],
    ]) {
      for (let i = -3; i <= 3; i++) {
        const dx = i * r * 0.73
        const h = (y + 7) * (1 - Math.abs(i) * 0.121 - rand() * 0.178)
        const radius = r * (1 - Math.abs(i) * 0.179)
        const c = i % 2 === 0 ? sky : violet
        crystal.column(
          (x + dx) * s,
          -7,
          z + rand() * 1.5,
          [
            [0, radius * 0.6, navy],
            [h * 0.23, radius, navy],
            [h * 0.62, radius * 0.88, 0x1d3f86],
            [h * 0.748, radius * 0.79, 0x3a64b4],
            [h * 0.749, radius * 0.79, c],
            [h, 0.003, white],
          ],
          (i * 0.071 - 0.084 + rand() * 0.19) * s,
          6,
          0.76,
        )
      }
      glow.glow(0x4764ea, s * x, y - 1.9, z + 2.7, 5.6)
      b.box(0x274078, s * x, -11.8, z, 8, 10, 3)
    }
  }
}

function palaceMaterial(clock: Clock) {
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { clock },
    vertexShader: `
      varying vec3 pigment;
      varying vec3 p;
      void main(){
        p=position;
        pigment=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec3 p;
      varying vec3 pigment;
      void main(){
        float high=smoothstep(-4.4,6.6,p.y);
        float haze=smoothstep(7.,22.,-p.z);
        float light=.17+high*.61;
        float refraction = smoothstep(.95,1.,sin(p.x*1.72+p.y*.81+.26*clock));
        vec3 c=pigment*vec3(.88,.96,1.15)*(light+.15*refraction);
        c+=vec3(.009,.027,.093)+vec3(.027,.081,.183)*haze;
        if(abs(p.x)>7.4){
          float stripe = smoothstep(.91,.99,sin(p.x*2.83+p.y*.97+p.z*2.1+.08*clock));
          c += vec3(.031,.139,.134)*stripe*high;
        }
        c+=mix(vec3(.004,.051,.09),vec3(.082,.018,.078),smoothstep(-6.,9.,p.x))*high;
        c=mix(vec3(.012,.024,.073),c,smoothstep(-9.,-4.,p.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}

export function buildPalace(root: T.Group, glow: Batch, clock: Clock) {
  const stone = new Batch(),
    crystals = new Crystal(),
    mat = palaceMaterial(clock)
  palace(crystals, stone, glow)
  cliffs(crystals, stone, glow)
  root.add(new T.Mesh(stone.mesh().geometry, mat), crystals.mesh(mat))
}
