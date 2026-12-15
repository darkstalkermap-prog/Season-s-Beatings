import * as T from 'three'

const cube = new T.BoxGeometry()
const orb = new T.SphereGeometry(1, 7, 4)
const bulb = new T.OctahedronGeometry(1)
const cylinder = new T.CylinderGeometry(1, 1, 1, 12)
const button = new T.CylinderGeometry(1, 1, 1, 6)
const cone = new T.ConeGeometry(1, 1, 10)
const tip = new T.ConeGeometry(1, 1, 6)
const flare = new T.PlaneGeometry(1, 1)

/** Bake geometry, vertex lighting and distance haze once, avoiding a draw
 * call per ornament. Glows are a separate batch so opaque depth still wins. */
export class WorkshopMesh {
  private xyz: number[] = []
  private rgb: number[] = []
  private indices: number[] = []
  private uv: number[] = []
  private tint = new T.Color()
  private rotation = new T.Euler()
  private normal = new T.Vector3()
  private point = new T.Vector3()
  private turn = new T.Quaternion()

  constructor(private distance = 0) {}

  private stamp(
    shape: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle: number,
    tilt: number,
    lit: boolean,
  ) {
    const { position, normal, uv } = shape.attributes
    const first = this.xyz.length / 3
    const tint = this.tint.setHex(color)
    this.turn.setFromEuler(this.rotation.set(tilt, 0, angle, 'ZXY'))
    for (let i = 0; i < position.count; i++) {
      this.point
        .set(position.getX(i) * w, position.getY(i) * h, position.getZ(i) * d)
        .applyQuaternion(this.turn)
      this.xyz.push(x + this.point.x, y + this.point.y, z + this.point.z)
      if (shape === flare) this.uv.push(uv.getX(i), uv.getY(i))
      if (!lit) {
        this.rgb.push(tint.r, tint.g, tint.b)
        continue
      }
      const n = this.normal
        .set(normal.getX(i) / w, normal.getY(i) / h, normal.getZ(i) / d)
        .normalize()
        .applyQuaternion(this.turn)
      const shadow = 0.175 + Math.max(0, -0.43 * n.x + 0.74 * n.y + 0.53 * n.z) * 0.94
      const l = shadow * (1 - this.distance)
      this.rgb.push(
        l * tint.r + 0.012 * this.distance,
        l * tint.g + 0.024 * this.distance,
        (l + 0.095) * tint.b + 0.081 * this.distance,
      )
    }
    const index = shape.index
    if (index) {
      for (let i = 0; i < index.count; i++) this.indices.push(first + index.getX(i))
    } else {
      for (let i = 0; i < position.count; i++) this.indices.push(first + i)
    }
  }

  box(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
    lit = true,
  ) {
    this.stamp(cube, color, x, y, z, w, h, d, angle, 0, lit)
  }

  ball(color: number, x: number, y: number, z: number, w: number, h = w, d = w, lit = true) {
    this.stamp(lit ? orb : bulb, color, x, y, z, w, h, d, 0, 0, lit)
  }

  barrel(color: number, x: number, y: number, z: number, r: number, h: number, angle = 0) {
    this.stamp(r < 0.2 ? button : cylinder, color, x, y, z, r, h, r, angle, 0, true)
  }

  disc(color: number, x: number, y: number, z: number, r: number, d: number) {
    this.stamp(r < 0.14 ? button : cylinder, color, x, y, z, r, d, r, 0, Math.PI / 2, true)
  }

  cone(color: number, x: number, y: number, z: number, r: number, h: number, angle = 0) {
    this.stamp(r < 0.4 ? tip : cone, color, x, y, z, r, h, r, angle, 0, true)
  }

  ring(color: number, x: number, y: number, z: number, r: number, tube: number, arc = Math.PI * 2) {
    // Keep the large arched window smooth. Distant baubles and machinery
    // can use many fewer segments without losing their silhouettes.
    const sides = r < 0.4 ? 10 : r < 3 ? 20 : 36
    this.stamp(new T.TorusGeometry(r, tube, r < 3 ? 4 : 6, sides, arc), color, x, y, z, 1, 1, 1, 0, 0, true)
  }

  star(color: number, x: number, y: number, z: number, size: number) {
    const outline = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.49 : 1
      const a = (i * Math.PI) / 5
      if (i === 0) outline.moveTo(0, r)
      else outline.lineTo(-Math.sin(a) * r, Math.cos(a) * r)
    }
    outline.closePath()
    const g = new T.ExtrudeGeometry(outline, {
      depth: 0.08,
      bevelSize: 0.065,
      bevelThickness: 0.1,
      bevelSegments: 1,
    })
    this.stamp(g, color, x, y, z, size, size, size, 0, 0, true)
  }

  glow(color: number, x: number, y: number, z: number, diameter: number) {
    this.stamp(flare, color, x, y, z, diameter, diameter, 1, 0, 0, false)
  }

  mesh() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    geo.setIndex(this.indices)
    if (!this.uv.length) return new T.Mesh(geo, workshopLight())
    const mat = new T.MeshBasicMaterial({ vertexColors: true })
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')!
    const bloom = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    bloom.addColorStop(0, '#fff')
    bloom.addColorStop(0.14, '#ffffff88')
    bloom.addColorStop(0.35, '#ffffff30')
    bloom.addColorStop(0.7, '#ffffff09')
    bloom.addColorStop(1, '#ffffff00')
    ctx.fillStyle = bloom
    ctx.fillRect(0, 0, 64, 64)
    mat.map = new T.CanvasTexture(canvas)
    mat.transparent = true
    mat.depthWrite = false
    mat.blending = T.AdditiveBlending
    return new T.Mesh(geo, mat)
  }
}

// Static light pools and ambient occlusion without additional light or shadow
// passes. The stage moves only relative to the camera. Keep lighting in world
// coordinates so moving gears pass through the same pools as their frames.
function workshopLight() {
  return new T.ShaderMaterial({
    vertexColors: true,
    vertexShader: `
      varying vec3 pigment;
      varying vec3 world;
      void main() {
        pigment = color;
        world = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 pigment;
      varying vec3 world;
      float pool(vec2 delta) {
        return 1.0 / (1.0 + dot(delta, delta));
      }
      void main() {
        vec2 p = vec2(abs(world.x), world.y);
        vec3 tint = pigment;
        if (world.z < -2.5) {
          p = (p - vec2(0., 1.3)) / 1.4;
          float bulbs = pool((p - vec2(10.9, 5.9)) * .5) + pool((p - vec2(4.5, 6.0)) * .65);
          float fire = pool((p - vec2(10.8, -2.1)) * vec2(.32, .6))
            + pool((p - vec2(19.6, -.3)) * vec2(.58, .34));
          float ice = pool((p - vec2(8.0, 1.3)) * vec2(.4, .16));
          float fade = smoothstep(-6.5, -1.0, p.y) * (1.0 - smoothstep(3.5, 14.0, p.y));
          vec3 ambient = vec3(.25,.32,.53) + vec3(.12,.28,.6) * ice;
          vec3 spill = vec3(1.65,.82,.31) * (bulbs + fire);
          float brightness = (fade * .83 + .17) * (1.0 - smoothstep(12.0, 27.0, p.x));
          tint = (tint * (ambient + spill) + spill * .024 + vec3(.014,.03,.08) * ice) * brightness;
          tint += vec3(.003,.006,.019);
        } else {
          float fade = smoothstep(-4.2, -.9, p.y) * .78 + .22;
          float edge = pool((p - vec2(12.3, -.18)) * vec2(.74, 1.8));
          tint *= vec3(.87,.87,1.0) * fade + vec3(.43,.23,.04) * edge;
          if (pigment.r > .69 && pigment.g > .76 && pigment.b > .82) {
            float depth = p.y > 1.0 ? (world.z + .97) * 1.2 : (world.z + .37) * .62;
            float sparkle = fract(52.982 * fract(dot(floor(world.xz*14.), vec2(.06711,.00583))));
            tint *= vec3(.58,.78,1.) + vec3(.42,.24,.08) * smoothstep(-.85, 1., depth);
            tint += vec3(.11,.09,.05) * (smoothstep(.93, 1., sparkle) + smoothstep(.89, .99, abs(depth)));
          }
          if (world.z < 1.4 && p.y < -.53) {
            float shade = smoothstep(-.81, -.55, p.y);
            tint *= 1.0 - .65 * shade;
          }
        }
        gl_FragColor = vec4(tint, 1.);
        #include <colorspace_fragment>
      }
    `,
  })
}
