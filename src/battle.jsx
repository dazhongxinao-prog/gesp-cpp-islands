import { Ending } from './story'
import { useState, useRef, useEffect } from 'preact/hooks'
import { Screen, Btn, celebrate, Fullscreen } from './ui'
import { Puzzle } from './lesson'
import { islands, shuffle } from './course'
import { bossHP, modeFor, zones } from './expedition'
import { Beast, Overlord } from './beasts'
import { wardens, strains } from './world'
const phases = ['紫金', '绯焰', '日蚀']
// Four introductory concepts, then the harder grades and a last wave of
// guardian questions. Keep the original question IDs for the review journal.
function gauntlet(total) {
  const count = total / 3
  const draw = (group, guardian = false) => {
    const pool = group.map((w) => shuffle(zones.filter((z) => z.w === w)))
    return Array.from({ length: count }, (_, i) => {
      const z = pool[i % group.length].pop()
      const l = guardian ? z.boss : shuffle(z.lessons.slice(0, 4))[0]
      const n = guardian ? 2 : Math.floor(Math.random() * 3)
      return { l, n, t: l.tasks[n] }
    })
  }
  return [...draw([0, 1]), ...draw([2, 3]), ...draw([3, 2, 1, 0], true)]
}
function voyage(w, total) {
  // Visit distinct stations before drawing a second question from any of them.
  const stops = shuffle(zones.filter((s) => s.w === w))
  const pools = stops.map((s) => shuffle(s.lessons.slice(0, 4)))
  const list = Array.from({ length: total - 1 }, (_, i) => {
    const l = pools[i % stops.length].pop()
    const n = Math.floor(Math.random() * l.tasks.length)
    return { l, n, t: l.tasks[n] }
  })
  const l = stops[list.length % stops.length].boss
  return [...list, { l, n: 2, t: l.tasks[2] }]
}
export function Battle({ w, user, patch, go, close, final = false }) {
  const mode = modeFor(user)
  const total = final ? 15 + 3 * user.difficulty : bossHP(user.difficulty)
  const name = final ? '噬光龙王' : wardens[w]
  const [list, change] = useState([])
  const [i, turn] = useState(-1)
  const [life, heal] = useState(mode.life)
  const [damage, hit] = useState(0)
  const [miss, wrong] = useState([])

  const helped = useRef(new Set())
  const container = useRef()
  const phase = final ? Math.min(2, Math.max(0, Math.floor((i * 3) / total))) : undefined
  const over = i === total
  const won = over && life > 0
  function again() {
    helped.current.clear()
    change(final ? gauntlet(total) : voyage(w, total))
    turn(0)
    heal(mode.life)
    hit(0)
    wrong([])
  }
  function result(ok, first) {
    const key = list[i].l.id + '-' + list[i].n
    if (ok) {
      hit(damage + 1)
      if (first && user.miss[key]) {
        patch((u) => {
          const miss = { ...u.miss }
          delete miss[key]
          return { miss }
        })
      }
      if (i === total - 1) {
        patch((u) => (final ? { dragon: true } : { medals: { ...u.medals, [w]: true } }))
        celebrate(true)
      }
    } else {
      heal(life - 1)
      wrong((m) => [...new Set([...m, list[i].l])])
      patch((u) => ({ miss: { ...u.miss, [key]: (u.miss[key] || 0) + 1 } }))
    }
  }
  useEffect(() => {
    container.current.closest('.screen').scrollTop = 0
  }, [i, over])
  return (
    <Screen
      title={final ? '最终 BOSS · 噬光龙王' : islands[w] + ' · 王冠挑战'}
      back={close}
      extra={<Fullscreen />}
      cls={'learning duel ' + (i >= 0 && !over ? 'in-combat' : '')}
    >
      <div ref={container} class="stack lesson-body">
        {i < 0 || over ? (
          <div class="board stack celebrate">
            <div class="challenge-art">
              {final ? <Overlord phase={won ? 0 : phase} /> : <Beast kind={strains[w]} elite />}
            </div>
            <h1>
              {i < 0
                ? name + '现身！'
                : won
                  ? final
                    ? '四座信标，重新点亮！'
                    : '击败' + name + '，赢得皇冠！'
                  : '小船回港补给啦'}
            </h1>
            {i < 0 ? (
              <>
                {final && (
                  <div class="phase-path">
                    {phases.map((p, n) => (
                      <span>
                        {p} · {['一级和二级', '三级和四级', '守卫压轴题'][n]}
                      </span>
                    ))}
                  </div>
                )}
                <p>
                  {mode.name}难度，你有 {mode.life} 格体力，{name}有 {total} 层护盾。
                  {final
                    ? '龙王守在熄灭的灯塔前，翅膀上缠满了黑雾。闯过三轮试炼，帮它重燃灯火！'
                    : '从本区随机抽题，最后一题是守卫的压轴题。'}
                  答对击破一层护盾，答错失去一格体力。
                </p>
              </>
            ) : (
              <>
                <p>
                  打破了 {damage} / {total} 层护盾。
                  {won
                    ? final
                      ? '已获得「守灯勇者」徽章。'
                      : '皇冠已点亮，在航海日志里可以看到。'
                    : '错题已收入日志，练好了随时再来。'}
                </p>
                {final && won && <Ending user={user} />}
                {miss.length > 0 && (
                  <div class="row wrap center">
                    <b>复习建议</b>
                    {miss.map((l) => (
                      <Btn onClick={() => go('learn', l.id, true)}>{l.title}</Btn>
                    ))}
                  </div>
                )}
              </>
            )}
            <div class="row center">
              <Btn onClick={close}>回到地图</Btn>
              <Btn c="orange" icon="Flag" onClick={again}>
                {i < 0 ? '迎战！' : '再来一局'}
              </Btn>
            </div>
          </div>
        ) : (
          <Puzzle
            key={i}
            t={list[i].t}
            battle
            user={user}
            last={i === total - 1}
            duel={{
              w,
              final,
              phase,
              kind: strains[w],
              name,
              user,
              helped,
              index: i,
              total,
              life,
              max: mode.life,
              boss: true,
              enemy: total - i,
              difficulty: mode.name,
              level: user.difficulty,
            }}
            onRefill={() => turn(total)}
            onResult={result}
            onNext={() => turn(i + 1)}
          />
        )}
      </div>
    </Screen>
  )
}
