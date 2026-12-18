import { createContext } from 'preact'
import { useEffect, useState, useContext } from 'preact/hooks'
import { Btn, I, Pic, sound, LabProgress } from './ui'

export const labNames34 = [
  '点亮进制灯塔',
  '冰镜温度锁',
  '极光逻辑门',
  '雪橇换位赛',
  '修复雪狐电报',
  '环岛采星赛',
  '指针输能台',
  '银河货舱',
  '搭起递推星桥',
  '彗星排序赛',
  '星图预算挑战',
  '观星台接线员',
]

const seq = (n) => Array.from({ length: n }, (_, i) => i)
const replaceAt = (a, i, x) => a.map((v, j) => (i === j ? x : v))
const bits = (n, len = 8) => n.toString(2).padStart(len, '0')
const last = (a) => a[a.length - 1]
const LabDone = createContext(null)
const methods = [Beacon, IceMirror, Logic, Sled, Radio, Ring, Pump, Loading, Bridge, Race, Budget, Cable]

export function Lab34({ l }) {
  return <Challenges key={l.id} s={l.s} j={l.j ?? l.id % 4} />
}
function Challenges({ s, j }) {
  const [n, select] = useState(j)
  const [attempt, reset] = useState(0)
  const Lab = methods[s - 12],
    progress = useContext(LabProgress)
  return (
    <div class="lab34">
      <div class="l34-switch">
        <span>挑战</span>
        {seq(4).map((i) => (
          <button
            key={i}
            type="button"
            aria-label={'挑战 ' + (i + 1)}
            data-solved={progress?.labs[s * 4 + i]}
            aria-pressed={i === n}
            onClick={() => select(i)}
          >
            {i + 1}
          </button>
        ))}
        <button type="button" onClick={() => reset(attempt + 1)}>
          <I n="RotateCcw" size={16} />
          重试
        </button>
      </div>
      <LabDone.Provider value={() => progress?.record(s * 4 + n)}>
        <Lab key={n + ':' + attempt} n={n} next={() => select((n + 1) % 4)} />
      </LabDone.Provider>
    </div>
  )
}
function Game({ goal, children, ok, tip, success, next }) {
  const mark = useContext(LabDone)
  useEffect(() => {
    if (ok) {
      sound('win')
      mark?.()
    }
  }, [ok])
  return (
    <>
      <h3 class="l34-goal">
        <I n="Flag" size={19} />
        {goal}
      </h3>
      <div class="l34-stage">{children}</div>
      <div class={'l34-info' + (ok ? ' l34-win' : '')} role="status" aria-live="polite">
        {ok ? <Pic i={5} size={34} /> : <I n="Lightbulb" size={23} />}
        <div>
          {ok ? (
            <>
              <b>挑战成功！</b> {success}
            </>
          ) : (
            tip
          )}
        </div>
        {ok && (
          <Btn c="orange" onClick={next} size={16} end="ChevronRight">
            换一题
          </Btn>
        )}
      </div>
    </>
  )
}
function Key({ children, on, cls = '', ...p }) {
  return (
    <button type="button" aria-pressed={on} class={'l34-key ' + cls} {...p}>
      {children}
    </button>
  )
}
function Controls({ children }) {
  return <div class="l34-controls">{children}</div>
}
function Undo({ history, set }) {
  return (
    <Btn icon="Undo2" size={17} disabled={history.length <= 1} onClick={() => set(history.slice(0, -1))}>
      撤一步
    </Btn>
  )
}
function Strip({ n, len = 8, toggle, signed = false }) {
  return (
    <div class="l34-lights" style={{ '--count': len }}>
      {seq(len)
        .reverse()
        .map((i) => {
          const on = !!(n & (1 << i))
          const digit = (
            <>
              <strong>{+on}</strong>
              <small>{signed && i === len - 1 ? '±' : 1 << i}</small>
            </>
          )
          return toggle ? (
            <button
              type="button"
              key={i}
              aria-label={'位权 ' + (1 << i)}
              aria-pressed={on}
              onClick={() => toggle(1 << i)}
            >
              {digit}
            </button>
          ) : (
            <div key={i} data-on={on ? 1 : 0}>
              {digit}
            </div>
          )
        })}
    </div>
  )
}

function Beacon({ n, next }) {
  const [x, set] = useState(0)
  const target = [13, 45, 59, 166][n]
  const base = [10, 10, 8, 16][n]
  const diff = target ^ x
  const high = 1 << Math.floor(Math.log2(diff || 1))
  const weighted = seq(8)
    .reverse()
    .filter((i) => x & (1 << i))
    .map((i) => 1 << i)
  return (
    <Game
      goal={
        '点击灯泡，发出' + { 10: '十', 8: '八', 16: '十六' }[base] + '进制信号 ' + target.toString(base).toUpperCase()
      }
      ok={x === target}
      next={next}
      tip={
        !x
          ? '下方是每盏灯的位权，点亮的位权相加就是十进制数。再点一次可以熄灯。'
          : '目前' +
            (x < target ? '偏小' : '偏大') +
            '。从左边第一个不合适的灯开始，试试' +
            (x & high ? '关掉' : '点亮') +
            '位权 ' +
            high +
            ' 的灯。'
      }
      success={bits(x) + ' 的亮灯分量恰好加成 ' + x + '。'}
    >
      <Strip n={x} toggle={(w) => set(x ^ w)} />
      <code class="l34-readout">
        {weighted.join(' + ') || '0'} = {x}
      </code>
      <div class="l34-metrics">
        {[8, 10, 16].map((b) => (
          <div key={b}>
            <small>{b} 进制</small>
            <strong>{x.toString(b).toUpperCase()}</strong>
          </div>
        ))}
      </div>
    </Game>
  )
}

function IceMirror({ n, next }) {
  const v = [5, 11, 28, 63][n]
  const [k, advance] = useState(0)
  const [err, show] = useState('')
  const steps = ['正数', '原码', '反码', '补码']
  const nums = [v, v | 128, 255 - v, 256 - v]
  const ops = ['翻转符号位', '翻转低七位', '二进制加 1']
  const hints = [
    '先保留温度的大小，只动最左边的符号位。',
    '符号位已经正确。让后面每一盏亮灯变灭，暗灯变亮。',
    '从反码再向前走一个数，记得把进位传到左边。',
  ]
  const tool = (i, x) => [x ^ 128, x ^ 127, x + 1][i] & 255
  const choose = (i) => {
    if (i === k) {
      show('')
      advance(k + 1)
    } else show('这一步会得到 ' + bits(tool(i, nums[k])) + '，不能生成所需的' + steps[k + 1] + '。')
  }
  return (
    <Game
      goal={'从 +' + v + ' 起步，依次造出 −' + v + ' 的 8 位原码、反码和补码。'}
      next={next}
      ok={k === 3}
      tip={err + (hints[k] || '')}
      success={'补码按无符号读是 ' + nums[3] + '，减 256 就是 −' + v + '。'}
    >
      <Strip n={nums[k]} signed />
      <div class="l34-metrics">
        {steps.map((s, i) => (
          <div key={s} data-here={i === k ? 1 : 0}>
            <small>{s}</small>
            <code>{i <= k ? bits(nums[i]) : '????????'}</code>
          </div>
        ))}
      </div>
      {k < 3 && (
        <Controls>
          {[2, 0, 1].map((i) => (
            <Key key={i} onClick={() => choose(i)}>
              {ops[i]}
            </Key>
          ))}
        </Controls>
      )}
    </Game>
  )
}

// A breadth-first search finds a minimum-length sequence of gates from any four-bit state.
const gates = [
  ['& 3u', (x) => x & 3],
  ['| 8u', (x) => x | 8],
  ['^ 5u', (x) => x ^ 5],
  ['~', (x) => ~x],
  ['<< 1', (x) => x << 1],
  ['>> 1', (x) => x >>> 1],
]
function gatePath(from, to) {
  const todo = [[from, []]],
    seen = new Set([from])
  for (const [x, route] of todo) {
    if (x === to) return route
    gates.forEach(([, fn], i) => {
      const y = fn(x) & 15
      if (!seen.has(y)) {
        seen.add(y)
        todo.push([y, [...route, i]])
      }
    })
  }
  return []
}
function Logic({ n, next }) {
  const [from, to] = [
    [3, 13],
    [5, 12],
    [2, 11],
    [9, 7],
  ][n]
  const [history, set] = useState([{ x: from }])
  const [hint, peek] = useState(false)
  const { x, label } = last(history)
  const route = gatePath(x, to)
  const apply = (i) => {
    const [op, fn] = gates[i]
    peek(false)
    set([...history, { x: fn(x) & 15, label: op === '~' ? '(~x) & 15u' : '(x ' + op + ') & 15u' }])
  }
  return (
    <Game
      goal={'把 ' + bits(from, 4) + ' 变成 ' + bits(to, 4) + '。试试用 ' + gatePath(from, to).length + ' 步开门。'}
      next={next}
      ok={x === to}
      tip={
        hint
          ? '下一步可试 ' + gates[route[0]]?.[0] + '。操作后会保留最低四位。'
          : '选一个运算门改变灯号 x。~ 翻转所有位，^ 翻转选中的位，移出四位灯架的光点会消失。'
      }
      success={'共用 ' + (history.length - 1) + ' 步，灯号变为 ' + bits(to, 4) + '，十进制是 ' + to + '。'}
    >
      <Strip n={x} len={4} />
      <code class="l34-readout">
        {label
          ? bits(history[history.length - 2].x, 4) + ' → ' + label + ' → ' + bits(x, 4)
          : 'unsigned x = ' + x + 'u;'}
      </code>
      <Controls>
        {gates.map(([op], i) => (
          <Key key={op} onClick={() => apply(i)} disabled={x === to}>
            <code>{op === '~' ? '~x' : 'x ' + op}</code>
          </Key>
        ))}
      </Controls>
      <Controls>
        <small>已用 {history.length - 1} 步</small>
        <Undo
          history={history}
          set={(a) => {
            set(a)
            peek(false)
          }}
        />
        <Btn icon="Lightbulb" size={16} onClick={() => peek(true)} disabled={x === to}>
          求助
        </Btn>
      </Controls>
    </Game>
  )
}

function Sled({ n, next }) {
  const a0 = [
    [6, 2, 4, 9],
    [9, 2, 7, 3, 4],
    [8, 3, 6, 1, 5, 2],
    [5, 3, 8, 9, 4, 6, 2],
  ][n]
  const target = a0.slice().reverse()
  const [state, set] = useState({ a: a0, i: null, log: '', tip: '' })
  const { a, i, log, tip } = state
  const ok = a.every((x, j) => x === target[j])
  const choose = (j) => {
    if (i === null) {
      set({ ...state, i: j, log: 'int t = a[' + j + '];  // t = ' + a[j], tip: '' })
      return
    }
    if (i === j) {
      set({ ...state, i: null, log: '', tip: '已放回原位。' })
      return
    }
    if (j + i !== a.length - 1) {
      set({ ...state, tip: '这两格的下标和是 ' + (i + j) + '。搭档的下标和要等于 ' + (a.length - 1) + '。' })
      return
    }
    const b = a.slice()
    b[i] = a[j]
    b[j] = a[i]
    set({ a: b, i: null, log: log + '\na[' + i + '] = a[' + j + '];  a[' + j + '] = t;', tip: '换好了一对。' })
  }
  return (
    <Game
      goal="把雪橇整排反转。先选一格暂存，再点它的对称位置。"
      ok={ok}
      next={next}
      tip={
        tip ||
        (i === null
          ? '从两端向中间走，已就位的箱子会变绿。'
          : '临时变量 t 保管着 ' + a[i] + '，再点一次原格可以取消。')
      }
      success={'只需交换 ' + Math.floor(a.length / 2) + ' 对。每对的下标和都是 ' + (a.length - 1) + '。'}
    >
      <small>目标顺序</small>
      <div class="l34-row">
        {target.map((v) => (
          <b key={v}>{v}</b>
        ))}
      </div>
      <div class="l34-row">
        {a.map((v, j) => (
          <Key key={j} disabled={v === target[j]} on={i === j} onClick={() => choose(j)} aria-label={'下标 ' + j}>
            <small>[{j}]</small>
            <strong>{v}</strong>
          </Key>
        ))}
      </div>
      <code class="l34-readout">{log || 'int a[' + a.length + '] = {' + a0.join(', ') + '};'}</code>
    </Game>
  )
}

function Radio({ n, next }) {
  const [src, dst, first, second] = [
    ['cat#4', 'CAT4', [0, 2, '大写'], [3, 3, '删除']],
    ['xxICE@9', 'ice@9', [0, 1, '删除'], [0, 2, '小写']],
    ['#go-7!', 'GO-7', [1, 4, '截取'], [0, 1, '大写']],
    ['GO/OLD', 'go/NEW', [3, 5, '换成 NEW'], [0, 1, '小写']],
  ][n]
  const [history, set] = useState([{ s: src, cmd: 'string s = "' + src + '";' }])
  const [range, select] = useState([])
  const [note, tell] = useState('')
  const { s, cmd } = last(history)
  const [i, j] = range.slice().sort((a, b) => a - b)
  const len = j - i + 1
  const cut = range.length === 2 ? s.slice(i, j + 1) : ''
  const apply = (s, a, b, op) => {
    const x = s.slice(a, b + 1)
    const y = { 大写: x.toUpperCase(), 小写: x.toLowerCase(), 删除: '', '换成 NEW': 'NEW' }[op]
    return op === '截取' ? x : s.slice(0, a) + y + s.slice(b + 1)
  }
  const expected = apply(src, ...first)
  const stage = s === src ? first : s === expected ? second : null
  const edit = (op) => {
    const result = apply(s, i, j, op)
    if (result.length > 8) {
      tell('电台只收 8 格以内的呼号。换掉整段 OLD，看看字母数会不会变。')
      return
    }
    if (result === s) {
      tell('这次操作没有改变信号。再选一次范围或试试别的操作。')
      return
    }
    const expr = {
      删除: 's.erase(' + i + ', ' + len + ');',
      截取: 's = s.substr(' + i + ', ' + len + ');',
      '换成 NEW': 's.replace(' + i + ', ' + len + ', "NEW");',
    }[op]
    const fun = op === '大写' ? 'toupper' : 'tolower'
    const lines =
      expr || 'for (int k = ' + i + '; k <= ' + j + '; ++k)\n  s[k] = char(' + fun + '((unsigned char)s[k]));'
    set([...history, { s: result, cmd: lines }])
    select([])
    tell('')
  }
  return (
    <Game
      goal={'修复电报为 ' + dst + '。点首尾两格选择一段，单个字符点两次。'}
      next={next}
      ok={s === dst}
      tip={
        note ||
        (range.length === 1
          ? '起点选好了，再点一格作为另一端。'
          : range.length === 2
            ? '选中了 “' + cut + '”，共 ' + len + ' 个字符。截取只保留选中的部分。'
            : stage
              ? '试试选中 “' + s.slice(stage[0], stage[1] + 1) + '”，再用“' + stage[2] + '”。'
              : '和目标逐格比较，误删的字符可以用“撤一步”找回来。')
      }
      success={'电报长度为 ' + s.length + '。用“撤一步”可以查看上一条操作的效果。'}
    >
      <div class="l34-row">
        {s.split('').map((c, k) => (
          <Key
            key={k}
            disabled={s === dst}
            aria-label={'下标 ' + k}
            on={k === i || (k >= i && k <= j)}
            onClick={() => {
              select(range.length === 1 ? [i, k] : [k])
              tell('')
            }}
          >
            <small>{k}</small>
            <strong>{c}</strong>
          </Key>
        ))}
        {!s && <small>电报空了，撤回上一步再试试。</small>}
      </div>
      <Controls>
        {['大写', '小写', '删除', '截取', ...(n === 3 ? ['换成 NEW'] : [])].map((op) => (
          <Key key={op} onClick={() => edit(op)} disabled={range.length !== 2}>
            {op}
          </Key>
        ))}
        <Undo
          history={history}
          set={(a) => {
            set(a)
            select([])
            tell('')
          }}
        />
      </Controls>
      <code class="l34-readout">{cmd}</code>
    </Game>
  )
}

function Ring({ n, next }) {
  const a = [
    [4, 6, 2, 1, 3, 7],
    [1, 3, 5, 8, 6, 2, 4],
    [7, 2, 1, 6, 3, 5, 9],
    [4, 7, 5, 2, 9, 1, 8, 6],
  ][n]
  const size = a.length,
    count = n === 3 ? 4 : 3
  const sum = (start, k) => seq(k).reduce((v, j) => v + a[(start + j) % size], 0)
  const [s, select] = useState(null)
  const [k, step] = useState(0)
  const [totals, save] = useState({})
  const best = Math.max(...a.map((_, i) => sum(i, count)))
  const done = k === count
  const ok = done && sum(s, k) === best
  const advance = () => {
    if (k === count - 1) save({ ...totals, [s]: sum(s, count) })
    step(k + 1)
  }
  return (
    <Game
      goal={'选起点，顺时针连收 ' + count + ' 格，找到星数最多的航线。起点也收。'}
      ok={ok}
      next={next}
      tip={
        s === null
          ? '点任意圆盘设起点。下标从 0 开始，末尾与开头相连。'
          : done
            ? '这条路线收了 ' + sum(s, k) + ' 颗，还能更多。点另一格重新出发。'
            : '下一格的下标是 (' +
              s +
              ' + ' +
              k +
              ') % ' +
              size +
              ' = ' +
              ((s + k) % size) +
              '，下一步可以收 ' +
              a[(s + k) % size] +
              ' 颗。'
      }
      success={'从下标 ' + s + ' 出发收到了 ' + best + ' 颗星。你已找到最优解。'}
    >
      <div class="l34-loop">
        <div class="l34-ring">
          {a.map((v, i) => {
            const angle = (2 * Math.PI * i) / size
            const delta = (i - s + size) % size
            return (
              <Key
                key={i}
                aria-label={'从 ' + i + ' 出发'}
                cls={s !== null && delta < k ? 'l34-good' : ''}
                on={s === i}
                style={{ left: 50 + 39 * Math.sin(angle) + '%', top: 50 - 39 * Math.cos(angle) + '%' }}
                onClick={() => {
                  select(i)
                  step(0)
                }}
              >
                <small>[{i}]</small>
                <strong>{v}</strong>
              </Key>
            )
          })}
          <div>
            <I n="RotateCw" size={24} />
            <b>{s === null ? 0 : sum(s, k)} ★</b>
          </div>
        </div>
        <div class="l34-side">
          <Btn c="orange" icon="Play" disabled={s === null || done} onClick={advance}>
            收一格 · {k}/{count}
          </Btn>
          <code class="l34-readout">
            {k
              ? seq(k)
                  .map((j) => a[(s + j) % size])
                  .join(' + ') +
                ' = ' +
                sum(s, k)
              : 'sum = 0;'}
          </code>
          <small>
            已试起点 · {Object.keys(totals).length}/{size}
          </small>
          {Object.keys(totals).length > 0 && (
            <div class="l34-history">
              {Object.entries(totals).map(([i, v]) => (
                <span key={i}>
                  [{i}] 收 {v} ★
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Game>
  )
}

function Pump({ n, next }) {
  const names = ['a', 'b', 'c']
  const targets = [
    [2, 3, 0],
    [3, 2, 3],
    [5, 3, 2],
    [3, 5, 4],
  ][n]
  const [history, set] = useState([{ a: [0, 0, 0], p: null, msg: '' }])
  const { a, p, msg } = last(history)
  const full = a.every((v, i) => v === targets[i])
  const tools = [
    ['copy(*p)', 0, 'void copy(int x) { ++x; }'],
    ['refill(*p)', 2, 'void refill(int& x) { x += 2; }'],
    ['pump(p)', 3, 'void pump(int* q) { *q += 3; }'],
  ]
  const dock = (i) => set([...history, { a, p: i, msg: 'p = &' + names[i] + ';' }])
  const run = ([label, v]) =>
    set([
      ...history,
      { p, a: replaceAt(a, p, a[p] + v), msg: label + ';  // ' + (v ? names[p] + ' 加 ' + v : '只改副本，原箱不变') },
    ])
  const left = p === null ? 0 : targets[p] - a[p]
  const tip =
    p === null
      ? '点击能量箱，让指针 p 存进它的地址。'
      : left < 0 || left === 1
        ? '只能补 2 或 3。当前很难刚好装满，试着撤销一次加油。'
        : left === 0
          ? '这一箱已达到目标，换一个能量箱。'
          : '当前指向 ' + names[p] + '，还差 ' + left + '。引用和指针能修改原箱，按值传递只修改副本。'
  return (
    <Game
      goal="切换指针，调用函数，把三只箱子加到规定的能量值。"
      ok={full}
      next={next}
      tip={tip}
      success="形参接收地址或引用，函数就能直接给目标补能。"
    >
      <div class="l34-row">
        {a.map((v, i) => (
          <Key on={p === i} key={i} onClick={() => dock(i)} disabled={full} cls={v === targets[i] ? 'l34-good' : ''}>
            <b>
              {p === i ? 'p → ' : ''}
              {names[i]}
            </b>
            <div class="l34-meter">
              <div style={{ width: Math.min(100, (v / (targets[i] || 1)) * 100) + '%' }} />
            </div>
            <strong>
              {v}/{targets[i]}
            </strong>
          </Key>
        ))}
      </div>
      <code class="l34-readout">{tools.map((t) => t[2]).join('\n') + '\n' + (msg || 'int* p = nullptr;')}</code>
      <Controls>
        {tools.map((t) => (
          <Key key={t[0]} onClick={() => run(t)} disabled={p === null || full}>
            <code>{t[0]}</code>
          </Key>
        ))}
        <Undo history={history} set={set} />
      </Controls>
    </Game>
  )
}

function Loading({ n, next }) {
  const cargo = [
    [8, 0, 1, 3],
    [4, 1, 2, 0],
    [7, 1, 0, 2],
    [9, 0, 0, 1],
  ]
  const jobs = cargo.slice(n).concat(cargo.slice(0, n)).slice(0, 3)
  const [k, step] = useState(0)
  const [level, change] = useState(0)
  const [err, show] = useState('')
  const [id, z, r, c] = jobs[Math.min(k, 2)]
  const choose = (i, j) => {
    if (level !== z) show('货物需要送到第 ' + z + ' 号甲板，先切换甲板。')
    else if (i !== r) show('点到了第 ' + i + ' 行。看第二个下标，行号从 0 开始。')
    else if (j !== c) show('行已经对了。最后一个下标是列，横着找第 ' + c + ' 列。')
    else {
      step(k + 1)
      show('')
    }
  }
  return (
    <Game
      goal={'把 3 箱货物送到三维货架的指定格子。已入库 ' + k + '/3'}
      next={next}
      ok={k === 3}
      tip={err || '按“甲板、行、列”的顺序读下标。id 是货物编号，和位置无关。'}
      success="给每个货位里的结构体写入了正确的 id。切换甲板可检查存货。"
    >
      <code class="l34-readout">
        {'struct Box { int id; };\nBox box[2][3][4] = {};\n'}
        <b>
          box[{z}][{r}][{c}].id = {id};
        </b>
      </code>
      <Controls>
        {[0, 1].map((i) => (
          <Key
            key={i}
            on={level === i}
            onClick={() => {
              change(i)
              show('')
            }}
          >
            甲板 {i}
          </Key>
        ))}
      </Controls>
      <div class="l34-dock">
        <small>行＼列</small>
        {seq(4).map((col) => (
          <b key={col}>{col}</b>
        ))}
        {seq(3).map((i) => (
          <>
            <b>{i}</b>
            {seq(4).map((j) => {
              const found = jobs.slice(0, k).find(([, a, b, d]) => a === level && b === i && d === j)
              return (
                <Key
                  key={j}
                  aria-label={i + ' 行 ' + j + ' 列'}
                  disabled={k === 3}
                  onClick={() => choose(i, j)}
                  cls={found ? 'l34-good' : ''}
                >
                  {found ? '#' + found[0] : '·'}
                </Key>
              )
            })}
          </>
        ))}
      </div>
    </Game>
  )
}

function Bridge({ n, next }) {
  const hops = [
    [1, 2],
    [1, 3],
    [2, 3],
    [1, 2, 3],
  ][n]
  const [ways, save] = useState([1])
  const [picked, mark] = useState([])
  const [err, show] = useState('')
  const k = ways.length
  const valid = hops.map((h) => k - h).filter((j) => j >= 0)
  const choose = (j) => {
    if (!valid.includes(j)) {
      show('从 ' + j + ' 到 ' + k + ' 要跳 ' + (k - j) + ' 级，这次没有这种跳法。')
      return
    }
    show('')
    mark(picked.includes(j) ? picked.filter((v) => v !== j) : [...picked, j])
  }
  const build = () => {
    if (valid.length !== picked.length) {
      show('还有一种最后一步没算到。试试从第 ' + k + ' 级向后倒推。')
      return
    }
    save([...ways, valid.reduce((v, j) => v + ways[j], 0)])
    mark([])
    show('')
  }
  return (
    <Game
      goal={'每次可跳 ' + hops.join('、') + ' 级。选出能一步跳到下一格的所有起点，算到第 7 级。'}
      next={next}
      ok={k === 8}
      tip={
        err ||
        '已知 f[0] = 1。' +
          (valid.length
            ? '选中全部来源格，再把它们的走法数相加。走法数为 0 的来源格也要选。'
            : '没有合法来源时，直接合计得到 0。')
      }
      success={'到第 7 级共有 ' + ways[7] + ' 种跳法。每条路线都按最后一步归了一次类。'}
    >
      <div class="l34-row l34-bridge">
        {seq(8).map((i) => (
          <Key
            key={i}
            on={picked.includes(i)}
            cls={i === k ? 'l34-next' : ''}
            aria-label={'第 ' + i + ' 级'}
            disabled={i >= k || k === 8}
            onClick={() => choose(i)}
          >
            <small>{i}</small>
            <strong>{ways[i] ?? (i === k ? '?' : '·')}</strong>
          </Key>
        ))}
      </div>
      <code class="l34-readout">
        {k === 8
          ? 'f[7] = ' + ways[7]
          : 'f[' +
            k +
            '] = ' +
            (picked.map((i) => 'f[' + i + ']').join(' + ') || (valid.length ? '?' : '0')) +
            (picked.length ? '\n     = ' + picked.map((i) => ways[i]).join(' + ') : '')}
      </code>
      <Controls>
        <Btn disabled={k === 8} c="orange" icon="Plus" onClick={build}>
          合计并搭桥
        </Btn>
      </Controls>
    </Game>
  )
}

// Capture a frame before each decision, retaining boat identities to expose stability.
function traceSort(n) {
  const mode = ['选择排序', '冒泡排序', '插入排序', '选择排序'][n]
  const a = [
    [3, 2, 4, 1],
    [4, 2, 3, 1],
    [2, 4, 3, 1],
    [3, 3, 1, 4],
  ][n].map((v, i) => ({ v, id: '甲乙丙丁'[i] }))
  const frames = []
  const swap = (i, j) => {
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  const record = (pos, question, opts, yes, why, cmd) =>
    frames.push({ a: a.slice(), pos, question, opts, yes, why, cmd })
  if (mode === '选择排序') {
    for (let i = 0; i < a.length - 1; i++) {
      let k = i
      for (let j = i + 1; j < a.length; j++) if (a[j].v < a[k].v) k = j
      const opts = a.slice(i).map((v) => v.id)
      record(
        seq(a.length - i).map((x) => x + i),
        '未排序的船中，第一艘用时最短的是谁？',
        opts,
        k - i,
        '先找最小的数字。用时相同就选靠左的，和下标 ' + i + ' 的船交换。',
        'int k = ' + i + ';  // 找最小值，再 swap(a[' + i + '], a[k])'
      )
      swap(i, k)
    }
  } else if (mode === '冒泡排序') {
    for (let end = 3; end > 0; end--)
      for (let j = 0; j < end; j++) {
        const yes = a[j].v > a[j + 1].v
        record(
          [j, j + 1],
          '黄色两船是否需要交换？',
          ['交换', '保持'],
          yes ? 0 : 1,
          '左船比右船用时更长才换。相等时保持原顺序。',
          'if (a[' + j + '] > a[' + (j + 1) + ']) swap(a[' + j + '], a[' + (j + 1) + ']);'
        )
        if (yes) swap(j, j + 1)
      }
  } else {
    for (let i = 1; i < a.length; i++) {
      const key = a[i]
      let j = i - 1
      a[i] = null
      while (j >= 0) {
        const yes = a[j].v > key.v
        record(
          [j, j + 1],
          key.id + ' 船用时 ' + key.v + '。左邻 ' + a[j].id + ' 船该让位吗？',
          ['右移一格', '放入空位'],
          yes ? 0 : 1,
          '左邻的用时比手中的船更大才向右移。若左侧已到尽头，系统会自动放入。',
          'key = ' + key.v + ';  // 比较 a[' + j + '] 与 key'
        )
        if (!yes) break
        a[j + 1] = a[j]
        a[j] = null
        j--
      }
      a[j + 1] = key
    }
  }
  return { mode, frames, final: a }
}
function Race({ n, next }) {
  const { mode, frames, final } = traceSort(n)
  const [k, advance] = useState(0)
  const [err, tell] = useState('')
  const f = frames[k]
  const decide = (i) => {
    if (i !== f.yes) {
      tell(f.why)
      return
    }
    advance(k + 1)
    tell('')
  }
  return (
    <Game
      goal={mode + ' · 按用时从小到大排列四艘船。已完成 ' + k + '/' + frames.length + ' 步'}
      ok={!f}
      next={next}
      tip={
        err ||
        [
          '亮黄色的是未排好序的部分，从中选一艘与最左侧的黄船交换。',
          '每完成一轮，未排序部分中用时最长的船就移动到了最右侧。',
          '手里暂存一艘船，每次比较空位左边的船与手中的船。',
          '留意用时相同的甲乙两船，观察它们何时改变了先后顺序。',
        ][n]
      }
      success={
        n === 3 ? '甲乙都用时 3，交换式选择排序让它们的先后颠倒了。' : '用时已排成升序。换个挑战试试其他排序方法。'
      }
    >
      <div class="l34-row l34-bars">
        {(f ? f.a : final).map((v, i) => (
          <div key={i} data-active={f?.pos.includes(i) ? 1 : 0}>
            <div style={{ height: (v?.v || 0) * 19 + 12 + 'px' }}>{v?.v ?? ' '}</div>
            <b>{v ? v.id + ' 船' : '空位'}</b>
            <small>[{i}]</small>
          </div>
        ))}
      </div>
      <code class="l34-readout">{f?.cmd || '// ' + final.map((v) => v.id + ' ' + v.v).join(' → ')}</code>
      {f && <b>{f.question}</b>}
      <Controls>
        {f?.opts.map((v, i) => (
          <Key key={v} onClick={() => decide(i)}>
            {v}
          </Key>
        ))}
        <Btn
          icon="Undo2"
          size={16}
          disabled={!k}
          onClick={() => {
            advance(k - 1)
            tell('')
          }}
        >
          上一步
        </Btn>
      </Controls>
    </Game>
  )
}

function Budget({ n, next }) {
  const [count, set] = useState(3)
  const [err, show] = useState('')
  const [title, ft, fs, t, s, limit, room] = [
    ['逐对检查星点，含自身与反向', 'n²', 'n', (x) => x * x, (x) => x, 80, 12],
    ['检查每一种开关组合', '2ⁿ', 'n', (x) => 2 ** x, (x) => x, 128, 12],
    ['扫描三遍，保留两套副本', '3n', '2n', (x) => 3 * x, (x) => 2 * x, 45, 18],
    ['简单选择排序，统计关键字比较', 'n(n−1)/2', '1', (x) => (x * (x - 1)) / 2, () => 1, 55, 1],
  ][n]
  const fits = (x) => t(x) <= limit && s(x) <= room
  const optimal = (x) => fits(x) && !fits(x + 1)
  const [ok, confirm] = useState(false)
  const adjust = (x) => {
    set(x)
    show('')
    confirm(false)
  }
  const test = () => {
    if (optimal(count)) {
      confirm(true)
      return
    }
    if (fits(count)) show('能源和空间还有余地。试试把 n 再调大一格。')
    else show((t(count) > limit ? '操作次数' : '额外空间') + ' 超出预算，先减小 n。')
  }
  return (
    <Game
      goal={title + '。在双重预算内找到最大的规模 n。'}
      ok={ok}
      next={next}
      tip={err || '每次操作耗 1 份能源，每个额外变量占 1 格空间。拖动滑块，观察两项开销，再提交方案。'}
      success={
        'n = ' + count + ' 刚好可行，再加 1 就需要 ' + t(count + 1) + ' 份能源和 ' + s(count + 1) + ' 格空间。'
      }
    >
      <div class="l34-slider">
        <Key disabled={count === 1} onClick={() => adjust(count - 1)} aria-label="减少规模">
          −
        </Key>
        <input
          type="range"
          min="1"
          max="16"
          value={count}
          aria-label="规模 n"
          onInput={(e) => adjust(+e.target.value)}
        />
        <Key disabled={count === 16} onClick={() => adjust(count + 1)} aria-label="增大规模">
          +
        </Key>
        <b>n = {count}</b>
      </div>
      {[
        ['能源', t(count), limit, ft],
        ['辅助空间', s(count), room, fs],
      ].map(([label, c, max, f]) => (
        <div key={label}>
          <div class="l34-line">
            <b>
              {label} · {f}
            </b>
            <code>
              {c}/{max}
              {c > max ? ' 超支' : ''}
            </code>
          </div>
          <div class={'l34-meter' + (c > max ? ' l34-over' : '')}>
            <div style={{ width: Math.min(100, (c / max) * 100) + '%' }} />
          </div>
        </div>
      ))}
      <Controls>
        <Btn c="orange" icon="Check" disabled={ok} onClick={test}>
          提交方案
        </Btn>
      </Controls>
    </Game>
  )
}

function Cable({ n, next }) {
  const [source, read] = useState(null)
  const [mode, write] = useState(null)
  const [check, run] = useState(null)
  const inputs = ['2 3', '4 5', '-1 7']
  const [which, append] = [
    [0, false],
    [1, true],
    [0, true],
    [2, true],
  ][n]
  const calc = (i) => {
    const [a, b] = inputs[i].split(' ').map(Number)
    return a < 0 || b < 0 ? 'ERR' : String(a + b)
  }
  const target = (append ? '8\n' : '') + calc(which)
  const trigger = () => run((mode === 'a' ? '8\n' : '') + calc(source))
  const ok = check === target
  const tip =
    check === null
      ? '选一份输入，再决定写入方式。追加会保留旧记录 8，覆盖会从头写起。'
      : (source !== which ? '输入算出的新记录不对。' : '') +
        ((mode === 'a') !== append ? '检查旧记录 8 是否需要保留。' : '')
  return (
    <Game
      goal={'把输入的两个整数相加，负数触发异常并记录 ERR。让日志与目标一致。'}
      ok={ok}
      next={next}
      tip={tip}
      success={'已用 ' + (mode === 'a' ? '追加' : '覆盖') + '模式写入' + (source === 2 ? '异常记录。' : '正确的和。')}
    >
      <small>输入文件 · 每次模拟都从同一份旧日志开始</small>
      <div class="l34-row">
        {inputs.map((v, i) => (
          <Key
            key={i}
            on={source === i}
            onClick={() => {
              read(i)
              run(null)
            }}
          >
            <small>{i + 1}.in</small>
            <strong>{v}</strong>
          </Key>
        ))}
      </div>
      <code class="l34-readout">
        {'freopen("' +
          (source === null ? '?' : source + 1) +
          '.in","r",stdin);\nfreopen("log.txt","' +
          (mode || '?') +
          '",stdout);\n'}
        {'// 模拟接线，不会改动设备文件'}
      </code>
      {n === 3 && (
        <details>
          <summary>展开异常处理代码</summary>
          <code class="l34-readout">
            {
              'int a, b;\nif (cin >> a >> b) {\n  try {\n    if (a < 0 || b < 0) throw "ERR";\n    cout << a + b;\n  } catch (const char* msg) {\n    cout << msg;\n  }\n}'
            }
          </code>
        </details>
      )}
      <Controls>
        <Key
          on={mode === 'w'}
          onClick={() => {
            write('w')
            run(null)
          }}
        >
          覆盖 w
        </Key>
        <Key
          on={mode === 'a'}
          onClick={() => {
            write('a')
            run(null)
          }}
        >
          追加 a
        </Key>
        <Btn icon="Play" c="orange" onClick={trigger} disabled={mode === null || source === null || ok}>
          试运行
        </Btn>
      </Controls>
      <div class="l34-metrics">
        <div>
          <small>旧日志</small>
          <code>8</code>
        </div>
        <div>
          <small>目标</small>
          <code>{target}</code>
        </div>
        <div>
          <small>运行结果</small>
          <code>{check ?? '待写入'}</code>
        </div>
      </div>
    </Game>
  )
}
