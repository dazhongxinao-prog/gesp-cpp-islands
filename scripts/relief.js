// Survey the terrain once at paint time. Contours are allowed to bend around
// the foundations and forecourts, and can cross a trail between stops.
import { W, H, monuments } from '../src/world.js'

const { abs, round, min, max, sin, cos } = Math
const step = 12

function contour(length, breadth, ideal, barriers, rate, weight) {
  const n = length / step + 1,
    m = breadth / step + 1
  const cost = new Float64Array(n * m)
  const trace = new Int8Array(n * m)
  for (const [x, y, rx, ry, penalty] of barriers) {
    const left = max(0, Math.ceil((x - rx) / step)),
      right = min(n - 1, (x + rx) / step)
    const low = max(0, Math.ceil((y - ry) / step)),
      high = min(m - 1, (y + ry) / step)
    for (let i = left; i <= right; i++) for (let j = low; j <= high; j++) cost[i * m + j] += penalty
  }
  let best = Infinity,
    at = 0
  for (let i = 0; i < n; i++) {
    const target = ideal(step * i)
    for (let j = 0; j < m; j++) {
      const k = i * m + j
      cost[k] += ((j * step - target) / 160) ** 2
      if (!i) continue
      let low = Infinity
      for (let t = max(-rate, -j); t <= min(rate, m - 1 - j); t++) {
        const alt = cost[k - m + t] + weight * t * t
        if (alt < low) {
          low = alt
          trace[k] = t
        }
      }
      cost[k] += low
      if (i === n - 1 && cost[k] < best) {
        best = cost[k]
        at = j
      }
    }
  }
  const heights = []
  for (let i = n - 1; i >= 0; i--) {
    heights[i] = step * at
    at += trace[i * m + at]
  }
  // A short filter rounds the transitions from slopes to level ground.
  const smoothed = heights.map(
    (_, i) => [1, 2, 3, 2, 1].reduce((s, a, k) => s + a * heights[min(n - 1, max(0, i + k - 2))], 0) / 9
  )
  return (x) => {
    const p = min(n - 1, max(0, x / step)),
      i = Math.floor(p)
    return smoothed[i] + (smoothed[min(n - 1, i + 1)] - smoothed[i]) * (p - i)
  }
}

const sources = [
  [2950, 2420, 1770, 1430],
  [3790, 2870, 2170, 1660],
  [2660, 2390, 2020, 1310],
  [2740, 2590, 2210, 1800],
]
export function terrain(w, marks, paths) {
  const hills = [],
    banks = []
  const avoid = (x, y, rx, ry, amount) => {
    hills.push([x, y - 45, rx + 22, ry + 72, amount])
    banks.push([y, x, ry + 42, rx + 86, amount])
  }
  const [mx, my] = monuments[w]
  avoid(mx, my, 180, 38, 300)
  for (const a of marks) {
    const { x, y, homeX: X, homeY: Y, size } = a
    avoid(X, Y, size * 0.53, 37, 5000)
    avoid(x, y, 48, 26, 110)
    for (let i = 1; i < 6; i++) avoid(x + ((X - x) * i) / 6, y + ((Y - y) * i) / 6, 25, 14, 8)
  }
  for (const { samples } of paths)
    for (const { x, y, angle } of samples) {
      hills.push([x, y - 44, 12, 75, 0.07 + 0.24 * abs(cos(angle))])
      banks.push([y, x, 16, 106, 0.21 + 1.1 * abs(sin(angle))])
    }
  const ridge = []
  for (let r = 0; r < 4; r++) {
    const salt = w * 1.3 + r * 4.32
    const levels = (x) =>
      2180 -
      r * 480 -
      x * 0.109 +
      113 * sin(0.0029 * x + salt) +
      54 * cos(0.0063 * x + r + w) +
      35 * sin(x * 0.009 + w)
    const ground = contour(W, H, levels, hills, 1, 0.33)
    const above = (x) => ground(x) + 7 * sin(x * 0.049 + salt) + 4 * cos(x * 0.087 + r) + 3 * cos(x * 0.12 + w)
    ridge.push(above)
    // Keep broad valleys between ledges, even where both sides bend.
    for (let x = 0; x <= W; x += step) hills.push([x, above(x) + H / 2 - 210, 6, H / 2, 2000])
  }
  const channel = (y) => {
    const k = y / 910,
      j = min(2, Math.floor(k)),
      points = sources[w]
    return points[j] + (points[j + 1] - points[j]) * (k - j) + 122 * sin(0.006 * y + w) + 35 * cos(0.013 * y + w * 3)
  }
  const stream = contour(H, W, channel, banks, 2, 0.54)
  const cliff = (x, y, margin = 0) =>
    ridge.some((r, i) => {
      const d = y - r(x)
      return d >= -margin - 10 && d < 85 + 5 * i + margin
    })
  return { ridge, stream, cliff }
}
