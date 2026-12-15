import type { Room } from './online/room'
import type { PartyRoom } from './online/party'
import { isTeamMode, teamOf } from './sim/rules'
import type { Mode } from './types'
export type Session = Room | PartyRoom

import type { FighterId, Difficulty, StageId } from './types'
import { prefs, quality } from './preferences'
import { icon, type Icon } from './icons'

export function round(action: string, label: string, symbol: Icon) {
  return `<button class="round" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`
}
export function tools(home = false) {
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
  <div class="version">v0.7.0</div>${tools(true)}`
}

export const names: Record<FighterId, string> = {
  santa: 'Santa Claus',
  krampus: 'Krampus',
  bunny: 'Easter Bunny',
  frost: 'Jack Frost',
  horseman: 'Headless Horseman',
  leprechaun: 'Leprechaun',
  cupid: 'Cupid',
  time: 'Father Time',
  ginger: 'Gingerbread Warrior',
  reaper: 'Grim Reaper',
  nature: 'Mother Nature',
  turkey: 'Thanksgiving Turkey',
  snowman: 'Snowman',
  nutcracker: 'Nutcracker',
}
export const roster = Object.keys(names) as FighterId[]
export const arenas: Record<StageId, string> = {
  workshop: 'Santa’s Workshop',
  dungeon: 'Krampus’s Dungeon',
  kingdom: 'Frozen Kingdom',
  wonderland: 'Easter Wonderland',
  hollow: 'Sleepy Hollow',
  tavern: 'Leprechaun’s Tavern',
  palace: 'Cupid’s Palace',
  city: 'New Year’s City',
  village: 'Gingerbread Village',
  cemetery: 'Haunted Cemetery',
  grove: 'Enchanted Grove',
  feast: 'Thanksgiving Dinner',
  mountain: 'Winter Mountain',
  express: 'North Pole Express',
}
export const residents: Record<StageId, FighterId> = {
  workshop: 'santa',
  dungeon: 'krampus',
  kingdom: 'frost',
  wonderland: 'bunny',
  hollow: 'horseman',
  tavern: 'leprechaun',
  palace: 'cupid',
  city: 'time',
  village: 'ginger',
  cemetery: 'reaper',
  grove: 'nature',
  feast: 'turkey',
  mountain: 'snowman',
  express: 'nutcracker',
}
export const modeNames: Record<Mode, string> = {
  duel: '1v1',
  '2v2': '2v2',
  ffa4: '4P FFA',
  '4v4': '4v4',
  ffa8: '8P FFA',
}
export const abilities: Record<FighterId, [string, string, string, string]> = {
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
  cupid: [
    'Winged duelist',
    'Heartseeker',
    'Heartstorm',
    'Send a heart flying straight ahead. Use your third jump to chase a rival or get back on stage.',
  ],
  time: [
    'Keeper of the clock',
    'Pendulum',
    'Midnight Chime',
    'Slow nearby rivals with a swing of time. Your dodge recharges faster.',
  ],
  ginger: [
    'Candy brawler',
    'Sugar Rush',
    'Crumb Quake',
    'Rush straight through the crowd. Blocking stops all chip damage.',
  ],
  reaper: [
    'Soul collector',
    'Scythe Sweep',
    'Last Rites',
    'Catch rivals with a sweeping arc. Clean melee hits heal 2% damage.',
  ],
  nature: [
    'Guardian of the grove',
    'Briar Bloom',
    'Wild Garden',
    'Lob seeds over opponents. Step away from the fight to regenerate.',
  ],
  turkey: [
    'Harvest champion',
    'Wing Rush',
    'Harvest Feast',
    'Charge forward and hold jump as you fall to glide back to safety.',
  ],
  snowman: [
    'Winter bruiser',
    'Snowball',
    'Blizzard',
    'Toss chilling snowballs to slow your rivals and line up a heavy hit.',
  ],
  nutcracker: [
    'Clockwork guard',
    'Cannon Shot',
    'Royal March',
    'Fire straight down the stage. Land heavy attacks for extra energy.',
  ],
}
export const difficulties: Difficulty[] = ['easy', 'normal', 'hard', 'expert']

export function back() {
  return `<button class="back" data-action="back">${icon('back')} Back</button>`
}
export function heading(title: string, subtitle: string) {
  return `<header>${tag(subtitle)}<h1>${title}</h1></header>`
}
const finishes: Record<FighterId, string> = {
  cupid: 'Spread your wings and unleash five hearts in quick succession.',
  time: 'Ring the midnight bell to slow and launch nearby rivals.',
  ginger: 'Strike the floor with a devastating blast of sugar and crumbs.',
  reaper: 'Surge across the deck in a flash of spectral energy.',
  nature: 'Summon a burst of wild growth that launches nearby foes.',
  turkey: 'Clear the table with a powerful blast that sends rivals flying.',
  snowman: 'Blanket the arena with a flurry of five snowballs.',
  nutcracker: 'Lead a clockwork charge through the opposing line.',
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
    ${tag('Slop Game Studios')}<p>Combat prototype · v0.7.0</p>
    <p>14 original 3D fighters and arenas, AI-assisted illustrations and a procedural soundtrack featuring <i>Workshop Waltz</i>, <i>The Lantern Gallop</i>, <i>Fernsong</i> and <i>The Polar Local</i>.</p>
    <p>Built with <a href="./licenses/three.txt" target="_blank" rel="noopener">Three.js</a> and <a href="./licenses/peerjs.txt" target="_blank" rel="noopener">PeerJS</a>. Type by the <a href="./licenses/barlow.txt" target="_blank" rel="noopener">Barlow</a>, <a href="./licenses/barlow-condensed.txt" target="_blank" rel="noopener">Barlow Condensed</a> and <a href="./licenses/bangers.txt" target="_blank" rel="noopener">Bangers</a> projects.</p></div>`,
  )
}
export function ping(room: { latency?: number }) {
  return `<div class="ping">${icon('globe')}<span data-ping>${room.latency === undefined ? 'Online' : room.latency + ' ms'}</span></div>`
}
export function pause(arena: StageId, room?: Session, mode: Mode = 'duel') {
  if (room)
    return `<section class="veil"><div class="page pause">${heading('Paused', 'Private match · ' + modeNames[mode] + ' · ' + arenas[arena])}
    <nav class="menu">${button('resume', 'Resume', 'play', true)}${button('help', 'Controls', 'pad')}${button('leave', 'Leave room', 'back')}</nav>
    <p>Paused for everyone</p></div>${ping(room)}</section>`
  return `<section class="veil"><div class="page pause">${heading('Paused', modeNames[mode] + ' · ' + arenas[arena])}
    <nav class="menu">${button('resume', 'Resume', 'play', true)}${button('restart', 'Restart', 'replay')}
    ${button('help', 'Controls', 'pad')}${button('home', 'Main Menu', 'home')}</nav></div></section>${tools()}`
}
export function won(winner: number, seat: number, mode: Mode, allies: boolean) {
  return teamOf(mode, winner, allies) === teamOf(mode, seat, allies)
}
export function result(
  winner: number,
  local: boolean,
  id: FighterId,
  mode: Mode,
  allies: boolean,
  room?: Session,
) {
  const teams = isTeamMode(mode)
  const team =
    teamOf(mode, winner, allies) === 0 ? (prefs.contrast ? 'Cyan' : 'Blue') : prefs.contrast ? 'Gold' : 'Red'
  const label = teams ? team + ' team' : `P${winner + 1}`
  const title =
    local && !room ? label + ' wins!' : won(winner, room?.seat ?? 0, mode, allies) ? 'Victory!' : 'Defeat'
  const subtitle = teams ? team + ' team · ' + modeNames[mode] : names[id] + ' wins the match'
  const rematch =
    room && 'mode' in room
      ? `Rematch · ${room.rematch.filter(Boolean).length} of ${room.humans} ready`
      : room?.rematch[1 - room.seat]
        ? 'Your friend wants a rematch!'
        : 'Both players must agree to a rematch.'
  return `<section class="veil"><div class="page result">
    <div class="medal"><div class="portrait ${id}"></div>${icon('crown')}</div>
    ${heading(title, subtitle)}
    ${
      room
        ? `<nav class="menu">${button('restart', room.rematch[room.seat] ? 'Waiting…' : 'Rematch', 'replay', true)}
    ${button('choose', 'Fighter select', 'swords')}${button('leave', 'Leave room', 'back')}</nav>
    <p role="status">${rematch}</p>`
        : `<nav class="menu">${button('restart', 'Rematch', 'replay', true)}
    ${button('choose', 'Fighter select', 'swords')}${button('home', 'Main menu', 'home')}</nav>`
    }
  </div></section>${room ? ping(room) : tools()}`
}
