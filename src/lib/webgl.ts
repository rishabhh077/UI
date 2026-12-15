let cached: boolean | null = null

/** WebGL2 available? Vesper needs it; without it the hero shows a static fallback. */
export function webglSupported() {
  if (cached !== null) return cached
  try {
    const c = document.createElement('canvas')
    cached = !!c.getContext('webgl2')
  } catch {
    cached = false
  }
  return cached
}
