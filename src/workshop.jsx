import { useEffect, useRef, useState } from 'preact/hooks'
import {
  EditorView,
  lineNumbers,
  keymap,
  highlightActiveLine,
  highlightSpecialChars,
  drawSelection,
} from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { cpp } from '@codemirror/lang-cpp'
import { bracketMatching, indentOnInput } from '@codemirror/language'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { oneDark } from '@codemirror/theme-one-dark'
import { I, Pic, Btn, Screen, Round, Fullscreen, Popup, saveFile, celebrate, sound } from './ui'
import { problems, compare } from './problems'
import { runCpp, stopCpp } from './compiler/index.js'
import { grades, baseStations as stations, islands } from './course'
const free = {
  starter:
    '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, islands!" << endl;\n    return 0;\n}\n',
  title: '自由编程',
  tests: [['', '']],
}
function Editor({ value, editor, onChange }) {
  const el = useRef()
  useEffect(() => {
    const view = new EditorView({
      doc: value,
      parent: el.current,
      extensions: [
        lineNumbers(),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        highlightActiveLine(),
        bracketMatching(),
        indentOnInput(),
        closeBrackets(),
        EditorState.tabSize.of(4),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': 'C++11 代码编辑器', spellcheck: 'false' }),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        cpp(),
        oneDark,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange(u.state.doc.toString())
        }),
      ],
    })
    editor.current = view
    return () => {
      view.destroy()
      editor.current = null
    }
  }, [])
  return <div ref={el} class="editor" />
}
export function Choice({ kind, id, user, change }) {
  return (
    <select
      class="chooser"
      aria-label={kind === 'codes' ? '选择编程任务' : '选择航线'}
      value={id}
      onChange={(e) => change(+e.target.value)}
    >
      {kind === 'codes' && <option value={24}>自由编程</option>}
      {grades.map((g, w) => (
        <optgroup label={g + ' · ' + islands[w]}>
          {stations
            .filter((s) => s.w === w)
            .map((s) => (
              <option value={s.id}>
                {user[kind][s.id] ? '✓ ' : ''}
                {w + 1}-{s.i + 1} {kind === 'codes' ? problems[s.id].title : s.name}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  )
}
export function Workshop({ id, user, go, close, home, patch, demo = false }) {
  const informal = id === 24,
    p = informal ? free : problems[id],
    s = stations[id]
  const editor = useRef(),
    alive = useRef(true),
    consoleRef = useRef()
  const [input, edit] = useState(p.tests[0][0])
  const [result, show] = useState(null)
  const [status, busy] = useState('')
  const [popup, open] = useState('')
  const [big, zoom] = useState(false)
  const [code, update] = useState(demo ? p.starter : (user.drafts[id] ?? p.starter))
  const codeRef = useRef(code)
  useEffect(
    () => () => {
      alive.current = false
      stopCpp()
    },
    []
  )
  const change = (text) => {
    update(text)
    codeRef.current = text
    show(null)
    if (!demo && text.length <= 80000) patch((u) => ({ drafts: { ...u.drafts, [id]: text } }))
  }
  const replace = (text) => {
    editor.current.dispatch({ changes: { from: 0, to: editor.current.state.doc.length, insert: text } })
    open('')
  }
  function jump(i) {
    go('code', i, true)
  }
  async function run(test) {
    if (status) return
    const captured = code
    busy('开始运行…')
    show(null)
    const { outputs, error } = await runCpp(captured, test ? p.tests.map((x) => x[0]) : [input], busy)
    if (!alive.current) return
    busy('')
    const ok =
      test && !error && outputs.length === p.tests.length && outputs.every((v, i) => compare(v, p.tests[i][1]))
    if (test && ok) {
      if (!demo) patch((u) => ({ codes: { ...u.codes, [id]: true } }))
      celebrate()
    } else if (error || test) sound('wrong')
    show({ test, error, outputs, ok, edited: codeRef.current !== captured })
    requestAnimationFrame(() => consoleRef.current?.scrollIntoView({ block: 'nearest' }))
  }
  return (
    <Screen
      back={close}
      cls={'workshop ' + (big ? 'bigtype' : '')}
      title={demo ? '课堂演示 · 代码工坊' : '代码工坊'}
      extra={
        <>
          <Choice kind="codes" {...{ id, user }} change={jump} />
          <button class="text-zoom" title="调整代码字号" onClick={() => zoom(!big)}>
            {big ? 'A−' : 'A+'}
          </button>
          <Fullscreen />
          <Round title="回到地图" n="House" go={home} />
        </>
      }
    >
      <div class="work-grid">
        <article class="board stack task">
          <div class="row">
            <Pic i={2} size={48} />
            <div class="grow">
              <div class="eyebrow">{informal ? 'C++11' : grades[s.w] + ' · ' + p.topic}</div>
              <h2>{p.title}</h2>
            </div>
            {user.codes[id] && !demo && <span class="tag">已通过</span>}
          </div>
          {informal ? (
            <p>
              在右侧写一段完整程序，在下方提前填好输入，点击「运行」查看输出。可用标准库，程序内文件仅保留到本次运行结束。
            </p>
          ) : (
            <>
              <p>{p.q}</p>
              <div class="example-io">
                <div>
                  <b>样例输入</b>
                  <pre>{p.tests[0][0] || '无输入'}</pre>
                </div>
                <div>
                  <b>样例输出</b>
                  <pre>{p.tests[0][1]}</pre>
                </div>
              </div>
              <details class="note">
                <summary>
                  <I n="Lightbulb" size={17} /> 解题提示
                </summary>
                {p.hint}
              </details>
              <button
                class="link"
                onClick={() => {
                  open('solution')
                }}
              >
                <I n="Eye" />
                看看参考写法
              </button>
              <small>判题比较输出，忽略行首尾空白与多余空格。算法和写法由你和老师一起检查。</small>
            </>
          )}
          <div class="grow" />
          {informal ? (
            <Btn icon="ListChecks" onClick={() => jump(user.w * 6)}>
              回到编程任务
            </Btn>
          ) : (
            <Btn icon="Terminal" onClick={() => jump(24)}>
              自由编程
            </Btn>
          )}
        </article>
        <div class="ide stack">
          <div class="row ide-top">
            <b class="grow">main.cpp</b>
            <small>{demo ? '课堂临时草稿' : code.length > 80000 ? '草稿太长，请下载' : 'C++11 · 本地草稿'}</small>
            <button class="row" onClick={() => saveFile('main.cpp', code)} title="下载代码">
              <I n="FileDown" />
              下载
            </button>
            <button class="row" onClick={() => open('reset')} title="恢复初始代码">
              <I n="RotateCcw" />
              重置
            </button>
          </div>
          <Editor value={code} editor={editor} onChange={change} />
          <div class="row actions">
            <span class="grow">程序输入</span>
            {status ? (
              <Btn icon="Pause" onClick={stopCpp}>
                停止
              </Btn>
            ) : (
              <>
                <Btn c={informal ? 'orange' : 'soft'} icon="Play" onClick={() => run(false)}>
                  运行
                </Btn>
                {!informal && (
                  <Btn c="orange" icon="Check" onClick={() => run(true)}>
                    提交测试
                  </Btn>
                )}
              </>
            )}
          </div>
          <textarea
            aria-label="程序输入"
            rows={2}
            value={input}
            placeholder="不用输入就留空"
            disabled={!!status}
            onInput={(e) => {
              edit(e.target.value)
              show(null)
            }}
          />
          <div class="console stack" ref={consoleRef} role="status">
            {status ? (
              <b>{status}</b>
            ) : result ? (
              <Output p={p} {...result} onNext={() => jump((id + 1) % 24)} />
            ) : (
              <span>输出会显示在这里。{!informal && '提交后将运行 ' + p.tests.length + ' 组测试。'}</span>
            )}
          </div>
        </div>
      </div>
      {popup && (
        <Popup title={popup === 'solution' ? '参考写法' : '恢复初始代码？'} close={() => open('')} cls="lab">
          {popup === 'solution' ? (
            <>
              <p>{p.hint}</p>
              <pre>{p.solution}</pre>
              <Btn c="blue" onClick={() => open('')}>
                回去自己写
              </Btn>
            </>
          ) : (
            <>
              <p>这会替换本题的当前代码，可以在编辑器内撤销。</p>
              <div class="row stretch">
                <Btn onClick={() => open('')}>取消</Btn>
                <Btn c="orange" onClick={() => replace(p.starter)}>
                  确认重置
                </Btn>
              </div>
            </>
          )}
        </Popup>
      )}
    </Screen>
  )
}
function Output({ test, outputs, error, ok, p, edited, onNext }) {
  const good = outputs.map((o, i) => test && compare(o, p.tests[i][1]))
  return (
    <>
      {edited && <p>运行期间代码发生了变化，以下是修改前的结果。</p>}
      {error && <pre class="error">{error}</pre>}
      {!test && !error && <pre>{outputs[0] || '（程序没有输出）'}</pre>}
      {test && (
        <>
          <div class="row wrap">
            <b class="grow">
              {ok ? '全部通过！' : '测试通过'} {good.filter(Boolean).length} / {p.tests.length}
            </b>
            {ok && (
              <Btn c="blue" onClick={onNext} end="ArrowRight">
                下一题
              </Btn>
            )}
          </div>
          {outputs.map((v, i) => (
            <details open={!good[i]}>
              <summary class={good[i] ? '' : 'error'}>
                测试 {i + 1} · {good[i] ? '通过' : '输出不一致'}
              </summary>
              <pre>
                输入　{p.tests[i][0] || '（无）'}
                {'\n'}期望　{p.tests[i][1]}
                {'\n'}实际　{v || '（空）'}
              </pre>
            </details>
          ))}
        </>
      )}
    </>
  )
}
