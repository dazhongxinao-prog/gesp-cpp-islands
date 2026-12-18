import { createContext } from 'preact'
import { useContext, useEffect, useState } from 'preact/hooks'
import { I, Btn, Pic, sound, LabProgress } from './ui'

export const labNames12 = [
  '船舱信号接力',
  '星星计数机',
  '单步抓虫',
  '逻辑闸门',
  '灯塔分流',
  '浮标巡航',
  '子网投递',
  '走读流程图',
  'ASCII 发报机',
  '晶石测距',
  '矿车调度',
  '晶石绘图机',
]

const seq = (n) => Array.from({ length: n }, (_, i) => i + 1)
const Next = createContext(null)
function Task({ goal, done, why, hint, children }) {
  const { next, mark } = useContext(Next)
  useEffect(() => {
    if (done) {
      sound('win')
      mark()
    }
  }, [done])
  return (
    <>
      <div class="a12-goal">
        <I n="Flag" size={22} />
        <b>{goal}</b>
      </div>
      {children}
      <div class={'a12-tell ' + (done ? 'a12-win' : '')} role="status">
        <I n={done ? 'CheckCircle2' : 'Lightbulb'} />
        <div>
          {done ? (
            <>
              <b>挑战成功！</b>
              {why}
            </>
          ) : (
            hint
          )}
        </div>
        {done && (
          <Btn c="orange" onClick={next} end="ChevronRight" size={16}>
            换一题
          </Btn>
        )}
      </div>
    </>
  )
}
function Cells({ pairs }) {
  return (
    <div class="a12-cells">
      {pairs.map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v ?? '—'}</strong>
        </div>
      ))}
    </div>
  )
}
function Toggle({ on, children, ...p }) {
  return (
    <button type="button" class={'a12-key ' + (on ? 'a12-on' : '')} aria-pressed={on} {...p}>
      {children}
    </button>
  )
}
function Tape({ items, at }) {
  return (
    <pre class="a12-tape">
      {items.map((s, i) => (
        <span key={i} class={at === i ? 'a12-at' : ''}>
          {s}
        </span>
      ))}
    </pre>
  )
}
function Meter({ value, max }) {
  return (
    <div class="a12-meter" aria-label={'已完成 ' + value + ' / ' + max}>
      {seq(max).map((i) => (
        <i key={i} class={i <= value ? 'a12-lit' : ''} />
      ))}
    </div>
  )
}

// Keyboard → CPU → RAM → screen. Each module has its own visible state.
function Console({ v }) {
  const [phase, step] = useState(0),
    [error, tell] = useState('')
  const commands = [
    [2, 1, 2],
    [1, 3, 1],
    [3, 1, 2],
    [2, 2, 2],
  ][v]
  const i = Math.floor(phase / 4),
    j = phase % 4,
    done = i === commands.length
  const displayed = commands.slice(0, i).reduce((a, b) => a + b, 1)
  const computed = displayed + (commands[i] || 0),
    ram = j >= 3 ? computed : displayed
  const leads = [
    '按键盘，送入一条加星请求。',
    '请 CPU 用内存里的数量加上请求值。',
    '结果还在 CPU 手里，点内存写回新数量。',
    '数字更新好了，点屏幕把新星星亮给大家看。',
  ]
  function visit(k, name) {
    if (k !== j) {
      tell(name + ' 还得再等一等。')
      sound('wrong')
      return
    }
    tell('')
    step(phase + 1)
    sound('step')
  }
  const devices = [
    ['Keyboard', '键盘', j === 0 ? '按键 +' + commands[i] : '已送入 +' + commands[i]],
    ['CodeXml', 'CPU', j >= 2 ? displayed + ' + ' + commands[i] + ' = ' + computed : '等指令'],
    ['BookMarked', '内存', ram + ' 颗'],
    ['Presentation', '屏幕', displayed + ' 颗'],
  ]
  return (
    <Task
      goal={'点击设备接力加星，让屏幕亮起 ' + commands.reduce((a, b) => a + b, 1) + ' 颗星。'}
      done={done}
      why="输入、计算、写回、显示，三条请求都已送达。"
      hint={error + leads[j]}
    >
      <div class="a12-sky">
        <small>船舱显示屏</small>
        <div class="a12-stars">
          {seq(displayed).map((x) => (
            <Pic key={x} i={5} />
          ))}
        </div>
      </div>
      <div class="a12-circuit">
        {devices.map(([icon, name, status], k) => (
          <button
            type="button"
            key={k}
            disabled={done}
            class={'a12-key ' + (k < j || done ? 'a12-on' : '')}
            onClick={() => visit(k, name)}
          >
            <I n={icon} size={30} />
            <b>{name}</b>
            <span>{done && k < 2 ? '已完成' : status}</span>
          </button>
        ))}
      </div>
      <Meter value={phase} max={12} />
    </Task>
  )
}
function Counter({ v }) {
  const [states, set] = useState([])
  const n0 = 2 + v,
    [n, t] = states[states.length - 1] || [n0, null],
    target = n0 + 3
  const done = n === target && t === n0 + 2
  const cmds = [
    ['n++;', n + 1, t],
    ['n--;', n - 1, t],
    ['ticket = ++n;', n + 1, n + 1],
    ['ticket = n++;', n + 1, n],
  ]
  const full = states.length === 3
  return (
    <Task
      goal={'只用 3 条指令，让 n 变成 ' + target + '，同时让车票 ticket 印上 ' + (target - 1) + '。'}
      done={done}
      hint={
        full
          ? '试着撤回最后一步。后置 n++ 先把旧值交给车票，再更新 n。'
          : n < n0 + states.length
            ? '每条指令最多让 n 加一。看看是不是用了减法？'
            : '每按一次，两个盒子都会显示最新状态。票面应该拿旧值还是新值？'
      }
      why="自增能更新 n，前置交出更新后的值，后置交出更新前的值。"
    >
      <Cells
        pairs={[
          ['星星 n', n],
          ['票面 ticket', t],
          ['已用步数', states.length + ' / 3'],
        ]}
      />
      <pre>
        {'int n = ' +
          n0 +
          ', ticket;\n' +
          seq(3)
            .map((i) => states[i - 1]?.[2] || '// 请选择指令')
            .join('\n')}
      </pre>
      <div class="a12-keys">
        {cmds.map(([label, a, b]) => (
          <button class="a12-key" key={label} disabled={full || done} onClick={() => set([...states, [a, b, label]])}>
            <code>{label}</code>
          </button>
        ))}
      </div>
      <div>
        <Btn icon="Undo2" disabled={!states.length} onClick={() => set(states.slice(0, -1))}>
          撤回一步
        </Btn>
      </div>
    </Task>
  )
}
function Debug({ v }) {
  const [pc, next] = useState(0),
    [op, edit] = useState('-')
  const a = v + 3,
    b = v + 2,
    loose = 3,
    cost = 2,
    goal = a * b + loose - cost
  const subtotal = op === '+' ? a + b : op === '-' ? a - b : a * b
  const value = pc < 2 ? null : subtotal + (pc >= 3 ? loose : 0) - (pc >= 4 ? cost : 0)
  const done = pc === 5 && value === goal
  const lines = [
    'cin >> boxes >> each;',
    'int n = boxes ' + op + ' each;',
    'n += ' + loose + ';',
    'n -= ' + cost + ';',
    'cout << n;',
  ]
  const hints = [
    '点“单步”执行亮起的一行，先从键盘读入箱数和每箱数量。',
    '这一行要算所有箱子里的星星数。单步之后比一比 n 和 ' + a * b + '。',
    subtotal === a * b
      ? '箱装数量正确，接着把散装也算进去。'
      : 'n 的值应等于箱数乘每箱颗数。换一下第二行的运算符，再从头观察。',
    '接下来要扣除已经花掉的星星。',
    '最后把内存里 n 的值送到屏幕。',
    '屏幕应显示 ' + goal + '。第二行要把每个箱子都算进去，换运算符再跑一次。',
  ]
  return (
    <Task
      goal={a + ' 箱星星，每箱 ' + b + ' 颗，另有 3 颗，花掉 2 颗。修好程序并单步运行，输出 ' + goal + '。'}
      done={done}
      why={'单步验证了正确的计算顺序，' + a + ' × ' + b + ' + 3 − 2 = ' + goal + '。'}
      hint={hints[pc]}
    >
      <Cells
        pairs={[
          ['输入', a + ' ' + b],
          ['boxes / each', pc ? a + ' / ' + b : null],
          ['n', value],
          ['屏幕', pc === 5 ? value : null],
        ]}
      />
      <Tape items={lines} at={pc} />
      <div class="a12-row">
        <b>第二行</b>
        {['-', '+', '*'].map((o) => (
          <Toggle
            key={o}
            on={op === o}
            onClick={() => {
              edit(o)
              next(0)
            }}
          >
            {o}
          </Toggle>
        ))}
        <Btn c="blue" icon="ChevronRight" onClick={() => next(pc === 5 ? 0 : pc + 1)}>
          {pc === 5 ? '从头走' : '单步'}
        </Btn>
      </div>
      <small>改动运算符会清空变量，从第一行重新开始。</small>
    </Task>
  )
}
function Gate({ v }) {
  const [index, pass] = useState(0)
  const [h, level] = useState(1),
    [key, take] = useState(false),
    [fog, clear] = useState(true)
  const low = 2 + v,
    high = low + 2,
    done = index === 3
  const tests = [
    ['h >= ' + low, h >= low],
    ['h <= ' + high, h <= high],
    ['key', key],
    ['!fog', !fog],
  ]
  const active = tests.every(([, test]) => test),
    action = index === 1 ? !active : active
  const goal = [
    '调水位、取钥匙、散雾，让第一艘船通行。',
    '现在要关闸检修。改变一个条件，熄灭通行灯。',
    '检修结束。把水位调到允许的上限，再开闸一次。',
    '三次调度完成，闸门安全开启。',
  ][index]
  const ready = action && (index !== 2 || h === high)
  return (
    <Task
      goal={goal}
      done={done}
      why="四个条件用 && 相连。任意一项为假，闸门就会关闭。"
      hint={
        ready
          ? '灯光已符合要求，按下确认按钮。'
          : index === 1
            ? '让任意一盏条件灯熄灭。'
            : !active
              ? '找找标着 × 的条件。key 需要有钥匙，!fog 需要没有雾。'
              : '打开了！最后一次还要求 h 刚好等于 ' + high + '。'
      }
    >
      <div class="a12-water">
        <div class="a12-gauge">
          <div style={{ height: h * 10 + '%' }} />
          <b>h = {h}</b>
        </div>
        <label>
          潮位{' '}
          <input type="range" min={0} max={10} value={h} disabled={done} onInput={(e) => level(+e.target.value)} />
        </label>
        <Toggle on={key} disabled={done} onClick={() => take(!key)}>
          {key ? '持有钥匙' : '没有钥匙'}
        </Toggle>
        <Toggle on={!fog} disabled={done} onClick={() => clear(!fog)}>
          {fog ? '浓雾' : '无雾'}
        </Toggle>
      </div>
      <div class="a12-signals">
        {tests.map(([name, ok]) => (
          <code key={name} class={ok ? 'a12-yes' : ''}>
            {ok ? '✓' : '×'} {name}
          </code>
        ))}
      </div>
      <pre>{'if (h >= ' + low + ' && h <= ' + high + ' && key && !fog)\n  openGate();'}</pre>
      <div class="a12-row">
        <b>{active ? '● 通行灯亮' : '○ 闸门关闭'}</b>
        <Btn disabled={done || !ready} c="blue" onClick={() => pass(index + 1)}>
          {index === 1 ? '确认检修' : '确认通行'}
        </Btn>
      </div>
      <Meter value={index} max={3} />
    </Task>
  )
}
function Beacon({ v }) {
  const special = [4, 3, 6, 5][v]
  const [n, choose] = useState(1),
    [flip, swap] = useState(true)
  const target = seq(6).map((i) => (i === special ? 'C' : i % 2 ? 'A' : 'B'))
  const actual = seq(6).map((i) => (i === n ? 'C' : (i % 2 === 1) !== flip ? 'A' : 'B'))
  const wrong = actual.findIndex((x, i) => x !== target[i]),
    done = wrong < 0
  return (
    <Task
      goal="调整 switch 的特殊编号和奇偶规则，让六座灯塔的信号与目标完全一致。"
      done={done}
      why="先匹配特殊编号，其余进入 default，按奇偶分别亮灯。"
      hint={
        '第 ' +
        (wrong + 1) +
        ' 座信号不一致。' +
        (special !== n ? '先在目标里找到 C 的位置，选它作为 case。' : '特殊灯对了，再调奇偶分配。')
      }
    >
      <div class="a12-gridbox">
        <small>目标信号</small>
        <div class="a12-lamps">
          {target.map((x, i) => (
            <span key={i} data-letter={x}>
              {x}
            </span>
          ))}
        </div>
        <small>当前信号 · 点一座灯设置 case</small>
        <div class="a12-lamps">
          {actual.map((x, i) => (
            <button
              type="button"
              key={i}
              aria-label={'设置 case ' + (i + 1)}
              aria-pressed={n === i + 1}
              data-letter={x}
              onClick={() => choose(i + 1)}
            >
              {i + 1} · {x}
            </button>
          ))}
        </div>
      </div>
      <pre>
        {'for (int i = 1; i <= 6; i++) {\n  switch (i) {\n    case ' +
          n +
          ': cout << "C"; break;\n    default:\n      cout << (i%2 ? "' +
          (flip ? 'B' : 'A') +
          '" : "' +
          (flip ? 'A' : 'B') +
          '");\n  }\n}'}
      </pre>
      <div class="a12-row">
        <Btn c="blue" icon="RefreshCw" onClick={() => swap(!flip)}>
          交换奇偶灯
        </Btn>
        <b>
          奇数 {flip ? 'B' : 'A'} · 偶数 {flip ? 'A' : 'B'}
        </b>
      </div>
    </Task>
  )
}
function Buoys({ v }) {
  const skip = [3, 2, 4, 3][v],
    finish = [8, 9, 9, 7][v]
  const [k, divisor] = useState(5),
    [end, stop] = useState(6)
  const [trail, run] = useState(null)
  const cells = seq(9).map((i) => (i === finish ? '旗' : i > finish ? '远' : i % skip === 0 ? '礁' : '星'))
  function go() {
    const path = []
    for (let i = 1; i <= 9; i++) {
      if (i >= end) {
        path.push('停')
        break
      }
      if (i % k === 0) {
        path.push('跳')
        continue
      }
      path.push('捡')
    }
    run(path)
  }
  const expected = { 星: '捡', 礁: '跳', 旗: '停' }
  const error = trail ? cells.findIndex((x, i) => expected[x] !== trail[i]) : -1
  const done = !!trail && error === -1
  const errHint =
    trail?.[error] === '停'
      ? '停得太早，返航点要设在旗子上。'
      : error + 1 === finish
        ? '遇到旗子就要 break，不能再前进。'
        : cells[error] === '礁'
          ? '撞礁了！看一看礁石编号都是几的倍数。'
          : '跳过了星星，试试改动取余的除数。'
  return (
    <Task
      goal="沿 1 到 9 号浮标收齐星星，跳过礁石，在旗子处停船。"
      done={done}
      why="continue 跳过了每一处礁石，break 让船停在旗子上。"
      hint={
        trail ? '第 ' + (error + 1) + ' 号浮标有问题。' + errHint : '找出第一处礁石和旗子的编号，调整两个数字再试航。'
      }
    >
      <div class="a12-buoys">
        {cells.map((x, i) => (
          <div key={i} class={i === error ? 'a12-err' : ''}>
            <small>{i + 1}</small>
            <b>{x === '星' ? <Pic i={5} size={25} /> : x === '旗' ? <I n="Flag" /> : x === '远' ? '·' : x}</b>
            <span>{trail?.[i] || '·'}</span>
          </div>
        ))}
      </div>
      <pre>
        {'for (int i = 1; i <= 9; i++) {\n  if (i >= ' +
          end +
          ') break;\n  if (i % ' +
          k +
          ' == 0) continue;\n  collect(i);\n}'}
      </pre>
      <div class="a12-row">
        <label>
          跳过{' '}
          <select
            value={k}
            onChange={(e) => {
              divisor(+e.target.value)
              run(null)
            }}
          >
            {[2, 3, 4, 5].map((n) => (
              <option value={n}>{n} 的倍数</option>
            ))}
          </select>
        </label>
        <label>
          返航点{' '}
          <select
            value={end}
            onChange={(e) => {
              stop(+e.target.value)
              run(null)
            }}
          >
            {[6, 7, 8, 9].map((n) => (
              <option value={n}>{n} 号</option>
            ))}
          </select>
        </label>
        <Btn c="blue" icon="Play" onClick={go}>
          试航
        </Btn>
      </div>
    </Task>
  )
}
function Post({ v }) {
  const [delivered, send] = useState(0),
    [message, say] = useState('')
  const deck = [16 + v * 7, 128, 202 + v, 127, 126, 255, 129, 0]
  const cards = deck.map((_, i) => deck[(i + v * 2) % 8])
  const done = delivered === cards.length
  const n = cards[delivered],
    base = '10.3.' + (6 + v) + '.'
  const port = (x) => ([0, 127, 128, 255].includes(x) ? 2 : x < 128 ? 0 : 1)
  const bins = ['西港', '东港', '保留地址']
  const describe = (x) =>
    [0, 128].includes(x) ? '网络地址' : [127, 255].includes(x) ? '广播地址' : bins[port(x)] + '主机'
  function dispatch(index) {
    if (index !== port(n)) {
      say(
        '检查尾号 ' +
          n +
          '。' +
          (port(n) === 2
            ? '这是本组的' + describe(n) + '，不能分配给普通主机。'
            : '把尾号与 128 对照，再排除每组的首尾。')
      )
      sound('wrong')
      return
    }
    send(delivered + 1)
    say(n + ' 是' + describe(n) + '，投递正确。')
    sound('step')
  }
  return (
    <Task
      goal="把一个 /24 网络分成两个 /25。点击目的地，送达 8 张地址卡。"
      done={done}
      why="每个 /25 都有 128 个地址，其中 126 个可分配给普通主机。"
      hint={message || '每个子网首尾是网络地址、广播地址，其余才分给主机。'}
    >
      <div class="a12-sky">
        <small>待分配的 IPv4 地址</small>
        <strong>{done ? '投递完毕' : base + n + '/25'}</strong>
      </div>
      <div class="a12-bins">
        {bins.map((name, i) => (
          <button class="a12-key" disabled={done} key={i} onClick={() => dispatch(i)}>
            <I n={['Anchor', 'ShipWheel', 'Lock'][i]} size={28} />
            <b>{name}</b>
            <small>{['前组 0～127', '后组 128～255', '两组首尾'][i]}</small>
            <span>
              {cards
                .slice(0, delivered)
                .filter((x) => port(x) === i)
                .join(' · ') || '—'}
            </span>
          </button>
        ))}
      </div>
      <Meter value={delivered} max={8} />
    </Task>
  )
}
function Flow({ v }) {
  const [stage, next] = useState(0),
    [i, setI] = useState(1),
    [sum, setSum] = useState(0),
    [err, fail] = useState('')
  const max = 2 + v,
    done = stage === 4
  const nodes = ['判断', '是 → 累加', '更新 i ↺', '否 → 输出']
  const active = stage === 0 ? 0 : stage === 1 ? (i <= max ? 1 : 3) : stage === 2 ? 2 : 0
  const hint =
    stage === 0
      ? '初始值已经就位，点黄色判断框，从这里开始。'
      : stage === 1
        ? '比较 ' + i + ' 和 ' + max + '，注意刚好等于时也走“是”线。'
        : stage === 2
          ? '这轮已经把 i 加进总数。下次判断前还需要更新哪个变量？'
          : '顺着回路走到下一次判断，不要重新初始化。'
  function execute(k) {
    if (k !== active) {
      fail('这条路还走不通。')
      sound('wrong')
      return
    }
    if (k === 1) setSum(sum + i)
    if (k === 2) setI(i + 1)
    next(k + 1)
    fail('')
    sound('step')
  }
  return (
    <Task
      done={done}
      goal={'点击下一个框，亲手执行从 1 累加到 ' + max + ' 的流程图，最后输出总和。'}
      why={'经历 ' + max + ' 次累加、' + (max + 1) + ' 次判断，总数是 ' + sum + '。'}
      hint={err + hint}
    >
      <Cells
        pairs={[
          ['当前 i', i],
          ['累加盒 sum', sum],
          ['输出', done ? sum : null],
        ]}
      />
      <div class="a12-flow">
        <small>开始 · i = 1，sum = 0</small>
        <b>↓</b>
        <button disabled={done} class={'a12-key ' + (stage === 1 ? 'a12-on' : '')} onClick={() => execute(0)}>
          <I n="HelpCircle" /> 判断 i ≤ {max} ？
        </button>
        <div class="a12-branches">
          {[1, 2, 3].map((k) => (
            <button
              key={k}
              disabled={done}
              class={'a12-key ' + (stage === k + 1 ? 'a12-on' : '')}
              onClick={() => execute(k)}
            >
              <b>{nodes[k]}</b>
              <code>{['', 'sum+=i;', 'i++;', 'cout<<sum;'][k]}</code>
            </button>
          ))}
        </div>
        <small>沿“是”线累加 → 更新 i → 返回判断。走“否”线则输出并结束。</small>
      </div>
      <pre>{'int i = 1, sum = 0;\nwhile (i <= ' + max + ') { sum += i; i++; }\ncout << sum;'}</pre>
    </Task>
  )
}
function Telegraph({ v }) {
  const word = ['CAT', 'SEA', 'MAP', 'SUN'][v]
  const [value, dial] = useState(0),
    [pos, send] = useState(0),
    [err, fail] = useState(false)
  const done = pos === word.length,
    current = word.charCodeAt(pos)
  const powers = [64, 32, 16, 8, 4, 2, 1]
  const symbol = value < 32 || value === 127 ? '控制符' : value === 32 ? '空格' : String.fromCharCode(value)
  function transmit() {
    if (value !== current) {
      fail(true)
      sound('wrong')
      return
    }
    send(pos + 1)
    fail(false)
    sound('step')
  }
  const tip = err ? '当前值' + (value > current ? '偏大，关掉一些灯。' : '偏小，打开一些灯。') : ''
  return (
    <Task
      goal={'拨动 7 盏灯，把 ' + word + ' 三个字母依次发送出去。每盏灯上方是它代表的数值。'}
      done={done}
      why={'收到了 ' + word + '！每盏灯存一位，七位共有 128 种组合。'}
      hint={tip + '点灯后把亮灯的数值加起来。大写 A 是 65，' + word[pos] + ' 比 A 往后 ' + (current - 65) + ' 位。'}
    >
      <div class="a12-sky">
        <small>电报记录</small>
        <strong>
          {word.split('').map((x, i) => (
            <span key={i} style={{ color: i < pos ? '#86ffc9' : i === pos ? '#ffda5e' : '#88a1b1' }}>
              {i < pos ? '✓' : ''}
              {x}　
            </span>
          ))}
        </strong>
      </div>
      <div class="a12-bits">
        {powers.map((p) => {
          const on = Math.floor(value / p) % 2 === 1
          return (
            <div key={p}>
              <small>{p}</small>
              <Toggle
                on={on}
                disabled={done}
                aria-label={'灯 ' + p}
                onClick={() => {
                  dial(on ? value - p : value + p)
                  fail(false)
                }}
              >
                {+on}
              </Toggle>
            </div>
          )
        })}
      </div>
      <Cells
        pairs={[
          ['当前总和', value],
          ['当前字符', symbol],
          ['目标字符', word[pos] || '完成'],
        ]}
      />
      <div class="a12-row">
        <Btn
          icon="RotateCcw"
          disabled={done}
          onClick={() => {
            dial(0)
            fail(false)
          }}
        >
          熄灯
        </Btn>
        <Btn c="blue" icon="ArrowRight" disabled={done} onClick={transmit}>
          发送字符
        </Btn>
      </div>
    </Task>
  )
}
function Survey({ v }) {
  const [point, move] = useState([0, 0]),
    [metric, measure] = useState('max'),
    [error, fail] = useState('')
  const a = [1, 5, 2, 5][v],
    b = [1, 2, 5, 5][v]
  const x = a + (a > 3 ? -3 : 3),
    y = b + (b > 3 ? -4 : 4)
  const dx = Math.abs(point[0] - a),
    dy = Math.abs(point[1] - b)
  const open = point[0] === x && point[1] === y
  const distance = Math.sqrt(dx * dx + dy * dy)
  const scores = { max: Math.max(dx, dy), min: Math.min(dx, dy), sqrt: distance }
  const formulas = { max: 'max(dx, dy)', min: 'min(dx, dy)', sqrt: 'sqrt(dx * dx + dy * dy)' }
  const done = open && metric === 'sqrt'
  return (
    <Task
      done={done}
      goal="点格子把探针移到金色晶石上，再调好公式，测量锚点与晶石之间的直线距离。"
      why="横向差 3 格，纵向差 4 格，直线长是 3² + 4² 的平方根，正好 5 格。"
      hint={
        !open
          ? '网格左下是原点。横纵坐标分别相减再取绝对值，就是 dx 和 dy。'
          : error || '两条直角边的平方相加，再开平方，才能得到斜边长度。'
      }
    >
      <div class="a12-survey">
        <div class="a12-plot">
          <svg viewBox="0 0 7 7" aria-hidden="true">
            <path
              d={'M' + (a + 0.5) + ' ' + (6.5 - b) + ' H' + (point[0] + 0.5) + ' V' + (6.5 - point[1])}
              stroke="#b56c13"
              fill="none"
              stroke-width=".07"
              stroke-dasharray=".15 .1"
            />
            <path
              d={'M' + (a + 0.5) + ' ' + (6.5 - b) + ' L' + (point[0] + 0.5) + ' ' + (6.5 - point[1])}
              stroke="#078293"
              fill="none"
              stroke-width=".08"
            />
          </svg>
          {seq(49).map((n) => {
            const px = (n - 1) % 7,
              py = 6 - Math.floor((n - 1) / 7)
            const gem = x === px && y === py,
              anchor = a === px && b === py
            return (
              <button
                type="button"
                key={n}
                aria-label={(gem ? '晶石' : anchor ? '锚点' : '坐标') + px + ',' + py}
                class={point[0] === px && point[1] === py ? 'a12-mark' : ''}
                onClick={() => {
                  move([px, py])
                  fail('')
                }}
              >
                {gem ? <Pic i={5} size={25} /> : anchor ? <I n="Anchor" size={21} /> : null}
              </button>
            )
          })}
        </div>
        <div class="a12-calc">
          <code>
            dx = abs({point[0]} - {a}) = {dx}
            <br />
            dy = abs({point[1]} - {b}) = {dy}
          </code>
          {Object.keys(scores).map((k) => (
            <Toggle
              key={k}
              on={metric === k}
              onClick={() => {
                measure(k)
                fail(k === 'min' ? 'min 只会选较短的边。' : k === 'max' ? 'max 只会选较长的边。' : '')
              }}
            >
              <code>{formulas[k]}</code>
            </Toggle>
          ))}
          <strong>仪表读数 {+scores[metric].toFixed(2)} 格</strong>
          <small>非整数结果最多显示两位小数</small>
        </div>
      </div>
    </Task>
  )
}
function Mine({ v }) {
  const order = [
    [true, 1, 4],
    [true, 1, 7],
    [false, 2, 8],
    [true, 2, 6],
    [true, 1, 5],
  ]
  const queue = order.map((_, i) => order[(i + v) % order.length])
  const [i, next] = useState(0),
    [message, say] = useState('')
  const done = i === queue.length
  const [permit, rail, load] = queue[done ? i - 1 : i]
  const target = !permit ? 0 : rail === 2 ? 3 : load <= 5 ? 1 : 2
  const hints = [
    '先看外层的通行证。没有证，后面两项都不用判断。',
    '有证选 1 号轨，注意 5 吨也算轻车。',
    '有证选 1 号轨，超过 5 吨需要卸货。',
    '有证选 2 号轨，直接到北门，无需看重量。',
  ]
  const labels = ['补证', '过桥', '卸货', '北门']
  function route(k) {
    if (k !== target) {
      say(hints[target])
      sound('wrong')
      return
    }
    say('第 ' + (i + 1) + ' 辆到达“' + labels[k] + '”。请看下一辆的通行证。')
    next(i + 1)
    sound('step')
  }
  return (
    <Task
      done={done}
      goal="五辆矿车排队进站。阅读调度程序，一辆一辆送到正确的出口。"
      why="外层 if 验通行证，switch 选择轨道，1 号轨再按载重分流。"
      hint={message || '先验证件，再看轨道。只有 1 号轨才需要检查重量。'}
    >
      <Cells
        pairs={[
          ['通行证 pass', permit ? '有证' : '无证'],
          ['轨道 rail', rail + ' 号'],
          ['载重 w', load + ' 吨'],
        ]}
      />
      <pre>
        {
          'if (!pass) cout << "补证";\nelse {\n  switch (rail) {\n    case 1:\n    if (w<=5) cout<<"过桥";\n    else cout<<"卸货";\n      break;\n    case 2: cout<<"北门"; break;\n  }\n}'
        }
      </pre>
      <div class="a12-keys">
        {labels.map((x, k) => (
          <button class="a12-key" disabled={done} key={k} onClick={() => route(k)}>
            <I n={['BookMarked', 'Route', 'Download', 'ArrowUp'][k]} />
            {x}
          </button>
        ))}
      </div>
      <Meter value={i} max={5} />
    </Task>
  )
}
function Crystal({ v }) {
  const target = [3, 4, 5, 4][v],
    shape = [1, 2, 3, 1][v]
  const [rows, resize] = useState(2),
    [pattern, change] = useState(0)
  const formulas = ['n', 'r', 'n - r + 1', 'r - 1']
  const len = (n, p, r) => (r <= n ? [n, r, n - r + 1, r - 1][p] : 0)
  const lengths = seq(5).map((r) => len(rows, pattern, r))
  const wanted = seq(5).map((r) => len(target, shape, r))
  const first = lengths.findIndex((x, i) => x !== wanted[i])
  const done = rows === target && first === -1
  return (
    <Task
      goal={'修好 ' + target + ' 行晶石图。调节循环的行数和每行终点，让蓝色晶石恰好填满金色轮廓。'}
      done={done}
      why={'一共铺了 ' + lengths.reduce((a, b) => a + b, 0) + ' 颗。外层控制行，内层控制这一行生成多少颗。'}
      hint={
        rows !== target
          ? '先调外层的 n，目标是 ' + target + ' 行。'
          : first < 0
            ? '晶石已经对齐。'
            : '第 ' +
              (first + 1) +
              ' 行需要 ' +
              wanted[first] +
              ' 颗，现在有 ' +
              lengths[first] +
              ' 颗。观察每往下一行会多一颗还是少一颗。'
      }
    >
      <div class="a12-survey">
        <div class="a12-crystals">
          {seq(5).map((r) => (
            <div key={r}>
              <small>{r}</small>
              {seq(5).map((c) => (
                <i
                  key={c}
                  aria-label={r + ' 行 ' + c + ' 列'}
                  class={(c <= wanted[r - 1] ? 'a12-want ' : '') + (c <= lengths[r - 1] ? 'a12-gem' : '')}
                />
              ))}
            </div>
          ))}
        </div>
        <div class="a12-calc">
          <label>
            外层行数 n = {rows}
            <input type="range" min={1} max={5} value={rows} onInput={(e) => resize(+e.target.value)} />
          </label>
          <b>内层终点</b>
          <div class="a12-keys">
            {formulas.map((s, k) => (
              <Toggle on={pattern === k} key={k} onClick={() => change(k)}>
                <code>{s}</code>
              </Toggle>
            ))}
          </div>
          <small>红底表示多铺了。没有晶石的行也会换行。</small>
        </div>
      </div>
      <pre>
        {'int n = ' +
          rows +
          ';\nfor (int r = 1; r <= n; r++) {\n  for (int c = 1; c <= ' +
          formulas[pattern] +
          '; c++) cout << "*";\n  cout << "\\n";\n}'}
      </pre>
    </Task>
  )
}

const labs = [Console, Counter, Debug, Gate, Beacon, Buoys, Post, Flow, Telegraph, Survey, Mine, Crystal]
export function Lab12({ l }) {
  return <Challenges key={l.id} s={l.s} j={l.j ?? l.id % 4} />
}
function Challenges({ s, j }) {
  const [round, reset] = useState(0),
    [v, pick] = useState(j)
  const Lab = labs[s],
    progress = useContext(LabProgress)
  return (
    <div class="a12">
      <div class="a12-switch">
        <span>挑战</span>
        {seq(4).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={'挑战 ' + n}
            data-solved={progress?.labs[s * 4 + n - 1]}
            aria-pressed={n === v + 1}
            onClick={() => pick(n - 1)}
          >
            {n}
          </button>
        ))}
        <button type="button" onClick={() => reset(round + 1)}>
          <I n="RotateCcw" size={16} />
          重试
        </button>
      </div>
      <Next.Provider value={{ next: () => pick((v + 1) % 4), mark: () => progress?.record(s * 4 + v) }}>
        <Lab key={v + '-' + round} v={v} />
      </Next.Provider>
    </div>
  )
}
