import { useState, useEffect } from 'preact/hooks'
import { Hero } from './hero'
import { Monster } from './monsters'
import { Cat, I, Pic, maps, sound } from './ui'

const tale = [
  ['扬帆', '小橘，跟紧我！', '星杖勇者乘上了小橘船长的帆船。'],
  ['靠岸', '看，晴风岛！', '前方传来求救声，船头转向了小岛。'],
  ['初遇', '想上岛？先过我这关！', '挥动星杖，答对一道题就能出击一次。'],
]
function Sky() {
  return (
    <div class="story-sky">
      <svg viewBox="0 0 400 365" preserveAspectRatio="xMidYMax slice">
        <g fill="#fff" opacity=".93">
          <path d="M-5 176q30-34 48-17q8-17 26-2q39-3 71 14zM255 106q9-9 31-8q7-11 26-8q15-29 44-19q27-39 61-8v46Z" />
          <path d="M-5 29 Q52 0 63 49Q90 40 100 72 Q141 60 166 100 L-6 103ZM400 178q-32-20-64-8q-36-8-50 3q-41-1-55 6z" />
        </g>
        <path
          d="M150 53q12-5 21 7q4-12 20-14M222 92q9-2 14 5q6-9 16-8M127 98q8-1 13 5q4-7 12-7"
          stroke="#176492"
          stroke-width="4"
          fill="none"
          stroke-linecap="round"
        />
        <path fill="#00bad5" d="M0 232H400V365H0Z" />
        <path fill="#007bab" d="M0 250 Q70 282 176 246T400 273V365H0Z" />
        <path
          d="M0 256 Q70 282 176 246T400 273M40 242L74 241M283 277L328 274"
          fill="none"
          stroke="#a0ffff"
          stroke-width="4"
        />
      </svg>
    </div>
  )
}
function Deck({ skin }) {
  return (
    <div class="deck">
      <svg viewBox="0 0 400 420" class="sail" preserveAspectRatio="xMidYMax slice">
        <path d="M46 12L100 394" stroke="#682e20" stroke-width="24" />
        <path d="M46 12L100 394" stroke="#e08632" stroke-width="13" />
        <path d="M46 18L10 331M43 20L372 364" stroke="#60352a" stroke-width="4" />
        <path
          fill="#fff5d1"
          stroke="#814322"
          stroke-width="4"
          d="M-42 36Q30 87 241 34Q192 131 287 204 Q168 259-25 203Z"
        />
        <path fill="#f9cd87" d="M-33 40Q20 58 232 38Q82 89-33 75M-33 172Q155 234 268 192L284 204Q138 257-33 198Z" />
        <path stroke="#b56124" stroke-width="11" d="M-24 27L263 37" />
        <path fill="#ef4524" d="M6 85Q86 106 223 67L220 79Q132 117 8 99Z" />
      </svg>
      <Cat cls="cabin-cat" />
      <Hero skin={skin} sailing cls="onboard" />
      <svg viewBox="0 0 400 135" class="hull" preserveAspectRatio="none">
        <path d="M-5 32Q171 51 389 6L345 100Q106 170-5 102Z" fill="#9a431e" stroke="#51253a" stroke-width="6" />
        <path d="M-5 57Q174 77 371 33M-5 84Q179 101 362 58" stroke="#542033" stroke-width="4" fill="none" />
        <path d="M-5 32Q157 50 390 6L343 105" stroke="#612a34" stroke-width="20" fill="none" />
        <path d="M-5 32Q157 50 390 6L343 105" stroke="#ffac28" stroke-width="13" fill="none" />
        <path d="M-5 27Q157 45 390 1" stroke="#fff487" stroke-width="4" fill="none" />
        {[47, 147, 247].map((x, i) => (
          <g transform={'translate(' + x + ' ' + (73 - 5 * i * i) + ')'}>
            <circle r="23" fill="#ffae23" stroke="#432444" stroke-width="4" />
            <circle r="14" fill="#026194" stroke="#8e390f" stroke-width="4" />
            <path d="M-10 -4Q-4-11 2-10" stroke="#8efaff" fill="none" stroke-width="4" />
          </g>
        ))}
      </svg>
    </div>
  )
}
export function Prologue({ finish, skin }) {
  const [frame, select] = useState(0)
  const [auto, run] = useState(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const change = (n) => {
    run(false)
    select(n)
  }
  useEffect(() => {
    if (!auto || frame === 2) return
    const t = setTimeout(() => {
      select(frame + 1)
    }, 2400)
    return () => clearTimeout(t)
  }, [frame, auto])
  useEffect(() => {
    const keyboard = (e) => {
      if (e.key === 'Escape') finish()
      if (e.key === 'ArrowLeft') change(Math.max(0, frame - 1))
      if (e.key === 'ArrowRight') change(Math.min(2, frame + 1))
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [frame])
  return (
    <main class="prologue" style={{ '--chart': 'url(' + maps[0] + ')' }} aria-label="序章 漂洋过海">
      <div class="book">
        <header class="story-header">
          <div class="story-name">
            <Pic i={1} />
            码力群岛<small>自用版</small>
          </div>
          <button class="story-skip" onClick={finish}>
            跳过 <I n="ChevronLast" size={18} />
          </button>
        </header>
        <div class="comic">
          {tale.map(([part, line], i) => (
            <button
              class={'frame panel-' + i + (i === frame ? ' showing' : '') + (i > frame ? ' coming' : '')}
              aria-label={'第' + (i + 1) + '幕 ' + part + ' ' + line}
              onClick={() => change(i)}
            >
              {i === 0 ? (
                <>
                  <Sky />
                  <Deck skin={skin} />
                  <div class="surf" />
                </>
              ) : i === 1 ? (
                <>
                  <div class="coast" />
                  <svg class="course-line" viewBox="0 0 380 530" preserveAspectRatio="none">
                    <path
                      d="M83 551 C156 401 349 486 311 356 S129 372 182 275"
                      stroke="#fffcd3"
                      stroke-dasharray="6 15"
                      stroke-width="6"
                      stroke-linecap="round"
                      fill="none"
                    />
                  </svg>
                  <div class="destination">
                    <I n="MapPin" fill="#ff4924" size={47} />
                  </div>
                  <div class="arrival">
                    <Pic i={1} />
                  </div>
                </>
              ) : (
                <>
                  <div class="coast" />
                  <div class="shoal" />
                  <Hero skin={skin} cls="landing" />
                  <div class="guardian">
                    <Monster w={0} elite={false} />
                  </div>
                </>
              )}
              <span class="page-no">
                <i>0{i + 1}</i> {part}
              </span>
              <span class="speech">{line}</span>
            </button>
          ))}
        </div>
        <div class="story-foot">
          <div class="chapters">
            {tale.map(([part], i) => (
              <button
                class={frame === i ? 'current' : ''}
                aria-label={part}
                aria-pressed={frame === i}
                onClick={() => change(i)}
              />
            ))}
          </div>
          <p aria-live="polite">{tale[frame][2]}</p>
          <button
            class="read-on"
            onClick={() => {
              if (frame < 2) {
                change(frame + 1)
                sound('step')
              } else finish()
            }}
          >
            {frame === 2 ? '登岛冒险' : '下一幕'} <I n="ArrowRight" size={22} />
          </button>
        </div>
      </div>
    </main>
  )
}
