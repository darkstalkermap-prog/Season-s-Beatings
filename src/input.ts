import type { Input } from './types'

type Keymap = Record<keyof Input, string>
type Bindings = [Keymap, Keymap]

const storageKey = 'seasons-beatings.bindings.v1'
const defaults: Bindings = [
  {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    down: 'KeyS',
    light: 'KeyJ',
    special: 'KeyK',
    heavy: 'KeyL',
    block: 'KeyU',
    dodge: 'KeyI',
    grab: 'KeyO',
    ultimate: 'Space',
  },
  {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    down: 'ArrowDown',
    light: 'Numpad4',
    special: 'Numpad5',
    heavy: 'Numpad6',
    block: 'Numpad7',
    dodge: 'Numpad8',
    grab: 'Numpad9',
    ultimate: 'Numpad0',
  },
]
const actions = Object.keys(defaults[0]) as (keyof Input)[]
const labels: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Space: 'Space',
  Enter: 'Enter',
  Backspace: 'Bksp',
  Delete: 'Del',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  Insert: 'Ins',
  Equal: '=',
  Minus: '-',
  Backquote: '`',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Comma: ',',
  Period: '.',
  Semicolon: ';',
  Quote: "'",
  Slash: '/',
  NumpadAdd: 'Num +',
  NumpadSubtract: 'Num -',
  NumpadMultiply: 'Num *',
  NumpadDivide: 'Num /',
  NumpadDecimal: 'Num .',
  NumpadEnter: 'Num ↵',
}
const generalKey = /^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/

export function keyLabel(code: string): string {
  return labels[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')
}

function allowed(code: string): boolean {
  return (
    typeof code === 'string' && (generalKey.test(code) || Object.prototype.hasOwnProperty.call(labels, code))
  )
}

function freshBindings(): Bindings {
  return [{ ...defaults[0] }, { ...defaults[1] }]
}

function load(host: Window): Bindings {
  try {
    const saved = JSON.parse(host.localStorage.getItem(storageKey) ?? 'null')
    if (!Array.isArray(saved) || saved.length !== 2) return freshBindings()
    const bindings = freshBindings()
    const seen = new Set<string>()
    for (const player of [0, 1] as const) {
      for (const action of actions) {
        const code = saved[player]?.[action]
        if (!allowed(code) || seen.has(code)) return freshBindings()
        seen.add(code)
        bindings[player][action] = code
      }
    }
    return bindings
  } catch {
    // Private windows and sandboxed embeds may deny storage.
    return freshBindings()
  }
}

// Standard Gamepad layout. Fold the left stick into the four D-pad bits.
function mask(pad: Gamepad): number {
  let result = 0
  for (let i = 0; i < 16; i++) {
    const button = pad.buttons[i]
    if (button && (button.pressed || button.value >= 0.45)) result |= 1 << i
  }
  const x = pad.axes[0] ?? 0
  const y = pad.axes[1] ?? 0
  if (x < -0.4) result |= 1 << 14
  if (x > 0.4) result |= 1 << 15
  if (y < -0.6) result |= 1 << 12
  if (y > 0.6) result |= 1 << 13
  return result
}

const buttons = {
  left: 14,
  right: 15,
  jump: 0,
  down: 13,
  light: 2,
  special: 3,
  heavy: 1,
  block: 6,
  dodge: 7,
  grab: 5,
  ultimate: 16,
}
const menuButtons = {
  pause: 9,
  back: 1,
  accept: 0,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
}
type MenuCommand = keyof typeof menuButtons
const commands = Object.keys(menuButtons) as MenuCommand[]
const bumpers = (1 << 4) | (1 << 5)
const combo = 1 << buttons.ultimate
type PadState = { blocked: number; previous: number; tapped: number }

export class Controls {
  private readonly held = new Set<string>()
  private readonly tapped = new Set<string>()
  private readonly padStates = new Map<number, PadState>()
  private menuHeld = 0
  private bindings: Bindings

  constructor(private readonly host: Window = window) {
    this.bindings = load(host)
    host.addEventListener('keydown', (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      this.held.add(event.code)
      this.tapped.add(event.code)
    })
    host.addEventListener('keyup', (event) => this.held.delete(event.code))
    host.addEventListener('blur', () => this.clear())
    host.addEventListener('gamepaddisconnected', (event) => this.padStates.delete(event.gamepad.index))
  }

  private connected(): Gamepad[] {
    try {
      const pads = this.host.navigator.getGamepads()
      return pads.filter((pad): pad is Gamepad => !!pad?.connected && pad.mapping === 'standard')
    } catch {
      // Gamepad access is optional, including in cross-origin iframes.
      return []
    }
  }

  pads(): number {
    return this.connected().length
  }

  clear(): void {
    this.held.clear()
    this.tapped.clear()
    this.menuHeld = 0
    // An A press used to confirm a menu must not also jump on the first tick.
    this.padStates.clear()
    for (const pad of this.connected()) {
      this.padStates.set(pad.index, { blocked: mask(pad), previous: 0, tapped: 0 })
    }
  }

  private read(pad?: Gamepad, consume = false): number {
    if (!pad) return 0
    let state = this.padStates.get(pad.index)
    if (!state) {
      state = { blocked: 0, previous: 0, tapped: 0 }
      this.padStates.set(pad.index, state)
    }
    const raw = mask(pad)
    state.blocked &= raw
    // Releasing LB first after an ultimate shouldn't also trigger a grab.
    if (state.previous & combo && !(raw & (1 << 4))) state.blocked |= raw & (1 << buttons.grab)
    let current = raw & ~state.blocked
    if ((current & bumpers) === bumpers) current = (current & ~bumpers) | combo
    // The menu polls on render frames, which may run faster than combat ticks.
    state.tapped |= current & ~state.previous
    state.previous = current
    if (!consume) return current
    current |= state.tapped
    state.tapped = 0
    return current & combo ? current & ~bumpers : current
  }

  menu(): MenuCommand | null {
    const pads = this.connected()
    const current = this.read(pads[0]) | this.read(pads[1])
    const pressed = current & ~this.menuHeld
    this.menuHeld = current
    for (const command of commands) {
      if (pressed & (1 << menuButtons[command])) return command
    }
    return null
  }

  private player(map: Keymap, pad?: Gamepad): Input {
    const state = this.read(pad, true)
    const input = {} as Input
    for (const action of actions) {
      const code = map[action]
      const onPad = !!(state & (1 << buttons[action]))
      input[action] = onPad || this.held.has(code) || this.tapped.has(code)
    }
    // Conflicting directions across devices resolve to neutral.
    if (input.left && input.right) input.left = input.right = false
    return input
  }

  sample(local: boolean): [Input, Input] {
    const pads = this.connected()
    const guestPad = local && pads.length === 1
    const p1 = this.player(this.bindings[0], guestPad ? undefined : pads[0])
    const p2 = this.player(this.bindings[1], guestPad ? pads[0] : pads[1])
    // A complete keydown/keyup between ticks still gets one frame of gameplay.
    this.tapped.clear()
    return [p1, p2]
  }

  key(player: number, action: keyof Input): string {
    return this.bindings[player]?.[action] ?? ''
  }

  bind(player: number, action: keyof Input, code: string): boolean {
    if ((player !== 0 && player !== 1) || !actions.includes(action) || !allowed(code)) return false
    if (this.key(player, action) === code) return true
    if (this.bindings.some((map) => actions.some((name) => map[name] === code))) return false
    this.bindings[player][action] = code
    this.save()
    return true
  }

  reset(): void {
    this.bindings = freshBindings()
    this.save()
  }

  private save(): void {
    this.clear()
    try {
      this.host.localStorage.setItem(storageKey, JSON.stringify(this.bindings))
    } catch {
      // Keep using the new bindings in memory even if persistence is blocked.
    }
  }
}
