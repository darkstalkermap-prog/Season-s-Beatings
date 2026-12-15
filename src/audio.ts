import type { FighterId, SoundName } from './types'
import { BARRAGE, FIGHTERS, FORTUNE, GOLD_TRAP, HZ, VOLLEY } from './sim/rules'

type Track = keyof typeof scores | 'victory' | 'defeat' | 'silent'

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

// Cinder Canticle. Four rolling triplets per bar, grouped here by beat.
// The descending organ line returns over a different bass before the final toll.
// prettier-ignore
const cinderCanticle: Bar[] = [
  [40, 55, 59,  71, 0, 0,  67, 0,66,  64, 0, 0,   0, 0,59],
  [38, 54, 57,  66, 0,69,  74, 0, 0,  69, 0, 0,  66, 0,62],
  [36, 52, 55,  67, 0, 0,  64, 0,62,  60, 0, 0,  64, 0,67],
  [35, 51, 57,  66, 0, 0,  63, 0, 0,  59, 0, 0,   0, 0, 0],
  [33, 52, 60,  64, 0,69,  72, 0, 0,  71, 0,69,  64, 0, 0],
  [40, 55, 59,  67, 0,71,  76, 0, 0,  74, 0,71,  67, 0, 0],
  [36, 52, 55,  72, 0, 0,  76, 0,79,  78, 0,76,  72, 0, 0],
  [35, 51, 57,  75, 0, 0,   0, 0,71,  66, 0, 0,   0, 0, 0],
  [40, 55, 59,  71, 0, 0,  67, 0,66,  64, 0, 0,   0, 0,59],
  [36, 52, 55,  67, 0, 0,  64, 0,62,  60, 0, 0,  64, 0,67],
  [33, 52, 60,  69, 0, 0,  64, 0,62,  60, 0, 0,  64, 0,69],
  [35, 51, 57,  71, 0, 0,  66, 0,63,  59, 0, 0,   0, 0, 0],
  [36, 52, 55,  60, 0,64,  67, 0, 0,  72, 0, 0,  71, 0,67],
  [38, 54, 57,  62, 0,66,  69, 0, 0,  74, 0, 0,  72, 0,69],
  [40, 55, 59,  71, 0, 0,  79, 0,78,  76, 0, 0,  71, 0,67],
  [35, 51, 57,  66, 0, 0,  63, 0, 0,  59, 0, 0,   0, 0, 0],
]

// Aurora Glass. A slow arch above a quick harp ostinato in C-sharp minor.
const auroraGlass: Bar[] = [
  [37, 52, 56, 73, 0, 0, 0, 80, 0, 78, 76],
  [33, 52, 61, 73, 0, 0, 71, 69, 0, 0, 0],
  [40, 56, 59, 68, 0, 71, 0, 76, 0, 0, 75],
  [35, 51, 54, 71, 0, 0, 0, 0, 0, 66, 68],
  [42, 57, 61, 69, 0, 0, 73, 78, 0, 0, 76],
  [37, 52, 56, 75, 0, 73, 0, 68, 0, 0, 0],
  [33, 52, 61, 69, 0, 71, 73, 76, 0, 73, 0],
  [32, 48, 54, 72, 0, 0, 0, 68, 0, 0, 0],
  [37, 52, 56, 73, 0, 0, 0, 80, 0, 78, 76],
  [35, 51, 54, 75, 0, 0, 78, 83, 0, 0, 0],
  [33, 52, 61, 81, 0, 80, 0, 76, 0, 73, 0],
  [40, 56, 59, 71, 0, 0, 0, 0, 0, 73, 75],
  [42, 57, 61, 78, 0, 0, 76, 73, 0, 69, 0],
  [35, 51, 54, 71, 0, 75, 0, 78, 0, 0, 0],
  [37, 52, 56, 80, 0, 0, 0, 76, 0, 73, 0],
  [32, 48, 54, 72, 0, 0, 0, 0, 0, 0, 0],
]

// Sugar Meadow. Alternating skips and rests give the reed and mallet duet a lilt.
const sugarMeadow: Bar[] = [
  [43, 59, 62, 71, 74, 0, 79, 0, 78],
  [40, 55, 59, 76, 71, 0, 67, 0, 0],
  [36, 52, 55, 64, 67, 0, 72, 74, 76],
  [38, 54, 57, 78, 0, 74, 69, 0, 0],
  [43, 59, 62, 71, 74, 0, 79, 0, 83],
  [40, 55, 59, 76, 79, 0, 71, 0, 0],
  [45, 60, 64, 72, 0, 76, 81, 79, 76],
  [38, 54, 57, 74, 0, 0, 0, 0, 0],
  [36, 52, 55, 76, 0, 72, 67, 72, 76],
  [43, 59, 62, 74, 0, 71, 67, 0, 0],
  [45, 60, 64, 69, 72, 0, 76, 79, 81],
  [38, 54, 57, 78, 0, 74, 69, 0, 0],
  [36, 52, 55, 72, 76, 0, 79, 0, 76],
  [38, 54, 57, 74, 0, 78, 81, 79, 78],
  [43, 59, 62, 79, 0, 74, 71, 0, 67],
  [38, 54, 60, 69, 0, 0, 0, 0, 0],
]

// The ten holiday arrangements use numbered notation. Each bar starts with
// the chord's degree, then one melody degree per eighth. A dash prolongs a note,
// 8 and 9 continue into the next octave. Derive the third and fifth in key.
const major = [0, 2, 4, 5, 7, 9, 11]
const minor = [0, 2, 3, 5, 7, 8, 10]
const dorian = [0, 2, 3, 5, 7, 9, 10]
const mixolydian = [0, 2, 4, 5, 7, 9, 10]

function song(tonic: number, scale: number[], tempo: number, gain: number, lines: string[]) {
  function degree(i: number) {
    return tonic + 12 * Math.floor((i - 1) / 7) + scale[(i - 1) % 7]
  }
  const bars = lines.map((line): Bar => {
    const chord = Number(line[0])
    const melody = Array.from(line.slice(2), (d) => (d === '-' ? 0 : degree(Number(d))))
    let bass = degree(chord) - 24
    if (bass > 46) bass -= 12
    const middle = degree(chord + 2) - 12
    const top = degree(chord + 4) - 12
    return [bass, middle, top, ...melody]
  })
  return { bars, tempo, gain }
}

const holidayScores = {
  // The Lantern Gallop. A minor jig with a repeated pedal under the organ.
  hollow: song(64, minor, 166, 0.52, [
    '1:515835',
    '7:427-54',
    '6:363865',
    '5:257-4-',
    '1:515835',
    '3:757-98',
    '4:686542',
    '5:5--2--',
    '6:8-3653',
    '7:7-2542',
    '1:8-5985',
    '3:7--3-5',
    '4:68642-',
    '7:75754-',
    '1:5-3185',
    '5:2--5--',
  ]),
  // Lucky Reel. A D Mixolydian dance with a flat seventh on the turnaround.
  tavern: song(62, mixolydian, 171, 0.74, [
    '1:135853',
    '4:464231',
    '1:353135',
    '7:7-5242',
    '1:135853',
    '4:468968',
    '7:754232',
    '1:1--1--',
    '4:8-6486',
    '1:5-3853',
    '7:7-2457',
    '1:885323',
    '4:468968',
    '7:754242',
    '1:313585',
    '5:2--5-2',
  ]),
  // Rosewater Waltz. The high harp answers the reed in contrary motion.
  palace: song(65, major, 140, 0.76, [
    '1:3--5-6',
    '6:8--6-5',
    '2:4-2432',
    '5:2---12',
    '1:3--5-7',
    '6:8--9-8',
    '4:6-4564',
    '5:5-----',
    '3:7--5-3',
    '6:6--8-6',
    '2:9-8642',
    '5:5---23',
    '4:4--6-8',
    '5:7--5-2',
    '1:3-2123',
    '5:2--5--',
  ]),
  // Twelve Bright Bells. A syncopated clock chime over a four-on-the-floor bass.
  city: song(58, mixolydian, 128, 0.71, [
    '1:8--5--38',
    '7:7--4-2--',
    '4:6--4--68',
    '1:5-3--5--',
    '1:8--5--38',
    '7:7--4-2-4',
    '2:6-4-69-8',
    '5:7--5-2--',
    '4:4-48-68-',
    '1:3-35-85-',
    '6:6-68-98-',
    '7:7--4--24',
    '4:6--4--68',
    '7:7--4-2-4',
    '1:8-5-35-3',
    '5:2-----5-',
  ]),
  // Icing on the Roof. A skipping confection of tuned wood and bells.
  village: song(60, major, 152, 1.05, [
    '1:3-535-13',
    '4:4-686---',
    '2:2-464-24',
    '5:5-757---',
    '1:3-535-13',
    '4:4-686-89',
    '5:7-527-52',
    '1:8-------',
    '6:8-683-68',
    '3:7-535---',
    '4:6-468-64',
    '1:5-315---',
    '2:2-646-89',
    '5:7-527-52',
    '1:8-531-35',
    '5:2--5----',
  ]),
  // Parish of Shadows. A low B-minor toll with high, spaced answers.
  cemetery: song(59, minor, 114, 0.56, [
    '1:1---5--3',
    '6:6----5-3',
    '4:4---2-1-',
    '5:2-----5-',
    '1:1---5--3',
    '3:7----5-3',
    '4:6-4--2-1',
    '5:2-------',
    '1:8---7--5',
    '7:7-----4-',
    '6:6--8-6-5',
    '3:3-----5-',
    '4:6---4--2',
    '6:3--1-3--',
    '5:2---5--7',
    '1:8-------',
  ]),
  // Fernsong. A Dorian flute with a gently rolling broken chord.
  grove: song(62, dorian, 144, 0.66, [
    '1:1-235-',
    '4:6--4-2',
    '7:4-257-',
    '1:8--5--',
    '3:3-457-',
    '4:8--6-4',
    '2:2-4654',
    '5:5-----',
    '4:8-646-',
    '7:7--4-2',
    '1:1-358-',
    '3:7--5--',
    '4:6-4898',
    '7:7-542-',
    '1:3-2185',
    '5:2--5--',
  ]),
  // The Harvest Table. Broad horn calls punctuated by a small snare.
  feast: song(67, major, 136, 0.58, [
    '1:1-3-5--3',
    '4:4-6-8---',
    '1:5--315-3',
    '5:2---5---',
    '1:1-3-5--3',
    '4:4-6-8---',
    '2:6--424-6',
    '5:5---2---',
    '6:6-68-6-3',
    '3:5-57-5-3',
    '4:4-46-8-6',
    '1:5---3---',
    '4:4-6-8--4',
    '5:5-7-9--5',
    '1:8--531-3',
    '5:2---5---',
  ]),
  // Summit Lights. Open fifths and a gliding high register in A major.
  mountain: song(69, major, 158, 0.66, [
    '1:5--1-2',
    '6:3--6--',
    '4:4--6-8',
    '5:7-----',
    '1:5--1-2',
    '6:3--6--',
    '2:4-2698',
    '5:5-----',
    '4:8--6-4',
    '3:7--5-3',
    '6:6--8-9',
    '1:8--5--',
    '4:6--4-1',
    '2:2-4642',
    '1:3--5-8',
    '5:7--5--',
  ]),
  // The Polar Local. Two short whistle phrases above a train-wheel march.
  express: song(57, minor, 158, 0.71, [
    '1:5-58--53',
    '7:4-47--42',
    '6:3-36-865',
    '5:2--5----',
    '1:5-58--53',
    '7:4-47--42',
    '4:6-68-642',
    '5:5--2--5-',
    '6:8-68-685',
    '3:7-57-573',
    '4:6-46-468',
    '5:7--5--2-',
    '1:5-58--53',
    '7:4-47--42',
    '6:3-36-865',
    '5:2---5---',
  ]),
}
type HolidayTrack = keyof typeof holidayScores

const scores = {
  ...holidayScores,
  menu: { bars: workshopWaltz, tempo: 114, gain: 1 },
  battle: { bars: midnightMarch, tempo: 148, gain: 1 },
  dungeon: { bars: cinderCanticle, tempo: 168, gain: 0.74 },
  kingdom: { bars: auroraGlass, tempo: 126, gain: 0.82 },
  wonderland: { bars: sugarMeadow, tempo: 143, gain: 0.98 },
}

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)
const level = (value: number) => Math.min(1, Math.max(0, value))
type Voice = 'sine' | 'triangle' | 'noise' | 'horn' | 'organ'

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
  private organ = this.ctx.createPeriodicWave(new Float32Array(9), [0, 1, 0.32, 0.08, 0.4, 0, 0.14, 0, 0.07])
  private lastHover = -1
  private lastImpact: Partial<Record<SoundName, number>> = {}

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
      if (voice === 'horn' || voice === 'organ') source.setPeriodicWave(this[voice])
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

    const { bars: score, tempo, gain } = scores[track]
    this.part.gain.value = gain
    const eighth = 30 / tempo
    const beats = score[0]!.length - 3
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
        if (this.musicEnabled) {
          const cadence = bar % 4 === 3
          if (track === 'dungeon') this.dungeon(row, step % beats, next, cadence, secondPass)
          else if (track === 'kingdom') this.kingdom(row, step % beats, next, cadence, secondPass)
          else if (track === 'wonderland') this.wonderland(row, step % beats, next, cadence, secondPass)
          else if (track === 'menu' || track === 'battle')
            this.arrange(row, step % beats, next, track === 'battle', cadence, secondPass)
          else this.holiday(track, row, step % beats, next, cadence, secondPass)
        }
        next += eighth
        step++
      }
    }
    schedule()
    this.clock = window.setInterval(schedule, 46)
  }

  private dungeon(row: Bar, i: number, t: number, cadence: boolean, vary: boolean) {
    const [root, mid, high] = row
    const lead = row[i + 3]
    const bus = this.part
    if (!i) {
      this.bell(bus, t, root + 12, 0.09, 1.94)
      for (const pitch of [mid, high])
        this.note(bus, t, 'organ', hz(pitch), 0.046, 2.27, undefined, 0.18, 0.76)
    }
    if (lead) {
      const short = row[i + 4] !== 0
      const long = !short && row[i + 5] === 0
      this.note(bus, t, 'organ', hz(lead), 0.095, long ? 0.64 : short ? 0.21 : 0.4, undefined, 0.024, 0.61)
      if (vary || long) this.bell(bus, t, lead + 12, 0.038, 0.91)
    }
    // A low drum on the downbeats, a short chain rattle on the backbeats.
    if (i === 0 || i === 6 || (vary && i === 5)) this.note(bus, t, 'sine', 104, 0.17, 0.38, 41)
    if (i === 3 || i === 9 || (cadence && i === 11)) {
      this.note(bus, t, 'triangle', 161, 0.092, 0.22, 84)
      this.note(bus, t, 'noise', 3900, 0.12, 0.26, 770)
      this.note(bus, t + 0.057, 'noise', 4400, 0.08, 0.12, 1800)
    }
    if (i % 3 === 0) this.note(bus, t, 'horn', hz(root), 0.12, 0.44, undefined, 0.014, 0.35)
    if (i % 3 === 2) this.note(bus, t, 'triangle', hz(i % 2 ? high : mid), 0.077, 0.24)
  }

  private kingdom(row: Bar, i: number, t: number, cadence: boolean, vary: boolean) {
    const [root, mid, high] = row
    const lead = row[i + 3]
    const bus = this.part
    if (!i) {
      for (const pitch of [mid, high])
        this.note(bus, t, 'triangle', hz(pitch), 0.057, 2.12, undefined, 0.19, 0.7)
      this.note(bus, t, 'noise', 1700, 0.036, 0.9, 4800, 0.27)
    }
    if (lead) {
      this.bell(bus, t, lead, 0.089, 1.25)
      this.note(bus, t, 'sine', hz(lead - 12), 0.067, row[i + 4] === 0 ? 0.61 : 0.25, undefined, 0.053, 0.52)
    }
    // Offset the echo by a dotted eighth to interlock with the bells.
    const harp = i % 4 === 0 ? root + 12 : i % 4 === 1 ? mid : i % 4 === 2 ? high : mid + 12
    this.note(bus, t, 'triangle', hz(harp), 0.066, 0.49)
    if (vary && i % 2) this.bell(bus, t + 0.357, harp + 12, 0.022, 0.59)
    if (i === 0 || i === 3 || i === 6) {
      this.note(bus, t, 'horn', hz(root), 0.108, 0.56, undefined, 0.019, 0.25)
      this.note(bus, t, 'sine', 147, 0.108, 0.35, 54)
    }
    if (i === 4 || (cadence && i === 7)) this.note(bus, t, 'noise', 4300, 0.144, 0.24, 860)
  }

  private wonderland(row: Bar, i: number, t: number, cadence: boolean, vary: boolean) {
    const [root, mid, high] = row
    const lead = row[i + 3]
    const bus = this.part
    if (lead) {
      const pitch = hz(lead - 12)
      this.note(bus, t, 'horn', pitch * 0.976, 0.109, 0.275, pitch, 0.013, 0.38)
      this.note(bus, t, 'sine', hz(lead), 0.085, 0.35)
    }
    if (i % 3 === 0) {
      this.note(bus, t, 'triangle', hz(i ? root + 7 : root), 0.141, 0.53, undefined, 0.004, 0.19)
      if (i) this.note(bus, t, 'noise', 1900, 0.135, 0.17, 3700)
      else this.note(bus, t, 'sine', 137, 0.145, 0.28, 59)
    } else if (i % 3 === 2) {
      for (const pitch of [mid, high]) this.note(bus, t, 'triangle', hz(pitch), 0.064, 0.23)
      this.note(bus, t, 'noise', 6900, 0.064, 0.12, 4300)
    }
    if ((vary || cadence) && !lead) this.bell(bus, t, (i % 2 ? mid : high) + 12, 0.053, 0.44)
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

  private holiday(track: HolidayTrack, row: Bar, i: number, t: number, cadence: boolean, vary: boolean) {
    const bus = this.part
    const [root, mid, high] = row
    const lead = row[i + 3]
    const beats = row.length - 3
    const eighth = 30 / holidayScores[track].tempo
    const last = i === beats - 1
    const bass = (key: number, voice: Voice = 'triangle', gain = 0.142, length = 0.53) => {
      this.note(bus, t, voice, hz(key), gain, length, undefined, 0.009, 0.24)
    }
    const pad = (voice: Voice, level: number) => {
      for (const pitch of [mid, high])
        this.note(bus, t, voice, hz(pitch), level, eighth * beats * 1.07, undefined, 0.12, 0.64)
    }
    const pluck = (key: number, gain = 0.072) => this.note(bus, t, 'triangle', hz(key), gain, 0.35)
    const kick = (gain = 0.127) => this.note(bus, t, 'sine', 142, gain, 0.32, 48)
    const tap = (pitch: number, gain = 0.085) => this.note(bus, t, 'noise', pitch, gain, 0.172, pitch * 0.36)
    if (lead) {
      let span = 1
      while (row[i + 3 + span] === 0) span++
      const length = span * eighth
      const sustain = (wave: Voice, note: number, gain: number, attack = 0.019) => {
        this.note(bus, t, wave, hz(note), gain, length + 0.122, undefined, attack, 0.62)
      }
      switch (track) {
        case 'tavern':
          sustain('horn', lead, 0.109, 0.013)
          this.note(bus, t, 'sine', hz(lead) * 0.965, 0.064, length, hz(lead) * 1.003, 0.012, 0.48)
          break
        case 'hollow':
          sustain('organ', lead - 12, 0.156)
          if (vary || span > 1) this.bell(bus, t, lead, 0.061, 0.68)
          break
        case 'palace':
          sustain('horn', lead - 12, 0.099, 0.047)
          this.bell(bus, t, lead, 0.087, length + 0.71)
          break
        case 'city':
          sustain('triangle', lead, 0.116)
          this.bell(bus, t, lead + 12, 0.054, 0.51)
          break
        case 'village':
          this.note(bus, t, 'triangle', hz(lead), 0.147, 0.316)
          this.bell(bus, t, lead + 12, 0.064, 0.34)
          break
        case 'cemetery':
          this.bell(bus, t, lead, 0.107, length + 1.5)
          sustain('organ', lead - 12, 0.115, 0.068)
          break
        case 'grove':
          sustain('sine', lead, 0.104, 0.051)
          this.note(bus, t, 'triangle', hz(lead) * 1.998, 0.044, length + 0.08, undefined, 0.053, 0.5)
          break
        case 'feast':
          sustain('horn', lead - 12, 0.147)
          if (span > 1 || vary) sustain('triangle', lead, 0.077)
          break
        case 'mountain':
          this.bell(bus, t, lead, 0.089, length + 1.23)
          sustain('triangle', lead - 12, 0.091, 0.07)
          break
        case 'express':
          sustain('horn', lead, 0.128, 0.008)
          if (span > 1) this.note(bus, t, 'sine', hz(lead) * 1.92, 0.063, length, hz(lead) * 2, 0.063, 0.44)
          break
      }
    }
    // Each venue has its own bass rhythm and percussion. Vary the answers
    // and fills on the second pass without changing the principal melody.
    switch (track) {
      case 'hollow':
        if (i === 0 || i === 3) {
          bass(root, 'horn', 0.137)
          kick()
        }
        if (i === 2 || i === 5) pluck(i === 2 ? mid : high)
        if (i === 1 || i === 3 || i === 4) {
          this.note(bus, t, 'triangle', i === 3 ? 206 : 288, 0.092, 0.102, 82)
          tap(2060)
        }
        break
      case 'tavern':
        if (i % 3 === 0) {
          bass(i ? root + 7 : root)
          if (i) tap(3190, 0.137)
          else kick()
        } else if (i % 3 === 2) {
          pluck(mid, 0.076)
          pluck(high, 0.069)
          if (vary) tap(4800)
        }
        break
      case 'palace':
        if (!i) {
          bass(root, 'triangle', 0.153, 0.92)
          kick(0.091)
        }
        if (i === 2 || i === 4) {
          pluck(mid, 0.106)
          pluck(high, 0.086)
          tap(3800, 0.058)
        }
        if (i % 2 && (!lead || vary)) this.bell(bus, t, (i === 1 ? high : mid) + 12, 0.042, 0.68)
        break
      case 'city':
        if (!i) pad('sine', 0.046)
        if (i % 2 === 0) kick(0.158)
        else {
          bass(i === 5 ? root + 12 : root, 'horn', 0.122, 0.29)
          tap(7350, 0.082)
        }
        if (i % 4 === 2) tap(3550, 0.158)
        if (vary && !lead) pluck(i % 2 ? high : mid)
        break
      case 'village':
        if (i % 4 === 0) {
          kick()
          bass(i ? root + 7 : root)
        }
        if (i % 4 === 2) {
          tap(3640, 0.111)
          pluck(high)
          pluck(mid)
        }
        if (i % 2 && (!lead || vary)) this.note(bus, t, 'sine', i === 5 ? 690 : 505, 0.064, 0.111, 260)
        break
      case 'cemetery':
        if (i === 0) {
          pad('organ', 0.052)
          this.bell(bus, t, root + 12, 0.071, 1.92)
        }
        if (i === 0 || i === 3 || i === 5) {
          bass(root, 'horn', 0.133, 0.77)
          kick(0.112)
        }
        if (i === 4) {
          this.note(bus, t, 'noise', 2490, 0.126, 0.62, 415, 0.01)
        }
        if (vary && i % 2) pluck(i < 4 ? mid : high)
        break
      case 'grove':
        if (i % 3 === 0) {
          bass(i ? root + 7 : root, 'sine', 0.128, 0.82)
          this.note(bus, t, 'triangle', i ? 192 : 153, 0.116, 0.31, 68)
        }
        pluck(i % 3 === 0 ? root + 12 : i % 3 === 1 ? mid : high, 0.076)
        if (i === 2 || i === 5) tap(5670, 0.082)
        if (vary && !lead) this.bell(bus, t + eighth * 0.5, high + 12, 0.039, 0.46)
        break
      case 'feast':
        if (i % 2 === 0) {
          bass(i % 4 === 0 ? root : root + 7, 'horn', 0.115, 0.38)
          if (i % 4 === 0) kick()
          else tap(3250, 0.14)
        } else {
          pluck(i < 4 ? mid : high, 0.091)
          if (vary) pluck(i < 4 ? high : mid, 0.049)
        }
        break
      case 'mountain':
        if (!i) {
          pad('triangle', 0.055)
          kick(0.152)
        }
        if (i % 3 === 0) bass(root, 'horn', 0.106, 0.79)
        if (i === 3) tap(4730, 0.128)
        pluck(i % 3 === 0 ? high : i % 3 === 1 ? mid : root + 12, 0.073)
        if (vary && i % 2 === 0) this.bell(bus, t + 0.059, mid + 12, 0.036, 0.61)
        break
      case 'express':
        if (i % 2 === 0) {
          bass(i % 4 === 0 ? root : root + 7, 'triangle', 0.145, 0.34)
          if (i % 4 === 0) kick(0.144)
          else tap(3760, 0.155)
        } else {
          this.note(bus, t, 'noise', 1200, 0.091, 0.156, 5100)
          pluck(i % 4 === 1 ? mid : high, 0.079)
        }
        if (vary && i % 4 === 2) this.note(bus, t + eighth * 0.5, 'noise', 4380, 0.06, 0.104, 571)
        break
    }
    if (cadence && last) this.note(bus, t, 'noise', 639, 0.073, eighth, 4200, 0.075)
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
    // One shared impact for a simultaneous multi-target strike. Stacking up to
    // seven identical waveforms produces a much louder copy with no extra detail.
    if (name === 'hit' || name === 'smash' || name === 'block' || name === 'land' || name === 'ko') {
      if (t - (this.lastImpact[name] ?? -1) < 0.022) return
      this.lastImpact[name] = t
    }
    const bus = this.effects
    const santa = id === 'santa'
    const air = (from: number, to: number, gain: number, length: number, rise = 0.003) =>
      this.note(bus, t, 'noise', from, gain, length, to, rise)
    const thump = (pitch: number, gain: number, length: number) =>
      this.note(bus, t, 'triangle', pitch, gain, length, pitch / 4, 0.003)
    const chimes = (keys: number[], gap: number, gain: number, length: number) =>
      keys.forEach((key, i) => this.bell(bus, t + i * gap, key, gain, length))
    // The small up/down pitch curls give Bunny a spring-loaded attack.
    const hop = (at: number, pitch: number, gain: number) => {
      this.note(bus, at, 'triangle', pitch, gain, 0.12, pitch * 2.75, 0.008, 0.41)
      this.note(bus, at + 0.061, 'sine', pitch * 2.12, gain * 0.76, 0.19, pitch * 1.69)
    }
    // Santa's sleigh bells, Krampus's rattling chains and Frost's glassy harmonics.
    const accent = (gain: number) => {
      if (santa) chimes([86, 93], 0.038, gain, 0.28)
      else if (id === 'bunny') hop(t, 203, gain * 1.6)
      else if (id === 'frost') chimes([90, 83, 88], 0.019, gain * 0.74, 0.44)
      else if (id === 'cupid') chimes([81, 85, 88], 0.041, gain * 0.86, 0.37)
      else if (id === 'time') {
        this.note(bus, t, 'triangle', 770, gain, 0.1, 257)
        this.bell(bus, t + 0.071, 74, gain, 0.61)
      } else if (id === 'ginger') hop(t, 369, gain * 1.35)
      else if (id === 'reaper') this.note(bus, t, 'organ', 268, gain * 1.81, 0.49, 58, 0.041)
      else if (id === 'nature') {
        this.note(bus, t, 'sine', 673, gain, 0.17, 1087)
        this.note(bus, t + 0.095, 'sine', 1093, gain, 0.169, 589)
      } else if (id === 'turkey') {
        for (let i = 0; i < 3; i++)
          this.note(bus, t + 0.057 * i, 'horn', 195 + 39 * i, gain * 1.56, 0.112, 124)
      } else if (id === 'snowman') {
        air(3410, 1270, gain * 2, 0.24)
        this.bell(bus, t, 86, gain, 0.38)
      } else if (id === 'nutcracker') {
        this.note(bus, t, 'horn', 294, gain * 1.75, 0.204, 221)
        this.note(bus, t + 0.056, 'triangle', 618, gain, 0.099, 139)
      } else if (id === 'horseman') {
        this.note(bus, t, 'organ', 247, gain * 1.9, 0.43, 92, 0.029)
        this.bell(bus, t + 0.039, 83, gain * 0.65, 0.41)
      } else if (id === 'leprechaun') chimes([79, 86, 95], 0.026, gain * 0.86, 0.31)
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
        if (id === 'bunny') hop(t, 155, 0.093)
        else if (id === 'frost') chimes([71, 83], 0.05, 0.051, 0.35)
        else this.note(bus, t, 'sine', santa ? 128 : 92, 0.11, 0.19, santa ? 420 : 326)
        break
      case 'land':
        air(1100, 300, 0.18, 0.15)
        thump(160, 0.126, 0.14)
        break
      case 'dodge':
        air(3800, 510, 0.27, 0.29, 0.06)
        if (id === 'leprechaun') {
          this.note(bus, t, 'sine', 960, 0.089, 0.135, 220)
          this.bell(bus, t + FORTUNE.blinkFrame / HZ, 91, 0.093, 0.4)
        }
        break
      case 'light':
      case 'heavy':
        if (name === 'heavy' && id === 'frost') {
          const bloom = FIGHTERS.frost.moves.heavy.startup / HZ
          air(720, 5900, 0.29, 0.44, bloom)
          this.note(bus, t + bloom, 'sine', 342, 0.19, 0.27, 68)
          this.bell(bus, t + bloom, 88, 0.086, 0.69)
          break
        }
        if (name === 'heavy' && id === 'bunny') {
          const kick = FIGHTERS.bunny.moves.heavy.startup / HZ
          air(2300, 310, 0.41, 0.34, kick)
          hop(t, 258, 0.13)
          this.note(bus, t + kick, 'triangle', 342, 0.21, 0.19, 93)
          break
        }
        air(2300, 320, 0.38, name === 'heavy' ? 0.43 : 0.24, name === 'heavy' ? 0.105 : 0.053)
        accent(name === 'heavy' ? 0.083 : 0.047)
        break
      case 'special':
        if (
          id === 'time' ||
          id === 'reaper' ||
          id === 'nature' ||
          id === 'cupid' ||
          id === 'snowman' ||
          id === 'nutcracker'
        ) {
          const wind = FIGHTERS[id].moves.special.startup / HZ
          accent(0.079)
          air(id === 'reaper' ? 2210 : 587, id === 'reaper' ? 119 : 4550, 0.251, wind + 0.23, wind)
          const at = t + wind
          if (id === 'time') {
            this.bell(bus, at, 62, 0.153, 1.044)
            this.note(bus, at, 'organ', 385, 0.133, 0.419, 157)
          } else if (id === 'reaper') this.note(bus, at, 'horn', 370, 0.147, 0.49, 68)
          else if (id === 'nutcracker') {
            this.note(bus, at, 'triangle', 215, 0.273, 0.396, 47)
            this.note(bus, at, 'noise', 1807, 0.415, 0.29, 249)
          } else if (id === 'cupid') {
            this.bell(bus, at, 93, 0.057, 0.418)
            this.note(bus, at, 'sine', 525, 0.111, 0.232, 1455)
          } else if (id === 'nature') hop(at, 259, 0.115)
          else this.note(bus, at, 'triangle', 237, 0.187, 0.247, 79)
          break
        }
        if (id === 'horseman') {
          const launch = FIGHTERS.horseman.moves.special.startup / HZ
          this.note(bus, t, 'organ', 76, 0.138, 0.46, 338, 0.051)
          air(580, 3400, 0.34, 0.49, launch)
          this.note(bus, t + launch, 'triangle', 198, 0.21, 0.26, 51)
          break
        }
        if (id === 'leprechaun') {
          thump(295, 0.106, 0.17)
          const start = FIGHTERS.leprechaun.moves.special.startup
          BARRAGE.lifts.forEach((_, i) => {
            const at = t + (start + i * BARRAGE.interval) / HZ
            this.note(bus, at, 'noise', 4900, 0.19, 0.124, 760)
            this.bell(bus, at, 79 + 5 * i, 0.095, 0.35)
          })
          break
        }
        if (id === 'bunny') {
          thump(392, 0.13, 0.19)
          hop(t + FIGHTERS.bunny.moves.special.startup / HZ, 283, 0.16)
          air(430, 2400, 0.23, 0.34, 0.091)
          break
        }
        if (id === 'frost') {
          const launch = FIGHTERS.frost.moves.special.startup / HZ
          air(1400, 6400, 0.24, 0.39, launch)
          chimes([71, 78, 83], 0.048, 0.065, 0.32)
          this.note(bus, t + launch, 'sine', 1490, 0.089, 0.34, 430)
          break
        }
        thump(santa ? 346 : 225, 0.18, 0.26)
        air(2800, 340, 0.36, 0.37, 0.061)
        accent(0.098)
        break
      case 'recovery':
        air(490, 3800, 0.25, 0.46, 0.105)
        if (id === 'bunny') hop(t + 0.094, 338, 0.114)
        else if (id === 'frost') this.note(bus, t, 'sine', 246, 0.132, 0.49, 1480, 0.058)
        else this.note(bus, t, 'horn', santa ? 205 : 82, 0.13, 0.44, santa ? 820 : 329, 0.045)
        accent(0.083)
        break
      case 'grab':
        thump(262, 0.15, 0.18)
        air(1540, 332, 0.37, 0.29)
        break
      case 'ultimate':
        if (id === 'cupid' || id === 'snowman') {
          const cupid = id === 'cupid'
          const keys = cupid ? [69, 73, 76, 81, 85] : [83, 78, 76, 71, 66]
          const wind = FIGHTERS[id].moves.ultimate.startup
          air(358, 3886, 0.254, 0.661, wind / HZ)
          VOLLEY.lifts.forEach((_, i) => {
            const at = t + (wind + i * VOLLEY.interval) / HZ
            this.bell(bus, at, keys[i % keys.length], 0.119, 0.56)
            if (cupid) this.note(bus, at, 'sine', 556, 0.084, 0.138, 1320)
            else {
              this.note(bus, at, 'triangle', 352, 0.151, 0.194, 79)
              this.note(bus, at, 'noise', 3812, 0.207, 0.214, 1020)
            }
          })
          break
        }
        if (
          id === 'time' ||
          id === 'ginger' ||
          id === 'reaper' ||
          id === 'nature' ||
          id === 'turkey' ||
          id === 'nutcracker'
        ) {
          const wind = FIGHTERS[id].moves.ultimate.startup / HZ
          const at = t + wind
          accent(0.077)
          air(512, 4490, 0.259, wind + 0.31, wind)
          this.note(bus, at, 'triangle', 165, 0.237, 0.62, 48)
          if (id === 'time') {
            for (let i = 0; i < 4; i++) {
              this.note(bus, t + (wind * i) / 4, 'triangle', i % 2 ? 985 : 704, 0.117, 0.082, 336)
            }
            for (const key of [50, 57, 62, 69]) this.bell(bus, at, key, 0.089, 1.67)
          } else if (id === 'reaper') {
            this.note(bus, t, 'organ', 59, 0.208, 0.62, 339, wind)
            this.note(bus, at, 'organ', 269, 0.129, 0.797, 62, 0.055, 0.6)
            this.note(bus, at, 'noise', 3451, 0.251, 0.768, 128)
          } else if (id === 'nature') {
            chimes([62, 65, 69, 74, 81], wind / 4, 0.104, 0.935)
            this.note(bus, at, 'sine', 413, 0.124, 0.577, 1268, 0.117)
          } else if (id === 'ginger') {
            for (let i = 0; i < 5; i++) hop(at + i * 0.071, 167 + i * 54, 0.101)
          } else {
            const notes = id === 'turkey' ? [55, 62, 67, 71, 74] : [57, 57, 64, 69, 72, 76]
            notes.forEach((key, i) => {
              const start = at + i * 0.091
              this.note(bus, start, 'horn', hz(key), 0.134, 0.235, undefined, 0.014, 0.43)
              if (id === 'nutcracker') this.note(bus, start, 'noise', 3943, 0.147, 0.121, 670)
            })
          }
          break
        }
        if (id === 'horseman') {
          const { startup, active } = FIGHTERS.horseman.moves.ultimate
          this.note(bus, t, 'organ', 114, 0.238, 0.82, 323, 0.142, 0.57)
          this.note(bus, t + 0.194, 'organ', 507, 0.083, 0.74, 176, 0.055)
          air(390, 3600, 0.244, 0.855, 0.258)
          // Offset clops suggest the long and short intervals of a gallop.
          for (const step of [0, 4, 7, 10, 18, 22, 25, 28]) {
            if (step >= active) break
            const at = t + (startup + step) / HZ
            this.note(bus, at, 'triangle', step % 2 ? 348 : 233, 0.212, 0.148, 74, 0.003)
            this.note(bus, at, 'noise', 2040, 0.187, 0.09, 450)
          }
          break
        }
        if (id === 'leprechaun') {
          const spell = (FIGHTERS.leprechaun.moves.ultimate.startup + GOLD_TRAP.arming) / HZ
          chimes([67, 71, 74, 79, 83, 86], spell / 6, 0.107, 0.453)
          air(622, 4410, 0.22, 0.75, spell)
          this.note(bus, t + spell, 'horn', 196, 0.19, 0.43, 98)
          this.bell(bus, t + spell, 91, 0.084, 0.84)
          break
        }
        if (id === 'bunny') {
          const { startup } = FIGHTERS.bunny.moves.ultimate
          air(520, 2500, 0.29, 0.49, 0.16)
          thump(347, 0.29, 0.39)
          const barrage = [62, 66, 69, 74, 78]
          VOLLEY.lifts.forEach((_, i) => {
            const pitch = barrage[i % barrage.length]!
            const at = t + (startup + VOLLEY.interval * i) / HZ
            hop(at, hz(pitch - 12), 0.157)
            this.bell(bus, at, pitch + 12, 0.082, 0.36)
          })
          break
        }
        if (id === 'frost') {
          const freeze = FIGHTERS.frost.moves.ultimate.startup / HZ
          air(290, 4700, 0.35, 0.99, freeze)
          chimes([90, 88, 83, 78, 76, 71], 0.052, 0.089, 0.87)
          this.note(bus, t + freeze, 'sine', 196, 0.34, 0.71, 42)
          this.note(bus, t + freeze, 'noise', 5600, 0.28, 0.69, 510)
          this.bell(bus, t + freeze, 88, 0.095, 1.36)
          break
        }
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
        if (id === 'cupid' || id === 'nature' || id === 'snowman' || id === 'nutcracker') {
          accent(0.055)
          const heavy = id === 'nutcracker'
          air(2891, heavy ? 183 : 580, heavy ? 0.45 : 0.198, heavy ? 0.43 : 0.21)
          thump(heavy ? 196 : 355, heavy ? 0.293 : 0.169, heavy ? 0.47 : 0.239)
          break
        }
        if (id === 'horseman') {
          air(3350, 275, 0.44, 0.644)
          thump(243, 0.317, 0.406)
          this.note(bus, t + 0.046, 'organ', 182, 0.179, 0.591, 64)
          break
        }
        if (id === 'leprechaun') {
          thump(336, 0.153, 0.176)
          air(2540, 763, 0.185, 0.158)
          chimes([88, 81], 0.023, 0.071, 0.281)
          break
        }
        if (id === 'bunny') {
          thump(452, 0.217, 0.23)
          air(2300, 460, 0.27, 0.22)
          this.note(bus, t + 0.028, 'sine', 920, 0.087, 0.12, 270)
          break
        }
        if (id === 'frost') {
          thump(556, 0.162, 0.24)
          air(5900, 970, 0.3, 0.27)
          chimes([95, 88, 90], 0.034, 0.057, 0.46)
          break
        }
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
