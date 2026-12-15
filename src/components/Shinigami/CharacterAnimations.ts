import type { Reaction } from '../../lib/shinigamiBus'
import { smooth } from './math'

/** Expression/pose offsets that behaviours ask for. All default to 0 (neutral). */
export type Expression = {
  headTilt: number // radians, + = tilt toward his left
  headYaw: number
  headPitch: number
  jaw: number // 0 closed, 1 wide open
  chatter: number // 0..1 rapid jaw motion (laughing)
  anger: number // brows: + inner ends down, − raised
  narrow: number // upper lid
  narrowLow: number // lower lid ("smiling eyes")
  wide: number
  pupil: number // multiplier offset (0 = 1x)
  flare: number
  shrug: number
  stretch: number // fingers extend and spread
  curl: number // fingers curl tighter
  shiftX: number // drift of the float position, in character units
  shiftY: number
  bob: number // vertical jolt
  lean: number // body roll
}

export const neutral = (): Expression => ({
  headTilt: 0, headYaw: 0, headPitch: 0, jaw: 0, chatter: 0, anger: 0, narrow: 0, narrowLow: 0,
  wide: 0, pupil: 0, flare: 0, shrug: 0, stretch: 0, curl: 0, shiftX: 0, shiftY: 0, bob: 0, lean: 0,
})

type Behaviour = {
  name: string
  dur: number
  apply: (e: Expression, p: number, t: number) => void
}

// Envelope that eases in, holds, and eases out over the behaviour's life.
const env = (p: number, a = 0.2, b = 0.25) => smooth(p / a) * smooth((1 - p) / b)

const IDLE: Behaviour[] = [
  {
    name: 'tilt',
    dur: 3.2,
    apply: (e, p) => {
      const k = env(p)
      e.headTilt += 0.28 * k
      e.narrow += 0.2 * k
    },
  },
  {
    name: 'grin',
    dur: 2.6,
    apply: (e, p) => {
      const k = env(p, 0.25, 0.3)
      e.jaw += 0.28 * k
      e.narrowLow += 0.55 * k
      e.narrow += 0.15 * k
      e.anger -= 0.2 * k
      e.flare += 0.2 * k
    },
  },
  {
    name: 'shrug',
    dur: 1.8,
    apply: (e, p) => {
      const k = Math.sin(Math.min(1, p) * Math.PI)
      e.shrug += k
      e.headTilt -= 0.1 * k
      e.anger -= 0.4 * k
    },
  },
  {
    name: 'stretch',
    dur: 2.4,
    apply: (e, p) => {
      const k = env(p, 0.3, 0.35)
      e.stretch += k
      e.narrow += 0.1 * k
    },
  },
  {
    name: 'drift',
    dur: 4.5,
    apply: (e, p) => {
      const k = Math.sin(p * Math.PI)
      e.shiftX += 0.22 * k
      e.shiftY += 0.06 * k
      e.lean -= 0.06 * k
    },
  },
  {
    name: 'creep',
    dur: 4.2,
    apply: (e, p) => {
      // The slow, unsettling one: head cocks sideways, jaw drops, eyes go wide and hot.
      const k = env(p, 0.4, 0.25)
      e.headTilt -= 0.55 * k
      e.headPitch -= 0.08 * k
      e.jaw += 0.5 * k
      e.wide += 0.9 * k
      e.pupil -= 0.35 * k
      e.flare += 0.7 * k
      e.curl += 0.4 * k
    },
  },
  {
    name: 'suspicious',
    dur: 2.6,
    apply: (e, p) => {
      const k = env(p)
      e.narrow += 0.55 * k
      e.anger += 0.6 * k
      e.headYaw += 0.15 * k
    },
  },
]

const REACTIONS: Record<Exclude<Reaction, 'none'>, Behaviour> = {
  laugh: {
    name: 'laugh',
    dur: 1.3,
    apply: (e, p) => {
      const k = env(p, 0.08, 0.35)
      e.jaw += 0.45 * k
      e.chatter += k
      e.narrow += 0.35 * k
      e.narrowLow += 0.6 * k
      e.anger -= 0.4 * k
      e.headPitch -= 0.12 * k
      e.flare += 0.5 * k
      e.bob += Math.sin(p * Math.PI * 7) * 0.025 * k
    },
  },
  startle: {
    name: 'startle',
    dur: 1.1,
    apply: (e, p) => {
      const k = env(p, 0.04, 0.5)
      e.wide += k
      e.anger -= 0.9 * k
      e.pupil -= 0.45 * k
      e.jaw += 0.3 * k
      e.stretch += k
      e.headPitch += 0.15 * k
      e.bob += 0.06 * k
    },
  },
  smirk: {
    name: 'smirk',
    dur: 1.5,
    apply: (e, p) => {
      const k = env(p, 0.15, 0.35)
      e.headTilt += 0.18 * k
      e.narrow += 0.3 * k
      e.narrowLow += 0.3 * k
      e.jaw += 0.12 * k
      e.anger += 0.25 * k
    },
  },
}

/**
 * Schedules idle behaviours and plays reactions. User interaction always takes
 * priority: any input fades idle behaviour out, and reactions override idle.
 */
export class CharacterAnimations {
  private idle: { b: Behaviour; start: number } | null = null
  private nextIdle = 4
  private reaction: { b: Behaviour; start: number } | null = null
  private reactionId = 0
  private idleWeight = 0
  private last = ''

  update(t: number, dt: number, out: Expression, s: { idle: boolean; reactionId: number; reaction: Reaction; reduced: boolean }) {
    // Reactions
    if (s.reactionId !== this.reactionId) {
      this.reactionId = s.reactionId
      if (s.reaction !== 'none') this.reaction = { b: REACTIONS[s.reaction], start: t }
    }
    if (this.reaction) {
      const p = (t - this.reaction.start) / this.reaction.b.dur
      if (p >= 1) this.reaction = null
      else this.reaction.b.apply(out, p, t)
    }

    // Idle: only while the visitor is inactive, never during a reaction.
    this.idleWeight += ((s.idle && !this.reaction ? 1 : 0) - this.idleWeight) * Math.min(1, dt * 3)
    if (!s.idle || this.reaction) this.nextIdle = Math.max(this.nextIdle, t + 1.5)
    if (s.idle && !this.idle && !this.reaction && t > this.nextIdle) {
      const pool = s.reduced ? IDLE.filter((b) => b.name === 'grin' || b.name === 'suspicious') : IDLE
      let b = pool[Math.floor(Math.random() * pool.length)]
      if (b.name === this.last) b = pool[(pool.indexOf(b) + 1) % pool.length]
      // The creepy one is rare.
      if (b.name === 'creep' && Math.random() < 0.5) b = pool[0]
      this.idle = { b, start: t }
      this.last = b.name
    }
    if (this.idle) {
      const p = (t - this.idle.start) / this.idle.b.dur
      if (p >= 1) {
        this.idle = null
        this.nextIdle = t + 1.2 + Math.random() * 3
      } else if (this.idleWeight > 0.01) {
        const tmp = neutral()
        this.idle.b.apply(tmp, p, t)
        for (const k in tmp) {
          const key = k as keyof Expression
          out[key] += tmp[key] * this.idleWeight
        }
      }
    }
  }
}
