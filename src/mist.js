import { W, H, road, trails } from './world.js'
// A single height field for the whole island. The light and silhouettes stay
// still when the player returns from a battle or zooms in on another shore.
const scale = 3,
  width = W / scale,
  height = H / scale
const clamp = (v) => Math.max(0, Math.min(1, v))
const ease = (v) => v * v * (3 - 2 * v)
let bank
function fogBank(w, coast) {
  const area = width * height
  const base = new Float32Array(area)
  const volume = new Float32Array(area)
  let seed = 93871 + w * 141
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  // Accumulate clusters of billows with smooth junctions.
  function billow(cx, cy, rise, sx, sy) {
    const xMin = Math.max(Math.floor(cx - sx), 0),
      xMax = Math.min(Math.ceil(cx + sx), width - 1)
    for (let y = Math.max(Math.floor(cy - sy), 0); y <= Math.min(Math.ceil(cy + sy), height - 1); y++) {
      const b = 1 - ((y - cy) / sy) ** 2
      for (let x = xMin; x <= xMax; x++) {
        const v = b - ((x - cx) / sx) ** 2
        if (v <= 0) continue
        const i = y * width + x
        const z = rise * Math.sqrt(v)
        const t = Math.max(0, 12 - Math.abs(volume[i] - z))
        volume[i] = Math.max(z, volume[i]) + (t * t) / 48
      }
    }
  }
  for (let n = 0; n < 380; n++) {
    const x = rand() * (width + 110) - 55,
      y = rand() * (height + 100) - 50
    const r = 29 + rand() * 42
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * 2 * rand(),
        drift = rand() ** 0.7
      const cx = x + Math.cos(a) * r * drift,
        cy = y + Math.sin(a) * r * drift * 0.68
      const drop = r * (0.28 + rand() * 0.47)
      billow(cx, cy, drop, drop * 1.52, drop)
    }
  }
  // Independent scales of humidity break up the geometric silhouettes.
  for (const [size, weight] of [
    [80, 0.4],
    [34, 0.27],
    [15, 0.18],
    [7, 0.09],
    [3, 0.06],
  ]) {
    const stride = Math.ceil(width / size) + 1
    const grid = Float32Array.from({ length: stride * (Math.ceil(height / size) + 1) }, () => rand() - 0.5)
    for (let y = 0; y < height; y++) {
      const fy = ease((y % size) / size),
        row = Math.floor(y / size) * stride
      for (let x = 0; x < width; x++) {
        const fx = ease((x % size) / size),
          j = row + Math.floor(x / size)
        const a = grid[j] + fx * (grid[j + 1] - grid[j])
        const b = grid[j + stride] + fx * (grid[j + stride + 1] - grid[j + stride])
        base[y * width + x] += (a + fy * (b - a)) * weight
      }
    }
  }
  const paper = document.createElement('canvas')
  paper.width = width
  paper.height = height
  const ctx = paper.getContext('2d', { willReadFrequently: true })
  ctx.scale(1 / scale, 1 / scale)
  if (coast) {
    const land = new Path2D(coast)
    ctx.fill(land)
    ctx.lineJoin = 'round'
    // Feather the bank over the water, keeping the coastal cliffs opaque.
    ctx.filter = 'blur(16px)'
    ctx.lineWidth = 370
    ctx.stroke(land)
  } else ctx.fillRect(0, 0, W, H)
  const shore = ctx.getImageData(0, 0, width, height).data
  const mist = new Float32Array(area)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const cx = Math.max(0, Math.min(width - 2, x + base[i] * 45))
      const cy = Math.max(0, Math.min(height - 2, y + base[area - i - 1] * 39))
      const j = Math.floor(cy) * width + Math.floor(cx)
      const fx = cx - Math.floor(cx),
        fy = cy - Math.floor(cy)
      const a = volume[j] + fx * (volume[j + 1] - volume[j])
      const b = volume[j + width] + fx * (volume[j + width + 1] - volume[j + width])
      mist[i] = a + fy * (b - a)
    }
  }
  const [low, high] = [
    [
      [77, 150, 206],
      [203, 236, 250],
    ],
    [
      [124, 130, 184],
      [251, 222, 212],
    ],
    [
      [85, 152, 211],
      [202, 240, 255],
    ],
    [
      [82, 83, 167],
      [215, 206, 249],
    ],
  ][w]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const z = mist[i]
      const above = mist[i - 7 * width - 4] ?? z
      const below = mist[i + 5 * width + 4] ?? z
      const value = clamp(0.26 + base[i] * 0.74 + z * 0.012 + (below - above) * 0.017)
      const glow = ease(clamp((value - 0.62) * 2.65))
      const offset = i * 4
      for (let k = 0; k < 3; k++) shore[offset + k] = low[k] + (high[k] - low[k]) * value + (255 - high[k]) * glow
      const mask = shore[offset + 3] / 255
      shore[offset + 3] = 255 * ease(clamp(mask + (base[i] * 2.4 + z * 0.037 - 0.8) * mask * (1 - mask)))
    }
  }
  return { w, coast, shore, base }
}
export function drawMist(canvas, { w, visible, locked, complete, coast, completed = 0, won }) {
  canvas.width = width
  canvas.height = height
  if (complete) return
  if (!bank || bank.w !== w || bank.coast !== coast) bank = fogBank(w, coast)
  const { base, shore } = bank
  const ctx = canvas.getContext('2d')
  const pixels = ctx.createImageData(width, height),
    data = pixels.data
  data.set(shore)
  const open = (cx, cy, rx, ry) => {
    for (let y = Math.max(0, Math.floor((cy - ry) / scale)); y < Math.min(height, (cy + ry) / scale); y++) {
      const b = ((y * scale - cy) / ry) ** 2
      for (let x = Math.max(0, Math.floor((cx - rx) / scale)); x < Math.min(width, (cx + rx) / scale); x++) {
        const i = y * width + x,
          offset = i * 4 + 3
        const alpha = ease(clamp((b + ((x * scale - cx) / rx) ** 2 - 0.34 + base[i] * 0.66) * 2.2))
        data[offset] = Math.min(data[offset], alpha * 255)
      }
    }
  }
  // Stamp the actual painted footprints separately from the wide, drifting
  // clearings. A roof on the far side of a bend need not be above its stop.
  const clear = new Uint8ClampedArray(width * height),
    sealed = new Uint8ClampedArray(width * height),
    distant = new Uint8ClampedArray(width * height)
  function stamp(mask, cx, cy, rx, ry, radius) {
    const reach = radius + (mask === clear ? 60 : 122)
    const left = Math.max(0, Math.floor((cx - rx - reach) / scale)),
      right = Math.min(width, (cx + rx + reach) / scale)
    const top = Math.max(0, Math.floor((cy - ry - reach) / scale)),
      bottom = Math.min(height, (cy + ry + reach) / scale)
    for (let y = top; y < bottom; y++) {
      const dy = Math.max(0, Math.abs(y * scale - cy) - ry)
      for (let x = left; x < right; x++) {
        const i = y * width + x
        if (mask[i] === 255) continue
        const dx = Math.max(0, Math.abs(x * scale - cx) - rx)
        const d = Math.sqrt(dx * dx + dy * dy) - radius
        const feather = mask === clear ? 60 : 86 + base[i] * 72
        // Keep the 255 value exclusive to the solid footprint. Otherwise
        // rounding can seal a nearby open path across a narrow gap.
        mask[i] = d <= 0 ? 255 : Math.max(mask[i], 254 * ease(clamp(1 - d / feather)))
      }
    }
  }
  // Include the pixels on either side of each edge for bilinear filtering.
  // Snapping the bounds keeps a one-pixel gap between nearby roofs and stops.
  function footprint(mask, x0, y0, x1, y1) {
    const left = scale * Math.floor(x0 / scale - 0.5),
      right = scale * Math.ceil(x1 / scale)
    const top = scale * Math.floor(y0 / scale - 0.5),
      bottom = scale * Math.ceil(y1 / scale)
    stamp(mask, (left + right) / 2, (top + bottom) / 2, (right - left) / 2, (bottom - top) / 2, 0)
  }
  function site(a, mask) {
    const { x, y, homeX = x, homeY = y, size } = a
    // The sprite extends from -0.94 to +0.06, its shadow to +0.14.
    footprint(mask, homeX - size * 0.5, homeY - size * 0.94, homeX + size * 0.5, homeY + size * 0.14)
    footprint(mask, x - 40, y - 40, x + 40, y + 40)
    const steps = Math.ceil(Math.hypot(homeX - x, homeY - y) / 16)
    for (let i = 1; i < steps; i++) {
      stamp(mask, x + ((homeX - x) * i) / steps, y + ((homeY - y) * i) / steps, 0, 0, 22)
    }
  }
  // Victory extends the clearing even if a side quest did not unlock another site.
  const breeze = clamp(completed / 54)
  for (const a of visible) {
    site(a, clear)
    const victory = a.l && won?.(a)
    const extra = (victory ? 51 : 0) + 48 * breeze
    const cx = (a.x + (a.homeX ?? a.x)) / 2,
      cy = (a.y + (a.homeY ?? a.y)) / 2 - a.size * 0.35
    open(cx, cy, 356 + a.size * 0.44 + extra, 300 + a.size * 0.38 + extra)
    // Keep the landing pier and the hero's sailboat in sight at the start.
    if (a.l?.number === 1) open(a.x - 160, a.y + 150, 348 + extra, 290 + extra)
  }
  for (const a of locked) site(a, sealed)
  // The sharp turns between terraces can be much longer than a single step.
  const seen = new Set(visible.map((a) => a.key))
  const hidden = new Set(locked.map((a) => a.key))
  const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  for (const [a, b] of trails) {
    if (a.w !== w) continue
    const covered = hidden.has(a.key) && hidden.has(b.key)
    if (!covered && !(seen.has(a.key) && seen.has(b.key))) continue
    ruler.setAttribute('d', road(a, b))
    const length = ruler.getTotalLength()
    const count = Math.ceil(length / 48)
    for (let j = 1; j < count; j++) {
      const p = ruler.getPointAtLength((j * length) / count)
      stamp(covered ? distant : clear, p.x, p.y, 0, 0, 46)
      if (!covered && length >= 355) open(p.x, p.y - 32, 209, 192)
    }
  }
  // A distant trail may approach an open door. Give the door priority,
  // then ease back to full opacity at the nearest locked roof or stop.
  for (let i = 3, j = 0; i < data.length; i += 4, j++) {
    const limit = 255 - clear[j],
      cover = sealed[j]
    const fog = Math.min(limit, Math.max(data[i], distant[j]))
    const veil = cover === 255 ? 255 : (cover * limit) / (255 - (cover * clear[j]) / 255)
    data[i] = Math.max(fog, veil)
    const alpha = data[i]
    if (alpha === 255 || alpha === 0) continue
    const rim = 0.47 * ease(clamp(1 - Math.abs(alpha - 156) / 106))
    data[i - 3] += rim * (255 - data[i - 3])
    data[i - 2] += rim * (255 - data[i - 2])
    data[i - 1] += rim * (255 - data[i - 1])
  }
  ctx.putImageData(pixels, 0, 0)
}
