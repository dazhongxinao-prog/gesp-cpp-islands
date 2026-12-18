import { stations, total, count } from './course.js'
import { zones } from './expedition.js'

export const skins = [
  ['星杖勇者', 0, '#0f96b2'],
  ['海风骑士', 80, '#326ec9'],
  ['赤焰猎手', 120, '#c04232'],
  ['森林游侠', 160, '#00825f'],
  ['星月法师', 220, '#6739ae'],
]
export const petPrice = (i) => 50 + Math.floor(i / 6) * 20
export const stock = [
  ...skins.map(([name, price, color], id) => ({ type: 'skin', id, name, price, color })),
  ...Array.from({ length: 24 }, (_, id) => ({ type: 'pet', id, price: petPrice(id) })),
].map((item) => ({ ...item, key: item.type + '-' + item.id }))
const catalog = Object.fromEntries(stock.map((item) => [item.key, item]))
export const owns = (u, i) =>
  Number.isInteger(i) &&
  i >= 0 &&
  i < 24 &&
  (u.paid?.['pet-' + i] || count(u, stations[i]) === 4 || !!(u.ships[i] && u.codes[i]))
export const acquired = (u, item) => (item.type === 'skin' ? !item.id || !!u.paid?.[item.key] : owns(u, item.id))
export const earnings = (u) =>
  5 * total(Object.values(u.stars)) + 15 * zones.filter((z) => u.stars[z.boss.id] === 3).length
export const coins = (u) => 180 + earnings(u) - total(stock.map((item) => (u.paid?.[item.key] ? item.price : 0)))
// Resolve prices here, never from a button or a save's claimed balance.
export function equip(u, key) {
  const item = catalog[key]
  if (!item?.type) return {}
  if (acquired(u, item)) return { [item.type]: item.type === 'pet' && u.pet === item.id ? null : item.id }
  if (coins(u) < item.price) return {}
  return { paid: { ...u.paid, [key]: true }, [item.type]: item.id }
}
export function readInventory(u, x) {
  let money = coins(u)
  for (const item of stock)
    if (item.price && x.paid?.[item.key] === true && money >= item.price) {
      u.paid[item.key] = true
      money -= item.price
    }
  if (Number.isInteger(x.skin) && u.paid['skin-' + x.skin]) u.skin = x.skin
  if (owns(u, x.pet)) u.pet = x.pet
}
