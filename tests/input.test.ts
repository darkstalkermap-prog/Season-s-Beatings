import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Controls, keyLabel } from '../src/input'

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
