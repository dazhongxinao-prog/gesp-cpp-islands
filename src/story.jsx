import { useState } from 'preact/hooks'
import { Cat, I, Popup, maps } from './ui'
import { Hero } from './hero'
import { Overlord } from './beasts'
import { done, grades } from './course'
import { charts } from './expedition'

// The book follows the road. The bonus stations have non-consecutive save IDs.
const cat = '小橘船长'
const light = '灯芯精灵'
const hero = '星杖勇者'
const dragon = '噬光龙王'

const opening = [
  '逃出屏幕的星星',
  [cat, '我只按了一下星星键，怎么有一颗星爬到我胡子上了？'],
  [light, '嘘，我是灯芯精灵叮叮。北边的四座信标全灭了！'],
  [hero, '从晴风岛出发！沿着金色的路往北走，把光找回来。'],
]
const chapters = [
  [
    [
      '雾里的敲门声',
      [cat, '大钳把船舱里最后一段录音留给了我。听，叮、叮、咚。'],
      [light, '这是守灯人问的暗号，意思是“有人在吗？”'],
      [hero, '把录音存好，等找到他，我要亲口回答。'],
    ],
    [
      '两只一模一样的瓶子',
      [hero, '宝箱吞吞打了个嗝，吐出两瓶一模一样的星光。'],
      [cat, '咦，开了左边这瓶，右边的怎么还亮着？'],
      [light, '我把光分了一份给你呀！小橘，这一瓶请你保管。'],
    ],
    [
      '小橘的第一封电报',
      [cat, '电波海盗借我发了句“我在”，可收到的全是喵喵声。'],
      [hero, '你一直按着录音键呢！换这边，再敲一次试试。'],
      [cat, '咚！北边有回音了，好大的一声。'],
    ],
    [
      '潮水等一等',
      [light, '潮门上有两行小字，退潮时，还要有星光照着，门才肯开。'],
      [cat, '瓶子举高，爪子踮高……哎哟，谁来托我一下？'],
      [hero, '坐到我肩上来。快看，门后有两排小灯！'],
    ],
    [
      '一左一右',
      [hero, '小灯一左一右地亮，像有人在雾里走路。'],
      [cat, '我跟着踩了一遍，最后一块石板下面藏着一只海螺。'],
      [light, '把它贴在耳边，听听里面住着谁。'],
    ],
    [
      '海螺打呼噜',
      [cat, '叮、叮、咚，呼噜……叮、叮、咚，呼噜……'],
      [hero, '原来每次敲完门，守灯人都要打个小盹。'],
      [light, '他以前从不打盹，连流星掉到草丛里都听得见。'],
    ],
    [
      '差七分钟的钟',
      [light, '钟楼慢了七分钟，正好漏掉了第一座信标亮起的时刻。'],
      [hero, '我拨回正确的时间了，钟摆下怎么还有一根黑羽毛？'],
      [cat, '硬邦邦，亮闪闪……这是片龙鳞！'],
    ],
    [
      '空瓶的价钱',
      [cat, '暗礁商人愿意用一片灯镜，换一只装过星光的空瓶。'],
      [hero, '空瓶给他，瓶里的光呢？'],
      [cat, '倒进我的船灯里呀！我的灯今晚也想上班。'],
    ],
    [
      '第一束光',
      [hero, '趁风小，把灯镜扣上去！小橘，打开船灯！'],
      [light, '第一座信标亮了，海面出现了一条航线，通向冒烟的熔岩岛。'],
      [cat, '看那片龙鳞，它也跟着亮了一下。'],
    ],
  ],
  [
    [
      '会发烫的信',
      [light, '岩核信使送来一封热乎乎的信，地址是第二座信标。'],
      [hero, '信上写着“关灯”，落款是一只龙爪。'],
      [cat, '那我们赶紧去问问，为什么要关灯？'],
    ],
    [
      '火山的肚子',
      [cat, '绘师画的路真绕，箭头怎么又指回了原地？'],
      [hero, '这里写着“岩浆还在冒泡吗”。等它停了，就走另一条路。'],
      [light, '泡泡停啦！前面有人在烧信纸。'],
    ],
    [
      '藏在纸边的字',
      [hero, '火狐只用尾巴尖烤了一下，纸边就浮出了一串数字。'],
      [light, '我认得，83、79、83 是三个字母，SOS！'],
      [cat, '有人在求救。快把这封信翻过来看看！'],
    ],
    [
      '方方的缺口',
      [cat, '信纸上每个字都占一格，整张纸刚好有三格宽。'],
      [hero, '可是只写了两个字……看，“关”左边那一格被烫穿了。'],
      [light, '那一个字会不会掉进矿井了？'],
    ],
    [
      '坐稳，发车喽',
      [light, '矿车先选红轨，进洞后再选左轨，才能到纸灰堆。'],
      [cat, '别笑，我把尾巴系在车把上，是怕它吓得先跑了！'],
      [hero, '到啦！灰里有块玻璃，映着字的影子。'],
    ],
    [
      '水晶里的倒影',
      [hero, '晶石巨像一排排举起镜子，整封信终于拼起来了。'],
      [cat, '少的那个字是“别”！原来信上写的是“别关灯”！'],
      [light, '快回信，就说我们会守着灯。'],
    ],
    [
      '送到哪儿去',
      [cat, '电网火灵查到龙爪信的来处了，在北方最高的塔尖。'],
      [hero, '回信发出去啦。奇怪，塔尖怎么还给我们寄了一声喷嚏？'],
      [light, '黑雾呛进鼻子里，就是这个声音。'],
    ],
    [
      '火星排排坐',
      [light, '余烬里有一颗火星，一直缩在最冷的角落。'],
      [cat, '来，躲进我的围巾里吧。你看，它把毛线烤成了金黄色！'],
      [hero, '捧稳它，第二座信标还差一颗火种。'],
    ],
    [
      '围巾上的小洞',
      [hero, '火星和灯芯正好配成一对，第二座信标亮了！'],
      [cat, '我的围巾也多了个小洞，正好能望见霜晶岛上的雪山。'],
      [light, '你再仔细瞧，山顶有只巨大的翅膀在发抖。'],
    ],
  ],
  [
    [
      '雪地里的零和一',
      [light, '冰灯一盏亮、一盏灭，这是雪原的路标。亮是 1，灭是 0。'],
      [hero, '从左往右读是 101，换成十进制就是 5。找第五根冰柱！'],
      [cat, '找到啦，里面冻着一面小镜子。'],
    ],
    [
      '镜子另一边',
      [cat, '镜子里的我举左爪，它举右爪。可是那条龙怎么没动？'],
      [hero, '这面镜子里还藏着一段过去的影像。'],
      [light, '擦掉霜花，看看他的翅膀底下藏着什么。'],
    ],
    [
      '漏光的冰片',
      [hero, '把有小孔的冰片盖上去，刺眼的极光就被挡住了。'],
      [cat, '我看见一条龙！他张开翅膀，护着一盏小小的灯。'],
      [light, '那是北塔的母灯。四座信标的第一缕光都来自那里。'],
    ],
    [
      '空着的座位',
      [cat, '雪橇上每个座位都有编号，只有零号座上没人。'],
      [light, '那是守灯人的座位，每年灯节我们都来这里接他。'],
      [hero, '今年也给他留着吧，座上放条暖和的毯子。'],
    ],
    [
      '找一找龙的名字',
      [hero, '我在雪狐的旧信里搜了“噬光龙王”，一封都没找到。'],
      [light, '试试搜“小咚”。以前守灯人签名，总画个敲钟的小爪子。'],
      [cat, '有了！这个爪印，跟那封烫手的信一模一样。'],
    ],
    [
      '雾来的那一夜',
      [light, '旧信说，黑雾顺着光爬上了北塔。'],
      [hero, '小咚试了每一扇窗，雾还是从门缝里钻了进来。'],
      [cat, '所以他只好把灯藏到翅膀底下。'],
    ],
    [
      '两片冰，一条龙',
      [hero, '两张冰画叠起来，擦掉重合的白点，剩下的是一行小字。'],
      [light, '“守灯人小咚，今日起独自守夜。”'],
      [cat, '大家说的噬光龙王，原来就是一直在等我们回信的小咚！'],
    ],
    [
      '谁来换班',
      [cat, '我查了最近七天的值班表，七天都是同一个爪印。'],
      [light, '他怕黑雾弄脏我们的翅膀，把所有人的名字都擦掉了。'],
      [hero, '那就添上我的名字。我没有翅膀，正好不怕弄脏！'],
    ],
    [
      '雪山的回答',
      [hero, '借着极光转动灯镜，第三座信标也亮了！'],
      [light, '叮、叮、咚。小咚，你听得见吗？'],
      [cat, '听！这回没有呼噜声了，有人在轻轻敲玻璃。'],
    ],
  ],
  [
    [
      '四只小铃铛',
      [light, '欢迎来到星辉岛！巡卫送来四只铃铛，一座信标配一只。'],
      [hero, '我接线，小橘试音，叮叮帮忙看哪只灯亮。'],
      [cat, '交给我吧！我一只爪子刚好能按一只铃。'],
    ],
    [
      '一张新的值班表',
      [cat, '银河舰长铺开一张星图，横着是日期，竖着是四座信标。'],
      [hero, '每个空格都能填一个名字，守灯人终于能轮流睡觉了。'],
      [light, '把我的名字填在今晚，我要站第一班岗！'],
    ],
    [
      '借一颗星',
      [light, '台阶上第一颗星亮了，第二颗也跟着亮了。'],
      [hero, '每颗星都向前一颗借一点光，再把光传给下一颗。'],
      [cat, '那我就守在最后一级，把光送进北塔。'],
    ],
    [
      '最慢的彗星',
      [cat, '彗星们按速度排好队了，最后一颗小得只有米粒大。'],
      [hero, '正好！北塔的窗缝太窄，只有它钻得进去。'],
      [light, '小彗星，带句话给小咚，就说有人来换班啦。'],
    ],
    [
      '抢在黑雾前面',
      [hero, '星图上的路多得数不清，等一条条走完，天都要亮了。'],
      [light, '跟着金色的路走吧，我们已经点亮过的地方，雾进不去。'],
      [cat, '小彗星飞回来了！尾巴上怎么系着一页纸？'],
    ],
    [
      '没写完的日记',
      [light, '是小咚的日记。最后一行写着“今天要是有人来，我想……”'],
      [cat, '想吃烤鱼？想坐雪橇？想在灯节上放烟花？'],
      [hero, '先把这页收好，等他自己写完。'],
    ],
    [
      '把名字留在门上',
      [cat, '我在纸上签了十遍，星门怎么还不开？'],
      [hero, '你拿的是副本。来，在门上的值班表签名，里面的人才看得见。'],
      [dragon, '小橘……叮叮……还有一位星杖勇者？你们真的来了？'],
    ],
    [
      '给尾巴留条路',
      [dragon, '桥塌了两格，别过来！雾把我的尾巴缠在桥上了。'],
      [hero, '我们绕开坏掉的桥板，给尾巴留一条能退回去的路。'],
      [cat, '一、二、三，收尾巴！好啦，我的和你的都安全了。'],
    ],
    [
      '灯火相连',
      [light, '第四座信标亮了！等每条支路都亮起来，四束光就能点亮北塔。'],
      [dragon, '黑雾裹住了我的鳞片，越裹越紧……我快抱不住灯了。'],
      [hero, '听我的铃声，紫金、绯焰、日蚀，三层雾，咱们一层层解开。'],
    ],
  ],
]
const ending = [
  '今晚，我来守灯',
  [dragon, '最后一层黑雾散了。叮、叮、咚……有人在吗？'],
  [hero, '我在！四束光点亮了北塔。小咚，今晚换我来守灯。'],
  [cat, '他在日记上补了三个字就睡着了。你瞧，是“睡个觉”。'],
]

// Reading progress stays local. Only actual stage victories open book chapters.
const pages = [
  { l: charts[0][0], w: 0, script: opening, lit: 0 },
  ...charts.flatMap((chart, w) =>
    chart
      .filter((l) => l.boss)
      .map((l, i) => ({ l, w, script: chapters[w][i], lit: w + (i === chapters[w].length - 1 ? 1 : 0) }))
  ),
]
const epilogue = { w: 3, script: ending, lit: 4 }
const byLevel = new Map(pages.map((page) => [page.l.id, page]))

// 叮叮，灯芯上蹦出来的小星星。
function Spirit() {
  return (
    <svg viewBox="0 0 120 120" stroke="#733348" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#8eebfa" d="M31 61Q-3 32 5 69L16 77Q10 99 38 88ZM86 63Q130 31 111 73L105 79Q118 100 79 91Z" />
      <path fill="#fff8cd" d="M59 21 94 15 90 42 113 59 92 79 96 107 61 98 31 109 28 78 7 59 31 43 22 16Z" />
      <path
        fill="#fea129"
        d="M55 17Q62 4 69 17L80 38 100 43Q117 46 106 59L86 73 89 97Q89 108 77 102L60 92 38 102Q28 106 29 93L31 72 13 54Q5 43 22 41L43 38Z"
      />
      <path fill="#fff064" stroke="none" d="M61 14 72 35 100 47 81 72Q66 84 38 75L17 47 49 42Z" />
      <ellipse cx="58" cy="61" rx="28" ry="23" fill="#fff9d5" stroke="none" />
      <path d="M43 56V63M69 56V63" stroke="#391739" stroke-width="6" />
      <path fill="none" d="M50 68Q55 75 61 68" />
      <path stroke="#ff8766" stroke-width="5" d="M35 68H41M71 68H77" />
      <path fill="#fff7a6" d="M59 32Q46 20 68 3Q67 10 75 14Q81 28 59 32Z" />
      <path d="M63 25L69 16" stroke="#fff" />
    </svg>
  )
}

function Actor({ name, speaking, user }) {
  return (
    <span class={'tale-player' + (speaking ? ' talking' : '')}>
      {name === light ? (
        <Spirit />
      ) : name === hero ? (
        <Hero skin={user.skin} />
      ) : name === dragon ? (
        <Overlord phase={0} />
      ) : (
        <Cat />
      )}
    </span>
  )
}

function Frame({ page, user }) {
  const [index, setIndex] = useState(0)
  const {
    w,
    lit,
    script: [title, ...lines],
  } = page
  const [speaker, line] = lines[index]
  const last = index === lines.length - 1
  const actors = lines.map(([who]) => who)
  const left = actors.includes(hero) ? hero : cat
  const right = actors.includes(dragon) ? dragon : actors.includes(light) ? light : cat
  // Keep the hero and dragon facing inwards. A third cast member swaps in to speak.
  const guest = speaker !== left && speaker !== right
  return (
    <button type="button" class="tale-frame" onClick={() => setIndex(last ? 0 : index + 1)}>
      <span
        class="tale-window"
        aria-hidden="true"
        style={{ backgroundImage: 'url(' + maps[w] + ')', backgroundPosition: 25 + index * 24 + '% 60%' }}
      >
        <span class="tale-lights">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} class={i < lit ? 'bright' : ''} />
          ))}
        </span>
        <Actor name={left} speaking={speaker === left} user={user} />
        <Actor name={guest ? speaker : right} speaking={speaker !== left} user={user} />
      </span>
      <span class="tale-copy">
        <span class="tale-heading">
          <I n="BookOpen" size={17} />
          {title}
          <span class="tale-step">
            {index + 1} / {lines.length}
          </span>
        </span>
        <span class="tale-quote" aria-live="polite" aria-atomic="true">
          <b>{speaker}</b>
          {line}
        </span>
        <span class="tale-action">
          {last ? '重读' : '下一句'}
          <I n={last ? 'RotateCcw' : 'ChevronRight'} size={15} />
        </span>
      </span>
    </button>
  )
}

export function Story({ l, user }) {
  const page = byLevel.get(l.id)
  return page ? <Frame key={l.id} {...{ page, user }} /> : null
}
export function Ending({ user }) {
  return <Frame page={epilogue} user={user} />
}

export function StoryBook({ user, close }) {
  const available = pages.filter(({ l }) => done(user, l))
  if (user.dragon) available.push(epilogue)
  const [i, choose] = useState(0)
  const page = available[i]
  return (
    <Popup title="守灯人的日记" close={close} cls="tale-book">
      {page ? (
        <>
          <div class="tale-chapters">
            <button type="button" aria-label="上一章" disabled={i === 0} onClick={() => choose(i - 1)}>
              <I n="ChevronLeft" />
            </button>
            <select value={i} aria-label="选择故事章节" onChange={(e) => choose(Number(e.currentTarget.value))}>
              {available.map(({ l, script }, j) => (
                <option key={l?.id ?? 'fin'} value={j}>
                  {l ? grades[l.w] + ' · 第 ' + l.order + ' 关' : '终章'}　{script[0]}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="下一章"
              disabled={i === available.length - 1}
              onClick={() => choose(i + 1)}
            >
              <I n="ChevronRight" />
            </button>
          </div>
          <Frame key={i} {...{ user, page }} />
          <small class="tale-foot">
            已收集 {available.length} / {pages.length + 1} 篇　{page.l ? page.l.title : '噬光龙王'}
          </small>
        </>
      ) : (
        <div class="tale-empty">
          <Spirit />
          <h3>第一颗星在等你</h3>
          <p>通过一级第 1 关，打开日记的第一页。每过一关主线 BOSS，就能再读到一篇故事。</p>
        </div>
      )}
    </Popup>
  )
}
