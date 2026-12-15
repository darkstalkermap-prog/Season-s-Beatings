import type { Input } from './types'

type Keymap = Record<keyof Input, string>
type Bindings = [Keymap, Keymap]
type CombatKey = Exclude<keyof Input, 'left' | 'right' | 'down'>
type MouseMap = Record<0 | 2, CombatKey | null>
type PadMap = Record<keyof Input, number>

type Layout = 'pc' | 'classic' | 'compact'
type PadPreset = 'standard' | 'alternate'
type PadLayout = PadPreset | 'custom'
type PadStyle = 'xbox' | 'ps'
type PadProfile = PadPreset | PadMap
type Settings = {
  layout: Layout
  bindings: Bindings
  mouse: MouseMap
  padLayouts: [PadProfile, PadProfile]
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
}
const actions = Object.keys(classic[0]) as (keyof Input)[]
const combat = actions.filter((key) => key !== 'left' && key !== 'right' && key !== 'down')
const isCombat = (key: unknown): key is CombatKey => combat.includes(key as CombatKey)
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

function freshMouse(layout: Layout): MouseMap {
  return layout === 'classic' ? { 0: null, 2: null } : { 0: 'light', 2: 'heavy' }
}

function loadMouse(value: MouseMap | undefined, layout: Layout): MouseMap {
  if (
    !value ||
    (value[0] !== null && !isCombat(value[0])) ||
    (value[2] !== null && !isCombat(value[2])) ||
    (value[0] && value[0] === value[2])
  )
    return freshMouse(layout)
  return { 0: value[0], 2: value[2] }
}

function loadPad(profile: PadProfile | undefined, fallback: PadPreset): PadProfile {
  if (profile === 'standard' || profile === 'alternate') return profile
  if (!profile || typeof profile !== 'object') return fallback
  // Only the eight action buttons are customizable. Rebuild movement from defaults.
  const buttons = { ...standard }
  const seen = new Set<number>()
  for (const key of combat) {
    const n = profile[key]
    if (!Number.isInteger(n) || n < 0 || n > 7 || seen.has(n)) return fallback
    buttons[key] = n
    seen.add(n)
  }
  return buttons
}

function load(host: Window): Settings {
  const defaults: Settings = {
    layout: 'pc',
    bindings: freshBindings('pc'),
    mouse: freshMouse('pc'),
    padLayouts: ['standard', 'standard'],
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
    const { layout, bindings, padLayout, padLayouts, mouse, deadzone, singlePad } = saved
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
    // Older v2 saves shared one preset between both players.
    const legacy = padLayout === 'alternate' ? 'alternate' : 'standard'
    return {
      layout,
      bindings: validated,
      mouse: loadMouse(mouse, layout),
      padLayouts: [loadPad(padLayouts?.[0], legacy), loadPad(padLayouts?.[1], legacy)],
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

const standard: PadMap = {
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
type PadState = { blocked: number; previous: number; tapped: number; releasedCombo: number }

export class Controls {
  private readonly held = new Set<string>()
  private readonly tapped = new Set<string>()
  private readonly padStates = new Map<number, PadState>()
  private menuHeld = 0
  private readonly settings: Settings
  private shortcuts: Partial<Record<keyof Input, string[]>> = {}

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

  connected(): Gamepad[] {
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
    const assigned = new Set(this.settings.bindings.flatMap((map) => Object.values(map)))
    for (const action of actions) {
      const code = pcAliases[action]
      if (this.layout() !== 'classic' && code && !assigned.has(code)) this.shortcuts[action] = [code]
    }
    for (const button of [0, 2] as const) {
      const action = this.settings.mouse[button]
      if (action) (this.shortcuts[action] ??= []).push('Mouse' + button)
    }
  }

  aliases(action: keyof Input): string[] {
    return this.shortcuts[action]?.map(keyLabel) ?? []
  }

  mouseAction(button: 0 | 2): keyof Input | null {
    return this.settings.mouse[button] ?? null
  }

  setMouseAction(button: 0 | 2, action: keyof Input | null): void {
    if ((button !== 0 && button !== 2) || (action !== null && !isCombat(action))) return
    const mouse = this.settings.mouse
    const other = button === 0 ? 2 : 0
    if (action && mouse[other] === action) mouse[other] = mouse[button]
    mouse[button] = action
    this.updateShortcuts()
    this.save()
  }

  mouse(button: number, pressed: boolean): void {
    if (button !== 0 && button !== 2) return
    const code = 'Mouse' + button
    if (pressed) {
      this.held.add(code)
      this.tapped.add(code)
    } else this.held.delete(code)
  }

  private padProfile(player: number): PadProfile {
    // The extra gamepads share the P1 mapping, including remapped bumpers.
    return this.settings.padLayouts[player === 1 ? 1 : 0]
  }

  padLayout(player = 0): PadLayout {
    const profile = this.padProfile(player)
    return typeof profile === 'string' ? profile : 'custom'
  }

  setPadLayout(name: PadPreset, player = 0): void {
    if ((player !== 0 && player !== 1) || (name !== 'standard' && name !== 'alternate')) return
    this.settings.padLayouts[player] = name
    this.save()
  }

  private padMap(player: number): PadMap {
    const profile = this.padProfile(player)
    return typeof profile === 'string' ? layouts[profile] : profile
  }

  padButton(action: keyof Input, player = 0): number {
    return this.padMap(player)[action]
  }

  bindPad(player: number, action: keyof Input, button: number): boolean {
    if (
      (player !== 0 && player !== 1) ||
      !isCombat(action) ||
      !Number.isInteger(button) ||
      button < 0 ||
      button > 7
    )
      return false
    const prior = this.padMap(player)
    if (prior[action] === button) return true
    const other = combat.find((key) => prior[key] === button)
    if (!other) return false
    this.settings.padLayouts[player] = { ...prior, [other]: prior[action], [action]: button }
    this.save()
    return true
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

  padLabel(action: keyof Input, style: PadStyle, player = 0): string {
    if (action === 'left') return '←'
    if (action === 'right') return '→'
    if (action === 'down') return '↓'
    return padLabels[style][this.padButton(action, player)]
  }

  pads(): number {
    return this.connected().length
  }

  capacity(): number {
    return Math.min(8, 2 + this.pads())
  }

  // In parties, P3 onward get a pad each. Keep those assignments stable as
  // more pads arrive, then share spare pads with the P1 and P2 keyboards.
  padIndex(player: number, humans: number, count = this.pads()): number {
    if (player >= humans || !count) return -1
    if (humans > 2) {
      const index = player >= 2 ? player - 2 : humans - 2 + player
      return index < count ? index : -1
    }
    if (humans === 2 && count === 1) return player === this.singlePad() ? 0 : -1
    return player
  }

  deviceLabel(player: number, humans: number): string {
    if (player >= humans) return 'CPU'
    const index = this.padIndex(player, humans)
    if (player >= 2) return index < 0 ? 'Connect pad ' + (player - 1) : `Pad ${index + 1} · P1 layout`
    return `P${player + 1} keys` + (index < 0 ? '' : ` + Pad ${index + 1}`)
  }

  clear(): void {
    this.held.clear()
    this.tapped.clear()
    this.menuHeld = 0
    // An A press used to confirm a menu must not also jump on the first tick.
    this.padStates.clear()
    for (const pad of this.connected()) {
      this.padStates.set(pad.index, {
        blocked: mask(pad, this.deadzone()),
        previous: 0,
        tapped: 0,
        releasedCombo: 0,
      })
    }
  }

  private read(pad?: Gamepad, player?: number): number {
    if (!pad) return 0
    let state = this.padStates.get(pad.index)
    if (!state) {
      state = { blocked: 0, previous: 0, tapped: 0, releasedCombo: 0 }
      this.padStates.set(pad.index, state)
    }
    const raw = mask(pad, this.deadzone())
    state.blocked &= raw
    // The same controller can be P1 in solo and P2 in local. Preserve both raw
    // bumper presses until the simulation samples the assigned player's profile.
    let current = raw & ~state.blocked
    state.releasedCombo &= current
    if (state.previous & combo && (current & bumpers) !== bumpers) state.releasedCombo = current & bumpers
    if (!state.releasedCombo && (current & bumpers) === bumpers) current |= combo
    // The menu polls on render frames, which may run faster than combat ticks.
    state.tapped |= current & ~state.previous
    state.previous = current
    if (player === undefined) return current
    current |= state.tapped
    state.tapped = 0
    if (this.padLayout(player) === 'custom') return current & ~combo
    // Neither bumper should start a fresh action when the other is released.
    return current & combo ? current & ~bumpers : current & ~state.releasedCombo
  }

  menu(): MenuCommand | null {
    let current = 0
    for (const pad of this.connected()) current |= this.read(pad)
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

  private player(player: number, pad?: Gamepad): Input {
    const state = this.read(pad, player)
    const buttons = this.padMap(player)
    const map = this.settings.bindings[player]
    const input = {} as Input
    for (const action of actions) {
      const aliases = player === 0 && this.shortcuts[action]
      const onPad = !!(state & (1 << buttons[action]))
      input[action] = onPad || (!!map && this.pressed(map[action]))
      if (aliases) for (const alias of aliases) input[action] ||= this.pressed(alias)
    }
    if (state & combo) input.ultimate = true
    // Conflicting directions across devices resolve to neutral.
    if (input.left && input.right) input.left = input.right = false
    return input
  }

  sample(local: boolean, humans = 2): Input[] {
    const pads = this.connected()
    const seats = Math.max(1, Math.min(8, Math.trunc(humans) || 1))
    const inputs: Input[] = []
    for (let i = 0; i < seats; i++) {
      const index = !local && seats === 2 ? i : this.padIndex(i, seats, pads.length)
      inputs.push(this.player(i, pads[index]))
    }
    // A complete keydown/keyup between ticks still gets one frame of gameplay.
    this.tapped.clear()
    return inputs
  }

  key(player: number, action: keyof Input): string {
    return this.settings.bindings[player]?.[action] ?? ''
  }

  owner(code: string): { player: number; action: keyof Input } | undefined {
    for (const player of [0, 1] as const) {
      const action = actions.find((key) => this.key(player, key) === code)
      if (action) return { player, action }
    }
  }

  bind(player: number, action: keyof Input, code: string, swap = false): boolean {
    if ((player !== 0 && player !== 1) || !actions.includes(action) || !allowed(code)) return false
    if (this.key(player, action) === code) return true
    const owner = this.owner(code)
    if (owner && !swap) return false
    if (owner) this.settings.bindings[owner.player][owner.action] = this.key(player, action)
    this.settings.bindings[player][action] = code
    this.updateShortcuts()
    this.save()
    return true
  }

  reset(): void {
    this.settings.bindings = freshBindings(this.layout())
    this.settings.mouse = freshMouse(this.layout())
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
