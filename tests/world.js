import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { solveOn } from './solve.js'
import { charts, itinerary, quests } from '../src/expedition.js'
import { W, H, sites, trails, landmarks, summit, wardens, dragonOpen } from '../src/world.js'
import { fresh, parse } from '../src/store.js'

assert.equal(landmarks.length, 221)
assert.equal(new Set(landmarks.map((a) => a.key)).size, 221)
assert.equal(new Set(landmarks.map((a) => a.kind)).size, 16)
assert.equal(trails.length, 217)
assert.equal(sites.length, itinerary.length)
for (const branch of [true, false]) {
  const sequence = sites.filter((a) => !!a.l.branch === branch)
  assert(sequence.every((a, i) => a.l.order === i + 1))
}
for (const a of landmarks) {
  assert(a.x > a.size / 2 && a.x < W - a.size / 2 && a.y > a.size && a.y < H - 50)
  for (const b of landmarks)
    if (a !== b && a.w === b.w)
      assert(
        Math.abs(a.homeX - b.homeX) > (a.size + b.size) * 0.51 ||
          a.homeY - b.homeY > a.size * 0.89 + 26 ||
          b.homeY - a.homeY > b.size * 0.89 + 26,
        'overlap ' + a.key + ' ' + b.key
      )
}
const profile = { ...fresh(), sound: false, landed: true }
assert(!dragonOpen(profile))
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
p.setDefaultTimeout(5000)
const title = (t) => p.getByTitle(t, { exact: true }).first().click()
const click = (s) => p.locator(s).first().click()
const shots = async (name) => {
  if (process.env.SHOTS) {
    await p.waitForTimeout(230)
    await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  }
}
const key = 'code-islands:personal:v1'
const read = (testing = false) =>
  p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key + (testing ? ':test' : ''))
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url())
})
async function campaign(user) {
  await p.evaluate(
    ([k, u]) => {
      localStorage.setItem(k, JSON.stringify(u))
      localStorage.setItem(k + ':active', 'campaign')
    },
    [key, user]
  )
  await p.reload()
  await p.locator('.start').waitFor()
}
async function solveRandom() {
  const [q, code] = await p.evaluate(() => [
    document.querySelector('.q').textContent,
    document.querySelector('.puzzle-core>pre')?.textContent || '',
  ])
  const t = quests.flatMap((l) => l.tasks).find((t) => t.q === q && (t.code || '') === code)
  assert(t, q)
  await solveOn(p, t)
}
try {
  await p.goto(pathToFileURL('dist/index.html').href)
  await campaign(profile)
  assert.equal(await p.locator('.landscape').evaluate((img) => img.naturalHeight), H)
  assert.equal(await p.locator('.summit').count(), 0)
  await shots('冒险地图')
  await click('.point.here')
  for (const t of quests[0].tasks) await solveOn(p, t)
  await shots('途中剧情')
  const first = await p.locator('.tale-quote').innerText()
  await click('.tale-frame')
  assert.notEqual(await p.locator('.tale-quote').innerText(), first)
  await title('回到地图')
  await title('选择岛屿')
  await click('[role=switch]')
  await title('选择岛屿')
  await p.locator('.world-list button.tile').last().click()
  await title('岛屿全景')
  await shots('岛屿全景')
  const globe = await p.locator('.globe').boundingBox()
  assert(globe.y + globe.height < 768)
  await p.locator('.globe').click({ position: { x: (globe.width * summit.x) / W, y: (globe.height * summit.y) / H } })
  await p.waitForFunction(() => document.querySelector('.world strong').innerText.includes('星辉岛'))
  await shots('北境龙城')
  await click('.summit')
  await shots('龙王现身')
  await click('.celebrate .orange')
  for (let i = 0; i < 15; i++) {
    assert.equal(await p.locator('.duel-scene').getAttribute('data-foe'), String(15 - i))
    assert.equal(await p.locator('.duel-scene').getAttribute('data-phase'), String(Math.floor(i / 5)))
    if (!(i % 5)) await shots('龙王' + i)
    await solveRandom()
  }
  assert((await read(true)).dragon)
  assert(!(await read()).dragon)
  assert(parse(JSON.stringify(await read(true)), true).dragon)
  await p.locator('.tale-frame').waitFor()
  await shots('守灯勇者')
  await click('.celebrate .btn')
  for (const [w, name] of wardens.entries()) {
    await title('群岛路线')
    await p.locator('.grade-tabs').first().locator('button').nth(w).click()
    await click('.grade-tabs:last-child button')
    assert.equal(await p.locator('.celebrate h1').textContent(), name + '现身！')
    await click('.celebrate .orange')
    for (let i = 0; i < 6; i++) await solveRandom()
    assert((await read(true)).medals[w])
    await click('.celebrate .btn')
  }
  const almost = { ...profile, w: 3, stars: Object.fromEntries(itinerary.slice(0, -1).map((l) => [l.id, 3])) }
  await campaign(almost)
  assert.equal(await p.locator('.summit').count(), 0)
  await click('.start')
  for (const t of charts[3].at(-1).tasks) await solveOn(p, t)
  await title('回到地图')
  assert.equal(await p.locator('.summit').count(), 1)
  await shots('龙城解锁')
  await click('.start')
  await click('.celebrate .orange')
  for (let i = 0; i < 15; i++) await solveRandom()
  await click('.celebrate .btn')
  await p.getByText('航海日志', { exact: true }).click()
  await click('.journal .btn')
  assert.equal(await p.locator('.tale-chapters option').count(), 38)
  await p.locator('.tale-chapters select').selectOption('37')
  await shots('剧情回顾')
  await title('关闭')
  await title('关闭')
  await p.reload()
  assert.equal((await read()).dragon, true)
  await campaign({ ...almost, stars: { ...almost.stars, [itinerary.at(-1).id]: 3 }, difficulty: 3 })
  await p.setViewportSize({ width: 360, height: 736 })
  await shots('龙城手机')
  await click('.summit .watcher')
  await click('.celebrate .orange')
  for (let i = 0; i < 24; i++) {
    const duel = p.locator('.duel-scene')
    assert.equal(await duel.getAttribute('data-foe'), String(24 - i))
    assert.equal(await duel.getAttribute('data-hero'), '1')
    assert.equal(await duel.getAttribute('data-phase'), String(Math.floor(i / 8)))
    if (i === 16) await shots('大师龙王')
    await solveRandom()
  }
  assert((await read()).dragon)
  await click('.celebrate .btn')
  await title('岛屿全景')
  await shots('世界手机')
  await title('关闭')
  await title('群岛路线')
  await shots('路线手机')
  await title('关闭')
  assert.deepEqual(errors, [])
  console.log(
    'Four separate islands, 221 buildings, story playback, progression gates, 4 crown fights, all 3 dragon phases, victory and 38 journal chapters passed'
  )
} finally {
  await browser.close()
}
