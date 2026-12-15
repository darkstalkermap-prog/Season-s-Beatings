import * as T from 'three'

export type Clock = { value: number }

export function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

// Draw the distant valley once on a separate depth plane. The camera's
// movement exposes different sections of the ridge behind the palace.
export function valley() {
  const page = document.createElement('canvas')
  page.width = 2560
  page.height = 640
  const c = page.getContext('2d')!
  c.translate(1280, 320)
  c.scale(32, -32)
  const rand = seeded(9128)
  function polygon(fill: string | CanvasGradient, ...xy: number[]) {
    c.fillStyle = fill
    c.beginPath()
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
    c.closePath()
    c.fill()
  }
  function fade(y: number, top: string, bottom: string) {
    const gradient = c.createLinearGradient(0, y, 0, -7)
    gradient.addColorStop(0, top)
    gradient.addColorStop(1, bottom)
    return gradient
  }

  for (let layer = 0; layer < 2; layer++) {
    for (let x = -43; x < 44; x += 3 + rand() * 3) {
      const y = 1.4 + rand() * 3.2 + Math.cos(x * 0.36) - layer * 1.9
      const width = 6 + rand() * 3
      const s = x > 0 ? 1 : -1
      const base = layer === 0 ? fade(y, '#716cb9', '#735d9f') : fade(y, '#3861a6', '#484991')
      const lit = layer === 0 ? '#a2b3ec' : '#77b8ed'
      const dark = layer === 0 ? '#484786' : '#25427f'
      const ridge = y - 1.15 - rand()
      polygon(
        base,
        x - width * s,
        -8,
        x - 2.4 * s,
        ridge - 0.6,
        x - 1.65 * s,
        ridge - 0.47,
        x - 0.98 * s,
        y - 0.89,
        x - 0.71 * s,
        y - 0.82,
        x,
        y,
        x + 2.3 * s,
        ridge - 0.7,
        x + 3.1 * s,
        ridge - 0.34,
        x + width * s,
        -8,
      )
      polygon(
        dark,
        x,
        y,
        x + 2.3 * s,
        ridge - 0.7,
        x + 3.1 * s,
        ridge - 0.34,
        x + width * s,
        -8,
        x + 2.73 * s,
        -8,
        x + 1.18 * s,
        y - 3.7,
        x + 1.5 * s,
        ridge - 2.44,
        x + 0.41 * s,
        y - 2.18,
      )
      polygon(
        lit,
        x,
        y,
        x - 0.71 * s,
        y - 0.82,
        x - 0.98 * s,
        y - 0.89,
        x - 1.65 * s,
        ridge - 0.47,
        x - 1.26 * s,
        ridge - 0.08,
        x - 1.61 * s,
        ridge - 1.2,
        x - 0.45 * s,
        y - 1.11,
        x - 0.25 * s,
        y - 1.84,
        x + 0.04 * s,
        y - 0.62,
        x + 0.77 * s,
        y - 0.95,
      )
      polygon(
        lit,
        x + 2.3 * s,
        ridge - 0.7,
        x + 3.1 * s,
        ridge - 0.34,
        x + 3.65 * s,
        ridge - 1.26,
        x + 3.07 * s,
        ridge - 0.84,
        x + 2.4 * s,
        ridge - 1.2,
      )
      for (let j = 0; j < 6; j++) {
        const px = x - s * (rand() * 3 + 0.48),
          py = y - Math.abs(x - px) - 0.6 - rand() * 2
        polygon(
          'rgba(185,222,255,.27)',
          px,
          py,
          px - 0.46 * s,
          py - 1.84,
          px - 0.41 * s,
          py - 0.93,
          px - 1.14 * s,
          py - 2.51,
        )
      }
    }
  }
  const mist = fade(0.54, '#cbb2ff00', '#bd83cf96')
  c.fillStyle = mist
  c.fillRect(-40, -10, 80, 11)
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -40; x < 40; x += 0.19 + rand() * 0.32) {
      const y = -1.9 + Math.sin(x * 0.72) * 0.62 + rand() * 1.43 - layer * 1.22
      const w = 0.33 + rand() * 0.31
      const color = layer === 0 ? '#354682' : '#193963'
      for (let i = 0; i < 3; i++) {
        const yy = y - i * 0.62
        polygon(color, x, yy, x - w * (0.71 + i * 0.22), yy - 1.65, x + w * (0.71 + i * 0.22), yy - 1.65)
      }
      c.fillStyle = color
      c.fillRect(x - w, -10, w * 2, y + 7.45)
    }
  }
  for (let x = -40; x < 40; x += 0.8 + rand() * 1.3) {
    const y = -4 + Math.cos(x * 0.48) * 0.74 + rand()
    const h = 0.45 + rand() * 0.96
    c.fillStyle = '#213268'
    c.fillRect(x - 0.77, -10, 1.54, y + 10)
    polygon('#1b2a5d', x - 0.93, y, x, y + h, x + 0.95, y)
    polygon('#86b2da', x - 0.98, y - 0.11, x, y + h + 0.16, x + 0.91, y - 0.07, x, y + h - 0.14)
    c.fillStyle = '#ffc780'
    for (let i = -1; i <= 1; i++) if (rand() < 0.73) c.fillRect(x + i * 0.35 - 0.07, y - 0.42, 0.14, 0.21)
  }
  const map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(new T.PlaneGeometry(80, 20), new T.MeshBasicMaterial({ map, alphaTest: 0.5 }))
  mesh.position.z = -24
  return mesh
}

function starfield() {
  const page = document.createElement('canvas')
  page.width = 2048
  page.height = 1024
  const c = page.getContext('2d')!
  const rand = seeded(581)
  const sky = c.createLinearGradient(0, 28, 0, 830)
  sky.addColorStop(0, '#070d35')
  sky.addColorStop(0.48, '#142b69')
  sky.addColorStop(0.71, '#3259a0')
  sky.addColorStop(0.88, '#bd83d1')
  sky.addColorStop(1, '#efbddc')
  c.fillStyle = sky
  c.fillRect(0, 0, 2048, 1024)
  for (let i = 0; i < 2200; i++) {
    const x = rand() * 2048,
      y = rand() * 746
    const r = 0.43 + rand() ** 4 * 1.41
    c.fillStyle = i % 5 === 0 ? '#ffdbb4' : '#cfe8ff'
    c.globalAlpha = rand() * 0.66 + 0.3
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
    if (i % 38 === 0) {
      c.beginPath()
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          b = j % 2 ? 0.92 : 5 * r
        c.lineTo(x + b * Math.cos(a), y + b * 1.45 * Math.sin(a))
      }
      c.closePath()
      c.fill()
    }
  }
  c.globalAlpha = 1
  c.translate(570, 509)
  const halo = c.createRadialGradient(0, 0, 36, 0, 0, 141)
  halo.addColorStop(0, '#91d8ffac')
  halo.addColorStop(0.4, '#7d89fb44')
  halo.addColorStop(1, '#93abff00')
  c.fillStyle = halo
  c.fillRect(-142, -142, 284, 284)
  c.fillStyle = '#d4fbff'
  c.beginPath()
  c.arc(0, 0, 42, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#f3feff'
  c.beginPath()
  c.arc(4, -3, 37, 0, Math.PI * 2)
  c.fill()
  for (let i = 0; i < 19; i++) {
    const a = rand() * Math.PI * 2,
      r = rand() * 30
    c.fillStyle = '#a2d9ff36'
    c.beginPath()
    c.arc(r * Math.cos(a), r * Math.sin(a), 1 + 6 * rand(), 0, Math.PI * 2)
    c.fill()
  }
  const texture = new T.CanvasTexture(page)
  texture.wrapS = T.MirroredRepeatWrapping
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

/** Flowing polar curtains. Only the shader's shared clock changes per frame. */
export function aurora(clock: Clock) {
  const material = new T.ShaderMaterial({
    uniforms: { clock, sky: { value: starfield() } },
    vertexShader: `
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform sampler2D sky;
      uniform float clock;
      float ribbon(float x,float y,float phase) {
        float bend = .29*cos(x*.45-phase)+.63*sin(x*.174+phase);
        float base = 2.4*sin(x*.192+phase+bend) + .72*cos(x*.66+phase*.4);
        float d=y-base;
        float strands = .57+.056*sin(x*15.+phase)+.054*sin(x*7.2-phase)+.04*sin(x*31.1);
        float fold = .74+.18*cos(x*1.73+phase*2.)+.08*sin(x*.85);
        float swirl = .65+.35*sin(x*.34+phase);
        return smoothstep(-.76,.61,d)*(1.-smoothstep(.11,2.6+4.*swirl,d))*strands*fold;
      }
      void main(){
        vec2 tc=vec2(p.x/80.+.5, p.y/40.+.35);
        // A very wide battle can expose the texture boundary. Fade the last
        // few rows into clear night so edge stars never smear across the sky.
        vec3 color=mix(texture2D(sky,tc).rgb,vec3(.002,.004,.035),smoothstep(.94,1.,tc.y));
        float t=clock*.17;
        float a=ribbon(p.x+p.y*.094,p.y-5.4,t);
        float b=ribbon(-12.-p.x+.22*p.y,p.y-8.6,-t*.79);
        color += vec3(.004,.63,.43)*a + vec3(.26,.063,.51)*b;
        color += vec3(.012,.027,.074) * smoothstep(0.,1.,cos(p.x*.37+p.y*.45));
        gl_FragColor=vec4(mix(color,vec3(.01,.023,.10),1.-smoothstep(-10.,-5.,p.y)),1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(130, 90), material)
  mesh.position.z = -31
  return mesh
}
