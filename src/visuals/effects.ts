import * as T from 'three'
import { DODGE, FIGHTERS, isAttack, STAGE } from '../sim/rules'
import type { Fighter, GameState, MatchEvent } from '../types'
import { WorkshopMesh } from './workshopMesh'

const { PI, cos, sin, min, max, abs } = Math
const TAU = 2 * PI
const white = 0xfffeee,
  amber = 0xffbb30,
  ice = 0x70eaff,
  ember = 0xff5125
const gold = 0xffc434,
  cherry = 0xff1036
const clamp = (t: number) => min(1, max(0, t))

function makeGift() {
  const box = new WorkshopMesh()
  box.box(cherry, 0, -0.04, 0, 0.58, 0.5, 0.55)
  box.box(0x840c3e, 0, 0.114, 0, 0.6, 0.032, 0.58)
  box.box(cherry, 0, 0.18, 0, 0.63, 0.11, 0.61)
  box.box(gold, 0, -0.02, 0, 0.136, 0.56, 0.632)
  box.box(gold, 0, -0.02, 0, 0.65, 0.56, 0.13)
  box.box(0xfff2a4, 0, -0.02, 0, 0.039, 0.563, 0.635, 0, false)
  box.box(0xfff2a4, 0, -0.02, 0, 0.654, 0.563, 0.039, 0, false)
  for (const side of [-1, 1]) {
    box.ring(gold, side * 0.108, 0.338, 0, 0.096, 0.041)
    box.box(gold, side * 0.168, 0.228, 0.03, 0.29, 0.06, 0.11, -side * 0.34)
    box.star(white, 0, -0.018, side * 0.318, 0.111)
  }
  box.ball(0xffff9b, 0, 0.27, 0.033, 0.073)
  return box.mesh()
}

function makeSleigh() {
  const s = new WorkshopMesh()
  for (const side of [-1, 1]) {
    const z = side * 0.49
    s.box(gold, 0, 0.09, z, 2.31, 0.084, 0.088)
    s.ring(gold, 1.16, 0.35, z, 0.26, 0.049, PI * 1.5)
    for (const x of [-0.86, 0.8]) s.box(gold, x, 0.27, z, 0.078, 0.37, 0.066, -0.28)
    s.box(0xb71038, 0, 0.47, z, 2.12, 0.3, 0.108)
    s.box(gold, 0, 0.32, z, 2.12, 0.038, 0.123)
    s.box(gold, 0, 0.617, z, 2.19, 0.059, 0.113)
    s.box(cherry, -1.042, 0.776, z, 0.192, 0.843, 0.132, 0.328)
    s.box(0xb71038, -0.915, 0.716, z, 0.284, 0.708, 0.119, 0.558)
    s.box(gold, -0.871, 0.859, z, 0.107, 0.668, 0.141, 0.764)
    s.ball(gold, -1.206, 1.18, z, 0.128)
    s.box(0xb71038, 0.938, 0.62, z, 0.29, 0.69, 0.114, -0.745)
    s.box(gold, 0.846, 0.803, z, 0.112, 0.689, 0.125, -1.022)
    s.box(cherry, 1.1, 0.66, z, 0.236, 0.666, 0.132, -0.54)
    s.ring(gold, 1.316, 0.93, z, 0.162, 0.057)
    s.star(gold, 0.08, 0.55, z + 0.083, 0.159)
    for (const x of [-0.68, -0.36, 0.52, 0.84]) s.ball(gold, x, 0.501, z + 0.073, 0.05)
  }
  s.box(gold, -1.172, 1.17, 0, 0.244, 0.132, 1.17)
  s.box(cherry, 1.166, 0.785, 0, 0.17, 0.285, 0.985, -0.54)
  return s.mesh()
}

// Six interlocking chain spokes. Scale the whole assembly to the actual burst radius.
function makeChains() {
  const geometry = new T.TorusGeometry(1, 0.22, 7, 12)
  const normal = geometry.attributes.normal
  const shades = new T.BufferAttribute(new Float32Array(normal.count * 3), 3)
  for (let i = 0; i < normal.count; i++) {
    const light = 0.27 + 0.92 * max(0, 0.81 * normal.getZ(i) + 0.58 * normal.getY(i))
    shades.setXYZ(i, light, light, light + 0.15)
  }
  geometry.setAttribute('color', shades)
  const links = new T.InstancedMesh(geometry, new T.MeshBasicMaterial({ vertexColors: true }), 6 * 10)
  const matrix = new T.Matrix4()
  const scale = new T.Vector3()
  const tint = new T.Color()
  for (let i = 0; i < links.count; i++) {
    const theta = (Math.floor(i / 10) * TAU) / 6
    const distance = 0.145 + 0.09 * (i % 10)
    matrix.makeRotationZ(theta).scale(scale.set(0.062, i % 2 ? 0.021 : 0.04, 0.047))
    matrix.setPosition(cos(theta) * distance, sin(theta) * distance, 0)
    links.setMatrixAt(i, matrix)
    links.setColorAt(i, tint.setHex(i % 2 ? 0xfb5a36 : 0xffbc67))
  }
  return links
}

/** All transient gradients, trails and sparks share one draw call. Keep the
 * index buffer static and upload only the occupied vertex range each frame. */
class Strokes {
  private positions = new T.BufferAttribute(new Float32Array(2048 * 4 * 3), 3).setUsage(T.DynamicDrawUsage)
  private colors = new T.BufferAttribute(new Float32Array(2048 * 4 * 4), 4).setUsage(T.DynamicDrawUsage)
  private color = new T.Color()
  private cursor = 0
  readonly mesh = new T.Mesh(
    new T.BufferGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      vertexColors: true,
      side: T.DoubleSide,
      fog: false,
      depthWrite: false,
      forceSinglePass: true,
    }),
  )

  constructor() {
    const geometry = this.mesh.geometry
    const index: number[] = []
    for (let i = 0; i < this.positions.count; i += 4) index.push(i, i + 1, i + 2, i, i + 2, i + 3)
    geometry.setIndex(index)
    geometry.setAttribute('position', this.positions)
    geometry.setAttribute('color', this.colors)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 5
  }

  finish() {
    const count = this.cursor
    this.mesh.visible = count > 0
    this.mesh.geometry.setDrawRange(0, count * 1.5)
    if (count) {
      this.positions.clearUpdateRanges()
      this.colors.clearUpdateRanges()
      this.positions.addUpdateRange(0, count * 3)
      this.colors.addUpdateRange(0, count * 4)
      this.positions.needsUpdate = this.colors.needsUpdate = true
    }
    this.cursor = 0
  }

  private point(x: number, y: number, z: number, alpha: number) {
    if (this.cursor >= this.positions.count) return
    this.positions.setXYZ(this.cursor, x, y, z)
    this.colors.setXYZW(this.cursor++, this.color.r, this.color.g, this.color.b, alpha)
  }

  // A diamond aligned with the velocity vector (dx, dy) from center to tip.
  streak(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    width: number,
    color: number,
    alpha: number,
  ) {
    const w = width / max(0.001, Math.sqrt(dx * dx + dy * dy))
    this.color.setHex(color)
    this.point(x - dx, y - dy, z, alpha * 0.2)
    this.point(x - dy * w, y + dx * w, z, alpha)
    this.point(x + dx, y + dy, z, alpha)
    this.point(x + dy * w, y - dx * w, z, alpha)
  }

  // An annular sector with a feathered inner edge. For slashes, thin the tips.
  arc(
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    color: number,
    alpha: number,
    angle = 0,
    sweep = TAU,
    aspect = 1,
    taper = false,
  ) {
    const steps = Math.ceil(9 * abs(sweep))
    const inner = max(0, r - width)
    this.color.setHex(color)
    let ox = 0,
      oy = 0,
      ix = 0,
      iy = 0
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const a = angle + t * sweep
      const d = taper ? r - width * sin(PI * t) : inner
      const dx = cos(a),
        dy = sin(a) * aspect
      const u = x + r * dx,
        v = y + r * dy,
        s = x + d * dx,
        q = y + d * dy
      if (i) {
        this.point(ix, iy, z, 0)
        this.point(ox, oy, z, alpha)
        this.point(u, v, z, alpha)
        this.point(s, q, z, 0)
      }
      ox = u
      oy = v
      ix = s
      iy = q
    }
  }
}

type Puff = {
  type: 'spark' | 'pulse' | 'glint'
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: number
  age: number
  life: number
}

export class Effects {
  readonly root = new T.Group()
  private strokes = new Strokes()
  private gifts: T.Mesh[] = []
  private sleighs = [makeSleigh()]
  private chains = [makeChains()]
  private next = 0
  private pool: Puff[] = Array.from({ length: 128 }, () => ({
    type: 'spark',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 0,
    color: white,
    age: 0,
    life: 0,
  }))

  constructor() {
    const gift = makeGift()
    this.gifts = [gift, gift.clone(), gift.clone(), gift.clone()]
    this.sleighs.push(this.sleighs[0].clone())
    this.chains.push(this.chains[0].clone())
    this.root.add(this.strokes.mesh, ...this.gifts, ...this.sleighs, ...this.chains)
    this.reset()
  }

  reset() {
    for (const mesh of this.root.children) mesh.visible = false
    for (const p of this.pool) p.life = 0
    this.next = 0
  }

  private spawn(
    type: Puff['type'],
    x: number,
    y: number,
    size: number,
    color: number,
    life: number,
    vx = 0,
    vy = 0,
  ) {
    const p = this.pool[this.next]
    this.next = (this.next + 1) % this.pool.length
    p.type = type
    p.x = x
    p.y = y
    p.size = size
    p.color = color
    p.age = 0
    p.life = life
    p.vx = vx
    p.vy = vy
  }

  emit(event: MatchEvent, state: GameState) {
    const actor = state.fighters[event.player]
    const type = event.type
    let { x, y } = event
    let power = 1
    let tint = amber
    let count = 11
    switch (type) {
      case 'hit':
      case 'smash':
        x -= Math.sign(actor.vx) * 0.33
        if (type === 'smash') {
          power = 1.52
          tint = ember
          count = 19
        }
        break
      case 'block':
        tint = ice
        x += actor.facing * 0.69
        break
      case 'dodge':
        tint = ice
        power = 0.54
        count = 5
        break
      case 'land':
      case 'jump':
        if (type === 'jump') y -= 1
        for (let i = 0; i < 7; i++) {
          this.spawn('spark', x, y + 0.04, 0.12, white, 0.27, (i - 3) * 1.46, 1 + Math.random() * 1.9)
        }
        return
      case 'ready':
      case 'respawn':
      case 'ultimate':
        tint = type === 'respawn' ? ice : actor.id === 'santa' ? amber : ember
        this.spawn('pulse', x, y, 1.43, tint, 0.37)
        for (let i = 0; i < 12; i++) {
          this.spawn(
            'glint',
            x + sin(i * 2.4),
            y + cos(i * 2.4),
            0.15,
            tint,
            0.4 + 0.23 * Math.random(),
            0,
            2.5,
          )
        }
        return
      case 'explode':
        power = 1.45
        count = 24
        break
      case 'ko':
        power = 2.44
        count = 32
        tint = actor.id === 'santa' ? ice : ember
        // Keep the knock-out starburst visible inside the camera's margins.
        x = Math.sign(x) * min(abs(x), STAGE.edge + 2)
        y = min(STAGE.blast.ceiling - 2.6, max(STAGE.blast.floor + 2.4, y))
        break
      default:
        return
    }
    this.spawn('pulse', x, y, 1.09 * power, tint, 0.26)
    this.spawn('glint', x, y, 1.12 * power, white, 0.17)
    for (let i = 0; i < count; i++) {
      const theta = (TAU * (i + Math.random() * 0.8)) / count
      const speed = (3.2 + Math.random() * 6.3) * power
      const color = type === 'explode' && i % 2 ? cherry : i % 3 ? tint : white
      this.spawn(
        i % 4 ? 'spark' : 'glint',
        x,
        y,
        0.23 * power,
        color,
        0.19 + Math.random() * 0.22,
        speed * cos(theta),
        speed * sin(theta),
      )
    }
  }

  private glint(x: number, y: number, size: number, color: number, alpha: number) {
    this.strokes.streak(x, y, 1.24, 0.12 * size, size, size * 0.112, color, alpha)
    this.strokes.streak(x, y, 1.24, size * 0.81, -0.1 * size, size * 0.105, color, alpha)
  }

  private fighter(f: Fighter, index: number, time: number, reduced: boolean) {
    const { action, frame, facing, x } = f
    const y = f.y + 1
    const s = this.strokes
    const santa = f.id === 'santa'
    const glow = santa ? amber : ember
    const sleigh = this.sleighs[index]
    const chains = this.chains[index]
    sleigh.visible = chains.visible = false
    if (action === 'block') {
      // Rim-lit bubble with an asymmetric glint on the defending side.
      const radius = 1.43 + 0.025 * sin(time * 6)
      s.arc(x, y + 0.22, 1, radius, radius, 0x238ffd, 0.39)
      s.arc(x, y + 0.22, 1, radius, 0.105, ice, 0.94)
      s.arc(x, y + 0.22, 1, radius - 0.074, 0.078, white, 0.88, facing > 0 ? 0.29 : 1.91, 0.91, 1, true)
      return
    }
    if (action === 'dodge' && frame < DODGE.safeFrames) {
      const k = frame / DODGE.safeFrames
      for (let i = 0; i < 4; i++) {
        s.streak(
          x - facing * (0.71 + 0.19 * sin(7 * k + i)),
          y - 0.56 + i * 0.295,
          0.68,
          facing * (1 + 0.27 * cos(i * 5)),
          -0.024,
          0.047,
          ice,
          0.71 * (1 - k),
        )
      }
      return
    }
    if (!isAttack(action)) return
    const move = FIGHTERS[f.id].moves[action]
    const active = frame - move.startup
    const end = active - move.active
    if (end >= 6) return
    const weight = 1 - clamp(end / 6)
    const forward = facing > 0 ? 0 : PI
    if (move.kind === 'burst') {
      const radius = move.reach
      const wind = frame / move.startup
      // The thin telegraph is the full damage radius, even with reduced VFX.
      if (active < 0) {
        s.arc(x, y, -0.55, radius, 0.106, glow, 0.18 + 0.49 * wind)
        s.arc(x, y, -0.55, 1.5 + 0.56 * wind, 0.4, 0xf43a84, 0.58)
      } else {
        const k = min(1, (active + 1) / 3)
        s.arc(x, y, -0.5, radius, 0.48, 0xe43961, 0.8 * weight)
        s.arc(x, y, -0.5, radius * k, 0.11, amber, weight)
        if (!reduced) {
          chains.visible = true
          chains.position.set(x, y, -0.59)
          chains.rotation.z = 0.23 + active * 0.018
          chains.scale.setScalar(radius * k * weight)
        }
      }
      return
    }
    if (move.kind === 'present') {
      if (active < 0) this.glint(x + 0.76 * facing, y + 0.22, (frame / move.startup) * 0.45, amber, 0.85)
      return
    }
    if (move.kind === 'charge') {
      if (santa) {
        const rise = clamp((frame + 1) / move.startup) * weight
        sleigh.visible = true
        sleigh.position.set(x, f.y, 0)
        sleigh.scale.set(facing * rise, rise, rise)
      }
      if (active < 0) return
      s.arc(x, y, 0.76, move.reach * 0.93, 0.28, glow, 0.91 * weight, forward - 0.95, 1.9, 0.88, true)
      if (!reduced)
        for (let i = 0; i < 6; i++) {
          const length = 1.05 + 0.39 * sin(frame * 0.38 + i * 8)
          s.streak(
            x - length * facing,
            y + 0.275 * i - 0.71,
            -0.73,
            length * facing,
            0,
            0.084,
            i % 2 ? glow : white,
            0.82 * weight,
          )
        }
      return
    }
    if (action === 'recovery') {
      if (active >= 0) {
        for (const side of [-1, 1]) {
          s.arc(x, y, 0.44, 0.97, 0.16, glow, 0.87 * weight, side > 0 ? -1.46 : 2.02, 2.58, 1.65, true)
        }
      }
      return
    }
    if (active < -2) return
    const phase = clamp((active + 2) / (move.active + 2))
    const heavy = action === 'heavy'
    const span = action === 'grab' ? 0.63 : heavy ? 1.64 : 1.13
    const theta = forward + facing * span * (0.81 - 0.62 * phase)
    const fade = clamp((active + 3) / 3) * weight
    const r = move.reach * (0.95 + 0.05 * phase)
    const width = heavy ? 0.39 : 0.242
    s.arc(x, y, 0.62, r, width, glow, 0.92 * fade, theta, -facing * span, 0.79, true)
    s.arc(x, y, 0.62, r, 0.066, white, fade, theta, -facing * span, 0.79, true)
    if (!reduced && heavy) {
      s.arc(
        x,
        y,
        0.62,
        r - 0.24,
        0.123,
        amber,
        0.77 * fade,
        theta - facing * 0.25,
        -facing * span,
        0.79,
        true,
      )
    }
  }

  update(state: GameState, dt: number, time: number, reduced: boolean) {
    for (let i = 0; i < state.fighters.length; i++) this.fighter(state.fighters[i], i, time, reduced)
    for (let i = 0; i < this.gifts.length; i++) {
      const p = state.projectiles[i]
      const gift = this.gifts[i]
      gift.visible = !!p?.active
      if (!gift.visible) continue
      const direction = Math.sign(p.vx)
      gift.position.set(p.x, p.y, 0.51)
      gift.rotation.set(0.19, time * 3, -time * 7 * direction)
      if (!reduced) {
        this.strokes.streak(
          p.x - direction * 0.57,
          p.y - p.vy * 0.051,
          0.37,
          direction * 0.86,
          p.vy * 0.072,
          0.123,
          amber,
          0.86,
        )
        this.glint(p.x - direction * 0.42, p.y + 0.24 * sin(18 * time), 0.19, white, 0.96)
      }
    }
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i]
      if (!p.life) continue
      const t = p.age / p.life
      p.age += dt
      if (p.age >= p.life) p.life = 0
      if (reduced && p.type !== 'pulse' && i % 4) continue
      const fade = 1 - t
      const x = p.x + p.vx * p.age * (1 - 0.45 * t)
      const y = p.y + p.vy * p.age * (1 - 0.45 * t)
      if (p.type === 'pulse') {
        const r = p.size * (1 - 0.87 * fade ** 3)
        this.strokes.arc(x, y, 1, r, r * 0.42, p.color, 0.81 * fade)
        this.strokes.arc(x, y, 1, r, 0.055, white, 0.94 * fade)
      } else if (p.type === 'glint') {
        this.glint(x, y, p.size * fade, p.color, fade)
      } else {
        const d = (p.size * fade) / max(1, Math.sqrt(p.vx ** 2 + p.vy ** 2))
        this.strokes.streak(
          x,
          y - 4.8 * p.age ** 2,
          1.19,
          p.vx * d,
          p.vy * d,
          p.size * 0.27 * fade,
          p.color,
          fade,
        )
      }
    }
    this.strokes.finish()
  }
}
