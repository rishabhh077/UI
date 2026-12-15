import * as THREE from 'three'

/** Shared by every cloth piece so one write per frame animates them all. */
export const clothUniforms = {
  uTime: { value: 0 },
  uWind: { value: new THREE.Vector3() },
  uFlutter: { value: 1 },
  uRim: { value: 1 },
}

type ClothOpts = {
  map: THREE.Texture
  alphaMap: THREE.Texture
  lining?: string
  rim?: string
  /** how strongly this piece responds to wind (sleeves less than the hem) */
  sway?: number
}

/**
 * Standard PBR cloth with three additions injected into Three's shader:
 * - vertex flutter and wind, weighted by uv.y (0 at the collar, 1 at the hem)
 * - a fresnel rim so the ink-black cloth reads against a near-black page
 * - a crimson lining on back faces
 */
export function clothMaterial({ map, alphaMap, lining = '#5a0f1c', rim = '#8f97a6', sway = 1 }: ClothOpts) {
  const mat = new THREE.MeshStandardMaterial({
    map,
    alphaMap,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
    color: '#ffffff',
    envMapIntensity: 0.15,
  })
  const liningColor = new THREE.Color(lining)
  const rimColor = new THREE.Color(rim)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = clothUniforms.uTime
    shader.uniforms.uWind = clothUniforms.uWind
    shader.uniforms.uFlutter = clothUniforms.uFlutter
    shader.uniforms.uRim = clothUniforms.uRim
    shader.uniforms.uSway = { value: sway }
    shader.uniforms.uLining = { value: liningColor }
    shader.uniforms.uRimColor = { value: rimColor }
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime; uniform vec3 uWind; uniform float uFlutter; uniform float uSway;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float cw = pow(clamp(uv.y, 0.0, 1.0), 1.6) * uSway;
        float ang = uv.x * 6.2831853;
        transformed.x += (sin(uTime * 1.7 + uv.y * 7.0 + ang * 3.0) * 0.045 * uFlutter + uWind.x) * cw;
        transformed.z += (cos(uTime * 1.25 + uv.y * 5.0 + ang * 2.0) * 0.045 * uFlutter + uWind.z) * cw;
        transformed.y += uWind.y * cw + sin(uTime * 2.1 + ang * 5.0) * 0.015 * uFlutter * cw;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uLining; uniform vec3 uRimColor; uniform float uRim;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (!gl_FrontFacing) diffuseColor.rgb = uLining * (0.55 + 0.45 * diffuseColor.r * 4.0);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float fres = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
        totalEmissiveRadiance += (gl_FrontFacing ? uRimColor * 0.45 : uLining * 1.2) * fres * uRim;`,
      )
  }
  return mat
}

export const eyeUniforms = () => ({
  uGlow: { value: 1 },
  uFlare: { value: 0 },
  uPupil: { value: 1 },
})

/**
 * An eyeball looking down +Z. Two states mixed by uGlow:
 *   1 → supernatural red: emissive orb, white-hot slit
 *   0 → normal eye: ivory sclera, gold iris, black slit pupil, simple shading
 */
export function eyeMaterial(uniforms: ReturnType<typeof eyeUniforms>) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vViewN;
      void main() {
        vN = normalize(position);
        vViewN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uGlow;
      uniform float uFlare;
      uniform float uPupil;
      varying vec3 vN;
      varying vec3 vViewN;
      void main() {
        vec3 n = normalize(vN);
        float r = length(n.xy) * step(0.0, n.z) + step(n.z, 0.0) * 2.0;
        float iris = 1.0 - smoothstep(0.5, 0.56, r);
        float limbal = smoothstep(0.38, 0.55, r) * iris;
        // Vertical slit pupil, wider when dilated
        float w = 0.085 * uPupil * (1.0 - pow(clamp(abs(n.y) / (0.46 * min(uPupil, 1.2)), 0.0, 1.0), 2.0));
        float pupil = (1.0 - smoothstep(w * 0.7, w, abs(n.x))) * step(abs(n.y), 0.46 * min(uPupil, 1.2)) * iris;
        float shade = 0.55 + 0.45 * clamp(vViewN.z, 0.0, 1.0);

        vec3 sclera = vec3(0.86, 0.83, 0.76) * shade;
        vec3 irisCol = mix(vec3(0.95, 0.74, 0.24), vec3(0.55, 0.36, 0.08), limbal) * shade;
        vec3 normal = mix(sclera, irisCol, iris);
        normal = mix(normal, vec3(0.03, 0.02, 0.02), pupil);

        vec3 glowSclera = vec3(0.32, 0.0, 0.03);
        vec3 glowIris = mix(vec3(1.0, 0.08, 0.04), vec3(0.6, 0.0, 0.02), limbal);
        vec3 glow = mix(glowSclera, glowIris, iris);
        glow = mix(glow, vec3(1.0, 0.72, 0.6), pupil);
        glow *= 1.3 + uFlare;

        // Colours are authored in display space, so no colour-space conversion here.
        gl_FragColor = vec4(mix(normal, glow, uGlow), 1.0);
      }
    `,
  })
}

export function boneMaterial() {
  return new THREE.MeshStandardMaterial({ color: '#d9d2c3', roughness: 0.55, metalness: 0.0 })
}

export function porcelainMaterial(map: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({
    map,
    alphaTest: 0.5,
    transparent: false,
    side: THREE.DoubleSide,
    roughness: 0.38,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    color: '#ffffff',
  })
}

export function goldMaterial() {
  return new THREE.MeshStandardMaterial({ color: '#c9a45c', roughness: 0.3, metalness: 1.0 })
}
