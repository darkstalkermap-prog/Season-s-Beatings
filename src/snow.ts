// Decorative flakes for the title screen only. No per-flake DOM nodes.
export function snowfall(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const flakes = Array.from({ length: 94 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() ** 2 * 2 + 0.6,
    phase: Math.random() * 6.28,
  }))
  let last = 0
  const resize = () => {
    canvas.width = innerWidth
    canvas.height = innerHeight
  }
  resize()
  window.addEventListener('resize', resize)
  return (now: number, show: boolean) => {
    if (!show) {
      if (last) ctx.clearRect(0, 0, canvas.width, canvas.height)
      last = 0
      return
    }
    if (now - last < 32) return
    last = now
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = 'white'
    for (const f of flakes) {
      const x = f.x * canvas.width + Math.sin(now / 2200 + f.phase) * 25
      const y = (f.y * canvas.height + now * 0.018 * f.r) % canvas.height
      ctx.beginPath()
      ctx.globalAlpha = 0.39 + 0.28 * Math.sin(now / 1100 + f.phase)
      ctx.arc(x, y, f.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
