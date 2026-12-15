import * as THREE from 'three'

// Vesper's textures are painted procedurally on canvas at startup: no image assets,
// crisp at any device pixel ratio.

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

// Deterministic PRNG so the tatters look the same on every visit.
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

/**
 * Cloth with folds and a torn hem. Mapped onto lathe geometry: u wraps around,
 * v runs from the collar (canvas top) to the hem (canvas bottom).
 */
export function clothTextures(seed: number, tearFrom = 0.62, strips = 34) {
  const W = 512
  const H = 512
  const r = rng(seed)
  const [cc, c] = canvas(W, H)
  // Base ink with vertical folds
  c.fillStyle = '#16151a'
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 70; i++) {
    const x = r() * W
    const w = 6 + r() * 28
    const g = c.createLinearGradient(x - w, 0, x + w, 0)
    const light = r() < 0.5
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(0.5, light ? 'rgba(70,70,84,0.18)' : 'rgba(0,0,0,0.35)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = g
    c.fillRect(x - w, 0, w * 2, H)
  }
  // Weave noise
  const img = c.getImageData(0, 0, W, H)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 10
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  c.putImageData(img, 0, 0)

  // Alpha: solid cloth that splits into ragged strips toward the hem
  const [ac, a] = canvas(W, H)
  a.fillStyle = '#000'
  a.fillRect(0, 0, W, H)
  a.fillStyle = '#fff'
  a.fillRect(0, 0, W, H * tearFrom)
  const sw = W / strips
  for (let i = 0; i < strips; i++) {
    const x0 = i * sw + r() * sw * 0.18
    const x1 = (i + 1) * sw - r() * sw * 0.22
    const len = H * tearFrom + (H * (1 - tearFrom)) * (0.35 + r() * 0.65)
    const mid = (x0 + x1) / 2 + (r() - 0.5) * sw * 0.6
    a.beginPath()
    a.moveTo(x0, H * tearFrom - 2)
    a.lineTo(x1, H * tearFrom - 2)
    a.quadraticCurveTo(x1 - sw * 0.1, len * 0.92, mid + sw * 0.08, len)
    a.lineTo(mid - sw * 0.05, len - 6)
    a.quadraticCurveTo(x0 + sw * 0.1, len * 0.9, x0, H * tearFrom - 2)
    a.fill()
  }
  // A few moth holes
  a.fillStyle = '#000'
  for (let i = 0; i < 9; i++) {
    a.beginPath()
    a.ellipse(r() * W, H * (0.35 + r() * 0.3), 2 + r() * 5, 3 + r() * 9, r() * 3, 0, Math.PI * 2)
    a.fill()
  }
  const map = tex(cc)
  const alphaMap = tex(ac, false)
  // Lathe uv.y runs collar→hem; keep the canvas top at the collar.
  map.flipY = false
  alphaMap.flipY = false
  return { map, alphaMap }
}

/** Hood: a sphere whose canvas maps x→longitude, y→latitude. The face opening is cut out. */
export function hoodTextures() {
  const W = 512
  const H = 256
  const base = clothTextures(7, 0.99, 2)
  const [ac, a] = canvas(W, H)
  a.fillStyle = '#fff'
  a.fillRect(0, 0, W, H)
  a.fillStyle = '#000'
  // Front of the sphere sits at u = 0.25. Opening: a tall pointed oval.
  a.beginPath()
  const cx = W * 0.25
  a.moveTo(cx, H * 0.16)
  a.bezierCurveTo(cx + W * 0.12, H * 0.22, cx + W * 0.14, H * 0.62, cx + W * 0.1, H * 0.86)
  a.lineTo(cx - W * 0.1, H * 0.86)
  a.bezierCurveTo(cx - W * 0.14, H * 0.62, cx - W * 0.12, H * 0.22, cx, H * 0.16)
  a.fill()
  // Open underneath, where the neck goes into the mantle
  a.fillRect(0, H * 0.86, W, H)
  return { map: base.map, alphaMap: tex(ac, false) }
}

const IVORY = '#ebe5d8'

function porcelain(c: CanvasRenderingContext2D, W: number, cy: number) {
  const g = c.createRadialGradient(W / 2, cy, 10, W / 2, cy, W * 0.7)
  g.addColorStop(0, '#f6f2ea')
  g.addColorStop(0.55, IVORY)
  g.addColorStop(1, '#a59d8f')
  c.fillStyle = g
}

/** The upper mask: almond eye holes, a gold-mended crack and a crimson sigil. */
export function maskTexture() {
  const W = 512
  const H = 640
  const [cc, c] = canvas(W, H)
  c.clearRect(0, 0, W, H)

  // Outline: tall shield with high cheekbones, ending in a row of upper teeth.
  c.beginPath()
  c.moveTo(256, 14)
  c.bezierCurveTo(360, 18, 430, 70, 448, 170)
  c.bezierCurveTo(470, 280, 452, 360, 400, 450)
  c.bezierCurveTo(372, 500, 360, 540, 352, 584)
  const teeth = 9
  const tx0 = 352
  const tx1 = 160
  for (let i = 0; i < teeth; i++) {
    const xa = tx0 + ((tx1 - tx0) * i) / teeth
    const xb = tx0 + ((tx1 - tx0) * (i + 0.5)) / teeth
    const xc = tx0 + ((tx1 - tx0) * (i + 1)) / teeth
    const depth = 26 + Math.sin((i / (teeth - 1)) * Math.PI) * 16
    c.lineTo(xa, 584)
    c.lineTo(xb, 584 + depth)
    c.lineTo(xc, 584)
  }
  c.bezierCurveTo(152, 540, 140, 500, 112, 450)
  c.bezierCurveTo(60, 360, 42, 280, 64, 170)
  c.bezierCurveTo(82, 70, 152, 18, 256, 14)
  c.closePath()
  porcelain(c, W, 260)
  c.fill()

  c.save()
  c.clip()
  // Soot around the sockets for depth
  for (const x of [170, 342]) {
    const g = c.createRadialGradient(x, 296, 20, x, 296, 110)
    g.addColorStop(0, 'rgba(25,20,22,0.85)')
    g.addColorStop(0.45, 'rgba(40,32,34,0.35)')
    g.addColorStop(1, 'rgba(40,32,34,0)')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)
  }
  // Cheek hollows
  for (const x of [120, 392]) {
    const g = c.createRadialGradient(x, 470, 5, x, 470, 90)
    g.addColorStop(0, 'rgba(60,52,50,0.35)')
    g.addColorStop(1, 'rgba(60,52,50,0)')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)
  }
  // Nose ridge and slits
  const ng = c.createLinearGradient(236, 0, 276, 0)
  ng.addColorStop(0, 'rgba(120,110,100,0.25)')
  ng.addColorStop(0.5, 'rgba(255,255,255,0.35)')
  ng.addColorStop(1, 'rgba(120,110,100,0.25)')
  c.fillStyle = ng
  c.fillRect(236, 300, 40, 150)
  c.fillStyle = '#1a1416'
  for (const s of [-1, 1]) {
    c.beginPath()
    c.ellipse(256 + s * 14, 462, 4, 12, s * 0.35, 0, Math.PI * 2)
    c.fill()
  }
  // Teeth shading
  c.strokeStyle = 'rgba(70,60,56,0.55)'
  c.lineWidth = 2
  for (let i = 0; i <= teeth; i++) {
    const x = tx0 + ((tx1 - tx0) * i) / teeth
    c.beginPath()
    c.moveTo(x, 560)
    c.lineTo(x, 586)
    c.stroke()
  }
  // Crimson sigil on the forehead: an inverted crescent over a drop
  c.fillStyle = '#8e1b2a'
  c.beginPath()
  c.arc(256, 92, 26, 0, Math.PI)
  c.arc(256, 84, 22, Math.PI, 0, true)
  c.fill()
  c.beginPath()
  c.moveTo(256, 128)
  c.quadraticCurveTo(268, 150, 256, 162)
  c.quadraticCurveTo(244, 150, 256, 128)
  c.fill()
  // Gold kintsugi crack from the brow through the right socket to the jaw
  const crack = (pts: [number, number][], w: number) => {
    c.strokeStyle = '#d6aa4c'
    c.lineWidth = w
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.shadowColor = 'rgba(214,170,76,0.6)'
    c.shadowBlur = 6
    c.beginPath()
    c.moveTo(...pts[0])
    for (const p of pts.slice(1)) c.lineTo(...p)
    c.stroke()
    c.shadowBlur = 0
  }
  crack([[318, 16], [326, 70], [312, 128], [338, 196], [330, 250]], 5)
  crack([[352, 344], [372, 402], [360, 452], [384, 520]], 4.5)
  crack([[326, 70], [372, 96], [398, 92]], 3)
  crack([[372, 402], [418, 416]], 2.5)
  // Fine hairline cracks
  c.strokeStyle = 'rgba(80,70,66,0.5)'
  c.lineWidth = 1.2
  c.beginPath()
  c.moveTo(130, 120)
  c.lineTo(150, 160)
  c.lineTo(138, 200)
  c.moveTo(96, 380)
  c.lineTo(120, 404)
  c.stroke()
  c.restore()

  // Eye holes, cut out: almonds with the outer corners raised.
  c.globalCompositeOperation = 'destination-out'
  for (const s of [-1, 1]) {
    c.save()
    c.translate(256 + s * 86, 298)
    c.rotate(s * -0.2)
    c.beginPath()
    c.moveTo(-62, 4)
    c.bezierCurveTo(-30, -34, 30, -34, 62, -6)
    c.bezierCurveTo(30, 26, -30, 30, -62, 4)
    c.fill()
    c.restore()
  }
  c.globalCompositeOperation = 'source-over'
  // Dark bevel inside the holes
  for (const s of [-1, 1]) {
    c.save()
    c.translate(256 + s * 86, 298)
    c.rotate(s * -0.2)
    c.strokeStyle = '#1b1517'
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(-62, 4)
    c.bezierCurveTo(-30, -34, 30, -34, 62, -6)
    c.bezierCurveTo(30, 26, -30, 30, -62, 4)
    c.stroke()
    c.restore()
  }
  return tex(cc)
}

/** The hinged lower jaw: interlocking lower teeth and a narrow chin. */
export function jawTexture() {
  const W = 512
  const H = 256
  const [cc, c] = canvas(W, H)
  c.clearRect(0, 0, W, H)
  c.beginPath()
  const teeth = 8
  const x0 = 168
  const x1 = 344
  c.moveTo(x0 - 18, 40)
  for (let i = 0; i < teeth; i++) {
    const xa = x0 + ((x1 - x0) * i) / teeth
    const xb = x0 + ((x1 - x0) * (i + 0.5)) / teeth
    c.lineTo(xa, 40)
    c.lineTo(xb, 14)
  }
  c.lineTo(x1, 40)
  c.lineTo(x1 + 18, 40)
  c.bezierCurveTo(352, 120, 310, 214, 256, 236)
  c.bezierCurveTo(202, 214, 160, 120, x0 - 18, 40)
  c.closePath()
  porcelain(c, W, 60)
  c.fill()
  c.save()
  c.clip()
  const g = c.createLinearGradient(0, 30, 0, 90)
  g.addColorStop(0, 'rgba(40,30,30,0.45)')
  g.addColorStop(1, 'rgba(40,30,30,0)')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  c.strokeStyle = '#d6aa4c'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(300, 44)
  c.lineTo(292, 110)
  c.lineTo(306, 170)
  c.stroke()
  c.restore()
  return tex(cc)
}

/** Soft radial sprite for eye bloom and embers. */
export function glowTexture() {
  const [cc, c] = canvas(128, 128)
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.18, 'rgba(255,255,255,0.75)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.18)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return tex(cc, false)
}
