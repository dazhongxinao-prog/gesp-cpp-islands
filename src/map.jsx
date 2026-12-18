import { useState, useLayoutEffect, useRef, useMemo } from 'preact/hooks'
import { I, Pic, Round, Popup, Stars } from './ui'
import { islands, grades, done, total } from './course'
import { bossHP, progress, charts, modes, modeFor, quests, labelFor, zones } from './expedition'
import { reveal, paintings, MistCopy } from './journey'
import { W, H, isles, gates, byId, summit, wardens, strains, dragonOpen, trails, road } from './world'
import { buildingNames } from './buildings'
import { Beast, Overlord } from './beasts'
import { coins } from './economy'
import { Gold } from './shop'
import { Boat } from './race'
import { Hero } from './hero'
import { Pet, owns } from './log'
import { Guardian } from './arena'
const nav = [
  ['课程海图', 'list'],
  ['航线解谜', 'ship'],
  ['快艇竞速', 'race'],
  ['代码工坊', 'code'],
  ['航海日志', 'log'],
  ['宝藏图鉴', 'treasure'],
]
export function Difficulty({ user, patch, close }) {
  return (
    <Popup title="选择冒险难度" close={close} cls="mode-select">
      <p>四座岛都使用这个难度。随时回地图切换，保留星星和探索进度。</p>
      {modes.map(({ name, life, hint, icon }, i) => (
        <button
          class={'tile row mode mode-' + i + (i === user.difficulty ? ' chosen' : '')}
          aria-pressed={i === user.difficulty}
          onClick={() => {
            patch({ difficulty: i })
            close()
          }}
        >
          <span class="insignia">
            <I n={icon} size={28} />
          </span>
          <div class="grow">
            <h3>{name}</h3>
            <b>
              {life} 格体力 · BOSS {bossHP(i)} 格血量
            </b>
            <small>
              {hint} · 龙王 {15 + 3 * i} 格
            </small>
          </div>
          {i === user.difficulty && <I n="CheckCircle2" size={24} />}
        </button>
      ))}
    </Popup>
  )
}
export function Sea({ w, user, go, patch, pin, setPin, jump, switchMode, select }) {
  const info = progress(user, w)
  const { completed, complete, next, side } = info
  const focus = (user.unlocked && quests[pin]?.w === w ? quests[pin] : null) || next || charts[w].at(-2),
    zone = zones[focus.s]
  const [selected, onArea] = useState(focus.id)
  const preview = quests[selected]
  const target = user.unlocked ? preview : focus
  const looking = zones[target.s].i
  const core = target.w * 6 + Math.min(5, looking)
  const mode = modeFor(user)
  const sail = !user.unlocked && complete && w < 3
  const summitReady = complete && w === 3 && !user.unlocked
  const begin = () => (summitReady ? go('final') : sail ? patch({ w: w + 1 }) : go('learn', target.id))
  const branches = charts[w].filter((l) => l.branch && info.visible.has(l.id) && !done(user, l))
  return (
    <>
      <Chart key={w} {...{ w, user, go, focus, onArea, jump, summitReady, select, pin, setPin }} />
      <button class="shop-door row float" onClick={() => go('shop')} title="海港商店">
        <span class="awning" />
        <span>商店</span>
        <Gold n={coins(user)} />
      </button>
      <div class="top row">
        <button class="logo" onClick={() => go('guide')} title="玩法指南">
          <Pic i={1} />
          码力群岛<span class="edition">自用版</span>
        </button>
        <span class="grow" />
        <button class="stat row" title="我的星星" onClick={() => go('log')}>
          <Pic i={5} />
          {total(Object.values(user.stars))}
          <small>/ {quests.length * 3}</small>
        </button>
        <button
          class={'float row mode-switch mode-' + user.difficulty}
          title="调整难度"
          onClick={() => go('difficulty')}
        >
          <I n={mode.icon} size={21} />
          难度<span>{mode.name}</span>
        </button>
        <button class="float row teacher" onClick={() => go('teach')}>
          <I n="Presentation" size={24} />
          教师课堂
        </button>
        <Round
          n={user.sound ? 'Volume2' : 'VolumeX'}
          title={user.sound ? '关闭音效' : '打开音效'}
          go={() => patch({ sound: !user.sound })}
          cls="float sound"
        />
        <Round n="Settings" title="设置与存档" go={() => go('settings')} cls="float" />
      </div>
      <button class="world float" onClick={() => go('world')} title="选择岛屿">
        <span class="ribbon">GESP C++ · {grades[w]}</span>
        <strong>
          {islands[w]} <I n="ChevronDown" size={24} />
        </strong>
        <div class="row">
          <div class="bar grow">
            <div style={{ width: (info.completed / charts[w].length) * 100 + '%' }} />
          </div>
          <b>
            {info.completed}
            <small> / {charts[w].length}</small>
          </b>
        </div>
        <small class="district-count">
          {user.unlocked
            ? '测试 · 已解锁所有地图'
            : info.complete
              ? '全岛迷雾已散'
              : '主线 ' +
                charts[w].filter((l) => !l.branch && info.visible.has(l.id) && done(user, l)).length +
                '/45 · 支线 ' +
                charts[w].filter((l) => l.branch && info.visible.has(l.id) && done(user, l)).length +
                '/9'}
        </small>
      </button>
      <div class="objective">
        <div class="row">
          <I n={complete ? 'Trophy' : focus.branch ? 'Sparkles' : 'Flag'} size={18} />
          {user.unlocked
            ? '全地图测试'
            : complete
              ? w === 3
                ? user.dragon
                  ? '龙王已净化！'
                  : '龙城大门已开启'
                : '已解锁' + islands[w + 1]
              : focus.branch
                ? '收集支线知识'
                : labelFor(focus) + ' · ' + focus.title}
        </div>
        {!user.unlocked && !complete && !focus.branch && (
          <small>
            {focus.boss ? '击败守卫，开启新航路' : '再过 ' + (zone.boss.number - focus.number) + ' 关迎战 BOSS'}
          </small>
        )}
        {!user.unlocked && side && (
          <button onClick={() => go('branches')}>
            <I n="Sparkles" size={16} />
            已解锁支线 · {branches.length} <I n="ChevronRight" size={16} />
          </button>
        )}
        {user.unlocked && (
          <button onClick={switchMode}>
            <I n="EyeOff" size={16} />
            退出测试
          </button>
        )}
        {(user.unlocked || complete) && (
          <button onClick={() => go('boss', w)}>
            <I n="Crown" size={17} />
            {wardens[w]}
          </button>
        )}
        {user.unlocked && (
          <button onClick={() => go('final')}>
            <I n="Sparkles" size={16} />
            最终 BOSS · 噬光龙王
          </button>
        )}
      </div>
      <div class="lower">
        <nav class="float">
          {nav.map(([n, r], i) => (
            <button onClick={() => go(r, r === 'ship' || r === 'code' ? core : undefined)}>
              {i === 2 ? <Boat mini /> : <Pic i={i > 2 ? i - 1 : i} />}
              {n}
              {i === 4 && Object.keys(user.miss).length > 0 && <b class="badge">{Object.keys(user.miss).length}</b>}
            </button>
          ))}
        </nav>
        <button class="start" onClick={begin}>
          <I n={sail ? 'ShipWheel' : 'Play'} fill={sail ? 'none' : 'currentColor'} size={25} />
          {user.unlocked
            ? target.branch
              ? '试玩支线 ' + target.order
              : '试玩第 ' + target.order + ' 关'
            : summitReady
              ? user.dragon
                ? '再战龙王'
                : '决战龙王'
              : sail
                ? '前往' + islands[w + 1]
                : complete
                  ? '重温冒险'
                  : focus.boss
                    ? '挑战 BOSS'
                    : focus.branch
                      ? '探索支线'
                      : completed || user.stars[focus.id]
                        ? '继续冒险'
                        : '开始冒险'}
        </button>
      </div>
    </>
  )
}
export function Branches({ w, user, go, close }) {
  const { visible } = progress(user, w)
  return (
    <Popup title={islands[w] + ' · 知识支线'} close={close}>
      <p>每位守卫身后都藏着一条支线。清完全部支线和主线，就能驶向下一座岛。</p>
      {charts[w]
        .filter((l) => l.branch && visible.has(l.id))
        .map((l) => (
          <button class="tile row" onClick={() => go('learn', l.id, true)}>
            <I n={done(user, l) ? 'CheckCircle2' : 'Sparkles'} />
            <div class="grow">
              <h3>
                {labelFor(l)} · {l.title}
              </h3>
              <small>{l.tags.join(' · ')}</small>
            </div>
            <I n="ChevronRight" />
          </button>
        ))}
    </Popup>
  )
}

const zooms = [0.34, 0.5, 0.72, 0.94, 1.18, 1.44]
function defaultZoom() {
  // Leave room for the top controls and the dock on smaller phones.
  if (innerHeight < 405 || (innerWidth < 500 && innerHeight < 650)) return 1
  return innerWidth < 650 || innerHeight < 550 ? 2 : 3
}
// The painting uses the centre of the front step as the building anchor.
// Road stops are separate. Compare all extents in painting coordinates before
// applying the camera scale, including when the entire island fits on screen.
const home = (a) => ({ x: a.homeX ?? a.x, y: a.homeY ?? a.y })
const box = (x, y, w, h) => ({ x, y, w, h })
function placeMarkers(marks, here, stars, hasPet, distant) {
  const layout = new Map()
  const occupied = marks.map((a) => {
    const { x, y } = home(a)
    return box(x, y - a.size * 0.4, a.size * 0.9, a.size * 0.99)
  })
  function place(options) {
    // Prefer the first free location. If there is no room between two
    // houses, take the candidate that hides the least of their entrances.
    function score(r) {
      if (r.x < r.w / 2 || r.y < r.h / 2 || W - r.x < r.w / 2 || H - r.y < r.h / 2) return Infinity
      let overlap = 0
      for (const b of occupied) {
        const dx = (r.w + b.w) / 2 + 4 - Math.abs(r.x - b.x)
        const dy = (r.h + b.h) / 2 + 4 - Math.abs(r.y - b.y)
        if (dx > 0 && dy > 0) overlap += dx * dy
      }
      return overlap
    }
    let best = options[0],
      cost = Infinity
    for (const candidate of options) {
      const penalty = score(candidate)
      if (penalty < cost) {
        best = candidate
        cost = penalty
      }
      if (!penalty) break
    }
    occupied.push(best)
    return best
  }
  for (const a of marks) {
    const { x, y } = home(a)
    const left = x - a.size / 2,
      top = y - 0.94 * a.size
    layout.set(a, {
      style: { left, top, width: a.size, height: a.size },
      relative: (pt) => ({ left: pt.x - left, top: pt.y - top }),
    })
  }
  const active = layout.get(here)
  if (active) active.actor = active.relative(here)
  occupied.push(box(here.x, here.y - 40, 84, 87))
  if (active && hasPet) {
    // Follow the last bend rather than assuming horizontal travel. For the
    // starting pier and tight corners, try the outgoing trail as well.
    const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    const points = []
    const nearby = trails
      .filter(([a, b]) => a === here || b === here)
      .sort(([, a], [, b]) => Number(b === here) - Number(a === here))
    for (const [a, b] of nearby) {
      ruler.setAttribute('d', road(a, b))
      const length = ruler.getTotalLength()
      for (const step of [68, 88, 112]) {
        if (step > length * 0.74) continue
        const p = ruler.getPointAtLength(a === here ? step : length - step)
        points.push(box(p.x, p.y - 22, 44, 44))
      }
    }
    if (points.length) {
      const pet = place(points)
      active.pet = active.relative(pet)
      active.companion = pet
    }
  }
  for (const a of marks) {
    if (!(a.l?.boss || a.final || a.guardian)) continue
    const { x, y } = home(a),
      m = layout.get(a)
    const sizes = a.final ? [146, 112] : a.guardian ? [90, 74] : [79, 66]
    const options = []
    for (const n of sizes)
      for (const d of [1, -1]) {
        const u = x + d * (a.size * 0.46 + n * 0.5 + 4)
        for (const v of [y - n * 0.44, y - n * 0.92, y + n * 0.06, y - n * 1.36]) options.push(box(u, v, n, n))
      }
    const watcher = place(options)
    m.watcher = { ...m.relative(watcher), width: watcher.w, height: watcher.h }
    m.guard = watcher
  }
  // Reserve space for the next task first. The number, stars and the active
  // task name travel together, so individual bits cannot drift over the road.
  for (const a of [...marks].sort((a, b) => Number(b === here) - Number(a === here))) {
    const { x, y } = home(a),
      m = layout.get(a)
    const title = a === here && a.l && !distant
    const base = a.final ? 232 : a.guardian ? 128 : a.l.boss ? (a.l.number === 45 ? 146 : 126) : a.l.branch ? 114 : 68
    const w = distant ? base * 1.28 : base + (stars[a.key] ? 50 : 0)
    const h = distant ? 46 : 42
    const options = [],
      alternatives = []
    for (const expand of title ? [true, false] : [false]) {
      const width = expand
          ? Math.max(w, Math.min(218, 48 + (buildingNames[a.kind].length + a.l.title.length) * 15))
          : w,
        height = expand ? 74 : h
      const above = y - a.size * 0.9 - height / 2 - 7
      const below = y + a.size * 0.11 + height / 2 + 6
      for (const [cx, cy] of [
        [x, above],
        [x + width * 0.21, above],
        [x - width * 0.21, above],
      ])
        options.push(box(cx, cy, width, height))
      for (const [cx, cy] of [
        [x, below],
        [x + a.size * 0.48 + width * 0.5 + 6, y - a.size * 0.47],
        [x - a.size * 0.48 - width * 0.5 - 6, y - a.size * 0.47],
      ])
        alternatives.push(box(cx, cy, width, height))
    }
    const badge = place(options.concat(alternatives))
    m.caption = m.relative(badge)
    const group = [box(a.x, a.y - 40, 84, 88), box(x, y - a.size * 0.44, a.size, a.size), badge]
    if (m.guard) group.push(m.guard)
    if (m.companion) group.push(m.companion)
    const cx = Math.min(...group.map((p) => p.x - p.w / 2)) + Math.max(...group.map((p) => p.x + p.w / 2))
    const cy = Math.min(...group.map((p) => p.y - p.h / 2)) + Math.max(...group.map((p) => p.y + p.h / 2))
    m.center = { x: cx / 2, y: cy / 2 }
    m.expanded = title && badge.h > h
    m.side = badge.y > y ? 'below' : badge.y < y - a.size * 0.9 ? 'above' : badge.x > x ? 'right' : 'left'
  }
  return layout
}

function Chart({ w, user, go, focus, onArea, jump, summitReady, select, pin, setPin }) {
  const landmarks = isles[w],
    world = paintings[w]
  const wrap = useRef(),
    fog = useRef(),
    tracker = useRef(),
    drag = useRef({}),
    dest = useRef(null)
  const mounted = useRef(false)
  const [level, setLevel] = useState(defaultZoom)
  const [area, setArea] = useState(zones[focus.s].i)
  const [index, showIndex] = useState(null)
  const [panorama, overview] = useState(false)
  const size = zooms[level]
  const here = summitReady ? summit : byId[focus.id]
  const areas = charts.map((_, i) => progress(user, i))
  const ready = dragonOpen(user)
  const available = (a) =>
    a.final ? ready : a.guardian ? user.unlocked || areas[a.w].complete : areas[a.w].visible.has(a.key)
  const won = (a) => (a.final ? user.dragon : a.guardian ? user.medals[a.w] : done(user, a.l))
  const unlocked = landmarks.filter(available)
  const key = unlocked.map((a) => a.key + '-' + Number(!!won(a))).join(',')
  useLayoutEffect(() => {
    reveal(fog.current, w, user)
  }, [key])
  const sheet = useRef()
  const anchor = useRef(null)
  const hasPet = owns(user, user.pet)
  const layout = useMemo(
    () => placeMarkers(unlocked, here, user.stars, hasPet, level < 2),
    [w, key, here.key, user.stars, hasPet, level < 2]
  )
  function track() {
    const viewport = wrap.current?.getBoundingClientRect(),
      r = sheet.current?.getBoundingClientRect()
    const frame = tracker.current
    if (!viewport || !r || !frame) return
    const percent = (n, length) => Math.min(100, Math.max(0, (n * 100) / length)) + '%'
    Object.assign(frame.style, {
      left: percent(viewport.left - r.left, r.width),
      top: percent(viewport.top - r.top, r.height),
      width: percent(viewport.width, r.width),
      height: percent(viewport.height, r.height),
    })
  }
  function center() {
    const v = wrap.current.getBoundingClientRect(),
      r = sheet.current.getBoundingClientRect()
    return { x: ((v.left + v.width / 2 - r.left) * W) / r.width, y: ((v.top + v.height / 2 - r.top) * H) / r.height }
  }
  const pan = (a, animate = false) => {
    const el = wrap.current
    anchor.current = a
    const p = layout.get(a)?.center || a
    const shift = p === a || innerHeight < 360 ? 0 : innerHeight <= 540 ? -9 : innerWidth < 500 ? 14 : 0
    const gutter = sheet.current.offsetTop
    el.scrollTo({
      left: p.x * size - el.clientWidth / 2,
      top: gutter + p.y * size - el.clientHeight / 2 - shift,
      behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
    })
    track()
  }
  function fly(a, zoom = level) {
    overview(false)
    if (zoom === level) pan(a, true)
    else {
      dest.current = a
      setLevel(zoom)
    }
  }
  useLayoutEffect(() => {
    pan(dest.current || here, mounted.current && !dest.current)
    mounted.current = true
    dest.current = null
    const resize = () => pan(anchor.current || center())
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [level, here.key, jump])
  useLayoutEffect(() => {
    setArea(zones[focus.s].i)
    onArea(focus.id)
  }, [focus.id, jump])
  // A cross-island route jump moves only the camera in adventure mode.
  useLayoutEffect(() => {
    if (user.unlocked || pin == null || !areas[w].visible.has(pin)) return
    setArea(zones[quests[pin].s].i)
    pan(byId[pin])
    setPin(null)
  }, [jump])
  function choose(i, grade = w) {
    showIndex(null)
    if (grade !== w) {
      select(grade, charts[grade][i * 6].id)
      return
    }
    setArea(i)
    onArea(charts[grade][i * 6].id)
    fly(byId[charts[grade][i * 6].id], Math.max(Math.min(defaultZoom(), 2), level))
  }
  function visit(a) {
    if (!available(a)) return
    go(a.final ? 'final' : a.guardian ? 'boss' : 'learn', a.guardian ? a.w : a.l?.id)
  }
  function steer(e) {
    const r = e.currentTarget.querySelector('img').getBoundingClientRect()
    fly(
      e.detail ? { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height } : here,
      Math.max(2, level)
    )
  }
  const indexList = zones.filter((s) => s.w === index).sort((a, b) => a.i - b.i)
  return (
    <>
      <div
        class="fog-viewport"
        ref={wrap}
        aria-label={islands[w] + '地图'}
        onScroll={track}
        onWheel={() => {
          anchor.current = null
        }}
        onPointerDown={(e) => {
          drag.current = { moved: false }
          anchor.current = null
          if (e.pointerType === 'touch' || e.button !== 0) return
          const n = e.currentTarget
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: n.scrollLeft, top: n.scrollTop }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (e.pointerId !== d.id || !(e.buttons & 1)) return
          const x = d.x - e.clientX,
            y = d.y - e.clientY
          if (!d.moved && Math.hypot(x, y) < 5) return
          d.moved = true
          const n = e.currentTarget
          if (!n.hasPointerCapture(e.pointerId)) n.setPointerCapture(e.pointerId)
          n.scrollLeft = d.left + x
          n.scrollTop = d.top + y
        }}
        onClickCapture={(e) => {
          if (drag.current.moved && e.detail) {
            e.stopPropagation()
            e.preventDefault()
          }
        }}
      >
        <div class="full-world" ref={sheet} style={{ width: W * size, height: H * size }}>
          <div
            class={'terrain-plane' + (level < 2 ? ' distant' : '')}
            style={{ width: W, height: H, transform: 'scale(' + size + ')' }}
          >
            <img class="landscape" draggable="false" src={world} alt={islands[w] + ' · 从海港向山顶探索'} />
            <canvas class="fog-layer" ref={fog} />
            {unlocked.map((a) => {
              const { l, guardian, final } = a
              const marker = layout.get(a)
              const stars = l ? user.stars[l.id] || 0 : 0
              const complete = won(a),
                chosen = here === a
              const name = final ? '噬光龙王' : guardian ? wardens[a.w] : l.title
              const tag = final ? '最终 BOSS' : guardian ? '王冠挑战' : labelFor(l)
              const title =
                grades[a.w] +
                ' · ' +
                tag +
                ' · ' +
                buildingNames[a.kind] +
                ' · ' +
                name +
                (stars ? ' · ' + stars + ' 星' : '')
              return (
                <button
                  key={a.key}
                  data-quest={l?.id}
                  data-w={a.w}
                  data-order={l?.order}
                  class={
                    'landmark ' +
                    (guardian ? 'warden' : final ? 'summit' : 'point') +
                    (l?.branch ? ' secret' : l?.boss ? ' gate' : '') +
                    (chosen ? ' here' : '') +
                    (complete ? ' cleared' : '')
                  }
                  style={marker.style}
                  title={title}
                  aria-label={title + (complete ? ' 已通关' : '')}
                  onClick={() => visit(a)}
                >
                  {chosen && (
                    <>
                      <span class="trail-stop" style={marker.actor}>
                        <Hero cls="traveler" skin={user.skin} />
                      </span>
                      {marker.pet && (
                        <span class="pet-pilot" style={marker.pet}>
                          <Pet i={user.pet} />
                        </span>
                      )}
                    </>
                  )}
                  {(l?.boss || guardian || final) && (
                    <span class="watcher" style={marker.watcher}>
                      {final ? (
                        <Overlord />
                      ) : guardian ? (
                        <Beast kind={strains[a.w]} elite />
                      ) : (
                        <Guardian w={a.w} zone={zones[l.s].i} />
                      )}
                    </span>
                  )}
                  <span class="marker-caption" data-side={marker.side} style={marker.caption}>
                    <span class="sign">
                      {complete && l?.boss && l.number === 45 ? (
                        <span class="beacon" aria-label="信标点亮">
                          <I n="Star" size={18} fill="#fff76e" />
                        </span>
                      ) : complete && !l ? (
                        <I n="Check" size={18} />
                      ) : l?.branch ? (
                        <I n="Sparkles" size={17} />
                      ) : null}
                      {final
                        ? '最终 BOSS · ' + name
                        : guardian
                          ? name
                          : l.branch
                            ? '支线 ' + l.order
                            : l.boss
                              ? l.order + ' · BOSS'
                              : l.order}
                      {stars > 0 && <Stars n={stars} />}
                    </span>
                    {marker.expanded && (
                      <span class="place-name">
                        {buildingNames[a.kind]} · {l.title}
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <button class="route-book float row" onClick={() => showIndex(w)} title="群岛路线">
        <I n="Map" size={21} />
        群岛路线
      </button>
      <aside class="map-tools">
        <div class="row">
          <button title="缩小地图" disabled={level === 0} onClick={() => fly(anchor.current || center(), level - 1)}>
            <I n="Minus" />
          </button>
          <button title="定位当前关卡" onClick={() => fly(here, Math.max(Math.min(defaultZoom(), 2), level))}>
            <I n="Compass" />
          </button>
          <button
            title="放大地图"
            disabled={level === zooms.length - 1}
            onClick={() => fly(anchor.current || center(), level + 1)}
          >
            <I n="Plus" />
          </button>
        </div>
        <button class="locator" title="点击移动视野" onClick={steer}>
          <img src={world} draggable="false" alt="全图位置" />
          <MistCopy layer={fog} stamp={key} />
          <span class="viewfinder" ref={tracker} />
          <i style={{ left: (here.x / W) * 100 + '%', top: (here.y / H) * 100 + '%' }} />
        </button>
        <button class="show-all row" title="岛屿全景" onClick={() => overview(true)}>
          <I n="Maximize" size={16} />
          全景
        </button>
      </aside>
      {panorama && (
        <Popup title={islands[w] + ' · 全景'} close={() => overview(false)} cls="panorama">
          <small>点图移动视野。沿金色山路上行，紫色岔路通向支线。</small>
          <button class="globe" onClick={steer} aria-label="点击岛屿地图定位">
            <img src={world} alt="" draggable="false" />
            <MistCopy layer={fog} stamp={key} />
            <svg viewBox={'0 0 ' + W + ' ' + H}>
              {unlocked.map((a) => (
                <circle
                  cx={a.x}
                  cy={a.y}
                  r={a === here ? 74 : a.final ? 85 : a.guardian ? 62 : a.l.boss ? 46 : 21}
                  fill={
                    a === here
                      ? '#00faff'
                      : a.final
                        ? '#24093a'
                        : a.guardian
                          ? '#ffcc20'
                          : a.l.boss
                            ? '#e32f22'
                            : a.l.branch
                              ? '#993dd9'
                              : '#fffed4'
                  }
                  stroke="#643c2a"
                  stroke-width="9"
                />
              ))}
            </svg>
          </button>
          <div class="grade-tabs island-tabs">
            {islands.map((name, i) => (
              <button
                class={i === w ? 'current' : ''}
                disabled={!areas[i].visible.size}
                onClick={() => {
                  overview(false)
                  select(i)
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </Popup>
      )}
      {index !== null && (
        <Popup title="群岛路线" close={() => showIndex(null)} cls="zone-index">
          <div class="grade-tabs">
            {islands.map((n, i) => (
              <button class={i === index ? 'current' : ''} onClick={() => showIndex(i)}>
                {n}
              </button>
            ))}
          </div>
          <small>点击地名定位，点击数字进关。红色是 BOSS，紫色是支线。</small>
          {indexList.map((z) => (
            <div class={'zone-line ' + (area === z.i && index === w ? 'chosen' : '')}>
              <button
                class="jump-zone"
                disabled={!areas[index].visible.has(z.lessons[0].id)}
                onClick={() => {
                  choose(z.i, index)
                }}
              >
                {z.i + 1} · {areas[index].visible.has(z.lessons[0].id) ? z.name : '未探索'}
              </button>
              {z.lessons.map((l) => (
                <button
                  class={l.boss ? 'red' : l.branch ? 'purple' : ''}
                  disabled={!areas[index].visible.has(l.id)}
                  title={areas[index].visible.has(l.id) ? l.title : '未探索'}
                  aria-label={areas[index].visible.has(l.id) ? labelFor(l) + ' ' + l.title : '未探索'}
                  onClick={() => {
                    showIndex(null)
                    go('learn', l.id)
                  }}
                >
                  {!areas[index].visible.has(l.id) ? (
                    <I n="Lock" size={14} />
                  ) : l.branch ? (
                    <I n="Sparkles" size={16} />
                  ) : (
                    l.order
                  )}
                  {done(user, l) && <I n="Check" size={12} />}
                </button>
              ))}
            </div>
          ))}
          <div class="grade-tabs">
            <button
              disabled={!available(gates[index])}
              onClick={() => {
                showIndex(null)
                visit(gates[index])
              }}
            >
              王冠 · {wardens[index]}
            </button>
            <button
              disabled={!ready}
              onClick={() => {
                showIndex(null)
                visit(summit)
              }}
            >
              最终 BOSS · 噬光龙王
            </button>
          </div>
        </Popup>
      )}
    </>
  )
}
