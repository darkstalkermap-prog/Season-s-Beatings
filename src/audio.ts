import type { FighterId, SoundName } from './types'

type Track = 'menu' | 'battle' | 'victory' | 'defeat' | 'silent'

// Original scores in MIDI pitches. Each bar gives bass and two inner voices,
// then one lead note per eighth (zero lets the previous note ring).
type Bar = [bass: number, mid: number, high: number, ...melody: number[]]
const workshopWaltz: Bar[] = [
  [38, 54, 57, 74, 0, 69, 78, 76, 73],
  [35, 50, 54, 71, 0, 74, 69, 0, 66],
  [43, 59, 62, 67, 71, 74, 76, 0, 74],
  [45, 61, 64, 73, 0, 0, 69, 0, 71],
  [42, 57, 62, 74, 0, 69, 78, 81, 78],
  [43, 59, 62, 79, 0, 78, 74, 0, 71],
  [40, 55, 59, 67, 0, 71, 76, 74, 71],
  [45, 55, 61, 73, 0, 0, 0, 0, 69],
  [35, 54, 62, 71, 0, 73, 74, 0, 78],
  [42, 57, 61, 81, 0, 78, 76, 0, 73],
  [43, 59, 62, 74, 0, 0, 71, 74, 78],
  [38, 54, 57, 76, 0, 74, 69, 0, 0],
  [40, 55, 59, 71, 0, 67, 76, 0, 78],
  [45, 55, 61, 79, 0, 76, 73, 0, 69],
  [38, 54, 57, 74, 0, 0, 0, 0, 0],
  [45, 55, 61, 0, 0, 0, 0, 0, 0],
]

const midnightMarch: Bar[] = [
  [38, 53, 57, 74, 0, 69, 77, 0, 76, 74, 0],
  [34, 50, 53, 70, 0, 74, 0, 0, 65, 69, 0],
  [43, 58, 62, 67, 0, 70, 74, 0, 77, 76, 0],
  [45, 55, 61, 73, 0, 0, 69, 0, 0, 0, 0],
  [38, 53, 57, 74, 0, 69, 77, 0, 81, 77, 0],
  [41, 57, 60, 79, 0, 77, 76, 0, 72, 0, 0],
  [43, 58, 62, 70, 0, 67, 0, 0, 74, 70, 0],
  [45, 55, 61, 69, 0, 0, 0, 0, 0, 73, 0],
  [34, 50, 53, 74, 0, 77, 0, 0, 0, 74, 0],
  [36, 52, 55, 72, 0, 76, 0, 0, 0, 72, 0],
  [38, 53, 57, 69, 0, 74, 0, 0, 69, 77, 0],
  [38, 53, 57, 76, 0, 74, 69, 0, 0, 0, 0],
  [43, 58, 62, 70, 0, 67, 74, 0, 70, 79, 0],
  [40, 55, 58, 76, 0, 74, 70, 0, 67, 0, 0],
  [45, 55, 61, 73, 0, 76, 0, 0, 79, 76, 0],
  [45, 55, 61, 81, 0, 0, 0, 0, 0, 0, 0],
]

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)
const level = (value: number) => Math.min(1, Math.max(0, value))
type Voice = 'sine' | 'triangle' | 'noise' | 'horn'

// The public facade can receive preferences and track changes before the
// first user gesture. Never open a browser audio device at module load.
export class Sound {
  private mixer?: Mixer
  private selected: Track = 'silent'
  private music = 0.6
  private effects = 0.8
  private paused = false

  unlock() {
    if (!this.mixer) {
      if (typeof AudioContext === 'undefined') return
      try {
        this.mixer = new Mixer()
      } catch {
        // Some browsers deny audio entirely. The game still works silently.
        return
      }
      this.volume(this.music, this.effects)
      this.mixer.start(this.selected)
    }
    if (!this.paused) this.mixer.pause(false)
  }

  volume(music: number, sfx: number) {
    this.music = level(music)
    this.effects = level(sfx)
    this.mixer?.volume(this.music, this.effects)
  }

  track(name: Track) {
    if (this.selected === name) return
    this.selected = name
    this.mixer?.start(name)
  }

  play(name: SoundName, id?: FighterId) {
    if (!this.paused && this.effects) this.mixer?.play(name, id)
  }

  pause(paused: boolean) {
    this.paused = paused
    this.mixer?.pause(paused)
  }
}

class Mixer {
  private ctx = new AudioContext({ latencyHint: 'interactive' })
  private music = this.ctx.createGain()
  private effects = this.ctx.createGain()
  private part = this.ctx.createGain()
  private clock?: number
  private musicEnabled = true
  private noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate)
  private horn = this.ctx.createPeriodicWave(new Float32Array(6), [0, 1, 0.56, 0.35, 0.17, 0.08])
  private lastHover = -1

  constructor() {
    this.music.gain.value = 0
    this.effects.gain.value = 0
    // A single shared noise source sample for percussion, impacts and wind.
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    const limiter = this.ctx.createDynamicsCompressor()
    limiter.threshold.value = -10
    limiter.knee.value = 8
    limiter.ratio.value = 12
    limiter.attack.value = 0.001
    limiter.release.value = 0.15
    this.music.connect(limiter)
    this.effects.connect(limiter)
    // Leave headroom for simultaneous impacts and ring-outs at full volume.
    const output = this.ctx.createGain()
    output.gain.value = 0.75
    limiter.connect(output).connect(this.ctx.destination)

    // Two quiet early reflections give the score some space on headphones.
    const stereo = this.ctx.createChannelMerger(2)
    for (const [side, gap] of [0.092, 0.148].entries()) {
      const delay = this.ctx.createDelay()
      delay.delayTime.value = gap
      const wet = this.ctx.createGain()
      wet.gain.value = 0.14
      this.music.connect(delay).connect(wet).connect(stereo, 0, side)
    }
    stereo.connect(limiter)
  }

  pause(paused: boolean) {
    if (paused) void this.ctx.suspend().catch(() => {})
    else if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {})
  }

  volume(music: number, effects: number) {
    this.musicEnabled = music > 0
    this.music.gain.setTargetAtTime(music, this.ctx.currentTime, 0.012)
    this.effects.gain.setTargetAtTime(effects, this.ctx.currentTime, 0.012)
  }

  // No audio work on the render loop. Each one-shot self-terminates, including
  // the filtered-noise voices. Frequency sweeps double as filter sweeps.
  private note(
    bus: GainNode,
    at: number,
    voice: Voice,
    from: number,
    gain: number,
    length: number,
    to = from,
    attack = 0.006,
    hold = 0,
  ) {
    const env = this.ctx.createGain()
    let source: AudioBufferSourceNode | OscillatorNode
    let pitch: AudioParam
    if (voice === 'noise') {
      source = this.ctx.createBufferSource()
      source.buffer = this.noise
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'bandpass'
      pitch = filter.frequency
      source.connect(filter).connect(env)
    } else {
      source = this.ctx.createOscillator()
      if (voice === 'horn') source.setPeriodicWave(this.horn)
      else source.type = voice
      pitch = source.frequency
      source.connect(env)
    }
    pitch.setValueAtTime(from, at)
    if (from !== to) pitch.exponentialRampToValueAtTime(to, at + length * 0.72)
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(gain, at + attack)
    if (hold) env.gain.linearRampToValueAtTime(gain * 0.72, at + length * hold)
    env.gain.exponentialRampToValueAtTime(gain * 0.01, at + length)
    env.gain.linearRampToValueAtTime(0, at + length + 0.008)
    env.connect(bus)
    source.start(at)
    source.stop(at + length + 0.01)
  }

  private bell(bus: GainNode, at: number, key: number, gain: number, length: number) {
    this.note(bus, at, 'sine', hz(key), gain, length)
    this.note(bus, at, 'sine', hz(key) * 2.71, gain * 0.24, length * 0.45)
  }

  start(track: Track) {
    window.clearInterval(this.clock)
    const now = this.ctx.currentTime
    // Fade the old phrase, including any voices already scheduled ahead.
    this.part.gain.setTargetAtTime(0, now, 0.023)
    this.part = this.ctx.createGain()
    this.part.connect(this.music)
    if (track === 'silent') return
    if (track === 'victory' || track === 'defeat') {
      this.finale(track === 'victory', now + 0.15)
      return
    }

    const battle = track === 'battle'
    const eighth = battle ? 30 / 148 : 30 / 114
    const beats = battle ? 8 : 6
    const score = battle ? midnightMarch : workshopWaltz
    let step = 0
    let next = now + 0.035
    const schedule = () => {
      if (this.ctx.state !== 'running') return
      const t = this.ctx.currentTime
      // Resync after a long browser stall rather than playing missed notes.
      if (next < t) next = t + 0.01
      while (next < t + 0.16) {
        const bar = Math.floor(step / beats)
        const row = score[bar % score.length]!
        const secondPass = Math.floor(bar / score.length) % 2 === 1
        if (this.musicEnabled) this.arrange(row, step % beats, next, battle, bar % 4 === 3, secondPass)
        next += eighth
        step++
      }
    }
    schedule()
    this.clock = window.setInterval(schedule, 46)
  }

  private arrange(row: Bar, i: number, t: number, battle: boolean, cadence: boolean, vary: boolean) {
    const [root, mid, high] = row
    const lead = row[i + 3]
    const bus = this.part
    if (lead) {
      this.bell(bus, t, lead, battle ? 0.055 : 0.092, battle ? 0.55 : 1.17)
      if (battle || vary) this.note(bus, t, 'horn', hz(lead - 12), 0.068, 0.32, undefined, 0.026, 0.48)
    }
    if (battle) {
      if (i === 0 || i === 3 || i === 4) this.note(bus, t, 'sine', 125, 0.17, 0.26, 44)
      if (i === 2 || i === 6 || (i === 7 && cadence)) {
        this.note(bus, t, 'noise', 2400, 0.16, 0.21, 840)
        this.note(bus, t, 'triangle', 210, 0.075, 0.13, 125)
      }
      if (i % 2) this.note(bus, t, 'noise', 6400, 0.042, 0.105)
      if (i % 2 === 0 || i === 3 || i === 7) {
        this.note(
          bus,
          t,
          'horn',
          hz(root + (i === 2 || i === 7 ? 12 : 0)),
          0.108,
          0.31,
          undefined,
          0.01,
          0.28,
        )
      }
      if (i === 0 || i === 3 || i === 6) {
        for (const pitch of [mid, high])
          this.note(bus, t, 'horn', hz(pitch), 0.051, 0.28, undefined, 0.028, 0.43)
      }
    } else {
      if (i === 0) {
        for (const pitch of [mid, high])
          this.note(bus, t, 'triangle', hz(pitch), 0.049, 1.85, undefined, 0.24, 0.65)
      }
      if (i % 3 === 0) {
        this.note(bus, t, 'triangle', hz(root + (i === 3 ? 12 : 0)), 0.104, 0.69, undefined, 0.023)
        this.note(bus, t, 'noise', 5100, 0.032, 0.26, 6900, 0.045)
      } else {
        this.note(bus, t, 'triangle', hz((i === 1 || i === 5 ? mid : high) + 12), 0.038, 0.47)
      }
    }
  }

  private finale(win: boolean, t: number) {
    const line = win ? [62, 66, 69, 74, 0, 73, 74, 78] : [69, 65, 64, 62]
    const chord = win ? [38, 54, 57, 62] : [38, 53, 57, 62]
    const beat = win ? 0.135 : 0.34
    line.forEach((key, i) => {
      if (!key) return
      const end = i === line.length - 1
      const at = t + beat * i
      this.bell(this.part, at, key, 0.11, end ? 2.5 : 0.76)
      this.note(this.part, at, 'horn', hz(key - 12), 0.09, end ? 1.5 : beat * 1.45, undefined, 0.022, 0.55)
      if (end) {
        for (const pitch of chord)
          this.note(this.part, at, 'horn', hz(pitch), 0.082, 2.2, undefined, 0.07, 0.42)
        this.note(this.part, at, 'noise', 3400, 0.11, 0.95)
      }
    })
  }

  play(name: SoundName, id?: FighterId) {
    const t = this.ctx.currentTime
    const bus = this.effects
    const santa = id === 'santa'
    const air = (from: number, to: number, gain: number, length: number, rise = 0.003) =>
      this.note(bus, t, 'noise', from, gain, length, to, rise)
    const thump = (pitch: number, gain: number, length: number) =>
      this.note(bus, t, 'triangle', pitch, gain, length, pitch / 4, 0.003)
    const chimes = (keys: number[], gap: number, gain: number, length: number) =>
      keys.forEach((key, i) => this.bell(bus, t + i * gap, key, gain, length))
    // Santa's bright sleigh bells vs Krampus's lower rattling chains.
    const accent = (gain: number) => {
      if (santa) chimes([86, 93], 0.038, gain, 0.28)
      else {
        this.note(bus, t, 'horn', 158, gain * 1.7, 0.31, 62, 0.041)
        chimes([70, 76, 69], 0.046, gain * 0.8, 0.16)
      }
    }
    switch (name) {
      case 'hover':
        if (t - this.lastHover > 0.07) this.note(bus, t, 'sine', 740, 0.062, 0.091, 880)
        this.lastHover = t
        break
      case 'select':
        thump(280, 0.11, 0.12)
        chimes([74, 81], 0.059, 0.104, 0.4)
        break
      case 'back':
        chimes([69, 62], 0.067, 0.094, 0.27)
        break
      case 'countdown':
        thump(284, 0.18, 0.22)
        chimes([74], 0, 0.135, 0.37)
        break
      case 'fight':
        thump(230, 0.31, 0.57)
        chimes([74, 81, 86], 0.031, 0.12, 1.2)
        air(4700, 530, 0.22, 0.78)
        break
      case 'jump':
        air(520, 2400, 0.165, 0.27, 0.051)
        this.note(bus, t, 'sine', santa ? 128 : 92, 0.11, 0.19, santa ? 420 : 326)
        break
      case 'land':
        air(1100, 300, 0.18, 0.15)
        thump(160, 0.126, 0.14)
        break
      case 'dodge':
        air(3800, 510, 0.27, 0.29, 0.06)
        break
      case 'light':
      case 'heavy':
        air(2300, 320, 0.38, name === 'heavy' ? 0.43 : 0.24, name === 'heavy' ? 0.105 : 0.053)
        accent(name === 'heavy' ? 0.083 : 0.047)
        break
      case 'special':
        thump(santa ? 346 : 225, 0.18, 0.26)
        air(2800, 340, 0.36, 0.37, 0.061)
        accent(0.098)
        break
      case 'recovery':
        air(490, 3800, 0.25, 0.46, 0.105)
        this.note(bus, t, 'horn', santa ? 205 : 82, 0.13, 0.44, santa ? 820 : 329, 0.045)
        accent(0.083)
        break
      case 'grab':
        thump(262, 0.15, 0.18)
        air(1540, 332, 0.37, 0.29)
        break
      case 'ultimate':
        this.note(bus, t, 'horn', 57, 0.24, 0.85, 225, 0.18)
        chimes(santa ? [62, 69, 74, 81, 86] : [62, 65, 70, 73, 77], 0.057, 0.13, 0.84)
        air(840, 4900, 0.23, 0.61, 0.19)
        break
      case 'hit':
      case 'smash':
        thump(name === 'smash' ? 220 : 292, 0.32, name === 'smash' ? 0.39 : 0.22)
        air(3600, 380, 0.53, name === 'smash' ? 0.34 : 0.173)
        if (name === 'smash') this.note(bus, t + 0.047, 'horn', 146, 0.14, 0.28, 56)
        break
      case 'block':
        thump(338, 0.17, 0.14)
        air(3100, 1120, 0.28, 0.21)
        chimes([79, 90], 0.009, 0.085, 0.52)
        break
      case 'explode':
        air(1900, 130, 0.69, 0.8)
        thump(186, 0.39, 0.58)
        break
      case 'ko':
        air(4400, 270, 0.47, 0.88)
        this.note(bus, t, 'horn', 690, 0.17, 0.87, 82, 0.084)
        thump(162, 0.33, 0.72)
        break
      case 'respawn':
        chimes([62, 69, 74, 81], 0.085, 0.094, 0.63)
        break
      case 'ready':
        chimes([74, 86], 0.12, 0.1, 0.72)
        break
    }
  }
}
