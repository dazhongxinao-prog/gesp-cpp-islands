import { useState, useMemo, useEffect, useRef } from 'preact/hooks'
import { Screen, Pic, Btn, Round, Popup, I, sound, celebrate, Fullscreen } from './ui'
import { Choice } from './workshop'
import { stations, islands } from './course'
import { ocean, trace, arrows, dirs, routes, sample } from './navigation'
import { runCpp, stopCpp } from './compiler/index.js'

function Reef({ type }) {
  return (
    <svg class={'reef reef' + type} viewBox="0 0 70 70" aria-label="暗礁" role="img">
      <ellipse cx="35" cy="51" rx="32" ry="10" fill="#006790" opacity=".52" />
      <path
        d="M5 49 Q15 55 24 54 T44 55 T65 48 M16 58 Q35 62 55 58"
        fill="none"
        stroke="#b5faff"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path
        d="M8 43 L15 24 23 21 30 12 43 15 48 29 59 32 63 47 50 52 21 52Z"
        fill="#526582"
        stroke="#214663"
        stroke-width="3"
        stroke-linejoin="round"
      />
      <path d="M10 42L16 25 25 24 31 14 40 16 34 27 24 29 18 41Z" fill="#b7c5da" />
      <path d="M26 52L33 28 42 19 45 34 41 47 59 46 53 51Z" fill="#334763" />
      <path d="M44 44L49 31 57 34 60 39 55 37 50 43Z" fill="#90a4b9" />
    </svg>
  )
}
function Board({ map, points, mode }) {
  const { start, end, jewels, rocks } = map
  const loc = points.at(-1),
    prior = points.at(-2)
  const hit = (p) => points.some((x) => String(x) === p)
  return (
    <div class={'sea-game theme' + mode}>
      <div class="water">
        {Array.from({ length: 49 }, (_, i) => {
          let p = (i % 7) + ',' + Math.floor(i / 7)
          return (
            <div class="sector" key={i}>
              {rocks.includes(p) ? (
                <Reef type={mode} />
              ) : jewels.includes(p) && !hit(p) ? (
                <Pic i={5} />
              ) : p === String(end) ? (
                <Pic i={4} />
              ) : p === String(start) ? (
                <I n="Anchor" size={26} />
              ) : null}
            </div>
          )
        })}
        <svg class="track" viewBox="0 0 700 700">
          <polyline
            points={points.map(([x, y]) => x * 100 + 50 + ',' + (y * 100 + 50)).join(' ')}
            fill="none"
            stroke="#fffadd"
            stroke-width="10"
            stroke-dasharray="8 19"
            stroke-linecap="round"
          />
        </svg>
        <div
          class="boat"
          style={{
            left: (loc[0] * 100) / 7 + '%',
            top: (loc[1] * 100) / 7 + '%',
            transform: prior && prior[0] > loc[0] ? 'scaleX(-1)' : 'none',
          }}
        >
          <Pic i={1} />
        </div>
      </div>
    </div>
  )
}
const symbols = (s) => [...s].map((x) => arrows[x]).join(' ')
const calls = (s) => [...s].map((x) => dirs[x] + '();').join(' ')
const wrapper = `#include <iostream>
#include <string>
void left(){ std::cout << 'L'; }
void right(){ std::cout << 'R'; }
void up(){ std::cout << 'U'; }
void down(){ std::cout << 'D'; }
`
function program(w, a, b, n) {
  let code = calls(a),
    fn = ''
  if (w === 1) code = 'for (int i=0; i<' + n + '; ++i) {\n    ' + code + '\n  }'
  if (w === 2) code = 'std::string path = "' + a + '";\n  for(char c : path) std::cout << c;'
  if (w === 3) {
    fn = 'void sail() { ' + code + ' }\n'
    code = 'sail();\n  ' + calls(b) + '\n  sail();'
  }
  return fn + 'int main() {\n  ' + code + '\n  return 0;\n}'
}
export function Voyage({ user, patch, id, go, home, close }) {
  const s = stations[id],
    w = s.w
  const map = useMemo(() => ocean(id), [id]),
    fuel = map.limit
  const [a, write] = useState(''),
    [b, put] = useState('')
  const [idx, focus] = useState(0)
  const [times, repeat] = useState(2)
  const [cpp, setCpp] = useState(false)
  const [source, edit] = useState('')
  const [msg, say] = useState('')
  const [busy, status] = useState('')
  const [points, move] = useState([map.start])
  const [win, finish] = useState(false),
    [help, hint] = useState(0)
  const [speed, fast] = useState(false)
  const [playing, play] = useState(false)
  const generation = useRef(0)
  const cmds = w === 1 ? a.repeat(times) : w === 3 ? a + b + a : a
  const allowed = w === 1 ? routes[id][0].length : fuel
  const active = idx ? b : a
  const change = idx ? put : write
  const lock = !!busy || playing
  const switchTo = (i) => go('ship', i, true)
  const reset = () => {
    generation.current++
    stopCpp()
    status('')
    play(false)
    move([map.start])
    say('')
    finish(false)
  }
  function add(c) {
    if (lock) return
    if (active.length >= allowed) {
      say(w === 1 ? '循环体已满，调整重复次数或撤掉几步。' : '指令已满，点一条指令就能移除它。')
      return
    }
    reset()
    change(active + c)
  }
  const remove = (i = active.length - 1) => {
    if (!lock && i >= 0) {
      reset()
      change(active.slice(0, i) + active.slice(i + 1))
    }
  }
  async function start() {
    if (lock || (!cpp && !cmds)) return
    reset()
    const run = generation.current
    let current = cmds
    if (cpp) {
      status('正在准备…')
      let { outputs, error } = await runCpp(wrapper + source, [''], status)
      if (generation.current !== run) return
      status('')
      if (error) {
        say(error)
        return
      }
      current = outputs[0].replace(/\s/g, '')
      if (!/^[URDL]+$/.test(current)) {
        say('请调用方向函数，或只输出代表方向的字母 U、R、D、L。')
        return
      }
    }
    const plan = trace(map, current)
    play(true)
    for (let i = 1; i < plan.points.length; i++) {
      await new Promise((r) => setTimeout(r, speed ? 125 : 365))
      if (generation.current !== run) return
      move(plan.points.slice(0, i + 1))
      sound(map.jewels.includes(String(plan.points[i])) ? 'right' : 'step')
    }
    play(false)
    if (plan.fail) {
      sound('wrong')
      say(plan.fail)
    } else {
      finish(true)
      celebrate()
      patch((u) => ({ ships: { ...u.ships, [id]: true } }))
    }
  }
  useEffect(
    () => () => {
      generation.current++
      stopCpp()
    },
    []
  )
  useEffect(() => {
    const listen = (e) => {
      if (
        cpp ||
        lock ||
        win ||
        /INPUT|SELECT|BUTTON|TEXTAREA/.test(e.target.tagName) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return
      const d = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' }[e.key]
      if (d) {
        e.preventDefault()
        add(d)
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        start()
      }
      if (e.key === 'Backspace') {
        e.preventDefault()
        remove()
      }
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  })
  const gems = map.jewels.filter((g) => points.some((x) => String(x) === g)).length
  return (
    <Screen
      title="航线解谜"
      back={close}
      cls="sailing"
      extra={
        <>
          <Choice id={id} user={user} change={switchTo} kind="ships" />
          <Fullscreen />
          <Round n="House" title="回到地图" go={home} />
        </>
      }
    >
      <div class="board sail-box">
        <div class="scene stack">
          <div class="row between">
            <b class="row">
              <I n="Flag" />
              {islands[w]} · {s.name}
            </b>
            <span class="row">
              <Pic i={5} size={26} />
              <b>
                {gems} / {map.jewels.length}
              </b>
            </span>
          </div>
          <Board map={map} points={points} mode={w} />
          <div class="row">
            <b class="grow">剩余燃料　{fuel + 1 - points.length} 步</b>
            <button class="link" onClick={() => fast(!speed)}>
              航速 ×{speed ? 3 : 1}
            </button>
          </div>
        </div>
        <div class="orders stack">
          <div class="row">
            <h2 class="grow">{['方向指令', '重复航线', '路线字符串', '自定义函数'][w]}</h2>
            <button
              class="link"
              disabled={lock}
              onClick={() => {
                reset()
                if (!cpp) edit(program(w, a, b, times))
                setCpp(!cpp)
              }}
            >
              <I n={cpp ? 'Gamepad2' : 'CodeXml'} />
              {cpp ? '返回积木' : '用 C++ 驾驶'}
            </button>
          </div>
          <p>收齐星星，避开礁石，最后停在宝箱上。每走一格消耗一步燃料。</p>
          {cpp ? (
            <>
              <small>
                已提供 up()、down()、left()、right()，每次调用走一格。也可输出
                U、D、L、R。返回积木时保留原积木，代码单独试跑。
              </small>
              <details>
                <summary>查看预置的 6 行代码</summary>
                <pre>{wrapper}</pre>
              </details>
              <textarea
                class="mono helm"
                rows={8}
                value={source}
                onInput={(e) => edit(e.target.value)}
                spellcheck={false}
                disabled={lock}
                aria-label="航线 C++ 程序"
              />
            </>
          ) : (
            <>
              {w === 0 && <small>点下方箭头编排指令，再点「起航」。点队列里的箭头可撤回那一步。</small>}
              {w === 1 && (
                <div class="row">
                  <b>整段重复</b>
                  {[2, 3].map((k) => (
                    <Btn
                      c={times === k ? 'blue' : 'soft'}
                      disabled={lock}
                      onClick={() => {
                        reset()
                        repeat(k)
                      }}
                    >
                      {k} 次
                    </Btn>
                  ))}
                  <small>每段至多 {allowed} 步</small>
                </div>
              )}
              {w === 2 && <p class="note">从左到右读取字符串。U 上、D 下、L 左、R 右。点箭头为字符串添加字母。</p>}
              {w === 3 && (
                <>
                  <p class="note">程序依次执行「函数 → 中段 → 函数」。改一次函数，两处一起变。</p>
                  <div class="row stretch">
                    {['函数 sail', '中段'].map((n, k) => (
                      <Btn c={idx === k ? 'blue' : 'soft'} onClick={() => focus(k)}>
                        {n}（{k ? b.length : a.length}）
                      </Btn>
                    ))}
                  </div>
                </>
              )}
              <div class="slots row wrap">
                {!active && <span>等待你的方向指令…</span>}
                {[...active].map((x, i) => (
                  <button
                    class="inst"
                    onClick={() => remove(i)}
                    disabled={lock}
                    aria-label={'删除第' + (i + 1) + '步'}
                  >
                    {w === 2 ? x : arrows[x]}
                  </button>
                ))}
              </div>
              <div class="row arrows">
                {['L', 'U', 'D', 'R'].map((x, i) => (
                  <Btn disabled={lock} c="blue" title={['左', '上', '下', '右'][i]} onClick={() => add(x)}>
                    {arrows[x]}
                  </Btn>
                ))}
                <Round n="Undo2" title="撤回" go={() => remove()} />
                <Round
                  n="Trash2"
                  title="清空指令"
                  go={() => {
                    if (!lock) {
                      reset()
                      write('')
                      put('')
                    }
                  }}
                />
              </div>
              <div class="row">
                <small class="grow">
                  完整航线 · {cmds.length} / {fuel} 步
                </small>
                <small class="mono">{w === 2 ? a : symbols(cmds)}</small>
              </div>
            </>
          )}
          {busy && <b>{busy}</b>}
          {msg && (
            <pre class="sail-msg" role="alert">
              {msg}
            </pre>
          )}
          {!!help && (
            <div class="note">
              {help === 1
                ? '试一试从 ' +
                  symbols(sample(id).slice(0, 2)) +
                  ' 开始。' +
                  (w === 1
                    ? '找出一段重复的图案。'
                    : w === 3
                      ? '先看看首尾哪些箭头完全相同。'
                      : '先规划拿到第一颗星的路线。')
                : '可行解　' +
                  (w === 3
                    ? '函数 ' + symbols(routes[id][0]) + '，中段 ' + symbols(routes[id][1])
                    : w === 1
                      ? symbols(routes[id][0]) + ' 重复 ' + routes[id][1] + ' 次'
                      : symbols(sample(id)))}
            </div>
          )}
          <div class="row foot">
            <Btn icon="Lightbulb" onClick={() => hint((help + 1) % 3)}>
              {['提示', '看一条路线', '收起'][help]}
            </Btn>
            <div class="grow" />
            {lock ? (
              <Btn icon="Pause" onClick={reset}>
                停止
              </Btn>
            ) : (
              <Btn c="orange" icon="Play" onClick={start} disabled={!cpp && !cmds}>
                起航
              </Btn>
            )}
          </div>
        </div>
      </div>
      {win && (
        <Popup title="顺利靠岸！" pic={4} close={() => finish(false)}>
          <p>
            收齐 {gems} 颗海星，航线用掉 {points.length - 1} 步燃料。航海日志里又有一条成功记录！
          </p>
          <div class="row stretch">
            <Btn onClick={home}>回到地图</Btn>
            <Btn c="orange" end="ArrowRight" onClick={() => switchTo((id + 1) % 24)}>
              {id === 23 ? '再航行一次' : '下一条航线'}
            </Btn>
          </div>
        </Popup>
      )}
    </Screen>
  )
}
