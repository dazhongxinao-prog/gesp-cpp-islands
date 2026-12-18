import { render } from 'preact'
import { Building } from '../src/buildings'
import { makeScenery } from '../src/scenery'
import { islandArt } from '../src/isle-art.js'
import { paintSea } from './sea.js'
import { terrain } from './relief.js'
import { W, H, coasts, isles, road, trails, monuments } from '../src/world.js'

const colors = [
  {
    rock: ['#38404d', '#67504d', '#945d47', '#bb8262', '#e3af79', '#ffe4af'],
    soil: ['#449539', '#7dbd36', '#acd951', '#dbed68'],
    rim: '#c9ed60',
    water: ['#084f84', '#0e9cd6', '#36def2', '#fffed1'],
  },
  {
    rock: ['#2b2944', '#563648', '#794539', '#a95236', '#d58646', '#ffce74'],
    soil: ['#967045', '#ba983e', '#e2b447', '#ffdc72'],
    rim: '#f4cb43',
    water: ['#801c25', '#e93e0b', '#ff9527', '#fff598'],
  },
  {
    rock: ['#193062', '#2d568b', '#477fb3', '#7cb8df', '#aff1ff', '#fafbff'],
    soil: ['#78beef', '#b8e6ff', '#defaff', '#fff'],
    rim: '#fff',
    water: ['#1848b8', '#0892e8', '#7beeff', '#fff'],
  },
  {
    rock: ['#171942', '#28235c', '#423277', '#695297', '#947abb', '#fbc1f3'],
    soil: ['#19346e', '#344693', '#6d61b0', '#9181ca'],
    rim: '#bba1f4',
    water: ['#341680', '#8046e7', '#5ccdf6', '#fff5ff'],
  },
]
const paper = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const { abs, min, max, round, floor, sin, cos, PI } = Math
const measure = (d) => {
  const r = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  r.setAttribute('d', d)
  return r
}
window.paint = async (w) => {
  const canvas = paper(W, H),
    c = canvas.getContext('2d', { alpha: false })
  const { rock, soil, rim, water } = colors[w],
    landmarks = isles[w],
    coast = coasts[w],
    island = new Path2D(coast)
  const art = { ...(await makeScenery(w)), ...(await islandArt(w)) }
  let seed = 11741 + w * 1023
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[floor(rand() * a.length)]
  const g = (x, y, X, Y, stops) => {
    const gradient = c.createLinearGradient(x, y, X, Y)
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color))
    return gradient
  }
  const dot = (x, y, rx, ry, k, a = 0) => {
    c.beginPath()
    c.ellipse(x, y, rx, ry, a, 0, PI * 2)
    c.fillStyle = k
    c.fill()
  }
  const stroke = (p, k, n) => {
    c.lineWidth = n
    c.strokeStyle = k
    c.stroke(p)
  }
  const fill = (p, k) => {
    c.fillStyle = k
    c.fill(p)
  }
  const poly = (pts, k) => {
    c.beginPath()
    for (const [x, y] of pts) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = k
    c.fill()
  }
  function draw(img, x, y, n, flip = false) {
    c.save()
    c.translate(x, y)
    if (flip) c.scale(-1, 1)
    c.drawImage(img, -n * 0.5, -n * 0.94, n, n)
    c.restore()
  }
  c.lineCap = c.lineJoin = 'round'
  paintSea(c, w, W, H, coast)
  c.save()
  c.translate(0, 84)
  stroke(island, '#fff9d9', 53)
  stroke(island, w === 2 ? '#d8fbff' : '#fed989', 44)
  stroke(island, w === 2 ? '#73c9f6' : '#c99150', 20)
  c.restore()

  // Build steep rock faces from the upper rim down to the shadow line.
  // Light from the left catches one side of each fractured column.
  function ledge(path, h) {
    const path2d = new Path2D(path),
      ruler = measure(path),
      len = ruler.getTotalLength()
    const at = (n) => ruler.getPointAtLength(n)
    c.save()
    c.translate(0, h + 7)
    fill(path2d, rock[1])
    stroke(path2d, '#16223f66', 8)
    c.restore()
    let a = at(0)
    const lean = sin(w * 1.3) * 15 - 8
    for (let d = 0; d < len;) {
      d += 16 + rand() * 40
      const b = at(min(d, len))
      const u = lean - 10 + rand() * 18,
        v = h * (0.89 + 0.22 * rand())
      const x = (a.x + b.x) / 2 + u * 0.38 - 4,
        y = (a.y + b.y) * 0.5 + v * 0.48
      const bl = [a.x + u - 3, a.y + v],
        br = [b.x + u + 3, b.y + v]
      const tl = [a.x - 6, a.y - 10],
        tr = [b.x + 5, b.y - 8]
      let tone = 1 + floor(rand() * 3)
      if (abs(b.x - a.x) < 10) tone = 1
      poly([tl, tr, br, bl], rock[tone])
      poly([tl, [x, y], bl], rock[max(0, tone - 1)])
      poly([tr, [x, y], br], rock[min(5, tone + 1)])
      if (rand() < 0.72) poly([bl, [x, y + rand() * 20], br], rock[tone - 1] + 'ba')
      if (rand() < 0.57) poly([[x + 3, y - 3], tr, [x + 11, y + 3]], rock[tone + 2])
      if (rand() < 0.56) dot(bl[0], bl[1], 8 + rand() * 21, 3 + rand() * 7, rock[tone])
      if (rand() < 0.22) {
        const lx = a.x + u,
          ly = a.y + v * 0.71,
          dx = 5 + rand() * 12,
          dy = 3 + rand() * 9
        poly(
          [
            [lx - dx, ly],
            [lx - 4, ly - dy],
            [lx + dx, ly + 1],
            [lx + 2, ly + dy * 0.6],
          ],
          rock[tone + 1]
        )
        poly(
          [
            [lx - dx, ly],
            [lx - 4, ly - dy],
            [lx + 2, ly + dy * 0.6],
          ],
          rock[tone - 1]
        )
      }
      a = b
    }
    c.save()
    c.translate(0, 12)
    stroke(path2d, rock[0] + '99', 16)
    c.restore()
    fill(path2d, soil[1])
    stroke(path2d, rim, 8)
  }
  function grass(path, top, bottom) {
    c.save()
    c.clip(path)
    const swath = bottom - top
    c.fillStyle = g(0, top, 130, bottom, soil)
    c.fillRect(0, top, W, swath)
    for (let j = 0; j < swath * 1.9; j++) {
      const x = rand() * W,
        y = top + rand() * swath,
        r = rand() ** 2 * 165 + 8
      c.globalAlpha = 0.05 + rand() * 0.18
      dot(x, y, r, r * (0.24 + rand() * 0.45), pick(soil), rand() * 0.54 - 0.32)
    }
    c.globalAlpha = 1
    for (let j = 0; j < swath * 10; j++) {
      const x = rand() * W,
        y = top + rand() * swath,
        r = 1 + rand() * 4
      const tint = pick(['#fff9a987', '#ffffff7e', '#04264d28', '#0f573637'])
      dot(x, y, 1.5 * r, 0.67 * r, tint)
      if (j % 7 === 0) {
        dot(x - 3, y - 3, 1.5, 6, tint, -0.72)
        dot(x + 1, y - 4, 1.4, 6, tint, 0.48)
      }
    }
    c.restore()
  }
  ledge(coast, 79)
  grass(island, 60, 2640)
  c.save()
  c.clip(island)
  // Plot every surface on the same survey as the live player, including the
  // planks on curved bridges and the stone stairs across the contours.
  const clear = []
  const paths = trails
    .filter(([a]) => a.w === w)
    .map(([a, b]) => {
      const d = road(a, b),
        ruler = measure(d),
        len = ruler.getTotalLength()
      const samples = []
      for (let i = 0; i < len; i += 7) {
        const p = ruler.getPointAtLength(i),
          q = ruler.getPointAtLength(min(i + 1, len))
        const pt = { x: p.x, y: p.y, angle: Math.atan2(q.y - p.y, q.x - p.x), i }
        samples.push(pt)
        clear.push(pt)
      }
      return { a, b, samples, path: new Path2D(d), side: b.l?.branch || b.guardian, len }
    })
  const { ridge, stream, cliff } = terrain(w, landmarks, paths)
  const lipPoints = (f) => Array.from({ length: W / 6 + 1 }, (_, i) => i * 6 + ',' + round(f(i * 6)))
  for (const [r, contour] of ridge.entries()) {
    const lip = 'M' + lipPoints(contour).join('L') + 'L' + W + ' -300L0 -300Z'
    ledge(lip, 64 + 5 * r)
    grass(new Path2D(lip), 0, 2500 - r * 425)
    for (let j = 0; j < 840; j++) {
      const x = rand() * W,
        y = contour(x) - 3
      dot(x, y, rand() * 12 + 3, rand() * 8 + 1, pick([rim, soil[2], soil[1], soil[3]]))
    }
  }
  const river = new Path2D(),
    falls = []
  river.moveTo(stream(0), 0)
  for (let y = 6; y <= H; y += 6) {
    const x = stream(y)
    river.lineTo(x, y)
    if (ridge.some((f) => abs(f(x) - y) < 5) && (!falls.length || y - falls.at(-1)[1] > 180)) falls.push([x, y])
  }
  for (const [n, k] of [
    [113, rock[1]],
    [105, rock[4]],
    [95, water[3]],
    [86, water[2]],
    [75, water[1]],
    [49, water[0]],
    [39, water[1]],
  ])
    stroke(river, k, n)
  for (let i = 0; i < 3050; i++) {
    const y = rand() * H,
      x = stream(y) + rand() * 79 - 39
    dot(
      x,
      y,
      1 + rand() * 7,
      1 + rand() * 2,
      rand() < 0.44 ? water[3] + '77' : water[0] + '39',
      rand() * 0.25 - 0.125
    )
  }
  for (const [x, y] of falls) draw(art.fall, x, y + 104, 150)
  c.restore()

  // Individual short approaches from the centre of the route to the doorstep.
  for (const { x, y, homeX: X, homeY: Y } of landmarks) {
    const approach = new Path2D('M' + x + ' ' + y + 'L' + X + ' ' + Y)
    stroke(approach, '#915f3980', 31)
    stroke(approach, '#ffecad', 26)
    stroke(approach, '#deb174', 22)
    c.setLineDash([8, 3])
    stroke(approach, '#ffe3a7', 20)
    c.setLineDash([])
    for (let i = 0; i <= 12; i++) clear.push({ x: x + ((X - x) * i) / 12, y: y + ((Y - y) * i) / 12 })
  }
  for (const [edge, color, spur] of [
    [11, '#633e2a46', '#512f5947'],
    [5, '#b27b3f', '#7955a8'],
    [1, '#fff6c9', '#fff1ff'],
    [-6, '#ffda89', '#dcbdf9'],
  ]) {
    for (const { side, path } of paths) stroke(path, side ? spur : color, (side ? 29 : 47) + edge)
  }
  let bridges = 0
  c.lineWidth = 154
  for (const { samples, side, len } of paths) {
    let rail
    const width = side ? 17 : 25
    // Sample on the fixed world canvas before translating to each plank.
    const onBridge = samples.map((p) => c.isPointInStroke(river, p.x, p.y))
    for (const [j, p] of samples.entries()) {
      const { x, y, angle, i } = p
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      if (onBridge[j]) {
        if (!rail) bridges++
        const h = width + 6
        c.fillStyle = '#703f30'
        c.fillRect(-5, -h - 1, 10, h * 2 + 2)
        c.fillStyle = j % 3 ? '#d59050' : '#ebb664'
        c.fillRect(-3.5, -h, 6, h * 2)
        c.fillStyle = '#ffdf93'
        c.fillRect(-3.5, -h, 1.5, h * 2)
        for (const s of [-1, 1]) {
          const z = h * s
          c.fillStyle = '#733e30'
          c.fillRect(-5, z - 4, 10, 8)
          c.fillStyle = '#ffcc6a'
          c.fillRect(-5, z - 2, 10, 3)
          if (!rail || !onBridge[j + 1] || j % 5 === 0) {
            dot(0, z, 6, 6, '#542d2c')
            dot(0, z - 1, 4, 4, '#ffcc74')
            dot(-1, z - 2, 2, 2, '#fff0ad')
          }
        }
        rail = true
      } else {
        rail = false
        if (cliff(x, y, 8)) {
          c.fillStyle = '#aa6c3f'
          c.fillRect(-4, -width, 8, width * 2)
          c.fillStyle = '#f5bf7e'
          c.fillRect(-3, -width + 1, 5, width * 2 - 2)
          c.fillStyle = '#fff3bd'
          c.fillRect(-3, -width + 2, 2, width * 2 - 4)
        } else {
          dot(
            rand() * 6 - 3,
            (rand() - 0.5) * width * 1.4,
            rand() * 4 + 2,
            rand() * 2 + 1,
            pick(['#fffef974', '#b9854245'])
          )
          if (!side && abs(i - len * 0.52) < 3.5) {
            const arrow = new Path2D('M-6 -8 L4 0 L-6 8')
            stroke(arrow, '#fff8dc', 10)
            stroke(arrow, '#b57536', 5)
          }
        }
      }
      c.restore()
    }
  }
  if (!bridges) throw Error('No river crossings on island ' + w)
  console.log(w, 'bridges', bridges)
  // Stone circles make it easy to see where each strand joins the main road.
  for (const a of landmarks) {
    const { x, y } = a,
      k = a.l?.branch
    const rx = k ? 24 : 33,
      ry = k ? 16 : 22
    dot(x, y + 3, rx + 1, ry + 1, k ? '#8d65a7' : '#b37d42')
    dot(x, y, rx, ry, k ? '#fdf4ff' : '#fff4c8')
    dot(x, y - 1, rx - 4, ry - 3, k ? '#ba91e6' : '#e8b066')
    dot(x, y, rx - 6, ry - 5, k ? '#e6c7ff' : '#ffdc90')
    const rose = new Path2D('M0 -11 L4 -3 L16 0 L4 3 L0 11 L-4 3 L-16 0 L-4 -3 Z')
    c.save()
    c.translate(x, y)
    fill(rose, k ? '#9870bb' : '#ce8b41')
    c.restore()
  }
  const sprites = [],
    occupied = []
  const grid = new Map()
  for (const pt of clear) {
    const k = floor(pt.y / 180)
    if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push(pt)
  }
  const [mx, my] = monuments[w]
  const overhang = (x, y, n, h = 1) => {
    // Check the whole base, including both outer corners of the shadow.
    for (const dx of [-0.5, -0.33, -0.16, 0, 0.16, 0.33, 0.5]) {
      const u = x + n * dx
      const margin = 4 + n * 0.1 * h
      if (
        !c.isPointInPath(island, u, y + margin) ||
        !c.isPointInPath(island, u, y - margin) ||
        cliff(u, y, margin) ||
        abs(u - stream(y)) < 61 + margin
      )
        return true
    }
    return false
  }
  for (const a of landmarks) {
    if (overhang(a.homeX, a.homeY, a.size)) throw Error('Invalid building site: ' + w + ' / ' + a.key)
  }
  const start = landmarks[0]
  const near = (x, y, n) => {
    if (abs(x - mx) < (370 + n) * 0.47 && y < my + 50 && y > my - 410) return true
    if (abs(x - start.x + 83) < 148 + n * 0.38 && y > start.y - 6) return true
    for (let j = floor((y - n * 0.9 - 45) / 180); j <= floor((y + 40) / 180); j++) {
      if (grid.get(j)?.some((p) => abs(p.x - x) < n * 0.4 + 32 && y - p.y > -34 && y - p.y < n * 0.83 + 14))
        return true
    }
    return landmarks.some(
      (a) =>
        (abs(x - a.homeX) < (a.size + n) * 0.48 + 7 &&
          y - a.homeY > -a.size * 0.92 - 17 &&
          y - a.homeY < n * 0.88 + 31) ||
        (abs(x - a.x) < n * 0.45 + 54 && abs(y - a.y) < n * 0.68 + 40)
    )
  }
  const plant = (x, y, n, key) => {
    if (y < n * 0.9 || !c.isPointInPath(island, x, y) || near(x, y, n)) return
    if (abs(x - stream(y)) < 63 + n * 0.37) return
    if (key === 'house' && overhang(x, y, n)) return
    if (key === 'peak' && overhang(x, y, n * 0.64, 0.65)) return
    if ((key === 'tree' || key === 'grove') && cliff(x, y, 3)) return
    if (
      occupied.some((t) => {
        const house = t.key === 'house' || key === 'house'
        return abs(t.x - x) < (t.n + n) * (house ? 0.38 : 0.255) && abs(t.y - y) < (t.n + n) * (house ? 0.28 : 0.16)
      })
    )
      return
    occupied.push({ x, y, n, key })
    const kind = key === 'house' ? ['house', 'cottage', 'house', 'lodge'][Math.floor(x + y) % 4] : key
    sprites.push({ x, y, n, img: art[kind], flip: rand() > 0.5 })
  }
  for (let i = 0; i < 100; i++) plant(rand() * W, 250 + rand() * 1950, 189 + rand() * 88, 'peak')
  const target = occupied.length + [54, 60, 58, 56][w]
  for (let i = 0; i < 5500 && occupied.length < target; i++) plant(rand() * W, rand() * H, 77 + rand() * 38, 'house')
  for (let i = 0; i < 1480; i++) {
    const x = rand() * W,
      y = rand() * H
    plant(x, y, 105 + rand() * 91, 'grove')
    for (let j = 0; j < 5; j++) plant(x + rand() * 190 - 95, y + rand() * 140 - 70, 72 + rand() * 76, 'tree')
  }
  for (let i = 0; i < 3700; i++) plant(rand() * W, rand() * H, 23 + rand() * 46, rand() < 0.63 ? 'flower' : 'rock')
  console.log(w, 'additional houses', occupied.filter((t) => t.key === 'house').length)
  sprites.push({ img: art.pier, x: start.x - 81, y: start.y + 167, n: 296 })
  sprites.push({ img: art.boat, x: start.x - 214, y: start.y + 248, n: 151 })
  sprites.push({ img: art.monument, x: mx, y: my, n: w === 3 ? 365 : 430 })
  const stamp = ({ img, x, y, n, flip }) => draw(img, x, y, n, flip)
  sprites.sort((a, b) => a.y - b.y).forEach(stamp)
  // The scenic backgrounds for lessons contain no locked quest buildings.
  const scene = paper(1200, 750),
    mc = scene.getContext('2d')
  mc.imageSmoothingQuality = 'high'
  mc.drawImage(canvas, 0, 0, 1200, 750)
  const out = { ['view' + w]: scene.toDataURL('image/webp', 0.85) }
  const container = document.createElement('div')
  for (const [seed, a] of landmarks.entries()) {
    const { homeX: x, homeY: y, size: n, kind } = a
    render(<Building kind={kind} w={w} lit seed={seed + 7 + w * 54} />, container)
    const svg = container.querySelector('svg')
    svg.setAttribute('width', n * 2)
    svg.setAttribute('height', n * 2)
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
    await img.decode()
    dot(x, y, n * 0.47, n * 0.14, '#4524335e')
    dot(x, y - 6, n * 0.47, n * 0.14, '#ffedb5')
    dot(x, y - 7, n * 0.44, n * 0.125, '#efbd77')
    draw(img, x, y, n)
  }
  out['isle' + w] = canvas.toDataURL('image/webp', 0.88)
  return out
}
