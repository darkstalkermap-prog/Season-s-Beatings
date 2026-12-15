import * as T from 'three'
import { STAGES } from '../sim/rules'
import { WorkshopMesh as Batch } from './workshopMesh'
import { buildPalace } from './kingdomPalace'
import { aurora, valley, seeded, type Clock } from './kingdomSky'

const silver = 0xbacff3,
  white = 0xf1ffff,
  indigo = 0x212766,
  sapphire = 0x1655aa,
  sapphireLight = 0x4a94eb
const aqua = 0x82fbff,
  violet = 0xc39eff

function snowflake(b: Batch, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const sx = Math.sin(a),
      sy = Math.cos(a)
    b.box(white, x + sx * r * 0.49, y + sy * r * 0.49, z, 0.104 * r, 0.91 * r, 0.044, -a, false)
    b.box(
      aqua,
      x + sx * r * 0.88,
      y + sy * r * 0.88,
      z + 0.014,
      0.138 * r,
      0.138 * r,
      0.055,
      -a + Math.PI / 4,
      false,
    )
    for (const s of [-1, 1]) {
      const tx = sx * 0.61 + s * sy * 0.127,
        ty = sy * 0.61 - s * sx * 0.127
      b.box(white, x + tx * r, y + ty * r, z, 0.079 * r, 0.381 * r, 0.04, -a - (s * Math.PI) / 4, false)
    }
  }
  b.disc(aqua, x, y, z + 0.031, 0.24 * r, 0.068)
  b.disc(white, x, y, z + 0.091, 0.14 * r, 0.064)
}

function bridge(b: Batch, glow: Batch) {
  const { edge, platforms } = STAGES.kingdom
  const width = 2 * edge
  const rand = seeded(711)
  // Silver-edged arches continue below the board and into the ice.
  for (let i = -2; i <= 2; i++) {
    const x = i * 5.95
    b.box(indigo, x, -10, -1, 1.03, 17.6, 1.76)
    b.box(sapphire, x, -8, -0.17, 0.61, 13, 0.41)
    b.box(silver, x, -8, 0.053, 0.114, 12, 0.123)
    for (const y of [-2.15, -2.54, -4.61, -4.96]) b.box(sapphireLight, x, y, -1, 1.37, 0.18, 1.95)
    if (i === 2) continue
    const mid = x + 2.975
    b.ring(indigo, mid, -4.8, -0.9, 2.99, 0.38, Math.PI)
    b.ring(sapphireLight, mid, -4.8, -0.49, 2.91, 0.18, Math.PI)
    b.ring(silver, mid, -4.8, -0.33, 2.68, 0.058, Math.PI)
  }

  b.box(indigo, 0, -1.02, -0.36, width, 1.46, 2.97)
  b.box(sapphire, 0, -1.03, -0.33, width + 0.06, 0.96, 3.02)
  b.box(silver, 0, -1.48, -0.33, width + 0.096, 0.113, 3.11)
  b.box(silver, 0, -0.52, -0.33, width + 0.098, 0.106, 3.11)
  b.box(sapphireLight, 0, -0.37, -0.34, width + 0.121, 0.22, 3.21)
  b.box(white, 0, -0.141, -0.34, width + 0.055, 0.282, 3.15)
  b.box(aqua, 0, -0.375, -0.33, width + 0.108, 0.068, 3.25, 0, false)
  for (let i = -19; i <= 19; i++) {
    const x = i * 0.624
    b.box(sapphireLight, x, -1.01, 1.19, 0.516, 0.516, 0.081, Math.PI / 4)
    b.box(indigo, x, -1.01, 1.24, 0.401, 0.401, 0.09, Math.PI / 4)
    b.box(i % 2 === 0 ? aqua : violet, x, -1.01, 1.31, 0.203, 0.203, 0.076, Math.PI / 4, false)
    glow.glow(aqua, x, -1.01, 1.37, 0.801)
  }
  for (let i = -34; i <= 34; i++) {
    const x = i * 0.36,
      h = 0.38 + rand() ** 1.8 * 1.17
    b.cone(i % 2 === 0 ? 0x79caf6 : 0x6593ed, x, -1.58 - h * 0.49, 1.04, 0.186, h, Math.PI)
    b.cone(aqua, x - 0.069, -1.62 - h * 0.28, 1.142, 0.052, h * 0.56, Math.PI)
    b.ball(white, x, -0.179, 1.189, 0.31, 0.087 + rand() * 0.13, 0.129)
  }
  for (const x of [-11.92, -6.24, 0, 6.24, 11.92]) {
    const radius = x === 0 ? 1.04 : 0.69
    if (x === 0) {
      for (const s of [-1, 1]) {
        b.box(silver, s * 1.28, -1.26, 1.45, 2.36, 0.126, 0.136, s * 0.42)
        b.box(sapphireLight, s * 1.22, -1.6, 1.42, 1.9, 0.102, 0.11, s * 0.49)
      }
    }
    b.disc(indigo, x, -1.31, 1.49, radius * 1.07, 0.227)
    b.ring(silver, x, -1.31, 1.61, radius * 0.972, 0.087)
    b.disc(sapphire, x, -1.31, 1.67, radius * 0.831, 0.147)
    snowflake(b, x, -1.31, 1.805, radius * 0.865)
    glow.glow(0x63ceff, x, -1.31, 1.97, radius * 2.08)
  }
  for (const { left, right, y } of platforms) {
    const w = right - left,
      x = (right + left) / 2
    const light = y > 5 ? violet : aqua
    b.box(indigo, x, y - 0.287, -0.91, w, 0.284, 1.53)
    b.box(sapphire, x, y - 0.22, -0.91, w + 0.06, 0.135, 1.58)
    b.box(light, x, y - 0.316, -0.91, w + 0.07, 0.073, 1.62, 0, false)
    b.box(white, x, y - 0.088, -0.91, w + 0.07, 0.176, 1.66)
    for (const s of [-1, 1]) {
      const xx = x + s * (w / 2 - 0.17)
      b.box(silver, xx, y - 0.247, -0.9, 0.32, 0.32, 1.73, Math.PI / 4)
      b.box(indigo, xx, y - 0.247, -0.021, 0.231, 0.231, 0.061, Math.PI / 4)
      b.box(light, xx, y - 0.247, 0.024, 0.136, 0.136, 0.055, Math.PI / 4, false)
      glow.glow(light, xx, y - 0.247, 0.074, 0.92)
      for (let j = 0; j < 3; j++) {
        const h = 0.135 + rand() * 0.25
        b.cone(light, xx - s * (0.14 + j * 0.19), y - 0.388 - h * 0.46, -0.19, 0.106, h, Math.PI)
      }
    }
    b.disc(indigo, x, y - 0.296, -0.043, 0.303, 0.14)
    b.ring(light, x, y - 0.296, 0.041, 0.265, 0.036)
    snowflake(b, x, y - 0.296, 0.064, 0.198)
  }
}

function ice(clock: Clock) {
  return new T.ShaderMaterial({
    uniforms: { clock },
    vertexColors: true,
    vertexShader: `
      varying vec3 p;
      varying vec3 colorIn;
      void main(){
        p=position;
        colorIn=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 p;
      varying vec3 colorIn;
      uniform float clock;
      void main() {
        float sheen = smoothstep(.91,1.,sin(.83*p.x-.63*p.y-.55*clock));
        vec3 ice = colorIn * vec3(.94,1.02,1.08);
        if (abs(p.y)<.01 || p.y>2.) {
          float depth = p.y>2.? (p.z+.91)*1.22 : (p.z+.34)*.632;
          float flecks=fract(52.982*fract(dot(floor(p.xz*16.),vec2(.06711,.00583))));
          ice *= mix(vec3(.37,.67,.96),vec3(1.),smoothstep(-1.1,.88,depth));
          ice += vec3(.11,.074,.024)*(smoothstep(.94,1.,flecks)+.53*sheen);
          if(abs(p.y)<.01) {
            float frost=smoothstep(.45,.55,abs(depth));
            ice+=vec3(.061,.035,.05)*frost;
            ice*=.8+.2*smoothstep(.01,.057,abs(abs(depth)-.69));
          }
        } else {
          ice*=.92+sheen*.18;
          ice*=.31+.69*smoothstep(-4.2,-1.65,p.y);
        }
        gl_FragColor=vec4(ice,1.);
        #include <colorspace_fragment>
      }`,
  })
}

function flurries(clock: Clock) {
  const rand = seeded(81729),
    positions = new Float32Array(430 * 3)
  for (let i = 0; i < positions.length; i++) positions[i] = rand()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(positions, 3))
  const m = new T.ShaderMaterial({
    uniforms: { clock },
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying float alpha;
      void main(){
        float t=clock*(.019+position.z*.024);
        vec3 p=vec3(position.x*48.-24.,fract(position.y-t)*23.-8.,-2.4-11.*position.z);
        p.x+=1.2*sin(.34*p.y+position.z*25.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        float blink=pow(.5+.5*cos(clock*1.61+position.x*64.),9.);
        alpha=(.18+.61*blink)*smoothstep(-8.,-2.,p.y);
        gl_PointSize=clamp((73.+144.*blink)/gl_Position.w,1.,9.);
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){
        vec2 uv=abs(gl_PointCoord-.5);
        float d=min(uv.x,uv.y)*4.+max(uv.x,uv.y);
        gl_FragColor=vec4(.61,.96,1.,alpha*(1.-smoothstep(.21,.84,d)));
        #include <colorspace_fragment>
      }`,
  })
  const points = new T.Points(g, m)
  points.frustumCulled = false
  return points
}

export function createKingdom() {
  const root = new T.Group(),
    clock = { value: 0 }
  const deck = new Batch(),
    glow = new Batch()
  root.add(aurora(clock), valley())
  buildPalace(root, glow, clock)
  bridge(deck, glow)
  const snow = flurries(clock),
    halos = glow.mesh()
  root.add(new T.Mesh(deck.mesh().geometry, ice(clock)), snow, halos)
  return {
    root,
    update(time: number, reduced: boolean) {
      clock.value = reduced ? 0 : time
      snow.visible = !reduced
      halos.material.opacity = reduced ? 0.33 : 0.61 + 0.09 * Math.cos(time * 1.33)
    },
  }
}
