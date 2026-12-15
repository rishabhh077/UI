import * as THREE from 'three'
import { clothTextures, glowTexture, hoodTextures, jawTexture, maskTexture } from './textures'
import {
  boneMaterial,
  clothMaterial,
  eyeMaterial,
  eyeUniforms,
  goldMaterial,
  porcelainMaterial,
} from './materials'

/**
 * Vesper, the site's resident Shinigami: an original hooded wraith with a cracked
 * porcelain mask. Built procedurally as a jointed hierarchy, so every part
 * (head, jaw, brows, lids, eyeballs, arms, wrists, 28 finger joints, pendant)
 * is a real transform the controller can drive.
 *
 * Local units: about 4 tall, origin near the chest, +Z toward the viewer.
 */

export const VESPER_HEIGHT = 4.05
export const VESPER_WIDTH = 2.3
export const VESPER_CENTER_Y = 0.0

export type Finger = { joints: THREE.Group[]; baseSpread: number }
export type Arm = {
  shoulder: THREE.Group
  upper: THREE.Group
  fore: THREE.Group
  hand: THREE.Group
  fingers: Finger[]
  side: 1 | -1
}
export type Eye = {
  group: THREE.Group
  ball: THREE.Mesh
  lidTop: THREE.Mesh
  lidBot: THREE.Mesh
  glow: THREE.Sprite
  uniforms: ReturnType<typeof eyeUniforms>
}

export type Vesper = {
  root: THREE.Group
  body: THREE.Group
  neck: THREE.Group
  head: THREE.Group
  face: THREE.Group
  jaw: THREE.Group
  ember: THREE.Sprite
  brows: [THREE.Group, THREE.Group]
  eyes: [Eye, Eye]
  arms: [Arm, Arm]
  pendant: THREE.Group
  sand: THREE.MeshStandardMaterial
  eyeLight: THREE.PointLight
  embers: THREE.Points
  emberData: Float32Array
  hitMeshes: THREE.Object3D[]
  dispose: () => void
}

function lathe(points: [number, number][], segments: number, samples = 36) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.LatheGeometry(curve.getSpacedPoints(samples), segments)
  // A top-to-bottom profile winds the faces inward; mirror so front faces point out
  // (the crimson lining belongs on the inside).
  g.scale(-1, 1, 1)
  g.computeVertexNormals()
  return g
}

function bentPlane(w: number, h: number, sx: number, sy: number, bend: (x: number, y: number) => number) {
  const g = new THREE.PlaneGeometry(w, h, sx, sy)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, bend(p.getX(i), p.getY(i)))
  g.computeVertexNormals()
  return g
}

const maskBend = (x: number, y: number) => {
  const nose = 0.032 * Math.exp(-((x / 0.034) ** 2)) * THREE.MathUtils.smoothstep(y, -0.16, -0.06) * (1 - THREE.MathUtils.smoothstep(y, 0.0, 0.05))
  const brow = 0.012 * Math.exp(-(((y - 0.07) / 0.03) ** 2)) * (1 - Math.abs(x) / 0.25)
  const cheek = 0.014 * Math.exp(-(((Math.abs(x) - 0.16) / 0.05) ** 2) - (((y + 0.06) / 0.06) ** 2))
  return -1.4 * x * x - 0.35 * y * y + nose + brow + cheek
}

export function buildVesper(): Vesper {
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x)
    return x
  }
  const hitMeshes: THREE.Object3D[] = []

  const root = new THREE.Group()
  root.name = 'vesper'
  const body = new THREE.Group()
  root.add(body)

  // ---- Cloth: cloak, mantle ----
  const cloakTex = clothTextures(11, 0.7, 30)
  const cloakMat = track(clothMaterial({ ...cloakTex, sway: 1 }))
  const cloakGeo = track(
    lathe([[0.2, 0.98], [0.36, 0.78], [0.45, 0.38], [0.5, -0.12], [0.54, -0.62], [0.5, -1.1], [0.38, -1.55], [0.2, -2.0]], 72, 48),
  )
  const cloak = new THREE.Mesh(cloakGeo, cloakMat)
  cloak.scale.set(1, 1, 0.72)
  body.add(cloak)
  hitMeshes.push(cloak)

  const mantleTex = clothTextures(23, 0.5, 26)
  const mantleMat = track(clothMaterial({ ...mantleTex, sway: 0.45 }))
  const mantle = new THREE.Mesh(
    track(lathe([[0.19, 1.06], [0.33, 0.96], [0.6, 0.78], [0.86, 0.52], [0.98, 0.3]], 72, 28)),
    mantleMat,
  )
  mantle.scale.set(1, 1, 0.78)
  body.add(mantle)
  hitMeshes.push(mantle)

  // ---- Pendant: an hourglass of glowing crimson sand, hanging on a cord ----
  const gold = track(goldMaterial())
  const pendant = new THREE.Group()
  pendant.position.set(0, 0.98, 0.22)
  body.add(pendant)
  const cordCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.1, 0.24), new THREE.Vector3(0, -0.3, 0.36))
  pendant.add(new THREE.Mesh(track(new THREE.TubeGeometry(cordCurve, 16, 0.008, 6)), track(new THREE.MeshStandardMaterial({ color: '#1c1a1f', roughness: 0.7 }))))
  const glass = new THREE.Group()
  glass.position.set(0, -0.37, 0.37)
  pendant.add(glass)
  const glassMat = track(new THREE.MeshPhysicalMaterial({ color: '#d8dde6', roughness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }))
  const sand = track(new THREE.MeshStandardMaterial({ color: '#3b0508', emissive: '#ff2a1a', emissiveIntensity: 1.2, roughness: 0.8 }))
  const coneGeo = track(new THREE.ConeGeometry(0.042, 0.06, 18, 1, true))
  const top = new THREE.Mesh(coneGeo, glassMat)
  top.position.y = 0.032
  top.rotation.x = Math.PI
  const bot = new THREE.Mesh(coneGeo, glassMat)
  bot.position.y = -0.032
  const sandTop = new THREE.Mesh(track(new THREE.ConeGeometry(0.026, 0.03, 14)), sand)
  sandTop.position.y = 0.02
  sandTop.rotation.x = Math.PI
  const sandBot = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.034, 14)), sand)
  sandBot.position.y = -0.045
  const capGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 20))
  const capT = new THREE.Mesh(capGeo, gold)
  capT.position.y = 0.066
  const capB = new THREE.Mesh(capGeo, gold)
  capB.position.y = -0.066
  glass.add(top, bot, sandTop, sandBot, capT, capB)
  const postGeo = track(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6))
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const post = new THREE.Mesh(postGeo, gold)
    post.position.set(Math.cos(a) * 0.046, 0, Math.sin(a) * 0.046)
    glass.add(post)
  }

  // ---- Head ----
  const neck = new THREE.Group()
  neck.position.set(0, 0.98, 0.02)
  body.add(neck)
  const head = new THREE.Group()
  head.position.set(0, 0.29, 0)
  head.scale.setScalar(1.12)
  neck.add(head)

  const hoodTex = hoodTextures()
  const hoodMat = track(clothMaterial({ ...hoodTex, sway: 0.12, lining: '#4a0c17' }))
  const hoodGeo = track(new THREE.SphereGeometry(0.46, 72, 44))
  {
    const p = hoodGeo.attributes.position
    const tip = new THREE.Vector3(0, 0.78, -0.62).normalize()
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.set(p.getX(i), p.getY(i), p.getZ(i))
      const d = v.clone().normalize()
      const k = Math.max(0, d.dot(tip)) ** 7
      v.addScaledVector(tip, k * 0.3)
      // Brim: pull the rim of the face opening forward so it overhangs the mask
      const front = Math.max(0, d.z) ** 3 * (1 - Math.abs(d.y))
      v.z += front * 0.08
      v.x *= 0.95
      v.y *= 1.12
      p.setXYZ(i, v.x, v.y, v.z)
    }
    hoodGeo.computeVertexNormals()
  }
  const hood = new THREE.Mesh(hoodGeo, hoodMat)
  head.add(hood)
  hitMeshes.push(hood)

  const voidMat = track(new THREE.MeshBasicMaterial({ color: '#000000' }))
  const voidMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.36, 32, 24)), voidMat)
  voidMesh.position.set(0, -0.02, -0.12)
  voidMesh.scale.set(0.9, 1.08, 0.9)
  head.add(voidMesh)

  const face = new THREE.Group()
  face.position.set(0, -0.03, 0.27)
  face.rotation.x = -0.06
  head.add(face)

  const maskTex = track(maskTexture())
  const maskMat = track(porcelainMaterial(maskTex))
  const mask = new THREE.Mesh(track(bentPlane(0.5, 0.625, 40, 50, maskBend)), maskMat)
  face.add(mask)
  hitMeshes.push(mask)

  // Hinged jaw
  const jaw = new THREE.Group()
  jaw.position.set(0, -0.26, -0.16)
  face.add(jaw)
  const jawTex = track(jawTexture())
  const jawMat = track(porcelainMaterial(jawTex))
  const jawMesh = new THREE.Mesh(track(bentPlane(0.5, 0.25, 32, 12, (x) => -1.4 * x * x)), jawMat)
  jawMesh.position.set(0, -0.121, 0.13)
  jaw.add(jawMesh)
  hitMeshes.push(jawMesh)

  const glowMap = track(glowTexture())
  const ember = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: glowMap, color: '#ff3020', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })),
  )
  ember.position.set(0, -0.3, -0.06)
  ember.scale.set(0.3, 0.16, 1)
  face.add(ember)

  // Brows: carved ridges that pivot at their inner end
  const browMat = track(new THREE.MeshStandardMaterial({ color: '#241c1e', roughness: 0.6 }))
  const brows: THREE.Group[] = []
  for (const s of [-1, 1] as const) {
    const g = new THREE.Group()
    const ix = s * 0.03
    const iy = 0.062
    g.position.set(ix, iy, maskBend(ix, iy) + 0.008)
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 8; i++) {
      const t = i / 8
      const x = s * t * 0.115
      const y = Math.sin(t * Math.PI) * 0.012 + t * 0.018
      pts.push(new THREE.Vector3(x, y, maskBend(ix + x, iy + y) - maskBend(ix, iy)))
    }
    const tube = new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0065, 6)), browMat)
    g.add(tube)
    face.add(g)
    brows.push(g)
  }

  // Eyes, set just behind the mask's almond holes
  const lidMat = track(new THREE.MeshBasicMaterial({ color: '#0a0809', side: THREE.DoubleSide }))
  const lidTopGeo = track(new THREE.SphereGeometry(0.059, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2))
  const lidBotGeo = track(new THREE.SphereGeometry(0.059, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))
  const ballGeo = track(new THREE.SphereGeometry(0.056, 32, 24))
  const eyes: Eye[] = []
  for (const s of [-1, 1] as const) {
    const x = s * 0.084
    const y = 0.021
    const group = new THREE.Group()
    group.position.set(x, y, maskBend(x, y) - 0.062)
    group.rotation.z = s * -0.2
    const uniforms = eyeUniforms()
    const ball = new THREE.Mesh(ballGeo, track(eyeMaterial(uniforms)))
    const lidTop = new THREE.Mesh(lidTopGeo, lidMat)
    const lidBot = new THREE.Mesh(lidBotGeo, lidMat)
    group.add(ball, lidTop, lidBot)
    const glow = new THREE.Sprite(
      track(new THREE.SpriteMaterial({ map: glowMap, color: '#ff1e1e', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })),
    )
    glow.position.set(x, y, maskBend(x, y) + 0.03)
    glow.scale.set(0.34, 0.2, 1)
    glow.renderOrder = 10
    face.add(group, glow)
    eyes.push({ group, ball, lidTop, lidBot, glow, uniforms })
  }

  const eyeLight = new THREE.PointLight('#ff2418', 1.4, 0, 0)
  eyeLight.position.set(0, 0.0, -0.03)
  face.add(eyeLight)

  // ---- Arms ----
  const bone = track(boneMaterial())
  const clawMat = track(new THREE.MeshStandardMaterial({ color: '#2a2320', roughness: 0.4 }))
  const sleeveTex = clothTextures(37, 0.62, 16)
  const sleeveMat = track(clothMaterial({ ...sleeveTex, sway: 0.5 }))
  const upperSleeveGeo = track(lathe([[0.1, 0.06], [0.125, -0.3], [0.13, -0.74]], 28, 16))
  const foreSleeveGeo = track(lathe([[0.112, 0.04], [0.14, -0.3], [0.23, -0.66]], 32, 18))
  const wristGeo = track(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 10))
  const palmGeo = track(new THREE.SphereGeometry(1, 18, 14))
  const segGeos = new Map<number, THREE.BufferGeometry>()
  const segGeo = (len: number, r: number) => {
    const key = Math.round(len * 1000) * 100 + Math.round(r * 1000)
    if (!segGeos.has(key)) segGeos.set(key, track(new THREE.CapsuleGeometry(r, Math.max(0.001, len - r * 2), 4, 8)))
    return segGeos.get(key)!
  }
  const clawGeo = track(new THREE.ConeGeometry(0.0105, 0.05, 8))

  const arms: Arm[] = []
  for (const s of [-1, 1] as const) {
    const shoulder = new THREE.Group()
    shoulder.position.set(s * 0.5, 0.74, 0.02)
    body.add(shoulder)
    const upper = new THREE.Group()
    shoulder.add(upper)
    const us = new THREE.Mesh(upperSleeveGeo, sleeveMat)
    upper.add(us)
    hitMeshes.push(us)
    const fore = new THREE.Group()
    fore.position.y = -0.7
    upper.add(fore)
    const fs = new THREE.Mesh(foreSleeveGeo, sleeveMat)
    fore.add(fs)
    hitMeshes.push(fs)
    const wrist = new THREE.Mesh(wristGeo, bone)
    wrist.position.y = -0.58
    fore.add(wrist)
    const hand = new THREE.Group()
    hand.position.y = -0.64
    fore.add(hand)
    const palm = new THREE.Mesh(palmGeo, bone)
    palm.scale.set(0.058, 0.085, 0.026)
    palm.position.y = -0.07
    hand.add(palm)
    hitMeshes.push(palm)
    const lens = [
      [0.095, 0.08, 0.066],
      [0.12, 0.1, 0.08],
      [0.115, 0.095, 0.076],
      [0.1, 0.082, 0.066],
    ]
    const fingers: Finger[] = []
    const xs = [-0.04, -0.013, 0.013, 0.04]
    const spreads = [0.16, 0.05, -0.05, -0.15]
    for (let f = 0; f < 4; f++) {
      let parent: THREE.Object3D = hand
      const joints: THREE.Group[] = []
      for (let j = 0; j < 3; j++) {
        const jg = new THREE.Group()
        jg.position.set(j === 0 ? xs[f] * s : 0, j === 0 ? -0.145 : -lens[f][j - 1], 0)
        const r = 0.0125 - j * 0.0022
        const seg = new THREE.Mesh(segGeo(lens[f][j], r), bone)
        seg.position.y = -lens[f][j] / 2
        jg.add(seg)
        if (j === 2) {
          const claw = new THREE.Mesh(clawGeo, clawMat)
          claw.position.y = -lens[f][j] - 0.012
          claw.rotation.x = Math.PI
          jg.add(claw)
        }
        parent.add(jg)
        joints.push(jg)
        parent = jg
      }
      fingers.push({ joints, baseSpread: spreads[f] * s })
    }
    // Thumb
    {
      let parent: THREE.Object3D = hand
      const joints: THREE.Group[] = []
      const tl = [0.075, 0.065]
      for (let j = 0; j < 2; j++) {
        const jg = new THREE.Group()
        jg.position.set(j === 0 ? -s * 0.05 : 0, j === 0 ? -0.06 : -tl[0], j === 0 ? 0.012 : 0)
        const seg = new THREE.Mesh(segGeo(tl[j], 0.012), bone)
        seg.position.y = -tl[j] / 2
        jg.add(seg)
        if (j === 1) {
          const claw = new THREE.Mesh(clawGeo, clawMat)
          claw.position.y = -tl[j] - 0.01
          claw.rotation.x = Math.PI
          jg.add(claw)
        }
        parent.add(jg)
        joints.push(jg)
        parent = jg
      }
      fingers.push({ joints, baseSpread: -s * 0.55 })
    }
    arms.push({ shoulder, upper, fore, hand, fingers, side: s })
  }

  // ---- Embers drifting up around the hem ----
  const N = 46
  const emberData = new Float32Array(N * 4) // x, y, z, life
  const pos = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    emberData[i * 4] = (Math.random() - 0.5) * 1.6
    emberData[i * 4 + 1] = -2 + Math.random() * 3.6
    emberData[i * 4 + 2] = (Math.random() - 0.5) * 0.9
    emberData[i * 4 + 3] = Math.random()
  }
  const emberGeo = track(new THREE.BufferGeometry())
  emberGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const embers = new THREE.Points(
    emberGeo,
    track(new THREE.PointsMaterial({ map: glowMap, color: '#ff4a2a', size: 0.05, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })),
  )
  embers.frustumCulled = false
  root.add(embers)

  return {
    root,
    body,
    neck,
    head,
    face,
    jaw,
    ember,
    brows: brows as [THREE.Group, THREE.Group],
    eyes: eyes as [Eye, Eye],
    arms: arms as [Arm, Arm],
    pendant,
    sand,
    eyeLight,
    embers,
    emberData,
    hitMeshes,
    dispose: () => {
      for (const d of disposables) d.dispose()
      for (const t of [cloakTex, mantleTex, hoodTex, sleeveTex]) {
        t.map.dispose()
        t.alphaMap.dispose()
      }
    },
  }
}
