import './styles.css'
import './online/styles.css'
import { Pairing } from './online/pairing'
import { Room, type Hooks } from './online/room'
import { Lineup, select } from './selection'
import * as views from './views'
import { prefs, save } from './preferences'
import { Controls } from './input'
import { ControlSettings } from './controlSettings'
import { Sound } from './audio'
import { monitor } from './guide'
import { Touch } from './touch'
import { HUD } from './hud'
import { Brawler } from './sim/fighter'
import { Match } from './sim/match'
import { HZ, isArena } from './sim/rules'
import { snowfall } from './snow'
import type { Difficulty, FighterId, StageId, Mode } from './types'
import type { Stage } from './visuals/scene'

const ui = document.querySelector<HTMLElement>('#ui')!
const scene = document.querySelector<HTMLElement>('#scene')!
const toast = document.querySelector<HTMLElement>('#toast')!
const snow = snowfall(document.querySelector<HTMLCanvasElement>('#snow')!)
const controls = new Controls()
const sound = new Sound()

type View =
  | 'online'
  | 'lobby'
  | 'loading'
  | 'home'
  | 'select'
  | 'settings'
  | 'help'
  | 'profile'
  | 'credits'
  | 'battle'
  | 'paused'
  | 'result'
let view: View = 'home'
let stack: View[] = []
let local = false
const lineup = new Lineup()
let arena: StageId = 'workshop'
let difficulty: Difficulty = 'normal'
let stocks = 3
const editor = new ControlSettings(controls, render, notify)
let usingPad = false
let monitorPad: ReturnType<typeof monitor>
let model: Brawler
let angle = 0
let closeUp = false
let loading = false
let notice = 0
let stage: Stage | undefined
let match: Match | undefined
let hud: HUD
let touch: Touch | undefined
let countdown = 0
let ending = 0
let bannerTicks = 0
let accumulated = 0
let lastTime = performance.now()
let fps = 60
let room: views.Session | undefined
let stalled = 0

const pairing = new Pairing(
  render,
  notify,
  (channel, seat) => {
    local = false
    const duel: Room = new Room(
      seat,
      channel,
      sessionHooks(() => duel),
    )
    room = duel
  },
  (party) => {
    local = false
    room = party
    party.attach(sessionHooks(() => party))
  },
)

function sessionHooks(current: () => views.Session): Hooks {
  return {
    change() {
      const session = current()
      if (room !== session) return
      const phase = session.phase
      if (phase === 'handshake') return
      // A friend's lobby changes must not interrupt a local edit. A shared
      // resume always returns to the same round, including from the editor.
      if (phase === 'lobby' && view === 'help' && stack.at(-1) === 'lobby') return
      if (phase === 'battle') {
        if (view === 'paused' || stack.at(-1) === 'paused') {
          stack = []
          return resume()
        }
        begin()
        return
      }
      if (view !== phase) show(phase)
      else {
        const action = (document.activeElement as HTMLElement)?.dataset.action
        render()
        const target = [...ui.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')].find(
          (b) => b.dataset.action === action,
        )
        if (target) target.focus({ preventScroll: true })
      }
    },
    async prepare(next) {
      const renderer = await ensureStage()
      if (room !== current() || room.phase !== 'loading') return
      renderer.reset(next)
      renderer.draw(next, 0)
      match = next
    },
    latency(ms) {
      const ping = ui.querySelector('[data-ping]')
      if (ping) ping.textContent = ms + ' ms'
    },
    close(message) {
      if (room === current()) leaveRoom(message)
    },
  }
}

function leaveRoom(message = '') {
  room?.close()
  room = undefined
  pairing.reset(message)
  show('online')
}

function notify(text: string) {
  toast.textContent = text
  clearTimeout(notice)
  notice = window.setTimeout(() => {
    toast.textContent = ''
  }, 2800)
}

function applySettings() {
  sound.volume(prefs.muted ? 0 : prefs.music / 100, prefs.muted ? 0 : prefs.effects / 100)
  document.body.classList.toggle('contrast', prefs.contrast)
}

function page(target: View) {
  switch (target) {
    case 'home':
      return views.home()
    case 'online':
      return pairing.html()
    case 'lobby':
      return select(false, lineup, room!.arena, room!.stocks, difficulty, controls, room)
    case 'loading':
      return '<section class="veil"><div class="waiting" role="status">Loading fighters…</div><button class="back" data-action="leave">Leave room</button></section>'
    case 'select':
      return select(local, lineup, arena, stocks, difficulty, controls)
    case 'settings':
      return views.settings()
    case 'credits':
      return views.credits()
    case 'help':
      return views.help(editor.title(), editor.html())
    case 'profile':
      return views.profile(model.id)
    case 'paused':
      return views.pause(room?.arena ?? arena, room, match!.mode)
    case 'result': {
      const winner = match!.winner!
      return views.result(winner, local, match!.fighters[winner].id, match!.mode, match!.allies, room)
    }
    case 'battle':
      return ''
  }
}
function render() {
  document.body.dataset.view = view
  document.body.classList.toggle('match', !!match)
  ui.innerHTML = page(view)
  monitorPad = view === 'help' && editor.tab === 'padTab' ? monitor(ui, editor.player, controls) : undefined
  touch = undefined
  if (view === 'battle') {
    hud = new HUD(ui, match!, local, controls, room, match!.humans)
    if (matchMedia('(pointer:coarse)').matches) {
      touch = new Touch()
      touch.attach(ui, room?.seat)
    }
  }
  if (view === 'profile') {
    const holder = ui.querySelector<HTMLElement>('#inspect')!
    stage!.inspect(holder, model.id)
    let lastX = 0
    holder.onpointerdown = (e) => {
      holder.setPointerCapture(e.pointerId)
      lastX = e.clientX
    }
    holder.onpointermove = (e) => {
      if (holder.hasPointerCapture(e.pointerId)) {
        angle += ((e.clientX - lastX) * Math.PI * 2) / holder.clientWidth
        lastX = e.clientX
      }
    }
    showZoom()
  }
  if (view === 'select' || view === 'lobby') void import('./visuals/scene').catch(() => {})
}

function show(next: View) {
  toast.textContent = ''
  view = next
  ui.scrollTop = 0
  controls.clear()
  if (next === 'home' || next === 'select' || next === 'online' || next === 'lobby' || next === 'loading') {
    stack = []
    match = undefined
    sound.track('menu')
  }
  if (next === 'battle') {
    const music = room?.arena ?? arena
    sound.track(music === 'workshop' ? 'battle' : music)
    lastTime = performance.now()
    accumulated = 0
  }
  if (next === 'paused') sound.track('silent')
  render()
}

function pause() {
  if (view === 'battle' && match?.winner === null) {
    if (room) room.pause(true)
    else show('paused')
  }
}

function back() {
  if (view === 'help') {
    if (editor.cancel()) return
    return show(stack.pop() ?? 'home')
  }
  if (view === 'profile') {
    show('select')
    if (usingPad) focus(ui.querySelector<HTMLElement>(`[data-model="${model.id}"]`)!)
    return
  }
  if (view === 'battle') return pause()
  if (view === 'paused') return room ? room.pause(false) : resume()
  if (room) return leaveRoom()
  if (view === 'online' && pairing.back()) return
  if (view === 'home') return
  show(stack.pop() ?? 'home')
}

function resume() {
  stage!.resize()
  show('battle')
  if (countdown > 0) hud.announce(String(Math.ceil(countdown / HZ)))
}

async function ensureStage() {
  if (!stage) {
    const { Stage } = await import('./visuals/scene')
    stage = new Stage(scene)
  }
  return stage
}
function showZoom() {
  const btn = ui.querySelector<HTMLButtonElement>('.zoom')!
  btn.setAttribute('aria-pressed', String(closeUp))
  btn.querySelector('span')!.textContent = closeUp ? 'Full body' : 'Close-up'
}
async function inspect(id: FighterId) {
  loading = true
  try {
    await ensureStage()
    model = new Brawler(
      id,
      ['frost', 'krampus', 'leprechaun', 'reaper', 'turkey', 'nutcracker'].includes(id) ? 1 : 0,
      1,
    )
    angle = 0
    closeUp = false
    show('profile')
  } catch (err) {
    console.error(err)
    show('select')
    notify('Could not load the model. Check WebGL 2 support.')
  } finally {
    loading = false
  }
}

function begin() {
  countdown = 3 * HZ
  ending = bannerTicks = stalled = 0
  show('battle')
  hud.announce('3')
  hud.draw(match!, stage!.labels, fps)
  sound.play('countdown')
  if (document.hidden) pause()
}

async function start() {
  loading = true
  const btn = ui.querySelector<HTMLButtonElement>('.gold')!
  btn.disabled = true
  btn.textContent = 'Loading…'
  try {
    const stage = await ensureStage()
    const humans = lineup.humans(local, controls)
    const next = new Match({
      fighters: lineup.fighters,
      stage: arena,
      mode: lineup.mode,
      allies: lineup.allies,
      humans,
      cpu: humans === lineup.fighters.length ? null : difficulty,
      stocks,
      seed: Math.floor(Math.random() * 0x7fffffff),
    })
    stage.reset(next)
    stage.draw(next, 0)
    match = next
    begin()
  } catch (err) {
    console.error(err)
    render()
    notify('Could not load the arena. Check your connection and WebGL 2 support.')
  } finally {
    loading = false
  }
}

function dispatch(b: HTMLButtonElement) {
  if (loading || !b.dataset.action) return
  const act = b.dataset.action
  sound.unlock()
  if (act !== 'sound') sound.play(act === 'back' ? 'back' : 'select')
  if (view === 'help' && editor.click(b)) return
  if (view === 'online' && act !== 'back') return pairing.click(act, ui)
  if (isArena(act)) {
    if (room) return room.options(act, room.stocks)
    arena = act
    return render()
  }
  if (room) {
    if (act === 'leave') return leaveRoom()
    if (act === 'ready') return room.toggleReady()
    if (act === 'resume') return room.pause(false)
    if (act === 'restart') return room.again()
    if (act === 'choose') return room.choose()
    if (act === 'copy') return pairing.click(act, ui)
    if (act === 'allies' && 'mode' in room) return room.toggleAllies()
    if (act === 'stocks') return room.options(room.arena, (room.stocks % 5) + 1)
    if (act.startsWith('pick-')) return room.pick(act.slice(5) as FighterId)
  }
  if (b.dataset.model) return void inspect(b.dataset.model as FighterId)
  if (view === 'select') {
    if (b.dataset.fighter) {
      lineup.pick(Number(b.dataset.side), b.dataset.fighter as FighterId)
      return render()
    }
    if (act.startsWith('seat-')) {
      lineup.active = Number(act.slice(5))
      return render()
    }
    if (act.startsWith('mode-')) {
      lineup.setMode(act.slice(5) as Mode)
      return render()
    }
    if (act === 'humans') {
      const max = Math.min(controls.capacity(), lineup.fighters.length)
      if (max === 2) return notify('Connect a controller for each player after P2.')
      lineup.localPlayers = lineup.localPlayers >= max ? 2 : lineup.localPlayers + 1
      return render()
    }
    if (act === 'allies') {
      lineup.allies = !lineup.allies
      return render()
    }
  }
  switch (act) {
    case 'back':
      return back()
    case 'home':
      return show('home')
    case 'online':
      pairing.reset()
      return show('online')
    case 'solo':
    case 'local':
      local = act === 'local'
      lineup.active = 0
      return show('select')
    case 'turnLeft':
    case 'turnRight':
      angle += act === 'turnLeft' ? -Math.PI / 6 : Math.PI / 6
      return
    case 'zoom':
      closeUp = !closeUp
      return showZoom()
    case 'stocks':
      stocks = (stocks % 5) + 1
      render()
      return
    case 'difficulty':
      difficulty =
        views.difficulties[(views.difficulties.indexOf(difficulty) + 1) % views.difficulties.length]
      render()
      return
    case 'settings':
    case 'help':
    case 'credits':
      if (act === 'help') {
        if (view === 'lobby' && room?.ready[room.seat]) room.toggleReady()
        editor.open(view === 'home', usingPad)
      }
      stack.push(view)
      return show(act)
    case 'start':
    case 'restart':
      void start()
      return
    case 'choose':
      return show('select')
    case 'pause':
      return pause()
    case 'resume':
      return resume()
    case 'full':
      void (
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen?.()
      )?.catch(() => notify('Fullscreen is unavailable in this browser.'))
      if (!document.fullscreenEnabled) notify('Fullscreen is unavailable in this browser.')
      return
    case 'sound':
      prefs.muted = !prefs.muted
      break
    case 'shake':
    case 'reduce':
    case 'contrast':
    case 'shadows':
    case 'wide':
    case 'fps':
      prefs[act] = !prefs[act]
      break
    case 'graphics':
      prefs.graphics = (prefs.graphics + 1) % 3
      break
  }
  applySettings()
  save()
  render()
}

ui.addEventListener('input', (e) => {
  const target = e.target
  if (!(target instanceof HTMLInputElement) || target.type !== 'range') return
  if (target.hasAttribute('data-deadzone')) {
    controls.setDeadzone(target.valueAsNumber / 100)
    target.nextElementSibling!.textContent = target.value + '%'
    return
  }
  const key = target.dataset.volume as 'music' | 'effects'
  prefs[key] = target.valueAsNumber
  target.nextElementSibling!.textContent = target.value + '%'
  applySettings()
  save()
})
ui.addEventListener('change', () => sound.play('select'))
ui.addEventListener('click', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.readOnly) e.target.select()
  const button = (e.target as Element).closest('button')
  if (button) dispatch(button)
})
ui.addEventListener('pointerover', (e) => {
  const button = (e.target as Element).closest('button')
  if (button && !button.contains(e.relatedTarget as Node)) sound.play('hover')
})
window.addEventListener('pointerdown', () => {
  sound.unlock()
  usingPad = false
})
// Mouse events are separate for each button (unlike pointerdown for chords).
// Never treat a tap on a pause or touch button as a combat input.
ui.addEventListener('mousedown', (e) => {
  if (view !== 'battle' || (e.target as Element).closest('button')) return
  if ((e.button === 0 || e.button === 2) && controls.mouseAction(e.button)) {
    controls.mouse(e.button, true)
    e.preventDefault()
  }
})
window.addEventListener('mouseup', (e) => controls.mouse(e.button, false))
ui.addEventListener('contextmenu', (e) => {
  if (view === 'battle' && controls.mouseAction(2)) e.preventDefault()
})
window.addEventListener('pointermove', () => document.querySelector('.nav')?.classList.remove('nav'))
window.addEventListener('fullscreenchange', () => {
  if (view !== 'battle' && view !== 'online') render()
})
window.addEventListener('resize', () => stage?.resize())
window.addEventListener('hashchange', () => {
  if (!room && (view === 'home' || view === 'online') && pairing.invitation()) show('online')
})
window.addEventListener('pagehide', () => {
  if (room || view === 'online') leaveRoom()
})
window.addEventListener('blur', () => {
  if (!room) pause()
  sound.pause(true)
})
window.addEventListener('focus', () => sound.pause(false))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
  sound.pause(document.hidden)
})
window.addEventListener('gamepadconnected', () => {
  if (view === 'select' || (view === 'help' && editor.tab === 'padTab')) render()
  if (view === 'battle') hud.updatePrompts(controls, local)
  notify('Controller connected')
})
window.addEventListener('gamepaddisconnected', () => {
  pause()
  if (view === 'select' || (view === 'help' && editor.tab === 'padTab')) render()
  notify('Controller disconnected')
})

function focus(el: HTMLElement) {
  ui.querySelector('.nav')?.classList.remove('nav')
  el.classList.add('nav')
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'nearest' })
}
// Left/right cycles a group, up/down jumps to the current choice in another group.
function navigateRoster(cmd: 'left' | 'right' | 'up' | 'down', current?: HTMLElement) {
  const groups = [
    '.matchBar button',
    '.modelButton',
    '.fighter',
    '.pick.p2',
    'button.seat',
    '.venue',
    '.gold',
    '.hint button',
    '.back, .tools button',
  ]
    .map((selector) => [...ui.querySelectorAll<HTMLButtonElement>(selector)].filter((b) => !b.disabled))
    .filter((row) => row.length)
  const focused = current instanceof HTMLButtonElement ? current : undefined
  const direction = cmd === 'left' || cmd === 'up' ? -1 : 1
  const fighters = groups.find((row) => row[0].matches('.fighter'))!
  const selected = (row: HTMLButtonElement[]) =>
    row.find((b) => b.getAttribute('aria-pressed') === 'true') ?? row[0]
  const row = (focused && groups.find((r) => r.includes(focused))) || fighters
  let next = selected(row)
  if (cmd === 'left' || cmd === 'right') {
    const col = row.indexOf(focused ?? next)
    next = row[(col + direction + row.length) % row.length]
  } else if (!focused) {
    next = cmd === 'up' ? selected(groups[0]) : selected(fighters)
  } else {
    const dest = groups[(groups.indexOf(row) + direction + groups.length) % groups.length]
    const id = focused.dataset.fighter ?? focused.dataset.model
    next =
      dest.find(
        (b) =>
          id &&
          (b.dataset.model === id ||
            (b.classList.contains('fighter') && focused.dataset.model === b.dataset.fighter)),
      ) ?? selected(dest)
  }
  focus(next)
  sound.play('hover')
}
function navigate(cmd: NonNullable<ReturnType<Controls['menu']>>) {
  if (loading) return
  if (cmd === 'pause' && (view === 'home' || view === 'select' || view === 'lobby' || view === 'result')) {
    ui.querySelector<HTMLButtonElement>('.gold')?.click()
    return
  }
  if (cmd === 'pause' || cmd === 'back') {
    sound.play('back')
    back()
    return
  }
  if (view === 'profile' && (cmd === 'left' || cmd === 'right')) {
    angle += cmd === 'left' ? -Math.PI / 6 : Math.PI / 6
    return
  }
  const selector = usingPad
    ? 'button:not(:disabled):not([data-action=bind]), input:not([tabindex="-1"])'
    : 'button:not(:disabled), input:not([tabindex="-1"])'
  const items = [...ui.querySelectorAll<HTMLElement>(selector)]
  const index = items.findIndex((e) => e === document.activeElement)
  const current = items[index]
  if (cmd === 'accept') {
    const btn = current ?? ui.querySelector<HTMLButtonElement>('.gold,.zoom') ?? items[0]
    if (btn instanceof HTMLInputElement && view === 'online' && btn.dataset.submit) {
      pairing.click(btn.dataset.submit, ui)
      return
    }
    if (btn instanceof HTMLButtonElement) {
      btn.click()
      if (!btn.isConnected) {
        const replacement = [...ui.querySelectorAll<HTMLButtonElement>('button')].find(
          (n) => n.dataset.action === btn.dataset.action && n.dataset.action !== 'back',
        )
        const advance = btn.classList.contains('venue')
          ? '.gold'
          : btn.dataset.side === '1'
            ? '.venue[aria-pressed=true]'
            : btn.classList.contains('seat') || (btn.dataset.side !== undefined && lineup.mode !== 'duel')
              ? '.fighter[aria-pressed=true]'
              : btn.dataset.side === '0'
                ? '.pick.p2[aria-pressed=true]'
                : null
        const next = (advance && ui.querySelector<HTMLElement>(advance)) || replacement
        if (next) focus(next)
      }
    }
    return
  }
  if (
    current instanceof HTMLInputElement &&
    current.type === 'range' &&
    (cmd === 'left' || cmd === 'right')
  ) {
    current.valueAsNumber += cmd === 'left' ? -5 : 5
    current.dispatchEvent(new Event('input', { bubbles: true }))
    return
  }
  if (view === 'select' || view === 'lobby') return navigateRoster(cmd, current)
  const step = cmd === 'up' || cmd === 'left' ? -1 : 1
  const next =
    index < 0
      ? step < 0
        ? items.length - 1
        : view === 'home' || view === 'paused' || view === 'result'
          ? 1
          : 0
      : (index + step + items.length) % items.length
  if (items[next]) {
    focus(items[next])
    sound.play('hover')
  }
}
window.addEventListener(
  'keydown',
  (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    usingPad = false
    sound.unlock()
    if (view === 'help' && editor.key(e)) return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat && !loading) navigate('back')
      return
    }
    if (view === 'battle') {
      if (e.code !== 'Tab' && !e.code.startsWith('F')) e.preventDefault()
      return
    }
    if (document.activeElement instanceof HTMLAnchorElement) return
    if (view === 'online' && e.target instanceof HTMLInputElement) {
      if (e.code === 'Enter' && !e.repeat && e.target.dataset.submit) {
        e.preventDefault()
        pairing.click(e.target.dataset.submit, ui)
      }
      return
    }
    const commands: Record<string, NonNullable<ReturnType<Controls['menu']>>> = {
      ArrowRight: 'right',
      ArrowLeft: 'left',
      ArrowUp: 'up',
      ArrowDown: 'down',
      Enter: 'accept',
      Space: 'accept',
    }
    if (commands[e.code]) {
      e.preventDefault()
      if (!e.repeat) navigate(commands[e.code])
    }
  },
  true,
)

function announce(text: string, duration: number, small = false) {
  hud.announce(text, small)
  bannerTicks = duration
}

// Only this loop advances the simulation. Pause, blur and asset loading never accrue game time.
function step(game: Match, stage: Stage) {
  if (countdown > 0) {
    countdown--
    if (countdown % HZ === 0) {
      sound.play(countdown ? 'countdown' : 'fight')
      if (countdown) hud.announce(String(countdown / HZ))
      else {
        announce('Fight!', 34)
        const inputs = controls.sample(local, room ? 1 : game.humans) // consume taps made during the countdown
        touch?.sample(inputs[0])
      }
    }
    return
  }
  if (bannerTicks && --bannerTicks === 0) hud.announce('')
  if (game.winner !== null) {
    if (--ending === 0) {
      if (room) room.done()
      else show('result')
    }
    return
  }
  if (room) {
    const advanced = room.step(() => {
      const input = controls.sample(false, 1)[0]
      touch?.sample(input)
      return input
    })
    if (!advanced) {
      if (++stalled === 42) hud.announce('Waiting for friend…', true)
      if (stalled > 1200) leaveRoom('Your friend stopped responding. Try a new room.')
      return
    }
    if (stalled >= 42) hud.announce('')
    stalled = 0
  } else {
    const inputs = controls.sample(local, game.humans)
    touch?.sample(inputs[0])
    game.step(inputs)
  }
  let knockouts = 0
  for (const event of game.events) {
    const id = game.fighters[event.player].id
    sound.play(event.type, id)
    stage.event(event, game)
    if (event.type === 'ko') knockouts++
    if (event.type === 'ultimate') announce(views.abilities[id][2], 48, true)
  }
  if (game.winner !== null) {
    ending = 76
    announce('K.O.!', 75)
    sound.track(
      local || views.won(game.winner, room?.seat ?? 0, game.mode, game.allies) ? 'victory' : 'defeat',
    )
  } else if (knockouts) {
    const sudden = knockouts > 1 && game.fighters.every((f) => !f.stocks || f.spawnDamage > 0)
    announce(
      sudden
        ? 'Sudden death!'
        : knockouts === 2
          ? 'Double K.O.!'
          : knockouts > 2
            ? `${knockouts}× K.O.!`
            : 'K.O.!',
      45,
      true,
    )
  }
}

function frame(now: number) {
  requestAnimationFrame(frame)
  const rawDt = Math.max(0, (now - lastTime) / 1000)
  const dt = Math.min(0.1, rawDt)
  lastTime = now
  monitorPad?.()
  const command = view === 'help' && editor.capturePad() ? null : controls.menu()
  if (command) {
    usingPad = true
    if (view === 'battle') {
      if (command === 'pause') pause()
    } else navigate(command)
  }
  snow(now, view === 'home' && !prefs.reduce)
  if (view === 'profile' && !document.hidden) stage!.portrait(model, angle, closeUp, now / 1000)
  if (!match || !stage || view !== 'battle' || document.hidden) return
  accumulated += dt
  if (rawDt > 0.001) fps += 0.07 * (1 / rawDt - fps)
  while (accumulated >= 1 / HZ && view === 'battle') {
    accumulated -= 1 / HZ
    step(match, stage)
  }
  if (room && !countdown && !ending && view === 'battle') {
    const extra = room.catchUp
    for (let i = 0; i < extra && view === 'battle' && !ending; i++) step(match, stage)
  }
  if (!match) return
  stage.draw(match, dt)
  if (view === 'battle') hud.draw(match, stage.labels, fps)
}
applySettings()
show(pairing.invitation() ? 'online' : 'home')
requestAnimationFrame(frame)
