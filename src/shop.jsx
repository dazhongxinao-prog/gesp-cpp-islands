import { useState } from 'preact/hooks'
import { I, Popup, Btn, sound } from './ui'
import { Hero } from './hero'
import { Pet, petNames } from './log'
import { stock, coins, acquired, equip } from './economy'

export function Gold({ n }) {
  return (
    <span class="gold">
      <i aria-hidden="true">★</i>
      {n}
    </span>
  )
}
const title = (item) => item.name || petNames[item.id]
function Preview({ item }) {
  return item.type === 'skin' ? <Hero skin={item.id} /> : <Pet i={item.id} />
}
export function Shop({ user, patch, close, id }) {
  const [type, tab] = useState(id === 'pet' ? 'pet' : 'skin')
  const [selection, choose] = useState({ skin: user.skin, pet: user.pet ?? 0 })
  const [message, announce] = useState('')
  const goods = stock.filter((s) => s.type === type)
  const item = goods[selection[type]]
  const pet = type === 'pet'
  const have = acquired(user, item),
    active = user[type] === item.id,
    money = coins(user)
  const short = !have && money < item.price
  const verb = pet ? '出战' : '穿戴'
  function buy() {
    patch((u) => equip(u, item.key))
    announce(title(item) + (active ? '已回港休息' : have ? '已' + verb : '购买成功，已' + verb))
    sound(active ? 'step' : 'win')
  }
  return (
    <Popup title="海港商店" close={close} cls="harbor">
      <div class="row store-tabs">
        {[
          ['skin', '英雄皮肤'],
          ['pet', '宠物伙伴'],
        ].map(([t, name]) => (
          <button
            aria-pressed={type === t}
            onClick={() => {
              tab(t)
              announce('')
            }}
          >
            {name}
          </button>
        ))}
        <span class="grow" />
        <b class="wallet" aria-label={money + ' 金币'}>
          <Gold n={money} />
        </b>
      </div>
      <div class="shop-layout" style={{ '--item': item.color || '#007a8b' }}>
        <div class="fitting">
          <div class="preview" key={item.key}>
            <div class="shop-portrait">
              <Preview item={item} />
            </div>
          </div>
          <div class="caption">
            <h2>{title(item)}</h2>
            <p>{pet ? '点击战场里的宠物求助。每关 1 次，BOSS 战 2 次。' : '穿戴后会在地图和战斗中显示。'}</p>
            <Btn disabled={short || (active && !pet)} c={active ? 'soft' : 'orange'} onClick={buy}>
              {!have && <Gold n={item.price} />}
              {short
                ? '还差 ' + (item.price - money) + ' 金币'
                : active
                  ? pet
                    ? '让它休息'
                    : '已穿戴'
                  : have
                    ? pet
                      ? '带它出战'
                      : '穿戴'
                    : '购买并' + verb}
            </Btn>
          </div>
        </div>
        <div class="shelf">
          <div class={'merch shelf-' + type} key={type}>
            {goods.map((g) => (
              <button
                class="item"
                data-item={g.key}
                aria-pressed={item === g}
                style={{ '--item': g.color || '#007a8b' }}
                onClick={() => {
                  choose({ ...selection, [type]: g.id })
                  announce('')
                }}
              >
                <Preview item={g} />
                <span>{title(g)}</span>
                {user[type] === g.id ? (
                  <small class="equipped">
                    <I n="Check" size={13} />
                    {pet ? '出战中' : '已穿戴'}
                  </small>
                ) : acquired(user, g) ? (
                  <small>已拥有</small>
                ) : (
                  <Gold n={g.price} />
                )}
              </button>
            ))}
          </div>
          <p role="status">
            {message || (pet ? '完成前六区对应任务，也能免费获得这些宠物。' : '选一套皮肤试穿，喜欢再买。')}
          </p>
        </div>
      </div>
      <small class="shop-note">
        启航赠 180 金币，每颗新星 +5，首次打败主线 BOSS 额外 +15。{user.unlocked ? '当前使用独立测试存档。' : ''}
      </small>
    </Popup>
  )
}
