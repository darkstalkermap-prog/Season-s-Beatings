import * as THREE from 'three'
import { FIGHTERS, isAttack } from '../sim/rules'
import type { Fighter, FighterId } from '../types'
import { Sculpt } from './sculpt'

const gold = 0xffb92e,
  brass = 0xc77916,
  glint = 0xfff69a,
  steel = 0x919bc6,
  iron = 0x35304b
const red = 0xed1031,
  wine = 0x9b1230,
  white = 0xfff9e9,
  shade = 0xc6d4ec,
  leather = 0x24172c
const fir = 0x00704a,
  spruce = 0x004347,
  fur = 0x7946bd,
  mane = 0x482065,
  dark = 0x211637
const flame = 0xff4800,
  coal = 0x170e25,
  ivory = 0xffdd9c
const sides = [-1, 1] as const
const { PI, sin, cos, max } = Math

function santaHead() {
  const m = new Sculpt()
  m.ball(shade, [0, -0.03, -0.09], [0.42, 0.42, 0.35])
  m.ball(0xffa374, [0, 0, 0], [0.384, 0.364, 0.354])
  m.ball(shade, [0, -0.24, 0.14], [0.421, 0.385, 0.31], 0, 16)
  for (const s of sides) {
    // Cheek, sideburn, fierce eyes and swept-back brows.
    m.ball(0xee6356, [s * 0.212, -0.052, 0.25], [0.126, 0.084, 0.085], s * 0.2)
    m.ball(0xff9569, [s * 0.366, 0.001, -0.01], [0.063, 0.085, 0.073])
    m.tuft(white, [
      [s * 0.33, 0.2, 0.085, 0.086],
      [s * 0.322, -0.05, 0.146, 0.069],
      [s * 0.426, -0.185, 0.11, 0.071],
      [s * 0.501, -0.15, 0.061, 0],
    ])
    m.ball(leather, [s * 0.145, 0.054, 0.31], [0.127, 0.099, 0.053], s * 0.23)
    m.ball(white, [s * 0.145, 0.047, 0.327], [0.103, 0.078, 0.051], s * 0.23)
    m.ball(0x066481, [s * 0.125, 0.044, 0.354], [0.06, 0.069, 0.043])
    m.ball(coal, [s * 0.12, 0.043, 0.368], [0.042, 0.054, 0.035])
    m.ball(white, [s * 0.12 - 0.012, 0.074, 0.399], [0.018, 0.018, 0.012], 0, 8)
    m.tuft(white, [
      [s * 0.012, 0.046, 0.356, 0.025],
      [s * 0.095, 0.114, 0.371, 0.067],
      [s * 0.247, 0.165, 0.309, 0.064],
      [s * 0.355, 0.205, 0.204, 0.002],
    ])
    // Overlapping locks form the beard's scalloped edge.
    for (let i = 0; i < 3; i++) {
      const x = s * (0.106 + i * 0.098),
        z = 0.34 - i * 0.07
      m.tuft(i === 1 ? 0xeaf1ff : white, [
        [x, -0.192, z, 0.102],
        [x * 1.13, -0.35 + i * 0.049, z + 0.073, 0.133],
        [x * 1.18, -0.495 + i * 0.08, z + 0.056, 0.085],
        [x * 1.46, -0.584 + i * 0.11, z - 0.017, 0],
      ])
    }
  }
  m.tuft(white, [
    [0, -0.32, 0.366, 0.132],
    [0, -0.555, 0.386, 0.129],
    [-0.086, -0.677, 0.422, 0.062],
    [-0.133, -0.71, 0.503, 0],
  ])
  m.ball(leather, [0, -0.209, 0.46], [0.143, 0.08, 0.03], -0.14)
  m.ball(ivory, [0, -0.186, 0.48], [0.125, 0.058, 0.025], -0.14)
  for (const s of sides) {
    m.tuft(0xfff4d6, [
      [s * 0.024, -0.095, 0.395, 0.065],
      [s * 0.153, -0.127, 0.439, 0.099],
      [s * 0.34, -0.178, 0.359, 0.088],
      [s * 0.463, -0.139, 0.323, 0.043],
      [s * 0.53, -0.045, 0.29, 0],
    ])
  }
  m.ball(0xfb6159, [0, -0.027, 0.442], [0.128, 0.094, 0.104])
  m.ball(0xffba8a, [-0.031, -0.003, 0.535], [0.041, 0.026, 0.009], 0, 8)
  // Floppy velvet cap with a doubled-over tip and a fur pompon.
  m.tuft(
    red,
    [
      [0, 0.201, -0.025, 0.394],
      [0, 0.367, -0.016, 0.337],
      [-0.092, 0.485, -0.057, 0.221],
      [-0.341, 0.53, -0.088, 0.126],
      [-0.518, 0.492, -0.127, 0.079],
      [-0.63, 0.337, -0.154, 0.031],
    ],
    22,
    16,
  )
  m.ball(white, [-0.636, 0.29, -0.154], [0.129, 0.127, 0.126])
  m.ring(white, [0, 0.246, 0], 0.34, 0.076, [1, 0.96, 1], [PI / 2, 0, 0])
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    m.ball(white, [0.343 * sin(a), 0.249 + 0.019 * sin(a), 0.33 * cos(a)], [0.112, 0.105, 0.1], 0, 10)
  }
  // Holly sprig on the nearer temple.
  m.ball(fir, [-0.323, 0.359, 0.258], [0.052, 0.126, 0.036], 0.38)
  m.ball(fir, [-0.385, 0.313, 0.227], [0.046, 0.113, 0.045], 1.39)
  for (const s of sides)
    m.ball(red, [-0.31 + 0.038 * s, 0.274, 0.312 - 0.017 * s], [0.043, 0.045, 0.046], 0, 8)
  m.ball(gold, [-0.319, 0.319, 0.33], [0.036, 0.035, 0.036], 0, 8)
  return m
}

function krampusHead() {
  const m = new Sculpt()
  m.ball(mane, [0, -0.017, -0.116], [0.488, 0.459, 0.433])
  m.ball(fur, [0, 0, 0], [0.381, 0.362, 0.357])
  m.ball(0xb65a9d, [0, -0.115, 0.19], [0.297, 0.228, 0.251])
  m.tuft(dark, [
    [0, -0.268, 0.248, 0.18],
    [0, -0.415, 0.31, 0.113],
    [0, -0.51, 0.363, 0.039],
    [0, -0.55, 0.425, 0],
  ])
  // A crescent grin, broken up by individually sculpted fangs.
  m.ball(coal, [0, -0.168, 0.335], [0.294, 0.127, 0.15])
  for (const s of sides) {
    for (const i of [0, 1, 2]) {
      const x = 0.043 + 0.068 * i,
        z = 0.486 - i * i * 0.008
      m.tuft(ivory, [
        [s * x, -0.095, z - 0.024, 0.039],
        [s * x, -0.131, z, 0.03],
        [s * (x - 0.016), -0.18 - i * 0.009, z + 0.008, 0],
      ])
    }
    m.tuft(ivory, [
      [s * 0.194, -0.229, 0.34, 0.045],
      [s * 0.223, -0.17, 0.424, 0.044],
      [s * 0.259, -0.076, 0.447, 0],
    ])
    m.tuft(fur, [
      [s * 0.31, 0.025, -0.05, 0.135],
      [s * 0.512, 0.102, -0.067, 0.093],
      [s * 0.713, 0.225, -0.129, 0],
    ])
    m.tuft(0xec5272, [
      [s * 0.365, 0.018, 0.022, 0.055],
      [s * 0.502, 0.087, 0.02, 0.042],
      [s * 0.646, 0.173, -0.074, 0],
    ])
    m.ring(gold, [s * 0.534, -0.013, -0.005], 0.072, 0.017, [0.89, 1.14, 1], [0, s * 0.35, 0])
    for (let i = 0; i < 3; i++) {
      m.tuft(i === 1 ? fur : mane, [
        [s * 0.311, -0.025 - i * 0.094, 0.111 - i * 0.094, 0.137],
        [s * 0.415, -0.116 - i * 0.104, 0.131 - i * 0.117, 0.106],
        [s * (0.584 - i * 0.04), -0.149 - i * 0.141, 0.028 - i * 0.117, 0],
      ])
    }
    m.ball(coal, [s * 0.156, 0.054, 0.313], [0.18, 0.109, 0.071], s * 0.381)
    m.ball(flame, [s * 0.153, 0.043, 0.345], [0.142, 0.078, 0.058], s * 0.381)
    m.ball(0xffc000, [s * 0.15, 0.036, 0.36], [0.125, 0.055, 0.06], s * 0.381)
    m.ball(glint, [s * 0.134, 0.033, 0.381], [0.088, 0.036, 0.05], s * 0.381)
    m.tuft(0x401151, [
      [s * 0.003, 0.056, 0.35, 0.031],
      [s * 0.114, 0.097, 0.37, 0.062],
      [s * 0.28, 0.19, 0.276, 0.079],
      [s * 0.414, 0.23, 0.12, 0.005],
    ])
    m.tuft(flame, [
      [s * 0.152, -0.066, 0.373, 0.014],
      [s * 0.25, -0.04, 0.347, 0.02],
      [s * 0.351, 0.004, 0.18, 0.001],
    ])
    // Curving ram horns with ridged brass inlay and hot tips.
    const horn = (t: number) => {
      if (t > 0.9) return gold
      if (t > 0.76) return flame
      if (t < 0.14) return t < 0.061 ? brass : gold
      return (t * 8) % 1 < 0.35 ? 0xf19537 : 0x621934
    }
    m.tuft(
      horn,
      [
        [s * 0.193, 0.232, -0.042, 0.162],
        [s * 0.386, 0.352, -0.087, 0.168],
        [s * 0.566, 0.54, -0.087, 0.115],
        [s * 0.564, 0.725, -0.034, 0.064],
        [s * 0.473, 0.839, 0.061, 0],
      ],
      38,
      12,
    )
  }
  m.ball(0xc54e91, [0, -0.047, 0.384], [0.184, 0.084, 0.115])
  m.ball(coal, [0, -0.044, 0.455], [0.112, 0.067, 0.08])
  m.ball(0xd14e8a, [-0.022, -0.019, 0.525], [0.046, 0.018, 0.012], 0, 8)
  m.ring(gold, [0, -0.126, 0.512], 0.067, 0.02)
  for (const i of [-1, 0, 1]) {
    m.tuft(i ? fur : 0xbd60d2, [
      [i * 0.108, 0.231, 0.084, 0.143],
      [i * 0.127, 0.386, -0.057, 0.131],
      [i * 0.158, 0.45, -0.327, 0.084],
      [i * 0.187, 0.439, -0.554, 0],
    ])
  }
  return m
}

function torso(santa: boolean) {
  const m = new Sculpt()
  m.ball(santa ? wine : mane, [0, 0.093, 0], [0.454, 0.297, 0.365])
  m.ball(santa ? red : fur, [0, 0.364, 0], [0.505, 0.466, 0.4], 0, 16)
  if (santa) {
    m.ring(white, [0, -0.008, 0.004], 0.396, 0.07, [1, 0.842, 1.29], [PI / 2, 0, 0])
    m.band(white, [0, 0.315, 0.386], [0.065, 0.521, 0.029])
    // Braided coat piping and snow-white lapels over the shoulders.
    for (const s of sides) {
      m.tuft(gold, [
        [s * 0.203, 0.213, 0.36, 0.013],
        [s * 0.23, 0.376, 0.354, 0.017],
        [s * 0.38, 0.581, 0.219, 0.012],
      ])
      m.ball(brass, [s * 0.214, 0.336, 0.365], [0.049, 0.05, 0.033])
      m.ball(glint, [s * 0.214, 0.351, 0.384], [0.036, 0.035, 0.023])
      m.tuft(white, [
        [s * 0.046, 0.443, 0.381, 0.022],
        [s * 0.165, 0.522, 0.325, 0.071],
        [s * 0.32, 0.631, 0.293, 0.086],
        [s * 0.45, 0.667, 0.039, 0.096],
        [s * 0.337, 0.644, -0.248, 0.086],
        [s * 0.124, 0.567, -0.358, 0.065],
      ])
    }
  } else {
    m.ball(mane, [0, 0.513, 0.003], [0.59, 0.326, 0.382])
    for (const s of sides) {
      for (const i of [0, 1]) {
        m.tuft(i ? fur : mane, [
          [s * 0.372, 0.569, 0.041 - i * 0.153, 0.167],
          [s * 0.561, 0.582 - i * 0.094, 0.064 - i * 0.17, 0.134],
          [s * 0.79, 0.694 - i * 0.111, 0.04 - i * 0.198, 0],
        ])
        m.tuft(fur, [
          [s * 0.232, 0.497, 0.208, 0.133],
          [s * 0.364, 0.344 - i * 0.119, 0.177, 0.099],
          [s * 0.522, 0.268 - i * 0.149, 0.133, 0],
        ])
      }
    }
    // A broken chain and great brass bell hang from the ruff.
    for (let i = -5; i <= 5; i++) {
      m.ring(
        i % 2 ? gold : brass,
        [i * 0.087, 0.324 + i * i * 0.011, 0.408 - i * i * 0.0063],
        0.059,
        0.019,
        [1.22, 1, 1],
        [i % 2 ? 0.318 : 0.986, 0, 0.205 * i],
      )
    }
    m.ball(brass, [0, 0.274, 0.48], [0.138, 0.138, 0.134])
    m.band(gold, [0, 0.214, 0.48], [0.165, 0.15, 0.16], 0.876)
    m.ring(glint, [0, 0.151, 0.48], 0.15, 0.021, [1, 1, 1], [PI / 2, 0, 0])
    m.ball(iron, [0, 0.13, 0.48], [0.067, 0.071, 0.064])
  }
  m.band(leather, [0, 0.147, 0], [0.495, 0.163, 0.413], 1.024)
  for (const s of sides) {
    m.band(santa ? gold : steel, [0, 0.145 + s * 0.078, 0], [0.505, 0.014, 0.42])
    for (let i = 0; i < 3; i++) {
      const a = s * (0.588 + i * 0.531)
      m.ball(santa ? gold : steel, [0.503 * sin(a), 0.15, 0.424 * cos(a)], [0.033, 0.034, 0.03], 0, 8)
    }
  }
  if (santa) {
    m.band(gold, [0, 0.152, 0.411], [0.185, 0.214, 0.058])
    m.band(leather, [0, 0.152, 0.435], [0.114, 0.119, 0.05])
    m.ball(gold, [0.08, 0.152, 0.464], [0.1, 0.023, 0.024])
  }
  return m
}

function arms(santa: boolean, side: number) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    fist = new Sculpt()
  upper.ball(santa ? red : mane, [0, 0.42, 0], [0.209, 0.989, 0.226])
  lower.ball(santa ? red : fur, [0, 0.462, 0], [0.198, 0.787, 0.196])
  lower.band(santa ? white : iron, [0, 0.67, 0], [0.21, 0.412, 0.204], 1.043)
  for (const s of sides) lower.band(santa ? gold : brass, [0, 0.67 + s * 0.205, 0], [0.228, 0.095, 0.22])
  if (santa) {
    upper.band(wine, [0, 0.416, 0], [0.216, 0.174, 0.236])
    for (const s of sides) upper.band(gold, [0, 0.416 + s * 0.084, 0], [0.222, 0.05, 0.239])
    fist.ball(spruce, [0, 0, 0], [0.208, 0.207, 0.199])
    fist.ball(fir, [0.019, 0.033, 0.006], [0.203, 0.198, 0.199])
    fist.ball(spruce, [0.118, 0.015, 0.133], [0.1, 0.111, 0.094])
    for (let i = -1; i <= 1; i++) {
      fist.ball(fir, [i * 0.071, 0.072, 0.115], [0.059, 0.115, 0.073], 0.026 * i, 10)
    }
  } else {
    for (const s of sides) {
      upper.tuft(fur, [
        [0, 0.2, 0.08, 0.128],
        [s * 0.165, 0.212, 0.122, 0.097],
        [s * 0.333, 0.096, 0.125, 0],
      ])
    }
    fist.ball(fur, [0, 0, 0], [0.237, 0.235, 0.222])
    for (let i = -1; i <= 1; i++) {
      fist.ball(mane, [0.111, 0.026, 0.119 * i], [0.153, 0.169, 0.093], -0.1, 10)
      fist.tuft(ivory, [
        [0.198, 0.029, 0.119 * i, 0.053],
        [0.261, -0.01, 0.119 * i, 0.037],
        [0.308, -0.098, 0.116 * i, 0],
      ])
    }
    fist.ball(mane, [0.062, -0.071, 0.162 * side], [0.107, 0.139, 0.089], -0.31)
  }
  return { upper, lower, fist }
}

function legs(santa: boolean) {
  const leg = new Sculpt(),
    foot = new Sculpt()
  leg.ball(santa ? wine : mane, [0, 0.411, 0], [0.204, 0.747, 0.202])
  leg.band(santa ? leather : dark, [0, 0.813, 0], [0.177, 0.456, 0.182], 0.831)
  leg.band(santa ? white : iron, [0, 0.569, 0], [0.213, 0.2, 0.213], 0.956)
  leg.band(gold, [0, 0.679, 0], [0.21, 0.055, 0.21])
  if (santa) {
    foot.ball(leather, [0.092, 0.171, 0], [0.262, 0.154, 0.182])
    foot.band(0x100f24, [0.089, 0.051, 0], [0.275, 0.089, 0.19])
    foot.ball(gold, [0.051, 0.221, 0.164], [0.052, 0.04, 0.022])
  } else {
    for (const s of sides) {
      foot.band(iron, [0.072, 0.128, 0.084 * s], [0.234, 0.251, 0.087], 0.624)
      foot.band(0x8777a7, [0.072, 0.039, 0.084 * s], [0.228, 0.048, 0.09], 0.944)
    }
  }
  return { leg, foot }
}

function peppermint() {
  const m = new Sculpt()
  m.band(leather, [0, 0, 0], [0.076, 0.517, 0.076])
  for (const s of sides) {
    m.band(gold, [0, s * 0.265, 0], [0.098, 0.052, 0.098])
    m.band(glint, [0, s * 0.241, 0], [0.099, 0.014, 0.099])
  }
  m.ball(gold, [0, -0.33, 0], [0.097, 0.085, 0.097])
  m.tuft(
    (t, a) => ((t * 6 + a) % 1 < 0.514 ? red : white),
    [
      [0, 0.27, 0, 0.086],
      [0, 0.936, 0, 0.086],
      [0.065, 1.077, 0, 0.086],
      [0.221, 1.122, 0, 0.086],
      [0.352, 1.067, 0, 0.086],
      [0.41, 0.932, 0, 0.086],
    ],
    56,
    12,
  )
  m.ball(red, [0.41, 0.931, 0], [0.086, 0.088, 0.086])
  return m
}

function chainLink() {
  const m = new Sculpt()
  m.ring(gold, [0, 0, 0], 0.076, 0.026, [1.398, 1, 1])
  return m
}

const up = new THREE.Vector3(0, 1, 0)
const smooth = THREE.MathUtils.smoothstep

function stretch(mesh: THREE.Mesh, start: THREE.Vector3, end: THREE.Vector3, delta: THREE.Vector3) {
  delta.subVectors(end, start)
  mesh.position.copy(start)
  mesh.scale.y = delta.length()
  mesh.quaternion.setFromUnitVectors(up, delta.normalize())
}

/** A joint rig with world-space hands and planted feet. Combat is authoritative:
 * animation samples the current simulation frame, never advancing the move timer. */
export function createFighter(id: FighterId) {
  const santa = id === 'santa'
  const root = new THREE.Group()
  const body = new THREE.Group()
  const material = new THREE.MeshPhongMaterial({
    vertexColors: true,
    specular: 0x251b29,
    shininess: 18,
  })
  root.add(body)
  const chest = torso(santa).finish(body, material)
  const head = (santa ? santaHead() : krampusHead()).finish(body, material)
  const cane = santa ? peppermint().finish(root, material) : null
  let chain: THREE.InstancedMesh | undefined
  if (!santa) {
    chain = new THREE.InstancedMesh(chainLink().bake(), material, 9)
    chain.frustumCulled = false
    root.add(chain)
  }
  const limbs = sides.map((side) => {
    const { upper, lower, fist } = arms(santa, -side)
    const { leg, foot } = legs(santa)
    return {
      side,
      upper: upper.finish(root, material),
      lower: lower.finish(root, material),
      fist: fist.finish(root, material),
      leg: leg.finish(root, material),
      foot: foot.finish(root, material),
    }
  })
  const shoulder = new THREE.Vector3(),
    elbow = new THREE.Vector3(),
    hip = new THREE.Vector3()
  const ankle = new THREE.Vector3(),
    delta = new THREE.Vector3()
  const matrix = new THREE.Matrix4()
  const links = [new THREE.Matrix4().makeRotationX(0.86), new THREE.Matrix4().makeRotationX(-0.38)]

  function update(f: Fighter, time: number, victory: boolean) {
    root.scale.x = f.facing
    const action = victory ? 'idle' : f.action
    const phase = f.frame / max(1, f.duration)
    const running = action === 'run'
    const guard = action === 'block' ? 1 : 0
    const inAir = !f.grounded && !victory
    const bounce = sin(time * (santa ? 4.8 : 6.2))
    const stride = time * (santa ? 14 : 17)
    const swing = running ? sin(stride) : 0
    const falling = action === 'fall' ? 1 : 0
    const hurt = action === 'hurt' ? 1 - smooth(phase, 0.55, 1) : 0
    const evade = action === 'dodge' ? sin(PI * phase) : 0
    const duck = action === 'crouch' ? 1 : evade
    const cheer = victory ? 1 : 0
    material.emissive.setHex(0)
    if (hurt && f.frame < 5) material.emissive.setRGB(1, 0.52, 0.41)
    else if (f.invulnerable > 0)
      material.emissive.setRGB(0.25, 0.52, 0.94).multiplyScalar(0.54 + 0.36 * sin(time * 25))

    // Each attack's anticipation, contact and follow-through match its frame data.
    let wind = 0,
      strike = 0
    if (isAttack(action)) {
      const move = FIGHTERS[id].moves[action]
      const end = move.startup + move.active
      wind =
        smooth(f.frame, -1, move.startup * 0.65) * (1 - smooth(f.frame, move.startup * 0.7, move.startup))
      strike = smooth(f.frame, move.startup * 0.67, move.startup) * (1 - smooth(f.frame, end, f.duration))
    }
    const swingAttack = action === 'light' || action === 'heavy'
    const slam = action === 'heavy' ? strike : 0
    const hit = swingAttack ? strike : 0
    const snare = action === 'grab' ? strike : 0
    const rising = action === 'recovery' ? strike : 0
    const rushing = (santa ? action === 'ultimate' : action === 'special') ? strike : 0
    const toss = santa && action === 'special' ? strike : 0
    const burst = !santa && action === 'ultimate' ? strike : 0
    const dive = running ? 0.2 : 0.51 * rushing + 0.29 * evade
    const squat = 0.25 * duck + 0.101 * guard + 0.092 * wind + 0.12 * slam
    const bob = 0.037 * bounce + 0.078 * Math.abs(swing) + 0.103 * cheer * bounce
    body.position.set(0.162 * strike - 0.064 * wind, 0.64 + bob - squat, 0)
    body.rotation.z = -0.076 - dive - 0.41 * duck - 0.164 * hit + 0.203 * wind + 0.46 * hurt + 0.065 * cheer
    chest.rotation.y = 0.54 - 0.38 * wind + 0.976 * hit + 0.491 * snare - 0.25 * cheer
    head.position.set(santa ? 0.058 : 0.16, (santa ? 1.043 : 0.965) + 0.018 * bounce - 0.088 * guard, 0.058)
    head.rotation.set(
      0.084 * guard + 0.28 * rushing - 0.24 * cheer - 0.23 * hurt,
      0.67 + 0.138 * strike - 0.34 * cheer,
      -0.35 * body.rotation.z + 0.039 * bounce,
    )

    for (const { side, leg, foot, upper, lower, fist } of limbs) {
      const near = side === -1
      const lift = running ? 0.344 * max(0, side * cos(stride)) : 0
      const split = running ? 0.088 + 0.525 * swing : 0.353 + 0.141 * duck + 0.116 * slam
      foot.position.set(
        side * split - 0.246 * rushing - 0.215 * evade,
        lift + (inAir ? (near ? 0.234 - 0.133 * falling : 0.073 + 0.146 * falling) : 0) + 0.1 * rising,
        -0.194 * side,
      )
      foot.rotation.set(0, near ? -0.447 : 0.15, lift * side + (inAir ? (near ? -0.91 : 0.27) : 0))
      hip
        .set(side * 0.211, 0.134, -side * 0.105)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      ankle.copy(foot.position)
      ankle.y += 0.184
      stretch(leg, hip, ankle, delta)

      shoulder
        .set(0.438 * side, 0.549, 0)
        .applyQuaternion(chest.quaternion)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      const hand = fist.position
      if (near) {
        hand.set(
          -0.391 -
            0.21 * wind +
            0.26 * swing +
            1.125 * hit +
            1.1 * snare +
            0.598 * guard -
            0.215 * rushing -
            0.218 * evade,
          0.364 +
            (action === 'heavy' ? 1.052 : 0.478) * wind +
            0.172 * hit -
            0.103 * slam +
            0.074 * snare +
            0.412 * guard +
            0.367 * falling +
            0.228 * hurt +
            0.99 * burst +
            0.847 * cheer,
          0.611 - 0.255 * hit - 0.35 * cheer,
        )
      } else {
        hand.set(
          0.795 -
            0.253 * swing -
            0.115 * wind +
            0.354 * snare +
            0.372 * toss +
            0.303 * rushing -
            0.183 * evade -
            0.119 * rising -
            0.184 * hit -
            0.215 * guard +
            0.113 * burst,
          0.527 +
            0.04 * bounce +
            0.53 * wind +
            0.826 * rising +
            0.308 * toss +
            0.247 * guard +
            0.291 * falling +
            0.41 * hurt +
            0.78 * burst +
            0.73 * cheer +
            0.336 * rushing +
            0.216 * evade,
          -0.098,
        )
      }
      hand.applyQuaternion(body.quaternion).add(body.position)
      elbow.lerpVectors(shoulder, hand, 0.52)
      elbow.x -= (near ? 0.182 : 0.058) * (1 - strike)
      elbow.y -= 0.19 * (1 - strike)
      elbow.z += near ? 0.119 : -0.11
      stretch(upper, shoulder, elbow, delta)
      stretch(lower, elbow, hand, delta)
      fist.rotation.z = near ? -0.128 * hit : 0.326 + rising

      if (!near) continue
      if (cane) {
        const heavy = action === 'heavy'
        cane.position.copy(hand)
        cane.rotation.z =
          0.664 +
          0.066 * bounce +
          (heavy ? -0.528 : 0.376) * wind -
          (heavy ? 2.32 : 1.948) * hit -
          0.285 * cheer
        cane.rotation.y = 0.223 - 0.841 * guard - 0.248 * slam
      }
      if (chain) {
        // Integrate orientations along a fixed-length chain. As the arm
        // lashes out, the links gradually unwind into the move's hitbox.
        const lash = max(hit, snare, burst)
        let x = hand.x,
          y = hand.y
        for (let i = 0; i < chain.count; i++) {
          const t = (i + 1) / chain.count
          const trail = -1.67 - 2.565 * t + 0.156 * sin(4 * time + t) - 0.552 * duck
          const angle = trail * (1 - lash) + (0.381 - 0.579 * slam - 2.27 * burst) * lash
          x += 0.145 * cos(angle)
          y += 0.145 * sin(angle)
          matrix
            .makeRotationZ(angle)
            .multiply(links[i % 2])
            .setPosition(x, y, hand.z - 0.179 * t)
          chain.setMatrixAt(i, matrix)
        }
        chain.instanceMatrix.needsUpdate = true
      }
    }
  }
  return { root, update }
}
