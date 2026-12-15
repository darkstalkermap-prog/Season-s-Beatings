import * as T from 'three'

type Clock = { value: number }
const vertexShader = `
  varying vec3 tint;
  varying vec3 world;
  void main() {
    tint = color;
    // Keep the light pools and lava in the unscaled space of the masonry.
    world = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

// All of the blacksmith's fires share one clock. Use inexpensive local pools
// of light instead of a shadow-casting point light per brazier.
export function ironwork(clock: Clock) {
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { clock },
    vertexShader,
    fragmentShader: `
      varying vec3 tint;
      varying vec3 world;
      uniform float clock;
      float pool(vec2 p) { return 1.0 / (1.0 + dot(p, p)); }
      void main(){
        vec2 p = vec2(abs(world.x), world.y);
        float flicker = .94 + .04 * sin(clock * 6.) + .02 * sin(clock * 11.3);
        vec3 ink = tint;
        if (world.z < -2.6) {
          float torch = pool((p - vec2(6., .95)) * vec2(.83,.64));
          float fire = pool((p - vec2(0., .2)) * vec2(.33,.7))
            + pool((p - vec2(11.8,-.8)) * vec2(.47,.58));
          float edge = pool((p - vec2(5.1, 2.)) * vec2(2.1, .21));
          float reflection = flicker * (.48 * fire + .82 * torch + .51 * edge);
          float ceiling = 1. - smoothstep(6., 19., p.y);
          float fade = (.32 + .68 * ceiling) * (1. - smoothstep(17.,36.,p.x));
          float veil = smoothstep(3.,12.,-world.z);
          vec3 ambient = vec3(.54,.37,.67) * (1.0 - veil*.54);
          vec3 rose = vec3(1.,.19,.034);
          ink = (ink * (ambient + reflection * rose * 2.7) + rose * reflection * .09) * fade;
          ink += vec3(.021,.006,.048) * (.21 + veil) * fade + vec3(.006,.002,.016);
        } else {
          float rim = pool((p - vec2(12.35,-.18)) * vec2(1.,1.5));
          ink *= vec3(1.,.91,1.09);
          if (world.y < -.08) {
            float light = pool(vec2(world.y+1.,0.) * 2.9);
            ink *= vec3(.6,.51,.7) + vec3(1.,.26,.08) * light;
            ink += vec3(.044,.008,.017) * light;
          }
          if (abs(world.y) < .01) {
            float edge = smoothstep(.6,1.15,world.z);
            float inlay = abs(abs(world.z+.34) - 1.28);
            ink *= .74 + .24 * smoothstep(-1.7,.6,world.z);
            ink *= .56 + .44 * smoothstep(.018,.042,inlay);
            ink += vec3(.081,.042,.065) * smoothstep(.17,.19,inlay);
            ink += vec3(.04,.02,.09) + vec3(.21,.14,.26) * edge;
          }
          ink += vec3(.21,.06,.014) * rim;
          ink *= .24 + .76 * smoothstep(-6.8,-1.4,world.y);
        }
        gl_FragColor = vec4(ink,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

// The grate, descending streams and pool use distinct surface coordinates
// in one batch. Broad streaks read even at low render resolution.
export function molten(clock: Clock) {
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { clock },
    vertexShader,
    fragmentShader: `
      varying vec3 world;
      uniform float clock;
      void main() {
        float x = abs(world.x);
        float y = world.y;
        bool waterfall = abs(x - 5.1) < .73 && y > -5.19;
        vec2 p = vec2(x,y);
        if (y < -5.19) p = vec2(world.x, world.z * 1.55 + 2.*y);
        if (waterfall) p = vec2(x * 3., -y*.3);
        float wave = sin(p.x * 5.1 + 1.1*sin(3.2*p.y - clock) - clock)
          + .58*sin(p.y*4.8+sin(p.x*6.1)+clock*1.8)
          + .24*sin(p.x*14.+p.y*6.+clock*2.1);
        float heat = smoothstep(-1.8,2.,wave);
        vec3 c;
        if (y < -5.19 || waterfall) {
          c = mix(vec3(.18,.006,.016), vec3(.92,.078,.007),heat);
          c += vec3(.35,.29,.03) * smoothstep(.74,1.,heat);
          if (waterfall) c *= .58;
          else {
            c *= .58 * smoothstep(-12.,-4.,y);
            c += vec3(.056,.004,.026);
          }
        } else {
          float blaze = smoothstep(-.8,3.8,1.35-y+.41*wave);
          c = mix(vec3(.19,.02,.075),vec3(.99,.135,.017),blaze);
          c += vec3(.08,.044,.018)*heat;
          c *= x > 8. ? .53:.71;
        }
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

export function torchFire(clock: Clock) {
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { clock },
    vertexShader: `
      uniform float clock;
      varying vec3 flame;
      void main() {
        vec3 p = position;
        float h = max(0.,p.y-.3);
        p.x += .135 * h * sin(p.x * 3. - h*3.4 + clock*5.);
        p.y += h * .115 * cos(h*2.4 + p.x*4.2 + clock*7.);
        flame = mix(color,vec3(1.,.072,.006),smoothstep(.15,1.7,h)) * .71;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: `
      varying vec3 flame;
      void main(){
        gl_FragColor = vec4(flame,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

/** No particle allocations or CPU buffer uploads per frame. */
export function sparks(clock: Clock) {
  const count = 310
  const seeds = new Float32Array(count * 3)
  let seed = 921
  for (let i = 0; i < seeds.length; i++) {
    seed = (seed * 16807) % 2147483647
    seeds[i] = seed / 2147483647
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const material = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying float fade;
      void main() {
        float seed = fract(sin(position.z*71.) * 316.53);
        float age = fract(position.y + clock * (.057 + seed * .093));
        float x = (position.x-.5)*36. + .52*sin(age*8.+seed*31.);
        vec3 p = vec3(x, -5.2 + age*14., -2.7-seed*4.);
        fade = (1.-age*age)*(.54+.33*sin(56.*age+seed));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = clamp((59.+seed*123.) / gl_Position.w,1.,6.);
      }
    `,
    fragmentShader: `
      varying float fade;
      void main() {
        float d = dot(abs(gl_PointCoord-.5),vec2(3.,2.));
        gl_FragColor = vec4(1.,.46,.045,fade*(1.-smoothstep(.45,1.,d)));
        #include <colorspace_fragment>
      }
    `,
  })
  const cloud = new T.Points(geometry, material)
  cloud.frustumCulled = false
  return cloud
}
