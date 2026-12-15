import type { Fighter } from '../types'
import { STAGE } from '../sim/rules'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const viewHeight = 2 * Math.tan(Math.PI / 10) // 36° vertical field of view
const deckHeight = (aspect: number, edge: number) => Math.max(14.2, (2 * edge + 4.2) / aspect)
const deckY = 3.45

// Use live fighters' bounds in arena units, independent of their seat order.
// A full-stage view still opens up for launches beyond the deck.
export class FightCamera {
  x = 0
  y = 0
  distance = 0
  private edge = STAGE.edge

  reset(aspect: number, edge = this.edge) {
    this.edge = edge
    this.x = 0
    this.y = deckY
    this.distance = deckHeight(aspect, this.edge) / viewHeight
  }

  update(fighters: readonly Fighter[], aspect: number, dt: number, wide = false) {
    let left = Infinity,
      right = -Infinity,
      low = Infinity,
      high = -Infinity
    for (const f of fighters) {
      if (f.stocks <= 0 || f.action === 'ko') continue
      left = Math.min(left, f.x)
      right = Math.max(right, f.x)
      low = Math.min(low, f.y)
      high = Math.max(high, f.y)
    }
    // When everyone rings out at once, hold the shot until the first respawn.
    if (left > right) return
    const height = wide
      ? Math.max(
          deckHeight(aspect, this.edge),
          (2 * Math.max(-left, right) + 5) / aspect,
          (high + 3.8 - deckY) / 0.35,
          (deckY - low) / 0.29,
        )
      : Math.max(10.3, (right - left + 7.6) / aspect, (high - low + 4.35) / 0.64)
    const distance = height / viewHeight
    const targetX = wide ? 0 : clamp((left + right) * 0.5, -this.edge + 2.25, this.edge - 2.25)
    const targetY = wide
      ? deckY
      : clamp((low + high) * 0.5 + 1.85, high + 3.7 - height * 0.35, low + height * 0.29)
    this.x += (targetX - this.x) * (1 - Math.exp(-dt * 5.8))
    this.y += (Math.max(1.96 + Math.min(0, low), targetY) - this.y) * (1 - Math.exp(-dt * 6.8))
    this.distance += (distance - this.distance) * (1 - Math.exp(-dt * (distance > this.distance ? 13 : 3.2)))

    // Hard bounds cover sudden teleports, split spawns and aspect changes even
    // on the very first frame. Allow room for tilt, overhead tags and the HUD.
    if (wide) {
      this.x = 0
      this.y = deckY
      this.distance = Math.max(distance, this.distance)
    } else {
      this.distance = Math.max(
        this.distance,
        (right - left + 3.6) / (0.96 * aspect * viewHeight),
        (high + 3.55 - this.y) / (0.367 * viewHeight),
        (this.y - low) / (0.31 * viewHeight),
      )
      const halfWidth = this.distance * viewHeight * aspect * 0.48
      this.x = clamp(this.x, right + 1.8 - halfWidth, left - 1.8 + halfWidth)
    }
  }
}
