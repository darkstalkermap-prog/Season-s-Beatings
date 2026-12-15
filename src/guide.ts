import { Controls, keyLabel } from './input'
import type { Input } from './types'
import { icon } from './icons'
import { prefs } from './preferences'

type Key = keyof Input
const keys: [Key, string][] = [
  ['left', 'Move left'],
  ['right', 'Move right'],
  ['jump', 'Jump / double jump'],
  ['down', 'Crouch / drop'],
  ['light', 'Light attack'],
  ['heavy', 'Heavy attack'],
  ['special', 'Special'],
  ['block', 'Block'],
  ['dodge', 'Dodge'],
  ['grab', 'Grab & throw'],
  ['ultimate', 'Ultimate'],
]
export function padStyle(controls: Controls, index = 0) {
  return prefs.labels === 'auto' ? controls.padStyle(index) : prefs.labels
}
export function device(controls: Controls, local: boolean, player: number) {
  const count = controls.pads()
  if (!count || (!local && player === 1)) return null
  if (count === 1 && local && controls.singlePad() !== player) return null
  return padStyle(controls, count === 1 ? 0 : player)
}

function toggle(action: string, label: string, active: boolean) {
  return `<button data-action="${action}" aria-pressed="${active}">${label}</button>`
}
function keyboard(c: Controls) {
  const bind = (p: number, key: Key, label: string) =>
    `<button data-action="bind" data-player="${p}" data-key="${key}" aria-label="Rebind P${p + 1} ${label}">${keyLabel(c.key(p, key))}</button>`
  const layouts = { pc: 'PC + mouse', compact: 'No numpad', classic: 'Classic' }
  const notes = {
    pc: 'Use the left mouse button for light attacks and the right for heavy. You can also play entirely on the keyboard.',
    compact: 'Share a laptop keyboard. P1 uses the left side and mouse. P2 uses the arrow keys and letters.',
    classic: 'The original layout uses WASD, JKL and UIO. Press Space for your ultimate.',
  }
  return `<div class="guide">
    <div>
      <div class="row"><b>Action</b><b>P1</b><b>P1 alt</b><b>P2</b></div>
      ${keys
        .map(
          ([key, label]) => `<div class="row"><span>${label}</span>${bind(0, key, label)}
        <span class="alias" data-alias="${key}">${c.aliases(key).join(' / ') || '–'}</span>${bind(1, key, label)}</div>`,
        )
        .join('')}
    </div>
    <aside>
      <h3>Keyboard layout</h3>
      <div class="switches">${Object.entries(layouts)
        .map(([key, label]) => toggle(key, label, c.layout() === key))
        .join('')}</div>
      <p>${notes[c.layout()]}</p>
      <h3>Recover</h3>
      <p>Jump twice, then hold jump and press special for an extra lift. Steer back toward the deck.</p>
      <h3>Break their guard</h3>
      <p>Grab a blocking rival. Trade hits, block or dodge to fill your gold ultimate meter.</p>
      <p>Press <b>Esc</b> to pause.</p>
    </aside>
  </div>
  <div class="panelFoot"><span>Select a key to rebind. Switching presets resets both players.</span>
    <button class="link" data-action="reset">Reset keys</button></div>`
}

// Standard mapping uses physical positions. Label style never changes button order.
function diagram(ps: boolean) {
  const caps = ps
    ? ['×', '○', '□', '△', 'L1', 'R1', 'L2', 'R2']
    : ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT']
  const positions = [
    [234, 92],
    [256, 70],
    [212, 70],
    [234, 48],
    [65, 29],
    [229, 29],
    [82, 10],
    [212, 10],
  ]
  return `<svg class="controller" viewBox="0 0 294 160" aria-label="Controller button monitor">
    <defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#4c70a1"/><stop offset="1" stop-color="#132343"/></linearGradient></defs>
    <path d="M63 30 Q35 30 24 65 Q-4 147 17 154 Q35 163 71 117 Q147 103 223 117 Q259 163 277 154 Q298 147 270 65 Q259 30 231 30Z" fill="url(#shell)" stroke="#a5cdfd" stroke-width="2"/>
    <g fill="#122440" stroke="#80a6d5" stroke-width="2"><circle cx="107" cy="101" r="21"/><circle cx="187" cy="101" r="21"/></g>
    <g fill="#314e79" stroke="#7ca3ce"><circle data-stick="0" cx="107" cy="101" r="15"/><circle data-stick="2" cx="187" cy="101" r="15"/></g>
    <path fill="#0e1e40" stroke="#83a3c9" stroke-width="1.5" d="M52 45h16v17h17v16H68v17H52V78H35V62h17Z"/>
    ${[
      [60, 54],
      [60, 86],
      [44, 70],
      [76, 70],
    ]
      .map(
        ([x, y], i) =>
          `<g data-pad="${i + 12}"><rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2"/></g>`,
      )
      .join('')}
    <path fill="#0d1e3f" d="M108 40h78l-8 26h-62z"/>
    <g fill="#8ccaff">${icon('snow').replace('<svg', '<svg x="137" y="43" width="20" height="20"')}</g>
    <g data-pad="9"><rect x="192" y="46" width="12" height="9" rx="3"/></g>
    ${positions.map(([x, y], i) => `<g data-pad="${i}">${i < 4 ? `<circle cx="${x}" cy="${y}" r="11"/>` : `<rect x="${x - 20}" y="${y - 8}" width="40" height="16" rx="6"/>`}<text x="${x}" y="${y + 4}">${caps[i]}</text></g>`).join('')}
  </svg>`
}

export function monitor(host: HTMLElement) {
  const svg = host.querySelector('.controller')
  if (!svg) return
  const buttons = svg.querySelectorAll<SVGGElement>('[data-pad]')
  const sticks = svg.querySelectorAll<SVGCircleElement>('[data-stick]')
  return () => {
    let pad: Gamepad | undefined
    try {
      pad = navigator.getGamepads().find((p) => p?.connected && p.mapping === 'standard') ?? undefined
    } catch {
      return
    }
    if (!pad) return
    for (const button of buttons) {
      const b = pad.buttons[Number(button.dataset.pad)]
      button.classList.toggle('lit', !!b && (b.pressed || b.value >= 0.45))
    }
    for (const stick of sticks) {
      const n = Number(stick.dataset.stick)
      stick.setAttribute('transform', `translate(${(pad.axes[n] || 0) * 7} ${(pad.axes[n + 1] || 0) * 7})`)
    }
  }
}

function controller(c: Controls) {
  const style = padStyle(c)
  const pad = (key: Key) => c.padLabel(key, style)
  const count = c.pads()
  const status =
    count === 0
      ? 'Press a button to connect'
      : count === 1
        ? '1 controller connected'
        : count + ' controllers connected'
  return `<div class="guide padGuide">
    <div>
      <div class="row"><b>Action</b><b>${style === 'ps' ? 'PlayStation' : 'Xbox'}</b></div>
      <div class="row"><span>Move</span><strong>Stick / D-pad</strong></div>
      ${keys
        .slice(2)
        .map(([key, label]) => `<div class="row"><span>${label}</span><strong>${pad(key)}</strong></div>`)
        .join('')}
      <div class="row"><span>Rising recovery</span><strong>${pad('jump')} + ${pad('special')}</strong></div>
      <div class="row"><span>Pause / resume</span><strong>${style === 'ps' ? 'Options' : 'Start'}</strong></div>
    </div>
    <aside>
      ${diagram(style === 'ps')}
      <div class="detected">${status}</div>
      <div class="switches">
       ${toggle('standard', 'Standard', c.padLayout() === 'standard')}
       ${toggle('alternate', 'Shoulder jump', c.padLayout() === 'alternate')}
      </div>
      <button class="option" data-action="labels">Button labels<b>${{ auto: 'Auto', xbox: 'Xbox', ps: 'PlayStation' }[prefs.labels]} ${icon('arrow')}</b></button>
      <button class="option" data-action="assignment">One pad in Local Versus<b>P${c.singlePad() + 1} ${icon('arrow')}</b></button>
      <label class="option">Dead zone<input data-deadzone type="range" min="15" max="55" step="5" value="${Math.round(c.deadzone() * 100)}"><output>${Math.round(c.deadzone() * 100)}%</output></label>
    </aside>
    </div>
    <div class="panelFoot"><span>In solo play, the first pad controls P1. With two pads, each player gets one.</span></div>`
}

export function guide(c: Controls, pad: boolean) {
  return `<nav class="switches tabs">
    ${toggle('keysTab', icon('keyboard') + ' PC controls', !pad)}
    ${toggle('padTab', icon('pad') + ' Controller', pad)}
    </nav>
    <p class="intro">Build damage to launch your rival farther. Knock them out of the workshop to take a life. Last fighter standing wins!</p>
    ${matchMedia('(pointer:coarse)').matches ? '<p class="touchGuide">Touch controls are for P1. Use Skill for your special and Ult for your ultimate. P2 needs a controller or keyboard.</p>' : ''}
    ${pad ? controller(c) : keyboard(c)}`
}
