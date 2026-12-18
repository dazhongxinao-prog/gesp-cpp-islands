// A route is a witness, not an answer key. The simulator accepts any legal trace.
export const delta = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] }
export const arrows = { U: '↑', D: '↓', R: '→', L: '←' }
export const dirs = { U: 'up', D: 'down', R: 'right', L: 'left' }
export const routes = [
  ['RRR'],
  ['UURRR'],
  ['RRUURRD'],
  ['RDRRUUUR'],
  ['UURRDDRRUU'],
  ['RRDDRRUULUURR'],
  ['RU', 3],
  ['URR', 3],
  ['LLU', 3],
  ['DRDD', 2],
  ['URDRR', 2],
  ['LLULDD', 2],
  ['RRUULLUURRR'],
  ['RURRDDDLLDRRRR'],
  ['LLDDRRRDDLLLLU'],
  ['RRUULLUURRRRDD'],
  ['UURDDDRRUUULU'],
  ['DRRDLLDDRRRRUULL'],
  ['RU', 'RRD'],
  ['URR', 'DDLLD'],
  ['LLD', 'DRRUUR'],
  ['RRU', 'LUULDD'],
  ['DDRU', 'RRULU'],
  ['URRU', 'LLDLLU'],
]
const expand = ([a, b]) => (typeof b === 'string' ? a + b + a : a.repeat(b || 1))
export const sample = (id) => expand(routes[id])
const key = ([x, y]) => x + ',' + y
const step = ([x, y], c) => [x + delta[c][0], y + delta[c][1]]
export function ocean(id) {
  const cmds = sample(id),
    path = [[0, 0]]
  for (const c of cmds) path.push(step(path.at(-1), c))
  const x = path.map((p) => p[0]),
    y = path.map((p) => p[1])
  const w = 7,
    h = 7
  const offX = Math.floor((w - 1 - Math.max(...x) - Math.min(...x)) / 2),
    offY = Math.floor((h - 1 - Math.max(...y) - Math.min(...y)) / 2)
  const points = path.map(([a, b]) => [a + offX, b + offY]),
    cells = points.map(key)
  const start = points[0],
    end = points.at(-1)
  const stars = [...new Set(cells.filter((k) => k !== key(start) && k !== key(end)))]
  const jewels = [stars[0], stars[Math.floor(stars.length * 0.5)], stars.at(-1)].filter(
    (x, i, a) => x && a.indexOf(x) === i
  )
  const rocks = []
  for (let i = 0; i < w * h; i++) {
    let xy = [i % w, Math.floor(i / w)]
    if (!cells.includes(key(xy)) && (i * 17 + id * 37 + Math.floor(i / 3) * 7) % 23 < (id < 6 ? 5 : 10))
      rocks.push(key(xy))
  }
  return { w, h, start, end, jewels, rocks, limit: cmds.length }
}
export function trace(map, cmds) {
  const { w, h, start, end, jewels, rocks, limit } = map
  let points = [start],
    got = [],
    fail = ''
  for (const c of cmds) {
    if (points.length > limit) {
      fail = '燃料用完了，试着少走几步。'
      break
    }
    const p = step(points.at(-1), c)
    if (p[0] < 0 || p[1] < 0 || p[0] >= w || p[1] >= h) {
      fail = '小船要驶出海图了！'
      break
    }
    if (rocks.includes(key(p))) {
      fail = '前面有暗礁，换个方向吧！'
      break
    }
    if (jewels.includes(key(p)) && !got.includes(key(p))) got.push(key(p))
    points.push(p)
  }
  if (fail) fail = '第 ' + points.length + ' 步 · ' + fail
  else if (got.length !== jewels.length)
    fail = '还有 ' + (jewels.length - got.length) + ' 颗星没捡到，调整一下指令吧。'
  else if (key(points.at(-1)) !== key(end)) fail = '星星集齐了！还需要停在宝箱这一格。'
  return { points, got, fail }
}
