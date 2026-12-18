import { Companion } from './companion'
import { owns, skins } from './economy'
import { Hero } from './hero'
import { Beast, Overlord } from './beasts'
import { Monster } from './monsters'
import ink from './assets/boss.webp'
import { I, maps } from './ui'
const enemies = [
  ['大钳蟹', '珊瑚蟹王'],
  ['熔岩怪', '熔岩巨像'],
  ['雪山怪', '冰原领主'],
  ['星夜蝠', '月影蝠王'],
]
const species = ['蜜糖蜂', '苔帽菇', '火尾蜥', '齿轮兽', '霜牙狼', '滑雪企鹅', '星灯水母', '虚空魔眼']
const elites = ['金刺蜂后', '古树菇王', '赤焰沙皇', '钢甲统领', '凛冬狼王', '极地将军', '深海灯后', '天穹魔瞳']
// Each region draws on different silhouettes. A negative entry keeps one
// of the original guardians such as the octopus captain or the giant crab.
const rivals = [
  [-1, 1, 3, 0, 7, -1, 6, 2, -1],
  [3, -1, 2, 0, 4, -1, 6, 7, 2],
  [6, 4, -1, 5, 2, 3, 7, 1, -1],
  [5, -1, 3, 0, 7, 1, 6, 4, -1],
]
export function Guardian({ w, zone }) {
  const kind = rivals[w][zone]
  if (kind >= 0)
    return (
      <span class="guardian-art" style={{ '--hue': (zone === 8 ? 32 : 0) + 'deg' }}>
        <Beast kind={kind} elite />
      </span>
    )
  const shape = [
    [0, 1, 4, 2, 3, 0, 4, 1, 4],
    [1, 2, 3, 4, 0, 1, 3, 2, 1],
    [2, 1, 0, 2, 3, 4, 0, 1, 2],
    [3, 4, 2, 0, 1, 3, 4, 2, 3],
  ][w][zone]
  const tint = [0, 58, 0, 300, 140, 200, 35, 315, 24][zone]
  return (
    <span class="guardian-art" style={{ '--hue': tint + 'deg' }}>
      {shape === 4 ? <img draggable="false" src={ink} alt="" /> : <Monster w={shape} elite />}
    </span>
  )
}
function Meter({ label, max, value, foe }) {
  return (
    <div class={'meter ' + (foe ? 'foe' : 'ally')}>
      <div>
        <b>{label}</b>
        <span>
          {value} / {max}
        </span>
      </div>
      <div
        class="gems"
        role="meter"
        aria-label={label + '体力'}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        {Array.from({ length: max }, (_, n) => (
          <i class={n < value ? '' : 'used'} />
        ))}
      </div>
    </div>
  )
}
export function Arena({ duel, action, turn, t, assisted, locked }) {
  const { w, life, max, enemy, elite, boss } = duel
  const monster = duel.name || (duel.kind >= 0 ? (elite ? elites : species)[duel.kind] : enemies[w][Number(!!elite)])
  const hit = action === 'ok'
  const remaining = enemy - Number(hit)
  const caption = !life ? '回港补给' : !remaining ? '战斗胜利！' : hit ? '星光命中！' : action ? '小心反击！' : ''
  return (
    <div
      class={'duel-scene terrain-' + w + (duel.final ? ' dragon-duel' : '')}
      data-phase={duel.phase}
      style={{ '--stage': 'url(' + maps[w] + ')' }}
      data-hero={life}
      data-foe={remaining}
      aria-label={'星杖勇者对战' + monster}
    >
      <div class="horizon" />
      <div class="platform" />
      <div class="arena-effects" key={action + turn} data-hit={action}>
        <div class="actor adventurer">
          <Hero skin={duel.user.skin} />
        </div>
        <div class={'actor enemy ' + (remaining === 0 ? 'fainted' : '')}>
          {duel.final ? (
            <Overlord phase={duel.phase} />
          ) : duel.gate ? (
            <Guardian w={w} zone={duel.zone} />
          ) : duel.kind >= 0 ? (
            <Beast kind={duel.kind} elite={elite || boss} />
          ) : (
            <Monster w={w} elite={elite} />
          )}
        </div>
        {action && (
          <>
            <div class="shot-travel">
              <span class="spell">
                <I n={hit ? 'Star' : 'Sparkles'} fill="currentColor" />
              </span>
            </div>
            <div class="contact">
              <i class="pulse" />
              {Array.from({ length: 12 }, (_, i) => (
                <i class="spark" style={{ '--theta': 30 * i + 'deg', '--len': i % 2 ? '4em' : '2.7em' }} />
              ))}
              <b>−1</b>
            </div>
          </>
        )}
      </div>
      {owns(duel.user, duel.user.pet) && <Companion {...{ duel, t, assisted, locked }} />}
      <Meter label={skins[duel.user.skin][0]} max={max} value={life} />
      <Meter label={monster} max={duel.total} value={remaining} foe />
      <div class="clash" data-response={action} aria-live="polite">
        {caption || 'VS'}
      </div>
      {!action && <div class="rules">答对出击　答错受击</div>}
    </div>
  )
}
