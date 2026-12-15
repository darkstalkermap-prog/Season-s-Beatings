import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Controls, keyLabel } from '../src/input'
import { playerColor, playerLabel } from '../src/players'

function controller(index: number) {
  return {
    index,
    id: 'Xbox Wireless Controller',
    mapping: 'standard',
    connected: true,
    axes: [0, 0],
    buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })),
  }
}

function devices() {
  const storage = new Map<string, string>()
  const pads: (ReturnType<typeof controller> | null)[] = []
  const events = new EventTarget()
  const host = Object.assign(events, {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
    navigator: { getGamepads: () => pads },
  })
  function key(code: string, down: boolean, repeat = false) {
    events.dispatchEvent(Object.assign(new Event(down ? 'keydown' : 'keyup'), { code, repeat }))
  }
  return { host: host as unknown as Window, key, storage, pads }
}

test('held movement and fast attack taps are sampled independently for both keyboards', () => {
  const { host, key } = devices()
  const controls = new Controls(host)
  key('KeyA', true)
  key('KeyJ', true)
  key('KeyJ', false)
  key('ArrowUp', true)
  key('Numpad5', true)
  const [p1, p2] = controls.sample(true)
  assert.ok(p1.left && p1.light && !p1.jump && !p1.special)
  assert.ok(p2.jump && p2.special && !p2.left && !p2.light)
  const [next] = controls.sample(true)
  assert.ok(next.left && !next.light)
  key('KeyD', true)
  assert.equal(controls.sample(true)[0].left, false)
  key('KeyA', false)
  assert.equal(controls.sample(true)[0].right, true)
})

test('focus loss clears held and tapped keys and ignores OS auto-repeat', () => {
  const { host, key } = devices()
  const controls = new Controls(host)
  key('KeyQ', true)
  key('Space', true)
  key('Space', false)
  host.dispatchEvent(new Event('blur'))
  key('KeyQ', true, true)
  assert.equal(Object.values(controls.sample(false)[0]).some(Boolean), false)
})

test('bindings are unique across both players and survive reload and reset', () => {
  const { host, key } = devices()
  const controls = new Controls(host)
  controls.setLayout('classic')
  assert.ok(!controls.bind(1, 'grab', 'KeyK'))
  assert.ok(!controls.bind(0, 'grab', 'KeyK'))
  assert.ok(!controls.bind(0, 'grab', 'Escape'))
  assert.ok(!controls.bind(0, 'grab', 'F5'))
  assert.ok(controls.bind(1, 'dodge', 'ShiftRight'))
  assert.ok(!controls.bind(0, 'dodge', 'ShiftRight'))
  assert.equal(controls.key(0, 'grab'), 'KeyO')
  assert.ok(controls.bind(0, 'grab', 'KeyQ'))
  assert.ok(controls.bind(1, 'grab', 'KeyO'))
  assert.ok(controls.bind(1, 'grab', 'KeyO'))
  const reloaded = new Controls(host)
  assert.equal(reloaded.key(0, 'grab'), 'KeyQ')
  key('KeyO', true)
  const [p1, p2] = reloaded.sample(true)
  assert.ok(p2.grab && !p1.grab)
  reloaded.reset()
  assert.equal(new Controls(host).key(0, 'grab'), 'KeyO')
  assert.equal(keyLabel('KeyW'), 'W')
  assert.equal(keyLabel('Numpad5'), 'Num 5')
  assert.equal(keyLabel('ArrowDown'), '↓')
})

test('missing browser APIs or invalid saved bindings still permit play', () => {
  const { host, storage, key } = devices()
  const controls = new Controls(host)
  controls.bind(0, 'jump', 'KeyZ')
  const [[name, value]] = storage
  const invalid = JSON.parse(value)
  invalid.bindings[1].jump = invalid.bindings[0].jump
  storage.set(name, JSON.stringify(invalid))
  assert.equal(new Controls(host).key(0, 'jump'), 'KeyW')
  storage.set(name, '{')
  assert.equal(new Controls(host).key(0, 'jump'), 'KeyW')
  Object.defineProperty(host, 'localStorage', {
    get() {
      throw new Error()
    },
  })
  Object.defineProperty(host, 'navigator', {
    get() {
      throw new Error()
    },
  })
  const fallback = new Controls(host)
  assert.ok(fallback.bind(0, 'jump', 'KeyZ'))
  key('KeyZ', true)
  assert.equal(fallback.pads(), 0)
  assert.equal(fallback.sample(false)[0].jump, true)
})

test('standard controllers route by mode, hotplug state and browser slot', () => {
  const { host, pads, key } = devices()
  const controls = new Controls(host)
  const first = controller(1)
  const second = controller(3)
  first.buttons[0].pressed = true
  first.axes[0] = -0.15
  second.axes[0] = 0.9
  second.axes[1] = 0.7
  pads.push(null, first, { ...controller(2), mapping: '' })
  assert.equal(controls.pads(), 1)
  const [solo] = controls.sample(false)
  assert.ok(solo.jump && !solo.left)
  key('KeyJ', true)
  const [keyboard, guest] = controls.sample(true)
  assert.ok(keyboard.light && !keyboard.jump && guest.jump)
  pads.push(second)
  const [p1, p2] = controls.sample(true)
  assert.ok(p1.jump && p1.light && !p1.right)
  assert.ok(p2.right && p2.down && !p2.jump)
  first.connected = false
  assert.ok(controls.sample(true)[1].right)
  assert.equal(controls.pads(), 1)
})

test('standard buttons, triggers and both-bumper ultimate have the expected mapping', () => {
  const { host, pads } = devices()
  const controls = new Controls(host)
  const pad = controller(0)
  pads.push(pad)
  for (const [index, action] of [
    [0, 'jump'],
    [1, 'heavy'],
    [2, 'light'],
    [3, 'special'],
    [5, 'grab'],
    [6, 'block'],
    [7, 'dodge'],
    [13, 'down'],
    [14, 'left'],
    [15, 'right'],
  ] as const) {
    pad.buttons[index].value = 0.9
    assert.ok(controls.sample(false)[0][action])
    pad.buttons[index].value = 0
  }
  pad.buttons[4].pressed = pad.buttons[5].pressed = true
  const [p1] = controls.sample(false)
  assert.ok(p1.ultimate && !p1.grab)
  pad.buttons[4].pressed = false
  assert.equal(controls.sample(false)[0].grab, false)
  pad.buttons[5].pressed = false
  controls.sample(false)
  pad.buttons[5].pressed = true
  assert.equal(controls.sample(false)[0].grab, true)
})

test('a controller tap observed between simulation ticks counts exactly once', () => {
  const { host, pads } = devices()
  const controls = new Controls(host)
  const pad = controller(0)
  pads.push(pad)
  pad.buttons[2].pressed = true
  controls.menu()
  pad.buttons[2].pressed = false
  controls.menu()
  assert.equal(controls.sample(false)[0].light, true)
  assert.equal(controls.sample(false)[0].light, false)
})

test('menu buttons are edge-triggered and held confirm does not cause an opening jump', () => {
  const { host, pads } = devices()
  const controls = new Controls(host)
  const pad = controller(0)
  pads.push(pad)
  pad.axes[1] = -1
  assert.equal(controls.menu(), 'up')
  assert.equal(controls.menu(), null)
  pad.buttons[0].pressed = true
  assert.equal(controls.menu(), 'accept')
  controls.clear()
  assert.equal(controls.menu(), null)
  assert.equal(controls.sample(false)[0].jump, false)
  pad.buttons[0].pressed = false
  controls.menu()
  pad.buttons[0].pressed = true
  assert.equal(controls.sample(false)[0].jump, true)
  pad.buttons[9].pressed = true
  assert.equal(controls.menu(), 'pause')
  pad.buttons[1].pressed = true
  assert.equal(controls.menu(), 'back')
})

test('PC default combines keyboard, extra shortcuts, and buffered mouse input', () => {
  const { host, key } = devices()
  const controls = new Controls(host)
  assert.equal(controls.layout(), 'pc')
  for (const [action, code] of [
    ['left', 'KeyA'],
    ['right', 'KeyD'],
    ['jump', 'KeyW'],
    ['down', 'KeyS'],
    ['light', 'KeyJ'],
    ['heavy', 'KeyL'],
    ['special', 'KeyK'],
    ['block', 'KeyQ'],
    ['dodge', 'ShiftLeft'],
    ['grab', 'KeyF'],
    ['ultimate', 'KeyR'],
  ] as const) {
    assert.equal(controls.key(0, action), code)
    key(code, true)
    key(code, false)
    const [p1] = controls.sample(false)
    assert.deepEqual(
      Object.keys(p1).filter((k) => p1[k as keyof typeof p1]),
      [action],
    )
  }
  assert.deepEqual(controls.aliases('jump'), ['Space'])
  assert.deepEqual(controls.aliases('special'), ['E'])
  assert.deepEqual(controls.aliases('light'), ['LMB'])
  assert.deepEqual(controls.aliases('heavy'), ['RMB'])
  key('Space', true)
  key('KeyE', true)
  controls.mouse(0, true)
  controls.mouse(0, false)
  controls.mouse(2, true)
  const [p1] = controls.sample(false)
  assert.ok(p1.jump && p1.light && p1.heavy && p1.special && !p1.ultimate)
  const [next] = controls.sample(false)
  assert.ok(!next.light && next.heavy)
  host.dispatchEvent(new Event('blur'))
  assert.equal(Object.values(controls.sample(false)[0]).some(Boolean), false)
})

test('explicit bindings override shortcut aliases across both keyboards', () => {
  const { host, key } = devices()
  const controls = new Controls(host)
  assert.ok(controls.bind(1, 'light', 'Space'))
  assert.ok(controls.bind(0, 'block', 'KeyE'))
  const saved = new Controls(host)
  assert.deepEqual(saved.aliases('jump'), [])
  assert.deepEqual(saved.aliases('special'), [])
  key('Space', true)
  key('KeyE', true)
  const [p1, p2] = saved.sample(true)
  assert.ok(!p1.jump && !p1.special && p1.block && p2.light)
  assert.ok(saved.bind(1, 'light', 'KeyT'))
  assert.deepEqual(saved.aliases('jump'), ['Space'])
  saved.reset()
  assert.deepEqual(saved.aliases('special'), ['E'])
})

test('classic keeps original controls without aliases and restores saved v1 remaps', () => {
  const { host, storage, key } = devices()
  const controls = new Controls(host)
  controls.setLayout('classic')
  assert.equal(controls.key(0, 'block'), 'KeyU')
  assert.equal(controls.key(0, 'dodge'), 'KeyI')
  assert.equal(controls.key(0, 'grab'), 'KeyO')
  assert.equal(controls.key(0, 'ultimate'), 'Space')
  controls.mouse(0, true)
  key('KeyE', true)
  key('Space', true)
  const [p1] = controls.sample(false)
  assert.ok(!p1.jump && !p1.light && !p1.special && p1.ultimate)
  controls.bind(0, 'block', 'KeyC')
  const [[name, value]] = storage
  storage.delete(name)
  storage.set('seasons-beatings.bindings.v1', JSON.stringify(JSON.parse(value).bindings))
  const restored = new Controls(host)
  assert.equal(restored.layout(), 'classic')
  assert.equal(restored.key(0, 'block'), 'KeyC')
  assert.deepEqual(restored.aliases('special'), [])
  restored.reset()
  assert.equal(restored.key(0, 'block'), 'KeyU')
  restored.setLayout('compact')
  const compact = new Controls(host)
  assert.equal(compact.layout(), 'compact')
  key('KeyY', true)
  key('KeyH', true)
  key('KeyN', true)
  key('KeyQ', true)
  const [first, second] = compact.sample(true)
  assert.ok(first.block && !first.special)
  assert.ok(second.special && second.light && second.ultimate && !second.block)
})

test('pad presets match device labels, keep A for menus, and support LB+RB on both', () => {
  const { host, pads } = devices()
  const controls = new Controls(host)
  const pad = controller(2)
  pads.push(null, null, pad, { ...controller(3), id: 'DualSense Wireless Controller' })
  assert.equal(controls.padStyle(0), 'xbox')
  assert.equal(controls.padStyle(1), 'ps')
  assert.equal(controls.padLabel('jump', 'xbox'), 'A')
  assert.equal(controls.padLabel('ultimate', 'ps'), 'L1')
  pad.buttons[4].pressed = true
  assert.ok(controls.sample(false)[0].ultimate)
  pad.buttons[4].pressed = false
  controls.setPadLayout('alternate')
  const alternate = new Controls(host)
  assert.equal(alternate.padLabel('jump', 'xbox'), 'LB')
  assert.equal(alternate.padLabel('jump', 'ps'), 'L1')
  assert.equal(alternate.padLabel('ultimate', 'xbox'), 'A')
  pad.buttons[0].pressed = true
  assert.equal(alternate.menu(), 'accept')
  assert.ok(alternate.sample(false)[0].ultimate)
  pad.buttons[0].pressed = false
  pad.buttons[4].pressed = true
  const [jump] = alternate.sample(false)
  assert.ok(jump.jump && !jump.ultimate)
  pad.buttons[5].pressed = true
  const [combo] = alternate.sample(false)
  assert.ok(combo.ultimate && !combo.grab && !combo.jump)
  pad.buttons[5].pressed = false
  assert.equal(alternate.sample(false)[0].jump, false)
})

test('deadzone and local single-pad routing are bounded and persist independently of keyboard resets', () => {
  const { host, pads } = devices()
  const controls = new Controls(host)
  const pad = controller(0)
  pads.push(pad)
  assert.equal(controls.singlePad(), 1)
  controls.setDeadzone(0)
  assert.equal(controls.deadzone(), 0.15)
  controls.setDeadzone(1)
  assert.equal(controls.deadzone(), 0.55)
  controls.setDeadzone(0.45)
  controls.setSinglePad(0)
  controls.setSinglePad(2)
  controls.reset()
  const saved = new Controls(host)
  assert.equal(saved.deadzone(), 0.45)
  assert.equal(saved.singlePad(), 0)
  pad.axes[0] = -0.4
  assert.equal(saved.sample(true)[0].left, false)
  pad.axes[0] = -0.5
  const [p1, p2] = saved.sample(true)
  assert.ok(p1.left && !p2.left)
  pads.push(controller(1))
  pads[1]!.axes[0] = 0.7
  assert.ok(saved.sample(true)[1].right)
})

test('keyboard swaps require explicit permission and preserve both players’ assignments', () => {
  const { host, key } = devices()
  const c = new Controls(host)
  assert.deepEqual(c.owner('KeyJ'), { player: 0, action: 'light' })
  assert.deepEqual(c.owner('Numpad6'), { player: 1, action: 'heavy' })
  assert.equal(c.owner('KeyE'), undefined) // secondary shortcut, free to bind
  assert.equal(c.bind(0, 'light', 'Numpad6'), false)
  assert.equal(c.bind(0, 'light', 'Escape', true), false)
  assert.equal(c.key(0, 'light'), 'KeyJ')
  assert.ok(c.bind(0, 'light', 'Numpad6', true))
  assert.ok(c.bind(1, 'heavy', 'ArrowUp', true))
  const saved = new Controls(host)
  assert.deepEqual(saved.owner('KeyJ'), { player: 1, action: 'jump' })
  assert.equal(saved.key(1, 'heavy'), 'ArrowUp')
  assert.equal(saved.key(0, 'light'), 'Numpad6')
  key('KeyJ', true)
  const [first, second] = saved.sample(true)
  assert.ok(second.jump && !first.light && !second.heavy)
})

test('P1 mouse assignments swap, coexist with keyboard shortcuts and reset independently of gamepads', () => {
  const { host, key } = devices()
  const c = new Controls(host)
  c.setMouseAction(0, 'jump')
  c.setMouseAction(2, 'special')
  c.setPadLayout('alternate', 1)
  assert.deepEqual(c.aliases('jump'), ['Space', 'LMB'])
  assert.deepEqual(c.aliases('special'), ['E', 'RMB'])
  c.setMouseAction(0, 'special')
  assert.equal(c.mouseAction(2), 'jump')
  c.setMouseAction(2, 'left')
  assert.equal(c.mouseAction(2), 'jump')
  c.mouse(0, true)
  c.mouse(0, false)
  c.mouse(2, true)
  const [p1, p2] = c.sample(true)
  assert.ok(p1.jump && p1.special && !p1.light && !p1.heavy)
  assert.ok(!p2.jump && !p2.special)
  assert.ok(!c.sample(true)[0].special)
  assert.ok(c.bind(1, 'grab', 'KeyE'))
  assert.deepEqual(c.aliases('special'), ['LMB'])
  key('KeyE', true)
  assert.ok(c.sample(true)[1].grab)
  const saved = new Controls(host)
  assert.equal(saved.mouseAction(2), 'jump')
  assert.equal(saved.mouseAction(0), 'special')
  saved.setMouseAction(0, null)
  saved.mouse(0, true)
  assert.ok(!saved.sample(true)[0].special)
  saved.reset()
  assert.equal(saved.padLayout(1), 'alternate')
  assert.equal(saved.mouseAction(0), 'light')
  assert.equal(saved.mouseAction(2), 'heavy')
  assert.deepEqual(saved.aliases('special'), ['E'])
})

test('classic disables mouse by default, permits a custom action and clears it on reset', () => {
  const { host } = devices()
  const c = new Controls(host)
  c.setLayout('classic')
  assert.equal(c.mouseAction(0), null)
  assert.equal(c.mouseAction(2), null)
  c.setMouseAction(2, 'block')
  c.setMouseAction(0, 'block')
  const saved = new Controls(host)
  assert.equal(saved.mouseAction(2), null)
  assert.deepEqual(saved.aliases('block'), ['LMB'])
  saved.mouse(0, true)
  assert.ok(saved.sample(false)[0].block)
  saved.reset()
  assert.equal(saved.mouseAction(0), null)
})

test('each player can swap action buttons without changing menus, directions or the other profile', () => {
  const { host, pads } = devices()
  const c = new Controls(host)
  c.setPadLayout('alternate', 0)
  assert.ok(c.bindPad(0, 'jump', 4))
  assert.equal(c.padLayout(), 'alternate')
  assert.equal(c.padLayout(1), 'standard')
  assert.ok(c.bindPad(1, 'jump', 2))
  assert.equal(c.padLayout(1), 'custom')
  assert.equal(c.padButton('jump', 1), 2)
  assert.equal(c.padButton('light', 1), 0)
  assert.equal(c.padLabel('light', 'xbox', 1), 'A')
  assert.equal(c.padLabel('jump', 'ps', 1), '□')
  assert.equal(c.padLabel('jump', 'xbox'), 'LB')
  assert.equal(c.padButton('down', 1), 13)
  assert.ok(!c.bindPad(1, 'left', 6))
  assert.ok(!c.bindPad(1, 'down', 6))
  assert.ok(!c.bindPad(1, 'jump', 13))
  assert.ok(!c.bindPad(2, 'block', 4))
  assert.ok(!c.bindPad(1, 'jump', 1.5))
  const saved = new Controls(host)
  const pad = controller(0)
  pads.push(pad)
  pad.buttons[0].pressed = true
  assert.equal(saved.menu(), 'accept')
  const [p1, p2] = saved.sample(true)
  assert.ok(p2.light && !p2.jump && !p1.light)
  assert.ok(saved.sample(false)[0].ultimate)
  const second = controller(1)
  pads.push(second)
  second.buttons[2].pressed = true
  second.buttons[14].pressed = true
  const [a, b] = saved.sample(true)
  assert.ok(a.ultimate && b.jump && b.left)
  saved.setPadLayout('standard', 1)
  assert.equal(saved.padButton('jump', 1), 0)
  assert.equal(saved.padButton('jump', 0), 4)
})

test('custom bumpers work independently even when polling between ticks, presets still perform an ultimate', () => {
  const { host, pads } = devices()
  const c = new Controls(host)
  c.bindPad(1, 'jump', 4)
  c.bindPad(1, 'special', 5)
  const pad = controller(0)
  pads.push(pad)
  pad.buttons[4].pressed = pad.buttons[5].pressed = true
  c.menu()
  pad.buttons[5].pressed = false
  c.menu()
  const [, guest] = c.sample(true)
  assert.ok(guest.jump && guest.special && !guest.ultimate && !guest.grab)
  assert.ok(c.sample(true)[1].jump)
  pad.buttons[4].pressed = false
  c.sample(true)
  c.setSinglePad(0)
  pad.buttons[4].pressed = pad.buttons[5].pressed = true
  c.menu()
  const [first] = c.sample(true)
  assert.ok(first.ultimate && !first.grab)
  pad.buttons[4].pressed = false
  c.menu()
  assert.equal(c.sample(true)[0].grab, false)
})

test('older v2 settings preserve a shared controller preset for both players and keyboard customizations', () => {
  const { host, storage } = devices()
  const c = new Controls(host)
  c.setLayout('compact')
  c.bind(1, 'light', 'KeyV')
  const [[name, value]] = storage
  const legacy = JSON.parse(value)
  delete legacy.padLayouts
  delete legacy.mouse
  legacy.padLayout = 'alternate'
  storage.set(name, JSON.stringify(legacy))
  const restored = new Controls(host)
  assert.equal(restored.padLayout(0), 'alternate')
  assert.equal(restored.padLayout(1), 'alternate')
  assert.equal(restored.key(1, 'light'), 'KeyV')
  assert.equal(restored.mouseAction(2), 'heavy')
  restored.bindPad(0, 'heavy', 4)
  const updated = new Controls(host)
  assert.equal(updated.padLayout(0), 'custom')
  assert.equal(updated.padButton('jump'), 1)
  assert.equal(updated.padLayout(1), 'alternate')
})

test('malformed custom mappings reset only the affected device', () => {
  const { host, storage } = devices()
  const c = new Controls(host)
  c.setLayout('classic')
  c.bind(0, 'jump', 'KeyX')
  c.bindPad(0, 'jump', 6)
  c.bindPad(1, 'block', 1)
  const [[name, value]] = storage
  const saved = JSON.parse(value)
  saved.mouse = { 0: 'light', 2: 'light' }
  saved.padLayouts[0].jump = saved.padLayouts[0].dodge
  saved.padLayouts[1].left = 0
  storage.set(name, JSON.stringify(saved))
  const restored = new Controls(host)
  assert.equal(restored.padLayout(0), 'standard')
  assert.equal(restored.padLayout(1), 'custom')
  assert.equal(restored.padButton('block', 1), 1)
  assert.equal(restored.padButton('left', 1), 14)
  assert.equal(restored.mouseAction(2), null)
  assert.equal(restored.key(0, 'jump'), 'KeyX')
})

test('local parties reserve both keyboards and route up to six independent controllers', () => {
  const { host, pads, key } = devices()
  const c = new Controls(host)
  assert.equal(c.capacity(), 2)
  pads.push(null, { ...controller(1), mapping: '' }, { ...controller(2), connected: false })
  assert.equal(c.capacity(), 2)
  const active = Array.from({ length: 6 }, (_, i) => controller(i + 3))
  pads.push(...active)
  assert.equal(c.capacity(), 8)
  assert.equal(c.deviceLabel(0, 8), 'P1 keys')
  assert.equal(c.deviceLabel(1, 8), 'P2 keys')
  assert.equal(c.deviceLabel(2, 8), 'Pad 1 · P1 layout')
  assert.equal(c.deviceLabel(7, 8), 'Pad 6 · P1 layout')
  assert.equal(c.deviceLabel(7, 7), 'CPU')
  key('KeyA', true)
  key('Numpad5', true)
  c.mouse(0, true)
  active.forEach((pad, index) => (pad.buttons[index].pressed = true))
  const inputs = c.sample(true, 8)
  assert.deepEqual(
    inputs.map((input) => Object.keys(input).filter((k) => input[k as keyof typeof input])),
    [['left', 'light'], ['special'], ['jump'], ['heavy'], ['light'], ['special'], ['ultimate'], ['grab']],
  )
  assert.equal(c.sample(true, 9).length, 8)
  assert.equal(c.sample(true, 3).length, 3)
  assert.equal(c.sample(true).length, 2)
})

test('spare pads join P1 then P2 without shifting P3 and later seats', () => {
  const { host, pads, key } = devices()
  const c = new Controls(host)
  const active = Array.from({ length: 8 }, (_, i) => controller(i))
  c.setPadLayout('alternate', 1)
  for (const pad of active) pad.buttons[0].pressed = true
  pads.push(active[0], active[1])
  const jumps = () => c.sample(true, 4).map((input) => input.jump)
  assert.deepEqual(jumps(), [false, false, true, true])
  pads.push(active[2])
  assert.equal(c.deviceLabel(0, 4), 'P1 keys + Pad 3')
  assert.equal(c.deviceLabel(1, 4), 'P2 keys')
  assert.deepEqual(jumps(), [true, false, true, true])
  pads.push(active[3])
  assert.equal(c.deviceLabel(1, 4), 'P2 keys + Pad 4')
  key('Numpad5', true)
  const inputs = c.sample(true, 4)
  assert.ok(inputs[1].ultimate && !inputs[1].jump && inputs[1].special)
  assert.equal(c.padIndex(2, 4), 0)
  assert.equal(c.padIndex(3, 4), 1)
  pads.push(...active.slice(4))
  assert.equal(c.capacity(), 8)
  assert.deepEqual(
    active.map((_, i) => c.padIndex(i, 8)),
    [6, 7, 0, 1, 2, 3, 4, 5],
  )
  assert.ok(c.sample(true, 8).every((input, i) => (i === 1 ? input.ultimate : input.jump)))
})

test('extra controllers use P1 remaps and retain short taps, with no phantom input when missing', () => {
  const { host, pads } = devices()
  const c = new Controls(host)
  c.bindPad(0, 'jump', 5)
  c.bindPad(0, 'special', 4)
  assert.equal(c.padLabel('jump', 'ps', 4), 'R1')
  assert.equal(c.padLayout(4), 'custom')
  c.setSinglePad(0)
  const last = controller(3)
  pads.push(controller(0), null, controller(2), last)
  assert.equal(c.capacity(), 5)
  last.buttons[5].pressed = last.buttons[4].pressed = true
  c.menu()
  last.buttons[5].pressed = last.buttons[4].pressed = false
  c.menu()
  const inputs = c.sample(true, 5)
  assert.ok(inputs[4].jump && inputs[4].special && !inputs[4].ultimate)
  assert.ok(inputs.slice(0, 4).every((input) => !Object.values(input).some(Boolean)))
  assert.ok(!c.sample(true, 5)[4].jump)
  last.buttons[9].pressed = true
  assert.equal(c.menu(), 'pause')
  assert.equal(c.menu(), null)
  last.connected = false
  assert.equal(c.capacity(), 4)
  assert.equal(c.deviceLabel(4, 5), 'Connect pad 3')
  assert.ok(!Object.values(c.sample(true, 5)[4]).some(Boolean))
})

test('one pad follows the solo, duel and party assignments displayed during setup', () => {
  const { host, pads } = devices()
  const c = new Controls(host)
  const pad = controller(0)
  pads.push(pad)
  pad.buttons[2].pressed = true
  assert.equal(c.deviceLabel(0, 1), 'P1 keys + Pad 1')
  assert.deepEqual(
    c.sample(false, 1).map((input) => input.light),
    [true],
  )
  assert.equal(c.deviceLabel(1, 2), 'P2 keys + Pad 1')
  assert.deepEqual(
    c.sample(true, 2).map((input) => input.light),
    [false, true],
  )
  assert.deepEqual(
    c.sample(true, 3).map((input) => input.light),
    [false, false, true],
  )
  c.setSinglePad(0)
  pad.buttons[2].pressed = false
  c.sample(true, 3)
  pad.buttons[2].pressed = true
  assert.equal(c.deviceLabel(0, 2), 'P1 keys + Pad 1')
  assert.deepEqual(
    c.sample(true).map((input) => input.light),
    [true, false],
  )
  assert.deepEqual(
    c.sample(true, 3).map((input) => input.light),
    [false, false, true],
  )
})

test('seat numbers and colors agree for split teams, grouped teams and free-for-all', () => {
  const seats = Array.from({ length: 8 }, (_, i) => i)
  for (const contrast of [true, false]) {
    const split = seats.map((i) => playerColor('4v4', i, contrast))
    const grouped = seats.map((i) => playerColor('4v4', i, contrast, true))
    assert.equal(new Set(split).size, 2)
    assert.ok(split.every((color, i) => color === split[i % 2]))
    assert.ok(grouped.every((color, i) => color === split[i < 4 ? 0 : 1]))
    assert.equal(new Set(seats.map((i) => playerColor('ffa8', i, contrast))).size, 8)
    assert.equal(playerColor('2v2', 1, contrast, true), playerColor('2v2', 0, contrast, true))
    assert.notEqual(playerColor('2v2', 1, contrast), playerColor('2v2', 0, contrast))
  }
  assert.equal(playerLabel('duel', 0), 'P1')
  assert.equal(playerLabel('4v4', 7), 'P8')
})
