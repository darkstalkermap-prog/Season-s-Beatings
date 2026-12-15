import type { Room } from './online/room'
import type { FighterId, Difficulty, StageId } from './types'
import { STAGES } from './sim/rules'
import { Controls } from './input'
import { prefs, quality } from './preferences'
import { icon, type Icon } from './icons'

export function round(action: string, label: string, symbol: Icon) {
  return `<button class="round" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`
}
function tools(home = false) {
  return `<nav class="tools">${round('sound', prefs.muted ? 'Unmute' : 'Mute', prefs.muted ? 'mute' : 'audio')}${home ? '' : round('settings', 'Settings', 'settings')}${round('full', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen', document.fullscreenElement ? 'exit' : 'full')}</nav>`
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
      ${button('online', 'Online Versus', 'globe')}
      <div class="menuLinks">${button('help', 'How to play', 'book')}${button('settings', 'Settings', 'settings')}</div>
    </nav>
  </section>
  <button class="studio" data-action="credits" title="Credits">${icon('snow')} Slop Game Studios</button>
  <div class="version">v0.6.0</div>${tools(true)}`
}

export const names: Record<FighterId, string> = {
  santa: 'Santa Claus',
  krampus: 'Krampus',
  bunny: 'Easter Bunny',
  frost: 'Jack Frost',
  horseman: 'Headless Horseman',
  leprechaun: 'Leprechaun',
}
export const roster = Object.keys(names) as FighterId[]
export const arenas: Record<StageId, string> = {
  workshop: 'Santa’s Workshop',
  dungeon: 'Krampus’s Dungeon',
  kingdom: 'Frozen Kingdom',
  wonderland: 'Easter Wonderland',
}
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
  bunny: [
    'Spring trickster',
    'Explosive Egg Toss',
    'Eggpocalypse',
    'Build speed as you run. Leap high and lob explosive eggs.',
  ],
  frost: [
    'Ice mage',
    'Ice Shard',
    'Absolute Zero',
    'Land two ice hits to slow your rival. Keep your distance.',
  ],
  horseman: [
    'Midnight rider',
    'Flaming Pumpkin',
    'Midnight Ride',
    'Close hits build speed and launch power up to three times.',
  ],
  leprechaun: [
    'Golden trickster',
    'Gold Coin Barrage',
    'Fool’s Fortune',
    'Dodge through attacks to power up your next heavy hit.',
  ],
}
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
  fighters: [FighterId, FighterId],
  arena: StageId,
  stocks: number,
  difficulty: Difficulty,
  controls: Controls,
  room?: Room,
) {
  const pads = controls.pads()
  const opponent = local || room ? 'P2' : 'CPU'
  const touch = matchMedia('(pointer:coarse)').matches
  function card(id: FighterId) {
    const chosen = id === fighters[0],
      rival = id === fighters[1]
    const [role, special, , info] = abilities[id]
    const owner = fighters.indexOf(id)
    const mine = room?.seat === owner
    const blocked = room && owner >= 0 && !mine
    const attrs = room
      ? `data-action="pick-${id}" aria-label="Choose ${names[id]}" aria-pressed="${mine}" ${blocked ? 'disabled' : ''}`
      : `data-action="${id}" data-fighter="${id}" data-side="0" aria-label="Choose ${names[id]} for P1" aria-pressed="${chosen}"`
    return `<article class="card ${chosen ? 'p1' : rival ? 'p2' : ''}">
      <button class="fighter ${id}" ${attrs}>
        <div class="portrait ${id}"></div>
        ${chosen || rival ? `<span class="badge">${chosen ? 'P1' : opponent}${mine ? ' · YOU' : ''}</span>` : ''}
        <div class="details">
          <h2>${names[id]}</h2>
          <strong>${role}</strong>
          <div class="special">${icon('bolt')} ${special}</div>
          <p>${info}</p>
        </div>
        ${
          room
            ? `<span class="pick network-pick">${owner < 0 ? 'Choose' : room.ready[owner] ? icon('check') + ' Ready' : mine ? 'Your pick' : 'Friend’s pick'}</span></button>`
            : `<span class="pick p1">${chosen ? icon('check') : ''}P1</span>
      </button>
      <button class="pick p2" data-action="rival-${id}" data-fighter="${id}" data-side="1" aria-label="Choose ${names[id]} for ${opponent}" aria-pressed="${rival}">${rival ? icon('check') : ''}${opponent}</button>
      <button class="modelButton" data-action="model-${id}" data-model="${id}" title="View ${names[id]} in 3D" aria-label="View ${names[id]} in 3D">${icon('cube')}</button>`
        }
    </article>`
  }
  function venue(id: StageId) {
    const map = STAGES[id]
    const host = id === 'kingdom' ? 'Jack Frost' : id === 'wonderland' ? 'Easter Bunny' : null
    const title = host ? `${host} · ${arenas[id]}` : arenas[id]
    // Draw the platforms from their collision coordinates.
    return `<button class="venue ${id}" title="${title}" ${room?.seat ? 'disabled' : ''} data-action="${id}" aria-pressed="${arena === id}">
      <svg viewBox="-14 -10 28 13" aria-hidden="true">
        <path d="M-${map.edge} 0h${2 * map.edge}l-2 2h-${2 * map.edge - 4}Z" fill="currentColor"/>
        ${map.platforms.map((p) => `<path d="M${p.left} ${-p.y * 1.35}H${p.right}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`).join('')}
      </svg>
      <span>${arenas[id]}</span>
    </button>`
  }
  const venues = `<div class="venues" role="group" aria-label="Arena">${(Object.keys(arenas) as StageId[]).map(venue).join('')}</div>`
  if (room) {
    const seat = room.seat
    const ready = room.ready[seat]
    const hint = ready
      ? 'Waiting for your friend'
      : room.ready[1 - seat]
        ? 'Your friend is ready'
        : 'Both players must ready up'
    return `<section class="page select lobby">
      ${heading('Choose your fighter', `Private room · P${seat + 1} · ${seat ? 'Guest' : 'Host'}`)}
      <div class="cards">${roster.map(card).join('')}</div>
      <div class="options">${venues}${seat ? `<div>${icon('heart')} Lives ${stocks}</div>` : choice('stocks', 'Lives', String(stocks), 'heart')}</div>
      ${button('ready', ready ? 'Cancel ready' : 'Ready up', ready ? 'back' : 'check', true)}
      <div class="hint lobbyControl"><span role="status">${hint} · ${seat ? 'Host sets rules' : 'You set the rules'}</span><button class="link" data-action="help">P1 controls</button></div>
    </section><button class="back" data-action="leave">${icon('back')} Leave</button>${ping(room)}`
  }
  return `<section class="page select">
    ${heading('Choose your fighters', local ? 'Local Versus' : 'Player vs CPU')}
    <div class="cards">${roster.map(card).join('')}</div>
    <div class="options">
      ${venues}
      ${choice('stocks', 'Lives', String(stocks), 'heart')}
      ${local ? '' : choice('difficulty', 'CPU', difficulty, 'settings')}
    </div>
    ${button('start', 'Fight!', 'swords', true)}
    <button class="hint" data-action="help">${icon(pads ? 'pad' : 'keyboard')} ${
      local
        ? pads >= 2
          ? 'Two controllers connected'
          : pads
            ? `P${2 - controls.singlePad()} keyboard · P${1 + controls.singlePad()} controller`
            : touch
              ? 'P2 requires keyboard or controller'
              : 'Shared keyboard'
        : pads
          ? 'Controller connected'
          : touch
            ? 'Touch controls'
            : controls.layout() === 'classic'
              ? 'Classic keyboard'
              : 'Keyboard + mouse'
    } · Adjust controls</button>
  </section>${back()}${tools()}`
}

const finishes: Record<FighterId, string> = {
  santa: 'Ride the sleigh across the deck, launching anyone in your path.',
  krampus: 'Swing a ring of chains to launch nearby rivals.',
  bunny: 'Fire five painted eggs in a row. The last blast sends your rival flying.',
  horseman: 'Mount a spectral horse and thunder across the stage, launching your rival.',
  leprechaun: 'Set three traps near your rival. The first to catch them bursts into gold.',
  frost: 'Call down an ice storm that slows and launches nearby rivals.',
}

export function profile(id: FighterId) {
  const [role, special, ultimate, info] = abilities[id]
  return `<div class="veil"><section class="showcase ${id}">
    <div class="turntable">
      <div id="inspect" aria-label="3D model of ${names[id]}"></div>
      <nav>
        ${round('turnLeft', 'Rotate left', 'left')}
        <button class="zoom" data-action="zoom" aria-pressed="false">${icon('zoom')}<span>Close-up</span></button>
        ${round('turnRight', 'Rotate right', 'arrow')}
      </nav>
    </div>
    <div class="bio">
      <div class="portrait ${id}"></div>
      <div class="moveList">
        <h1>${names[id]}</h1>
        <strong>${role}</strong>
        <h3>${icon('bolt')} ${special}</h3>
        <p>${info}</p>
        <h3>${icon('crown')} ${ultimate}</h3>
        <p>${finishes[id]}</p>
      </div>
    </div>
    ${round('back', 'Return to fighter select', 'close')}
  </section></div>`
}

function panel(heading: string, contents: string) {
  return `<div class="veil"><section class="panel">
    <header><h1>${heading}</h1>${round('back', 'Close', 'close')}</header>
    ${contents}</section></div>`
}
export function help(title: string, content: string) {
  return panel(title, content)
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
    <button class="settingsControls" data-action="help">${icon('pad')}<span><strong>Controls</strong> Keyboard, mouse, controller &amp; touch</span>${icon('arrow')}</button>
    <h3>Audio</h3>
    ${range('music', 'Music')}${range('effects', 'Sound effects')}
    <button class="option" data-action="sound">Master sound<b>${prefs.muted ? 'Muted' : 'On'}</b></button>
    <h3>Display &amp; effects</h3>
    <button class="option" data-action="graphics">Resolution<b>${quality[prefs.graphics]} ${icon('arrow')}</b></button>
    <button class="option" data-action="wide">Camera<b>${prefs.wide ? 'Full stage' : 'Follow fighters'} ${icon('arrow')}</b></button>
    ${toggle('shadows', 'Contact shadows')}${toggle('shake', 'Screen shake')}
    ${toggle('reduce', 'Reduce effects')}${toggle('contrast', 'Alternate player colors')}${toggle('fps', 'Show frame rate')}
  </div>`,
  )
}
export function credits() {
  return panel(
    'Credits',
    `<div class="credits"><img src="./art/logo.webp" alt="Season’s Beatings">
    ${tag('Slop Game Studios')}<p>Combat prototype · v0.6.0</p>
    <p>Original 3D models, AI-assisted illustrations and procedural music featuring <i>Workshop Waltz</i>, <i>Midnight March</i>, <i>Cinder Canticle</i>, <i>Aurora Glass</i> and <i>Sugar Meadow</i>.</p>
    <p>Built with <a href="./licenses/three.txt" target="_blank" rel="noopener">Three.js</a> and <a href="./licenses/peerjs.txt" target="_blank" rel="noopener">PeerJS</a>. Type by the <a href="./licenses/barlow.txt" target="_blank" rel="noopener">Barlow</a>, <a href="./licenses/barlow-condensed.txt" target="_blank" rel="noopener">Barlow Condensed</a> and <a href="./licenses/bangers.txt" target="_blank" rel="noopener">Bangers</a> projects.</p></div>`,
  )
}
export function ping(room: Room) {
  return `<div class="ping">${icon('globe')}<span data-ping>${room.latency === undefined ? 'Online' : room.latency + ' ms'}</span></div>`
}
export function pause(arena: StageId, room?: Room) {
  if (room)
    return `<section class="veil"><div class="page pause">${heading('Paused', 'Private match · ' + arenas[arena])}
    <nav class="menu">${button('resume', 'Resume', 'play', true)}${button('help', 'Controls', 'pad')}${button('leave', 'Leave room', 'back')}</nav>
    <p>Paused for both players</p></div>${ping(room)}</section>`
  return `<section class="veil"><div class="page pause">${heading('Paused', arenas[arena])}
    <nav class="menu">${button('resume', 'Resume', 'play', true)}${button('restart', 'Restart', 'replay')}
    ${button('help', 'Controls', 'pad')}${button('home', 'Main Menu', 'home')}</nav></div></section>${tools()}`
}
export function result(winner: number, local: boolean, id: FighterId, room?: Room) {
  const title = room
    ? room.seat === winner
      ? 'Victory!'
      : 'Defeat'
    : local
      ? `P${winner + 1} wins!`
      : winner
        ? 'Defeat'
        : 'Victory!'
  return `<section class="veil"><div class="page result">
    <div class="medal"><div class="portrait ${id}"></div>${icon('crown')}</div>
    ${heading(title, names[id] + ' wins the match')}
    ${
      room
        ? `<nav class="menu">${button('restart', room.rematch[room.seat] ? 'Waiting…' : 'Rematch', 'replay', true)}
    ${button('choose', 'Fighter select', 'swords')}${button('leave', 'Leave room', 'back')}</nav>
    <p role="status">${room.rematch[1 - room.seat] ? 'Your friend wants a rematch!' : 'Both players must agree to a rematch.'}</p>`
        : `<nav class="menu">${button('restart', 'Rematch', 'replay', true)}
    ${button('choose', 'Fighter select', 'swords')}${button('home', 'Main menu', 'home')}</nav>`
    }
  </div></section>${room ? ping(room) : tools()}`
}
