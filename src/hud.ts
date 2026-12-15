import './partyHud.css'
import type { GameState } from './types'
import { icon } from './icons'
import { names, round, ping } from './views'
import { prefs } from './preferences'
import { padStyle } from './guide'
import { Controls, keyLabel } from './input'
import { playerColor, playerLabel, shortNames } from './players'
import { isTeamMode, teamOf } from './sim/rules'

export function elapsed(ticks: number) {
  const s = Math.floor(ticks / 60)
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}

type Point = { x: number; y: number; visible?: boolean }

export class HUD {
  private tags: NodeListOf<HTMLElement>
  private cards: NodeListOf<HTMLElement>
  private message: HTMLElement
  private timer: HTMLElement
  private fps: HTMLElement
  private lastDamage: number[] = []
  private lastStocks: number[] = []
  private lastEnergy: number[] = []
  private placed: Point[]
  private seconds = -1
  constructor(
    el: HTMLElement,
    state: GameState,
    local: boolean,
    keys: Controls,
    private room?: { seat: number; latency?: number },
    private humans = room ? state.fighters.length : local ? 2 : 1,
  ) {
    const { mode, fighters, allies } = state
    const party = fighters.length > 2
    const teams = isTeamMode(mode)
    const players = fighters.map((_, i) => {
      if (i === room?.seat) return 'YOU'
      if (i >= humans) return party ? 'CPU ' + (i + 1) : 'CPU'
      return playerLabel(mode, i)
    })
    const colors = fighters.map((_, i) => playerColor(mode, i, prefs.contrast, allies))
    const markers = players
      .map(
        (player, i) =>
          `<div class="marker p${i + 1}${i === room?.seat ? ' self' : ''}" style="--player:${colors[i]}">${player}</div>`,
      )
      .join('')
    const cards = fighters
      .map((f, i) => {
        // Group allies visually. DOM order and the simulation always use seat order.
        const order = teams ? teamOf(mode, i, allies) * (fighters.length / 2) : i
        return `<div class="status p${i + 1}" style="--player:${colors[i]};order:${order}" role="group" aria-label="${players[i]} · ${names[f.id]}">
        <div class="headshot"><div class="portrait ${f.id}"></div></div>
        <div class="stats">
          <div class="id"><strong>${players[i]}</strong> <span>${party ? (shortNames[f.id] ?? names[f.id]) : names[f.id]}</span></div>
          <div class="damage"><span>0</span><small>%</small></div>
          <div class="lives" role="img"></div>
          <div class="energy" role="meter" aria-label="Ultimate charge" aria-valuemin="0" aria-valuemax="100"><i></i></div>
          <div class="ready">${icon('bolt')} Ultimate <span></span></div>
        </div></div>`
      })
      .join('')
    const layout = party ? ` partyHud seats${fighters.length}${teams ? ' teams' : ''}` : ''
    el.innerHTML = `<section class="hud${layout}">${room ? ping(room) : ''}
      <div class="timer">${icon('clock')}<span>0:00</span></div>
      <div class="tools">${round('pause', 'Pause (Esc)', 'pause')}</div>
      ${markers}
      ${party ? `<div class="stockLine">${cards}</div>` : cards}
      <div class="call" role="status"></div><div class="fps"></div>
    </section>`
    this.tags = el.querySelectorAll('.marker')
    this.placed = fighters.map(() => ({ x: 0, y: 0 }))
    this.cards = el.querySelectorAll('.status')
    this.message = el.querySelector('.call')!
    this.timer = el.querySelector('.timer span')!
    this.fps = el.querySelector('.fps')!
    this.updatePrompts(keys, local)
  }

  updatePrompts(keys: Controls, local: boolean) {
    const humans = this.room || !local ? 1 : this.humans
    this.cards.forEach((card, i) => {
      const prompt = card.querySelector('.ready span')!
      if (this.room ? i !== this.room.seat : i >= humans) {
        prompt.textContent = 'ready'
        return
      }
      const seat = this.room ? 0 : i
      const index = keys.padIndex(seat, humans)
      const label = keyLabel(keys.key(seat, 'ultimate'))
      const pad = index < 0 ? '' : keys.padLabel('ultimate', padStyle(keys, index), seat)
      const bindings = [label, pad].filter(Boolean)
      prompt.textContent = bindings.length ? '· ' + bindings.join(' / ') : 'ready'
    })
  }

  announce(text: string, small = false) {
    this.message.textContent = text
    this.message.className = 'call' + (small ? ' small' : '')
    if (!prefs.reduce && text)
      this.message.animate(
        [{ scale: '1.55', opacity: 0.1 }, { scale: '.95', opacity: 1, offset: 0.7 }, { scale: '1' }],
        { duration: 190 },
      )
  }

  // When several fighters meet, keep their labels readable without moving
  // the pointers sideways or forcing a DOM layout for each measurement.
  private placeTags(points: Point[], state: GameState) {
    const party = this.tags.length > 2
    const unit = Math.max(11, Math.min(innerWidth * 0.011, innerHeight * 0.02))
    const row = Math.ceil(1.75 * unit)
    let count = 0
    for (let i = 0; i < this.tags.length; i++) {
      const tag = this.tags[i],
        f = state.fighters[i],
        point = points[i]
      const hide = !point || point.visible === false || f.action === 'ko' || !f.stocks
      if (tag.hidden !== hide) tag.hidden = hide
      if (hide) continue
      const x = Math.round(point.x)
      let y = Math.max(45, Math.round(point.y))
      if (party) {
        // Stack upward until the top edge, then fill below the stack.
        let direction = -1
        for (let j = 0; j < count; j++) {
          const other = this.placed[j]
          if (Math.abs(other.x - x) >= 3.1 * unit || Math.abs(other.y - y) >= row) continue
          if (other.y < row * 2) direction = 1
          y = other.y + direction * row
          j = -1
        }
        this.placed[count].x = x
        this.placed[count++].y = y
      }
      tag.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-130%)`
    }
  }

  draw(state: GameState, points: Point[], fps: number) {
    if (this.seconds !== Math.floor(state.tick / 60)) {
      this.seconds = Math.floor(state.tick / 60)
      this.timer.textContent = elapsed(state.tick)
      if (prefs.fps) this.fps.textContent = Math.round(fps) + ' FPS'
    }
    this.placeTags(points, state)
    for (let i = 0; i < state.fighters.length; i++) {
      const f = state.fighters[i],
        card = this.cards[i]
      if (this.lastDamage[i] !== f.damage) {
        const dmg = card.querySelector<HTMLElement>('.damage')!
        dmg.querySelector('span')!.textContent = String(f.damage)
        dmg.style.color =
          f.damage >= 100 ? '#ff4f4f' : f.damage >= 65 ? '#ff9148' : f.damage >= 30 ? '#ffe272' : '#fff'
        if (f.damage > 0 && !prefs.reduce)
          dmg.animate(
            [
              { scale: '1.3', rotate: '-6deg' },
              { scale: '1', rotate: '0deg' },
            ],
            180,
          )
        this.lastDamage[i] = f.damage
      }
      const changed = this.lastStocks[i] !== f.stocks
      if (changed) {
        const lives = card.querySelector('.lives')!
        lives.innerHTML = icon('heart').repeat(f.stocks)
        lives.setAttribute('aria-label', f.stocks + (f.stocks === 1 ? ' life' : ' lives'))
        card.classList.toggle('out', !f.stocks)
        this.lastStocks[i] = f.stocks
      }
      if (changed || this.lastEnergy[i] !== f.energy) {
        const bar = card.querySelector<HTMLElement>('.energy')!
        bar.querySelector('i')!.style.transform = 'scaleX(' + f.energy / 100 + ')'
        bar.setAttribute('aria-valuenow', String(f.energy))
        card.classList.toggle('charged', f.stocks > 0 && f.energy === 100)
        this.lastEnergy[i] = f.energy
      }
    }
  }
}
