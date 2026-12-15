import * as T from 'three'
import { createKingdom } from './kingdom'
import { createWonderland } from './wonderland'
import { createArena } from './arena'
import { createDungeon } from './dungeon'
import { createFighter } from './fighter'
import { FightCamera } from './camera'
import { Effects } from './effects'
import { prefs } from '../preferences'
import { STAGES } from '../sim/rules'
import type { GameState, MatchEvent, StageId, FighterId, Fighter } from '../types'

function contactShadow() {
  const bitmap = document.createElement('canvas')
  bitmap.width = bitmap.height = 64
  const ctx = bitmap.getContext('2d')!
  const soft = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  soft.addColorStop(0, '#040638aa')
  soft.addColorStop(0.65, '#19055455')
  soft.addColorStop(1, '#04063800')
  ctx.fillStyle = soft
  ctx.fillRect(0, 0, 64, 64)
  const mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(bitmap),
    transparent: true,
    depthWrite: false,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2.2, 1.25), mat)
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

const markerHeight: Record<FighterId, number> = {
  santa: 2.92,
  krampus: 2.92,
  bunny: 3.29,
  frost: 3.13,
  horseman: 3.1,
  leprechaun: 2.88,
}
const arenas = {
  workshop: createArena,
  dungeon: createDungeon,
  kingdom: createKingdom,
  wonderland: createWonderland,
}
type Scenery = ReturnType<typeof createArena>
type Rig = ReturnType<typeof createFighter>

// Build each rig and environment on first use and detach inactive ones on rematch.
export class Stage {
  private readonly renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  private readonly world = new T.Scene()
  private readonly camera = new T.PerspectiveCamera(36, 16 / 9, 0.1, 100)
  private readonly arenas: Partial<Record<StageId, Scenery>> = {}
  private readonly models: Partial<Record<FighterId, Rig>> = {}
  private readonly cast = new T.Group()
  private readonly background = new T.Color()
  private readonly shadows = [contactShadow(), contactShadow()]
  private readonly fx = new Effects()
  private readonly point = new T.Vector3()
  readonly labels = [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]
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
    this.shadows[1].visible = false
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
    const arena = (this.arenas[state.stage] ??= arenas[state.stage]())
    this.cast.add(arena.root)
    this.background.setHex(state.stage === 'dungeon' ? 0x160e28 : 0x112442)
    for (const { id } of state.fighters) {
      const rig = (this.models[id] ??= createFighter(id))
      rig.root.rotation.y = 0
      this.cast.add(rig.root)
    }
    this.framing.reset(this.camera.aspect, STAGES[state.stage].edge)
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
    this.arenas[state.stage]!.update(this.elapsed, prefs.reduce)
    const layout = STAGES[state.stage]
    const [a, b] = state.fighters
    const framing = this.framing
    if (!state.tick && (prefs.reduce || this.elapsed < 1.5)) framing.reset(this.camera.aspect)
    else framing.update(a, b, this.camera.aspect, dt, prefs.wide)
    this.shake = Math.max(0, this.shake - dt * 1.35)
    const x = framing.x + (Math.random() - 0.5) * this.shake
    const y = framing.y + (Math.random() - 0.5) * this.shake
    this.camera.position.set(x, y + 0.18 * framing.distance, framing.distance)
    this.camera.lookAt(x, y, 0)
    this.camera.updateMatrixWorld()
    for (let i = 0; i < 2; i++) {
      const f = state.fighters[i]
      const model = this.models[f.id]!
      model.root.visible = f.action !== 'ko'
      model.root.position.set(f.x, f.y, 0)
      model.update(f, this.elapsed, state.winner === i)
      const shadow = this.shadows[i]
      const platform = layout.platforms.find((p) => p.left <= f.x && p.right >= f.x && p.y <= f.y)
      shadow.visible = prefs.shadows && model.root.visible && f.y >= 0 && Math.abs(f.x) < layout.edge
      shadow.position.set(f.x, (platform?.y ?? 0) + 0.02, platform ? -0.79 : 0)
      shadow.material.opacity = 1 / (1 + f.y - shadow.position.y)
      const point = this.point.set(f.x, f.y + markerHeight[f.id], 0).project(this.camera)
      this.labels[i].x = innerWidth / 2 + (point.x * this.width) / 2
      this.labels[i].y = innerHeight / 2 - (point.y * this.height) / 2
    }
    this.fx.update(state, dt, this.elapsed, prefs.reduce)
    this.renderer.render(this.world, this.camera)
  }
}
