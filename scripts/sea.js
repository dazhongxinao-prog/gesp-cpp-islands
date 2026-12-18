// The shallow shelf follows the actual shoreline. Distances are measured in a
// foreshortened sea plane so both the surf and the rock wakes compress in Y.
function shelf(W, H, coast) {
  const mask = document.createElement('canvas')
  const width = (mask.width = Math.ceil(W / 4)),
    height = (mask.height = Math.ceil(H / 3))
  const c = mask.getContext('2d')
  c.scale(1 / 4, 1 / 3)
  const path = new Path2D(coast)
  c.fill(path)
  c.translate(0, 78)
  c.fill(path)
  const data = c.getImageData(0, 0, width, height).data
  const d = Float32Array.from({ length: width * height }, (_, i) => (data[4 * i + 3] > 90 ? 0 : 1e4))
  for (let k = 0; k < 2; k++) {
    const s = k ? -1 : 1
    for (let y = k ? height - 1 : 0; y >= 0 && y < height; y += s) {
      for (let x = k ? width - 1 : 0; x >= 0 && x < width; x += s) {
        const i = y * width + x
        if (!d[i]) continue
        let a = d[i]
        if (x - s >= 0 && x - s < width) a = Math.min(a, d[i - s] + 4)
        if (y - s >= 0 && y - s < height) {
          const j = i - s * width
          a = Math.min(a, d[j] + 4)
          if (x > 0) a = Math.min(a, d[j - 1] + 5.657)
          if (x < width - 1) a = Math.min(a, d[j + 1] + 5.657)
        }
        d[i] = a
      }
    }
  }
  return (x, y) => {
    const u = Math.max(0, Math.min(width - 1.01, x * 0.25 - 0.5)),
      v = Math.max(0, Math.min(height - 1.01, y / 3 - 0.5))
    const a = u | 0,
      b = v | 0,
      i = b * width + a,
      j = i + width
    return (d[i] + (d[i + 1] - d[i]) * (u - a)) * (1 - v + b) + (d[j] + (d[j + 1] - d[j]) * (u - a)) * (v - b)
  }
}

const palettes = [
  [
    [3, 112, 176],
    [0, 156, 195],
    [12, 203, 199],
    [143, 243, 212],
  ],
  [
    [11, 82, 159],
    [0, 131, 198],
    [20, 186, 201],
    [159, 245, 218],
  ],
  [
    [10, 82, 147],
    [1, 134, 193],
    [23, 190, 224],
    [174, 242, 255],
  ],
  [
    [5, 34, 89],
    [9, 66, 132],
    [7, 140, 174],
    [92, 227, 246],
  ],
]
const clamp = (t) => Math.min(1, Math.max(0, t))
const { abs, cos, sin, PI } = Math
function waves(ctx, w, W, H, dist, r) {
  const colors = palettes[w]
  const noise = Float32Array.from({ length: 65536 }, () => r() - 0.5)
  function field(x, y) {
    x += 32768
    y += 32768
    const i = x | 0,
      j = y | 0,
      k = (j & 255) * 256,
      m = ((j + 1) & 255) * 256,
      u = i & 255,
      v = (i + 1) & 255
    let fx = x - i,
      fy = y - j
    fx = fx * fx * (3 - 2 * fx)
    fy = fy * fy * (3 - 2 * fy)
    return (
      (noise[k + u] + (noise[k + v] - noise[k + u]) * fx) * (1 - fy) +
      (noise[m + u] + (noise[m + v] - noise[m + u]) * fx) * fy
    )
  }
  // Blend several wave trains at different angles. Pinched crests catch
  // small glints of sunlight, strongest in the left hand reflection.
  const plate = document.createElement('canvas')
  const width = (plate.width = Math.ceil(W * 0.75)),
    height = (plate.height = Math.ceil(H * 0.75))
  const p = plate.getContext('2d'),
    pixels = p.createImageData(width, height),
    rgb = pixels.data
  const moon = w === 3
  for (let j = 0; j < height; j++) {
    const y = (j * H) / height,
      offset = moon ? W * 0.164 - y * 0.13 : W * 0.072 - y * 0.045
    for (let i = 0; i < width; i++) {
      const x = (i * W) / width,
        k = 4 * (j * width + i)
      const d = dist(x, y)
      const large = field(x / 463, y / 264)
      const swell = field(x / 159, y / 90 + large * 1.2)
      const h = large * 1.3 + swell * 0.65
      const depth = clamp(1 - d / 632 + 0.24 * h) * 2.42 + 0.28
      const channel = clamp(0.32 - 0.38 * h)
      const v0 = y + x * 0.228 + 36 * h
      const v = v0 + 8 * field(x / 57, v0 / 38) + 4 * field(x / 22, y / 14)
      const broad = field(x / 100, v / 28)
      const chop = field(x / 43 + y / 53, v / 16)
      const roll = field(x / 53, (y - x * 0.22) / 20)
      const wrinkle = field(x / 11, v / 5)
      const spray = field(x / 4.5, v / 2.2)
      const crest = clamp(1 - abs(broad + 0.5 * chop + 0.17 * roll + wrinkle * 0.19 + spray * 0.073) / 0.079)
      const cross = clamp(1 - abs(roll + chop * 0.27 + wrinkle * 0.05) / 0.042)
      const light = clamp(1 - abs(x - offset) / (moon ? 450 : 860)) * clamp(1 - y / (moon ? 1410 : 2040))
      const halo = light * light
      const ripple = broad + chop + roll * 0.49 + wrinkle * 0.61 + spray * 0.34
      const band = clamp((crest * 0.62 + 0.28 * cross) * (0.68 + ripple * 1.65 + roll))
      const sun = clamp((crest * 0.64 + band + wrinkle * 0.35 + spray * 0.19 + halo * 0.68 - 1.12) * 4)
      const depthWithCaustics = Math.min(2.99, Math.max(0, depth + 0.43 * h + 0.16 * ripple))
      const index = depthWithCaustics | 0
      const fade = depthWithCaustics - index
      // Broken waves advance in three uneven, lace-edged bands.
      let foam = 0,
        glow = 0
      if (d < 185) {
        const runup = d + 19 * swell + 8 * chop + 8 * roll + 6 * wrinkle + 2.5 * spray
        const edge = abs(runup - 26)
        const burst = abs(runup - 59 - 17 * large)
        const crest2 = abs(runup - 115 - 38 * large - 14 * swell)
        glow = clamp(1 - edge / 48) * 0.45 + clamp(1 - burst / 29) * 0.21
        foam = Math.max(
          clamp(1 - edge / 9) * clamp(0.68 + roll * 0.4 + spray * 0.74),
          clamp(1 - burst / 5.5) * clamp(0.48 + swell + roll + wrinkle * 0.3),
          clamp(1 - crest2 / 3.6) * clamp(1.8 * swell + roll + 0.11)
        )
        foam = clamp(2.15 * foam + (roll + spray + wrinkle + broad * 0.3) * glow * 1.89)
      }
      const shine = (ripple * 18 + band * 58 + halo * (moon ? 82 : 56)) * (1 - channel * 0.39)
      const glint = clamp(foam + sun + 0.45 * glow)
      const a = colors[index],
        b = colors[index + 1]
      rgb[k] = (a[0] + (b[0] - a[0]) * fade + shine * 0.75) * (1 - glint) + glint * 249
      rgb[k + 1] = (a[1] + (b[1] - a[1]) * fade + shine) * (1 - glint) + glint * 255
      rgb[k + 2] =
        (a[2] + (b[2] - a[2]) * fade + shine * 1.11) * (1 - glint) + glint * (moon ? 255 : 240 + 15 * (1 - light))
      rgb[k + 3] = 255
    }
  }
  p.putImageData(pixels, 0, 0)
  ctx.drawImage(plate, 0, 0, W, H)
}

export function paintSea(ctx, w, W, H, coast) {
  const c = ctx
  c.save()
  try {
    c.globalAlpha = 1
    let state = 30954287 + w * 13173
    const r = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
    const pick = (arr) => arr[(r() * arr.length) | 0]
    const dist = shelf(W, H, coast)
    waves(c, w, W, H, dist, r)
    c.lineJoin = c.lineCap = 'round'
    const poly = (color, ...vs) => {
      c.fillStyle = color
      c.beginPath()
      for (let i = 0; i < vs.length; i += 2) c.lineTo(vs[i], vs[i + 1])
      c.closePath()
      c.fill()
    }
    const oval = (color, x, y, rx, ry, a = 0) => {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, rx, ry, a, 0, PI * 2)
      c.fill()
    }
    const stroke = (color, d, ...vs) => {
      c.strokeStyle = color
      c.lineWidth = d
      c.beginPath()
      for (let i = 0; i < vs.length; i += 2) c.lineTo(vs[i], vs[i + 1])
      c.stroke()
    }
    const glow = (x, y, rx, ry, from, to) => {
      c.save()
      c.translate(x, y)
      c.scale(rx, ry)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, from)
      g.addColorStop(1, to)
      oval(g, 0, 0, 1, 1)
      c.restore()
    }
    // Speckles of airborne foam along the more exposed wave breaks.
    for (let i = 0; i < 66000; i++) {
      const x = r() * W,
        y = r() * H,
        d = dist(x, y)
      if (d < 7 || d > 77) continue
      const n = 1 + r() * 4
      oval('#ffffff9a', x, y, n, n * 0.5, r() - 0.5)
      oval('#ffffffcc', x + n * 2, y - n * 0.35, n * 0.4, n * 0.3)
    }
    const rocky = [
      ['#253d59', '#57637a', '#947a71', '#cc9e79', '#f3c794', '#ffebbe'],
      ['#292e56', '#494568', '#775768', '#bd7366', '#e7a66a', '#ffe0a4'],
      ['#124482', '#2962a0', '#4b88c9', '#73c5ee', '#c2efff', '#fff'],
      ['#24335f', '#535183', '#75679a', '#ab91ad', '#e2bfba', '#ffecd7'],
    ][w]
    function ripple(x, y, n, s = 0) {
      const shell = (t, k) => {
        const l = n * k * (1 + 0.04 * cos(t * 7 + s) + 0.032 * sin(t * 14 + s) + 0.019 * sin(t * 31 + s))
        return [x + cos(t) * l, y + sin(t) * l * 0.39]
      }
      for (const k of [1, 1.19, 1.45]) {
        for (let i = 0; i < 7; i++) {
          const t = r() * PI * 2,
            l = 0.17 + r() * (k === 1 ? 2 : 0.85)
          const pts = []
          for (let a = t; a < t + l; a += 0.025) pts.push(...shell(a, k))
          stroke(k === 1 ? '#fbfffe' : '#ebffffbd', 1 + r() * (k === 1 ? 3 : 1.3), ...pts)
        }
      }
      for (let i = 0; i < 43; i++) {
        const [a, b] = shell(r() * PI * 2, 0.92 + r() * 0.42)
        oval('#dfffffd4', a, b, r() * 2.8 + 0.5, r() * 1.6 + 0.2, -0.29)
      }
    }
    function shard(x, y, s, ratio) {
      c.save()
      c.translate(x, y)
      c.scale(s / 50, (s / 50) * ratio)
      const dx = r() * 27 - 14,
        h = 36 + r() * 28
      const [ink, dark, mid, clay, cream, rim] = rocky
      poly(ink, -53, 0, -37, -h * 0.68, dx - 8, -h, dx + 15, -h + 3, 39, -h * 0.5, 50, -5, 35, 7, 10, 9, -35, 7)
      poly(dark, dx + 10, -h + 4, 39, -h * 0.48, 49, -5, 30, -2, 14, -h * 0.21)
      poly(mid, -52, 0, -37, -h * 0.68, dx - 8, -h, dx + 11, -h + 4, 13, -h * 0.45, 7, 9, -26, 6)
      poly(clay, -51, -1, -36, -h * 0.66, dx - 8, -h, -4, -h * 0.52, -20, -h * 0.32, -23, 5, -41, 3)
      poly(cream, -49, -2, -36, -h * 0.67, dx - 8, -h, -14, -h * 0.49, -25, -h * 0.28, -41, -h * 0.22)
      poly(rim, -37, -h * 0.67, dx - 8, -h, dx + 14, -h + 3, dx - 8, -h + 7)
      poly(ink, -21, 4, -15, -h * 0.31, -11, -h * 0.32, -21, -h * 0.12)
      poly(dark, -7, 6, 10, -h * 0.43, dx + 12, -h + 8, 23, -h * 0.5, 9, -h * 0.35, 3, 8)
      poly(mid, 23, -h * 0.68, 35, -h * 0.51, 41, -h * 0.12, 33, -h * 0.27)
      poly('#d8ffff96', -52, -3, -34, 1, -22, 7, 8, 8, 23, 4, 45, 0, 12, 11, -38, 7)
      c.restore()
    }
    function colony(x, y, sz) {
      glow(x, y, sz * 2.4, sz * 1.3, '#06487299', '#063f6900')
      const hue = pick(['#5adfa7', '#19d5c7', '#73c2a7', '#7dbade', '#bc87bf'])
      for (let j = 0; j < 12; j++) {
        const a = r() * 6.28,
          l = r() * sz
        const px = x + cos(a) * l,
          py = y + sin(a) * l * 0.65 - r() * sz * 0.1
        const n = sz * (0.12 + r() * 0.22)
        oval('#05386451', px + 4, py + n * 0.5, n * 1.38, n * 0.72)
        if (j % 4 === 0) {
          for (let k = 0; k < 7; k++) {
            const a = PI * (1 + k * 0.167)
            const u = px + cos(a) * n * 1.2,
              h = py + sin(a) * n
            stroke('#08507697', n * 0.37, px, py + n * 0.3, u, h)
            stroke(hue + 'c7', n * 0.22, px, py, u, h)
            oval('#c7fff9bc', u, h, n * 0.12, n * 0.08)
          }
          continue
        }
        for (let k = 0; k < 8; k++) {
          const q = PI * 0.25 * k
          const xx = px + cos(q) * n * 0.77,
            yy = py + sin(q) * n * 0.36
          oval('#083a6468', xx, yy + n * 0.23, n * 0.58, n * 0.29)
          oval(hue + '95', xx, yy, n * 0.59, n * 0.3)
          stroke('#13477375', 1, xx, yy, px, py)
          oval('#d3ffff71', xx - 2, yy - 1, 1.7, 1.3)
        }
      }
      glow(x, y, sz * 2.1, sz * 1.5, w === 3 ? '#0376a362' : '#27d6c959', '#10bde500')
    }
    for (let i = 0; i < 680; i++) {
      const x = r() * W,
        y = r() * H,
        d = dist(x, y)
      if (d < 113 || d > 445 || (x < 1210 && y > 2050)) continue
      colony(x, y, 19 + r() * 45)
    }
    const moss = [
      ['#338451', '#8dd548', '#e8ff79'],
      ['#a3592b', '#db9026', '#ffdf5c'],
      ['#76b8ef', '#ccdff7', '#fff'],
      ['#146268', '#4cb799', '#cbec7b'],
    ][w]
    function trees(x, y, n) {
      c.save()
      c.translate(x, y)
      c.scale(n / 100, n / 100)
      if (w === 0) {
        const q = r() > 0.5 ? 1 : -1
        c.scale(q, 1)
        stroke('#5a3b34', 8, 0, 0, 3, -18, 7, -39, 18, -76)
        stroke('#cfa057', 4, -2, -3, 1, -18, 5, -39, 16, -75)
        for (let i = 0; i < 8; i++) {
          c.save()
          c.translate(18, -76)
          c.scale(i % 2 ? -1 : 1, 1)
          c.rotate(-0.38 + 0.28 * (i >> 1))
          const path = new Path2D('M0 0 Q20 -31 49 12 L38 6 L38 2 L36 5 L26 1 L26 -4 L22 1 Q12 -5 0 0')
          c.fillStyle = '#1c633c'
          c.fill(path)
          c.translate(0, -3)
          c.fillStyle = i < 4 ? '#7db72d' : '#469342'
          c.fill(path)
          stroke('#c4f560', 1.7, 0, -2, 13, -10, 27, -8, 38, -2)
          c.restore()
        }
      } else if (w === 2) {
        for (let j = 0; j < 3; j++) {
          c.save()
          c.translate(j === 2 ? -23 : 18 * j, 0)
          c.scale(1 - j * 0.18, 1 - j * 0.18)
          stroke('#493751', 6, 0, 0, 0, -42)
          for (let i = 0; i < 4; i++) {
            const t = -8 - i * 17,
              s = 27 - 4 * i
            poly('#183e73', -s, t - 4, 0, t - s * 1.8, s, t - 6, 0, t + 1)
            poly(
              '#c2e9ff',
              -s - 2,
              t - 7,
              0,
              t - s * 1.8 - 5,
              s + 1,
              t - 10,
              17 - i * 4,
              t - 13,
              3,
              t - 8,
              -4,
              t - 12
            )
            poly('#fff', -s, t - 7, 0, t - s * 1.8 - 5, -3, t - 13)
          }
          c.restore()
        }
      } else {
        const leaves =
          w === 1 ? ['#b34115', '#dd5220', '#fbaf1b', '#ffe065'] : ['#5c276d', '#91378f', '#d480eb', '#fed9ff']
        stroke('#422544', 9, 0, 0, -6, -36, 5, -67)
        stroke('#764452', 5, 0, -20, -25, -57)
        stroke('#764452', 5, -4, -24, 26, -56)
        for (let j = 0; j < 26; j++) {
          const a = r() * 6.28,
            l = r() * 34,
            b = cos(a) * l,
            z = sin(a) * l * 0.61 - 54
          oval(leaves[0], b, z + 6, 13, 11)
        }
        for (let j = 0; j < 105; j++) {
          const a = r() * 6.28,
            l = Math.sqrt(r()) * 38,
            b = cos(a) * l,
            z = sin(a) * l * 0.59 - 57
          oval(leaves[z + b * 0.15 < -60 ? 2 : 1], b, z, 8, 6)
          oval(leaves[3], b - 2, z - 3, 4, 2.2)
        }
      }
      c.restore()
    }
    const atolls = []
    function atoll(x, y, n, grown) {
      glow(x, y, n * 2.9, n * 1.37, '#39fff9b4', '#34fff500')
      for (let i = 0; i < 30; i++) {
        const t = r() * 6.28
        oval('#0a427550', x + cos(t) * n, y + n * (r() * 0.7 + 0.1), r() * 16 + 7, 1 + r() * 4)
      }
      oval('#0e477d93', x + 7, y + n * 0.19, n * 1.06, n * 0.38)
      ripple(x, y, n * 1.07, r() * 6)
      if (grown) {
        for (let i = 0; i < 9; i++) {
          const t = (i / 8) * 2 - 1
          shard(x + n * t * 0.86, y + 0.3 * n * (1 - t * t), n * (0.25 + r() * 0.13), 1.06 + r())
        }
        oval(moss[0], x, y - n * 0.28, n * 0.71, n * 0.29)
        for (let j = 0; j < 90; j++) {
          const t = r() * 6.28,
            l = Math.sqrt(r()) * n
          const b = x + cos(t) * l * 0.72,
            z = y - n * 0.36 + sin(t) * l * 0.29
          oval(j > 79 ? moss[2] : moss[1], b, z, n * 0.105, n * 0.068)
          if (j % 5 === 0) oval(pick(['#fff', '#ff8566', '#ffe479']), b - 2, z - 3, 2.5, 2)
        }
        for (let i = 0; i < 90; i++) {
          const a = r() * PI * 2,
            l = Math.sqrt(r()) * 0.67 * n
          const px = x + cos(a) * l,
            py = y - n * 0.36 + sin(a) * l * 0.33
          oval(pick(moss), px, py, 1 + r() * 3, 0.5 + r() * 2)
        }
        oval('#293f5d66', x + n * 0.13, y - n * 0.26, n * 0.33, n * 0.09, -0.13)
        trees(x, y - n * 0.26, n * (0.91 + r() * 0.41))
        for (const s of [-1, 1]) shard(x + s * n * 0.72, y + n * 0.18, n * 0.33, 0.8 + r() * 0.4)
      } else {
        shard(x + 6, y - 4, n * 0.73, 0.76 + r() * 0.59)
        shard(x - n * 0.65, y + n * 0.09, n * 0.32, 0.74 + r() * 0.5)
        shard(x + n * 0.6, y + n * 0.21, n * 0.32, 0.88)
      }
      for (let i = 0; i < 29; i++) {
        const t = r() * PI,
          dx = n * cos(t),
          dy = n * sin(t) * 0.38
        oval('#edffffd9', x + dx, y + dy, n * (0.015 + 0.085 * r()), n * (0.009 + 0.024 * r()), 0.4 * cos(t))
        oval('#dfffffc4', x + dx, y + dy + 3, 1.2, 1)
      }
      for (let i = 0; i < 2; i++) {
        const t = r() * 6.28
        const b = x + cos(t) * n * 1.47,
          z = y + sin(t) * n * 0.73,
          s = n * (0.12 + r() * 0.23)
        ripple(b, z, s * 1.12, t)
        shard(b, z, s, 0.67 + r() * 0.5)
      }
      atolls.push({ x, y, n })
    }
    for (let i = 0; i < 2100 && atolls.length < 26; i++) {
      const x = r() * W,
        y = r() * H
      const grown = atolls.length < 4 && i < 900
      const n = grown ? 68 + r() * 35 : 16 + r() * 29,
        d = dist(x, y)
      if (x < n * 2 || x > W - n * 2 || y < n * 1.8 || y > H - n || d < n * 1.7 + 86 || d > 740) continue
      if ((x > 290 && x < 1280 && y > 1990 && y < 2870) || (x < 1200 && y < 660)) continue
      if (atolls.some((a) => Math.hypot(a.x - x, (a.y - y) * 1.42) < 2 * (a.n + n) + (grown ? 880 : 220))) continue
      atoll(x, y, n, grown)
    }
    // Jagged flecks break up long reflections without a regular texture tile.
    const moon = w === 3
    const xx = W * (moon ? 0.164 : 0.072)
    for (let i = 0; i < 5200; i++) {
      const x = r() * W,
        y = r() * H
      if (dist(x, y) < 12) continue
      const l = 2 + r() ** 3 * 27,
        t = sin(x * 0.01 + y * 0.06) * 0.9
      stroke(
        pick(['#eeffff42', '#04386c28', '#a5ffff29', '#d7ffff47']),
        0.6 + r() * 1.6,
        x - l,
        y + t + 3,
        x - l * 0.25,
        y - t,
        x + l * 0.28,
        y + t,
        x + l,
        y - t - 3
      )
    }
    for (let i = 0; i < 1240; i++) {
      const y = (moon ? 210 : 28) + r() ** 1.8 * (moon ? 800 : 1050)
      const x = xx - y * (moon ? 0.13 : 0.045) + (r() - 0.5) * (r() + 0.15) * (moon ? 630 : 930)
      if (dist(x, y) < 60) continue
      const l = 2 + r() ** 2 * 20,
        t = 1 + r() ** 2 * 4
      const dye = moon ? '#edf8ff' : '#fffdd2'
      c.globalAlpha = 0.08 + r() * 0.79 * clamp(1.3 - y / 1080)
      poly(dye, x - l, y + 2, x - l * 0.31, y - t, x + l, y - 3, x + l * 0.4, y + t * 0.31, x - l * 0.35, y + t)
    }
    c.globalAlpha = 1
    if (moon) {
      const y = H * 0.043,
        n = 69
      glow(xx, y, 345, 245, '#a8ccffad', '#83cdff00')
      glow(xx, y, 130, 130, '#fff', '#d1e8ff00')
      oval('#fffbf5', xx, y, n, n)
      c.save()
      c.beginPath()
      c.arc(xx, y, n - 5, 0, PI * 2)
      c.clip()
      for (let j = 0; j < 40; j++) {
        const x = xx + (r() - 0.5) * n * 1.7,
          b = y + (r() - 0.6) * n * 1.4
        for (let k = 0; k < 3; k++) oval('#c9bdd028', x + r() * 13, b + r() * 12, 4 + r() * 12, 4 + r() * 8)
      }
      c.restore()
    }
    for (let i = 0; i < 237; i++) {
      const x = W * r(),
        y = H * r()
      if (dist(x, y) < 50) continue
      const l = r() * 8 + 3
      glow(x, y, l * 3, l * 2, '#adffff86', '#e6ffff00')
      poly(
        '#f6fffff2',
        x,
        y - l,
        x + l * 0.19,
        y - 1,
        x + l * 1.43,
        y,
        x + 1,
        y + 1,
        x,
        y + l,
        x - 1,
        y + 1,
        x - l * 1.43,
        y,
        x - 1,
        y - 1
      )
    }
  } finally {
    c.restore()
  }
}
