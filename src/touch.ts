import type { Input } from './types'
import { icon } from './icons'

// The on-screen controls supplement P1. Multiple pointer IDs let a player
// steer and attack, or hold jump and special together for recovery.
const layout: (keyof Input)[] = [
  'block',
  'dodge',
  'ultimate',
  'left',
  'down',
  'right',
  'grab',
  'heavy',
  'special',
  'light',
  'jump',
]
const labels: Record<keyof Input, string> = {
  left: icon('back'),
  right: icon('back'),
  down: icon('up'),
  jump: 'Jump',
  light: 'Light',
  heavy: 'Heavy',
  special: 'Skill',
  block: 'Block',
  dodge: 'Dodge',
  grab: 'Grab',
  ultimate: 'Ult',
}

export class Touch {
  private pressed = new Map<number, keyof Input>()
  private tapped = new Set<keyof Input>()

  attach(host: HTMLElement) {
    const root = document.createElement('div')
    root.className = 'touch'
    const keys = layout.map(
      (key) => `<button aria-label="${key}" data-touch="${key}">${labels[key]}</button>`,
    )
    root.innerHTML = '<div>' + keys.slice(0, 6).join('') + '</div><div>' + keys.slice(6).join('') + '</div>'
    host.append(root)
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
    root.addEventListener('lostpointercapture', (e) => {
      this.pressed.delete(e.pointerId)
      ;(e.target as HTMLElement).classList.remove('pressed')
    })
    root.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  sample(input: Input) {
    for (const key of this.pressed.values()) input[key] = true
    for (const key of this.tapped) input[key] = true
    this.tapped.clear()
  }
}
