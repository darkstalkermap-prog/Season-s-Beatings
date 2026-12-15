import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Point = [number, number, number]
type Knot = [number, number, number, number]
type Tint = number | ((length: number, angle: number) => number)

/** Bake each joint's shapes into a single indexed, vertex-colored mesh at load. */
export class Sculpt {
  private pieces: THREE.BufferGeometry[] = []

  private add(g: THREE.BufferGeometry, tint: Tint, at: Point, scale: Point, rotation: Point) {
    const { position, normal, uv } = g.attributes
    const rgb = new THREE.Color()
    const colors = new Float32Array(position.count * 3)
    for (let i = 0; i < position.count; i++) {
      rgb.set(typeof tint === 'number' ? tint : tint(uv.getX(i), uv.getY(i)))
      // Soft, baked form shadow keeps details legible against a bright arena.
      const light = 0.86 + 0.29 * normal.getY(i)
      rgb.multiplyScalar(light)
      rgb.b += 0.026 * Math.max(0, -normal.getY(i))
      rgb.toArray(colors, 3 * i)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    if (!g.hasAttribute('brush'))
      g.setAttribute('brush', new THREE.BufferAttribute(new Float32Array(position.count * 3), 3))
    g.deleteAttribute('uv')
    g.scale(...scale).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)))
    this.pieces.push(g.translate(...at))
  }

  ball(color: number, at: Point, size: Point, tilt = 0, segments = 12) {
    this.add(new THREE.SphereGeometry(1, segments, Math.ceil(segments * 0.68)), color, at, size, [0, 0, tilt])
  }

  /** Flat faces catch the light as the caster turns. */
  gem(color: number, at: Point, size: Point, tilt = 0) {
    const g = new THREE.OctahedronGeometry(1)
    g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
    this.add(g, color, at, size, [0, 0, tilt])
  }

  band(color: number, at: Point, size: Point, top = 1, tilt = 0) {
    this.add(new THREE.CylinderGeometry(top, 1, 1, 16), color, at, size, [0, 0, tilt])
  }

  ring(
    color: number,
    at: Point,
    radius: number,
    tube: number,
    stretch: Point = [1, 1, 1],
    rotation: Point = [0, 0, 0],
    arc = Math.PI * 2,
  ) {
    this.add(new THREE.TorusGeometry(radius, tube, 6, 16, arc), color, at, stretch, rotation)
  }

  /** Stack elliptical cross-sections for shaped clothing and limbs. The
   * radius profile also controls the darker recesses between fabric folds. */
  profile(
    tint: number,
    rings: [y: number, width: number, depth: number, shade?: number, offsetZ?: number][],
  ) {
    const xyz: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    const sides = 18
    rings.forEach(([height, width, depth, , offsetZ = 0], i) => {
      for (let j = 0; j < sides; j++) {
        const a = (j * Math.PI * 2) / sides
        xyz.push(width * Math.cos(a), height, offsetZ + depth * Math.sin(a))
        uv.push(i, j / sides)
        if (!i) continue
        const u = i * sides + j
        const v = i * sides + ((j + 1) % sides)
        indices.push(u, v, u - sides, v, v - sides, u - sides)
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    const color = new THREE.Color()
    this.add(
      g,
      (i) =>
        color
          .setHex(tint)
          .multiplyScalar(rings[i][3] ?? 1)
          .getHex(),
      [0, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    )
  }

  /** Sample a colored patch in local space, winding from bottom left. */
  patch(
    columns: number,
    rows: number,
    vertex: (i: number, j: number) => [x: number, y: number, z: number, tint: number],
  ) {
    const xyz: number[] = [],
      uv: number[] = [],
      indices: number[] = [],
      colors: number[] = []
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= columns; i++) {
        const [x, y, z, tint] = vertex(i, j)
        xyz.push(x, y, z)
        uv.push(i, j)
        colors.push(tint)
        if (i && j) {
          const a = j * (columns + 1) + i
          const b = a - columns - 1
          indices.push(b - 1, b, a, a, a - 1, b - 1)
        }
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    this.add(g, (i, j) => colors[i + j * (columns + 1)], [0, 0, 0], [1, 1, 1], [0, 0, 0])
  }

  /** A flared cutaway hem. The side opening leaves room for high kicks.
   * Columns span the sweep from one lapel around the back to the other. */
  coat(color: number, trim: number, length: number) {
    const xyz: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    const rows = [0, 0.13, 0.72, 0.876, 0.902, 0.96, 1]
    const sides = 36
    for (let j = 0; j <= sides; j++) {
      const angle = 0.5 + ((2 * Math.PI - 1) * j) / sides
      const wave = Math.cos(12 * angle)
      const flare = 0.98 + 0.054 * wave
      for (let i = 0; i < rows.length; i++) {
        const t = rows[i]
        const width = 0.29 + 0.315 * t * flare
        const depth = 0.246 + 0.211 * t * flare
        const x = width * Math.sin(angle),
          z = depth * Math.cos(angle) - 0.284 * t
        const y = 0.135 - t * length * (0.771 - 0.392 * Math.cos(angle) - 0.045 * wave)
        xyz.push(x, y, z)
        uv.push(t, j)
        if (i && j) {
          const a = j * rows.length + i,
            b = a - rows.length
          indices.push(b - 1, b, a, a, a - 1, b - 1)
        }
      }
    }
    const cloth = new THREE.BufferGeometry()
    cloth.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
    cloth.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    const lining = cloth.clone()
    cloth.setIndex(indices)
    lining.setIndex(indices.reverse())
    for (const g of [cloth, lining]) {
      g.computeVertexNormals()
      this.add(
        g,
        (t, c) => ((t > 0.9 && t < 0.97) || c === 0 || c === sides ? trim : color),
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      )
    }
  }

  /** Sweep a varying radius along a spline for locks of fur, claws and horns.
   * Knots supply x, y, z and radius. Index the seam only once for smooth shading. */
  tuft(color: Tint, knots: Knot[], steps = (knots.length - 1) * 3, sides = 8) {
    const curve = new THREE.CatmullRomCurve3(knots.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
    const { normals, binormals } = curve.computeFrenetFrames(steps, false)
    const xyz: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    const v = new THREE.Vector3()
    const brush: number[] = []
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const k = curve.getUtoTmapping(t, 0) * (knots.length - 1)
      const j = Math.min(Math.floor(k), knots.length - 2)
      const radius = Math.max(0.0001, THREE.MathUtils.lerp(knots[j][3], knots[j + 1][3], k - j))
      const point = curve.getPointAt(t)
      for (let s = 0; s < sides; s++) {
        const a = (Math.PI * 2 * s) / sides
        v.copy(point)
          .addScaledVector(normals[i], Math.cos(a) * radius)
          .addScaledVector(binormals[i], Math.sin(a) * radius)
        xyz.push(v.x, v.y, v.z)
        uv.push(t, s / sides)
        // A unit circle keeps the stroke coordinates continuous across the seam.
        brush.push(t, Math.cos(a), Math.sin(a))
        if (i === steps) continue
        const m = i * sides + s
        const n = i * sides + ((s + 1) % sides)
        indices.push(m, n, m + sides, n, n + sides, m + sides)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
    g.setAttribute('brush', new THREE.Float32BufferAttribute(brush, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    this.add(g, color, [0, 0, 0], [1, 1, 1], [0, 0, 0])
  }

  bake() {
    const geometry = mergeGeometries(this.pieces)
    this.pieces.length = 0
    return geometry
  }

  finish(parent: THREE.Object3D, material: THREE.Material) {
    const mesh = new THREE.Mesh(this.bake(), material)
    parent.add(mesh)
    return mesh
  }
}
