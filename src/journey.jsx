import { useLayoutEffect, useRef } from 'preact/hooks'
import { I, Cat } from './ui'
import { Hero, walkingRig } from './hero'
import { Pet, owns } from './log'
import { done, islands } from './course'
import { progress, labelFor } from './expedition'
import { isles, coasts, walkPath, road, parent, byId, gates, summit, W, H, dragonOpen } from './world'
import { buildingNames } from './buildings'
import { drawMist } from './mist'
import isle0 from './assets/isle0.webp'
import isle1 from './assets/isle1.webp'
import isle2 from './assets/isle2.webp'
import isle3 from './assets/isle3.webp'
export const paintings = [isle0, isle1, isle2, isle3]

export function reveal(canvas, w, user) {
  const info = progress(user, w),
    marks = isles[w]
  const open = (a) =>
    a.final ? dragonOpen(user) : a.guardian ? user.unlocked || info.complete : info.visible.has(a.key)
  drawMist(canvas, {
    w,
    coast: coasts[w],
    visible: marks.filter(open),
    locked: marks.filter((a) => !open(a)),
    completed: info.completed,
    won: (a) => !!a.l && done(user, a.l),
    complete: user.unlocked || info.complete,
  })
  canvas.dispatchEvent(new Event('fogpaint'))
}

// The navigator always shows exactly what has been revealed on the main map.
export function MistCopy({ layer, stamp }) {
  const copy = useRef()
  useLayoutEffect(() => {
    const src = layer.current,
      n = copy.current
    if (!src) return
    function draw() {
      n.width = src.width
      n.height = src.height
      n.getContext('2d').drawImage(src, 0, 0)
      n.style.opacity = 1
    }
    draw()
    src.addEventListener('fogpaint', draw)
    return () => src.removeEventListener('fogpaint', draw)
  }, [stamp])
  return <canvas ref={copy} class="preview-fog" aria-hidden="true" />
}
// These clues foreshadow each guardian's entry in the lighthouse log.
const clues = [
  [
    '雾里有敲门声！',
    '瓶子里怎么装着光？',
    '电台收到一串猫叫！',
    '等等，潮水要退了！',
    '跟着左右闪烁的小灯！',
    '海螺里面有人打呼噜！',
    '钟楼的指针慢了七分钟。',
    '这枚鳞片像颗黑宝石。',
    '帆影从风暴里冲出来了！',
  ],
  [
    '矿车里有封烫手的信！',
    '火山肚子里藏着张画。',
    '狐狸脚印拼成了暗号。',
    '望远镜正对着烟柱。',
    '岔路口有两串车辙。',
    '晶石底下压着一个字！',
    '电线上跳着蓝色火花。',
    '谁把火种藏进灰里了？',
    '快，替我护住这颗火种！',
  ],
  [
    '冰灯一亮一灭，有规律！',
    '镜子里还有一条尾巴。',
    '透过冰片，眯起眼看！',
    '雪橇上空着零号座。',
    '雪狐的信封上有个爪印。',
    '这封旧信还带着霜花。',
    '镜子里的龙好像在等人。',
    '给小咚留一条毯子吧！',
    '快把灯镜转向极光！',
  ],
  [
    '星桥上多出了四只铃铛。',
    '这张星图还记着日期。',
    '脚下的星星依次亮起来了！',
    '看，彗星正飞向窗缝。',
    '星图背后是另一张图。',
    '日志里少了最要紧的一页。',
    '星门上挂着值班表。',
    '桥板下有什么在动？',
    '叮叮，准备最后一束光！',
  ],
]
const islandLines = [
  [
    '灯塔闪了两下，像是在回信！',
    '水车那边，谁在唱歌？',
    '我的胡子沾上花粉啦。',
    '山风里有海盐的味道。',
    '叮、叮、咚！听见了吗？',
  ],
  [
    '桥板热乎乎的，快踮起脚！',
    '矿洞里有一颗红水晶。',
    '山风翻开了船长日记。',
    '有人用煤块画了一个箭头。',
    '一颗火星跳上了我的帽子。',
  ],
  [
    '跟紧雪地里那串脚印！',
    '冰瀑里藏着一片蓝光。',
    '我在雪上画了一艘船。',
    '听，冰晶在风里叮当作响。',
    '雪山回声把暗号传向远方。',
  ],
  [
    '一颗流星刚从头顶飞过！',
    '望远镜在慢慢转向北塔。',
    '石头亮成了一片星空。',
    '我听见了龙王的心跳。',
    '城门背后，有人在等我们。',
  ],
]
function line(l, next) {
  const i = Math.floor((l.number - 1) / 5)
  if (l.branch) return next ? '灯亮了！我们回到主路吧。' : '最后一盏灯也亮了！'
  if (l.boss) {
    if (next?.branch) return '沿着灯光，回去找剩下的支线吧！'
    return i === 8 ? '山顶的信标亮了！' : '守卫留下了一页日记！'
  }
  if (l.j === 2) return clues[l.w][i]
  if (next?.boss) return next.title + '就在前面！'
  if (l.j === 1 && next) return '我看见' + buildingNames[byId[next.id].kind] + '的屋顶了！'
  return islandLines[l.w][i % 5]
}
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
function measure({ path, reverse }) {
  const r = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  r.setAttribute('d', path)
  const len = r.getTotalLength()
  return { len, at: (n) => r.getPointAtLength(reverse ? len - n : n) }
}

// Accelerate only at the ends. At cruising speed each footfall spans the
// same distance, including on curved roads and when walking back downhill.
const smooth = (u) => {
  const t = clamp(u, 0, 1)
  return t * t * (3 - 2 * t)
}
function cruise(t) {
  if (t > 0.5) return 1 - cruise(1 - t)
  return (t < 0.1 ? 5 * t * t : t - 0.05) / 0.9
}
const mix = (a, b, t) => a + (b - a) * t

function trail(route) {
  const paths = route.map(measure)
  const length = paths.reduce((n, s) => n + s.len, 0)
  const place = (distance) => {
    let d = clamp(distance, 0, length)
    for (const s of paths) {
      if (d <= s.len) return s.at(d)
      d -= s.len
    }
    return paths.at(-1).at(paths.at(-1).len)
  }
  const stops = Math.max(1, Math.round(length / 29))
  const stride = length / stops
  // One foot stays planted at a fixed point on the road. Its partner lifts
  // to pass under the coat and lands at the next point before taking weight.
  const step = (d, p, pace, heading, pose) => {
    const phase = d / stride
    const support = Math.round(phase)
    const start = Math.max(0, support - 0.5),
      end = Math.min(stops, support + 0.5)
    const t = (phase - start) / (end - start)
    const swing = mix(Math.max(0, support - 1), Math.min(stops, support + 1), smooth(t))
    const feet = [0, 1].map((i) => {
      const planted = i === support % 2
      const foot = place((planted ? support : swing) * stride)
      return {
        x: (foot.x - p.x) * pace,
        y: (foot.y - p.y) * 0.45 * pace,
        lift: planted ? 0 : Math.sin(t * Math.PI) ** 2 * 5 * pace,
      }
    })
    pose(feet, heading, Math.sin(phase * Math.PI) * pace, pace)
  }
  return { length, place, step }
}

// On long return trips the camera pulls back to show the full route. Zoom out
// before accelerating, then walk the final stretch at the usual speed.
function overview(length, place) {
  const points = Array.from({ length: Math.ceil(length / 60) + 1 }, (_, i) => place(i * 60))
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs)
  const y0 = Math.min(...ys),
    y1 = Math.max(...ys)
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, width: x1 - x0 + 220, height: y1 - y0 + 220 }
}

function camera(scene, frame, p, wide, box) {
  const b = frame.clientWidth,
    h = frame.clientHeight
  const close = clamp(Math.min(b / 610, h / 464), 0.86, 1.55)
  // Leave room above the character for the destination and below for dialogue.
  const width = Math.max(160, b - 64),
    height = Math.max(100, h * 0.82 - 155)
  let far = box ? Math.min(close, width / box.width, height / box.height) : close
  // When an entire shore comes into view, frame the map like a nautical chart.
  if (box && (W * far < b * 1.45 || H * far < h * 1.45)) far = Math.min((b * 0.92) / W, height / H)
  const zoom = mix(close, far, wide)
  const pan = (size, world, foot, center) => {
    const near = clamp(size / 2 - foot * close, size - world * close, 0)
    const margin = size - world * far
    const distant = margin > 0 ? margin / 2 : clamp(size / 2 - center * far, margin, 0)
    return mix(near, distant, wide)
  }
  const left = pan(b, W, p.x, box?.x || p.x)
  const top = pan(h, H, p.y - 40, box?.y || p.y)
  scene.style.transform = `translate3d(${left}px,${top}px,0) scale(${zoom})`
  scene.style.setProperty('--overview', wide)
  return zoom
}

export function Journey({ l, user, before, next, arrive }) {
  const { w } = l
  const from = byId[l.id]
  const to = next ? byId[next.id] : w === 3 ? summit : gates[w]
  const frame = useRef(),
    scene = useRef(),
    hero = useRef(),
    image = useRef(),
    mist = useRef(),
    lastFog = useRef()
  const route = walkPath(from, to)
  const target = next ? labelFor(next) + ' · ' + buildingNames[to.kind] : w === 3 ? '噬光龙城' : '山顶信标 · 准备扬帆'
  useLayoutEffect(() => {
    const { length, place, step } = trail(route)
    if (!length) {
      arrive()
      return
    }
    reveal(mist.current, w, user)
    reveal(lastFog.current, w, before)
    const pose = walkingRig(hero.current)
    const pet = hero.current.querySelector('.trail-pet')
    const previous = parent.get(from)
    const tail = pet && previous && !route[0].reverse ? measure({ path: road(previous, from), reverse: true }) : null
    const box = length > 940 ? overview(length, place) : null
    const duration = box ? 4200 : clamp(length * 4.8 + 150, 1480, 4200)
    let id,
      stop = false
    const pos = (t) => {
      const edge = Math.min(t, 1 - t)
      const wide = box ? smooth((edge - 0.1) / 0.2) : 0
      const d = box ? 720 * cruise(t) + (length - 720) * smooth((t - 0.3) / 0.4) : length * cruise(t)
      const p = place(d)
      const ahead = place(d + 32),
        behind = place(d - 32)
      const dx = ahead.x - behind.x,
        dy = ahead.y - behind.y
      const heading = dx / Math.max(24, Math.hypot(dx, dy))
      const pace = smooth(edge / 0.1) * (1 - wide)
      const zoom = camera(scene.current, frame.current, p, wide, box)
      const scale = Math.max(1, 0.36 / zoom)
      const actor = hero.current
      actor.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${scale})`
      actor.dataset.distance = Math.round(d)
      step(d, p, pace, heading, pose)
      if (pet) {
        // On a return from a dead end, let the pet join from the stop
        // rather than extrapolating the road through the building.
        const follower = d < 68 && tail ? tail.at(68 - d) : place(d - 68)
        const tx = follower.x - p.x,
          ty = follower.y - p.y
        pet.style.transform = `translate3d(${tx}px,${ty}px,0)`
        pet.style.opacity = smooth((Math.hypot(tx, ty) - 24) / 35) * (1 - wide)
      }
      lastFog.current.style.opacity = 1 - smooth(t / 0.56)
    }
    pos(0)
    const play = () => {
      if (stop) return
      const start = performance.now()
      const tick = (t) => {
        if (stop) return
        const part = clamp((t - start - 120) / duration, 0, 1)
        pos(part)
        if (t - start >= duration + 420) {
          arrive()
          return
        }
        id = requestAnimationFrame(tick)
      }
      id = requestAnimationFrame(tick)
    }
    image.current.decode().then(play, play)
    return () => {
      stop = true
      cancelAnimationFrame(id)
    }
  }, [])
  return (
    <section class="hike" ref={frame} aria-label="勇者沿山路前进">
      <div ref={scene} class="walk-map" style={{ width: W, height: H }}>
        <img ref={image} src={paintings[w]} alt="" class="landscape" />
        <canvas ref={mist} class="fog-layer" />
        <canvas ref={lastFog} class="fog-layer" />
        <div class="walker" ref={hero}>
          <div class="foot-shadow" />
          {owns(user, user.pet) && (
            <div class="trail-pet">
              <Pet i={user.pet} />
            </div>
          )}
          <Hero hiking skin={user.skin} cls="hiking-hero" />
        </div>
      </div>
      <header>
        <I n="MapPin" size={21} />
        {islands[w]} · {target}
      </header>
      <div class="trail-banter">
        <Cat />
        <span>{line(l, next)}</span>
      </div>
      <button class="skip-walk row" onClick={arrive}>
        跳过
        <I n="ChevronRight" size={17} />
      </button>
    </section>
  )
}
