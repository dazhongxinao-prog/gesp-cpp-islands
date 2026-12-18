import { useState } from 'preact/hooks'
import { Pet, petNames } from './log'
import { Btn, I, Popup } from './ui'

function clue(t, pet) {
  // Give one concrete step without filling the input or submitting a move.
  if (t.type === 'pick' && t.options.length > 2)
    return '我帮你排除了一个选项。「' + t.options[1 + (pet % (t.options.length - 1))] + '」不符合题意。'
  if (t.type === 'match') {
    const [a, b] = t.pairs[pet % t.pairs.length]
    return '先把「' + a + '」和「' + b + '」连起来，再看剩下几对。'
  }
  if (t.type === 'order' && t.items.length > 2) return '第一步是「' + t.items[0] + '」。看看哪一步能接在它后面。'
  if (t.type === 'fill') {
    const a = t.answers[0]
    if (/^-?\d+$/.test(a))
      return (
        '我算出的结果是' +
        (a.startsWith('-') ? '负数' : '非负整数') +
        '，数字部分有 ' +
        a.replace('-', '').length +
        ' 位。'
      )
    if (a.length > 2 && t.answers.length === 1) return '答案以「' + a[0] + '」开头。记得核对大小写和符号。'
  }
  return '先在纸上写下题目给的条件，按执行顺序推一遍。'
}
export function Companion({ duel, t, assisted, locked }) {
  const [open, show] = useState(false)
  const i = duel.user.pet,
    calls = duel.helped.current,
    n = duel.index
  const left = (duel.boss ? 2 : 1) - calls.size,
    used = calls.has(n)
  const ask = () => {
    if (locked || (!used && !left)) return
    assisted.current = true
    calls.add(n)
    show(true)
  }
  return (
    <>
      <button
        class="companion"
        title={petNames[i] + ' · 宠物提示'}
        disabled={locked || (!used && !left)}
        onClick={ask}
      >
        <Pet i={i} />
        <span>
          <I n="Lightbulb" size={13} />
          {used ? '再看看' : '求助 ' + left}
        </span>
      </button>
      {open && (
        <Popup title={petNames[i] + '的提示'} cls="pet-help" close={() => show(false)}>
          <div class="row">
            <Pet i={i} />
            <p>{clue(t, i)}</p>
          </div>
          <div class="callout">{t.hint}</div>
          <small>本场还可以求助 {left} 次。这一题的提示可以重复查看。</small>
          <Btn c="blue" onClick={() => show(false)}>
            继续答题
          </Btn>
        </Popup>
      )}
    </>
  )
}
