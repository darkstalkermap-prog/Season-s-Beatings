import * as T from 'three'

const tau = 2 * Math.PI

function texture(ctx: CanvasRenderingContext2D) {
  const map = new T.CanvasTexture(ctx.canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// A single distant layer. The blossom trees, garden and village in front
// of this painting move in parallax when the camera follows the players.
export function valley(random: () => number) {
  const page = document.createElement('canvas')
  page.width = 2048
  page.height = 1024
  const ctx = page.getContext('2d')!
  ctx.translate(1024, 512)
  // Allow for ultrawide and simultaneous high and low launches.
  const scale = page.width / 176
  ctx.scale(scale, -scale)
  function oval(color: string | CanvasGradient, x: number, y: number, w: number, h = w) {
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, 0, 0, tau)
    ctx.fillStyle = color
    ctx.fill()
  }
  const sky = ctx.createLinearGradient(0, 18, 0, -3)
  sky.addColorStop(0, '#567acf')
  sky.addColorStop(0.38, '#70cbff')
  sky.addColorStop(0.74, '#b8f4ff')
  sky.addColorStop(1, '#fff6c7')
  ctx.fillStyle = sky
  ctx.fillRect(-88, -44, 176, 88)
  const sun = ctx.createRadialGradient(-7, 10, 0, -7, 10, 14)
  sun.addColorStop(0, '#ffffec')
  sun.addColorStop(0.32, '#fff8c799')
  sun.addColorStop(1, '#fff0b200')
  oval(sun, -7, 10, 14)
  const rainbow = ctx.createRadialGradient(1, -3.35, 9.65, 1, -3.35, 12.5)
  const colors = [
    '#ba9efa00',
    '#a68eef92',
    '#72baffdd',
    '#64edaebf',
    '#fffca6e0',
    '#ffb977ce',
    '#ff7d9acd',
    '#ff7db600',
  ]
  colors.forEach((color, i) => rainbow.addColorStop(i / (colors.length - 1), color))
  ctx.fillStyle = rainbow
  ctx.fillRect(-13, 0, 28, 13)
  for (let i = 0; i < 32; i++) {
    const x = random() * 68 - 34
    const y = 2.3 + random() * 14
    const r = 0.45 + random() ** 2 * 1.55
    const color = i % 2 ? '#fffaf2ba' : '#fffdeedf'
    ctx.globalAlpha = Math.min(1, Math.abs(x) / 12) * (Math.abs(x) < 8 && y > 5 ? 0.28 : 1)
    oval(color, x, y, 3.4 * r, 0.29 * r)
    for (let j = -2; j <= 2; j++) {
      const size = 0.27 + random() * 0.7
      oval(color, x + j * r * 0.94, y + size * r * 0.65, 1.1 * r * size, r * size)
    }
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 8; i++) {
    const x = -2 + i * 1.3 + random()
    ctx.beginPath()
    ctx.moveTo(-9, 16)
    ctx.lineTo(x, 0)
    ctx.lineTo(x + 0.32 + random() * 1.25, 0)
    ctx.fillStyle = '#ffffed2e'
    ctx.fill()
  }
  // Successive ridges of tall poplars and low, rounded orchards.
  for (let i = 0; i < 3; i++) {
    const color = ['#95cfdd', '#76c2bc', '#58aa9c'][i]
    const top = (x: number) => 0.25 - 1.6 * i + Math.sin(x * 0.45 + i) + 0.5 * Math.cos(x * 0.86 + i)
    for (let x = -88; x < 88; x += 0.5) {
      const y = top(x)
      const h = 0.35 + random() ** 3 * 2.85
      oval(color, x, y + h * 0.39, h * 0.24 + 0.16, h * 0.74)
      ctx.fillStyle = color
      ctx.fillRect(x - 0.38, -13, 0.76, 13 + y)
      oval(color, x, y, 0.79, 0.6)
    }
  }
  const fog = ctx.createLinearGradient(0, 2, 0, -12)
  fog.addColorStop(0, '#d1ffe600')
  fog.addColorStop(0.5, '#8bcfd1b8')
  fog.addColorStop(1, '#315887')
  ctx.fillStyle = fog
  ctx.fillRect(-88, -44, 176, 47)
  const panel = new T.Mesh(new T.PlaneGeometry(176, 88), new T.MeshBasicMaterial({ map: texture(ctx) }))
  panel.position.z = -22
  return panel
}

// Painted stripes follow the shell's curvature. Share the same tapered
// sphere and three palettes between the hanging eggs and their giant cousins.
export function paintedEggs() {
  const shell = new T.SphereGeometry(1, 24, 18)
  const p = shell.attributes.position
  for (let i = 0; i < p.count; i++) {
    const scale = 1 - p.getY(i) * 0.18
    p.setXYZ(i, p.getX(i) * scale, p.getY(i) * 1.35, p.getZ(i) * scale)
  }
  shell.computeVertexNormals()
  const materials = [
    ['#ff5686', '#6eeed6', '#ffe369'],
    ['#8750ee', '#ff8aa3', '#61efd4'],
    ['#1ac6cd', '#fff17d', '#ff7745'],
  ].map(([base, band, accent]) => {
    const page = document.createElement('canvas')
    page.width = 512
    page.height = 256
    const ctx = page.getContext('2d')!
    const ivory = '#fff5cd'
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 512, 256)
    function dot(x: number, y: number, r: number, color: string) {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, tau)
      ctx.fillStyle = color
      ctx.fill()
    }
    for (const s of [-1, 1]) {
      ctx.fillStyle = ivory
      ctx.fillRect(0, 126 + 48 * s, 512, 4)
      ctx.fillStyle = accent
      ctx.fillRect(0, 124 + 56 * s, 512, 8)
      for (let i = 0; i < 24; i++) dot(11 + (i * 512) / 24, 128 + 72 * s, 4, ivory)
    }
    for (const [color, width] of [
      [ivory, 40],
      [band, 31],
    ] as const) {
      ctx.lineWidth = width
      ctx.strokeStyle = color
      ctx.beginPath()
      for (let x = -32; x < 570; x += 32) ctx.lineTo(x, x % 64 ? 143 : 113)
      ctx.stroke()
    }
    for (let i = 0; i < 16; i++) {
      const x = i * 32,
        s = i % 2 ? 1 : -1
      for (let j = 0; j < 5; j++) {
        const a = (tau * j) / 5
        dot(x + 6 * Math.sin(a), 128 + 22 * s + 6 * Math.cos(a), 4.6, ivory)
      }
      dot(x, 128 + 22 * s, 4.3, accent)
      dot(x, 128 - 31 * s, 4.8, ivory)
    }
    return new T.MeshLambertMaterial({ map: texture(ctx) })
  })
  // All the eggs in one palette share a single draw call.
  const poses: T.Matrix4[][] = materials.map(() => [])
  return {
    place(x: number, y: number, z: number, r: number, tilt: number, style: number) {
      const pose = new T.Matrix4().makeRotationZ(tilt)
      poses[style].push(pose.scale(new T.Vector3(r, r, r)).setPosition(x, y, z))
    },
    addTo(root: T.Group) {
      materials.forEach((paint, i) => {
        const group = new T.InstancedMesh(shell, paint, poses[i].length)
        poses[i].forEach((pose, j) => group.setMatrixAt(j, pose))
        root.add(group)
      })
    },
  }
}
