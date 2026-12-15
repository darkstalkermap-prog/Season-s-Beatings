import './styles.css'
import * as views from './views'
import { prefs, save } from './preferences'
import { Controls, keyLabel } from './input'
import { Sound } from './audio'
import { Touch } from './touch'
import { HUD } from './hud'
import { Match } from './sim/match'
import { HZ } from './sim/rules'
import { snowfall } from './snow'
import type { Difficulty, FighterId, Input } from './types'
import type { Stage } from './visuals/scene'

const ui = document.querySelector<HTMLElement>('#ui')!
const scene = document.querySelector<HTMLElement>('#scene')!
const toast = document.querySelector<HTMLElement>('#toast')!
const snow = snowfall(document.querySelector<HTMLCanvasElement>('#snow')!)
const controls = new Controls()
const sound = new Sound()

type View = 'home' | 'select' | 'settings' | 'help' | 'credits' | 'battle' | 'paused' | 'result'
let view: View = 'home'
let stack: View[] = []
let local = false
let selection: FighterId = 'santa'
let difficulty: Difficulty = 'normal'
let stocks = 3
let binding: HTMLButtonElement | null = null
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
    case 'select':
      return views.select(local, selection, stocks, difficulty, controls.pads())
    case 'settings':
      return views.settings()
    case 'credits':
      return views.credits()
    case 'help':
      return views.help(controls)
    case 'paused':
      return views.pause()
    case 'result': {
      const winner = match!.winner!
      return views.result(winner, local, match!.fighters[winner].id)
    }
    case 'battle':
      return ''
  }
}
function render() {
  document.body.dataset.view = view
  document.body.classList.toggle('match', !!match)
  ui.innerHTML = page(view)
  touch = undefined
  if (view === 'battle') {
    hud = new HUD(ui, match!, local, controls)
    if (matchMedia('(pointer:coarse)').matches) {
      touch = new Touch()
      touch.attach(ui)
    }
  }
  if (view === 'select') void import('./visuals/scene').catch(() => {})
}

function show(next: View) {
  binding = null
  toast.textContent = ''
  view = next
  ui.scrollTop = 0
  controls.clear()
  if (next === 'home' || next === 'select') {
    stack = []
    match = undefined
    sound.track('menu')
  }
  if (next === 'battle') {
    sound.track('battle')
    lastTime = performance.now()
    accumulated = 0
  }
  if (next === 'paused') sound.track('silent')
  render()
}

function pause() {
  if (view === 'battle' && match?.winner === null) show('paused')
}

function back() {
  if (binding) {
    binding = null
    toast.textContent = ''
    render()
    return
  }
  if (view === 'battle') return pause()
  if (view === 'paused') return resume()
  if (view === 'home') return
  show(stack.pop() ?? 'home')
}

function resume() {
  stage!.resize()
  show('battle')
  if (countdown > 0) hud.announce(String(Math.ceil(countdown / HZ)))
}

async function start() {
  loading = true
  const btn = ui.querySelector<HTMLButtonElement>('.gold')!
  btn.disabled = true
  btn.textContent = 'Loading…'
  try {
    if (!stage) {
      const { Stage } = await import('./visuals/scene')
      stage = new Stage(scene)
    }
    const next = new Match({
      fighters: [selection, views.rival[selection]],
      cpu: local ? null : difficulty,
      stocks,
      seed: Math.floor(Math.random() * 0x7fffffff),
    })
    stage.reset()
    stage.draw(next, 0)
    match = next
    countdown = 3 * HZ
    ending = 0
    bannerTicks = 0
    show('battle')
    hud.announce('3')
    hud.draw(match, stage.labels, fps)
    sound.play('countdown')
    if (document.hidden) pause()
  } catch (err) {
    console.error(err)
    render()
    notify('Could not load the workshop. Check your connection and WebGL 2 support.')
  } finally {
    loading = false
  }
}

function dispatch(b: HTMLButtonElement) {
  if (loading || !b.dataset.action) return
  const act = b.dataset.action
  sound.unlock()
  if (act !== 'sound') sound.play(act === 'back' ? 'back' : 'select')
  switch (act) {
    case 'back':
      return back()
    case 'home':
      return show('home')
    case 'solo':
    case 'local':
      local = act === 'local'
      return show('select')
    case 'santa':
    case 'krampus':
      selection = act
      render()
      return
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
      stack.push(view)
      return show(act)
    case 'bind':
      binding?.classList.remove('binding')
      binding = b
      b.classList.add('binding')
      notify('Press a new key or Esc to cancel.')
      return
    case 'reset':
      controls.reset()
      render()
      notify('Default controls restored.')
      return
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
  if (!(target instanceof HTMLInputElement)) return
  const key = target.dataset.volume as 'music' | 'effects'
  prefs[key] = target.valueAsNumber
  target.nextElementSibling!.textContent = target.value + '%'
  applySettings()
  save()
})
ui.addEventListener('change', () => sound.play('select'))
ui.addEventListener('click', (e) => {
  const button = (e.target as Element).closest('button')
  if (button) dispatch(button)
})
ui.addEventListener('pointerover', (e) => {
  const button = (e.target as Element).closest('button')
  if (button && !button.contains(e.relatedTarget as Node)) sound.play('hover')
})
window.addEventListener('pointerdown', () => sound.unlock())
window.addEventListener('pointermove', () => document.querySelector('.nav')?.classList.remove('nav'))
window.addEventListener('fullscreenchange', () => {
  if (view !== 'battle') render()
})
window.addEventListener('resize', () => stage?.resize())
window.addEventListener('blur', () => {
  pause()
  sound.pause(true)
})
window.addEventListener('focus', () => sound.pause(false))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
  sound.pause(document.hidden)
})
window.addEventListener('gamepadconnected', () => {
  if (view === 'select') render()
  notify('Controller connected')
})
window.addEventListener('gamepaddisconnected', () => {
  pause()
  if (view === 'select') render()
  notify('Controller disconnected')
})

function focus(el: HTMLElement) {
  ui.querySelector('.nav')?.classList.remove('nav')
  el.classList.add('nav')
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'nearest' })
}
function navigate(cmd: NonNullable<ReturnType<Controls['menu']>>) {
  if (loading) return
  if (cmd === 'pause' && (view === 'home' || view === 'select' || view === 'result')) {
    ui.querySelector<HTMLButtonElement>('.gold')?.click()
    return
  }
  if (cmd === 'pause' || cmd === 'back') {
    sound.play('back')
    back()
    return
  }
  const items = [...ui.querySelectorAll<HTMLElement>('button:not(:disabled), input')]
  const index = items.findIndex((e) => e === document.activeElement)
  const current = items[index]
  if (cmd === 'accept') {
    const btn = current ?? ui.querySelector<HTMLButtonElement>('.gold') ?? items[0]
    if (btn instanceof HTMLButtonElement) {
      btn.click()
      if (!btn.isConnected) {
        const replacement = [...ui.querySelectorAll<HTMLButtonElement>('button')].find(
          (n) => n.dataset.action === btn.dataset.action && n.dataset.action !== 'back',
        )
        if (btn.dataset.action === 'santa' || btn.dataset.action === 'krampus')
          focus(ui.querySelector<HTMLElement>('.gold')!)
        else if (replacement) focus(replacement)
      }
    }
    return
  }
  if (current instanceof HTMLInputElement && (cmd === 'left' || cmd === 'right')) {
    current.valueAsNumber += cmd === 'left' ? -5 : 5
    current.dispatchEvent(new Event('input', { bubbles: true }))
    return
  }
  const step = cmd === 'up' || cmd === 'left' ? -1 : 1
  const next = index < 0 ? (step < 0 ? items.length - 1 : 0) : (index + step + items.length) % items.length
  if (items[next]) {
    focus(items[next])
    sound.play('hover')
  }
}
window.addEventListener(
  'keydown',
  (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    sound.unlock()
    if (binding) {
      e.stopImmediatePropagation()
      e.preventDefault()
      if (e.code === 'Escape') back()
      else if (controls.bind(Number(binding.dataset.player), binding.dataset.key as keyof Input, e.code)) {
        binding.textContent = keyLabel(e.code)
        binding.classList.remove('binding')
        binding = null
        notify('Key saved.')
      } else notify('That key is in use or unavailable. Choose another key.')
      return
    }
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
        const inputs = controls.sample(local) // consume taps made during the countdown
        touch?.sample(inputs[0])
      }
    }
    return
  }
  if (bannerTicks && --bannerTicks === 0) hud.announce('')
  if (game.winner !== null) {
    if (--ending === 0) show('result')
    return
  }
  const inputs = controls.sample(local)
  touch?.sample(inputs[0])
  game.step(inputs)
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
    sound.track(local || game.winner === 0 ? 'victory' : 'defeat')
  } else if (knockouts) {
    const sudden = knockouts === 2 && game.fighters.every((f) => f.spawnDamage > 0)
    announce(sudden ? 'Sudden death!' : knockouts === 2 ? 'Double K.O.!' : 'K.O.!', 45, true)
  }
}

function frame(now: number) {
  requestAnimationFrame(frame)
  const rawDt = Math.max(0, (now - lastTime) / 1000)
  const dt = Math.min(0.1, rawDt)
  lastTime = now
  const command = controls.menu()
  if (command) {
    if (view === 'battle') {
      if (command === 'pause') pause()
    } else navigate(command)
  }
  snow(now, view === 'home' && !prefs.reduce)
  if (!match || !stage || view !== 'battle' || document.hidden) return
  accumulated += dt
  if (rawDt > 0.001) fps += 0.07 * (1 / rawDt - fps)
  while (accumulated >= 1 / HZ && view === 'battle') {
    accumulated -= 1 / HZ
    step(match, stage)
  }
  stage.draw(match, dt)
  if (view === 'battle') hud.draw(match, stage.labels, fps)
}
applySettings()
show('home')
requestAnimationFrame(frame)
