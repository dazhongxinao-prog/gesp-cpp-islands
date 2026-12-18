// One profile per browser, portable between machines via an explicitly exported save.
import { islandOpen, modes, quests } from './expedition.js'
import { readInventory } from './economy.js'
const KEY = 'code-islands:personal:v1'
export const fresh = () => ({
  version: 1,
  landed: false,
  difficulty: 0,
  pet: null,
  skin: 0,
  paid: {},
  unlocked: false,
  medals: {},
  dragon: false,
  records: {},
  labs: {},
  name: '见习船长',
  w: 0,
  stars: {},
  miss: {},
  ships: {},
  codes: {},
  drafts: {},
  sound: true,
})
function validId(k, m = quests.length) {
  return /^(0|[1-9]\d{0,2})$/.test(k) && Number(k) < m
}
export function parse(data, unlocked = false) {
  const x = JSON.parse(data)
  if (!x || x.version !== 1 || !x.stars || !x.miss || !x.ships || !x.codes)
    throw Error('请选择从码力群岛导出的航海存档。')
  const u = fresh()
  u.unlocked = unlocked
  u.w = Number.isInteger(x.w) && x.w >= 0 && x.w < 4 ? x.w : 0
  if (typeof x.name === 'string' && x.name.trim()) u.name = x.name.trim().slice(0, 10)
  u.landed = x.landed === true
  if (Number.isInteger(x.difficulty) && modes[x.difficulty]) u.difficulty = x.difficulty
  u.sound = x.sound !== false
  u.dragon = x.dragon === true
  for (const [k, n] of Object.entries(x.stars))
    if (validId(k) && Number.isInteger(n) && n > 0 && n <= 3) u.stars[k] = n
  for (const [k, n] of Object.entries(x.miss))
    if (/^\d{1,3}-[0-2]$/.test(k) && validId(k.split('-')[0]) && Number.isInteger(n) && n > 0) u.miss[k] = n
  for (const t of ['ships', 'codes']) for (const k of Object.keys(x[t])) if (validId(k, 24) && x[t][k]) u[t][k] = true
  for (const [k, s] of Object.entries(x.drafts || {}))
    if (validId(k, 25) && typeof s === 'string' && s.length <= 80000) u.drafts[k] = s
  for (const k of Object.keys(x.labs || {})) if (validId(k, 96) && x.labs[k]) u.labs[k] = true
  readInventory(u, x)
  for (const k of Object.keys(x.medals || {})) if (validId(k, 4) && x.medals[k]) u.medals[k] = true
  for (const [k, n] of Object.entries(x.records || {}))
    if (/^[0-3]-(0|6|12)$/.test(k) && Number.isInteger(n) && n >= 0 && n <= 10) u.records[k] = n
  while (u.w > 0 && !islandOpen(u, u.w)) u.w--
  return u
}
// The test slot can travel anywhere. Its gameplay and purchases never replace the campaign.
const TEST = KEY + ':test',
  ACTIVE = KEY + ':active'
export function loadSlot(unlocked, fallback) {
  try {
    const s = localStorage.getItem(unlocked ? TEST : KEY)
    if (s) return parse(s, unlocked)
  } catch {}
  return { ...(fallback || fresh()), unlocked }
}
export function read() {
  try {
    if (localStorage.getItem(ACTIVE) === 'test') return loadSlot(true, loadSlot(false))
  } catch {}
  return loadSlot(false)
}
export function write(u) {
  try {
    localStorage.setItem(u.unlocked ? TEST : KEY, JSON.stringify(u))
    localStorage.setItem(ACTIVE, u.unlocked ? 'test' : 'campaign')
    return true
  } catch {
    return false
  }
}
