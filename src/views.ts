import type { FighterId, Input, Difficulty } from './types'
import { Controls, keyLabel } from './input'
import { prefs, quality } from './preferences'
import { icon, type Icon } from './icons'

export function round(action: string, label: string, symbol: Icon) {
  return `<button class="round" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`
}
function tools() {
  return `<nav class="tools">${round('sound', prefs.muted ? 'Unmute' : 'Mute', prefs.muted ? 'mute' : 'audio')}${round('settings', 'Settings', 'settings')}${round('full', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen', document.fullscreenElement ? 'exit' : 'full')}</nav>`
}
export function button(action: string, label: string, symbol: Icon, primary = false) {
  return `<button data-action="${action}" class="banner ${primary ? 'gold' : ''}"><span>${icon(symbol)}${label}${icon(primary ? 'double' : 'arrow')}</span></button>`
}
export function tag(label: string) {
  return `<div class="tag">${icon('star')}<span>${label}</span>${icon('star')}</div>`
}
export function home() {
  return `<section class="home">
    <img class="logo" src="./art/logo.webp" alt="Season's Beatings">
    ${tag('Every holiday has a score to settle.')}
    <nav class="menu">
      ${button('solo', 'Play', 'swords', true)}
      ${button('local', 'Local Versus', 'people')}
      ${button('help', 'How to Play', 'book')}
    </nav>
  </section>
  <button class="studio" data-action="credits" title="Credits">${icon('snow')} Slop Game Studios</button>
  <div class="version">v0.1.0</div>${tools()}`
}

export const names = { santa: 'Santa Claus', krampus: 'Krampus' }
export const abilities = {
  santa: [
    'Heavyweight brawler',
    'Explosive Present Toss',
    'North Pole Express',
    'Tough guard, slower feet. Lob a gift that explodes on impact.',
  ],
  krampus: [
    'Aggressive grappler',
    'Infernal Charge',
    'Chains of Punishment',
    'Fast but lighter. Rush your rival and close the gap for a throw.',
  ],
}
export const rival = { santa: 'krampus', krampus: 'santa' } as const
export const difficulties: Difficulty[] = ['easy', 'normal', 'hard', 'expert']

function back() {
  return `<button class="back" data-action="back">${icon('back')} Back</button>`
}
function heading(title: string, subtitle: string) {
  return `<header>${tag(subtitle)}<h1>${title}</h1></header>`
}
function choice(id: string, title: string, value: string, symbol: Icon) {
  return `<button class="choice" data-action="${id}">${icon(symbol)}<span>${title} <b>${value}</b></span>${icon('arrow')}</button>`
}
export function select(
  local: boolean,
  fighter: FighterId,
  stocks: number,
  difficulty: Difficulty,
  pads: number,
) {
  const opponent = local ? 'P2' : 'CPU'
  const touch = matchMedia('(pointer:coarse)').matches
  function card(id: FighterId) {
    const chosen = id === fighter
    const [role, special, , info] = abilities[id]
    return `<button class="fighter ${id} ${chosen ? 'p1' : 'p2'}" data-action="${id}" aria-pressed="${chosen}">
      <div class="portrait ${id}"></div>
      <span class="badge">${chosen ? 'P1' : opponent}</span>
      <div class="details">
        <h2>${names[id]}</h2>
        <strong>${role}</strong>
        <div class="special">${icon('bolt')} ${special}</div>
        <p>${info}</p>
      </div>
    </button>`
  }
  return `<section class="page select">
    ${heading('Choose your fighter', local ? 'Local Versus' : 'Player vs CPU')}
    <div class="cards">${card('santa')}<strong class="versus">VS</strong>${card('krampus')}</div>
    <div class="options">
      <span>${icon('snow')}Santa’s Workshop</span>
      ${choice('stocks', 'Lives', String(stocks), 'heart')}
      ${local ? '' : choice('difficulty', 'CPU', difficulty, 'settings')}
    </div>
    ${button('start', 'Fight!', 'swords', true)}
    <button class="hint" data-action="help">${icon('pad')} ${local ? (pads >= 2 ? 'Two controllers connected' : pads ? (touch ? 'P1 touch · P2 controller' : 'P1 keyboard · P2 controller') : touch ? 'P2 requires keyboard or controller' : 'Shared keyboard') : pads ? 'Controller connected' : touch ? 'Touch controls' : 'Keyboard'} · View controls</button>
  </section>${back()}${tools()}`
}

function panel(heading: string, contents: string) {
  return `<div class="veil"><section class="panel">
    <header><h1>${heading}</h1>${round('back', 'Close', 'close')}</header>
    ${contents}</section></div>`
}
const keys: [keyof Input, string, string][] = [
  ['left', 'Move left', '←'],
  ['right', 'Move right', '→'],
  ['jump', 'Jump twice', 'A'],
  ['down', 'Crouch / drop', '↓'],
  ['light', 'Light attack', 'X'],
  ['heavy', 'Heavy attack', 'B'],
  ['special', 'Special', 'Y'],
  ['block', 'Block', 'LT'],
  ['dodge', 'Dodge', 'RT'],
  ['grab', 'Grab & throw', 'RB'],
  ['ultimate', 'Ultimate', 'LB + RB'],
]
export function help(controls: Controls) {
  const key = (p: number, id: keyof Input) => keyLabel(controls.key(p, id))
  return panel(
    'How to play',
    `
    <p class="intro">Build up your rival’s damage to launch them farther. Knock them out of the workshop to take a life. Last fighter standing wins!</p>
    ${matchMedia('(pointer:coarse)').matches ? '<p class="touchGuide">Touch controls are for P1. Use Skill for your special and Ult for your ultimate. P2 needs a controller or keyboard.</p>' : ''}
    <div class="guide">
    <div>
      <div class="row"><b>Move</b><b>P1</b><b>P2</b><b>Pad</b></div>
      ${keys
        .map(
          ([action, label, pad]) => `<div class="row"><span>${label}</span>
        ${[0, 1].map((p) => `<button data-action="bind" data-player="${p}" data-key="${action}" aria-label="Rebind P${p + 1} ${label}">${key(p, action)}</button>`).join('')}
        <span>${pad}</span></div>`,
        )
        .join('')}
    </div>
    <aside>
      <h3>Off the edge?</h3>
      <p>Steer back and double jump. Hold jump and press special for one extra lift before landing.</p>
      <h3>Break their guard</h3>
      <p>Block on the ground to soften hits. Grabs and ultimates beat blocks. Dodge through them instead.</p>
      <h3>Festive Energy</h3>
      <p>Trade hits, block or dodge to fill the meter. Unleash Santa’s dash or Krampus’s area blast when it glows.</p>
      <h3>Pause</h3>
      <p>Press Esc or Start. In Local Versus, a single gamepad controls P2. With two, each player gets one.</p>
    </aside></div>
    <div class="panelFoot"><span>Click a key to rebind it.</span><button class="link" data-action="reset">Reset keys</button></div>`,
  )
}
export function settings() {
  function toggle(key: 'shake' | 'reduce' | 'contrast' | 'fps' | 'shadows', label: string) {
    return `<button class="option" data-action="${key}" role="switch" aria-checked="${prefs[key]}">${label}<b>${prefs[key] ? 'On' : 'Off'}</b></button>`
  }
  function range(key: 'music' | 'effects', label: string) {
    return `<label class="option">${label}<input type="range" data-volume="${key}" min="0" max="100" value="${prefs[key]}"><output>${prefs[key]}%</output></label>`
  }
  return panel(
    'Settings',
    `<div class="settings">
    ${range('music', 'Music')}${range('effects', 'Sound effects')}
    <button class="option" data-action="sound">Master sound<b>${prefs.muted ? 'Muted' : 'On'}</b></button>
    <button class="option" data-action="graphics">Resolution<b>${quality[prefs.graphics]} ${icon('arrow')}</b></button>
    ${toggle('shadows', 'Contact shadows')}${toggle('shake', 'Screen shake')}
    ${toggle('reduce', 'Reduce effects')}${toggle('contrast', 'Alternate player colors')}${toggle('fps', 'Show frame rate')}
    <button class="option" data-action="help">Controls &amp; key bindings${icon('arrow')}</button>
  </div>`,
  )
}
export function credits() {
  return panel(
    'Credits',
    `<div class="credits"><img src="./art/logo.webp" alt="Season’s Beatings">
    ${tag('Slop Game Studios')}<p>Combat prototype · v0.1.0</p>
    <p>Original 3D models, AI-assisted illustrations and procedural music featuring <i>Workshop Waltz</i> and <i>Midnight March</i>.</p>
    <p>Built with <a href="./licenses/three.txt" target="_blank" rel="noopener">Three.js</a>. Type by the <a href="./licenses/barlow.txt" target="_blank" rel="noopener">Barlow</a>, <a href="./licenses/barlow-condensed.txt" target="_blank" rel="noopener">Barlow Condensed</a> and <a href="./licenses/bangers.txt" target="_blank" rel="noopener">Bangers</a> projects.</p></div>`,
  )
}
export function pause() {
  return `<section class="veil"><div class="page pause">${heading('Paused', 'Santa’s Workshop')}
    <nav class="menu">${button('resume', 'Resume', 'play', true)}${button('restart', 'Restart', 'replay')}
    ${button('help', 'How to play', 'book')}${button('home', 'Main Menu', 'home')}</nav></div></section>${tools()}`
}
export function result(winner: number, local: boolean, id: FighterId) {
  const title = local ? `P${winner + 1} wins!` : winner ? 'Defeat' : 'Victory!'
  return `<section class="veil"><div class="page result">
    <div class="medal"><div class="portrait ${id}"></div>${icon('crown')}</div>
    ${heading(title, names[id] + ' wins the match')}
    <nav class="menu">${button('restart', 'Rematch', 'replay', true)}
    ${button('choose', 'Fighter select', 'swords')}${button('home', 'Main menu', 'home')}</nav>
  </div></section>${tools()}`
}
