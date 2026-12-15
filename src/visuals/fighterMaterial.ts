import { MeshPhongMaterial } from 'three'

// Use the same lighting for every joint. Keep the highlights in surface
// coordinates so they follow the sculpted locks when the fighter moves.
export function fighterMaterial() {
  const material = new MeshPhongMaterial({
    vertexColors: true,
    specular: 0x49384f,
    shininess: 37,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 brush; varying vec3 vBrush;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBrush=brush;')
    shader.fragmentShader =
      'varying vec3 vBrush;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      // A cool shadow, warm key and a thin opposing rim echo the painted portraits.
      float facing = clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
      float edge = pow(1.0 - facing, 3.);
      float key = dot(normal, vec3(.21, .76, .61));
      float sheen = smoothstep(.46, .69, key);
      float brass = step(.41,vColor.r) * step(.18,vColor.g) * (1. - step(.11,vColor.b));
      float crystal = step(.6,vColor.g) * step(.68,vColor.b) * (1.-step(.24,vColor.r));
      outgoingLight *= mix(vec3(.70,.71,.93),vec3(1.08,1.02,1.08),smoothstep(.04,.49,key));
      outgoingLight += vColor.rgb * vec3(.085,.08,.13) * sheen;
      vec3 rim = mix(vec3(.16,.59,1.0),vec3(1.,.43,.24),smoothstep(.15,.88,normal.x));
      outgoingLight += rim * edge * (.53 + .41 * normal.y);
      outgoingLight += brass * vec3(1.03,.58,.16) * pow(max(0.,1.-abs(normal.y-.38)),11.);
      outgoingLight += crystal * vec3(.02,.54,.97) * (.63+.35*key);
      // Taper strokes along each spline. Fade to a smooth mass when subpixel.
      float strand = dot(vBrush.yz, vBrush.yz);
      float angle = atan(vBrush.z, vBrush.y + .0001);
      float wave = angle * 11. + sin(vBrush.x * 5. + angle * 3.) * 1.1;
      float mask = smoothstep(.35,.7,strand) * (1.-smoothstep(.7,2.7,fwidth(wave)));
      float fiber = .13*sin(wave) + .14*cos(wave * 2. + 3. * vBrush.x);
      outgoingLight *= 1. + mask * (fiber + .08 * smoothstep(.55,.98,vBrush.x));
      #include <opaque_fragment>
    `,
      )
  }
  return material
}
