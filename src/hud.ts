import type { GameState } from './types'
import { icon } from './icons'
import type { Room } from './online/room'
import { names, round, ping } from './views'
import { prefs } from './preferences'
import { device } from './guide'
import { Controls, keyLabel } from './input'

export function elapsed(ticks: number) {
  const s = Math.floor(ticks / 60)
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}

export class HUD {
  private tags: NodeListOf<HTMLElement>
  private cards: NodeListOf<HTMLElement>
  private message: HTMLElement
  private timer: HTMLElement
  private fps: HTMLElement
  private lastDamage = [-1, -1]
  private lastStocks = [-1, -1]
  private lastEnergy = [-1, -1]
  private seconds = -1
  constructor(
    el: HTMLElement,
    state: GameState,
    local: boolean,
    keys: Controls,
    private room?: Room,
  ) {
    const players = room
      ? [0, 1].map((i) => (room.seat === i ? 'YOU' : 'P' + (i + 1)))
      : ['P1', local ? 'P2' : 'CPU']
    el.innerHTML = `<section class="hud">${room ? ping(room) : ''}
      <div class="timer">${icon('clock')}<span>0:00</span></div>
      <div class="tools">${round('pause', 'Pause (Esc)', 'pause')}</div>
      ${state.fighters
        .map(
          (f, i) => `<div class="marker p${i + 1}">${players[i]}</div>
        <div class="status p${i + 1}">
        <div class="headshot"><div class="portrait ${f.id}"></div></div>
        <div class="stats">
          <div class="id"><strong>${players[i]}</strong> ${names[f.id]}</div>
          <div class="damage"><span>0</span><small>%</small></div>
          <div class="lives"></div>
          <div class="energy"><i></i></div>
          <div class="ready">${icon('bolt')} Ultimate <span></span></div>
        </div></div>`,
        )
        .join('')}
      <div class="call" role="status"></div><div class="fps"></div>
    </section>`
    this.tags = el.querySelectorAll('.marker')
    this.cards = el.querySelectorAll('.status')
    this.message = el.querySelector('.call')!
    this.timer = el.querySelector('.timer span')!
    this.fps = el.querySelector('.fps')!
    this.updatePrompts(keys, local)
  }

  updatePrompts(keys: Controls, local: boolean) {
    this.cards.forEach((card, i) => {
      const index = this.room ? 0 : i
      const pad = device(keys, local, index)
      const label = keyLabel(keys.key(index, 'ultimate'))
      card.querySelector('.ready span')!.textContent = (this.room ? i !== this.room.seat : i === 1 && !local)
        ? 'ready'
        : '· ' + label + (pad ? ' / ' + keys.padLabel('ultimate', pad, index) : '')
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

  draw(state: GameState, points: { x: number; y: number }[], fps: number) {
    if (this.seconds !== Math.floor(state.tick / 60)) {
      this.seconds = Math.floor(state.tick / 60)
      this.timer.textContent = elapsed(state.tick)
      if (prefs.fps) this.fps.textContent = Math.round(fps) + ' FPS'
    }
    for (let i = 0; i < 2; i++) {
      const f = state.fighters[i],
        card = this.cards[i],
        tag = this.tags[i]
      tag.hidden = f.action === 'ko'
      tag.style.transform = `translate3d(${Math.round(points[i].x)}px,${Math.max(45, Math.round(points[i].y))}px,0) translate(-50%,-130%)`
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
      if (this.lastStocks[i] !== f.stocks) {
        card.querySelector('.lives')!.innerHTML = icon('heart').repeat(f.stocks)
        this.lastStocks[i] = f.stocks
      }
      if (this.lastEnergy[i] !== f.energy) {
        card.querySelector<HTMLElement>('.energy i')!.style.transform = 'scaleX(' + f.energy / 100 + ')'
        card.classList.toggle('charged', f.energy === 100)
        this.lastEnergy[i] = f.energy
      }
    }
  }
}
