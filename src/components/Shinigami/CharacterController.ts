import * as THREE from 'three'
import { bus } from '../../lib/shinigamiBus'
import { slots, type Slot } from '../../lib/slots'
import { CharacterAnimations, neutral, type Expression } from './CharacterAnimations'
import { EyeController } from './EyeController'
import { clothUniforms } from './materials'
import { clamp, damp, Spring } from './math'
import { VESPER_CENTER_Y, VESPER_HEIGHT, VESPER_WIDTH, type Vesper } from './Vesper'

const IDLE_AFTER = 3.5 // seconds without input before idle behaviours begin
const v3 = new THREE.Vector3()
const ndc = new THREE.Vector2()

function rubber(d: number, limit: number) {
  const a = Math.abs(d)
  return Math.sign(d) * limit * (1 - 1 / ((a / limit) * 0.7 + 1))
}

/**
 * Drives Vesper every frame from the shared interaction bus. Priority order:
 * drag > reactions (clicks on him, contact hover) > visitor tracking > idle.
 */
export class CharacterController {
  private anim = new CharacterAnimations()
  private eyes = new EyeController()
  private raycaster = new THREE.Raycaster()

  // placement (world px, origin at viewport centre)
  private pos = new THREE.Vector2(0, -2000)
  private vel = new THREE.Vector2()
  private prevVel = new THREE.Vector2()
  private scale = 1
  private slot: Slot | null = null
  private switchedAt = -10
  private placed = false
  private dragX = new Spring(0, 90, 9)
  private dragY = new Spring(0, 90, 9)
  private dragLean = new Spring(0, 60, 9)

  // head / body springs give natural overshoot on fast motion
  private headYaw = new Spring(0, 70, 11)
  private headPitch = new Spring(0, 70, 11)
  private bodyYaw = new Spring(0, 30, 8)
  private armSwing = [new Spring(0, 26, 3.2), new Spring(0, 26, 3.2)]
  private foreSwing = [new Spring(0, 34, 3.6), new Spring(0, 34, 3.6)]
  private armFwd = [new Spring(0, 24, 3.4), new Spring(0, 24, 3.4)]
  private pendZ = new Spring(0, 22, 1.8)
  private pendX = new Spring(0, 22, 1.8)
  private reach = [0, 0]
  private wind = new THREE.Vector3()
  private scrollV = 0
  private expr: Expression = neutral()
  private hoverK = 0
  private nearK = 0

  constructor(
    private v: Vesper,
    private camera: THREE.PerspectiveCamera,
  ) {}

  /** Viewport point → is it on Vesper? Cheap box test, then a ray against his meshes. */
  hitTest = (x: number, y: number) => {
    if (!this.placed || !this.v.root.visible) return false
    const vw = window.innerWidth
    const vh = window.innerHeight
    const cx = vw / 2 + this.v.root.position.x
    const cy = vh / 2 - this.v.root.position.y
    const s = this.v.root.scale.x
    if (Math.abs(x - cx) > s * 1.4 || Math.abs(y - cy) > s * 2.3) return false
    ndc.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1)
    this.raycaster.setFromCamera(ndc, this.camera)
    return this.raycaster.intersectObjects(this.v.hitMeshes, false).length > 0
  }

  private pickSlot(vh: number): Slot | null {
    let best: Slot | null = null
    let bestScore = 0
    for (const s of slots.values()) {
      const r = s.el.getBoundingClientRect()
      if (r.width < 24 || r.height < 24) continue
      const vis = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / r.height
      // Hysteresis: the current slot keeps him until it is mostly gone.
      const need = s === this.slot ? 0.2 : 0.45
      if (vis < need) continue
      const score = vis + s.priority * 0.05 + (s === this.slot ? 0.25 : 0)
      if (score > bestScore) {
        best = s
        bestScore = score
      }
    }
    return best
  }

  update(dt: number, t: number) {
    // The first frame (and some tab-resume frames) can report dt = 0; velocities divide by it.
    if (!(dt > 1e-4)) return
    const v = this.v
    const reduced = bus.reducedMotion
    const vw = window.innerWidth
    const vh = window.innerHeight
    const now = performance.now()
    const idle = (now - bus.lastInteraction) / 1000 > IDLE_AFTER && !bus.drag.active

    // ---------- placement ----------
    const slot = this.pickSlot(vh)
    if (slot !== this.slot) {
      this.slot = slot
      this.switchedAt = t
    }
    let tx = this.pos.x
    let ty = this.pos.y
    let ts = this.scale
    if (slot) {
      const r = slot.el.getBoundingClientRect()
      ts = Math.min(r.height / VESPER_HEIGHT, r.width / VESPER_WIDTH)
      tx = r.left + r.width / 2 - vw / 2
      ty = vh / 2 - (r.top + r.height / 2) - VESPER_CENTER_Y * ts
    } else {
      // No slot on screen: rise out of view and wait.
      ty = vh / 2 + this.scale * VESPER_HEIGHT * 0.9
    }
    if (!this.placed && slot) {
      this.pos.set(tx, ty)
      this.scale = ts
      this.placed = true
    }
    const flying = t - this.switchedAt < 1.6
    const k = reduced ? 30 : flying ? 2.6 : 16
    const px = this.pos.x
    const py = this.pos.y
    this.pos.x = damp(this.pos.x, tx, k, dt)
    this.pos.y = damp(this.pos.y, ty, k, dt)
    this.scale = damp(this.scale, ts, reduced ? 30 : flying ? 3 : 10, dt)
    const s = this.scale
    // velocity in character units/s, for wind and pendulums
    this.vel.set((this.pos.x - px) / dt / s, (this.pos.y - py) / dt / s)

    // ---------- drag ----------
    if (bus.drag.active) {
      this.dragX.k = 420
      this.dragX.c = 40
      this.dragY.k = 420
      this.dragY.c = 40
    } else {
      this.dragX.k = 90
      this.dragX.c = 8
      this.dragY.k = 90
      this.dragY.c = 8
    }
    const lim = Math.min(vw, vh) * 0.32
    const dx = this.dragX.step(bus.drag.active ? rubber(bus.drag.x, lim) : 0, dt)
    const dy = this.dragY.step(bus.drag.active ? rubber(bus.drag.y, lim) : 0, dt)
    this.vel.x += this.dragX.v / s
    this.vel.y -= this.dragY.v / s
    const acc = new THREE.Vector2((this.vel.x - this.prevVel.x) / dt, (this.vel.y - this.prevVel.y) / dt)
    acc.clampLength(0, 60)
    this.prevVel.copy(this.vel)
    const lean = this.dragLean.step(clamp(-this.dragX.v / s / 18, -0.5, 0.5), dt)

    // ---------- expression from behaviours ----------
    const e = this.expr
    Object.assign(e, neutral())
    this.anim.update(t, dt, e, { idle, reactionId: bus.reactionId, reaction: bus.reaction, reduced })

    // ---------- float ----------
    const float = reduced ? 0 : Math.sin(t * 1.05) * 0.065 + Math.sin(t * 0.43 + 1) * 0.03
    const floatX = reduced ? 0 : Math.sin(t * 0.37) * 0.035
    v.root.position.set(
      this.pos.x + dx + (floatX + e.shiftX) * s,
      this.pos.y - dy + (float + e.shiftY + e.bob) * s,
      0,
    )
    v.root.scale.setScalar(s)
    const offscreen = v.root.position.y - s * VESPER_HEIGHT * 0.55 > vh / 2
    v.root.visible = !offscreen

    // ---------- where is he looking? ----------
    v.head.getWorldPosition(v3)
    const hx = vw / 2 + v3.x
    const hy = vh / 2 - v3.y
    let lookX = 0
    let lookY = 0
    let target: { x: number; y: number } | null = null
    if (bus.focus) target = bus.focus
    else if (bus.pointer.active) target = bus.pointer
    if (target) {
      lookX = clamp((target.x - hx) / (vw * 0.42), -1, 1)
      lookY = clamp(-(target.y - hy) / (vh * 0.42), -1, 1)
    }
    // Proximity: the closer the cursor, the more suspicious he gets.
    const near = target && !bus.focus ? Math.hypot(target.x - hx, target.y - hy) / (s * 1.6) : 99
    this.nearK = damp(this.nearK, near < 1.6 ? 1 - near / 1.6 : 0, 5, dt)
    this.hoverK = damp(this.hoverK, bus.hoverCharacter || bus.drag.active ? 1 : 0, 6, dt)
    e.narrow += this.nearK * 0.4 * (1 - this.hoverK)
    e.anger += this.nearK * 0.5 * (1 - this.hoverK)
    // Hovered: he notices, leans in and grins a little.
    e.narrowLow += this.hoverK * 0.45
    e.jaw += this.hoverK * 0.12
    e.pupil += this.hoverK * 0.25
    e.headTilt += this.hoverK * 0.12 * Math.sign(lookX || 1)
    if (bus.focus) {
      e.narrowLow += 0.3
      e.jaw += 0.15
      e.flare += 0.35
    }
    if (bus.drag.active) {
      e.wide += 0.4
      e.anger -= 0.3
    }
    // Scrolling: lean with the page, glance along it.
    this.scrollV = damp(this.scrollV, reduced ? 0 : clamp(bus.scrollV / 3000, -1, 1), 4, dt)
    bus.scrollV *= Math.exp(-dt * 6)

    // Fast cursor flicks jerk the head.
    const speed = Math.hypot(bus.pointer.vx, bus.pointer.vy)
    if (!reduced && speed > 1800 && !idle) {
      this.headYaw.kick(Math.sign(bus.pointer.vx) * Math.min(4, speed / 1500) * dt * 30)
      this.wind.x -= Math.sign(bus.pointer.vx) * 0.02
    }
    bus.pointer.vx *= Math.exp(-dt * 8)
    bus.pointer.vy *= Math.exp(-dt * 8)

    // ---------- head & body ----------
    const hy0 = this.headYaw.step(lookX * 0.45 + e.headYaw, dt)
    const hp0 = this.headPitch.step(-lookY * 0.3 + e.headPitch + this.scrollV * 0.12, dt)
    v.head.rotation.set(hp0, hy0, e.headTilt + lookX * -0.05, 'YXZ')
    const by = this.bodyYaw.step(lookX * 0.2, dt)
    v.body.rotation.y = by
    v.root.rotation.set(this.scrollV * 0.12 + clamp(-this.vel.y * 0.004, -0.15, 0.15), 0, lean + e.lean + clamp(-this.vel.x * 0.006, -0.25, 0.25))
    const breathe = reduced ? 0 : Math.sin(t * 1.3)
    v.body.scale.set(1 + breathe * 0.004, 1 + breathe * 0.008, 1)
    v.neck.position.y = 0.98 + e.shrug * -0.04

    // ---------- jaw, brows ----------
    const chatter = e.chatter * Math.abs(Math.sin(t * 26)) * 0.3
    const open = clamp(e.jaw + chatter, 0, 1.2)
    v.jaw.rotation.x = open * 0.42
    v.jaw.position.y = -0.26 - open * 0.03
    const anger = clamp(e.anger, -1, 1)
    v.brows[0].rotation.z = -0.34 * anger
    v.brows[1].rotation.z = 0.34 * anger
    const raise = Math.max(0, -anger) * 0.016
    v.brows[0].position.y = 0.062 + raise
    v.brows[1].position.y = 0.062 + raise

    // ---------- eyes ----------
    const gaze: [{ x: number; y: number }, { x: number; y: number }] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]
    for (let i = 0; i < 2; i++) {
      v.eyes[i].group.getWorldPosition(v3)
      if (target) {
        const ex = vw / 2 + v3.x
        const ey = vh / 2 - v3.y
        // Each eye aims for itself, so a cursor right in front of his face makes him go cross-eyed.
        const r = Math.max(140, s * 0.9)
        gaze[i].x = clamp((target.x - ex) / r, -1, 1) - hy0 * 0.6
        gaze[i].y = clamp(-(target.y - ey) / r, -1, 1) + hp0 * 0.6
      }
      gaze[i].y += this.scrollV * 0.5
    }
    const lids = this.eyes.update(dt, t, {
      reactionId: bus.eyeReactionId,
      target: gaze,
      narrow: clamp(e.narrow, 0, 1),
      narrowLow: clamp(e.narrowLow, 0, 1),
      wide: clamp(e.wide, 0, 1),
      pupil: clamp(1 + e.pupil, 0.45, 1.5),
      flare: clamp(e.flare, 0, 1.5),
      idle: idle && !bus.focus,
      reduced,
    })
    const glow = this.eyes.glow
    const flare = this.eyes.flare
    const pulse = reduced ? 1 : 1 + Math.sin(t * 3.1) * 0.06
    for (let i = 0; i < 2; i++) {
      const eye = v.eyes[i]
      eye.ball.rotation.set(-clamp(this.eyes.gaze[i].y, -1, 1) * 0.38, clamp(this.eyes.gaze[i].x, -1, 1) * 0.5, 0)
      eye.lidTop.rotation.x = -0.68 + lids.top * 1.36
      eye.lidBot.rotation.x = 0.68 - lids.bot * 1.0
      eye.uniforms.uGlow.value = glow
      eye.uniforms.uFlare.value = flare
      eye.uniforms.uPupil.value = this.eyes.pupil
      const sm = eye.glow.material as THREE.SpriteMaterial
      sm.opacity = glow * (1 - lids.top * 0.92) * (0.8 + flare * 0.6) * pulse
      eye.glow.scale.set(0.34 * (1 + flare * 0.3), 0.2 * (1 + flare * 0.2), 1)
    }
    v.eyeLight.intensity = (glow * 1.5 + flare) * (1 - lids.top * 0.7)
    const emberMat = v.ember.material as THREE.SpriteMaterial
    emberMat.opacity = clamp(open * 1.6, 0, 1) * (0.35 + glow * 0.65)
    v.sand.emissiveIntensity = 0.5 + glow * 1.1 + flare * 1.2

    // ---------- arms & hands ----------
    const fx = bus.focus
    for (let i = 0; i < 2; i++) {
      const arm = v.arms[i]
      const side = arm.side
      // Reach toward the contact button with the nearer hand.
      let wantReach = 0
      let aim = 0
      if (fx) {
        arm.shoulder.getWorldPosition(v3)
        const sx = vw / 2 + v3.x
        const sy = vh / 2 - v3.y
        const toX = fx.x - sx
        const toY = -(fx.y - sy)
        if (Math.sign(toX) === side || Math.abs(toX) < s * 0.3) {
          wantReach = 1
          aim = clamp(Math.atan2(toX, -toY), side > 0 ? 0.2 : -2.3, side > 0 ? 2.3 : -0.2)
        }
      }
      this.reach[i] = damp(this.reach[i], wantReach, 4, dt)
      const rk = this.reach[i]
      // Pendulum response to acceleration; idle sway.
      this.armSwing[i].kick(-acc.x * dt * 0.05)
      this.armFwd[i].kick(acc.y * dt * 0.02)
      const sw = this.armSwing[i].step(0, dt)
      const fw = this.armFwd[i].step(0, dt)
      const fsw = this.foreSwing[i].step(sw * 0.8, dt)
      const sway = reduced ? 0 : Math.sin(t * 0.8 + i * 1.7) * 0.03
      const restZ = side * (0.36 + e.shrug * 0.14 + e.stretch * 0.08) + sw + sway
      arm.upper.rotation.z = restZ * (1 - rk) + aim * rk * 0.85
      arm.upper.rotation.x = (-0.16 + fw) * (1 - rk) - rk * 0.35
      arm.shoulder.position.y = 0.74 + e.shrug * 0.07
      arm.fore.rotation.x = (-0.5 - e.shrug * 0.3) * (1 - rk) - rk * 0.15 + fsw * 0.4
      arm.fore.rotation.z = side * -0.22 * (1 - rk) + fsw * 0.5
      arm.hand.rotation.set(0.18 - e.stretch * 0.25, -side * 1.15 * (1 - rk) - side * 0.3 * rk, side * 0.1 * rk)
      // Fingers: curl, spread, a slow restless twitch; index extends when reaching.
      for (let f = 0; f < arm.fingers.length; f++) {
        const finger = arm.fingers[f]
        const twitch = reduced ? 0 : Math.sin(t * 0.9 + f * 1.3 + i * 2) * 0.06
        const isThumb = f === 4
        let curl = 0.45 + e.curl * 0.5 - e.stretch * 0.5 + twitch + this.hoverK * 0.1
        if (rk > 0 && !isThumb) curl = curl * (1 - rk) + (f === 0 ? -0.05 : 0.95) * rk
        const spread = finger.baseSpread * (1 + e.stretch * 0.9)
        finger.joints.forEach((j, n) => {
          j.rotation.x = -curl * (isThumb ? 0.5 : [0.55, 0.85, 0.7][n])
          if (n === 0) j.rotation.z = spread
        })
      }
    }

    // ---------- pendant ----------
    this.pendZ.kick(-acc.x * dt * 0.06)
    this.pendX.kick(acc.y * dt * 0.03)
    v.pendant.rotation.z = clamp(this.pendZ.step(0, dt), -0.5, 0.5)
    v.pendant.rotation.x = clamp(this.pendX.step(0, dt), -0.05, 0.3)

    // ---------- cloth ----------
    const wx = clamp(-this.vel.x * 0.035, -0.35, 0.35)
    const wyv = clamp(-this.vel.y * 0.03 + this.scrollV * 0.12, -0.3, 0.3)
    this.wind.x = damp(this.wind.x, wx, 3, dt)
    this.wind.y = damp(this.wind.y, wyv, 3, dt)
    this.wind.z = damp(this.wind.z, clamp(Math.abs(this.vel.x) * 0.01, 0, 0.15), 3, dt)
    clothUniforms.uTime.value = t
    clothUniforms.uWind.value.copy(this.wind)
    clothUniforms.uFlutter.value = reduced ? 0.15 : 1 + Math.min(1.5, this.vel.length() * 0.08)

    // ---------- embers ----------
    if (!reduced) {
      const d = v.emberData
      const p = v.embers.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        d[i * 4 + 1] += dt * (0.18 + d[i * 4 + 3] * 0.25)
        d[i * 4] += Math.sin(t * 0.8 + i) * dt * 0.06 + this.wind.x * dt * 0.5
        if (d[i * 4 + 1] > 1.9) {
          d[i * 4] = (Math.random() - 0.5) * 1.5
          d[i * 4 + 1] = -2.1
          d[i * 4 + 2] = (Math.random() - 0.5) * 0.9
        }
        p.setXYZ(i, d[i * 4], d[i * 4 + 1], d[i * 4 + 2])
      }
      p.needsUpdate = true
    }
    ;(v.embers.material as THREE.PointsMaterial).opacity = 0.25 + glow * 0.5
  }
}
