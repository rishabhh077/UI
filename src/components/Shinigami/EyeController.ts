import { damp } from './math'

/**
 * Owns everything about the eyes: glow state, blinking, lids and gaze.
 *
 * Click reaction: the lids snap shut for a beat, and while they are closed the red
 * glow drains away; the eyes reopen as ordinary eyes (ivory, gold iris, black slit).
 * After a short hold the glow returns with a brief flare. Repeated clicks extend the
 * hold instead of restarting the transition, so there is never a flicker.
 */
export class EyeController {
  glow = 1
  flare = 0
  pupil = 1
  lidTop = 0.08
  lidBot = 0.04
  // gaze per eye: x right, y up, in -1..1
  gaze: [{ x: number; y: number }, { x: number; y: number }] = [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]

  private reactionId = 0
  private dimUntil = -1
  private reigniteAt = -1
  private blinkStart = -1e9
  private blinkDur = 0.2
  private nextBlink = 1.5
  private doubleBlink = false
  private saccade = { x: 0, y: 0, until: 0 }

  /** Hold time of the normal-eye state after a click, seconds. */
  static HOLD = 1.05

  update(
    dt: number,
    t: number,
    input: {
      reactionId: number
      // desired gaze for each eye (already resolved from pointer/focus/idle)
      target: [{ x: number; y: number }, { x: number; y: number }]
      // expression asks: extra lid closure, pupil size, glow flare
      narrow: number
      narrowLow: number
      wide: number
      pupil: number
      flare: number
      idle: boolean
      reduced: boolean
    },
  ) {
    // --- click reaction ---
    if (input.reactionId !== this.reactionId) {
      const first = t > this.dimUntil
      this.reactionId = input.reactionId
      this.dimUntil = t + EyeController.HOLD
      if (first) this.startBlink(t, 0.22)
    }
    const dimmed = t < this.dimUntil
    if (!dimmed && this.reigniteAt < this.dimUntil && this.dimUntil > 0) {
      this.reigniteAt = this.dimUntil
      this.flare = 0.9
    }
    // Fade out fast (hidden by the blink), return slower so it reads as re-igniting.
    const glowTarget = dimmed ? 0 : 1
    this.glow = damp(this.glow, glowTarget, dimmed ? 14 : 3.2, dt)
    this.flare = damp(this.flare, input.flare, 2.2, dt)

    // --- blinking ---
    if (t > this.nextBlink && t - this.blinkStart > 0.4) {
      this.startBlink(t, 0.17 + Math.random() * 0.06)
      this.doubleBlink = Math.random() < 0.18
      this.nextBlink = t + 2.2 + Math.random() * 3.8
    }
    if (this.doubleBlink && t - this.blinkStart > this.blinkDur + 0.09) {
      this.doubleBlink = false
      this.startBlink(t, 0.15)
    }
    const bp = (t - this.blinkStart) / this.blinkDur
    // fast close, tiny hold, slower open
    let blink = 0
    if (bp >= 0 && bp < 1) blink = bp < 0.35 ? bp / 0.35 : bp < 0.5 ? 1 : 1 - (bp - 0.5) / 0.5

    // --- lids ---
    const baseTop = 0.1 + input.narrow * 0.42 - input.wide * 0.12
    const baseBot = 0.04 + input.narrowLow * 0.4 - input.wide * 0.05
    this.lidTop = damp(this.lidTop, baseTop, 9, dt)
    this.lidBot = damp(this.lidBot, baseBot, 9, dt)
    this.pupil = damp(this.pupil, input.pupil, 6, dt)

    // --- gaze: independent per eye, plus idle saccades ---
    if (input.idle && !input.reduced && t > this.saccade.until) {
      const r = Math.random()
      this.saccade =
        r < 0.35
          ? { x: 0, y: 0, until: t + 1.2 + Math.random() * 1.6 } // stare at the visitor
          : { x: (Math.random() * 2 - 1) * 0.9, y: (Math.random() * 2 - 1) * 0.55, until: t + 0.5 + Math.random() * 1.8 }
    }
    for (let i = 0; i < 2; i++) {
      const tx = input.idle ? this.saccade.x : input.target[i].x
      const ty = input.idle ? this.saccade.y : input.target[i].y
      // Saccades are quick; pursuit of the cursor is smooth.
      const k = input.idle ? 22 : 14
      this.gaze[i].x = damp(this.gaze[i].x, tx, k, dt)
      this.gaze[i].y = damp(this.gaze[i].y, ty, k, dt)
    }

    return {
      top: Math.min(1, Math.max(0, Math.max(this.lidTop, blink))),
      bot: Math.min(1, Math.max(0, this.lidBot + blink * 0.25)),
    }
  }

  private startBlink(t: number, dur: number) {
    this.blinkStart = t
    this.blinkDur = dur
  }
}
