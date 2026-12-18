import g1 from './data/g1.js'
import g2 from './data/g2.js'
import g3 from './data/g3.js'
import g4 from './data/g4.js'
import a1 from './data/advanced1.js'
import a2 from './data/advanced2.js'
import a3 from './data/advanced3.js'
import a4 from './data/advanced4.js'
export const islands = ['晴风岛', '熔岩岛', '霜晶岛', '星辉岛']
export const grades = ['一级', '二级', '三级', '四级']
export const summaries = [
  '计算机入门 · 变量与控制结构',
  '网络与编码 · 嵌套与数学函数',
  '进制与位运算 · 数组和算法',
  '函数与指针 · 递推和排序',
]
// Append new IDs after the original 24 stations so v1 saves and the lab IDs remain stable.
function buildStations(groups, extension) {
  return groups.flatMap((group, w) =>
    group.map((s, k) => {
      const id = extension ? 24 + w * 3 + k : w * 6 + k
      const i = extension ? k + 6 : k
      const difficulty = extension ? ['进阶', '困难', '大师'][k] : ''
      return {
        ...s,
        id,
        w,
        i,
        difficulty,
        lessons: s.lessons.map((l, j) => ({ ...l, j, w, s: id, id: id * 4 + j, difficulty })),
      }
    })
  )
}
export const baseStations = buildStations([g1, g2, g3, g4], false)
export const stations = [...baseStations, ...buildStations([a1, a2, a3, a4], true)]
export const lessons = stations.flatMap((s) => s.lessons)
export const itinerary = grades.flatMap((_, w) => lessons.filter((l) => l.w === w))
export const lessonCode = (l) => l.w + 1 + '-' + (stations[l.s].i + 1) + '-' + (l.j + 1)
export function total(a) {
  return a.reduce((n, x) => n + x, 0)
}
export function done(user, l) {
  return (user.stars[l.id] || 0) === 3
}
export function count(user, s) {
  return s.lessons.filter((l) => done(user, l)).length
}
export function nextLesson(user, w) {
  const list = lessons.filter((l) => l.w === w)
  return list.find((l) => !done(user, l)) || list[0]
}
export const answer = (t) =>
  t.type === 'order'
    ? t.items.join(' → ')
    : t.type === 'match'
      ? t.pairs.map(([a, b]) => a + ' → ' + b).join('\n')
      : t.type === 'fill'
        ? t.answers[0]
        : t.options[0]
export const clean = (s) =>
  String(s)
    .normalize('NFKC')
    .trim()
    .replace(/[ \t\n]+/g, ' ')
    .replaceAll('−', '-')
export function shuffle(arr, disarrange = false) {
  let a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  if (disarrange && a.length > 1 && a.every((x, i) => x === arr[i])) a.push(a.shift())
  return a
}
