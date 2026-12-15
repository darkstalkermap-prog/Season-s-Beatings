import * as T from 'three'
import { createArena } from './arena'
import { createFighter } from './fighter'
import { Effects } from './effects'
import { prefs } from '../preferences'
import { STAGE } from '../sim/rules'
import type { GameState, MatchEvent } from '../types'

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

// Keep the expensive renderer, rig and geometry allocations across rematches.
export class Stage {
  private readonly renderer = new T.WebGLRenderer({ antialias: true, alpha: false })
  private readonly world = new T.Scene()
  private readonly camera = new T.PerspectiveCamera(36, 16 / 9, 0.1, 100)
  private readonly arena = createArena()
  private readonly models = { santa: createFighter('santa'), krampus: createFighter('krampus') }
  private readonly shadows = [contactShadow(), contactShadow()]
  private readonly fx = new Effects()
  private readonly point = new T.Vector3()
  readonly labels = [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]
  private distance = 18
  private center = 2.2
  private shake = 0
  private width = 0
  private height = 0
  private elapsed = 0

  constructor(host: HTMLElement) {
    const sun = new T.DirectionalLight(0xffedca, 2)
    const rim = new T.DirectionalLight(0x88caff, 2)
    sun.position.set(3, 8, 6)
    rim.position.set(-4, 4, -5)
    this.world.background = new T.Color(0x112442)
    this.world.add(
      new T.HemisphereLight(0xffffff, 0x592478, 1.55),
      sun,
      rim,
      this.arena.root,
      this.models.santa.root,
      this.models.krampus.root,
      ...this.shadows,
      this.fx.root,
    )
    host.replaceChildren(this.renderer.domElement)
    this.resize()
  }

  resize() {
    const aspect = T.MathUtils.clamp(innerWidth / innerHeight, 1.42, 2.25)
    this.width = Math.min(innerWidth, innerHeight * aspect)
    this.height = this.width / aspect
    const ratio = Math.min(devicePixelRatio, [0.65, 1, 1.75][prefs.graphics], 2160 / this.width)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(this.width, this.height)
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
  }

  reset() {
    this.resize()
    this.distance = Math.max(17.8, 32 / this.camera.aspect)
    this.center = 2.2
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
    this.arena.update(this.elapsed, prefs.reduce)
    const [a, b] = state.fighters
    // Smoothly expose the blast zones without losing sight of the landing surface.
    const high = Math.max(0, a.y, b.y)
    const low = Math.min(0, a.y, b.y)
    const wide = Math.max(9.4, Math.abs(a.x), Math.abs(b.x))
    const target = Math.min(
      29,
      Math.max(((wide + 1.1) * 3.06) / this.camera.aspect, 17.8, (high - low + 6.6) * 1.55),
    )
    this.distance += (target - this.distance) * (1 - Math.exp(-dt * (target > this.distance ? 14 : 3)))
    this.center += (2.2 + Math.max(0, high - 3) * 0.49 + low * 0.32 - this.center) * (1 - Math.exp(-dt * 7))
    this.shake = Math.max(0, this.shake - dt * 1.35)
    const x = (Math.random() - 0.5) * this.shake
    const y = this.center + (Math.random() - 0.5) * this.shake
    this.camera.position.set(x, y + 0.18 * this.distance, this.distance)
    this.camera.lookAt(x, y, 0)
    this.camera.updateMatrixWorld()
    for (let i = 0; i < 2; i++) {
      const f = state.fighters[i]
      const model = this.models[f.id]
      model.root.visible = f.action !== 'ko'
      model.root.position.set(f.x, f.y, 0)
      model.update(f, this.elapsed, state.winner === i)
      const shadow = this.shadows[i]
      const platform = STAGE.platforms.find((p) => p.left <= f.x && p.right >= f.x && p.y <= f.y)
      shadow.visible = prefs.shadows && model.root.visible && f.y >= 0 && Math.abs(f.x) < STAGE.edge
      shadow.position.set(f.x, (platform?.y ?? 0) + 0.02, platform ? -0.79 : 0)
      shadow.material.opacity = 1 / (1 + f.y - shadow.position.y)
      const point = this.point.set(f.x, f.y + 2.48, 0).project(this.camera)
      this.labels[i].x = innerWidth / 2 + (point.x * this.width) / 2
      this.labels[i].y = innerHeight / 2 - (point.y * this.height) / 2
    }
    this.fx.update(state, dt, this.elapsed, prefs.reduce)
    this.renderer.render(this.world, this.camera)
  }
}
