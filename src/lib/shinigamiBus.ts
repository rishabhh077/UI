// Central, allocation-free state shared between the DOM and the Shinigami render loop.
// DOM handlers write here; the animation loop reads it every frame. Nothing in here
// triggers a React render.

export type Reaction = 'none' | 'laugh' | 'startle' | 'smirk'

export const bus = {
  // pointer in viewport CSS px, plus smoothed velocity (px/s)
  pointer: { x: -1, y: -1, active: false, vx: 0, vy: 0, lastMove: 0 },
  // last time the visitor did anything (ms, performance.now)
  lastInteraction: 0,
  // global click → eye reaction; the controller watches the counter
  eyeReactionId: 0,
  eyeReactionAt: -1e9,
  // character reactions (character click, contact hover)
  reaction: 'none' as Reaction,
  reactionId: 0,
  reactionAt: -1e9,
  // focus: an element the Shinigami should stare at (contact button)
  focus: null as null | { x: number; y: number },
  // drag state (pixels relative to grab point)
  drag: { active: false, grabX: 0, grabY: 0, x: 0, y: 0 },
  hoverCharacter: false,
  // scroll velocity (px/s, smoothed in the loop)
  scrollY: 0,
  scrollV: 0,
  reducedMotion: false,
  // set by the scene: tests whether a viewport point is on the character
  hitTest: null as null | ((x: number, y: number) => boolean),
}

export function markInteraction() {
  bus.lastInteraction = performance.now()
}

export function triggerEyeReaction() {
  bus.eyeReactionId++
  bus.eyeReactionAt = performance.now()
  markInteraction()
}

export function triggerReaction(r: Reaction) {
  bus.reaction = r
  bus.reactionId++
  bus.reactionAt = performance.now()
  markInteraction()
}
