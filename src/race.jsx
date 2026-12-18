import { useState, useRef, useEffect, useLayoutEffect } from 'preact/hooks'
import { I, Btn, Round, Pic, Screen, Fullscreen, sound, celebrate } from './ui'
import { grades, islands, shuffle } from './course'
import { raceRiddle } from './riddles'

export function Boat({ mini = false }) {
  const uid = mini ? 'm' : 'r'
  return (
    <svg class={mini ? 'speed-icon' : 'speedboat'} viewBox="0 0 100 152" aria-hidden="true">
      <defs>
        <linearGradient id={uid + 'red'}>
          <stop stop-color="#b92019" />
          <stop offset=".34" stop-color="#ff7642" />
          <stop offset=".55" stop-color="#ff4527" />
          <stop offset=".96" stop-color="#ce2510" />
        </linearGradient>
        <linearGradient id={uid + 'white'}>
          <stop stop-color="#f7d2a7" />
          <stop offset=".3" stop-color="#fffbed" />
          <stop offset=".64" stop-color="#fffef0" />
          <stop offset="1" stop-color="#f0c598" />
        </linearGradient>
      </defs>
      <g stroke="#603124" stroke-width="3" stroke-linejoin="round">
        <rect x="38" y="124" width="24" height="24" fill="#2f455a" rx="6" />
        <path fill="#e4923f" d="M50 3 Q1 38 16 131 Q50 147 84 131 Q99 38 50 3Z" />
        <path fill={'url(#' + uid + 'white)'} d="M50 3 Q9 41 18 126 Q50 139 82 126 Q91 41 50 3Z" />
        <path fill={'url(#' + uid + 'red)'} d="M50 5 Q21 45 23 80 L25 122 Q50 129 75 122 L77 80 Q79 45 50 5Z" />
        <path fill="#fff1b4" stroke="none" d="M50 15 L41 70 H59Z" />
        <path fill="#205172" d="M28 71 Q50 55 72 71 L70 117 Q50 120 30 117Z" />
        <path fill="#84d5ec" d="M25 72 Q50 48 75 72 L69 88 Q50 79 31 88Z" />
        <path stroke="white" stroke-width="5" d="M34 77l9-11m0 12l12-15" />
        <path fill="#ffcf79" d="M31 93 Q40 86 48 93 V112 H31Z M52 93 Q62 86 69 93 V112 H52Z" />
        <path fill="#ff7642" d="M33 101 Q40 96 46 101 V108H33Z M54 101Q61 96 67 101V108H54Z" />
        <path d="M16 76L18 111M84 76L82 111" stroke="#f9fbf4" stroke-width="4" />
        <circle cx="50" cy="48" r="9" fill="#e4a227" />
        <path fill="#fff59f" stroke="none" d="M50 40L52 45L58 46L54 51L55 56L50 53L45 56L46 51L42 46L48 45Z" />
      </g>
    </svg>
  )
}
function course(w) {
  return Array.from({ length: 10 }, (_, stage) => {
    const t = raceRiddle(w, stage)
    return { ...t, lanes: shuffle(t.answers) }
  })
}
export function Race({ w, user, patch, close, home }) {
  const [level, setLevel] = useState(w)
  const [qs, load] = useState([])
  const [turn, setTurn] = useState(0)
  const [lane, steer] = useState(1)
  const [time, duration] = useState(0)
  const [state, mode] = useState('ready')
  const [runs, log] = useState([])
  const [clock, elapsed] = useState(0)
  const [boost, turbo] = useState(false)
  const lock = useRef(false),
    root = useRef(),
    pressed = useRef(1),
    swipe = useRef(null)
  const t = qs[turn],
    racing = state === 'play',
    done = state === 'end'
  const record = level + '-' + time
  const correct = runs.filter(Boolean).length
  const combo = runs.slice(runs.lastIndexOf(false) + 1).length
  const best = user.records[record] || 0
  const switchLane = (i) => {
    if (!racing || lock.current || i < 0 || i > 2) return
    if (pressed.current !== i) sound('step')
    pressed.current = i
    steer(i)
  }
  function start() {
    load(course(level))
    setTurn(0)
    log([])
    steer(1)
    pressed.current = 1
    elapsed(0)
    turbo(false)
    lock.current = false
    mode('play')
  }
  function finishGate() {
    if (lock.current) return
    lock.current = true
    const hit = t.lanes[pressed.current] === t.answers[0]
    log((a) => [...a, hit])
    mode('result')
    elapsed(1)
    sound(hit ? 'right' : 'wrong')
    if (turn === 9) {
      const score = correct + Number(hit)
      patch((u) => ({ records: { ...u.records, [record]: Math.max(best, score) } }))
    }
  }
  function next() {
    if (turn === 9) {
      mode('end')
      if (correct >= 6) celebrate(correct === 10)
      return
    }
    setTurn(turn + 1)
    turbo(false)
    elapsed(0)
    lock.current = false
    mode('play')
  }
  const dash = () => {
    if (racing && !boost && !lock.current) turbo(true)
  }
  useEffect(() => {
    if (!racing || (!time && !boost)) return
    let timer,
      base = performance.now(),
      initial = clock
    const frame = (now) => {
      const v = boost ? initial + (now - base) / 390 : initial + (now - base) / (1000 * time)
      if (v >= 1) finishGate()
      else {
        elapsed(Math.max(0, v))
        timer = requestAnimationFrame(frame)
      }
    }
    timer = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(timer)
  }, [racing, boost, turn, time])
  useLayoutEffect(() => {
    const stop = () => {
      if (document.hidden && racing) mode('pause')
    }
    const key = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
      if (racing && ['ArrowLeft', 'ArrowRight', '1', '2', '3', ' ', 'a', 'd'].includes(e.key)) {
        e.preventDefault()
        if (e.key === ' ') dash()
        else if ('123'.includes(e.key)) switchLane(Number(e.key) - 1)
        else switchLane(pressed.current + (['ArrowLeft', 'a'].includes(e.key) ? -1 : 1))
      } else if (e.key === ' ' && state === 'result') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', key)
    document.addEventListener('visibilitychange', stop)
    return () => {
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', stop)
    }
  }, [racing, boost, lane, state])
  useLayoutEffect(() => {
    root.current.closest('.screen').scrollTop = 0
  }, [turn, done, state === 'ready'])
  return (
    <Screen
      title="快艇竞速"
      back={close}
      cls={'regatta ' + (racing ? 'racing' : '')}
      extra={
        <>
          {racing && (
            <Btn icon="Pause" onClick={() => mode('pause')}>
              暂停
            </Btn>
          )}
          <Fullscreen />
          <Round n="House" title="回到地图" go={home} />
        </>
      }
    >
      <div ref={root} class="race-body">
        <div
          class="courseway"
          onTouchStart={(e) => {
            swipe.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (swipe.current === null) return
            const dx = e.changedTouches[0].clientX - swipe.current
            if (Math.abs(dx) > 24) switchLane(lane + Math.sign(dx))
            swipe.current = null
          }}
        >
          <div class="lanes">
            <div class="separator" />
            <div class="separator" />
            <div class="wake" style={{ left: ((lane + 0.5) * 100) / 3 + '%' }}>
              {Array.from({ length: 16 }, (_, i) => (
                <i
                  class="foam"
                  style={{ '--a': (i % 2 ? -1 : 1) * (6 + i * 2) + 'px', animationDelay: -i * 0.13 + 's' }}
                />
              ))}
              <Boat />
            </div>
            {t &&
              !done &&
              t.lanes.map((a, i) => (
                <button
                  disabled={!racing}
                  aria-label={'航道 ' + (i + 1) + ' · ' + a}
                  class={
                    'lane ' +
                    (lane === i ? 'aimed ' : '') +
                    (state === 'result' ? (a === t.answers[0] ? 'bullseye' : i === lane ? 'missed' : '') : '')
                  }
                  style={{ left: (i * 100) / 3 + '%' }}
                  onClick={() => switchLane(i)}
                >
                  <span style={{ top: 10 + clock * 53 + '%' }}>{a}</span>
                </button>
              ))}
          </div>
          {(!t || done || state === 'pause') && (
            <div class="race-banner">
              {done ? '到达终点' : state === 'pause' ? '航行暂停' : islands[level] + '大奖赛'}
            </div>
          )}
        </div>
        <div class="board race-panel stack">
          {!t || done ? (
            <>
              <div class="row">
                <Pic i={done ? 4 : 1} />
                <h1>{done ? '本局答对 ' + correct + ' / 10' : '选对航道，冲向终点！'}</h1>
              </div>
              {done ? (
                <div class="row center lap-results">
                  {runs.map((x) => (
                    <I n={x ? 'CheckCircle2' : 'X'} size={21} class={x ? 'good' : 'bad'} />
                  ))}
                </div>
              ) : (
                <p>每道水门有 3 条航道。点选正确答案，驾驶快艇穿过去。共 10 道水门，每局题目都会变化。</p>
              )}
              <div class="row stretch">
                {grades.map((g, i) => (
                  <Btn c={level === i ? 'blue' : 'soft'} onClick={() => setLevel(i)}>
                    {g}
                  </Btn>
                ))}
              </div>
              <div class="row stretch">
                {[0, 12, 6].map((sec, i) => (
                  <Btn c={time === sec ? 'blue' : 'soft'} onClick={() => duration(sec)}>
                    {['不限时', '12 秒', '6 秒'][i]}
                  </Btn>
                ))}
              </div>
              <p class="note">这条赛道的最高纪录　{best} / 10</p>
              <Btn c="orange" icon="Flag" onClick={start}>
                {done ? '再来一局' : '开始比赛'}
              </Btn>
            </>
          ) : state === 'pause' ? (
            <>
              <h1>歇一会儿</h1>
              <p>第 {turn + 1} 道水门，成绩和剩余时间都已保留。</p>
              <Btn c="orange" icon="Play" onClick={() => mode('play')}>
                继续航行
              </Btn>
            </>
          ) : (
            <>
              <div class="row between">
                <b>第 {turn + 1} / 10 道</b>
                <b>连对 {combo} 题</b>
                <span class="tag">{time ? Math.ceil((1 - clock) * time) + ' 秒' : '不限时'}</span>
              </div>
              <div class="bar">
                <div style={{ width: (1 - clock) * 100 + '%' }} />
              </div>
              <h2>{t.q}</h2>
              {t.code && <pre>{t.code}</pre>}
              {racing ? (
                <>
                  <div class="row stretch lane-choices">
                    {t.lanes.map((a, i) => (
                      <Btn c={lane === i ? 'blue' : 'soft'} onClick={() => switchLane(i)}>
                        {a}
                      </Btn>
                    ))}
                  </div>
                  <Btn onClick={dash} disabled={boost} c="orange" icon="Flag">
                    {boost ? '冲刺中…' : '加速过门'}
                  </Btn>
                  <small>点上方答案换道，也能用 ← → 控制。空格加速。{time ? '倒计时结束会自动过门。' : ''}</small>
                </>
              ) : (
                <>
                  <div class={'callout ' + (runs.at(-1) ? 'success' : 'retry')}>
                    <h3>{runs.at(-1) ? '完美通过！' : '撞到浮标了！正确答案是 ' + t.answers[0]}</h3>
                    <p>{t.why}</p>
                  </div>
                  <Btn c="orange" end="ArrowRight" onClick={next}>
                    {turn === 9 ? '到达终点' : '下一道水门'}
                  </Btn>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </Screen>
  )
}
