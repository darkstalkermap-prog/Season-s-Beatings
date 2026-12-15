import * as T from 'three'

/** Painted once at load time. The distant valley sits well behind the 3D bay
 * window so that the frame and trees move in parallax with the match camera. */
export function workshopSky() {
  const page = document.createElement('canvas')
  page.width = 2048
  page.height = 1228
  const ctx = page.getContext('2d')!
  const scale = page.width / 40
  ctx.translate(page.width / 2, page.height / 2)
  ctx.scale(scale, -scale)
  let seed = 193
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  function polygon(fill: string, ...coords: number[]) {
    ctx.fillStyle = fill
    ctx.beginPath()
    for (let i = 0; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1])
    ctx.closePath()
    ctx.fill()
  }
  function disc(fill: string | CanvasGradient, x: number, y: number, r: number) {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const sky = ctx.createLinearGradient(0, 11, 0, -4)
  sky.addColorStop(0, '#111937')
  sky.addColorStop(0.43, '#164077')
  sky.addColorStop(0.8, '#5283af')
  sky.addColorStop(1, '#e3a9bd')
  ctx.fillStyle = sky
  ctx.fillRect(-20, -12, 40, 24)

  // Soft curtains of northern lights.
  ctx.globalCompositeOperation = 'lighter'
  for (let x = -19; x < 19; x += 0.032) {
    const bottom = 5.3 + 1.5 * Math.sin(x * 0.37) + 0.55 * Math.sin(x * 0.82)
    const high = bottom + 4 + random() + 1.5 * Math.sin(x * 1.3)
    const light = ctx.createLinearGradient(x, bottom - 0.6, x, high)
    light.addColorStop(0, '#65ffbc00')
    light.addColorStop(0.18, '#3cf3d088')
    light.addColorStop(0.4, '#32b4e43f')
    light.addColorStop(1, '#9475d600')
    ctx.fillStyle = light
    ctx.globalAlpha = 0.22 + 0.29 * random()
    ctx.fillRect(x, bottom - 0.6, 0.05, high - bottom + 0.6)
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 480; i++) {
    const x = random() * 36 - 18,
      y = random() * 13 - 1
    const s = 0.014 + random() ** 4 * 0.042
    disc('#c3edffc9', x, y, s)
    if (s > 0.051) {
      polygon('#d7ffffcc', x - 0.12, y, x, y + 0.036, x + 0.12, y, x, y - 0.036)
      polygon('#d7ffffcc', x, y - 0.16, x + 0.026, y, x, y + 0.16, x - 0.026, y)
    }
  }
  const moonX = -2.28,
    moonY = 4.38
  const moon = ctx.createRadialGradient(moonX, moonY, 1.24, moonX, moonY, 6)
  moon.addColorStop(0, '#b1e9ffb0')
  moon.addColorStop(0.25, '#60abf45e')
  moon.addColorStop(1, '#6dd5ff00')
  disc(moon, moonX, moonY, 6)
  disc('#d2edff', moonX, moonY, 1.3)
  disc('#e7faff', moonX - 0.12, moonY + 0.1, 1.15)
  for (let i = 0; i < 13; i++) {
    const angle = random() * Math.PI * 2
    const r = random()
    disc('#b1d6f443', moonX + r * Math.cos(angle), moonY + r * Math.sin(angle), random() * 0.25)
  }

  // A broken ridge line with snow catching the light on its west face.
  for (let x = -18; x < 19; x += 2.7 + random() * 2) {
    const y = 1.4 + 1.34 * random() - 1.18 * Math.cos(x * 0.69)
    const s = x < 0 ? -1 : 1
    const h = y + 5
    polygon(
      '#41669d',
      x - 7 * s,
      -5,
      x - 2.6 * s,
      y - h * 0.45,
      x - 1.8 * s,
      y - h * 0.37,
      x - 1.2 * s,
      y - h * 0.2,
      x - 0.8 * s,
      y - h * 0.18,
      x,
      y,
      x + 6 * s,
      -5,
    )
    polygon('#284475', x - 0.2, -5, x + s * 0.53, y - h * 0.28, x + s * 0.16, y - 0.64, x, y, x + 6 * s, -5)
    polygon(
      '#94b6d2',
      x,
      y,
      x - 0.8 * s,
      y - h * 0.18,
      x - 1.2 * s,
      y - h * 0.2,
      x - 1.52 * s,
      y - h * 0.29,
      x - 0.83 * s,
      y - h * 0.24,
      x - 0.7 * s,
      y - h * 0.29,
      x - 0.42 * s,
      y - h * 0.15,
      x - 0.23 * s,
      y - h * 0.24,
      x + 0.16 * s,
      y - 0.64,
      x + 1.1 * s,
      y - h * 0.1833,
    )
    polygon('#345784', x - 0.8 * s, y - h * 0.28, x - 1.84 * s, y - h * 0.6, x - 1.74 * s, -5)
  }
  function tree(x: number, y: number, height: number, color: string, snow: string) {
    const w = height * (0.15 + 0.08 * random())
    const n = 4 + Math.floor(random() * 3)
    for (let j = 1; j <= n; j++) {
      const top = y + (height * (j + 1)) / (n + 1)
      const bottom = top - height * 0.42
      const size = w * (1.35 - j / n)
      polygon(color, x - size, bottom, x, top, x + size, bottom)
      polygon(
        snow,
        x,
        top,
        x - size * 0.84,
        bottom + height * 0.07,
        x - size * 0.5,
        bottom + height * 0.13,
        x - size * 0.34,
        bottom + height * 0.094,
      )
    }
  }
  for (let x = -18; x < 18; x += 0.36) {
    tree(x, -3, 1.4 + 1.7 * random() + 0.3 * Math.sin(x), '#2c4d7b', '#567da1')
  }

  // One tall bell tower breaks up the foreground silhouettes.
  ctx.fillStyle = '#23385a'
  ctx.fillRect(1.7, -5, 0.96, 4.8)
  polygon('#203358', 1.5, -0.21, 2.18, 1.68, 2.86, -0.21)
  polygon('#6386b3', 1.5, -0.21, 2.18, 1.68, 1.98, -0.21)
  disc('#f8c58b', 2.18, -0.72, 0.26)
  disc('#ffdc92', 2.18, 1.67, 0.075)
  for (let x = -15; x < 16; x += 0.9 + random()) {
    const y = -3.05 + random()
    const w = 0.35 + 0.65 * random()
    const roof = 0.5 + random()
    ctx.fillStyle = '#23385a'
    ctx.fillRect(x - w, -7, w * 2, y + 7)
    polygon('#192f59', x - w, y, x, y + roof, x + w, y)
    polygon('#6684ac', x - w - 0.2, y - 0.14, x, y + roof + 0.15, x + w + 0.2, y - 0.14, x, y + roof - 0.17)
    ctx.fillStyle = '#ffb556'
    for (let i = -1; i < 2; i++) {
      if (random() > 0.35) ctx.fillRect(x + i * 0.4 - 0.05, y - 0.5, 0.15, 0.22)
    }
    disc('#ffcd84', x, y + 0.18, 0.086)
  }
  for (let x = -18; x < 18; x += 0.6 + random()) {
    const h = Math.abs(x) * 0.32 + random() * 2.6 + 0.49
    tree(x, -5, h, '#11274a', '#385e8c')
  }
  // A cold, misty valley keeps dark characters visible over the village.
  const haze = ctx.createLinearGradient(0, 3, 0, -8)
  haze.addColorStop(0, '#567cd100')
  haze.addColorStop(0.45, '#507ab16e')
  haze.addColorStop(1, '#15345a')
  ctx.fillStyle = haze
  ctx.fillRect(-20, -12, 40, 24)

  const texture = new T.CanvasTexture(page)
  texture.colorSpace = T.SRGBColorSpace
  const skyPlane = new T.Mesh(new T.PlaneGeometry(40, 24), new T.MeshBasicMaterial({ map: texture }))
  skyPlane.position.set(0, 0, -16)
  return skyPlane
}
