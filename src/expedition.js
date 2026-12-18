import { stations, lessons, done, islands } from './course.js'
import sidepaths from './data/sidepaths.js'
import guardians from './data/guardians.js'

export const modes = [
  { name: '普通', life: 4, icon: 'Anchor', hint: '有提示，错两次可看答案' },
  { name: '进阶', life: 3, icon: 'ShipWheel', hint: '有提示，独立找出答案' },
  { name: '困难', life: 2, icon: 'Sparkles', hint: '答错后才有提示' },
  { name: '大师', life: 1, icon: 'Crown', hint: '仅可求助宠物，答错即耗尽体力' },
]
export const modeFor = (u) => modes[u.difficulty] || modes[0]

// Keep the original lesson IDs (0–143) even though the sailing order now interleaves
// a guardian and a side path. The road continues across grade boundaries.
export const quests = Array(lessons.length + 2 * stations.length)
export const zones = stations.map((s) => {
  const { w, i, id } = s
  const { name, task } = guardians[w][i]
  const normal = s.lessons.map((l) => ({ ...l, number: i * 5 + l.j + 1 }))
  const boss = {
    w,
    s: id,
    j: 4,
    id: 180 + id,
    number: i * 5 + 5,
    title: name,
    boss: true,
    difficulty: 'BOSS',
    tags: ['BOSS', ...new Set(normal.map((l) => l.tags[0]))],
    refs: [...new Set(normal.flatMap((l) => l.refs))],
    teach: '守卫挡住了通往新航路的入口。先运用「' + s.name + '」的知识击破护盾，再解开最后一道谜题。',
    example: normal[2].example,
    ask: normal[2].ask,
    guide: normal[2].guide,
    tasks: [normal[0].tasks[1], normal[2].tasks[2], task],
  }
  const branch = {
    ...sidepaths[w][i],
    w,
    s: id,
    j: 5,
    id: 144 + id,
    branch: true,
    number: boss.number,
    difficulty: '支线',
  }
  const nodes = [...normal, boss, branch]
  for (const node of nodes) {
    node.order = node.branch ? w * 9 + i + 1 : w * 45 + node.number
    quests[node.id] = node
  }
  return { ...s, lessons: nodes, boss, branch }
})
export const charts = islands.map((_, w) => zones.filter((s) => s.w === w).flatMap((s) => s.lessons))
export const itinerary = charts.flat()
export const labelFor = (l) => (l.branch ? '支线 ' + l.order : '第 ' + l.order + ' 关' + (l.boss ? ' · BOSS' : ''))
export const category = (l) => (l.branch ? '支线' : l.boss ? 'BOSS' : l.difficulty ? '拓展' : '基础')
export const cleared = (u, w) => charts[w].every((l) => done(u, l))
export function islandOpen(u, w) {
  if (!charts[w]) return false
  if (u.unlocked) return true
  for (let i = 0; i < w; i++) if (!cleared(u, i)) return false
  return true
}
export function progress(u, w) {
  const visible = new Set()
  let next,
    side,
    completed = 0
  if (islandOpen(u, w)) {
    for (const l of charts[w]) {
      if (next && !u.unlocked) break
      visible.add(l.id)
      if (done(u, l)) completed++
      else if (l.branch) side ||= l
      else next ||= l
    }
  }
  return { visible, next: next || side, side, completed, complete: completed === charts[w].length }
}
export const playable = (u, l) => !!l && progress(u, l.w).visible.has(l.id)

export const bossHP = (level) => 6 + 2 * level

// Extra shields draw from other problems in this zone. Mistakes are recorded
// against the question's permanent ID, regardless of the active difficulty.
export function rounds(l, level) {
  const base = l.tasks.map((t, i) => ({ t, key: l.id + '-' + i }))
  // Projection and single-question review always use the original three slots.
  if (!l.boss || level == null) return base
  const extra = [
    [1, 1],
    [2, 0],
    [3, 2],
    [0, 2],
    [1, 0],
    [3, 1],
    [2, 1],
    [0, 0],
    [1, 2],
  ]
    .slice(0, bossHP(level) - base.length)
    .map(([a, b]) => {
      const src = stations[l.s].lessons[a]
      return { t: src.tasks[b], key: src.id + '-' + b }
    })
  return [base[0], ...extra, base[1], base[2]]
}
