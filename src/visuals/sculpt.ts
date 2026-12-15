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
    g.deleteAttribute('uv')
    g.scale(...scale).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)))
    this.pieces.push(g.translate(...at))
  }

  ball(color: number, at: Point, size: Point, tilt = 0, segments = 12) {
    this.add(new THREE.SphereGeometry(1, segments, Math.ceil(segments * 0.68)), color, at, size, [0, 0, tilt])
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
  profile(tint: number, rings: [y: number, width: number, depth: number, shade?: number][]) {
    const xyz: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    const sides = 18
    rings.forEach(([height, width, depth], i) => {
      for (let j = 0; j < sides; j++) {
        const a = (j * Math.PI * 2) / sides
        xyz.push(width * Math.cos(a), height, depth * Math.sin(a))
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

  /** Sweep a varying radius along a spline for locks of fur, claws and horns.
   * Knots supply x, y, z and radius. Index the seam only once for smooth shading. */
  tuft(color: Tint, knots: Knot[], steps = (knots.length - 1) * 3, sides = 8) {
    const curve = new THREE.CatmullRomCurve3(knots.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
    const { normals, binormals } = curve.computeFrenetFrames(steps, false)
    const xyz: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    const v = new THREE.Vector3()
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
        if (i === steps) continue
        const m = i * sides + s
        const n = i * sides + ((s + 1) % sides)
        indices.push(m, n, m + sides, n, n + sides, m + sides)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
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
