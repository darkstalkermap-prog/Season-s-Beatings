import { Link } from './peer'
import { Direct } from './direct'
import { button, tag, modeNames } from '../views'
import { icon } from '../icons'
import type { Seat } from './room'
import type { Mode as MatchMode } from '../types'
import { inviteCode, inviteLink, inviteMode, makeCode, partyModes } from './invites'
import { PartyRoom } from './party'

export { inviteCode }

const modes: MatchMode[] = ['duel', ...partyModes]
const labels: Record<MatchMode, string> = {
  duel: '1 vs 1',
  '2v2': '2 vs 2',
  '4v4': '4 vs 4',
  ffa4: '4-player free-for-all',
  ffa8: '8-player free-for-all',
}

function escape(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

type Mode = 'menu' | 'hosting' | 'busy' | 'manual' | 'offer' | 'answer'

/** Keep signaling alive for a party invite, or retain the underlying peer
 * for a single duel channel until the player leaves. */
export class Pairing {
  private mode: Mode = 'menu'
  private matchMode: MatchMode = 'duel'
  private party?: PartyRoom
  private message = ''
  private note = ''
  private code = ''
  private seat: Seat = 0
  private output = ''
  private link?: Link | Direct
  private timer?: number
  private attempt = 0

  constructor(
    private render: () => void,
    private notify: (s: string) => void,
    private connected: (channel: RTCDataChannel, seat: Seat) => void,
    private enterParty?: (session: PartyRoom) => void,
  ) {}

  invitation() {
    const code = inviteCode(location.hash)
    if (!location.hash.startsWith('#join=')) return false
    this.reset()
    this.code = code
    this.matchMode = inviteMode(code)
    if (!code) this.note = 'This invite looks incomplete. Ask for another link.'
    try {
      history.replaceState(null, '', location.pathname + location.search)
    } catch {
      /* file or sandboxed frame */
    }
    return true
  }

  reset(message = '') {
    this.attempt++
    window.clearTimeout(this.timer)
    this.party?.close()
    this.party = undefined
    this.matchMode = 'duel'
    this.link?.close()
    this.link = undefined
    this.mode = 'menu'
    this.note = message
    this.output = this.code = this.message = ''
  }

  back() {
    if (this.mode === 'menu') return false
    this.reset()
    this.render()
    return true
  }

  private show(mode: Mode, message = '') {
    this.mode = mode
    this.message = message
    this.render()
  }

  private fail = (message: string) => {
    if (this.party) return this.party.fail(message)
    this.reset(message)
    this.render()
  }

  private opened = (channel: RTCDataChannel) => {
    window.clearTimeout(this.timer)
    // Ignore any unfinished async work from the code exchange.
    this.attempt++
    this.show('busy', 'Connecting to your friend…')
    this.connected(channel, this.seat)
  }

  private auto(host: boolean, value: string) {
    const code = host ? makeCode(this.matchMode) : inviteCode(value)
    if (!code) return this.notify('Enter the complete room code or paste an invite link.')
    const mode = inviteMode(code)
    if (mode !== 'duel' && !this.enterParty) return this.fail('Update the game to join this party.')
    this.reset()
    this.code = code
    this.matchMode = mode
    this.seat = host ? 0 : 1
    this.show('busy', host ? 'Creating your room…' : 'Joining your friend…')
    const openParty = (channel?: RTCDataChannel) => {
      if (mode === 'duel') return
      this.party = new PartyRoom(mode, code, inviteLink(code), channel)
      this.enterParty!(this.party)
    }
    this.link = new Link((channel) => {
      if (mode === 'duel') this.opened(channel)
      else if (host) this.party?.accept(channel)
      else openParty(channel)
    }, this.fail)
    if (host)
      this.link.host(code, () => {
        if (mode !== 'duel') return openParty()
        this.output = inviteLink(code)
        this.show('hosting')
      })
    else this.link.join(code)
  }

  private async direct(action: 'makeOffer' | 'answerOffer' | 'finish', value: string) {
    if (action !== 'makeOffer' && !value) return this.notify('Paste the code your friend sent.')
    if (typeof RTCPeerConnection === 'undefined') return this.fail('This browser does not support WebRTC.')
    if (action !== 'finish') {
      this.reset()
      this.seat = action === 'makeOffer' ? 0 : 1
      this.link = new Direct(this.opened, this.fail)
    }
    if (!(this.link instanceof Direct)) return
    const attempt = this.attempt
    const link = this.link
    this.show('busy', action === 'finish' ? 'Connecting…' : 'Gathering connection details…')
    try {
      if (action === 'finish') {
        await link.finish(value)
        if (attempt === this.attempt && this.mode === 'busy')
          this.timer = window.setTimeout(
            () => this.fail('Could not connect. Try a different network.'),
            25000,
          )
      } else {
        const code = action === 'makeOffer' ? await link.offer() : await link.answer(value)
        if (this.attempt !== attempt || !code) return
        this.output = code
        this.show(action === 'makeOffer' ? 'offer' : 'answer')
      }
    } catch {
      if (attempt !== this.attempt) return
      if (action === 'finish') this.show('offer')
      else {
        this.reset()
        this.show('manual')
      }
      this.notify(
        action === 'makeOffer'
          ? 'Could not create a connection. Check your network.'
          : 'Check that you copied the whole code and try again.',
      )
    }
  }

  private async copy(el: HTMLInputElement) {
    el.select()
    try {
      await navigator.clipboard.writeText(el.value)
      this.notify('Copied! Send it privately to your friend.')
    } catch {
      this.notify('Selected. Use your device’s Copy command.')
    }
  }

  click(action: string, ui: HTMLElement) {
    const value = ui.querySelector<HTMLInputElement>('[data-code]')?.value.trim() ?? ''
    if (action.startsWith('mode-') && this.mode === 'menu') {
      const mode = modes.find((item) => action === 'mode-' + item)
      if (mode && mode !== this.matchMode) {
        this.matchMode = mode
        this.render()
        const input = ui.querySelector<HTMLInputElement>('[data-code]')
        if (input) input.value = value
        ui.querySelector<HTMLButtonElement>(`[data-action="mode-${mode}"]`)?.focus({ preventScroll: true })
      }
      return
    }
    switch (action) {
      case 'host':
      case 'join':
        this.auto(action === 'host', value)
        break
      case 'manual':
        this.reset()
        this.show('manual')
        break
      case 'copy':
        void this.copy(ui.querySelector<HTMLInputElement>('[data-invite]')!)
        break
      case 'makeOffer':
      case 'answerOffer':
      case 'finish':
        void this.direct(action, value)
        break
    }
  }

  html() {
    const manual = ['manual', 'offer', 'answer'].includes(this.mode)
    const entry = (title: string, action: string, cta: string) => `<label class="room-entry">${title}
      <input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" data-code data-submit="${action}"
      maxlength="${manual ? 5000 : 512}" placeholder="${manual ? 'SB1-…' : 'Code or invite link'}" value="${this.code}"/></label>
      ${button(action, cta, 'play', !!this.code || this.mode === 'offer')}`
    const copy = (
      label: string,
    ) => `<div class="share"><input data-invite aria-label="${label}" readonly value="${escape(this.output)}"/>
        <button data-action="copy">${icon('copy')} ${label}</button></div>`
    const selector = () =>
      this.enterParty
        ? `
      <div class="roomModes" role="group" aria-label="Room format">
        ${modes
          .map(
            (mode) => `<button data-action="mode-${mode}" aria-pressed="${mode === this.matchMode}"
          title="${labels[mode]}" aria-label="${labels[mode]}">${modeNames[mode]}</button>`,
          )
          .join('')}
      </div>
      <p class="roomGuide">${this.matchMode === 'duel' ? 'Invite a friend to a private duel.' : 'Invite friends. CPUs fill empty seats.'}</p>`
        : ''
    const body = () => {
      switch (this.mode) {
        case 'busy':
          return `<div class="waiting" role="status">${escape(this.message)}</div>`
        case 'hosting':
          return `<div class="waiting" role="status">Waiting for your friend</div>
          <p>Keep this tab open. Share the invite link or room code.</p>
          <strong class="secret">${this.code.match(/.{4}/g)!.join(' ')}</strong>${copy('Copy invite link')}`
        case 'manual':
          return `<p>Exchange two codes privately without a room service. The host sends the first code.</p>
          ${button('makeOffer', 'Create code', 'people', true)}
          <div class="or">or</div>${entry('Joining a friend? Paste their code', 'answerOffer', 'Get reply code')}`
        case 'offer':
          return `<p>Send this code to your friend. They can paste it under <b>Manual connection</b> and send a reply.</p>
          ${copy('Copy code')}${entry('Paste their reply', 'finish', 'Connect')}`
        case 'answer':
          return `<p>Send this reply to the host to complete the connection.</p>
          ${copy('Copy reply')}<div class="waiting" role="status">Waiting for the host</div>`
        case 'menu':
          return `${this.note ? `<p class="room-error" role="alert">${escape(this.note)}</p>` : ''}
          ${this.code ? '' : selector() + button('host', 'Create room', 'people', true) + '<div class="or">or</div>'}
          ${entry(this.code ? 'You’ve been invited!' : 'Have a room code?', 'join', 'Join room')}
          <button class="link" data-action="manual">${this.matchMode === 'duel' ? 'Manual connection' : 'Manual 1v1 connection'}</button>`
      }
    }
    return `<section class="veil"><div class="panel pairing">
      ${tag('Private match · ' + labels[this.matchMode])}<h1>${manual ? 'Manual connection' : 'Online Versus'}</h1>
      ${body()}
      <p class="privacy">Only play with people you trust. ${manual ? 'Codes contain network details.' : 'PeerJS connects your browsers.'} WebRTC may share your IP address with ${this.matchMode === 'duel' ? 'the other player' : 'the host or guests'}.</p></div>
      <button class="back" data-action="back">${icon('back')} ${this.mode === 'menu' ? 'Back' : 'Cancel'}</button></section>`
  }
}
