import { Link } from './peer'
import { Direct } from './direct'
import { button, tag } from '../views'
import { icon } from '../icons'
import type { Seat } from './room'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const codeSize = 12
export function inviteCode(input: string) {
  const clean = input.trim().split('#join=').at(-1)!.toUpperCase().replace(/[\s-]/g, '')
  return clean.length === codeSize && [...clean].every((c) => alphabet.includes(c)) ? clean : ''
}

function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(codeSize))
  return Array.from(bytes, (n) => alphabet[n % 32]).join('')
}

function escape(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

type Mode = 'menu' | 'hosting' | 'busy' | 'manual' | 'offer' | 'answer'

/** Own exactly one connection attempt. Room owns the open channel, but keep
 * the underlying peer alive until the user leaves or the channel closes. */
export class Pairing {
  private mode: Mode = 'menu'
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
  ) {}

  invitation() {
    const code = inviteCode(location.hash)
    if (!location.hash.startsWith('#join=')) return false
    this.reset()
    this.code = code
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
    const code = host ? makeCode() : inviteCode(value)
    if (!code) return this.notify('Enter the 12-character code or paste an invite link.')
    this.reset()
    this.code = code
    this.seat = host ? 0 : 1
    this.show('busy', host ? 'Creating your room…' : 'Joining your friend…')
    this.link = new Link(this.opened, this.fail)
    if (host)
      this.link.host(code, () => {
        const url =
          location.protocol === 'file:'
            ? 'https://darkstalkermap-prog.github.io/Season-s-Beatings/'
            : location.origin + location.pathname
        this.output = url + '#join=' + code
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
          ${this.code ? '' : button('host', 'Create room', 'people', true) + '<div class="or">or</div>'}
          ${entry(this.code ? 'You’ve been invited!' : 'Have a room code?', 'join', 'Join room')}
          <button class="link" data-action="manual">Manual connection</button>`
      }
    }
    return `<section class="veil"><div class="panel pairing">
      ${tag('Private match · 1 vs 1')}<h1>${manual ? 'Manual connection' : 'Online Versus'}</h1>
      ${body()}
      <p class="privacy">Play with someone you trust. ${manual ? 'Codes contain network details.' : 'PeerJS connects your browsers.'} WebRTC may share your IP address with the other player.</p></div>
      <button class="back" data-action="back">${icon('back')} ${this.mode === 'menu' ? 'Back' : 'Cancel'}</button></section>`
  }
}
