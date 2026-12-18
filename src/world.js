// One independent shoreline and mountain trail per grade. Units are painting pixels.
import { charts, zones, cleared } from './expedition.js'
import { routes } from './routes.js'
export const W = 4800,
  H = 3000
export const wardens = ['金刺蜂后', '钢甲统领', '凛冬狼王', '天穹魔瞳']
export const strains = [0, 3, 4, 7]
export const dragonOpen = (u) => u.unlocked || charts.every((_, w) => cleared(u, w))
export const gates = [],
  sites = [],
  byId = {},
  trails = []
const shores = [
  [
    [215, 1780],
    [490, 1530],
    [460, 1390],
    [880, 1190],
    [820, 1010],
    [1420, 760],
    [1490, 590],
    [1850, 507],
    [2300, 510],
    [2770, 284],
    [3190, 400],
    [3380, 267],
    [3720, 309],
    [3980, 165],
    [4390, 338],
    [4480, 642],
    [4640, 947],
    [4450, 1290],
    [4210, 1320],
    [4040, 1540],
    [3620, 1570],
    [3660, 1830],
    [3150, 1900],
    [2960, 2090],
    [2570, 2100],
    [2400, 2310],
    [2020, 2320],
    [1850, 2570],
    [1470, 2390],
    [1130, 2535],
    [700, 2490],
    [380, 2320],
    [505, 2090],
    [248, 2070],
  ],
  [
    [130, 1620],
    [510, 1390],
    [635, 1010],
    [1270, 768],
    [1420, 667],
    [1930, 405],
    [2210, 499],
    [2510, 360],
    [2870, 525],
    [3160, 340],
    [3660, 366],
    [3940, 152],
    [4400, 360],
    [4520, 713],
    [4690, 820],
    [4560, 1230],
    [4230, 1280],
    [4040, 1510],
    [3790, 1750],
    [3530, 1780],
    [3240, 2070],
    [2830, 2090],
    [2370, 2265],
    [2450, 2410],
    [2100, 2530],
    [1580, 2410],
    [1210, 2610],
    [708, 2490],
    [528, 2270],
    [310, 2040],
    [370, 1840],
  ],
  [
    [295, 1640],
    [525, 1400],
    [640, 1010],
    [995, 973],
    [1220, 805],
    [1510, 595],
    [1900, 481],
    [2200, 584],
    [2460, 322],
    [2830, 265],
    [3090, 370],
    [3600, 244],
    [3850, 288],
    [4230, 179],
    [4500, 435],
    [4610, 910],
    [4520, 1200],
    [4230, 1350],
    [4010, 1540],
    [3600, 1500],
    [3540, 1780],
    [3180, 2000],
    [2760, 2080],
    [2500, 2220],
    [2180, 2310],
    [2190, 2400],
    [1860, 2390],
    [1160, 2610],
    [720, 2510],
    [340, 2390],
    [506, 2100],
    [213, 1970],
  ],
  [
    [183, 1670],
    [548, 1400],
    [628, 1210],
    [967, 963],
    [1270, 803],
    [1380, 705],
    [1770, 553],
    [2230, 493],
    [2380, 368],
    [2840, 395],
    [3130, 236],
    [3620, 340],
    [3970, 208],
    [4300, 309],
    [4610, 578],
    [4550, 1040],
    [4330, 1220],
    [4070, 1450],
    [3880, 1660],
    [3450, 1630],
    [3220, 1940],
    [2860, 2040],
    [2510, 2180],
    [2360, 2320],
    [1900, 2580],
    [1540, 2590],
    [1090, 2450],
    [883, 2530],
    [530, 2460],
    [470, 2190],
    [234, 2070],
    [394, 1880],
  ],
]
// Round broad headlands, then break the rim into small coves and rocky lips.
function outline(points, w) {
  const pts = []
  for (let i = 0; i < points.length; i++) {
    const a = points[(i + points.length - 1) % points.length],
      b = points[i],
      c = points[(i + 1) % points.length]
    for (let j = 0; j < 24; j++) {
      const t = j / 24,
        s = 1 - t
      const q = b.map((v, k) => (a[k] + v) * 0.5 * s * s + 2 * s * t * v + (v + c[k]) * 0.5 * t * t)
      // A grass buffer around the old shoreline supports the full footprint
      // of the coastal buildings. Keep the harbour at its original waterline.
      q[0] += 58 * Math.tanh((q[0] - 2300) / 910)
      q[1] -= 66 * Math.max(0, Math.min(1, (2000 - q[1]) / 980))
      const angle = i * 24 + j + 137 * w
      pts.push(
        q.map((v, k) =>
          Math.round(
            v +
              13 * Math.sin(angle * 0.315 + 2 * k) +
              7 * Math.sin(angle * 0.845 + k) +
              4 * Math.cos(angle * 2.36 + k)
          )
        )
      )
    }
  }
  return 'M' + pts.map((a) => a.join(' ')).join('L') + 'Z'
}
export const coasts = shores.map(outline)
export const monuments = [
  [4110, 466],
  [4030, 468],
  [4080, 485],
  [3090, 374],
]
// The path goes through forecourts. A house has its own footprint off the path.
// A single cubic segment feeds the painter, the fog brush and the walking animation.
export const parent = new Map()
const curves = new Map()
function connect(a, b, c1, c2) {
  const q = ([x, y]) => Math.round(x) + ' ' + Math.round(y)
  curves.set(b, 'M' + q([a.x, a.y]) + 'C' + q(c1) + ' ' + q(c2) + ' ' + q([b.x, b.y]))
  trails.push([a, b])
  parent.set(b, a)
}
function sideRoad(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const bend = b.final ? -0.08 : 0.095
  connect(
    a,
    b,
    [a.x + dx * 0.32 - dy * bend, a.y + dy * 0.32 + dx * bend],
    [b.x - dx * 0.34 - dy * bend, b.y - dy * 0.34 + dx * bend]
  )
}
function layMainPath(stops) {
  const tangents = stops.map((a, i) => {
    const prev = stops[i - 1] || a,
      next = stops[i + 1] || a
    const dx = next.x - prev.x,
      dy = next.y - prev.y
    const len = Math.hypot(dx, dy)
    return [dx / len, dy / len]
  })
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i]
    const span = Math.hypot(b.x - a.x, b.y - a.y) * 0.37
    const t = tangents[i - 1],
      u = tangents[i]
    connect(a, b, [a.x + t[0] * span, a.y + t[1] * span], [b.x - u[0] * span, b.y - u[1] * span])
  }
}
function position([x, y, dx = 0, dy = -65]) {
  return { x, y, homeX: x + dx, homeY: y + dy }
}
export const summit = { ...position(routes[3][9][1]), w: 3, size: 226, kind: 15, key: 'dragon', final: true }
for (const [w, chart] of charts.entries()) {
  const stops = []
  for (const l of chart) {
    const z = zones[l.s].i
    const a = {
      w,
      l,
      key: l.id,
      ...position(routes[w][z][l.j]),
      size: l.branch ? 118 : l.boss ? 173 : 146,
      kind: l.boss
        ? 12 + ((z + w) % 3)
        : l.branch
          ? [8, 10, 11, 2, 5, 6, 7, 1, 9][z]
          : l.number === 1
            ? 0
            : (z * 5 + l.j + w * 2) % 12,
    }
    sites.push(a)
    byId[l.id] = a
    if (l.branch) sideRoad(stops.at(-1), a)
    else stops.push(a)
  }
  layMainPath(stops)
  const gate = {
    ...position(routes[w][9][0]),
    size: 159,
    w,
    key: 'crown' + w,
    kind: 12 + ((w + 2) % 3),
    guardian: true,
  }
  gates.push(gate)
  sideRoad(stops.at(-1), gate)
  if (w === 3) sideRoad(stops.at(-1), summit)
}
export const landmarks = [...sites, ...gates, summit]
export const isles = charts.map((_, w) => landmarks.filter((a) => a.w === w))
export function road(a, b) {
  if (parent.get(b) !== a) throw new Error('Unconnected route ' + a.key + ' → ' + b.key)
  return curves.get(b)
}
// A branch joins its boss. Follow those same segments back when returning
// from a detour or finishing the last outstanding side quest.
export function walkPath(from, to) {
  const chain = (a) => {
    const nodes = []
    while (a) {
      nodes.push(a)
      a = parent.get(a)
    }
    return nodes
  }
  const left = chain(from),
    right = chain(to),
    join = left.find((a) => right.includes(a))
  if (!join) return []
  const nodes = [...left.slice(0, left.indexOf(join)), ...right.slice(0, right.indexOf(join) + 1).reverse()]
  return nodes.slice(1).map((b, i) => {
    const a = nodes[i]
    return parent.get(b) === a ? { path: road(a, b) } : { path: road(b, a), reverse: true }
  })
}
