import { owns } from './economy'
export { owns }
import { quests as lessons, category as difficulty, islandOpen, playable } from './expedition'
import { useState } from 'preact/hooks'
import { I, Pic, Cat, Btn, Popup, maps, saveFile } from './ui'
import { islands, grades, stations, baseStations, count, done, lessonCode, total } from './course'
import { problems } from './problems'
export const petNames = [
  '豆豆龟',
  '辣椒蟹',
  '泡泡豚',
  '蛋黄水手',
  '枫叶熊猫',
  '白帆鸥',
  '火花龙',
  '赤尾狐',
  '橘子鱼',
  '果冻章鱼',
  '栗子獭',
  '小夜翼',
  '冰球企鹅',
  '雪团狐',
  '蓝角鲸',
  '奶油海豹',
  '紫薯兔',
  '鲸小浪',
  '星空猫',
  '皇冠蛙',
  '桃桃水母',
  '眼镜鸮',
  '彩虹独角兽',
  '金鬃狮',
]
const baseLessons = baseStations.flatMap((s) => s.lessons)
const levels = islands.map((_, i) => lessons.filter((l) => l.w === i))
const maxStars = total(lessons.map((l) => l.tasks.length))
const tiers = [...new Set(lessons.map(difficulty))]
export function Pet({ i }) {
  if (!petNames[i]) return null
  return (
    <div class="pet">
      <div style={{ backgroundPosition: (i % 6) * 20 + '% ' + (Math.floor(i / 6) * 100) / 3 + '%' }} />
    </div>
  )
}
export function Treasure({ user, go, patch, close, w }) {
  const [selected, choose] = useState(petNames[user.pet] ? user.pet : baseStations.find((s) => s.w === w).id)
  const s = stations[selected]
  const owned = owns(user, selected)
  return (
    <Popup
      title={'宝藏图鉴 · ' + baseStations.filter((s) => owns(user, s.id)).length + ' / ' + petNames.length}
      pic={4}
      close={close}
      cls="album"
    >
      <p>
        每个等级前 6 区各有一位伙伴。本区前 4
        关全部通关，或完成对应的航线和编程任务，就能免费获得伙伴。也可在商店购买。带进战斗后点宠物求助。
      </p>
      <div class="tile row pet-desc">
        <Pet i={selected} />
        <div class="grow">
          <h3>{petNames[selected]}</h3>
          <small>
            {islands[s.w]} · {s.name}
          </small>
          <p>
            {owned
              ? '已加入船队'
              : '知识关 ' +
                count(user, s) +
                '/4 · 航线' +
                (user.ships[s.id] ? '已过' : '未过') +
                ' · 编程' +
                (user.codes[s.id] ? '已过' : '未过')}
          </p>
        </div>
        {owned ? (
          <Btn
            c="orange"
            onClick={() => {
              patch({ pet: user.pet === selected ? null : selected })
              close()
            }}
          >
            {user.pet === selected ? '暂时休息' : '设为领航员'}
          </Btn>
        ) : (
          <Btn
            disabled={
              !playable(
                user,
                s.lessons.find((l) => !done(user, l))
              )
            }
            c="blue"
            onClick={() => {
              const next = s.lessons.find((l) => !done(user, l))
              if (next && playable(user, next)) {
                patch({ w: s.w })
                go('learn', next.id, true)
              }
            }}
          >
            {playable(
              user,
              s.lessons.find((l) => !done(user, l))
            )
              ? '去挑战'
              : '尚未解锁'}
          </Btn>
        )}
      </div>
      <button class="link" onClick={() => go('shop', 'pet', true)}>
        去商店挑选宠物 <I n="ChevronRight" />
      </button>
      <div class="pets">
        {baseStations.map((s) => (
          <button
            key={s.id}
            class={(selected === s.id ? 'chosen ' : '') + (owns(user, s.id) ? '' : 'unknown')}
            onClick={() => choose(s.id)}
            aria-label={petNames[s.id]}
          >
            <Pet i={s.id} />
            {!owns(user, s.id) && <I n="Lock" size={16} />}
            <span>{petNames[s.id]}</span>
          </button>
        ))}
      </div>
    </Popup>
  )
}
function report(user) {
  const cell = (x) => {
    let value = String(x)
    if (/^[=+@-]/.test(value.normalize('NFKC').trim())) value = "'" + value
    return '"' + value.replaceAll('"', '""') + '"'
  }
  const rows = [
    [
      '等级',
      '类型',
      '航站',
      '关卡编号',
      '关卡',
      '知识点',
      '本关动手实验',
      '星星（满分3）',
      '待复习题号',
      '本站航线',
      '本站编程',
      '编程通过',
    ],
  ]
  for (const l of levels.flat()) {
    const s = stations[l.s]
    const base = !l.difficulty
    rows.push([
      grades[l.w],
      difficulty(l),
      s.name,
      lessonCode(l),
      l.title,
      l.tags.join('、'),
      base ? (user.labs?.[l.id] ? '通过' : '未通过') : '不适用',
      user.stars[l.id] || 0,
      [0, 1, 2]
        .filter((i) => user.miss[l.id + '-' + i])
        .map((i) => i + 1)
        .join('、'),
      base ? (user.ships[l.s] ? '通过' : '未通过') : '不适用',
      base ? problems[l.s].title : '不适用',
      base ? (user.codes[l.s] ? '是' : '否') : '不适用',
    ])
  }
  saveFile(
    user.name + '-学习记录.csv',
    '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n'),
    'text/csv;charset=utf-8'
  )
}
export function Journal({ user, close, go, patch }) {
  const [tier, choose] = useState('')
  const missed = Object.entries(user.miss)
    .filter(([key]) => {
      const [id, i] = key.split('-').map(Number)
      return lessons[id]?.tasks[i]
    })
    .sort((a, b) => b[1] - a[1])
  const pending = tier ? missed.filter(([key]) => difficulty(lessons[key.split('-')[0]]) === tier) : missed
  return (
    <Popup title={user.name + '的航海日志'} pic={3} close={close} cls="journal">
      <Btn icon="BookOpen" onClick={() => go('storybook')}>
        守灯人的日记 · 重温剧情
      </Btn>
      {user.dragon && (
        <b class="lantern-badge">
          <I n="Crown" fill="#ffd24e" /> 守灯勇者 · 已净化噬光龙王
        </b>
      )}
      <div class="facts row">
        {[
          [0, lessons.filter((l) => done(user, l)).length, '关卡', lessons.length],
          [1, Object.keys(user.ships).length, '航线', baseStations.length],
          [2, Object.keys(user.codes).length, '编程', baseStations.length],
          [5, total(Object.values(user.stars)), '星星', maxStars],
        ].map(([i, n, t, m]) => (
          <div>
            <Pic i={i} size={36} />
            <b>
              {n}
              <small> / {m}</small>
            </b>
            {t}
          </div>
        ))}
      </div>
      <div class="row between">
        <b>
          动手实验 · {baseLessons.filter((l) => user.labs?.[l.id]).length} / {baseLessons.length}
        </b>
        <button
          class="link"
          onClick={() =>
            saveFile(user.name + '-学情.json', JSON.stringify({ ...user, drafts: {} }), 'application/json')
          }
        >
          <I n="Users" size={17} />
          导出给老师
        </button>
      </div>
      <small>给老师的学情文件只保留昵称、学习进度与设置，不含代码草稿。</small>
      {islands.map((name, i) => {
        const group = levels[i]
        const n = group.filter((l) => done(user, l)).length
        return (
          <button
            key={i}
            disabled={!islandOpen(user, i)}
            class="tile row"
            onClick={() => {
              patch({ w: i })
              close()
            }}
          >
            <img width="54" style={{ borderRadius: 7 }} src={maps[i]} />
            <div class="grow">
              <div class="row">
                <b>
                  {name}
                  {!islandOpen(user, i) && ' · 未解锁'}
                </b>
                {user.medals?.[i] && <I n="Crown" fill="#ffce29" />}
                <div class="bar grow">
                  <div style={{ width: (n / group.length) * 100 + '%' }} />
                </div>
                <span>
                  {n} / {group.length}
                </span>
              </div>
              <small style={{ display: 'flex', flexWrap: 'wrap', columnGap: '10px', marginTop: '4px' }}>
                {tiers.map((t) => {
                  const pool = group.filter((l) => difficulty(l) === t)
                  return (
                    <span key={t}>
                      {t} {pool.filter((l) => done(user, l)).length}/{pool.length}
                    </span>
                  )
                })}
              </small>
            </div>
          </button>
        )
      })}
      <div class="row">
        <h3 class="grow">错题再挑战 · {missed.length}</h3>
        <button class="link" onClick={() => report(user)}>
          <I n="Download" size={17} />
          导出学习记录
        </button>
      </div>
      <p class="muted">
        {missed.length
          ? '先复习卡住的题。下一次不看提示，一次答对就能移出错题。'
          : '还没有待复习的题。挑战中答错的题会自动收到这里。'}
      </p>
      {missed.length > 0 && (
        <div class="row between">
          <select aria-label="筛选错题类型" value={tier} onChange={(e) => choose(e.target.value)}>
            <option value="">全部类型</option>
            {tiers.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <small>{pending.length ? '当前 ' + pending.length + ' 题' : '这个类型没有错题'}</small>
        </div>
      )}
      {pending.map(([key, n]) => {
        const [id, i] = key.split('-').map(Number),
          l = lessons[id]
        return (
          <button key={key} class="row tile" onClick={() => go('review', [id, i])}>
            <div class="grow">
              <h3>
                {lessonCode(l)} · {difficulty(l)} · {l.title}
              </h3>
              <small>
                第 {i + 1} 题　{l.tasks[i].q}
              </small>
            </div>
            <b>错 {n} 次</b>
            <I n="ChevronRight" />
          </button>
        )
      })}
      <Btn icon="Settings" onClick={() => go('settings', null, true)}>
        设置与存档
      </Btn>
    </Popup>
  )
}
export function Guide({ close, go }) {
  return (
    <Popup title="小橘的航海手册" close={close} pic={0} cls="journal">
      <div class="row">
        <Cat />
        <p>
          船长，四座岛上共有 {lessons.length}{' '}
          座关卡建筑！沿金色山路向上，紫色岔路通往知识支线。拖动地图或点「全景」找目的地，点指南针回到勇者身边。
        </p>
      </div>
      {[
        [
          0,
          '答题战斗',
          '地图上方可以切换难度。普通、进阶、困难和大师分别有 4、3、2、1 格体力。BOSS 对应 6、8、10、12 格血。答对时英雄攻击，答错时怪物反击。普通关和支线保留星星，BOSS 战体力耗尽要从第一题再战。',
        ],
        [
          5,
          '驱散迷雾',
          '每隔 5 关挑战一次 BOSS。打赢可以进入下一区，也会发现一条知识支线。点击地图上的支线按钮就能回去探索。打通每个等级的 45 关主线和 9 条支线，就能挑战额外的王冠守卫，并解锁下一段航程。四个等级都通过后，进入龙城挑战三种形态的噬光龙王。',
        ],
        [
          1,
          '航线解谜',
          '每个等级前 6 站可以动手做实验、解谜和编程。用箭头或 C++ 操控小船，收齐海星再停到宝箱上。想练反应，就到「快艇竞速」穿过正确的答案水门。',
        ],
        [
          2,
          '代码工坊',
          '先运行样例，再提交测试。使用 C++11，所有编译都在本机浏览器内，虚拟文件在单次运行结束时清空。',
        ],
        [
          5,
          '海港商店',
          '新船长有 180 金币。每颗新星奖励 5 金币，首次击败主线 BOSS 额外奖励 15 金币。皮肤和宠物都能随时换。',
        ],
        [3, '复习与课堂', '到航海日志按类型重练错题、导出学情。教师课堂可按关键词选课、分队计分、计时并展示答案。'],
        [
          4,
          '解锁伙伴',
          '在基础站打通四关，或完成本站的解谜和编程，就能邀请伙伴领航。也可以在商店直接购买。出战后点击宠物，每关能求助 1 次，BOSS 战 2 次。',
        ],
      ].map(([i, n, t]) => (
        <div class="row">
          <Pic i={i} size={50} />
          <div>
            <h3>{n}</h3>
            <p>{t}</p>
          </div>
        </div>
      ))}
      <small>
        本游戏为独立编写的练习作品。课程参考{' '}
        <a href="https://gesp.ccf.org.cn/101/1002/10255.html" target="_blank" rel="noreferrer">
          CCF 认证标准及 2026 年修订
        </a>
        ，题目均为原创练习。示例片段默认已引入相应标准头文件及命名空间。音效由 Kenney 提供（CC0）。
      </small>
      <Btn c="orange" onClick={close}>
        回到海图
      </Btn>
    </Popup>
  )
}
