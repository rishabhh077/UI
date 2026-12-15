export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Frame-rate independent exponential smoothing toward b. */
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt))
export const smooth = (t: number) => {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/** Damped spring, semi-implicit Euler. */
export class Spring {
  x: number
  v = 0
  constructor(
    x = 0,
    public k = 120,
    public c = 14,
  ) {
    this.x = x
  }
  step(target: number, dt: number) {
    const a = this.k * (target - this.x) - this.c * this.v
    this.v += a * dt
    this.x += this.v * dt
    return this.x
  }
  kick(v: number) {
    this.v += v
  }
}
