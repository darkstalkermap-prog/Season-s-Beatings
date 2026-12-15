import { Controls, keyLabel } from './input'
import { actionName, guide, padStyle, remappable, type ControlTab } from './guide'
import { prefs, save } from './preferences'
import { adjustTouch } from './touchSettings'
import type { Input } from './types'
import { icon } from './icons'
import './controlSettings.css'

type Action = keyof Input
type Choice =
  | { kind: 'key'; player: number; action: Action; conflict?: string }
  | { kind: 'mouse'; button: 0 | 2 }
  | { kind: 'pad'; action: Action; held: number }

const mouseLabel = (button: 0 | 2) => (button === 0 ? 'Left click' : 'Right click')

/** Remapping is local. This editor never changes a match or its input protocol. */
export class ControlSettings {
  tab: ControlTab = 'keysTab'
  player = 0
  private choice?: Choice
  private tutorial = false

  constructor(
    private controls: Controls,
    private render: () => void,
    private notify: (text: string) => void,
  ) {}

  open(tutorial: boolean, usingPad: boolean) {
    this.tutorial = tutorial
    this.tab = usingPad ? 'padTab' : matchMedia('(pointer:coarse)').matches ? 'touchTab' : 'keysTab'
    this.player = 0
    this.choice = undefined
  }

  title() {
    const c = this.choice
    if (c?.kind === 'key') return `P${c.player + 1} · ${actionName(c.action)}`
    if (c?.kind === 'mouse') return mouseLabel(c.button)
    if (c?.kind === 'pad') return `P${this.player + 1} · ${actionName(c.action)}`
    return this.tutorial ? 'How to play' : 'Control settings'
  }

  html() {
    const c = this.choice
    const controls = this.controls
    if (!c) return guide(controls, this.tab, this.player, this.tutorial)
    if (c.kind === 'key') {
      const owner = c.conflict && controls.owner(c.conflict)
      const before = keyLabel(controls.key(c.player, c.action))
      return `<div class="keyCapture" aria-live="polite">
        <kbd>${c.conflict ? keyLabel(c.conflict) : before}</kbd>
        ${
          owner
            ? `<p>Already assigned to <b>P${owner.player + 1} · ${actionName(owner.action)}</b>.</p>
          <p>Swap to give that action <b>${before}</b>, or press a different key.</p>
          <button class="confirmSwap" data-action="swapKeys">Swap keys</button>`
            : '<p>Press a new key on your keyboard. Esc cancels.</p>'
        }
      </div>`
    }
    const options = (action: string, label: string, description: string, active: boolean) =>
      `<button data-action="${action}" aria-pressed="${active}"><b>${label}</b><span>${description}</span>${active ? icon('check') : ''}</button>`
    if (c.kind === 'mouse') {
      const current = controls.mouseAction(c.button)
      const other = c.button === 0 ? 2 : 0
      return `<div class="chooseControl"><p>Choose an action for P1. Assigning the other mouse button’s action swaps the two.</p>
        <div class="controlGrid">${remappable
          .map(([key, label]) =>
            options(
              'mouse-' + key,
              label,
              current === key
                ? 'Current'
                : controls.mouseAction(other) === key
                  ? mouseLabel(other)
                  : keyLabel(controls.key(0, key)),
              current === key,
            ),
          )
          .join('')}
          ${options('mouse-off', 'Off', 'Disable', current === null)}
        </div></div>`
    }
    const style = padStyle(controls, controls.pads() > 1 ? this.player : 0)
    const buttons = remappable
      .map(([key, label]) => ({
        index: controls.padButton(key, this.player),
        label,
        key,
      }))
      .sort((a, b) => a.index - b.index)
    return `<div class="chooseControl"><p>Press a face button, bumper or trigger${controls.pads() > 1 ? ` on controller ${this.player + 1}` : ''}, or choose one below. The two actions will swap.</p>
      <div class="controlGrid padGrid">${buttons
        .map(({ index, key, label }) =>
          options('pad-' + index, controls.padLabel(key, style, this.player), label, c.action === key),
        )
        .join('')}</div>
      <p>Start or Esc cancels. Menu buttons stay the same.</p></div>`
  }

  private edit(choice: Choice) {
    this.choice = choice
    this.controls.clear()
    this.render()
    document.querySelector<HTMLElement>('.panel .round')?.focus({ preventScroll: true })
  }

  cancel() {
    const c = this.choice
    if (!c) return false
    this.choice = undefined
    this.controls.clear()
    this.notify('')
    this.render()
    const selector =
      c.kind === 'key'
        ? `[data-player="${c.player}"][data-key="${c.action}"]`
        : c.kind === 'mouse'
          ? `[data-action="mouse${c.button}"]`
          : `[data-pad-key="${c.action}"]`
    document.querySelector<HTMLButtonElement>(selector)?.focus()
    return true
  }

  private finish(text: string) {
    this.cancel()
    this.notify(text)
  }

  click(b: HTMLButtonElement) {
    const action = b.dataset.action!
    const c = this.choice
    const controls = this.controls
    if (action === 'back') return false
    if (c?.kind === 'pad' && action.startsWith('pad-')) this.assignPad(c.action, Number(action.slice(4)))
    else if (c?.kind === 'mouse' && action.startsWith('mouse-')) {
      const key = action === 'mouse-off' ? null : (action.slice(6) as Action)
      controls.setMouseAction(c.button, key)
      this.finish(mouseLabel(c.button) + ' · ' + actionName(key))
    } else if (c?.kind === 'key' && c.conflict && action === 'swapKeys') {
      if (controls.bind(c.player, c.action, c.conflict, true)) this.finish('Keys swapped.')
    } else if (action === 'bind')
      this.edit({ kind: 'key', player: Number(b.dataset.player), action: b.dataset.key as Action })
    else if (action === 'mouse0' || action === 'mouse2')
      this.edit({ kind: 'mouse', button: action === 'mouse0' ? 0 : 2 })
    else if (action === 'padBind')
      this.edit({ kind: 'pad', action: b.dataset.padKey as Action, held: this.pressed() })
    else {
      switch (action) {
        case 'keysTab':
        case 'padTab':
        case 'touchTab':
          this.tab = action
          break
        case 'padP1':
        case 'padP2':
          this.player = action === 'padP1' ? 0 : 1
          break
        case 'pc':
        case 'classic':
        case 'compact':
          if (controls.layout() !== action) controls.setLayout(action)
          break
        case 'labels':
          prefs.labels = prefs.labels === 'auto' ? 'xbox' : prefs.labels === 'xbox' ? 'ps' : 'auto'
          save()
          break
        case 'standard':
        case 'alternate':
          controls.setPadLayout(action, this.player)
          break
        case 'assignment':
          controls.setSinglePad(1 - controls.singlePad())
          break
        case 'reset':
          controls.reset()
          this.notify('Keyboard and mouse defaults restored.')
          break
        case 'resetPad':
          controls.setPadLayout('standard', this.player)
          this.notify(`P${this.player + 1} controller buttons restored.`)
          break
        default:
          if (action.startsWith('touch-')) adjustTouch(b)
          else return false
      }
      this.render()
    }
    return true
  }

  key(event: KeyboardEvent) {
    const c = this.choice
    if (c?.kind !== 'key' || event.code === 'Tab' || event.code === 'Escape') return false
    if (c.conflict && event.code === 'Enter') return false
    event.preventDefault()
    event.stopImmediatePropagation()
    if (event.repeat) return true
    if (this.controls.bind(c.player, c.action, event.code))
      this.finish(`${actionName(c.action)} · ${keyLabel(event.code)}`)
    else if (this.controls.owner(event.code)) {
      c.conflict = event.code
      this.render()
      document.querySelector<HTMLElement>('[data-action=swapKeys]')?.focus()
      this.notify('Key in use. Swap or press another key.')
    } else this.notify('That key is unavailable. Try another or press Esc.')
    return true
  }

  private pressed() {
    const pads = this.controls.connected()
    const pad = pads[this.player] ?? pads[0]
    let mask = 0
    for (let i = 0; i <= 9; i++) {
      const b = pad?.buttons[i]
      if (b && (b.pressed || b.value >= 0.45)) mask |= 1 << i
    }
    if (pads.some((p) => p.buttons[9]?.pressed)) mask |= 1 << 9
    return mask
  }

  private assignPad(action: Action, index: number) {
    const controls = this.controls
    if (!controls.bindPad(this.player, action, index)) return
    const style = padStyle(controls, controls.pads() > 1 ? this.player : 0)
    this.finish(
      `P${this.player + 1} ${actionName(action)} · ${controls.padLabel(action, style, this.player)}`,
    )
  }

  // Read physical buttons before normal menu navigation so A and B can be assigned.
  capturePad() {
    const c = this.choice
    if (c?.kind !== 'pad') return false
    const down = this.pressed()
    const edge = down & ~c.held
    c.held = down
    if (edge & (1 << 9)) this.cancel()
    else
      for (let i = 0; i < 8; i++) {
        if (edge & (1 << i)) {
          this.assignPad(c.action, i)
          break
        }
      }
    return true
  }
}
