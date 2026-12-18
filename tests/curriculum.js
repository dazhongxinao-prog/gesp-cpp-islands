import assert from 'node:assert/strict'
import { lessons, grades, stations, lessonCode, answer } from '../src/course.js'
import { routes, sample, ocean, trace } from '../src/navigation.js'
import { problems } from '../src/problems.js'
import {
  quests,
  charts,
  zones,
  itinerary,
  playable,
  progress,
  islandOpen,
  rounds,
  bossHP,
} from '../src/expedition.js'
import { parse, fresh } from '../src/store.js'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

// Keep generated files inside this copy, even when invoked from another project.
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const unique = (arr) => assert.equal(new Set(arr).size, arr.length, JSON.stringify(arr))
assert.equal(stations.length, 36)
assert.equal(lessons.length, 144)
unique(lessons.map(lessonCode))
assert.equal(routes.length, 24)
assert.equal(problems.length, 24)
let summary =
  '# 码力群岛 · 课程对照表\n\n编号对应 [CCF 现行标准](https://gesp.ccf.org.cn/101/attach/1725701770182688.pdf) 各级的「知识点详述」。三级第 7、8 条在官方原文中有重复，游戏同时训练枚举与模拟。\n\n'
const counts = [13, 9, 8, 11]
const topics = [
  '计算机、系统与历史|集成开发环境|输入输出与赋值|标识符与表达式|定义、赋值与自增减|算术|逻辑|关系|基本类型|顺序结构|分支|循环及控制|注释与调试',
  '存储层次|网络、协议及子网|语言分类|流程图|ASCII|类型转换|分支嵌套|循环嵌套|数学与伪随机函数',
  '二进制编码|进制转换|位运算|算法的描述|一维数组|字符串|枚举和模拟|模拟与应用',
  '指针|结构体和多维数组|函数与模块化|作用域|参数传递|递推|排序性质|三种基本排序|复杂度|文件读写和重定向|异常处理',
]
for (const [w, label] of grades.entries()) {
  const ls = lessons.filter((l) => l.w === w)
  assert.equal(ls.length, 36)
  for (const d of ['进阶', '困难', '大师']) assert.equal(ls.filter((l) => l.difficulty === d).length, 4)
  summary += '## ' + label + '\n\n|详述编号|范围|关卡编号与名称|\n|---|---|---|\n'
  for (let n = 1; n <= counts[w]; n++) {
    let hits = ls.filter((x) => x.refs.includes(n))
    assert(hits.length > 0, label + n)
    summary +=
      '|' +
      n +
      '|' +
      topics[w].split('|')[n - 1] +
      '|' +
      hits.map((l) => lessonCode(l) + ' ' + l.title).join('、') +
      '|\n'
  }
  summary += '\n'
}
for (const [id, s] of stations.entries()) {
  assert.equal(id, s.id)
  assert.equal(s.lessons.length, 4)
  if (s.difficulty) continue
  let m = ocean(id)
  assert.equal(trace(m, sample(id)).fail, '')
  assert.notEqual(String(m.start), String(m.end))
  assert(trace(m, '').fail)
  assert(problems[id].tests.length)
}
const types = {}
for (const [i, l] of lessons.entries()) {
  assert.equal(i, l.id)
  for (const k of ['title', 'teach', 'example', 'tags', 'ask', 'guide', 'refs'])
    assert(l[k]?.length, lessonCode(l) + k)
  assert(l.refs.every((x) => x >= 1 && x <= counts[l.w]))
  assert.equal(l.tasks.length, 3)
  assert(new Set(l.tasks.map((t) => t.type)).size >= 2)
  for (const t of l.tasks) {
    types[t.type] = (types[t.type] || 0) + 1
    for (const k of ['q', 'why', 'hint']) assert(t[k]?.trim())
    if (t.type === 'order') unique(t.items)
    if (t.type === 'match') {
      unique(t.pairs.map((x) => x[0]))
      unique(t.pairs.map((x) => x[1]))
    }
    if (t.type === 'pick') unique(t.options)
    assert(answer(t).trim())
  }
}
unique(lessons.flatMap((l) => l.tasks.map((t) => t.q + '|' + (t.code || ''))))
assert.deepEqual(parse(JSON.stringify(fresh())), fresh())
assert.throws(() => parse('{}'))
const expanded = {
  ...fresh(),
  landed: true,
  stars: { 0: 1, 95: 2, 96: 3, 143: 3 },
  miss: { '143-2': 1 },
  labs: { 95: true },
}
assert.deepEqual(
  parse(JSON.stringify({ ...expanded, stars: { ...expanded.stars, 216: 2 }, labs: { 95: true, 96: true } })),
  expanded
)
assert.equal(quests.length, 216)
unique(quests.map(lessonCode))
unique(quests.map((l) => l.title))
const uniqueTasks = quests.flatMap((l) => (l.boss ? l.tasks.slice(2) : l.tasks))
assert.equal(uniqueTasks.length, 576)
unique(uniqueTasks.map((t) => t.q + '|' + (t.code || '')))
for (const [id, l] of quests.entries()) {
  assert.equal(l.id, id)
  assert.equal(l.tasks.length, 3)
  assert(l.refs.every((n) => n >= 1 && n <= counts[l.w]))
  for (const t of l.tasks) {
    assert(t.q && t.hint && t.why && answer(t))
    if (t.options) unique(t.options)
  }
}
const u = fresh()
summary +=
  '## 冒险地图 · 首领与知识支线\n\n每个区域的前四关对应上方课程编号。第 5 关起，每五关遇到一位守卫。支线不占主线编号。\n\n|等级|区域|BOSS|支线|新知识|\n|---|---|---|---|---|\n'
for (const [w, chart] of charts.entries()) {
  assert.equal(chart.length, 54)
  assert.equal(progress(u, w).visible.size, 1)
  assert.equal(islandOpen(u, w + 1), false)
  for (const l of chart.filter((l) => !l.branch)) {
    assert(playable(u, l))
    assert.equal(progress(u, w).next.id, l.id)
    assert(
      !playable(
        u,
        chart.find((x) => !x.branch && x.number === l.number + 1)
      )
    )
    assert.equal(!!l.boss, l.number % 5 === 0)
    if (l.boss) {
      const { name, branch } = zones[l.s]
      assert(!playable(u, branch))
      assert.deepEqual(
        rounds(l, null).map(({ t }) => t),
        l.tasks
      )
      for (let level = 0; level < 4; level++) {
        const tasks = rounds(l, level)
        assert.equal(bossHP(level), [6, 8, 10, 12][level])
        assert.equal(tasks.length, bossHP(level))
        assert.equal(tasks.at(-1).t, l.tasks[2])
        unique(tasks.map(({ t }) => t.q + '|' + (t.code || '')))
        unique(tasks.map(({ key }) => key))
        for (const { t, key } of tasks) {
          const [id, n] = key.split('-').map(Number)
          assert.equal(quests[id].s, l.s)
          assert.equal(quests[id].tasks[n], t)
        }
        for (const src of stations[l.s].lessons) {
          assert(tasks.some(({ t }) => src.tasks.includes(t)))
        }
      }
      summary +=
        '|' +
        grades[w] +
        '|' +
        name +
        '|' +
        l.order +
        ' · ' +
        l.title +
        '|' +
        branch.title +
        '|' +
        branch.tags.join('、') +
        '|\n'
    }
    u.stars[l.id] = 3
    if (l.boss) assert(playable(u, zones[l.s].branch))
  }
  assert.equal(progress(u, w).completed, 45)
  assert(!islandOpen(u, w + 1))
  for (const l of chart.filter((l) => l.branch).reverse()) {
    assert(!islandOpen(u, w + 1))
    assert(playable(u, l))
    u.stars[l.id] = 3
  }
  assert.equal(progress(u, w).completed, 54)
}
assert.equal(itinerary.length, 216)
assert.deepEqual(parse(JSON.stringify({ ...u, w: 3, difficulty: 3 })), { ...u, w: 3, difficulty: 3 })
const legacy = parse(JSON.stringify({ ...fresh(), w: 3, stars: { 143: 3, 0: 1 } }))
assert.equal(legacy.w, 0)
assert(!playable(legacy, quests[143]))
assert.equal(legacy.stars[143], 3)
assert.equal(legacy.difficulty, 0)
fs.writeFileSync('docs/课程对照表.md', summary)
console.log('216 encounters, 36 branching gates, 576 distinct questions, saves and progressive fog passed')
console.log('144 lessons, 41 syllabus entries, 24 routes, 24 code missions checked.', types)
