import { Journey } from './journey'
import { Story } from './story'
import { earnings } from './economy'
import { Gold } from './shop'
import { quests as lessons, zones, progress, playable, labelFor, modeFor, rounds, itinerary } from './expedition'
import { useState, useEffect, useMemo, useRef } from 'preact/hooks'
import { I, Pic, Cat, Stars, Btn, Round, Screen, Popup, Fullscreen, sound, celebrate, LabProgress } from './ui'
import { islands, grades, stations, count, done, lessonCode, summaries, answer, shuffle, clean } from './course'
import { Pet, petNames } from './log'
import { Lab12, labNames12 } from './lab12'
import { Lab34, labNames34 } from './lab34'
import { Arena } from './arena'
const types = { pick: '选择答案', match: '连线配对', order: '顺序拼图', fill: '填写答案' }
export function Directory({ teacher, go, close, user, w, patch, filter, setFilter }) {
  const [g, q] = filter || [w, '']
  const all = zones
    .map((s) => ({
      ...s,
      lessons: s.lessons.filter((l) =>
        q.trim()
          ? [s.name, l.title, l.teach, l.example, ...l.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase())
          : s.w === g
      ),
    }))
    .filter((s) => s.lessons.length)
  function start(l) {
    if (!teacher && !playable(user, l)) return
    if (!teacher) patch({ w: l.w })
    go(teacher ? 'present' : 'learn', l.id)
  }
  return (
    <Screen
      title={teacher ? '教师课堂' : '课程海图'}
      extra={
        <>
          <small class="hide-small">GESP C++ · {lessons.length} 关</small>
          {teacher && (
            <Btn icon="Users" onClick={() => go('report')}>
              班级学情
            </Btn>
          )}
          <Fullscreen />
        </>
      }
      back={close}
      cls="directory"
    >
      <div class="board stack">
        {teacher && (
          <div class="callout row">
            <I n="Presentation" size={32} />
            <div>
              <b>选一课，开始投屏</b>
              <p>先讲例子，再分队抢答。可倒计时、揭晓解析、手动记分。课堂演示不计入个人星星。</p>
            </div>
          </div>
        )}
        {!teacher && (
          <p class="callout">每过一关驱散一片迷雾。第 5 关起，每隔五关遇到一位 BOSS，击败它再选新区或知识支线。</p>
        )}
        <div class="filters row wrap">
          {grades.map((name, i) => (
            <Btn c={!q.trim() && g === i ? 'blue' : 'soft'} onClick={() => setFilter([i, ''])}>
              {name}
              <span class="hide-small">{islands[i]}</span>
            </Btn>
          ))}
          <label class="search grow row">
            <I n="Search" />
            <input
              type="search"
              value={q}
              onInput={(e) => setFilter([g, e.target.value])}
              placeholder="搜索所有等级，如 指针"
            />
          </label>
        </div>
        <div class="row between">
          <h3>{q.trim() ? '跨岛搜索结果' : summaries[g]}</h3>
          <b>{all.flatMap((s) => s.lessons).length} 关</b>
        </div>
        {!all.length && <p>还没找到这门课，换个短一点的关键词吧。</p>}
        <div class="catalog">
          {all.map((s) => (
            <div class="group stack">
              <div class="row">
                <span class="tag">
                  {grades[s.w]} · 第 {s.i + 1} 站
                </span>
                <h3 class="grow">{s.name}</h3>
                {s.difficulty ? (
                  <b class="difficulty">拓展区</b>
                ) : (
                  <button class="link" onClick={() => go('code', s.id)}>
                    编程 <I n="CodeXml" size={17} />
                  </button>
                )}
              </div>
              {s.lessons.map((l) => (
                <button class="row tile" disabled={!teacher && !playable(user, l)} onClick={() => start(l)}>
                  <span class="num">{l.branch ? '★' : l.order}</span>
                  <div class="grow">
                    <h3>
                      {l.boss ? 'BOSS · ' : l.branch ? '支线 · ' : ''}
                      {l.title}
                    </h3>
                    <small>{l.tags.join(' · ')}</small>
                  </div>
                  {teacher ? (
                    <I n="Presentation" />
                  ) : playable(user, l) ? (
                    <Stars n={user.stars[l.id]} />
                  ) : (
                    <I n="Lock" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Screen>
  )
}
function Score({ score, setScore }) {
  return (
    <div class="teams row">
      {['珊瑚队', '鲸鱼队'].map((name, i) => {
        const adjust = (n) => setScore((a) => a.map((x, j) => (i === j ? Math.max(0, x + n) : x)))
        return (
          <div class="team row">
            <button title={name + '减分'} onClick={() => adjust(-1)}>
              <I n="Minus" size={16} />
            </button>
            {name}
            <b>{score[i]}</b>
            <button title={name + '加分'} onClick={() => adjust(1)}>
              <I n="Plus" size={16} />
            </button>
          </div>
        )
      })}
      <button title="分数归零" onClick={() => setScore([0, 0])}>
        <I n="RotateCcw" size={17} />
      </button>
    </div>
  )
}
function Clock() {
  const [limit, time] = useState(60)
  const [seconds, tick] = useState(60)
  const [active, play] = useState(false)
  useEffect(() => {
    if (!active) return
    if (seconds <= 0) {
      play(false)
      sound('step')
      return
    }
    let id = setTimeout(() => tick((x) => x - 1), 1000)
    return () => clearTimeout(id)
  }, [active, seconds])
  return (
    <div class="clock row">
      {!active && (
        <select
          aria-label="选择时长"
          value={limit}
          onChange={(e) => {
            time(+e.target.value)
            tick(+e.target.value)
          }}
        >
          {[15, 30, 60, 90, 120, 180].map((n) => (
            <option value={n}>{n} 秒</option>
          ))}
        </select>
      )}
      <Btn
        icon={active ? 'Pause' : 'Timer'}
        onClick={() => {
          if (!seconds) tick(limit)
          play(!active)
        }}
      >
        {active || seconds !== limit ? (seconds ? seconds + ' 秒' : '时间到') : '倒计时'}
      </Btn>
      <Round
        n="RotateCcw"
        title="计时复位"
        go={() => {
          play(false)
          tick(limit)
        }}
      />
    </div>
  )
}
function Example({ l }) {
  const [stars, set] = useState(2)
  return (
    <div class="example stack">
      <b class="row">
        <I n="BookOpen" />
        船长示范
      </b>
      <pre>{l.example}</pre>
      {l.id === 0 && (
        <div class="hardware stack">
          <div class="monitor">
            内存里的星星数　{stars}
            <div>{'★'.repeat(stars)}</div>
          </div>
          <div class="row center">
            <Btn
              c="orange"
              icon="Star"
              onClick={() => {
                set(stars + 1)
                sound('step')
              }}
              disabled={stars >= 8}
            >
              按下星星键
            </Btn>
            <Round title="复位" n="RotateCcw" go={() => set(2)} />
          </div>
        </div>
      )}
    </div>
  )
}
function Intro({ l, start, experiment }) {
  const [open, toggle] = useState(false)
  return (
    <div class="board stack intro">
      <div class="row">
        <div class="grow">
          <div class="eyebrow">
            {labelFor(l)} · {stations[l.s].name}
          </div>
          <h1>{l.title}</h1>
        </div>
        <div class="hide-small">
          <span class="tag">{l.tags[0]}</span>
        </div>
      </div>
      <div class="lesson-cols">
        <div class="stack">
          <div class="catline row">
            <Cat />
            <div class="bubble">一起观察，猜猜会发生什么。</div>
          </div>
          <p class="teach">{l.teach}</p>
        </div>
        <Example l={l} />
      </div>
      <div class="callout stack">
        <div class="row wrap">
          <p class="grow">
            <b>课堂追问　</b>
            {l.ask}
          </p>
          <Btn icon={open ? 'EyeOff' : 'Eye'} onClick={() => toggle(!open)}>
            {open ? '收起' : '参考思路'}
          </Btn>
        </div>
        {open && <p>{l.guide}</p>}
      </div>
      <div class="foot row">
        {!l.difficulty && (
          <Btn c="blue" icon="Gamepad2" onClick={() => experiment(true)}>
            动手实验室
          </Btn>
        )}
        <span class="grow muted hide-small">先预测，再验证。</span>
        <Btn c="orange" end="ArrowRight" onClick={start}>
          开始抢答
        </Btn>
      </div>
    </div>
  )
}
export function Puzzle({ t, teacher, battle, onResult, onNext, last, review, openNotes, duel, onRefill, openLab }) {
  const [pick, setPick] = useState(null)
  const [order, arrange] = useState([])
  const [left, setLeft] = useState(null)
  const [edges, connect] = useState({})
  const [entry, enter] = useState('')
  const [hint, help] = useState(false)
  const assisted = useRef(false)
  const [state, mark] = useState('')
  const [tries, inc] = useState(0)
  const [show, reveal] = useState(false)
  const [indices] = useState(() =>
    shuffle(
      (t.options || t.items || t.pairs || []).map((_, i) => i),
      t.type !== 'pick'
    )
  )
  const feedback = useRef()
  const [busy, animate] = useState(false)
  const gate = useRef(false)
  const effect = useRef(null)
  useEffect(() => () => clearTimeout(effect.current), [])
  const fallen = duel?.life === 0
  const level = duel?.level || 0
  const canHint = level < 2 || (level === 2 && tries > 0)
  const showSolution = show || (tries >= 2 && level === 0)
  const solved = state === 'ok' || show
  const locked = solved || fallen || busy
  const ready = {
    pick: pick !== null,
    match: Object.keys(edges).length === indices.length,
    order: order.length === indices.length,
    fill: entry.trim() !== '',
  }[t.type]
  const correct = () =>
    ({
      pick: pick === 0,
      order: order.every((x, i) => x === i),
      match: Object.entries(edges).every(([l, r]) => Number(l) === r),
      fill: t.answers?.some((a) => clean(a) === clean(entry)),
    })[t.type]
  function check() {
    if (!ready || locked || gate.current || state === 'no') return
    // Ignore repeat input while this answer's attack is in flight.
    gate.current = true
    if (duel && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animate(true)
      effect.current = setTimeout(() => {
        gate.current = false
        animate(false)
      }, 820)
    } else
      queueMicrotask(() => {
        gate.current = false
      })
    const good = correct()
    mark(good ? 'ok' : 'no')
    if (!good) inc(tries + 1)
    onResult(good, tries === 0 && !assisted.current && !show)
    sound(good ? 'right' : 'wrong')
  }
  function clear() {
    mark('')
    setPick(null)
    enter('')
    arrange([])
    setLeft(null)
    connect({})
  }
  useEffect(() => {
    if (show || state || hint) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [show, state, tries, hint])
  function link(j) {
    const old = Object.keys(edges).find((k) => edges[k] === j)
    if (left == null && old == null) return
    let next = { ...edges }
    delete next[old]
    if (left !== null) next[left] = j
    setLeft(null)
    connect(next)
    mark('')
  }
  return (
    <>
      <div
        class={'board stack puzzle' + (!t.code && (t.type === 'pick' || t.type === 'fill') ? ' short-question' : '')}
      >
        <div class="puzzle-core stack">
          <div class="row wrap">
            <span class="tag">
              {duel && (
                <>
                  {duel.index + 1}/{duel.total} ·{' '}
                </>
              )}
              {types[t.type]}
            </span>
            {duel?.difficulty && <span class="difficulty">{duel.difficulty}</span>}
            <div class="grow" />
            {teacher ? (
              <Clock />
            ) : battle ? (
              <b>
                {duel.final ? ['紫金', '绯焰', '日蚀'][duel.phase] + ' · ' + (duel.phase + 1) + '/3' : '击破护盾'}
              </b>
            ) : (
              <>
                {openLab && (
                  <button
                    class="link"
                    onClick={() => {
                      assisted.current = true
                      openLab()
                    }}
                  >
                    <I n="Gamepad2" />
                    动手实验室
                  </button>
                )}
                <button
                  class="link"
                  onClick={() => {
                    assisted.current = true
                    openNotes()
                  }}
                >
                  <I n="BookOpen" />
                  看讲解
                </button>
              </>
            )}
          </div>
          <h2 class="q">{t.q}</h2>
          {t.code && <pre>{t.code}</pre>}
          {t.type === 'pick' && (
            <div class="options">
              {indices.map((i, j) => (
                <button
                  disabled={locked}
                  class={'tile row option ' + (pick === i ? 'chosen' : '')}
                  onClick={() => {
                    if (pick !== i) {
                      setPick(i)
                      mark('')
                    }
                  }}
                >
                  <span class="num">{'ABCDEFG'[j]}</span>
                  <span>{t.options[i]}</span>
                </button>
              ))}
            </div>
          )}
          {t.type === 'fill' && (
            <input
              aria-label="填写答案"
              class="field fill mono"
              disabled={locked}
              value={entry}
              spellcheck={false}
              autocomplete="off"
              autocapitalize="off"
              onInput={(e) => {
                enter(e.target.value)
                mark('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.isComposing) check()
              }}
              placeholder="在这里输入答案"
            />
          )}
          {t.type === 'order' && (
            <>
              <div class="row">
                <b class="grow">按顺序点选，点已放好的卡片可撤回</b>
                <button class="link" disabled={locked} onClick={clear}>
                  <I n="RotateCcw" size={17} />
                  重排
                </button>
              </div>
              <div class="slots row wrap">
                {order.map((k, i) => (
                  <button
                    disabled={locked}
                    class="tile row chosen"
                    onClick={() => {
                      arrange(order.filter((x) => x !== k))
                      mark('')
                    }}
                  >
                    <b>{i + 1}.</b> {t.items[k]}
                  </button>
                ))}
                {order.length < indices.length && <span>第 {order.length + 1} 步放这里</span>}
              </div>
              <div class="row wrap tiles">
                {indices.map((i) => (
                  <button
                    class="tile"
                    disabled={locked || order.includes(i)}
                    onClick={() => {
                      arrange([...order, i])
                      mark('')
                    }}
                  >
                    {t.items[i]}
                  </button>
                ))}
              </div>
            </>
          )}
          {t.type === 'match' && (
            <>
              <div class="row">
                <b class="grow">
                  {left === null
                    ? '先点左边，再点右边。相同编号是一对。'
                    : '已选左边第 ' + (left + 1) + ' 项，再点右边配对。'}
                </b>
                <button disabled={locked} class="link" onClick={clear}>
                  <I n="RotateCcw" size={17} />
                  重连
                </button>
              </div>
              <div class="pairs">
                {indices.map((j, i) => {
                  const pair = Object.keys(edges).find((k) => edges[k] === j)
                  return (
                    <>
                      <button
                        disabled={locked}
                        class={'tile row ' + (left === i ? 'chosen' : edges[i] !== undefined ? 'paired' : '')}
                        onClick={() => {
                          setLeft(i)
                          mark('')
                        }}
                      >
                        <b class="num">{i + 1}</b>
                        <span>{t.pairs[i][0]}</span>
                      </button>
                      <button
                        disabled={locked}
                        class={'tile row ' + (pair !== undefined ? 'paired' : '')}
                        onClick={() => link(j)}
                      >
                        <b class="num">{pair === undefined ? '?' : Number(pair) + 1}</b>
                        <span>{t.pairs[j][1]}</span>
                      </button>
                    </>
                  )
                })}
              </div>
            </>
          )}
          <div ref={feedback} class="stack response">
            {hint && !locked && !state && (
              <div class="note">
                <b>小橘提示　</b>
                {t.hint}
              </div>
            )}
            {(show || state) && (
              <div role="status" class={'callout ' + (state === 'no' && !show ? 'retry' : 'success')}>
                <h3>
                  {show
                    ? '参考答案'
                    : state === 'ok'
                      ? review && (tries || assisted.current)
                        ? '答对啦！下次独立答对就能移出错题。'
                        : '答对了！'
                      : tries >= 2
                        ? '换个思路，再试一次'
                        : '还差一点，再试试看'}
                </h3>
                {showSolution && state !== 'ok' && <p class="solution">{answer(t)}</p>}
                <p>{solved || showSolution ? t.why : canHint ? t.hint : '想一想关键条件，再挑战一次。'}</p>
              </div>
            )}
          </div>
        </div>
        <div class="row foot wrap">
          {fallen && (
            <b class="bad">{battle ? '小船需要补给' : duel.gate ? '护盾重置，再试一次' : '体力用完啦，保留进度'}</b>
          )}
          {!solved && !fallen && canHint && (
            <Btn
              icon="Lightbulb"
              disabled={busy}
              onClick={() => {
                assisted.current = true
                help(!hint)
                if (state === 'no') clear()
              }}
            >
              {hint ? '收起提示' : '提示'}
            </Btn>
          )}
          {teacher && !locked && (
            <Btn icon="Eye" onClick={() => reveal(true)}>
              揭晓答案
            </Btn>
          )}
          <span class="grow" />
          {fallen ? (
            <Btn
              icon="RefreshCw"
              c="orange"
              disabled={busy}
              onClick={() => {
                clear()
                onRefill()
              }}
            >
              {battle ? '返回港口' : duel.gate ? '重新挑战 BOSS' : '补给再战'}
            </Btn>
          ) : solved ? (
            <Btn c="orange" end="ArrowRight" disabled={busy} onClick={onNext}>
              {last ? '完成挑战' : '下一题'}
            </Btn>
          ) : (
            <Btn c="blue" disabled={!ready || state === 'no' || busy} end="Check" onClick={check}>
              确认答案
            </Btn>
          )}
        </div>
      </div>
      {duel && <Arena duel={duel} action={state} turn={tries} {...{ t, assisted, locked }} />}
    </>
  )
}
export function Lesson({ user, go, patch, close, home, id, review, teacher, score, setScore, setPin }) {
  const l = lessons[review ? id[0] : id]
  const gate = l.boss && !teacher && !review
  const mode = modeFor(user)
  const helped = useRef(new Set())
  const [before] = useState(user)
  const [arrived, atDestination] = useState(
    () => teacher || review || matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [initial] = useState(() => earnings(user))
  const reward = earnings(user) - initial
  const questions = useMemo(() => rounds(l, gate ? user.difficulty : null), [l, gate, user.difficulty])
  const resume = review ? id[1] : gate ? 0 : (user.stars[l.id] || 0) % 3
  const [idx, set] = useState(teacher ? -1 : resume)
  const [lab, experiment] = useState(false)
  const max = review ? 4 : mode.life
  const [life, heal] = useState(max)
  const [notes, show] = useState(false)
  const scroll = useRef()
  const finish = idx === questions.length
  const station = stations[l.s]
  const doneStation = !l.branch && !l.boss && count(user, station) === 4
  const path = progress(user, l.w)
  const following = itinerary.slice(itinerary.indexOf(l) + 1).find((x) => !x.branch && x.w === l.w)
  const next = teacher ? itinerary[itinerary.indexOf(l) + 1] : user.unlocked ? following : path.next
  const branch = gate && zones[l.s].branch
  const nextIsland = (user.unlocked || path.complete) && l.w < 3
  const anotherArea = next && !next.branch && l.s !== next.s
  useEffect(() => {
    if (finish && !arrived) return
    scroll.current.closest('.screen').scrollTop = 0
    if (finish && !teacher) {
      celebrate(doneStation || gate || path.complete)
      if (user.unlocked && next) setPin(next.id)
    }
  }, [idx, arrived])
  function result(good, first) {
    if (teacher) return
    if (!good) heal((n) => Math.max(0, n - 1))
    const key = questions[idx].key
    patch((u) => {
      const miss = { ...u.miss },
        stars = { ...u.stars }
      if (!good) miss[key] = (miss[key] || 0) + 1
      else {
        if (first) delete miss[key]
        if (!review && (!gate || idx === questions.length - 1))
          stars[l.id] = gate ? 3 : Math.max(stars[l.id] || 0, idx + 1)
      }
      return { miss, stars }
    })
  }
  const advance = () => {
    if (next) {
      if (!teacher) patch({ w: next.w })
      go(teacher ? 'present' : 'learn', next.id, true)
    } else {
      if (!teacher && nextIsland) patch({ w: l.w + 1 })
      home()
    }
  }
  if (finish && !arrived) return <Journey {...{ l, user, before, next }} arrive={() => atDestination(true)} />
  return (
    <Screen
      title={
        <>
          {teacher ? '投屏课堂' : review ? '错题重练' : islands[l.w]}
          <small>{teacher ? lessonCode(l) : labelFor(l)}</small>
          <span>{l.title}</span>
        </>
      }
      back={close}
      cls={'learning ' + (teacher ? 'project' : finish ? '' : 'in-combat')}
      extra={
        <>
          {teacher ? <Score score={score} setScore={setScore} /> : !review && <Stars n={user.stars[l.id]} />}
          <Fullscreen />
          <Round title="回到地图" n="House" go={home} />
        </>
      }
    >
      <div ref={scroll} class="lesson-body stack">
        {teacher && !finish && (
          <div class="steps row center">
            {['学一招', '挑战 1', '挑战 2', '挑战 3'].map((n, i) => (
              <button
                class={i === idx + 1 ? 'active' : ''}

                onClick={() => set(i - 1)}
              >
                {n}
              </button>
            ))}
          </div>
        )}
        {idx === -1 ? (
          <Intro l={l} experiment={experiment} start={() => set(0)} />
        ) : finish ? (
          <div class="board stack celebrate">
            {teacher ? (
              <>
                <h1>本关讲解完成</h1>
                <p>
                  珊瑚队 {score[0]} 分　·　鲸鱼队 {score[1]} 分
                </p>
                <p>{l.ask}</p>
                <details>
                  <summary>参考思路</summary>
                  {l.guide}
                </details>
              </>
            ) : (
              <>
                <div class="row">
                  {gate ? (
                    <I n="Crown" fill="#ffce18" size={64} />
                  ) : doneStation && !l.difficulty ? (
                    <Pet i={l.s} />
                  ) : (
                    <Cat />
                  )}
                  <Stars n={3} />
                  {reward > 0 && (
                    <span class="loot">
                      <Gold n={'+' + reward} /> 金币
                    </span>
                  )}
                </div>
                <h1>
                  {user.unlocked
                    ? '测试完成 · ' + l.title
                    : path.complete
                      ? l.w === 3
                        ? '四座信标都亮了！'
                        : islands[l.w] + ' 全岛通关！'
                      : gate
                        ? '击败了「' + l.title + '」！'
                        : l.branch
                          ? '支线探索完成！'
                          : doneStation && !l.difficulty
                            ? '宝藏已解锁！'
                            : '三星过关！'}
                </h1>
                <p>
                  {user.unlocked
                    ? '已保存在全地图测试存档中。'
                    : path.complete
                      ? nextIsland
                        ? '主线和支线都已打通。扬帆前往' + islands[l.w + 1] + '，从新码头出发。'
                        : '全部 216 关已打通，北方龙城的大门打开了！'
                      : gate
                        ? anotherArea
                          ? '前往「' + zones[next.s].name + '」或走进知识支线。'
                          : '清完剩余支线，就能驱散全岛的迷雾。'
                        : l.branch
                          ? '你掌握了「' + l.tags.join('、') + '」。'
                          : doneStation && !l.difficulty
                            ? '新伙伴「' + petNames[l.s] + '」加入船队。前方有 BOSS 守卫！'
                            : '你完成了「' + l.title + '」，迷雾散开了一片。'}
                </p>
                <Story l={l} user={user} />
                {gate && !done(user, branch) && (
                  <button class="tile row fork" onClick={() => go('learn', branch.id, true)}>
                    <I n="Sparkles" size={27} />
                    <div class="grow">
                      <h3>知识支线 · {branch.title}</h3>
                      <small>{branch.tags.join(' · ')}</small>
                    </div>
                    <I n="ArrowRight" />
                  </button>
                )}
                <div class="callout">
                  <b>讲给小橘听　</b>
                  {l.ask}
                  <details>
                    <summary>看看船长怎么想</summary>
                    {l.guide}
                  </details>
                </div>
              </>
            )}
            <div class="row wrap center">
              <Btn icon="ListChecks" onClick={teacher ? close : home}>
                {teacher ? '重选课程' : '回到地图'}
              </Btn>
              {doneStation && !l.difficulty && !teacher && user.pet !== l.s && (
                <Btn
                  icon="Anchor"
                  onClick={() => {
                    patch({ pet: l.s })
                    home()
                  }}
                >
                  让它领航
                </Btn>
              )}
              {doneStation && !l.difficulty && !teacher && (
                <Btn icon="Route" c="blue" onClick={() => go('ship', l.s, true)}>
                  航线解谜
                </Btn>
              )}
              <Btn c="orange" end="ArrowRight" onClick={advance}>
                {next
                  ? teacher
                    ? '下一关 · ' + next.title
                    : next.boss
                      ? '挑战 BOSS · ' + next.title
                      : next.branch
                        ? '前往支线 · ' + next.title
                        : gate
                          ? '进入新区 · ' + zones[next.s].name
                          : '下一关 · ' + next.title
                  : !teacher && nextIsland
                    ? '前往' + islands[l.w + 1]
                    : '返回地图'}
              </Btn>
            </div>
            {!l.difficulty && (
              <button class="link" onClick={() => go('code', l.s)}>
                本站编程 · 动手试试 <I n="CodeXml" />
              </button>
            )}
          </div>
        ) : (
          <Puzzle
            key={idx}
            t={questions[idx].t}
            teacher={teacher}
            review={review}
            last={review || idx === questions.length - 1}
            onResult={result}
            onNext={() => (review ? close() : set(idx + 1))}
            openNotes={() => show(true)}
            openLab={!teacher && !l.difficulty ? () => experiment(true) : null}
            duel={
              !teacher && {
                w: l.w,
                user,
                helped,
                index: review ? 0 : idx,
                total: review ? 1 : questions.length,
                life,
                max,
                enemy: review ? 1 : questions.length - idx,
                gate,
                zone: station.i,
                kind: [-1, l.w * 2, l.w * 2 + 1][(station.i + l.j) % 3],
                boss: gate,
                name: gate ? l.title : null,
                level: review ? 0 : user.difficulty,
                elite: !!l.difficulty,
                difficulty: review ? '' : mode.name,
                review,
              }
            }
            onRefill={() => {
              heal(max)
              if (gate) {
                helped.current.clear()
                set(0)
              }
            }}
          />
        )}
      </div>
      {lab && (
        <Popup title={l.w < 2 ? labNames12[l.s] : labNames34[l.s - 12]} close={() => experiment(false)} cls="lab">
          <LabProgress.Provider
            value={
              teacher
                ? null
                : { labs: user.labs, record: (id) => patch((u) => ({ labs: { ...u.labs, [id]: true } })) }
            }
          >
            {l.w < 2 ? <Lab12 l={l} /> : <Lab34 l={l} />}
          </LabProgress.Provider>
        </Popup>
      )}
      {notes && (
        <Popup title={l.title} close={() => show(false)} pic={3}>
          <p class="teach">{l.teach}</p>
          <Example l={l} />
          <details>
            <summary>想一想 · {l.ask}</summary>
            <p>{l.guide}</p>
          </details>
          <Btn c="blue" onClick={() => show(false)}>
            继续战斗
          </Btn>
        </Popup>
      )}
    </Screen>
  )
}
