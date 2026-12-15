import * as T from 'three'
import { createKingdom } from './kingdom'
import { createWonderland } from './wonderland'
import { createArena } from './arena'
import { createDungeon } from './dungeon'
import { createHoliday } from './holidayArenas'
import { createFighter } from './fighter'
import { FightCamera } from './camera'
import { Effects } from './effects'
import { prefs } from '../preferences'
import { STAGES, layoutFor, teamOf } from '../sim/rules'
import type { GameState, MatchEvent, StageId, FighterId, Fighter } from '../types'

function contactShadows() {
  const bitmap = document.createElement('canvas')
  bitmap.width = bitmap.height = 64
  const ctx = bitmap.getContext('2d')!
  const soft = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  soft.addColorStop(0, '#040638aa')
  soft.addColorStop(0.65, '#19055455')
  soft.addColorStop(1, '#04063800')
  ctx.fillStyle = soft
  ctx.fillRect(0, 0, 64, 64)
  const map = new T.CanvasTexture(bitmap)
  const plane = new T.PlaneGeometry(2.2, 1.25)
  return Array.from({ length: 8 }, () => {
    const mesh = new T.Mesh(plane, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
    mesh.rotation.x = -Math.PI / 2
    return mesh
  })
}

// Idle crown, ears or hat plus clearance for the overhead tag.
const markerHeight: Record<FighterId, number> = {
  santa: 2.92,
  krampus: 2.92,
  bunny: 3.29,
  frost: 3.13,
  horseman: 3.1,
  leprechaun: 2.88,
  cupid: 3.13,
  time: 3.08,
  ginger: 2.73,
  reaper: 3.2,
  nature: 2.98,
  turkey: 2.95,
  snowman: 3.0,
  nutcracker: 3.3,
}
type Scenery = ReturnType<typeof createArena>
type Rig = ReturnType<typeof createFighter>
const arenas: Partial<Record<StageId, () => Scenery>> = {
  workshop: createArena,
  dungeon: createDungeon,
  kingdom: createKingdom,
  wonderland: createWonderland,
}

// Never stretch the playing surfaces vertically. Separate scenery groups can
// grow taller to preserve their proportions when the deck doubles in width.
function sizeArena(arena: Scenery, id: StageId, width: number) {
  arena.root.scale.x = width
  for (const part of arena.root.children) {
    if (id === 'workshop' && part instanceof T.Group) part.scale.y = part.scale.x * width
    if (part.userData.backdrop) {
      part.scale.y = 1 + (width - 1) * (id === 'dungeon' ? 1 : 0.6)
    }
    if (part.userData.wheels) {
      // Keep the express wheels round, anchored at the underside of the deck.
      part.scale.y = width
      part.position.y = 1.65 * (width - 1)
    }
    if (
      part.userData.sky ||
      (part instanceof T.Mesh && part.geometry instanceof T.PlaneGeometry && part.position.z <= -20)
    ) {
      const skyScale = 1 + (width - 1) * 0.55
      part.scale.set(skyScale / width, skyScale, 1)
    }
  }
}

function disposeArena(arena: Scenery) {
  // Free procedural scenery when leaving a venue. Rematches reuse the entire
  // scene and the character gallery never discards a rig.
  const materials = new Set<T.Material>()
  arena.root.traverse((part) => {
    if (!(part instanceof T.Mesh || part instanceof T.Points)) return
    if (part instanceof T.InstancedMesh) part.dispose()
    part.geometry.dispose()
    if (Array.isArray(part.material)) for (const mat of part.material) materials.add(mat)
    else materials.add(part.material)
  })
  for (const material of materials) {
    if ('map' in material && material.map instanceof T.Texture) material.map.dispose()
    if (material instanceof T.ShaderMaterial) {
      for (const uniform of Object.values(material.uniforms))
        if (uniform.value instanceof T.Texture) uniform.value.dispose()
    }
    material.dispose()
  }
}

export class Stage {
  private readonly renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  private readonly world = new T.Scene()
  private readonly camera = new T.PerspectiveCamera(36, 16 / 9, 0.1, 180)
  private arena?: Scenery
  private venue?: StageId
  private readonly models: Partial<Record<FighterId, Rig>> = {}
  private readonly cast = new T.Group()
  private readonly background = new T.Color()
  private readonly shadows = contactShadows()
  private readonly fx = new Effects()
  private readonly point = new T.Vector3()
  readonly labels = this.shadows.map(() => ({ x: 0, y: 0, visible: false }))
  private readonly framing = new FightCamera()
  private shake = 0
  private width = 0
  private height = 0
  private elapsed = 0

  constructor(private readonly host: HTMLElement) {
    const sun = new T.DirectionalLight(0xffedca, 2)
    const rim = new T.DirectionalLight(0x88caff, 2)
    sun.position.set(3, 8, 6)
    rim.position.set(-4, 4, -5)
    this.world.background = this.background
    this.world.add(
      new T.HemisphereLight(0xffffff, 0x592478, 1.55),
      sun,
      rim,
      this.cast,
      ...this.shadows,
      this.fx.root,
    )
    host.replaceChildren(this.renderer.domElement)
    this.resize()
  }

  resize() {
    const holder = this.renderer.domElement.parentElement
    const portrait = holder && holder !== this.host
    if (portrait && (!holder.isConnected || !holder.clientWidth || !holder.clientHeight)) return
    const aspect = portrait
      ? holder.clientWidth / holder.clientHeight
      : T.MathUtils.clamp(innerWidth / innerHeight, 1.42, 2.25)
    this.width = portrait ? holder.clientWidth : Math.min(innerWidth, innerHeight * aspect)
    this.height = this.width / aspect
    const ratio = Math.min(devicePixelRatio, [0.65, 1, 1.75][prefs.graphics], 2160 / this.width)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(this.width, this.height)
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
  }

  // The gallery and live game share one renderer and the same animated models.
  inspect(host: HTMLElement, id: FighterId) {
    host.appendChild(this.renderer.domElement)
    this.resize()
    this.cast.clear()
    this.fx.root.visible = false
    this.world.background = null
    for (const shade of this.shadows) shade.visible = false
    const shadow = this.shadows[0]
    shadow.visible = prefs.shadows
    shadow.position.set(0, 0, 0)
    shadow.material.opacity = 1
    const rig = (this.models[id] ??= createFighter(id))
    rig.root.visible = true
    rig.root.position.set(0, 0, 0)
    this.cast.add(rig.root)
  }

  portrait(fighter: Fighter, angle: number, close: boolean, time: number) {
    const model = this.models[fighter.id]!
    model.root.rotation.y = angle
    model.update(fighter, prefs.reduce ? 0 : time, false, true)
    const y = close ? (fighter.id === 'leprechaun' ? 1.81 : 2.04) : 1.47
    const distance = (close ? 3.55 : 5.75) * Math.max(1, 1 / this.camera.aspect)
    this.camera.position.set(0, y + distance * 0.085, distance)
    this.camera.lookAt(0, y, 0)
    this.renderer.render(this.world, this.camera)
  }

  reset(state: GameState) {
    this.host.appendChild(this.renderer.domElement)
    this.resize()
    this.world.background = this.background
    this.fx.root.visible = true
    this.cast.clear()
    if (!this.arena || this.venue !== state.stage) {
      if (this.arena) disposeArena(this.arena)
      this.arena = arenas[state.stage]?.() ?? createHoliday(state.stage)
      this.venue = state.stage
    }
    const layout = layoutFor(state.stage, state.fighters.length)
    sizeArena(this.arena, state.stage, layout.edge / STAGES[state.stage].edge)
    this.cast.add(this.arena.root)
    this.background.setHex(state.stage === 'dungeon' ? 0x160e28 : 0x112442)
    for (const { id } of state.fighters) {
      const rig = (this.models[id] ??= createFighter(id))
      rig.root.rotation.y = 0
      this.cast.add(rig.root)
    }
    for (const shadow of this.shadows) shadow.visible = false
    for (const point of this.labels) point.visible = false
    this.framing.reset(this.camera.aspect, layout.edge)
    this.shake = 0
    this.elapsed = 0
    this.fx.reset()
  }

  event(e: MatchEvent, state: GameState) {
    this.fx.emit(e, state)
    if (prefs.shake) {
      const intensity = e.type === 'ko' ? 0.24 : e.type === 'smash' ? 0.15 : e.type === 'hit' ? 0.055 : 0
      this.shake = Math.max(this.shake, intensity)
    }
  }

  draw(state: GameState, dt: number) {
    this.elapsed += dt
    this.arena!.update(this.elapsed, prefs.reduce)
    const layout = layoutFor(state.stage, state.fighters.length)
    const framing = this.framing
    if (!state.tick && (prefs.reduce || this.elapsed < 1.5)) framing.reset(this.camera.aspect)
    else framing.update(state.fighters, this.camera.aspect, dt, prefs.wide)
    this.shake = Math.max(0, this.shake - dt * 1.35)
    const x = framing.x + (Math.random() - 0.5) * this.shake
    const y = framing.y + (Math.random() - 0.5) * this.shake
    this.camera.position.set(x, y + 0.18 * framing.distance, framing.distance)
    this.camera.lookAt(x, y, 0)
    this.camera.updateMatrixWorld()
    const winner = state.winner === null ? -1 : teamOf(state.mode, state.winner, state.allies)
    for (let i = 0; i < state.fighters.length; i++) {
      const f = state.fighters[i]
      const model = this.models[f.id]!
      const label = this.labels[i]
      const shadow = this.shadows[i]
      label.visible = model.root.visible = f.action !== 'ko' && f.stocks > 0
      if (!label.visible) {
        shadow.visible = false
        continue
      }
      model.root.position.set(f.x, f.y, 0)
      const won = winner === teamOf(state.mode, i, state.allies)
      model.update(f, this.elapsed, won)
      shadow.visible = prefs.shadows && f.y >= 0 && Math.abs(f.x) < layout.edge
      if (shadow.visible) {
        let floor = 0
        for (const p of layout.platforms)
          if (p.y <= f.y && p.y > floor && f.x >= p.left && f.x <= p.right) floor = p.y
        shadow.position.set(f.x, floor + 0.02, floor ? -0.79 : 0)
        shadow.material.opacity = 1 / (1 + f.y - floor)
      }
      const riding = f.id === 'horseman' && f.action === 'ultimate'
      const point = this.point.set(f.x, f.y + markerHeight[f.id] + (riding ? 0.5 : 0), 0).project(this.camera)
      label.x = innerWidth / 2 + (point.x * this.width) / 2
      label.y = innerHeight / 2 - (point.y * this.height) / 2
    }
    this.fx.update(state, dt, this.elapsed, prefs.reduce, prefs.contrast)
    this.renderer.render(this.world, this.camera)
  }
}
