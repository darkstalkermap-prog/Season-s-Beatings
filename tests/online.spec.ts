import { expect, test, type Page, type WebSocketRoute } from '@playwright/test'
import { FIGHTERS } from '../src/sim/rules'

// Keep room discovery in the test process. Explicit IDs avoid the PeerJS ID service.
function signaling() {
  const peers = new Map<string, WebSocketRoute>()
  return (ws: WebSocketRoute) => {
    const src = new URL(ws.url()).searchParams.get('id')
    if (!src || peers.has(src)) throw new Error('Expected distinct peer IDs')
    peers.set(src, ws)
    ws.onClose(() => peers.delete(src))
    ws.onMessage((raw) => {
      const packet = JSON.parse(raw.toString())
      if (packet.type === 'HEARTBEAT') return
      const other = peers.get(packet.dst)
      if (other) other.send(JSON.stringify({ ...packet, src }))
      else ws.send(JSON.stringify({ type: 'EXPIRE', src: packet.dst }))
    })
    ws.send(JSON.stringify({ type: 'OPEN' }))
  }
}

async function hasLocalIce(page: Page) {
  return page.evaluate(async () => {
    const probe = new RTCPeerConnection({ iceServers: [] })
    try {
      probe.createDataChannel('probe')
      const found = new Promise<boolean>((resolve) => {
        // A null candidate marks the end of gathering.
        probe.onicecandidate = (event) => resolve(!!event.candidate)
      })
      await probe.setLocalDescription(await probe.createOffer())
      return await found
    } finally {
      probe.close()
    }
  })
}

// Managed browsers may prohibit all local ICE candidates. In that case preserve the
// native offer, answer and channel properties, but carry messages inside Playwright.
function testWire() {
  let first: { ws: WebSocketRoute; open: () => void } | undefined
  return (ws: WebSocketRoute) =>
    new Promise<void>((open) => {
      if (!first) {
        first = { ws, open }
        return
      }
      const other = first.ws
      ws.onMessage((data) => other.send(data))
      other.onMessage((data) => ws.send(data))
      ws.onClose(() => other.close())
      other.onClose(() => ws.close())
      // Hold both endpoints until bidirectional delivery is available.
      first.open()
      first = undefined
      open()
    })
}

async function connectLocally(pages: Page[]) {
  const native = await hasLocalIce(pages[0])
  console.info(
    native
      ? 'Using local WebRTC data channels'
      : 'No local ICE candidates. Using simulated data channels with native SDP.',
  )
  const signal = signaling()
  const wire = testWire()
  for (const page of pages) {
    page.on('pageerror', (error) => {
      throw error
    })
    await page.route(
      (url) => url.hostname === '0.peerjs.com',
      (route) => route.abort(),
    )
    await page.routeWebSocket((url) => url.hostname === '0.peerjs.com', signal)
    if (!native) await page.routeWebSocket('wss://data.test/', wire)
    await page.addInitScript((native) => {
      window.RTCPeerConnection = class extends RTCPeerConnection {
        private outgoing?: RTCDataChannel
        constructor(config?: RTCConfiguration) {
          // No public STUN or TURN traffic in either mode.
          super({ ...config, iceServers: [] })
        }
        createDataChannel(label: string, config?: RTCDataChannelInit) {
          this.outgoing = super.createDataChannel(label, config)
          return this.outgoing
        }
        async setRemoteDescription(description: RTCSessionDescriptionInit) {
          await super.setRemoteDescription(description)
          if (native) return
          const channel = this.outgoing ?? super.createDataChannel('local')
          const socket = new WebSocket('wss://data.test/')
          Object.defineProperty(channel, 'readyState', {
            get: () => ['connecting', 'open', 'closing', 'closed'][socket.readyState],
          })
          channel.send = (data) => socket.send(data)
          channel.close = () => socket.close()
          socket.onopen = () => channel.dispatchEvent(new Event('open'))
          socket.onmessage = (e) => channel.dispatchEvent(new MessageEvent('message', { data: e.data }))
          socket.onclose = () => channel.dispatchEvent(new Event('close'))
          if (!this.outgoing) this.dispatchEvent(new RTCDataChannelEvent('datachannel', { channel }))
        }
      }
    }, native)
  }
}

const click = (page: Page, action: string) => page.locator(`[data-action="${action}"]`).click()

test('two private browsers join by invite, fight, pause, rematch and leave', async ({
  browser,
  page: host,
}) => {
  test.setTimeout(150_000)
  const guest = await browser.newPage({ viewport: host.viewportSize() })
  const pages = [host, guest]
  const both = (check: (page: Page) => Promise<unknown>) => Promise.all(pages.map(check))
  const view = (name: string) =>
    both((page) => expect(page.locator('body')).toHaveAttribute('data-view', name, { timeout: 30_000 }))
  const damage = (player: number, value: number) =>
    both((page) => expect(page.locator(`.status.p${player} .damage span`)).toHaveText(String(value)))
  async function round() {
    await view('battle')
    await both((page) => expect(page.locator('#scene canvas')).toBeVisible())
    await both((page) => expect(page.locator('.status.p1 .id')).toContainText('Easter Bunny'))
    await both((page) => expect(page.locator('.status.p2 .id')).toContainText('Jack Frost'))
    await expect(host.locator('.status.p1 .id strong')).toHaveText('YOU')
    await expect(guest.locator('.status.p2 .id strong')).toHaveText('YOU')
    await damage(1, 0)
    await damage(2, 0)
    // Wait for simulation time to advance on both devices, even on slow software WebGL.
    await both((page) => expect(page.locator('.timer span')).not.toHaveText('0:00', { timeout: 30_000 }))
  }
  try {
    await connectLocally(pages)
    await host.goto('/')
    await click(host, 'online')
    await click(host, 'host')
    const invite = host.locator('[data-invite]')
    await expect(invite).toHaveValue(/#join=[a-z0-9]{12}$/i)
    const link = new URL(await invite.inputValue())
    expect(link.origin).toBe(new URL(host.url()).origin)
    await guest.goto(link.href)
    await expect(guest.locator('[data-code]')).toHaveValue(link.hash.slice('#join='.length))
    await click(guest, 'join')
    await view('lobby')

    await click(guest, 'help')
    await expect(guest.locator('[data-action=keysTab]')).toBeVisible()
    await click(host, 'pick-bunny')
    await expect(host.locator('[data-action=pick-bunny]')).toHaveAttribute('aria-pressed', 'true')
    await guest.keyboard.press('Escape')
    await view('lobby')
    await expect(guest.locator('[data-action=pick-bunny]')).toBeDisabled()
    await click(guest, 'pick-frost')
    await expect(host.locator('[data-action=pick-frost]')).toBeDisabled()
    await click(host, 'dungeon')
    for (let i = 0; i < 3; i++) await click(host, 'stocks')
    await expect(guest.locator('.lobby .options')).toContainText('Lives 1')
    await expect(guest.locator('[data-action=dungeon]')).toHaveAttribute('aria-pressed', 'true')
    await expect(guest.locator('[data-action=workshop]')).toBeDisabled()
    await click(host, 'ready')
    await expect(guest.locator('.lobby .hint')).toContainText('Your friend is ready')
    await click(guest, 'ready')
    await round()

    // Both devices use P1 bindings. The guest controls P2 in the shared match.
    await guest.keyboard.press('KeyE')
    await damage(1, FIGHTERS.frost.moves.special.damage)
    await guest.keyboard.press('Escape')
    await view('paused')
    await both((page) => expect(page.locator('.pause .tag')).toContainText('Krampus’s Dungeon'))
    // Keep a guest's control changes when the host resumes a paused match.
    await click(guest, 'help')
    await guest.locator('[data-player="0"][data-key=right]').click()
    await guest.keyboard.press('KeyZ')
    await expect(guest.locator('[data-player="0"][data-key=right]')).toHaveText('Z')
    await click(host, 'resume')
    await view('battle')
    await guest.keyboard.down('KeyZ')
    await view('result')
    await guest.keyboard.up('KeyZ')
    await expect(host.locator('.result h1')).toHaveText('Victory!')
    await expect(guest.locator('.result h1')).toHaveText('Defeat')
    await click(guest, 'restart')
    await expect(host.locator('.result [role=status]')).toContainText('Your friend wants a rematch')
    await click(host, 'restart')
    await round()
    await host.keyboard.press('KeyE')
    await damage(2, FIGHTERS.bunny.moves.special.damage)
    await click(host, 'pause')
    await view('paused')
    await click(guest, 'leave')
    await expect(host.locator('body')).toHaveAttribute('data-view', 'online')
    await expect(host.getByRole('alert')).toContainText(/left the room|Connection lost/)
  } finally {
    await guest.close()
  }
})

test('friends can change the arena and play both new fighters in Frozen Kingdom', async ({
  browser,
  page: host,
}) => {
  const guest = await browser.newPage({ viewport: host.viewportSize() })
  const pages = [host, guest]
  try {
    await connectLocally(pages)
    await host.goto('/')
    await click(host, 'online')
    await click(host, 'host')
    const invite = host.locator('[data-invite]')
    await expect(invite).toHaveValue(/#join=[a-z0-9]{12}$/i)
    await guest.goto(await invite.inputValue())
    await click(guest, 'join')
    await expect(guest.locator('.lobby')).toBeVisible()
    await click(guest, 'pick-horseman')
    await expect(host.locator('[data-action=pick-horseman]')).toBeDisabled()
    await click(host, 'pick-leprechaun')
    await click(host, 'wonderland')
    await expect(guest.locator('[data-action=wonderland]')).toBeVisible()
    await click(host, 'kingdom')
    await expect(guest.locator('[data-action=kingdom]')).toBeVisible()
    await click(host, 'ready')
    await click(guest, 'ready')
    for (const page of pages) {
      await expect(page.locator('.status.p1 .id')).toContainText('Leprechaun')
      await expect(page.locator('.status.p2 .id')).toContainText('Headless Horseman')
      await expect(page.locator('.timer span')).not.toHaveText('0:00', { timeout: 30_000 })
    }
    await guest.keyboard.press('KeyE')
    for (const page of pages)
      await expect(page.locator('.status.p1 .damage span')).toHaveText(
        String(FIGHTERS.horseman.moves.special.damage),
      )
    await host.keyboard.press('Escape')
    await expect(guest.locator('.pause .tag')).toContainText('Frozen Kingdom')
  } finally {
    await guest.close()
  }
})

test('a malformed or expired invitation can be retried without reloading', async ({ page }) => {
  await connectLocally([page])
  await page.goto('/#join=short')
  await expect(page.getByRole('alert')).toContainText('incomplete')
  await page.locator('[data-code]').fill('ABCD EFGH JKLM')
  await click(page, 'join')
  await expect(page.getByRole('alert')).toContainText('Room not found')
  await click(page, 'host')
  await expect(page.locator('[data-invite]')).toHaveValue(/#join=[a-z0-9]{12}$/i)
  await click(page, 'back')
  await expect(page.locator('[data-action=host]')).toBeVisible()
})

test('a party shares a 4v4 invite with two guests, CPU seats and a new arena', async ({
  browser,
  page: host,
}) => {
  test.setTimeout(150_000)
  const guests = await Promise.all([
    browser.newPage({ viewport: host.viewportSize() }),
    browser.newPage({ viewport: host.viewportSize() }),
  ])
  const pages = [host, ...guests]
  const each = (check: (p: Page) => Promise<unknown>) => Promise.all(pages.map(check))
  try {
    await connectLocally(pages)
    await host.goto('/')
    await click(host, 'online')
    await click(host, 'mode-4v4')
    await click(host, 'host')
    const invite = host.locator('[data-invite]')
    await expect(invite).toHaveValue(/#join=4V4-[a-z0-9]{12}$/i)
    const link = await invite.inputValue()
    for (const guest of guests) {
      await guest.goto(link)
      await expect(guest.locator('.pairing .tag')).toContainText('4 vs 4')
      await click(guest, 'join')
      await expect(guest.locator('.lobby')).toBeVisible()
    }
    await each((p) => expect(p.locator('.roomMode')).toContainText('3 / 8 players · 5 CPU'))
    await click(host, 'allies')
    await click(host, 'hollow')
    await click(host, 'pick-turkey')
    await expect(guests[0].locator('[data-action=pick-turkey]')).toBeDisabled()
    await click(guests[0], 'pick-ginger')
    await expect(guests[1].locator('[data-action=pick-ginger]')).toBeDisabled()
    await click(guests[1], 'pick-reaper')
    await each((p) => expect(p.locator('.seat').nth(2)).toContainText('Grim Reaper'))
    await each((p) => expect(p.locator('.venue.hollow')).toHaveAttribute('aria-pressed', 'true'))
    await each((p) => expect(p.locator('.seat').nth(1)).toContainText('Blue'))
    await each((p) => click(p, 'ready'))
    await each((p) => expect(p.locator('.partyHud.teams .status')).toHaveCount(8, { timeout: 30000 }))
    await expect(guests[1].locator('.status.p3 .id')).toContainText('YOU')
    await each((p) => expect(p.locator('.status.p4 .id')).toContainText('CPU 4'))
    await each((p) => expect(p.locator('.timer span')).not.toHaveText('0:00', { timeout: 45000 }))
    await guests[1].keyboard.press('Escape')
    await each((p) => expect(p.locator('.pause .tag')).toContainText('4v4 · Sleepy Hollow'))
    await click(guests[0], 'leave')
    await expect(host.locator('.roomMode')).toContainText('2 / 8 players · 6 CPU')
    await expect(guests[1].locator('.seat').nth(1)).toContainText('Grim Reaper')
    await expect(invite).toHaveValue(link)
  } finally {
    await Promise.all(guests.map((page) => page.close()))
  }
})

// Connect one guest at a time so the local channel fallback can pair the
// corresponding sockets. The ninth browser waits for a vacancy in the lobby.
test('eight-player free-for-all fills, rejects a ninth player and reuses the invite', async ({
  page: host,
  browser,
}) => {
  test.setTimeout(120_000)
  const guests = await Promise.all(
    Array.from({ length: 8 }, () => browser.newPage({ viewport: { width: 860, height: 480 } })),
  )
  const active = [host, ...guests.slice(0, 7)]
  const waiting = guests[7]
  try {
    await connectLocally([...active, waiting])
    await host.goto('/')
    await click(host, 'online')
    await click(host, 'mode-ffa8')
    await click(host, 'host')
    const invite = host.locator('[data-invite]')
    await expect(invite).toHaveValue(/#join=FFA8-[a-z0-9]{12}$/i)
    const link = await invite.inputValue()
    await Promise.all(guests.map((guest) => guest.goto(link)))
    for (const guest of active.slice(1)) {
      await click(guest, 'join')
      await expect(guest.locator('.lobby')).toBeVisible()
    }
    await click(host, 'city')
    await Promise.all(
      active.map((page) => expect(page.locator('.venue.city')).toHaveAttribute('aria-pressed', 'true')),
    )
    await click(waiting, 'join')
    await expect(waiting.getByRole('alert')).toContainText(/room is full/i)
    for (const [index, page] of active.entries()) {
      await expect(page.locator('.seat').nth(index)).toContainText('YOU')
      await expect(page.locator('.roomMode')).toContainText('8 / 8 players')
      await expect(page.locator('.card button:disabled')).toHaveCount(7)
    }
    const votes = (page: Page) => page.locator('.seat small').filter({ hasText: 'Ready' })
    for (const guest of active.slice(1)) await click(guest, 'ready')
    await expect(votes(host)).toHaveCount(7)
    await click(host, 'feast')
    await Promise.all(active.map((page) => expect(votes(page)).toHaveCount(0)))
    await click(guests[4], 'leave')
    await expect(host.locator('.roomMode')).toContainText('7 / 8 players')
    await waiting.goto(link)
    await click(waiting, 'join')
    await expect(waiting.locator('.roomMode')).toContainText('8 / 8 players')
    await expect(waiting.locator('.seat').last()).toContainText('YOU')
  } finally {
    await Promise.all(guests.map((page) => page.close()))
  }
})
