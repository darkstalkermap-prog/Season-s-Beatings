import * as T from 'three'
import { STAGES } from '../sim/rules'
import { WorkshopMesh as Batch } from './workshopMesh'
import { paintedEggs, valley } from './wonderlandPaint'

const tau = 2 * Math.PI
const sides = [-1, 1]
const gold = 0xffba36,
  ivory = 0xfff3c8,
  bark = 0x814654
const blooms = [0xff466e, 0xffce33, 0xff81c1, 0xfffcda, 0xb187ff]
type Random = () => number

// Reuse the workshop's baked directional light and add atmospheric
// perspective. Keep the garden quieter than the foreground fighters.
function daylight(batch: Batch, background = false) {
  const geometry = batch.mesh().geometry
  return new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      vertexColors: true,
      defines: background ? { GARDEN: 1 } : {},
      vertexShader: `
      varying vec3 pigment;
      varying vec3 world;
      void main() {
        pigment=color;
        world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: `
      varying vec3 pigment;
      varying vec3 world;
      float falloff(vec2 v) {
        return 1.0/(1.0+dot(v,v));
      }
      void main() {
        float x=abs(world.x), y=world.y, z=world.z;
        vec3 tint=pigment;
        #ifdef GARDEN
          float high=smoothstep(2.0,7.0,y);
          float haze=.045+.14*smoothstep(4.,16.,-z);
          float warmth=high*(.55+.28*sin(world.x*.83+y*.66)+.17*sin(world.x*.54-y*1.34));
          tint*=vec3(.78,.88,.9)+warmth*vec3(.46,.29,.16);
          tint+=vec3(.18,.052,.015)*warmth;
          tint=mix(tint,vec3(.44,.71,.92),haze);
          tint+=vec3(.009,.018,.042);
          float edge=smoothstep(11.,25.,x);
          tint=mix(tint,vec3(.22,.49,.68),.43*edge);
          tint=mix(vec3(.014,.038,.097),tint,smoothstep(-7.,1.7,y));
        #else
          float bright=smoothstep(-3.8,-.5,y);
          tint*=.14+bright;
          tint+=vec3(.008,.006,.024);
          if (y>-.015 && y<.023) {
            float spot=falloff((vec2(x,z)-vec2(5.7,-2.0))*vec2(.45,1.05));
            float glint=fract(52.982*fract(dot(floor(world.xz*13.),vec2(.06711,.00583))));
            tint*=vec3(.76,.86,.94)+vec3(.4,.32,.13)*smoothstep(-1.7,1.2,z);
            tint*=1.-.48*spot;
            tint+=vec3(.36,.23,.19)*smoothstep(.95,1.,glint);
          }
          if(y>0. && z<-1.) tint *= 1.-.53*falloff(vec2((y-2.24)*2.74,(x-5.7)*.46));
          if(y<-.33 && z<1.21)tint*=1.-.53*falloff(vec2((y+.6)*2.,0.));
        #endif
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
}

function flower(b: Batch, x: number, y: number, z: number, r: number, color: number) {
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5 + x
    const px = x + r * 0.6 * Math.cos(a),
      py = y + r * 0.6 * Math.sin(a)
    if (z < -2 && r < 0.26) b.disc(color, px, py, z, 0.48 * r, 0.28 * r)
    else b.ball(color, px, py, z, r * 0.48, r * 0.48, r * 0.31)
  }
  b.ball(color === blooms[1] ? 0xff7027 : gold, x, y, z + 0.3 * r, 0.44 * r, 0.44 * r, 0.28 * r)
}

function branch(b: Batch, x: number, y: number, xx: number, yy: number, z: number, r: number, color = bark) {
  b.barrel(
    color,
    (x + xx) / 2,
    (y + yy) / 2,
    z,
    r,
    Math.hypot(xx - x, yy - y) + r * 0.66,
    Math.atan2(y - yy, x - xx) + Math.PI / 2,
  )
}

function cottage(b: Batch, glow: Batch, x: number, y: number, z: number, s: number, door: number) {
  // Round doors and round dormer windows set into a flower-covered hillside.
  b.ball(0x4da45f, x, y - 1.58 * s, z - 3 * s, 6 * s, 4.6 * s, 3.08 * s)
  b.ball(0xaad839, x, y + 1.56 * s, z - 2.27 * s, 4.75 * s, 1.8 * s, 2.09 * s)
  b.ball(0xbadb33, x, y + 2.33 * s, z - 2.3 * s, 3.8 * s, 1.12 * s, 1.89 * s)
  b.disc(0x894753, x, y, z, 1.95 * s, 0.45 * s)
  b.ring(0xc87645, x, y, z + 0.21 * s, 1.8 * s, 0.24 * s)
  b.ring(0xffd174, x, y, z + 0.29 * s, 1.63 * s, 0.098 * s)
  b.disc(door, x, y, z + 0.24 * s, 1.49 * s, 0.27 * s)
  b.ring(0x375149, x, y, z + 0.39 * s, 1.46 * s, 0.054 * s)
  for (const h of [-0.56, 0.46]) {
    b.box(0x59394d, x - 1.19 * s, y + h * s, z + 0.41 * s, 0.57 * s, 0.135 * s, 0.094 * s)
    b.ball(gold, x - 1.01 * s, y + h * s, z + 0.46 * s, 0.075 * s)
  }
  for (let i = -3; i <= 3; i++) {
    const dx = 0.38 * s * i
    b.box(0x40535a, x + dx, y, z + 0.377 * s, 0.026 * s, 2 * Math.sqrt(2.17 * s * s - dx * dx), 0.012 * s)
  }
  const windowPane = (wx: number, wy: number, wz: number, r: number) => {
    b.disc(0xffed95, wx, wy, wz, r, 0.12 * s)
    glow.glow(0xff9e35, wx, wy, wz + 0.21 * s, 5.8 * r)
    b.ring(0xffb757, wx, wy, wz + 0.07 * s, r, 0.13 * s)
    for (const angle of [0, Math.PI / 2])
      b.box(0x9e633f, wx, wy, wz + 0.13 * s, 0.076 * s, 2 * r, 0.09 * s, angle)
  }
  windowPane(x, y + 0.47 * s, z + 0.43 * s, 0.44 * s)
  b.ball(gold, x + 0.87 * s, y - 0.24 * s, z + 0.48 * s, 0.18 * s)
  for (const side of sides) {
    windowPane(x + side * 2.89 * s, y + 0.38 * s, z - 0.58 * s, 0.55 * s)
    b.box(0x844b45, x + side * 2.89 * s, y - 0.33 * s, z - 0.51 * s, 1.59 * s, 0.22 * s, 0.53 * s)
    // White rabbit ears peeking out from the living roof.
    const ex = x + side * 0.89 * s,
      ey = y + 4.05 * s,
      ez = z - 2.36 * s
    const angle = -side * 0.27
    b.barrel(ivory, ex, ey, ez, 0.53 * s, 2.05 * s, angle)
    b.ball(ivory, ex + side * 0.27 * s, ey + s, ez, 0.53 * s, 0.66 * s, 0.53 * s)
    b.barrel(0xff86a8, ex, ey, ez + 0.39 * s, 0.26 * s, 1.85 * s, angle)
    b.ball(0xff86a8, ex + side * 0.25 * s, ey + 0.91 * s, ez + 0.39 * s, 0.26 * s, 0.4 * s, 0.26 * s)
    for (let i = 0; i < 7; i++) {
      const a = (i + 0.5) * 0.198
      const px = x + 2.31 * s * side * Math.sin(a)
      const py = y + 2.18 * s * Math.cos(a)
      b.ball(i % 2 ? 0x7dc13c : 0x55a747, px, py, z + 0.19 * s, 0.48 * s, 0.47 * s, 0.47 * s)
      if (i % 2 === 0) flower(b, px, py, z + 0.6 * s, s * (0.19 + 0.09 * Math.sin(i * 1.8)), blooms[i % 4])
    }
  }
  // A few flowers crest the mound, just below the chimneys.
  for (let i = -4; i <= 4; i++) {
    const px = x + i * 0.59 * s,
      py = y + (3.4 - 0.033 * i * i) * s
    b.ball(i % 2 ? 0x73bf49 : 0x9fde4b, px, py - 0.16 * s, z - 1.94 * s, 0.56 * s, 0.29 * s, 0.46 * s)
    if (i % 2 === 0) flower(b, px, py, z - 1.63 * s, 0.22 * s, i % 4 ? ivory : 0xff788d)
  }
  b.barrel(0xcb6b52, x - 2.85 * s, y + 2.96 * s, z - 2.68 * s, 0.39 * s, 1.72 * s)
  b.barrel(0xe07850, x - 2.85 * s, y + 3.83 * s, z - 2.68 * s, 0.55 * s, 0.32 * s)
  b.barrel(0xffcd7b, x - 2.85 * s, y + 3.56 * s, z - 2.68 * s, 0.43 * s, 0.13 * s)
  for (let i = 0; i < 3; i++)
    b.box(
      0xeeb66e,
      x,
      y - (1.34 + 0.2 * i) * s,
      z + (0.61 + 0.38 * i) * s,
      (1.92 + 0.42 * i) * s,
      0.32 * s,
      0.62 * s,
    )
}

function blossomTree(b: Batch, random: Random, side: number) {
  const x = side * 13.4,
    z = -6.1
  branch(b, x - side * 0.74, -4, x, 3.2, z, 1.19)
  branch(b, x, 3.2, x - side * 1.86, 9.73, z, 0.92)
  b.ball(bark, x, 3.07, z, 1.19)
  branch(b, x, 2.81, x + side * 3.65, 6.42, z, 0.55)
  branch(b, x + side * 2.7, 5.6, x + side * 3, 8.4, z, 0.37)
  branch(b, x, 3.85, x - side * 4.67, 6.35, z, 0.58)
  branch(b, x - side * 4.54, 6.34, x - side * 7, 8.39, z, 0.26)
  branch(b, x - side * 3.12, 5.62, x - side * 3.81, 8.82, z, 0.36)
  b.ball(bark, x - side * 4.42, 6.28, z, 0.59, 0.6, 0.59)
  for (let i = 0; i < 26; i++) {
    const y = 1.3 + i * 0.2
    const dx = 0.87 * Math.cos(y * 1.83)
    const px = x - side * Math.max(0, y - 3) * 0.27 + dx
    const pz = z + 0.45 - 0.69 * Math.sin(y * 1.83)
    b.ball(i % 2 ? 0x47ab5d : 0x2f875c, px, y, pz, 0.27, 0.35, 0.29)
    if (i % 5 === 0) flower(b, px, y, pz + 0.22, 0.24, blooms[i % 3])
  }
  const rose =
    side === 1 ? [0xce4280, 0xff75ae, 0xff9fbd, 0xffabbf] : [0xe04681, 0xff7b9d, 0xffa3ac, 0xffb3bc]
  // Large, irregular sprays, with dark petals underneath and peach light on top.
  for (const [dx, y, r] of [
    [-6.49, 8.19, 2.56],
    [-3.35, 7.41, 2.43],
    [-0.98, 9.7, 4.25],
    [3.45, 7.47, 3.77],
    [5.38, 9.28, 3.83],
    [-1.1, 12.47, 5.32],
  ]) {
    const cx = x + side * dx,
      cy = y + side * 0.13
    b.ball(rose[0], cx, cy, z, r, r * 0.66, 1.9)
    for (let i = 0; i < 17; i++) {
      const a = (tau * i) / 17
      const w = r * (0.24 + random() * 0.27)
      const py = Math.sin(a) * 0.51 * r + random() * 0.45
      const px = Math.cos(a) * 0.8 * r
      const front = z + random() * 0.67 + 0.86
      const color = rose[py < -0.4 ? 1 : py < 0.77 ? 2 : 3]
      b.ball(color, cx + px, cy + py, front, w, w * 0.8, w * 0.82)
      b.ball(rose[3], cx + px - w * 0.25, cy + py + 0.26 * w, front + 0.53 * w, w * 0.68, w * 0.58, w * 0.58)
      if (i % 3 === 0)
        flower(
          b,
          cx + px,
          cy + py - 0.14 * w,
          front + w * 1.1,
          0.22 + random() * 0.19,
          i % 2 ? ivory : 0xff4b77,
        )
    }
  }
}

function garden(b: Batch, random: Random, glow: Batch) {
  cottage(b, glow, -0.12, 0.91, -10.31, 1.07, 0x159c90)
  cottage(b, glow, -9.9, 1.37, -12.95, 0.86, 0xef6667)
  cottage(b, glow, 10.29, 1.52, -13.33, 0.94, 0x4884d3)
  for (let i = 0; i < 53; i++) {
    const x = i * 1.1 - 28.6
    const h = 1.1 + random() * 2.89
    b.ball(i % 2 ? 0x79bf6b : 0x4ba297, x, -0.46, -15 + random(), 1.09, h, 1.1)
    if (Math.abs(x) > 16 || Math.abs(Math.abs(x) - 5) < 1.7) {
      b.ball(i % 2 ? 0x66bc76 : 0x429c69, x, 1.75, -13.4 + random(), 0.75, h, 1.06)
    }
  }
  for (const s of sides) blossomTree(b, random, s)
  // Meadow, stepping stones, and two rows of a low picket fence.
  b.box(0x629841, 0, -7.74, -11.24, 160, 14.5, 15.3)
  b.box(0x147d79, 0, -23.31, -4.67, 160, 45, 4.87)
  for (const side of sides)
    for (let i = 0; i < 9; i++) {
      const x = side * (13.75 + i * 0.86),
        h = 1.33 + random() * 1.11
      b.ball(i % 2 ? 0x1a8256 : 0x3d9558, x, -1.67, -3.36, 1.03, h, 1.14)
    }
  for (let i = -18; i <= 18; i++) {
    const x = i * 1.81
    if (Math.abs(x) > 2)
      b.ball(i % 2 ? 0x4a9951 : 0x36a262, x, -0.48, -7.44, 1.85, 0.66 + random() * 1.21, 1.38)
  }
  for (let i = 0; i < 7; i++)
    b.ball(0xfceb9f, Math.sin(i * 0.82), -0.58, -8.1 + i * 0.8, 0.95 + 0.08 * i, 0.17, 0.57)
  for (const s of sides) {
    for (const y of [0.28, 0.85]) b.box(0xf0cc8b, 7.85 * s, y, -4.93, 11.5, 0.13, 0.13)
    for (let i = 0; i < 16; i++) {
      const x = s * (2.35 + i * 0.73)
      b.box(ivory, x, 0.25, -4.82, 0.36, 1.68, 0.16)
      b.box(ivory, x, 1.07, -4.82, 0.255, 0.255, 0.16, 0.785)
    }
  }
  for (let i = 0; i < 67; i++) {
    const x = (i - 33) * 0.56,
      y = -0.49 + random() * 0.38,
      z = -3.42 + random() * 0.75
    const r = 0.54 + random() * 0.53,
      h = Math.min(1, Math.abs(x) * 0.4 + 0.29)
    b.ball([0x319c78, 0x59b54d, 0x94c435][i % 3], x, y, z, r, r * h * 1.15, r)
    if (i % 3 !== 0) flower(b, x, y + h * r, z + 0.41 * r, 0.14 + random() * 0.2, blooms[i % blooms.length])
  }
}

// Broad, almost flat caps. The forward lip sits just behind the fighter
// plane, so players can jump through without losing sight of their feet.
function mushroom(root: T.Group, b: Batch, left: number, right: number, y: number) {
  const x = (left + right) / 2,
    w = (right - left) / 2,
    z = -1.57
  // The outer radius, height and colour describe a continuous surface
  // from the flat top through the gills to the flared base of the stalk.
  const profile = [
    [0, 0, 0xffbb71],
    [0.89, 0, 0xff9a5e],
    [0.95, -0.055, 0xffefae],
    [0.95, -0.119, 0xffdf8d],
    [0.95, -0.12, 0xff7670],
    [1, -0.38, 0xf8385c],
    [0.995, -0.54, 0xd91b47],
    [0.965, -0.599, 0xb91449],
    [0.965, -0.6, 0xffefc2],
    [0.9, -0.718, 0xffcf8f],
    [0.58, -0.865, 0xcc825c],
    [0.37, -1.03, 0xa6554b, 0.68],
    [0.26, -1.14, 0xffcc90, 0.54],
    [0.3, -1.2, 0xffeca2, 0.65],
    [0.32, -1.27, 0xffe6b2, 0.66],
    [0.27, -1.3, 0xaa684a, 0.58],
    [0.19, -1.31, 0xae7555, 0.52],
    [0.18, -1.47, 0xe5a77a, 0.5],
    [0.165, -1.88, 0xffdaad, 0.47],
    [0.18, -2.21, 0xffedcd, 0.51],
    [0.23, -2.59, 0xffead2, 0.63],
    [0.265, -2.97, 0xfddcba, 0.71],
    [0.258, -3.15, 0xf2a579, 0.68],
    [0.22, -3.26, 0x9d5351, 0.58],
  ]
  const points: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const count = 48
  const curve = (v: number) => Math.sign(v) * Math.abs(v) ** 0.59
  for (let j = 0; j < profile.length; j++) {
    const [r, h, color, depth = r] = profile[j]
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count
      const cap = h > -1
      const dx = cap ? curve(Math.sin(a)) : Math.sin(a)
      const dz = cap ? curve(Math.cos(a)) : Math.cos(a)
      const tint = new T.Color(color).multiplyScalar(
        cap ? 0.85 + 0.16 * dz - 0.16 * dx : 0.62 + 0.36 * dz - 0.43 * dx,
      )
      points.push(x + w * r * dx, y + h, z + depth * dz)
      colors.push(tint.r, tint.g, tint.b)
      if (j === 0) continue
      const u = j * count + i,
        v = j * count + ((i + 1) % count)
      indices.push(u - count, u, v, v, v - count, u - count)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  root.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true })))
  for (let i = -5; i <= 5; i++) {
    const t = i * 0.177,
      r = i % 2 ? 0.103 : 0.193
    const front = (1 - Math.abs(t) ** (2 / 0.59)) ** (0.59 / 2)
    b.ball(0xfff8db, x + t * w, y - 0.355, z + front, r * 1.33, r, 0.047)
  }
}

function lawn(b: Batch, random: Random) {
  const edge = STAGES.wonderland.edge
  b.box(0x995740, 0, -1.04, -0.46, edge * 2 - 0.23, 1.78, 3.01)
  b.box(0x784453, 0, -2.22, -0.46, edge * 2 - 1.03, 1.26, 2.94)
  b.box(0x166558, 0, -0.39, -0.43, edge * 2, 0.42, 3.21)
  b.box(0xbde858, 0, -0.16, -0.43, edge * 2, 0.32, 3.28)
  b.box(0xfff9a0, 0, -0.084, 1.213, edge * 2, 0.12, 0.04)
  // A flecked lawn with a scalloped overhang and draping vines.
  for (let i = 0; i < 72; i++) {
    const x = (random() * 2 - 1) * (edge - 0.24)
    const z = random() * 2.95 - 1.89
    b.ball(i % 3 ? 0xb1d945 : 0xfffc94, x, 0.007, z, 0.053 + random() * 0.19, 0.001, 0.083, false)
  }
  for (let i = 0; i < 47; i++) {
    const x = (i - 23) * 0.52,
      h = 0.44 + 0.45 * random()
    b.ball(0x6fbd3d, x, -0.38, 1.1, 0.49, h * 0.38, 0.24)
    b.ball(0xb8ea38, x, -0.267, 1.23, 0.45, h * 0.224, 0.17)
    b.ball(0x724452, x, -2.72, 0.1, 0.88, 1.12 + 1.23 * random(), 1.31)
    b.ball(0xb6664e, x, -1.37, 1.03, 0.25, 0.17, 0.079)
  }
  for (let i = 0; i < 123; i++) {
    const x = (i - 61) * 0.2,
      y = -0.64 - 0.82 * Math.sin((tau * x) / 12.25) ** 2
    b.ball(0x1d875d, x, y, 1.28, 0.24, 0.15, 0.14)
    b.cone(i % 2 ? 0x65bf29 : 0x399f57, x, y - 0.22, 1.29, 0.146, 0.46, Math.PI + Math.sin(i * 3.04) * 0.77)
    if (i % 4 === 1 && Math.abs(x) > 0.83)
      flower(b, x, y, 1.43, 0.17 + random() * 0.11, blooms[i % blooms.length])
  }
  for (const side of sides) {
    const end = side * (edge - 0.31)
    b.box(gold, end, -0.79, 1.19, 0.34, 1.07, 0.23)
    flower(b, end, -0.83, 1.55, 0.42, ivory)
    for (let i = 0; i < 3; i++) {
      const x = side * (3.5 + i * 3.24)
      b.cone(0xff8b22, x, -2, 1.38, 0.356, 1.54, Math.PI - 0.23 * side)
      b.ball(0xfda028, x + 0.174 * side, -1.28, 1.38, 0.364)
      for (const a of [-0.75, 0, 0.75])
        b.cone(0x5aaf33, x + 0.15 * side - 0.15 * Math.sin(a), -1.03, 1.42, 0.142, 0.61, Math.PI + a)
    }
  }
  // Carrot and leaf inlay over a brass medallion.
  b.disc(0x704654, 0, -1.49, 1.42, 1.05, 0.29)
  b.ring(gold, 0, -1.49, 1.58, 0.927, 0.121)
  b.disc(0x078779, 0, -1.49, 1.59, 0.864, 0.16)
  for (const s of sides)
    for (let i = -1; i <= 1; i++) b.ball(0xffd061, s * (0.72 - 0.084 * i * i), -1.49 + 0.31 * i, 1.69, 0.053)
  b.cone(0xff871f, -0.119, -1.75, 1.76, 0.341, 1.04, Math.PI - 0.46)
  b.ball(0xffa42c, 0.114, -1.29, 1.76, 0.342)
  for (let i = 0; i < 3; i++)
    b.box(
      0xcc4e1f,
      0.101 - i * 0.109,
      -1.44 - 0.23 * i,
      2.044 - 0.083 * i,
      0.22 - 0.04 * i,
      0.044,
      0.05,
      -0.47,
    )
  for (const a of [-0.47, 0.28, 1.08])
    branch(b, 0.18, -1.12, 0.18 + 0.39 * Math.sin(a), -1.12 + 0.39 * Math.cos(a), 1.79, 0.102, 0x9eeb43)
}

function petals() {
  const n = 68
  const shape = new T.OctahedronGeometry(1)
  const mesh = new T.InstancedMesh(shape, new T.MeshBasicMaterial(), n)
  mesh.frustumCulled = false
  const sprig = new T.Object3D()
  for (let i = 0; i < n; i++) mesh.setColorAt(i, new T.Color([0xffb7c4, 0xffeff0, 0xff7198, 0xffda9a][i % 4]))
  const move = (time: number, reduced: boolean) => {
    mesh.visible = !reduced
    if (reduced) return
    for (let i = 0; i < n; i++) {
      const a = time + i * 4.32
      const x = ((i * 10.372) % 39) - 19.5 + 1.1 * Math.sin(0.71 * a)
      const y = 14 - ((i * 5.979 + time * (0.72 + 0.19 * (i % 4))) % 16)
      const r = 0.043 + 0.013 * (i % 3)
      sprig.position.set(x, y, -1.9 - ((i * 1.72) % 6))
      sprig.rotation.set(a * 0.65, 0, a * 1.52)
      sprig.scale.set(r * 1.74, r, 0.022)
      sprig.updateMatrix()
      mesh.setMatrixAt(i, sprig.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  return { mesh, move }
}

export function createWonderland() {
  let seed = 1265
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const root = new T.Group()
  const meadow = new Batch(),
    stage = new Batch()
  const eggs = paintedEggs()
  const glow = new Batch()
  garden(meadow, random, glow)
  for (const s of sides) {
    eggs.place(10.67 * s, 1.02, -2.63, 1.42, -s * 0.29, s < 0 ? 2 : 1)
    eggs.place(12.23 * s, 0.56, -2.06, 0.85, s * 0.18, s < 0 ? 0 : 2)
    eggs.place(8.93 * s, 0.5, -2.51, 0.78, s * 0.22, s < 0 ? 1 : 0)
    const top = 4.32 + s * 0.29
    branch(meadow, 9.11 * s, top, 9.11 * s, 6.54, -5.88, 0.034, gold)
    eggs.place(9.11 * s, top, -5.88, 0.49, 0.07 * s, s < 0 ? 0 : 2)
    glow.glow(0xffb449, s * 9.11, top, -5.35, 2.3)
    meadow.ball(gold, 9.11 * s, top + 0.65, -5.88, 0.16, 0.12, 0.16)
    meadow.ball(gold, 9.11 * s, top - 0.69, -5.88, 0.115, 0.13, 0.115)
    eggs.place(2.7 * s, 0.39, -2.66, 0.51, -0.35 * s, s < 0 ? 0 : 2)
    for (let i = 0; i < 21; i++) {
      const x = s * (12.66 - i * 0.62)
      if (Math.abs(x) < 1.73) continue
      const r = 0.24 + random() * 0.38
      const z = -1.68 - r * 0.28
      stage.ball(i % 3 ? 0x6cbd23 : 0x34ab55, x, -0.16, z, r, r * 1.04, r * 0.66)
      if (i % 2 === 0)
        flower(stage, x, r * 0.64, z + 0.24 * r, 0.18 + random() * 0.16, blooms[i % blooms.length])
    }
  }
  eggs.addTo(root)
  lawn(stage, random)
  for (const p of STAGES.wonderland.platforms) mushroom(root, stage, p.left, p.right, p.y)
  const drift = petals()
  // A few static pollen glints amongst the blossoms.
  for (const s of sides)
    for (let i = 0; i < 27; i++) {
      const px = s * (5.3 + random() * 10.2),
        py = 4.71 + random() * 5.43,
        pz = -2.63 - random()
      const r = 0.027 + random() * 0.026
      meadow.ball(0xffec83, px, py, pz, r, r * 1.49, r, false)
      glow.glow(0xffc852, px, py, pz + 0.12, r * 14)
    }
  const lights = glow.mesh()
  lights.material.opacity = 0.57
  root.add(daylight(stage), daylight(meadow, true), valley(random), lights, drift.mesh)
  return { root, update: drift.move }
}
