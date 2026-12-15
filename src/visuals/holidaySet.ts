import * as T from 'three'
import type { StageId } from '../types'
import { WorkshopMesh as Batch } from './workshopMesh'

export { Batch }
export type Holiday = Exclude<StageId, 'workshop' | 'dungeon' | 'kingdom' | 'wonderland'>
export const sides = [-1, 1]
export const gold = 0xffbf41,
  bronze = 0xab602b,
  iron = 0x221c34,
  snow = 0xf5fbff
const colors = {
  // Deck surface, fascia, metal edge, luminous trim, ambient haze, motes and drift.
  hollow: [0xc5784a, 0x82333c, 0xbd6831, 0xff781f, 0x582547, 0xff9642, 0.24],
  tavern: [0xecaa64, 0x074839, 0xf2a524, 0xffda58, 0x26453f, 0xffe472, 0.12],
  palace: [0xffdeea, 0xbd2866, 0xfac069, 0xff83b0, 0xb96c9e, 0xff5786, -0.42],
  city: [0x959ade, 0x202150, 0xf5ab3c, 0xffea81, 0x322865, 0xffcc52, -0.66],
  village: [0xffeadf, 0xbb4926, 0xffc077, 0xff6083, 0x995486, 0xffe4fe, -0.32],
  cemetery: [0x8192a9, 0x332b55, 0x886ea5, 0x52ffd4, 0x384477, 0x5eecff, 0.11],
  grove: [0xaaeb68, 0x834630, 0x23865c, 0xc9ff5c, 0x2d7663, 0xfff57f, 0.08],
  feast: [0xffd499, 0xa63826, 0xe78727, 0xffc558, 0x95433d, 0xff9529, -0.55],
  mountain: [0xedfcff, 0x426989, 0x287dbd, 0x6aefff, 0x6988ac, 0xffffff, -0.45],
  express: [0xfffaff, 0xa1152e, 0xeaaa41, 0xffce74, 0x2c4977, 0xfffaff, -0.59],
} as const

export function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

// Surface markings are in local space to stay aligned with the planks even
// on the extra-wide team arenas.
function floorFinish(id: Holiday) {
  switch (id) {
    case 'hollow':
    case 'tavern':
    case 'feast':
      return `
      float plank=floor(xz.x*.88);
      float grain=xz.x+.03*sin(2.6*xz.y+plank)+.009*cos(7.8*xz.y+xz.x);
      float ring=sin(28.*grain)*sin(19.7*grain);
      c*=.82+.19*noise2(vec2(plank,1.))+.069*ring+.041*sin(127.*grain);
      vec2 screw=vec2(abs(fract(xz.x*.88)-.5)-.346,abs(xz.y)-1.19);
      c*=.39+.61*smoothstep(.033,.061,length(screw));
      c+=.093*(1.-smoothstep(.01,.03,length(screw+vec2(.017,.011))));
    `
    case 'palace':
    case 'city':
    case 'cemetery':
      return `
      vec2 uv=xz*.71;
      vec2 tile=fract(uv);
      float joint=min(abs(tile.x-.5),abs(tile.y-.5));
      float line=1.-smoothstep(.0,.017,joint);
      float metal=1.-smoothstep(.021,.036,abs(abs(xz.y)-1.31));
      c*=.79+.204*noise2(floor(uv+.5))-.22*line;
      c+=.045*sin(xz.y*4.+xz.x*3.);
      c=mix(c,lumen,.52*metal);
      c+=lumen*(.22*line+.32*metal);
    `
    case 'grove':
      return `
      float seed=noise2(floor(xz*9.));
      c=mix(c,c*vec3(.32,.75,.61),.48+.26*sin(xz.x*3.+xz.y)+.23*seed);
      c+=vec3(.21,.21,.083)*smoothstep(.93,.98,seed);
    `
    case 'village':
    case 'mountain':
    case 'express':
      return `
      float flake=noise2(floor(xz*17.)+floor(xz*4.91));
      float frosting=.5+.33*sin(xz.x*2.1)+.17*cos(xz.y*3.+xz.x);
      c*=vec3(.75,.8,1.)+vec3(.16,.14,.041)*frosting;
      c+=.21*smoothstep(.942,.997,flake);
    `
  }
}

/** Bake individual facet shading in the batch. Keep the backdrop behind a
 * soft atmospheric veil, with pools of seasonal light near the wings. */
function palette(id: Holiday) {
  return new T.ShaderMaterial({
    uniforms: { haze: { value: new T.Color(colors[id][4]) }, lumen: { value: new T.Color(colors[id][3]) } },
    vertexColors: true,
    vertexShader: `
      varying vec3 p,shade;
      varying vec2 xz;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        xz=position.xz+vec2(0.,.36);
        shade=color;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 p,shade;
      varying vec2 xz;
      uniform vec3 haze,lumen;
      float noise2(vec2 v){
        return fract(52.982 * fract(dot(v,vec2(.06711,.00583))));
      }
      float light(vec2 v){
        return 1./(1.+dot(v,v));
      }
      void main(){
        vec3 c=shade;
        if(p.z < -2.45) {
          float d=smoothstep(2.4,18.,-p.z);
          float height=.11+.89*smoothstep(-6.,1.21,p.y);
          float rim=(1.-smoothstep(6.,19.,p.y))*(1.-.47*smoothstep(13.,38.,abs(p.x)));
          float edge=light(vec2(abs(p.x)-8.56,p.y-1.33)*.454);
          float top=light(vec2(p.x,p.y-5.27)*.37);
          vec3 sun=.66*vec3(.87,.91,1.)+(.76*edge+.54*top)*(lumen+.127);
          c=mix(c*sun*(1.04-.43*d),haze,.041+.24*d);
          c+=(.043*edge+.023*top)*lumen;
          c*=.17+.83*height*rim;
          c+=haze*.068;
        } else {
          c*=.12+.88*smoothstep(-6.61,-.64,p.y);
          float wing=light(vec2(abs(p.x)-11.37,p.y-.53)*.66);
          float center=light(vec2(p.x,p.y-.59)*.72);
          c*=vec3(.79,.807,.973)+lumen*(.26*center+.56*wing+.087);
          if (abs(p.y)<.008 || p.y>1.) {
            float depth = p.y>1. ? (p.z+.95)*1.24 : (p.z+.36)*.64;
            if(abs(p.y)<.008){
              ${floorFinish(id)}
            }
            c*=.64+.46*smoothstep(-1.,.86,depth);
            c+=vec3(.162,.124,.093)*smoothstep(.88,.98,abs(depth));
          }
          if(p.y<-.34 && p.z<1.44) {
            c*=.52+.48*smoothstep(-.72,-.39,-1.11-p.y);
            c+=lumen*.037*light(vec2(p.y+.61,p.x*.023)*4.);
          }
          c+=.026*wing*lumen;
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}

export class HolidaySet {
  root = new T.Group()
  backdrop = new T.Group()
  private parent = this.root
  private ambient: T.Material[] = []
  solid = new Batch()
  halos = new Batch()
  random = seeded(71)
  motion: ((seconds: number) => void)[] = []
  private material: T.ShaderMaterial
  readonly theme
  constructor(readonly id: Holiday) {
    this.theme = colors[id]
    this.material = palette(id)
  }

  // Only moving pieces need their own draw calls.
  object(batch: Batch, x: number, y: number, z: number) {
    const mesh = new T.Mesh(batch.mesh().geometry, this.material)
    mesh.position.set(x, y, z)
    this.parent.add(mesh)
    return mesh
  }

  light(x: number, y: number, z: number, r: number, c = this.theme[3] as number, size = 10) {
    this.solid.ball(c, x, y, z, r, r, r, false)
    this.halos.glow(c, x, y, z + r * 1.15, size * r)
  }

  private flush() {
    this.object(this.solid, 0, 0, 0)
    const glow = this.halos.mesh()
    this.ambient.push(glow.material)
    this.parent.add(glow)
  }

  beginBackdrop() {
    this.flush()
    this.solid = new Batch()
    this.halos = new Batch()
    this.parent = this.backdrop
    this.backdrop.userData.backdrop = true
    this.root.add(this.backdrop)
  }

  finish() {
    this.flush()
    const [, , , , , motes, drift] = this.theme
    const clock = { value: 0 }
    const particles = weather(clock, motes, drift)
    this.backdrop.add(particles)
    const ambient = this.ambient
    const animations = this.motion
    return {
      root: this.root,
      update(time: number, reduced: boolean) {
        const t = reduced ? 0 : time
        clock.value = t
        for (const mat of ambient) mat.opacity = reduced ? 0.39 : 0.65 + 0.068 * Math.sin(t * 3.73)
        particles.visible = !reduced
        for (const fn of animations) fn(t)
      },
    }
  }
}

function weather(clock: { value: number }, tint: number, drift: number) {
  const rand = seeded(7411),
    geometry = new T.BufferGeometry()
  const xyz = new Float32Array((drift > 0 ? 188 : 390) * 3)
  for (let i = 0; i < xyz.length; i++) xyz[i] = rand()
  geometry.setAttribute('position', new T.BufferAttribute(xyz, 3))
  const snowing = tint === 0xffffff || tint === 0xfffaff || tint === 0xffe4fe
  const material = new T.ShaderMaterial({
    uniforms: { clock, tint: { value: new T.Color(tint) }, drift: { value: drift } },
    transparent: true,
    depthWrite: false,
    blending: drift > 0 ? T.AdditiveBlending : T.NormalBlending,
    vertexShader: `
      uniform float clock,drift;
      varying float seed,fade;
      void main(){
        float age=fract(position.y+clock*.068*drift*(1.+position.z));
        vec3 p=vec3(position.x*46.-23.,-5.6+age*20.,-2.5-8.*position.z);
        p.x+=1.6*sin(7.*position.z+age*11.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        seed=position.y*40.+clock*1.91;
        fade=(.56+.32*sin(seed))*smoothstep(.02,.19,age)*(1.-smoothstep(.82,1.,age));
        gl_PointSize=clamp((1.-position.z*.68)*${snowing ? '131.' : drift < 0 ? '249.' : '147.'}/gl_Position.w,1.,10.);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying float seed,fade;
      void main(){
        vec2 q = gl_PointCoord - .5;
        ${drift < 0 && !snowing ? 'q=mat2(cos(seed),-sin(seed),sin(seed),cos(seed))*q; q.y*=1.9;' : ''}
        gl_FragColor=vec4(tint,fade*(1.-smoothstep(.31,.49,length(q))));
        #include <colorspace_fragment>
      }`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  return points
}

export function beam(
  b: Batch,
  c: number,
  x: number,
  y: number,
  x2: number,
  y2: number,
  z: number,
  w: number,
  d = w,
) {
  b.box(
    c,
    (x + x2) * 0.5,
    (y + y2) * 0.5,
    z,
    Math.hypot(x2 - x, y2 - y) + 0.023,
    w,
    d,
    Math.atan2(y2 - y, x2 - x),
  )
}

export function swag(
  set: HolidaySet,
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  bulbs: number[],
) {
  const n = Math.ceil(width / 0.54),
    b = set.solid
  for (let i = 0; i <= n; i++) {
    const t = i / n - 0.5,
      xx = x + t * width,
      yy = y + depth * (4 * t * t - 1)
    if (i < n) beam(b, iron, xx, yy, xx + width / n, y + depth * (4 * (t + 1 / n) ** 2 - 1), z, 0.056)
    b.barrel(iron, xx, yy - 0.083, z, 0.057, 0.16)
    set.light(xx, yy - 0.206, z, 0.101, bulbs[i % bulbs.length])
  }
}

export function lamp(
  set: HolidaySet,
  x: number,
  y: number,
  z: number,
  r: number,
  flame: number,
  metal = bronze,
) {
  const b = set.solid
  b.barrel(flame, x, y, z, 0.32 * r, 0.83 * r)
  b.cone(metal, x, y + 0.65 * r, z, 0.51 * r, 0.5 * r)
  for (const s of sides) {
    b.barrel(metal, x, y + s * 0.43 * r, z, 0.44 * r, 0.104 * r)
    b.box(iron, x + s * 0.25 * r, y, z + 0.246 * r, 0.064 * r, 0.87 * r, 0.071 * r)
  }
  b.ring(metal, x, y + r, z, 0.146 * r, 0.04 * r)
  set.light(x, y, z + 0.326 * r, 0.174 * r, flame, 19)
}

export function pine(b: Batch, x: number, y: number, z: number, r: number, c: number, cap: number) {
  b.barrel(0x48283b, x, y + 0.65 * r, z, 0.14 * r, 1.3 * r)
  for (let i = 0; i < 4; i++) {
    const w = (1.34 - i * 0.233) * r,
      h = (1.41 + i * 0.771) * r
    b.cone(c, x, y + h, z, w, 1.934 * r)
    b.cone(cap, x, y + h + 0.214 * r, z, w * 0.937, 1.937 * r)
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.616
      const xx = x + w * 0.718 * Math.sin(a),
        zz = z + w * 0.712 * Math.cos(a)
      const d = w * (0.246 + 0.043 * Math.cos(3 * j + i))
      b.ball(cap, xx, y + h - 0.609 * r, zz, d, d * 0.711, d)
    }
  }
}

export function blossom(b: Batch, x: number, y: number, z: number, r: number, c: number) {
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4
    b.ball(c, x + 0.578 * r * Math.cos(a), y + 0.578 * r * Math.sin(a), z, r * 0.44, r * 0.44, r * 0.24)
  }
  b.ball(gold, x, y, z + r * 0.17, 0.38 * r)
}

export function pumpkin(b: Batch, x: number, y: number, z: number, r: number, halloween = false) {
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI * 2) / 7
    b.ball(
      i % 2 ? 0xef6621 : 0xff7725,
      x + r * 0.57 * Math.sin(a),
      y,
      z + r * 0.57 * Math.cos(a),
      r * 0.51,
      r * 0.874,
      r * 0.49,
    )
  }
  b.barrel(0x4e742e, x + r * 0.063, y + r * 0.92, z, r * 0.147, r * 0.54, -0.33)
  if (!halloween) return
  for (const s of sides) {
    b.box(0x432045, x + s * 0.41 * r, y + 0.169 * r, z + 0.986 * r, 0.53 * r, 0.25 * r, 0.14 * r, s * 0.41)
    b.box(
      0xffdb39,
      x + s * 0.41 * r,
      y + 0.169 * r,
      z + 1.079 * r,
      0.389 * r,
      0.13 * r,
      0.099 * r,
      s * 0.41,
      false,
    )
  }
  for (let i = -3; i <= 3; i++) {
    const yy = y + r * (i * i * 0.024 - 0.42)
    b.box(0x412542, x + i * 0.17 * r, yy, z + 1.04 * r, 0.188 * r, 0.217 * r, 0.084 * r)
    if (i % 3 !== 1)
      b.box(0xffc43d, x + i * 0.17 * r, yy, z + 1.096 * r, 0.165 * r, 0.117 * r, 0.072 * r, 0, false)
  }
}

export function heart(b: Batch, x: number, y: number, z: number, r: number, c: number) {
  b.box(c, x, y, z, 1.13 * r, 1.13 * r, 0.12 * r, Math.PI / 4)
  for (const s of sides) b.disc(c, x + s * 0.39 * r, y + 0.39 * r, z, 0.562 * r, 0.141 * r)
}

export function clover(b: Batch, x: number, y: number, z: number, r: number, c: number) {
  b.box(c, x + 0.175 * r, y - 0.56 * r, z, 0.19 * r, 1.04 * r, 0.118 * r, 0.34)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    b.disc(c, x + 0.53 * r * Math.sin(a), y + 0.53 * r * Math.cos(a), z + 0.065 * r, r * 0.472, 0.122 * r)
  }
}
