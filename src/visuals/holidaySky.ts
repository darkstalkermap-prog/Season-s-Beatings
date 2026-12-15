import * as T from 'three'
import { seeded, type Holiday } from './holidaySet'

type Ink = string | CanvasGradient
const skies: Record<Holiday, string[]> = {
  hollow: ['#140e31', '#47224a', '#d65345', '#ed9d44', '#3b183b'],
  cemetery: ['#0d102c', '#1c224b', '#396688', '#5adabc', '#191432'],
  tavern: ['#171c39', '#36608b', '#67a8af', '#ffcf74', '#135341'],
  palace: ['#51458f', '#9863ab', '#e192b9', '#ffffc8', '#b96597'],
  city: ['#070d38', '#142666', '#7d4195', '#fc78ad', '#101636'],
  village: ['#342975', '#7951aa', '#e479ad', '#ffdbaf', '#743c79'],
  grove: ['#02515c', '#24a898', '#78dec8', '#fff8a6', '#194350'],
  feast: ['#492462', '#bf4e65', '#fd9346', '#ffdb79', '#732837'],
  mountain: ['#405598', '#5487cc', '#fba6a2', '#ffdaa2', '#334378'],
  express: ['#110e38', '#1c3675', '#3777a9', '#67dbc8', '#1e285b'],
}

/** A small deterministic matte per arena. The buildings, trees and props in
 * front of the painting are geometry, so they shift with camera parallax. */
export function holidaySky(id: Holiday) {
  const paper = document.createElement('canvas')
  paper.width = 1536
  paper.height = 768
  const c = paper.getContext('2d')!,
    rand = seeded(37001 + id.length)
  c.translate(768, 384)
  c.scale(768 / 36, -768 / 36)
  const [zenith, high, low, horizon, base] = skies[id]
  function poly(color: Ink, ...points: number[]) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.closePath()
    c.fill()
  }
  function oval(color: Ink, x: number, y: number, w: number, h = w) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fill()
  }
  function rect(color: Ink, x: number, y: number, w: number, h: number) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function line(color: string, x: number, y: number, x2: number, y2: number, r: number) {
    c.strokeStyle = color
    c.lineWidth = r
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x2, y2)
    c.stroke()
  }
  function gradient(y: number, y2: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y2)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function sun(x: number, y: number, r: number, tint: string, craters = false) {
    const glow = c.createRadialGradient(x, y, r, x, y, r * 3.7)
    glow.addColorStop(0, tint + 'bb')
    glow.addColorStop(0.25, tint + '54')
    glow.addColorStop(1, tint + '00')
    oval(glow, x, y, r * 3.7)
    oval(tint, x, y, r)
    oval('#fff9df8a', x - r * 0.06, y + r * 0.03, r * 0.931)
    if (craters)
      for (let i = 0; i < 32; i++) {
        const a = rand() * Math.PI * 2,
          d = rand() ** 0.56 * r * 0.79
        oval('#88678628', x + Math.cos(a) * d, y + Math.sin(a) * d, (0.015 + 0.1 * rand()) * r)
      }
  }
  function clouds(count: number, color: string, height: number, spread: number) {
    for (let i = 0; i < count; i++) {
      const x = rand() * 76 - 38,
        y = height + spread * rand()
      const scale = 0.24 + rand() * 0.88
      oval(color, x, y, scale * 5, scale * 0.39)
      oval(color, x + 0.6, y + 0.29 * scale, scale * 2.5, scale * 0.49)
      oval(color, x - 1, y + 0.24 * scale, scale * 1.7, scale * 0.68)
    }
  }
  function hills(color: Ink, height: number, rise: number, freq: number) {
    const points: number[] = []
    for (let x = -38; x < 39; x += 0.36)
      points.push(x, height + rise * Math.sin(x * freq) + 0.56 * Math.cos(x * freq * 1.48 + 0.74))
    poly(color, -40, -17, ...points, 40, -17)
  }
  function pines(height: number, col: string) {
    for (let x = -38; x < 38; x += 0.21 + rand() * 0.41) {
      const y = height + Math.sin(x * 0.4) * 0.62 + rand() * 1.83
      const r = 0.36 + rand() * 0.43
      rect(col, x - r, -15, 2 * r, 13 + y)
      for (let j = 0; j < 3; j++) {
        const w = r * (0.72 + j * 0.27),
          top = y - j * 0.66
        poly(col, x - w, top - 1.86, x, top, x + w, top - 1.86)
      }
    }
  }
  function snowyRange(y: number, color: string, lit: string, shade: string) {
    for (let x = -40; x < 40; x += 3.7 + rand() * 3) {
      const top = y + rand() * 5,
        width = 6 + rand() * 3
      const ridge = x + rand() * 0.56
      poly(
        color,
        x - width,
        top - 10,
        x - 2.7,
        top - 2.98,
        x - 1.93,
        top - 2.59,
        x - 1.38,
        top - 1.33,
        x - 1.09,
        top - 1.41,
        x,
        top,
        x + 1.7,
        top - 2.34,
        x + 2.69,
        top - 2.78,
        x + width,
        top - 10,
      )
      poly(
        shade,
        x,
        top,
        x + 1.7,
        top - 2.34,
        x + 2.69,
        top - 2.78,
        x + width,
        top - 10,
        x + 1.75,
        top - 10,
        ridge + 0.64,
        top - 4.17,
        ridge + 0.93,
        top - 3.88,
      )
      poly(
        lit,
        x - 2.7,
        top - 2.98,
        x - 1.93,
        top - 2.59,
        x - 1.38,
        top - 1.33,
        x - 1.09,
        top - 1.41,
        x,
        top,
        x + 1.48,
        top - 2,
        x + 0.31,
        top - 0.85,
        x - 0.47,
        top - 2.81,
        x - 0.31,
        top - 1.33,
        x - 1.51,
        top - 3.09,
        x - 1.23,
        top - 2.04,
      )
      for (let j = 0; j < 4; j++) {
        const xx = x - rand() * 2.7,
          yy = top - 3.45 - rand()
        poly(lit + '71', xx, yy, xx - 0.64, yy - 2, xx - 0.44, yy - 1.24, xx - 1.12, yy - 2.11)
      }
    }
  }
  function village(height: number, cookie = false) {
    for (let x = -36; x < 36; x += 1.3 + rand() * 1.73) {
      const y = height + Math.cos(x * 0.74) + rand() * 1.55,
        r = 0.6 + 0.76 * rand()
      rect(cookie ? '#864768' : '#2c3661', x - r, y - 7, r * 2, 7)
      rect('#3e375d', x + r * 0.48, y, r * 0.3, r * 1.35)
      poly(cookie ? '#b34c61' : '#283059', x - r - 0.18, y, x, y + r * 1.54, x + r + 0.18, y)
      line('#c6cff3', x - r - 0.23, y, x, y + r * 1.57, 0.16)
      line('#c6cff3', x + r + 0.23, y, x, y + r * 1.57, 0.16)
      oval('#ffd374', x, y + 0.42 * r, r * 0.14)
      for (let i = -1; i <= 1; i++) rect('#ffd392', x + r * i * 0.6 - 0.11, y - 0.82, 0.22, 0.37)
    }
  }
  function spooks(cemetery: boolean) {
    const color = cemetery ? '#232047' : '#401932'
    for (let x = -36; x < 36; x += 1.22) {
      const y = -2.1 + Math.cos(x * 0.59) * 0.86 + rand() * 1.61
      line(color, x, -7, x, y, 0.2)
      for (let j = 0; j < 5; j++) {
        const dx = (j % 2 === 0 ? 1 : -1) * (0.28 + 0.82 * rand())
        line(color, x, y - 1.99 + rand(), x + dx, y + rand(), 0.105)
        line(color, x + dx * 0.7, y - 0.51, x + dx * 1.65, y + 0.47, 0.052)
      }
    }
    for (let i = 0; i < 41; i++) {
      const x = rand() * 49 - 24,
        y = 2.25 + rand() * 6.8,
        r = rand() * 0.61 + 0.14
      for (const s of [-1, 1])
        poly(
          color,
          x,
          y,
          x + s * r * 0.56,
          y + r * 0.43,
          x + s * r,
          y + r * 0.31,
          x + s * r * 0.57,
          y + r * 0.23,
          x + s * r * 0.31,
          y - 0.05,
          x,
          y - r * 0.36,
        )
    }
    if (cemetery) {
      for (let i = 0; i < 55; i++) {
        const x = rand() * 64 - 32,
          y = -4.51 + Math.sin(x * 0.42) * 1.28 + rand() * 1.12
        line(color, x, y - 2, x - 0.12, y, 0.21)
        line(color, x - 0.63, y - 0.66, x + 0.44, y - 0.58, 0.22)
      }
    } else {
      // A crooked, many-roofed manor under the harvest moon.
      for (const [x, y, w] of [
        [-2.5, -1.34, 1.35],
        [2.6, -0.6, 1.15],
        [0.38, 0.6, 1.69],
        [-1.31, 1.91, 0.86],
      ]) {
        rect(color, x - w, -7, w * 2, 7 + y)
        poly(color, x - w * 1.34, y, x, y + w * 2.17, x + w * 1.24, y)
        rect(color, x + w * 0.46, y, 0.29, w * 1.8)
        oval('#ffb235', x, y + w * 0.55, 0.16)
        for (let j = -1; j <= 1; j++) rect('#eca039', x + j * 0.46 * w - 0.079, y - 0.9, 0.16, 0.41)
      }
      hills(color, -4.7, 1.3, 0.44)
    }
  }
  rect(gradient(17, -8, zenith, high, low, horizon, base), -36, -18, 72, 36)
  if (!['grove', 'feast', 'tavern'].includes(id)) {
    for (let i = 0; i < 560; i++) {
      const x = rand() * 72 - 36,
        y = rand() * 18
      const size = 0.015 + 0.039 * rand() ** 2
      oval('#f2ebffb0', x, y, size)
      if (i % 29 === 0) {
        poly('#ffffffc9', x - 0.19, y, x, y + 0.046, x + 0.19, y, x, y - 0.046)
        poly('#ffffffdd', x, y - 0.25, x + 0.04, y, x, y + 0.25, x - 0.04, y)
      }
    }
  }
  switch (id) {
    case 'hollow':
    case 'cemetery': {
      const cold = id === 'cemetery'
      sun(cold ? -11 : 0.5, cold ? 5.67 : 3.71, cold ? 3.3 : 5.66, cold ? '#81f1e2' : '#ff8a34', true)
      clouds(45, cold ? '#a2d1fd18' : '#73274b27', 1.5, 8)
      hills(cold ? '#3a4470' : '#8e3847', -0.64, 1.46, 0.39)
      pines(-2, cold ? '#26365f' : '#68304a')
      spooks(cold)
      clouds(44, cold ? '#6f9ff628' : '#fa84571a', -6.1, 5.4)
      break
    }
    case 'mountain':
    case 'express': {
      const train = id === 'express'
      sun(train ? -7.85 : 9.15, train ? 5.9 : 4.7, train ? 2.14 : 3.6, train ? '#b6ebff' : '#ffda8a', train)
      clouds(33, '#e9faff1b', 1.9, 8.6)
      if (train) {
        snowyRange(-0.31, '#3760a3', '#99ddf6', '#24387a')
        snowyRange(-2.18, '#2c497d', '#75a9ed', '#192451')
        pines(-3.13, '#15284c')
      } else {
        snowyRange(1.58, '#936289', '#ffdda3', '#795490')
        snowyRange(-0.36, '#687abe', '#f5d9dd', '#464e89')
        pines(-3.75, '#243960')
      }
      village(-5.31)
      break
    }
    case 'city': {
      for (let layer = 0; layer < 3; layer++) {
        for (let x = -37; x < 37; x += 0.69 + rand() * 1.25) {
          const y = rand() * 6.7 - layer * 2.4,
            w = 0.69 + rand() * 1.89
          const color = ['#524795', '#383078', '#151844'][layer]
          rect(color, x, -15, w, 15 + y)
          rect(color, x + 0.22, y, w * 0.49, 0.43)
          if (rand() > 0.67) line(color, x + 0.31, y, x + 0.31, y + 2.06, 0.073)
          for (let j = 0; j < 14; j++)
            for (let k = 0.19; k < w - 0.15; k += 0.34) {
              if (rand() > 0.29)
                rect(rand() > 0.5 ? '#92cfff87' : '#ffb89199', x + k, y - 0.47 - j * 0.51, 0.14, 0.23)
            }
        }
      }
      break
    }
    case 'palace':
    case 'village': {
      sun(id === 'palace' ? -7.5 : 9.8, 5.22, 2.39, '#ffddb7')
      clouds(38, '#fffada47', -0.1, 9.5)
      if (id === 'palace') {
        for (let i = 0; i < 110; i++) {
          const x = rand() * 74 - 37,
            y = rand() * 2.89 - 2.2
          oval(
            gradient(y + 1.9, y - 2.1, '#fff0d4', '#f4bfdc', '#b16cb2'),
            x,
            y,
            1 + rand() * 3.7,
            1 + rand(),
          )
        }
      } else {
        for (let i = 0; i < 30; i++) {
          const x = rand() * 78 - 39,
            y = rand() * 3 - 2,
            w = rand() * 2.8 + 1
          oval('#f1c2e2', x, y, w, w * 1.31)
          oval('#ae6fbe', x, y - 0.73, w * 1.08, w * 1.26)
        }
        pines(-2.87, '#664989')
        village(-4.72, true)
      }
      break
    }
    case 'feast':
    case 'tavern': {
      const fall = id === 'feast'
      sun(fall ? -4.529 : 0.74, 4.15, 3.14, '#ffe686')
      clouds(30, '#fff3be38', 0.16, 8.5)
      hills(fall ? '#d57745' : '#73af82', 0.71, 1.31, 0.351)
      hills(fall ? '#aa4334' : '#3c9363', -1.1, 0.87, 0.39)
      for (let x = -37; x < 37; x += 0.63) {
        const y = -3 + Math.sin(x * 0.74) + rand()
        line('#4e383f', x, y - 3, x, y, 0.126)
        oval(fall ? (rand() > 0.5 ? '#c35a2d' : '#e78b2a') : '#286946', x, y, 0.45 + rand(), 0.68 + rand())
      }
      hills(fall ? '#743035' : '#226248', -4.3, 1.5, 0.26)
      break
    }
    case 'grove': {
      sun(3.39, 6.28, 3.07, '#fff7ac')
      clouds(18, '#fffcdf31', 4.75, 8.78)
      hills('#69bea0', 1, 0.96, 0.56)
      for (let x = -37; x < 37; x += 1.75) {
        const y = rand() * 6.24 - 1.86
        line('#3f9478', x, -7, x + 0.21, y, 0.42)
        for (let i = 0; i < 12; i++)
          oval(i % 2 ? '#51a574' : '#81c876', x + rand() * 3 - 1.5, y + rand() * 1.71, 0.79)
      }
      hills('#186b62', -1.45, 0.71, 0.6)
      for (const x of [-14, -7, 4, 11]) {
        rect('#a6f2e0', x, -9, 1.83, 6.62)
        for (let j = 0; j < 7; j++) rect('#ffffff5c', x + rand() * 1.81, -9, 0.119, 6.62)
      }
      break
    }
  }
  rect(gradient(-0.5, -11, base + '00', base), -36, -18, 72, 18)
  if (id === 'palace') {
    for (let j = 0; j < 3; j++)
      for (let i = -12; i <= 12; i++) {
        const y = -6.371 - j * 3.31 + 0.61 * Math.sin(i * 0.837) + rand() * 0.94
        oval(
          gradient(y + 1.9, y - 2.1, '#ffd9e3', '#d68cb9', '#8d508d'),
          i * 3.15,
          y,
          2.7 + rand() * 1.226,
          1.538 + rand() * 0.676,
        )
      }
  }
  rect(gradient(-6, -16, '#10072100', '#100721dd'), -36, -18, 72, 13)
  const texture = new T.CanvasTexture(paper)
  texture.colorSpace = T.SRGBColorSpace
  texture.repeat.set(160 / 72, 120 / 36)
  texture.offset.set((1 - texture.repeat.x) * 0.5, (1 - texture.repeat.y) * 0.5)
  const sky = new T.Mesh(new T.PlaneGeometry(160, 120), new T.MeshBasicMaterial({ map: texture }))
  sky.position.z = -22
  sky.userData.sky = true
  return sky
}
