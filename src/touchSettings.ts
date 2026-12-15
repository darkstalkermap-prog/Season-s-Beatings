import './touchSettings.css'
import { icon } from './icons'
import type { Input } from './types'

const storageKey = 'seasons-beatings.touch.v1'
const sizes = ['small', 'medium', 'large'] as const
const opacities = [50, 75, 100] as const
const defaults = { size: 'medium', opacity: 100, flip: false }
const prefs = { ...defaults }
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}')
  if (sizes.includes(saved?.size)) prefs.size = saved.size
  if (opacities.includes(saved?.opacity)) prefs.opacity = saved.opacity
  if (typeof saved?.flip === 'boolean') prefs.flip = saved.flip
} catch {
  // The controls also work in embeds without storage.
}

export function adjustTouch(button: HTMLButtonElement): void {
  const action = button.dataset.action
  const size = sizes.find((s) => action === `touch-size-${s}`)
  const opacity = opacities.find((o) => action === `touch-opacity-${o}`)
  if (size) prefs.size = size
  else if (opacity) prefs.opacity = opacity
  else if (action === 'touch-flip') prefs.flip = !prefs.flip
  else if (action === 'touch-reset') Object.assign(prefs, defaults)
  else return
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs))
  } catch {
    // Keep the changes for this session.
  }
}

const movement: (keyof Input)[] = ['block', 'dodge', 'ultimate', 'left', 'down', 'right']
const attacks: (keyof Input)[] = ['grab', 'heavy', 'special', 'light', 'jump']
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

// Share the button order and layout with the preview. Swapping whole groups
// preserves the direction arrows and keeps Jump under the player's thumb.
export function touchPads(preview = false): string {
  const groups = prefs.flip ? [attacks, movement] : [movement, attacks]
  const button = (key: keyof Input) =>
    preview
      ? `<span data-demo="${key}">${labels[key]}</span>`
      : `<button aria-label="${key}" data-touch="${key}">${labels[key]}</button>`
  return `<div class="${preview ? 'touchDemo' : 'touch'}" data-size="${prefs.size}"
    style="--pad-opacity:${prefs.opacity / 100}">
    ${groups.map((keys) => `<div>${keys.map(button).join('')}</div>`).join('')}
    </div>`
}

export function touchGuide(): string {
  return `<div class="guide touchOptions">
      <div>
        <h3 id="touchSize">Button size</h3>
        <div class="switches" role="group" aria-labelledby="touchSize">
          ${sizes.map((size) => `<button data-action="touch-size-${size}" aria-pressed="${prefs.size === size}">${size[0].toUpperCase() + size.slice(1)}</button>`).join('')}
        </div>
        <h3 id="touchOpacity">Button opacity</h3>
        <div class="switches" role="group" aria-labelledby="touchOpacity">
          ${opacities.map((value) => `<button data-action="touch-opacity-${value}" aria-pressed="${prefs.opacity === value}">${value}%</button>`).join('')}
        </div>
        <button class="option" role="switch" aria-checked="${prefs.flip}" data-action="touch-flip">
          Flip hands <b>${prefs.flip ? 'On' : 'Off'}</b>
        </button>
      </div>
      <aside>
        <h3>Layout preview</h3>
        <div class="touchScreen" aria-hidden="true">${touchPads(true)}</div>
        <p>Move on the ${prefs.flip ? 'right' : 'left'}, attack on the ${prefs.flip ? 'left' : 'right'}. Press <strong>Jump + Skill</strong> together to recover.</p>
      </aside>
    </div>
    <div class="panelFoot">
      <span>Touch controls P1 locally and your fighter online. Other local players use keys or controllers.</span>
      <button class="link" data-action="touch-reset">Reset touch</button>
    </div>`
}
