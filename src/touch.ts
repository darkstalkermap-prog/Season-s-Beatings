import type { Input } from './types'
import { touchPads } from './touchSettings'

// Touch supplements local P1 input. Online it follows this device's seat.
export class Touch {
  private pressed = new Map<number, keyof Input>()
  private tapped = new Set<keyof Input>()

  attach(host: HTMLElement, seat = 0) {
    this.pressed.clear()
    this.tapped.clear()
    host.insertAdjacentHTML('beforeend', touchPads())
    const root = host.lastElementChild as HTMLElement
    root.dataset.seat = String(seat)
    host.querySelector('.hud .touchSeat')?.classList.remove('touchSeat')
    host.querySelectorAll('.hud .status')[seat]?.classList.add('touchSeat')
    root.addEventListener('pointerdown', (e) => {
      const button = (e.target as Element).closest('button')
      if (!button) return
      e.preventDefault()
      const action = button.dataset.touch as keyof Input
      button.setPointerCapture(e.pointerId)
      this.pressed.set(e.pointerId, action)
      this.tapped.add(action)
      button.classList.add('pressed')
    })
    const release = (e: PointerEvent) => {
      const key = this.pressed.get(e.pointerId)
      if (!key) return
      this.pressed.delete(e.pointerId)
      if (![...this.pressed.values()].includes(key)) {
        root.querySelector(`[data-touch="${key}"]`)?.classList.remove('pressed')
      }
    }
    root.addEventListener('pointerup', release)
    root.addEventListener('pointercancel', release)
    root.addEventListener('lostpointercapture', release)
    root.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  sample(input: Input) {
    for (const key of this.pressed.values()) input[key] = true
    for (const key of this.tapped) input[key] = true
    this.tapped.clear()
  }
}
