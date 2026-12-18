import { StoryBook } from './story'
import { render } from 'preact'
import { useState, useLayoutEffect } from 'preact/hooks'
import { I, Btn, Popup, maps, sound, setSound, Fullscreen, saveFile } from './ui'
import { islands, grades, summaries, total } from './course'
import { charts, progress, quests, islandOpen, playable, cleared } from './expedition'
import { dragonOpen } from './world'
import { Sea, Branches, Difficulty } from './map'
import { read, write, parse, loadSlot } from './store'
import { ClassReport } from './classroom'
import { Lesson, Directory } from './lesson'
import { Workshop } from './workshop'
import { Voyage } from './voyage'
import { Guide, Journal, Treasure } from './log'
import { Battle } from './battle'
import { Race } from './race'
import { Shop } from './shop'
import { Prologue } from './prologue'
function Unlock({ user, switchMode }) {
  return (
    <div class="access-card">
      <button class="row" role="switch" aria-label="解锁所有地图" aria-checked={user.unlocked} onClick={switchMode}>
        <I n={user.unlocked ? 'Eye' : 'Lock'} />
        <b class="grow">解锁所有地图</b>
        <span class="toggle" />
      </button>
      <small>
        {user.unlocked
          ? '测试中 · 所有关卡均可进入。关闭后回到原来的冒险存档。'
          : '开启独立测试存档，可直接试玩全部关卡和龙城决战。首次开启时复制当前进度。'}
      </small>
    </div>
  )
}
function Settings({ user, patch, close, go, switchMode }) {
  const [name, set] = useState(user.name)
  const [pending, load] = useState(null)
  const [err, error] = useState('')
  return (
    <Popup title="设置与存档" close={close}>
      <div class="row">
        <b>船长名</b>
        <input class="field grow" value={name} maxLength={10} onInput={(e) => set(e.target.value)} />
        <Btn
          disabled={!name.trim() || user.name === name.trim()}
          onClick={() => {
            patch({ name: name.trim() })
            close()
          }}
        >
          保存
        </Btn>
      </div>
      <div class="row stretch">
        <Btn icon={user.sound ? 'Volume2' : 'VolumeX'} onClick={() => patch({ sound: !user.sound })}>
          {user.sound ? '音效已开' : '音效已关'}
        </Btn>
        <Btn icon="HelpCircle" onClick={() => go('guide')}>
          玩法指南
        </Btn>
        <Fullscreen />
      </div>
      <Unlock {...{ user, switchMode }} />
      <button class="link" onClick={() => go('prologue', null, true)}>
        <I n="Play" size={18} />
        重看开场漫画
      </button>
      <h3>保管我的进度</h3>
      <p>自用版单独保存星星、错题和代码草稿，与原版互不影响。换电脑、移动游戏文件或清理浏览器前，请先导出存档。</p>
      <div class="row stretch">
        <Btn
          icon="Download"
          c="blue"
          onClick={() => saveFile(user.name + '-航海存档.json', JSON.stringify(user), 'application/json')}
        >
          导出存档
        </Btn>
        <label class="btn soft">
          <I n="Upload" />
          导入存档
          <input
            hidden
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files[0]
              if (!file) return
              e.target.value = ''
              error('')
              load(null)
              try {
                if (file.size > 5000000) throw Error()
                load(parse(await file.text(), user.unlocked))
              } catch {
                error('这份存档无法识别，请选择游戏导出的 JSON 文件。')
              }
            }}
          />
        </label>
      </div>
      {err && <p class="bad">{err}</p>}
      {pending && (
        <>
          <p>
            用「{pending.name}」的 {total(Object.values(pending.stars))}{' '}
            颗星存档替换当前进度？当前未导出的记录会丢失。
          </p>
          <div class="row">
            <Btn onClick={() => load(null)}>取消</Btn>
            <Btn
              c="orange"
              onClick={() => {
                patch({ ...pending, landed: true })
                close()
              }}
            >
              确认替换
            </Btn>
          </div>
        </>
      )}
    </Popup>
  )
}
function App() {
  const [user, update] = useState(read)
  const [jump, travel] = useState(0)
  const [pin, setPin] = useState(null)
  const [saved, setSaved] = useState(true)
  const [score, setScore] = useState([0, 0])
  const [filter, setFilter] = useState(null)
  const [stack, setStack] = useState([])
  const current = stack.at(-1) || { view: 'map' }
  const { view, id } = current,
    w = user.w
  const patch = (x) =>
    update((u) => {
      const next = { ...u, ...(typeof x === 'function' ? x(u) : x) }
      return islandOpen(next, next.w) ? next : { ...next, w: 0 }
    })
  useLayoutEffect(() => {
    setSound(user.sound)
    setSaved(write(user))
  }, [user])
  const close = () => setStack((a) => a.slice(0, -1))
  const home = () => setStack([])
  const switchMode = () => {
    if (!write(user)) {
      setSaved(false)
      return
    }
    const other = loadSlot(!user.unlocked, user.unlocked ? null : user)
    if (!write(other)) {
      setSaved(false)
      return
    }
    update(other)
    setPin(null)
    home()
  }
  const go = (view, id, replace = false) => {
    if (view === 'learn' && !playable(user, quests[id])) return
    if (view === 'boss' && !user.unlocked && !cleared(user, id)) return
    if (view === 'final' && !dragonOpen(user)) return
    if (view === 'boss') patch({ w: id })
    if (view === 'final') patch({ w: 3 })
    if (view === 'learn' && quests[id].w !== w) patch({ w: quests[id].w })
    if (view === 'learn' && user.unlocked) setPin(id)
    if (['list', 'teach'].includes(view)) {
      setFilter([w, ''])
      setScore([0, 0])
    }
    setStack((a) => [...(replace ? a.slice(0, -1) : a), { view, id }])
  }
  const select = (w, id = null) => {
    if (!islandOpen(user, w)) return
    setPin(id)
    patch({ w })
    travel((n) => n + 1)
    home()
  }
  const props = {
    switchMode,
    select,
    setPin,
    pin,
    jump,
    go,
    close,
    user,
    w,
    patch,
    home,
    id,
    demo: stack.some((x) => x.view === 'teach'),
    score,
    setScore,
    filter,
    setFilter,
  }
  if (!user.landed || view === 'prologue')
    return (
      <Prologue
        skin={user.skin}
        finish={() => {
          if (!user.landed) patch({ landed: true })
          if (view === 'prologue') close()
        }}
      />
    )
  const full = [
    'learn',
    'list',
    'teach',
    'present',
    'code',
    'ship',
    'review',
    'boss',
    'final',
    'report',
    'race',
  ].includes(view)
  return (
    <main style={{ '--map': 'url(' + maps[w] + ')' }} class={'app w' + w}>
      {!full && <Sea key={w + '-' + user.unlocked} {...props} />}
      {!saved && (
        <button class="warning" onClick={() => go('settings')}>
          当前无法自动保存，请导出存档
        </button>
      )}
      {view === 'world' && (
        <Popup close={close} title="选择岛屿" cls="world-list">
          <Unlock {...{ user, switchMode }} />
          <p>每岛有 45 关主线和 9 条支线。沿山路点亮信标，完成全岛挑战后乘船出发。</p>
          {islands.map((name, i) => (
            <button
              disabled={!islandOpen(user, i)}
              class={'tile row ' + (w === i ? 'chosen' : '')}
              onClick={() => select(i)}
            >
              <img src={maps[i]} />
              <div class="grow">
                <h3>
                  {grades[i]} · {name}
                </h3>
                <small>{summaries[i]}</small>
              </div>
              <b>
                {islandOpen(user, i) ? (
                  progress(user, i).completed + ' / ' + charts[i].length
                ) : (
                  <span class="row">
                    <I n="Lock" size={16} />
                    未解锁
                  </span>
                )}
              </b>
            </button>
          ))}
        </Popup>
      )}
      {view === 'shop' && <Shop {...props} />}
      {view === 'difficulty' && <Difficulty {...props} />}
      {view === 'branches' && <Branches {...props} />}
      {view === 'settings' && <Settings {...props} />}
      {view === 'race' && <Race {...props} />}
      {view === 'final' && <Battle {...props} final />}
      {view === 'boss' && <Battle {...props} />}
      {view === 'report' && <ClassReport {...props} />}
      {view === 'storybook' && <StoryBook {...props} />}
      {view === 'log' && <Journal {...props} />}
      {view === 'guide' && <Guide {...props} />}
      {view === 'treasure' && <Treasure {...props} />}
      {['list', 'teach'].includes(view) && <Directory {...props} teacher={view === 'teach'} />}
      {['learn', 'present', 'review'].includes(view) && (
        <Lesson key={view + JSON.stringify(id)} {...props} teacher={view === 'present'} review={view === 'review'} />
      )}
      {view === 'code' && <Workshop key={id} {...props} />}
      {view === 'ship' && <Voyage key={id} {...props} />}
    </main>
  )
}
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button:not(:disabled)')) sound()
  },
  true
)
render(<App />, document.getElementById('app'))
