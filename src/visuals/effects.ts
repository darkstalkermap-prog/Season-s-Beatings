import * as T from 'three'
import {
  BARRAGE,
  DODGE,
  FIGHTERS,
  FORTUNE,
  GOLD_TRAP,
  isAttack,
  isShot,
  PROJECTILE_CAPACITY,
  STAGES,
  VOLLEY,
  type Move,
} from '../sim/rules'
import type { Fighter, FighterId, GameState, MatchEvent, Projectile } from '../types'
import { createSteeds } from './midnightRide'
import { Sculpt } from './sculpt'
import { WorkshopMesh } from './workshopMesh'

const { PI, cos, sin, min, max, abs } = Math
const TAU = 2 * PI
const white = 0xfffeee,
  amber = 0xffbb30,
  ice = 0x70eaff,
  ember = 0xff5125
const gold = 0xffc434,
  cherry = 0xff1036,
  mint = 0x52ffd1,
  rose = 0xff4398,
  glacier = 0x2d82ff,
  violet = 0xa656ff,
  emerald = 0x24ee80
const rainbow = [0xff5854, gold, emerald, ice, violet]
const accent: Record<FighterId, number> = {
  santa: amber,
  krampus: ember,
  bunny: mint,
  frost: ice,
  horseman: 0xff721a,
  leprechaun: gold,
}
const secondary: Record<FighterId, number> = {
  santa: cherry,
  krampus: cherry,
  bunny: rose,
  frost: glacier,
  horseman: violet,
  leprechaun: emerald,
}
const clamp = (t: number) => min(1, max(0, t))

function makePumpkin() {
  const m = new Sculpt()
  for (let i = 0; i < 9; i++) {
    const a = (TAU * i) / 9
    m.ball(i % 2 ? 0xff7105 : 0xed4300, [0.207 * sin(a), 0, 0.207 * cos(a)], [0.181, 0.326, 0.181], 0, 10)
  }
  m.tuft(0x431832, [
    [0, 0.18, 0, 0.074],
    [0.054, 0.37, 0, 0.067],
    [-0.029, 0.465, 0, 0.038],
    [-0.124, 0.432, 0, 0],
  ])
  m.ball(0x468131, [0.139, 0.322, 0], [0.11, 0.04, 0.07], 0.35)
  for (const side of [-1, 1]) {
    m.gem(0x500825, [side * 0.16, 0.064, 0.353], [0.149, 0.112, 0.045], 0.41 * side)
    m.gem(0xffff8b, [side * 0.15, 0.065, 0.393], [0.097, 0.055, 0.026], 0.41 * side)
  }
  m.ball(0x490825, [0, -0.137, 0.315], [0.251, 0.089, 0.075])
  for (let i = -2; i <= 2; i++)
    m.gem(0xffda34, [i * 0.081, -0.149 + i * i * 0.014, 0.378 - i * i * 0.012], [0.062, 0.065, 0.026])
  return new T.Mesh(m.bake(), new T.MeshBasicMaterial({ vertexColors: true }))
}

function makeCoin() {
  const m = new WorkshopMesh()
  m.disc(0xff9503, 0, 0, 0, 0.306, 0.108)
  for (const side of [-1, 1]) {
    m.ring(0xffff85, 0, 0, side * 0.052, 0.281, 0.027)
    m.disc(0xffcf2c, 0, 0, side * 0.059, 0.238, 0.022)
    for (let i = 0; i < 4; i++) {
      const a = (TAU * i) / 4 + 0.24
      m.ball(0x945109, 0.109 * cos(a), 0.109 * sin(a), side * 0.077, 0.089, 0.089, 0.018)
      m.ball(0xffff69, 0.1 * cos(a), 0.1 * sin(a), side * 0.093, 0.076, 0.076, 0.013, false)
    }
  }
  return m.mesh()
}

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

// Bake the wavy rings into the shell so the decoration follows the tumbling egg.
function makeEgg(shell: number, stripe: number) {
  const geo = new T.SphereGeometry(1, 20, 20)
  const pos = geo.attributes.position
  const rgb = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
  const tint = new T.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const v = y + 0.115 * (1 - y * y) * cos(5 * Math.atan2(x, z))
    const r = (0.297 - 0.043 * v) * Math.sqrt(max(0, 1 - v * v) / max(1e-6, 1 - y * y))
    pos.setXYZ(i, x * r, v * 0.39, z * r)
    const band = abs(y)
    tint.setHex(band < 0.18 ? stripe : band < 0.36 ? white : band < 0.5 ? gold : shell)
    const spec = max(0, -0.42 * x + 0.62 * y + 0.66 * z)
    tint.multiplyScalar(0.49 + 0.58 * spec).addScalar(0.6 * spec ** 18)
    rgb.setXYZ(i, tint.r, tint.g, tint.b)
  }
  geo.setAttribute('color', rgb)
  return new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }))
}

function makeShard() {
  const geo = new T.OctahedronGeometry(1)
  const { position, normal } = geo.attributes
  const rgb = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  const tint = new T.Color()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    position.setXYZ(i, x > 0 ? 0.65 : x < 0 ? -0.46 : -0.19, position.getY(i) * 0.25, position.getZ(i) * 0.25)
    tint.setHex(x > 0 ? white : x < 0 ? glacier : normal.getY(i) > 0 ? ice : 0x318dff)
    tint.multiplyScalar(normal.getZ(i) > 0 ? 1.2 : 0.64)
    rgb.setXYZ(i, tint.r, tint.g, tint.b)
  }
  geo.setAttribute('color', rgb)
  return new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }))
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
  // Only one mesh per simulation slot. Swap shared geometries as slots are reused.
  private shapes = {
    present: makeGift(),
    egg: makeEgg(rose, mint),
    shard: makeShard(),
    pumpkin: makePumpkin(),
    coin: makeCoin(),
  }
  private festivalEgg = makeEgg(0x18ed9e, 0xc563ff)
  private projectiles: T.Mesh[] = Array.from({ length: PROJECTILE_CAPACITY }, () =>
    this.shapes.present.clone(),
  )
  private sleighs = [makeSleigh()]
  private chains = [makeChains()]
  private steeds = createSteeds()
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
    this.sleighs.push(this.sleighs[0].clone())
    this.chains.push(this.chains[0].clone())
    this.root.add(
      this.strokes.mesh,
      ...this.projectiles,
      ...this.sleighs,
      ...this.chains,
      ...this.steeds.map((s) => s.root),
    )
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
        tint = actor.id === 'leprechaun' ? emerald : ice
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
        tint = type === 'respawn' ? ice : accent[actor.id]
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
        tint = accent[actor.id]
        power = actor.id === 'frost' ? 1.05 : 1.45
        count = actor.id === 'santa' ? 24 : 18
        break
      case 'ko': {
        const stage = STAGES[state.stage]
        power = 2.44
        count = 32
        tint = actor.id === 'santa' ? ice : accent[actor.id]
        // Keep the knock-out starburst visible inside the camera's margins.
        x = Math.sign(x) * min(abs(x), stage.edge + 2)
        y = min(stage.blast.ceiling - 2.6, max(stage.blast.floor + 2.4, y))
        break
      }
      default:
        return
    }
    this.spawn('pulse', x, y, 1.09 * power, tint, 0.26)
    this.spawn('glint', x, y, 1.12 * power, white, 0.17)
    const flash = secondary[actor.id]
    for (let i = 0; i < count; i++) {
      const theta = (TAU * (i + Math.random() * 0.8)) / count
      const speed = (3.2 + Math.random() * 6.3) * power
      const color = type === 'explode' && i % 2 ? flash : i % 3 ? tint : white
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

  private snowflake(x: number, y: number, z: number, r: number, angle: number, fade: number) {
    for (let i = 0; i < 6; i++) {
      const a = angle + (i * PI) / 3
      const dx = r * cos(a),
        dy = r * sin(a)
      this.strokes.streak(x + dx * 0.49, y + dy * 0.49, z, dx * 0.51, dy * 0.51, r * 0.07, ice, fade)
      for (let side = -1; side <= 1; side += 2) {
        const sx = 0.12 * dx - side * 0.13 * dy,
          sy = 0.12 * dy + side * 0.13 * dx
        this.strokes.streak(x + dx * 0.54 + sx, y + dy * 0.54 + sy, z, sx, sy, r * 0.045, white, fade)
      }
    }
  }

  private status(f: Fighter, time: number, reduced: boolean) {
    if (f.action === 'ko') return
    const { x, y } = f
    for (let i = 0; i < f.fortune + f.terror; i++) {
      const a = (reduced ? 0 : time * 3) + (TAU * i) / 3
      const u = x - f.facing * (0.873 + 0.166 * cos(a)),
        v = y + 0.73 + i * 0.273 + 0.074 * sin(a)
      if (f.fortune) this.glint(u, v, 0.113, gold, 0.97)
      else this.strokes.streak(u, v, -0.35, -f.facing * 0.079, 0.177, 0.074, i % 2 ? violet : ember, 0.86)
    }
    if (f.slow) {
      // Orbit the boots so the impaired movement stays legible during attacks.
      const fade = min(1, f.slow / 10)
      this.strokes.arc(x, y + 0.14, 0.72, 0.89, 0.32, ice, 0.87 * fade, 0, TAU, 0.19)
      for (let i = 0; i < 3; i++) {
        const a = (reduced ? 0.45 : time * 4) + (i * TAU) / 3
        this.snowflake(x + 0.85 * cos(a), y + 0.42 + 0.21 * sin(a), 0.93 * sin(a), 0.19, a, fade)
      }
    } else if (f.momentum > 0.1 && abs(f.vx) > 1) {
      const dir = Math.sign(f.vx)
      for (let i = 0; i < (reduced ? 1 : 5); i++) {
        const phase = (time * 3 + i / 5) % 1
        const length = (0.25 + phase) * f.momentum
        this.strokes.streak(
          x - dir * (0.65 + length),
          y + 0.18 + 0.13 * i,
          -0.19,
          dir * length,
          0.04,
          0.066,
          i % 2 ? gold : mint,
          f.momentum * (1 - phase),
        )
      }
    }
  }

  private luckBurst(f: Fighter, move: Move, active: number, weight: number, reduced: boolean) {
    const s = this.strokes
    const x = f.x,
      y = f.y + 1
    const spin = reduced ? 0 : f.frame * 0.047
    const expansion = clamp((active + 2) / 4)
    const r = move.reach
    s.arc(x, y, -0.55, r, 0.084 + expansion * 0.32, emerald, (0.51 + 0.45 * expansion) * weight)
    if (!expansion) return
    // Four lobes blossom from the caster. Keep the space in front of both fighters clear.
    for (let i = 0; i < 4; i++) {
      const a = spin + (PI / 2) * i
      const dx = 0.535 * r * cos(a) * expansion,
        dy = 0.535 * r * sin(a) * expansion
      s.arc(x + dx, y + dy, -0.6, 0.415 * r * expansion, 0.48 * expansion, emerald, 0.88 * weight)
      this.glint(x + 1.69 * dx, y + 1.69 * dy, 0.22 * weight, white, weight)
      if (!reduced) s.arc(x, y, -0.48, r - 0.123, 0.14, gold, weight, a - 0.42, 0.94, 1, true)
    }
  }

  private goldTrap(p: Projectile, time: number, reduced: boolean) {
    const s = this.strokes
    const { reach, height } = FIGHTERS.leprechaun.moves.ultimate
    const { x, y } = p
    const armed = !p.arming
    const progress = 1 - p.arming / GOLD_TRAP.arming
    const color = armed ? cherry : gold
    const floor = y - 0.4
    // Non-damaging windup fills in gold before the red perimeter ignites.
    s.arc(x, floor + 0.216, 0.93, reach, 0.31, color, 1, 0, TAU, 0.169)
    s.arc(x, floor + 0.216, 0.93, reach * progress, 0.59, armed ? ember : emerald, 0.89, 0, TAU, 0.169)
    for (let i = -1; i <= 1; i += 2) {
      s.streak(x + i * reach, floor + height * 0.5, -0.26, 0, height * 0.5, 0.078, color, 0.91)
      this.glint(x + i * reach, floor + height, 0.133, color, 0.98)
    }
    if (reduced) return
    for (let i = 0; i < 6; i++) {
      const k = (time * 1.67 + i / 6) % 1
      const dx = (i % 2 ? 1 : -1) * reach * (0.28 + 0.11 * i)
      this.glint(x + dx, floor + 0.162 + k * 1.27, 0.142 * (1 - k), i % 2 ? gold : white, 1 - k)
    }
  }

  private frostBurst(f: Fighter, move: Move, active: number, weight: number, reduced: boolean) {
    const { x, frame } = f
    const y = f.y + 1
    const storm = f.action === 'ultimate'
    const radius = move.reach
    const s = this.strokes
    // The boundary is visible from startup. All crystals and wind stay inside it.
    const wind = min(1, frame / move.startup)
    const intensity = (0.28 + 0.72 * wind) * weight
    s.arc(x, y, -0.55, radius, active < 0 ? 0.12 : 0.45, ice, intensity)
    const angle = reduced ? 0 : 0.031 * frame
    if (storm)
      this.snowflake(x, y, -0.75, radius * (active < 0 ? 0.22 + 0.39 * wind : 0.95), angle, intensity)
    if (active < 0) return
    const reach = radius * min(1, (active + 1) / 4)
    s.arc(x, y, -0.58, reach, reach * 0.78, glacier, 0.51 * weight)
    s.arc(x, y, -0.5, reach, 0.1, white, weight)
    if (reduced) return
    for (let i = 0; i < 12; i++) {
      const a = angle + (i * TAU) / 12
      const dx = cos(a) * reach,
        dy = sin(a) * reach
      s.streak(x + dx * 0.78, y + dy * 0.78, -0.6, dx * 0.22, dy * 0.22, 0.13, i % 2 ? white : ice, weight)
      if (!storm) continue
      const r = reach * (0.8 + 0.16 * sin(i * 3.7))
      s.arc(x, y, -0.45, r, 0.15, ice, 0.82 * weight, a + angle, 0.56, 1, true)
      this.snowflake(x + r * cos(a + angle), y + r * sin(a + angle), -0.4, 0.24, a * 3, weight)
    }
  }

  private fighter(f: Fighter, index: number, time: number, reduced: boolean) {
    const { action, frame, facing, x } = f
    const y = f.y + 1
    const s = this.strokes
    const santa = f.id === 'santa'
    const glow = accent[f.id]
    const sleigh = this.sleighs[index]
    const chains = this.chains[index]
    const steed = this.steeds[index]
    sleigh.visible = chains.visible = steed.root.visible = false
    this.status(f, time, reduced)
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
      if (f.id === 'leprechaun') {
        const fade = 1 - abs(frame - FORTUNE.blinkFrame) / DODGE.safeFrames
        const arrived = frame >= FORTUNE.blinkFrame
        s.arc(x, y, -0.42, 0.64, 0.25, emerald, fade, 0, TAU, 1.82)
        if (!reduced)
          for (let i = 0; i < rainbow.length; i++) {
            const length = arrived ? FORTUNE.blinkDistance * 0.5 : 0.37
            s.arc(
              x - length * facing,
              y - 0.254,
              -0.76,
              length + 0.056 * i,
              0.121,
              rainbow[i],
              0.856 * fade,
              0.18,
              PI - 0.36,
              0.64,
              true,
            )
          }
        return
      }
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
      if (f.id === 'frost') return this.frostBurst(f, move, active, weight, reduced)
      if (f.id === 'leprechaun') return this.luckBurst(f, move, active, weight, reduced)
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
    if (isShot(move.kind)) {
      const volley = action === 'ultimate' && move.kind === 'egg'
      const coins = move.kind === 'coin'
      let power = active < 0 ? frame / move.startup : 0
      if (volley && active >= 0) power = (1 - (active % VOLLEY.interval) / VOLLEY.interval) * weight
      if (coins && active >= 0) power = (1 - (active % BARRAGE.interval) / BARRAGE.interval) * weight
      const hand = x + 0.79 * facing
      if (power)
        this.glint(hand, y + (move.kind === 'shard' ? 0.38 : 0.16), power * (volley ? 0.8 : 0.45), glow, 0.94)
      if (volley && !reduced) {
        // A spinning rosette pulses with each launch in the five-egg volley.
        const spin = frame * 0.082
        for (let i = 0; i < 8; i++) {
          const a = spin + (i * TAU) / 8
          const r = 1.2 + 0.25 * power
          s.arc(x, y, -0.6, r, 0.23, i % 2 ? mint : rose, 0.92 * weight, a, 0.61, 1, true)
          this.glint(x + r * cos(a), y + r * sin(a), 0.16, gold, weight)
        }
      }
      if (coins && action === 'ultimate' && !reduced) {
        for (let i = 0; i < rainbow.length; i++)
          s.arc(x, y, -0.65, 1.5 + 0.091 * i, 0.169, rainbow[i], weight, 0.23, 2.68, 0.91, true)
      }
      return
    }
    if (move.kind === 'charge') {
      if (santa) {
        const rise = clamp((frame + 1) / move.startup) * weight
        sleigh.visible = true
        sleigh.position.set(x, f.y, 0)
        sleigh.scale.set(facing * rise, rise, rise)
      } else if (f.id === 'horseman' && action === 'ultimate') {
        steed.update(f, active, clamp((frame + 1) / move.startup) * weight, reduced)
        if (!reduced)
          for (let i = 0; i < 9; i++) {
            const t = (frame * 0.071 + i / 9) % 1
            const u = x - facing * (0.83 + 2.25 * t),
              v = f.y + 0.124 + 0.54 * t + 0.14 * sin(i * 4)
            s.streak(u, v, -0.22, facing * 0.26, -0.223, 0.09, i % 2 ? mint : violet, (1 - t) * weight)
          }
      }
      if (active < 0) return
      const mounted = f.id === 'horseman' && action === 'ultimate'
      s.arc(
        x,
        y,
        mounted ? -0.62 : 0.76,
        move.reach * 0.93,
        0.28,
        glow,
        0.91 * weight,
        forward - 0.95,
        1.9,
        0.88,
        true,
      )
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
            i % 2 ? glow : f.id === 'horseman' ? violet : white,
            0.82 * weight,
          )
        }
      return
    }
    if (action === 'recovery') {
      if (active >= 0) {
        for (let side = -1; side <= 1; side += 2) {
          s.arc(x, y, 0.44, 0.97, 0.16, glow, 0.87 * weight, side > 0 ? -1.46 : 2.02, 2.58, 1.65, true)
        }
        if (!reduced && !santa && f.id !== 'krampus') {
          for (let i = 0; i < 7; i++) {
            const a = frame * 0.17 + (i * TAU) / 7
            const u = x + 0.84 * sin(a),
              v = y - 0.4 - i * 0.31
            if (f.id === 'frost') this.snowflake(u, v, -0.6, 0.21, a, weight)
            else s.streak(u, v, -0.6, 0.18 * cos(a), 0.32, 0.095, i % 2 ? secondary[f.id] : gold, weight)
          }
        }
      }
      return
    }
    if (active < -2) return
    const phase = clamp((active + 2) / (move.active + 2))
    const heavy = action === 'heavy'
    const span = action === 'grab' ? 0.63 : heavy ? 1.64 : 1.13
    const sweep = f.id === 'bunny' && heavy ? -facing * span : facing * span
    const theta = forward + sweep * (0.81 - 0.62 * phase)
    const fade = clamp((active + 3) / 3) * weight
    const r = move.reach * (0.95 + 0.05 * phase)
    const width = heavy ? 0.39 : 0.242
    s.arc(x, y, 0.62, r, width, glow, 0.92 * fade, theta, -sweep, 0.79, true)
    s.arc(x, y, 0.62, r, 0.066, white, fade, theta, -sweep, 0.79, true)
    if (!reduced && f.id === 'horseman') {
      s.arc(x, y, 0.47, r - 0.096, 0.27, violet, 0.86 * fade, theta + 0.246 * facing, -sweep, 0.77, true)
      for (let i = 0; i < 6; i++) {
        const a = theta - (sweep * i) / 6
        this.glint(x + r * cos(a), y + r * 0.79 * sin(a), 0.149 * fade, i % 2 ? amber : ember, fade)
      }
    }
    if (!reduced && heavy) {
      s.arc(
        x,
        y,
        0.62,
        r - 0.24,
        0.123,
        amber,
        0.77 * fade,
        theta - Math.sign(sweep) * 0.25,
        -sweep,
        0.79,
        true,
      )
    }
  }

  update(state: GameState, dt: number, time: number, reduced: boolean) {
    for (let i = 0; i < state.fighters.length; i++) this.fighter(state.fighters[i], i, time, reduced)
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = state.projectiles[i]
      const mesh = this.projectiles[i]
      mesh.visible = !!p?.active
      if (!mesh.visible) continue
      const direction = Math.sign(p.vx)
      const shard = p.kind === 'shard'
      const shape =
        p.kind === 'egg' && p.action === 'ultimate' && i % 2 ? this.festivalEgg : this.shapes[p.kind]
      mesh.geometry = shape.geometry
      mesh.material = shape.material
      mesh.position.set(p.x, p.y, 0.51)
      if (p.kind === 'coin') {
        const trap = p.action === 'ultimate'
        mesh.rotation.set(0.17, trap ? 0.48 * sin(time * 5) : time * 15 + i, 0.24, 'XYZ')
        if (trap) {
          mesh.position.y += 0.29 + (reduced ? 0 : 0.091 * sin(time * 6))
          this.goldTrap(p, time, reduced)
          continue
        }
      } else if (p.kind === 'pumpkin') {
        mesh.rotation.set(0.14, direction * 0.24, 0.223 * sin(time * 8), 'XYZ')
        if (!reduced)
          for (let j = 0; j < 8; j++) {
            const k = (time * 4 + j / 8) % 1
            const x = p.x - direction * (0.18 + k * 0.97)
            const y = p.y + 0.12 + (0.28 + 0.19 * sin(j * 5)) * k - p.vy * 0.078 * k
            this.strokes.streak(
              x,
              y,
              0.27,
              -direction * (0.23 + 0.13 * cos(j)),
              0.2,
              0.141,
              j % 2 ? gold : ember,
              1 - k,
            )
          }
      } else if (shard) mesh.rotation.set(time * 5, 0, Math.atan2(p.vy, p.vx), 'ZXY')
      else if (p.kind === 'egg')
        mesh.rotation.set(0.12, time * 3 + i, -time * 5.6 * direction + i * 0.97, 'ZXY')
      else mesh.rotation.set(0.19, time * 3, -time * 7 * direction, 'XYZ')
      if (!reduced) {
        this.strokes.streak(
          p.x - direction * 0.57,
          p.y - p.vy * 0.051,
          0.37,
          direction * 0.86,
          p.vy * 0.072,
          0.123,
          accent[state.fighters[p.owner].id],
          0.86,
        )
        if (shard) {
          for (let side = -1; side <= 1; side += 2)
            this.strokes.streak(
              p.x - direction * 0.72,
              p.y + side * 0.12,
              0.35,
              direction * 0.64,
              -side * 0.08,
              0.038,
              white,
              0.87,
            )
        }
        this.glint(p.x - direction * 0.42, p.y + 0.24 * sin(18 * time + i), 0.19, white, 0.96)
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
