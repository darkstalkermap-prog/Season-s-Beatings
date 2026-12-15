import { Controls, keyLabel } from './input'
import type { Input } from './types'
import { icon } from './icons'
import { prefs } from './preferences'
import { touchGuide } from './touchSettings'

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
export const remappable = keys.filter(([key]) => !['left', 'right', 'down'].includes(key))
export function actionName(key: Key | null) {
  return key ? keys.find(([id]) => id === key)![1] : 'Off'
}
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
function keyboard(c: Controls, tutorial: boolean) {
  const bind = (p: number, key: Key, label: string) =>
    `<button data-action="bind" data-player="${p}" data-key="${key}" aria-label="Rebind P${p + 1} ${label}">${keyLabel(c.key(p, key))}</button>`
  const layouts = { pc: 'PC + mouse', compact: 'No numpad', classic: 'Classic' }
  const mouse = (side: 0 | 2) => `<button class="option" data-action="mouse${side}">
    ${side === 0 ? 'Left' : 'Right'} click<b>${actionName(c.mouseAction(side))} ${icon('arrow')}</b></button>`
  return `<div class="guide">
    <div>
      <div class="row"><b>Action</b><b>P1</b><b>Extra P1</b><b>P2</b></div>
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
      <p class="layoutNote">Changing layouts resets keys for both players and P1’s mouse buttons.</p>
      <h3>Mouse · P1</h3>
      ${mouse(0)}${mouse(2)}
      ${
        tutorial
          ? `<h3>Get back on stage</h3>
      <p>Double jump, then hold jump and press special for an extra lift.</p>
      <h3>Break their guard</h3>
      <p>Grab a blocking rival. Fill your gold meter to use your ultimate.</p>`
          : `<h3>Shared keyboard</h3>
      <p>Both players need distinct keys. Choose an occupied key to swap two actions.</p>
      <p class="onlineTip">${icon('globe')} Solo and online use P1 settings.</p>`
      }
    </aside>
  </div>
  <div class="panelFoot"><span>Select a key or click action to change it. Esc cancels.</span>
    <button class="link" data-action="reset">Reset keys &amp; mouse</button></div>`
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

export function monitor(host: HTMLElement, player: number, controls: Controls) {
  const svg = host.querySelector('.controller')
  if (!svg) return
  const buttons = svg.querySelectorAll<SVGGElement>('[data-pad]')
  const sticks = svg.querySelectorAll<SVGCircleElement>('[data-stick]')
  return () => {
    const pads = controls.connected()
    const pad = pads[player] ?? pads[0]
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

function controller(c: Controls, player: number) {
  const count = c.pads()
  const style = padStyle(c, count > 1 ? player : 0)
  const pad = (key: Key) => c.padLabel(key, style, player)
  const layout = c.padLayout(player)
  const status = count ? `Controller ${count > 1 ? player + 1 : 1} connected` : 'Press a button to connect'
  return `<div class="guide padGuide">
    <div>
      <div class="row"><b>Action</b><b>${style === 'ps' ? 'PlayStation' : 'Xbox'} · P${player + 1}</b></div>
      <div class="row"><span>Move</span><strong>Stick / D-pad</strong></div>
      ${keys
        .slice(2)
        .map(
          ([key, label]) => `<div class="row"><span>${label}</span>${
            key === 'down'
              ? `<strong>${pad(key)}</strong>`
              : `<button data-action="padBind" data-pad-key="${key}" aria-label="Rebind P${player + 1} ${label}, currently ${pad(key)}">${pad(key)}</button>`
          }
        </div>`,
        )
        .join('')}
      <div class="row"><span>Rising recovery</span><strong>${pad('jump')} + ${pad('special')}</strong></div>
      <div class="row"><span>Pause / resume</span><strong>${style === 'ps' ? 'Options' : 'Start'}</strong></div>
      <div class="padNote">${layout === 'custom' ? 'Custom layout · Bumper combo off' : 'Both bumpers also activate your ultimate.'}</div>
    </div>
    <aside>
      <div class="switches playerTabs" aria-label="Controller player">
       ${toggle('padP1', 'P1 · Solo & online', player === 0)}${toggle('padP2', 'P2 · Local', player === 1)}
      </div>
      ${diagram(style === 'ps')}
      <div class="detected">${status}</div>
      <div class="switches">
       ${toggle('standard', 'Standard', layout === 'standard')}
       ${toggle('alternate', 'Shoulder jump', layout === 'alternate')}
      </div>
      <button class="option" data-action="labels">Button labels<b>${{ auto: 'Auto', xbox: 'Xbox', ps: 'PlayStation' }[prefs.labels]} ${icon('arrow')}</b></button>
      <button class="option" data-action="assignment">One pad in Local Versus<b>P${c.singlePad() + 1} ${icon('arrow')}</b></button>
      <label class="option">Dead zone<input data-deadzone type="range" min="15" max="55" step="5" value="${Math.round(c.deadzone() * 100)}"><output>${Math.round(c.deadzone() * 100)}%</output></label>
    </aside>
    </div>
    <div class="panelFoot"><span>Select a button to swap actions. P3–P8 use P1’s layout.</span>
    <button class="link" data-action="resetPad">Reset P${player + 1} buttons</button></div>`
}

export type ControlTab = 'keysTab' | 'padTab' | 'touchTab'

export function guide(c: Controls, tab: ControlTab, player: number, tutorial: boolean) {
  return `<nav class="switches tabs" aria-label="Input device">
    ${toggle('keysTab', icon('keyboard') + ' Keyboard<span> &amp; mouse</span>', tab === 'keysTab')}
    ${toggle('padTab', icon('pad') + ' Controller', tab === 'padTab')}
    ${toggle('touchTab', icon('touch') + ' Touch', tab === 'touchTab')}
    </nav>
    ${tutorial ? `<p class="intro">Build damage and launch rivals out of the arena to take lives. The last fighter or team standing wins. In team modes, allies share a color and cannot hurt each other.</p>` : ''}
    ${tab === 'touchTab' ? touchGuide() : tab === 'padTab' ? controller(c, player) : keyboard(c, tutorial)}`
}
