import type { Input } from './types'

type Keymap = Record<keyof Input, string>
type Bindings = [Keymap, Keymap]

type Layout = 'pc' | 'classic' | 'compact'
type PadLayout = 'standard' | 'alternate'
type PadStyle = 'xbox' | 'ps'
type Settings = {
  layout: Layout
  bindings: Bindings
  padLayout: PadLayout
  deadzone: number
  singlePad: number
}

const storageKey = 'seasons-beatings.bindings.v2'
const classic: Bindings = [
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
const pc: Keymap = {
  ...classic[0],
  block: 'KeyQ',
  dodge: 'ShiftLeft',
  grab: 'KeyF',
  ultimate: 'KeyR',
}
const compact: Keymap = {
  ...classic[1],
  light: 'KeyH',
  special: 'KeyY',
  heavy: 'KeyU',
  block: 'KeyI',
  dodge: 'KeyO',
  grab: 'KeyP',
  ultimate: 'KeyN',
}
const presets: Record<Layout, Bindings> = {
  pc: [pc, classic[1]],
  classic,
  compact: [pc, compact],
}
const pcAliases: Partial<Keymap> = {
  jump: 'Space',
  special: 'KeyE',
  light: 'Mouse0',
  heavy: 'Mouse2',
}
const actions = Object.keys(classic[0]) as (keyof Input)[]
const labels: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Space: 'Space',
  ShiftLeft: 'L Shift',
  ShiftRight: 'R Shift',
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
  if (code === 'Mouse0') return 'LMB'
  if (code === 'Mouse2') return 'RMB'
  return labels[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')
}

function allowed(code: string): boolean {
  return (
    typeof code === 'string' && (generalKey.test(code) || Object.prototype.hasOwnProperty.call(labels, code))
  )
}

function freshBindings(layout: Layout): Bindings {
  const [p1, p2] = presets[layout]
  return [{ ...p1 }, { ...p2 }]
}

function load(host: Window): Settings {
  const defaults: Settings = {
    layout: 'pc',
    bindings: freshBindings('pc'),
    padLayout: 'standard',
    deadzone: 0.35,
    singlePad: 1,
  }
  try {
    const raw = host.localStorage.getItem(storageKey)
    // v1 contained only two keyboard maps, with Space bound to ultimate.
    const saved =
      raw === null
        ? {
            layout: 'classic',
            bindings: JSON.parse(host.localStorage.getItem('seasons-beatings.bindings.v1') ?? 'null'),
          }
        : JSON.parse(raw)
    const { layout, bindings, padLayout, deadzone, singlePad } = saved
    if (layout !== 'pc' && layout !== 'classic' && layout !== 'compact') return defaults
    if (!Array.isArray(bindings) || bindings.length !== 2) return defaults
    const validated = freshBindings(layout)
    const seen = new Set<string>()
    for (const player of [0, 1] as const) {
      for (const action of actions) {
        const code = bindings[player]?.[action]
        if (!allowed(code) || seen.has(code)) return defaults
        seen.add(code)
        validated[player][action] = code
      }
    }
    return {
      layout,
      bindings: validated,
      padLayout: padLayout === 'alternate' ? 'alternate' : 'standard',
      deadzone:
        Number.isFinite(deadzone) && deadzone >= 0.15 && deadzone <= 0.55 ? deadzone : defaults.deadzone,
      singlePad: singlePad === 0 ? 0 : 1,
    }
  } catch {
    // Private windows and sandboxed embeds may deny storage.
    return defaults
  }
}

// Standard Gamepad layout. Fold the left stick into the four D-pad bits.
function mask(pad: Gamepad, deadzone: number): number {
  let result = 0
  for (let i = 0; i < 16; i++) {
    const button = pad.buttons[i]
    if (button && (button.pressed || button.value >= 0.45)) result |= 1 << i
  }
  const x = pad.axes[0] ?? 0
  const y = pad.axes[1] ?? 0
  if (x < -deadzone) result |= 1 << 14
  if (x > deadzone) result |= 1 << 15
  if (y < -deadzone) result |= 1 << 12
  if (y > deadzone) result |= 1 << 13
  return result
}

const standard: Record<keyof Input, number> = {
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
  ultimate: 4,
}
const layouts = {
  standard,
  alternate: { ...standard, jump: 4, ultimate: 0 },
}
const padLabels = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT'],
  ps: ['×', '○', '□', '△', 'L1', 'R1', 'L2', 'R2'],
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
const combo = 1 << 16
type PadState = { blocked: number; previous: number; tapped: number }

export class Controls {
  private readonly held = new Set<string>()
  private readonly tapped = new Set<string>()
  private readonly padStates = new Map<number, PadState>()
  private menuHeld = 0
  private readonly settings: Settings
  private shortcuts: Partial<Keymap> = {}

  constructor(private readonly host: Window = window) {
    this.settings = load(host)
    this.updateShortcuts()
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

  layout(): Layout {
    return this.settings.layout
  }

  setLayout(name: Layout): void {
    this.settings.layout = name
    this.reset()
  }

  private updateShortcuts(): void {
    this.shortcuts = {}
    if (this.layout() === 'classic') return
    const assigned = new Set(this.settings.bindings.flatMap((map) => Object.values(map)))
    for (const action of actions) {
      const code = pcAliases[action]
      if (code && !assigned.has(code)) this.shortcuts[action] = code
    }
  }

  aliases(action: keyof Input): string[] {
    const code = this.shortcuts[action]
    return code ? [keyLabel(code)] : []
  }

  mouse(button: number, pressed: boolean): void {
    if (button !== 0 && button !== 2) return
    const code = 'Mouse' + button
    if (pressed) {
      this.held.add(code)
      this.tapped.add(code)
    } else this.held.delete(code)
  }

  padLayout(): PadLayout {
    return this.settings.padLayout
  }

  setPadLayout(layout: PadLayout): void {
    this.settings.padLayout = layout
    this.save()
  }

  deadzone(): number {
    return this.settings.deadzone
  }

  setDeadzone(value: number): void {
    if (!Number.isFinite(value)) return
    this.settings.deadzone = Math.max(0.15, Math.min(0.55, value))
    this.save()
  }

  singlePad(): number {
    return this.settings.singlePad
  }

  setSinglePad(player: number): void {
    if (player !== 0 && player !== 1) return
    this.settings.singlePad = player
    this.save()
  }

  padStyle(index: number): PadStyle {
    const id = this.connected()[index]?.id ?? ''
    return /dual(shock|sense)|playstation|sony|054c|^wireless controller$/i.test(id) ? 'ps' : 'xbox'
  }

  padLabel(action: keyof Input, style: PadStyle): string {
    if (action === 'left') return '←'
    if (action === 'right') return '→'
    if (action === 'down') return '↓'
    return padLabels[style][layouts[this.padLayout()][action]]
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
      this.padStates.set(pad.index, { blocked: mask(pad, this.deadzone()), previous: 0, tapped: 0 })
    }
  }

  private read(pad?: Gamepad, consume = false): number {
    if (!pad) return 0
    let state = this.padStates.get(pad.index)
    if (!state) {
      state = { blocked: 0, previous: 0, tapped: 0 }
      this.padStates.set(pad.index, state)
    }
    const raw = mask(pad, this.deadzone())
    state.blocked &= raw
    // Neither bumper should start a fresh action when the other is released.
    if (state.previous & combo && (raw & bumpers) !== bumpers) state.blocked |= raw & bumpers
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

  private pressed(code: string): boolean {
    return this.held.has(code) || this.tapped.has(code)
  }

  private player(player: 0 | 1, pad?: Gamepad): Input {
    const state = this.read(pad, true)
    const buttons = layouts[this.padLayout()]
    const map = this.settings.bindings[player]
    const input = {} as Input
    for (const action of actions) {
      const alias = player === 0 && this.shortcuts[action]
      const onPad = !!(state & (1 << buttons[action]))
      input[action] = onPad || this.pressed(map[action]) || (!!alias && this.pressed(alias))
    }
    if (state & combo) input.ultimate = true
    // Conflicting directions across devices resolve to neutral.
    if (input.left && input.right) input.left = input.right = false
    return input
  }

  sample(local: boolean): [Input, Input] {
    const pads = this.connected()
    const guestPad = local && pads.length === 1 && this.singlePad() === 1
    const p1 = this.player(0, guestPad ? undefined : pads[0])
    const p2 = this.player(1, guestPad ? pads[0] : pads[1])
    // A complete keydown/keyup between ticks still gets one frame of gameplay.
    this.tapped.clear()
    return [p1, p2]
  }

  key(player: number, action: keyof Input): string {
    return this.settings.bindings[player]?.[action] ?? ''
  }

  bind(player: number, action: keyof Input, code: string): boolean {
    if ((player !== 0 && player !== 1) || !actions.includes(action) || !allowed(code)) return false
    if (this.key(player, action) === code) return true
    if (this.settings.bindings.some((map) => actions.some((name) => map[name] === code))) return false
    this.settings.bindings[player][action] = code
    this.updateShortcuts()
    this.save()
    return true
  }

  reset(): void {
    this.settings.bindings = freshBindings(this.layout())
    this.updateShortcuts()
    this.save()
  }

  private save(): void {
    this.clear()
    try {
      this.host.localStorage.setItem(storageKey, JSON.stringify(this.settings))
    } catch {
      // Keep using the new bindings in memory even if persistence is blocked.
    }
  }
}
