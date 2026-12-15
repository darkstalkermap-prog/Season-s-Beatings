import type { Fighter } from '../types'
import { STAGE } from '../sim/rules'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const viewHeight = 2 * Math.tan(Math.PI / 10) // 36° vertical field of view

// Work in arena units. Track the pair rather than the world origin, leaving
// room in the frame for jumps, recovery and readable markers above each head.
const deckHeight = (aspect: number, edge: number) => Math.max(14.2, (2 * edge + 4.2) / aspect)
export class FightCamera {
  x = 0
  y = 0
  distance = 0

  private edge = STAGE.edge

  reset(aspect: number, edge = this.edge) {
    this.edge = edge
    this.x = 0
    this.y = 3.45
    this.distance = deckHeight(aspect, this.edge) / viewHeight
  }

  update(a: Fighter, b: Fighter, aspect: number, dt: number, wide = false) {
    const left = Math.min(a.x, b.x)
    const right = Math.max(a.x, b.x)
    const low = Math.min(a.y, b.y)
    const high = Math.max(a.y, b.y)
    // In full-stage mode only zoom out for launches or recovery beyond the deck.
    const height = wide
      ? Math.max(
          deckHeight(aspect, this.edge),
          (2 * Math.max(-left, right) + 5) / aspect,
          (high + 3.8 - 3.45) / 0.39,
          (3.45 - low) / 0.32,
        )
      : Math.max(10.3, (right - left + 7.6) / aspect, (high - low + 4.85) / 0.72)
    const distance = height / viewHeight
    const targetX = wide ? 0 : clamp((left + right) * 0.5, -this.edge + 2.25, this.edge - 2.25)
    const targetY = wide
      ? 3.45
      : clamp((low + high) * 0.5 + 1.7, high + 3.8 - height * 0.39, low + height * 0.28)
    // Ease in slowly, open up quickly. Limit lag at very high launch speeds.
    this.x += (targetX - this.x) * (1 - Math.exp(-dt * 5.8))
    this.y += (Math.max(1.96 + Math.min(0, low), targetY) - this.y) * (1 - Math.exp(-dt * 6.8))
    this.distance += (distance - this.distance) * (1 - Math.exp(-dt * (distance > this.distance ? 13 : 3.2)))
    const halfWidth = this.distance * viewHeight * aspect * 0.5
    this.x = clamp(this.x, right + 1.85 - halfWidth, left - 1.85 + halfWidth)
    this.distance = Math.max(
      this.distance,
      ((Math.max(right - this.x, this.x - left) + 1.85) * 2) / (aspect * viewHeight),
      (high + 3.4 - this.y) / (0.44 * viewHeight),
      (this.y - low) / (0.38 * viewHeight),
    )
  }
}
