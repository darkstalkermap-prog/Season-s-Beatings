import type { Difficulty, FighterId, Mode, StageId } from './types'
import type { Controls } from './input'
import { isTeamMode, layoutFor, MODE_SIZE, teamOf } from './sim/rules'
import { playerColor, shortNames } from './players'
import { prefs } from './preferences'
import { icon, type Icon } from './icons'
import {
  abilities,
  arenas,
  names,
  roster,
  residents,
  modeNames,
  tools,
  back,
  ping,
  button,
  type Session,
} from './views'
import './selection.css'

export class Lineup {
  mode: Mode = 'duel'
  localPlayers = 2
  allies = false
  active = 0
  fighters: FighterId[] = roster.slice(0, 2)

  setMode(next: Mode) {
    this.mode = next
    const count = MODE_SIZE[next]
    const keep = this.fighters.slice(0, count)
    this.fighters = keep.concat(roster.filter((id) => !keep.includes(id))).slice(0, count)
    this.active = 0
  }

  pick(seat: number, id: FighterId) {
    const other = this.fighters.indexOf(id)
    if (other >= 0) this.fighters[other] = this.fighters[seat]
    this.fighters[seat] = id
    if (this.mode !== 'duel') this.active = (seat + 1) % this.fighters.length
  }

  humans(local: boolean, controls: Controls) {
    return local ? Math.min(this.localPlayers, controls.capacity(), this.fighters.length) : 1
  }
}

const stageColors: Record<StageId, string> = {
  workshop: '#73caff',
  dungeon: '#ff8060',
  kingdom: '#75f4f9',
  wonderland: '#ff9aca',
  hollow: '#ffa951',
  tavern: '#66e58b',
  palace: '#ff7288',
  city: '#ad9aff',
  village: '#ffbb86',
  cemetery: '#d089ff',
  grove: '#83e86b',
  feast: '#ffab58',
  mountain: '#b3d3ff',
  express: '#ff6579',
}

function setting(action: string, label: string, value: string, symbol: Icon, locked = false) {
  const text = `${icon(symbol)}<span>${label} <b>${value}</b></span>`
  if (locked) return `<div class="choice">${text}</div>`
  return `<button class="choice" data-action="${action}">${text}${icon('arrow')}</button>`
}

function escapeAttr(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export function select(
  local: boolean,
  lineup: Lineup,
  arena: StageId,
  stocks: number,
  difficulty: Difficulty,
  controls: Controls,
  room?: Session,
) {
  const party = room && 'mode' in room ? room : undefined
  const mode = room ? (party?.mode ?? 'duel') : lineup.mode
  const allies = party?.allies ?? lineup.allies
  const teams = isTeamMode(mode)
  const fighters = room?.fighters ?? lineup.fighters
  const humans = room ? (party?.humans ?? 2) : lineup.humans(local, controls)
  const count = fighters.length
  const duel = count === 2
  const active = room?.seat ?? lineup.active
  const opposite = local ? 'P2' : 'CPU'
  const color = (seat: number) => playerColor(mode, seat, prefs.contrast, allies)
  const number = (seat: number) =>
    seat === room?.seat ? 'YOU' : seat >= humans ? (duel ? 'CPU' : 'CPU ' + (seat + 1)) : 'P' + (seat + 1)
  const choosing = !room && !duel
  const locked = !!room?.seat
  const teamName = (index: number) =>
    teamOf(mode, index, allies) === 0 ? (prefs.contrast ? 'Cyan' : 'Blue') : prefs.contrast ? 'Gold' : 'Red'

  function card(id: FighterId) {
    const owner = fighters.indexOf(id)
    const mine = owner === active
    const taken = owner !== -1
    const blocked = room && taken && owner < humans && !mine
    const seat = duel ? 0 : active
    const title = names[id]
    const attrs = room
      ? `data-action="pick-${id}" aria-label="Choose ${title}" ${blocked ? 'disabled' : ''}`
      : `data-action="${id}" data-fighter="${id}" data-side="${seat}" aria-label="Choose ${title} for ${number(seat)}"`
    const detail = room && taken && room.ready[owner] ? icon('check') : ''
    const tabs = duel && !room
    return `<article class="card ${taken ? 'selected' : ''}" ${taken ? `style="--owner:${color(owner)}"` : ''}>
      <button class="fighter ${id}" ${attrs} aria-pressed="${room ? mine : owner === seat}" title="${title} · ${abilities[id][1]}">
        <span class="portrait ${id}"></span>
        ${taken ? `<span class="badge">${detail}${number(owner)}</span>` : ''}
        <span class="heroName ${title.length > 15 ? 'long' : ''}">${title}</span>
        ${tabs ? `<span class="pick p1">${owner === 0 ? icon('check') : ''}${number(seat)}</span>` : ''}
      </button>
      ${tabs ? `<button class="pick p2" data-action="rival-${id}" data-fighter="${id}" data-side="1" aria-label="Choose ${title} for ${opposite}" aria-pressed="${owner === 1}">${owner === 1 ? icon('check') : ''}${opposite}</button>` : ''}
      ${room ? '' : `<button class="modelButton" data-action="model-${id}" data-model="${id}" title="View ${title} in 3D" aria-label="View ${title} in 3D">${icon('cube')}</button>`}
    </article>`
  }

  function venue(id: StageId) {
    const map = layoutFor(id, count)
    const aspect = map.edge / 12.5
    return `<button class="venue ${id}" style="--land:${stageColors[id]}" data-action="${id}" title="${names[residents[id]]} · ${arenas[id]}" aria-pressed="${arena === id}" ${locked ? 'disabled' : ''}>
      <svg viewBox="-14 -10 28 13" aria-hidden="true">
        <path d="M-12.5 0h25l-2 2h-21Z" fill="currentColor"/>
        ${map.platforms.map((p) => `<path d="M${p.left / aspect} ${-p.y * 1.35}H${p.right / aspect}" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`).join('')}
      </svg><span>${arenas[id]}</span>
    </button>`
  }

  function seat(id: FighterId, index: number) {
    const ready = room?.ready[index]
    const who = number(index)
    const label = teams ? teamName(index) + ' · ' + who : who
    const device =
      index >= humans
        ? 'CPU'
        : room
          ? ready
            ? 'Ready'
            : index === room.seat
              ? 'Your pick'
              : 'Choosing'
          : controls.deviceLabel(index, humans)
    const display = duel || index >= humans ? abilities[id][1] : device
    const portrait = `<div class="portrait ${id}"></div>`
    const body = `${portrait}<div><strong>${ready ? icon('check') : ''}${label}</strong><b>${count === 8 ? (shortNames[id] ?? names[id]) : names[id]}</b><small>${display}</small></div>`
    const attrs = `class="seat" style="--owner:${color(index)}" title="${label} · ${names[id]} · ${device} · ${abilities[id][1]}"`
    if (!choosing) return `<div ${attrs}>${body}</div>`
    return `<button ${attrs} data-action="seat-${index}" aria-label="Edit ${who}, ${names[id]}" aria-pressed="${index === active}">${body}</button>`
  }

  const modeBar = room
    ? `<div class="roomMode"><b>${modeNames[mode]}</b> ${humans} / ${count} players ${count > humans ? `· ${count - humans} CPU` : ''}</div>`
    : `<nav class="modes" aria-label="Match format">${(Object.keys(modeNames) as Mode[]).map((m) => `<button data-action="mode-${m}" aria-pressed="${m === mode}" title="${m.startsWith('ffa') ? MODE_SIZE[m] + ' player free-for-all' : modeNames[m]}">${modeNames[m]}</button>`).join('')}</nav>`
  const partyShare = party
    ? `<div class="partyShare"><input data-invite tabindex="-1" readonly value="${escapeAttr(party.invite)}" aria-label="Invite link"><button data-action="copy">${icon('copy')} Copy invite</button><b>${party.code}</b></div>`
    : ''
  const ready = room?.ready[active]
  const hint = party
    ? ready
      ? 'Waiting for everyone'
      : humans === 1
        ? 'Invite friends or play with CPUs'
        : 'Everyone must ready up'
    : room
      ? ready
        ? 'Waiting for your friend'
        : room.ready[1 - active]
          ? 'Your friend is ready'
          : 'Both players must ready up'
      : choosing
        ? teams
          ? allies
            ? 'First half vs second half'
            : 'Odd vs even player numbers'
          : 'Free-for-all · Last fighter standing wins'
        : local
          ? controls.pads() === 1
            ? 'P' + (controls.singlePad() + 1) + ' controller'
            : controls.pads() >= 2
              ? 'P1 and P2 controllers'
              : 'Choose P1 and P2'
          : 'Pick your fighter and CPU'
  const action = room
    ? button('ready', ready ? 'Unready' : 'Ready up', ready ? 'back' : 'check', true)
    : button('start', 'Fight!', 'swords', true)
  const top = room
    ? `Private room · P${active + 1} · ${locked ? 'Guest' : 'Host'}`
    : local
      ? 'Local versus'
      : 'Player vs CPU'
  const notice = room
    ? 'Choose your fighter'
    : choosing
      ? 'Picking for ' + number(active)
      : 'Choose your fighters'
  const mapName = names[residents[arena]]
  return `<section class="select ${room ? 'lobby' : ''} ${!room && duel ? 'twoPicks' : ''} seats-${count}">
    <header><span>${top}</span><h1>${notice}</h1></header>
    <div class="matchBar">${modeBar}${partyShare}
      <div class="options">
       ${local && !duel && !room ? setting('humans', 'Players', String(humans), 'people') : ''}
       ${teams ? setting('allies', 'Teams', allies ? 'Together' : 'Split', 'people', locked) : ''}
       ${setting('stocks', 'Lives', String(stocks), 'heart', locked)}
       ${!room && humans < count ? setting('difficulty', 'CPU', difficulty, 'settings') : ''}
      </div>
    </div>
    <div class="draft">
      <section class="lineup"><h2>Fighters <small>${room ? 'You control P' + (active + 1) : choosing ? `Select a slot below to edit it` : 'Cube icon · View in 3D'}</small></h2>
      <div class="cards">${roster.map(card).join('')}</div></section>
      <section class="maps"><h2>Arena <small>${duel ? '' : count === 4 ? '1.5× width · ' : '2× width · '}Home of ${mapName}</small></h2>
      <div class="venues" role="group" aria-label="Arena">${(Object.keys(arenas) as StageId[]).map(venue).join('')}</div></section>
    </div>
    <div class="slots" style="--count:${count}">${fighters.map(seat).join('')}</div>
    <footer>${action}
    <div class="hint lobbyControl"><span role="status">${hint}</span><button data-action="help">${icon(controls.pads() ? 'pad' : 'keyboard')} ${room ? 'P1 controls' : 'Adjust controls'}</button></div></footer>
  </section>${room ? `<button class="back" data-action="leave">${icon('back')} Leave</button>` + ping(room) : back() + tools()}`
}
