import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { solveOn } from './solve.js'
import { charts, rounds } from '../src/expedition.js'
import { fresh } from '../src/store.js'
import { isles, W, H, coasts, trails, road } from '../src/world.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(6200)
const storage = 'code-islands:personal:v1'
const shot = async (name) => {
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
}
const key = (w, n) => charts[w][n].id
async function profile(w, n) {
  const stars = Object.fromEntries(
    charts
      .slice(0, w)
      .flat()
      .concat(charts[w].slice(0, n))
      .map((l) => [l.id, 3])
  )
  await p.evaluate(
    ([k, data]) => localStorage.setItem(k, JSON.stringify(data)),
    [storage, { ...fresh(), w, landed: true, sound: false, stars }]
  )
  await p.reload()
  await p.locator('.point.here').waitFor()
  await p.locator('.landscape').evaluate((el) => el.decode())
}
async function checkMist(w) {
  assert.equal(await p.locator('.landmark.cloudy,.sealed').count(), 0)
  const hidden = await p.evaluate(
    ({ marks, W, H }) => {
      const canvas = document.querySelector('.fog-layer')
      const { width, height } = canvas
      const badges = [...document.querySelectorAll('.landmark')].map((el) => el.dataset.quest)
      let count = 0
      for (const a of marks) {
        if (a.id != null && badges.includes(String(a.id))) continue
        const data = canvas
          .getContext('2d')
          .getImageData(
            Math.floor(((a.x - a.size * 0.5) * width) / W),
            Math.floor(((a.y - a.size * 0.94) * height) / H),
            Math.ceil((a.size * width) / W),
            Math.ceil((a.size * height) / H)
          ).data
        for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) throw Error('Cloud leak at ' + a.id)
        count++
      }
      return count
    },
    { marks: isles[w].map((a) => ({ x: a.homeX, y: a.homeY, id: a.l?.id, size: a.size })), W, H }
  )
  assert(hidden >= 50)
}
try {
  await p.goto(pathToFileURL('dist/index.html').href)
  // Every door and each side of every trail must be on solid ground.
  const coastErrors = await p.evaluate(
    ({ coasts, marks, paths }) => {
      const ctx = document.createElement('canvas').getContext('2d'),
        errors = []
      coasts.forEach((d, w) => {
        const shape = new Path2D(d)
        for (const { key, x, y, size } of marks[w])
          for (const dx of [-0.49, 0, 0.49])
            for (const dy of [-0.09, 0.09])
              if (!ctx.isPointInPath(shape, x + size * dx, y + size * dy)) errors.push(key)
        for (const path of paths[w]) {
          const r = document.createElementNS('http://www.w3.org/2000/svg', 'path')
          r.setAttribute('d', path)
          for (let i = 0; i < r.getTotalLength(); i += 8) {
            const { x, y } = r.getPointAtLength(i)
            for (const a of marks[w]) {
              if (
                Math.abs(a.x - x) < a.size * 0.45 + 24 &&
                y > a.y - a.size * 0.85 - 24 &&
                y < a.y + a.size * 0.09 + 24
              )
                errors.push(['trail inside house', w, a.key])
            }
            if (!ctx.isPointInPath(shape, x, y + 23) || !ctx.isPointInPath(shape, x, y - 23)) errors.push([w, x, y])
          }
        }
      })
      return errors
    },
    {
      coasts,
      marks: isles.map((g) => g.map((a) => ({ key: a.key, x: a.homeX, y: a.homeY, size: a.size }))),
      paths: charts.map((_, w) => trails.filter(([a]) => a.w === w).map(([a, b]) => road(a, b))),
    }
  )
  assert.deepEqual(coastErrors, [])
  for (let w = 0; w < 4; w++) {
    await profile(w, 0)
    assert.equal(await p.locator('.landmark').count(), 1)
    await checkMist(w)
    await p.getByTitle('岛屿全景').click()
    assert.equal(await p.locator('.globe circle').count(), 1)
    assert.equal(await p.locator('.preview-fog').count(), 2)
    assert(
      await p
        .locator('.globe .preview-fog')
        .evaluate((c) => c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data[3] === 255)
    )
    await p.getByTitle('关闭', { exact: true }).click()
  }
  await p.getByTitle('群岛路线').click()
  await p.locator('.grade-tabs button').first().click()
  await p.locator('.jump-zone').first().click()
  const start = await p.locator('[data-quest="' + key(0, 0) + '"]').boundingBox()
  assert(Math.abs(start.x + start.width / 2 - 683) < 45)
  assert.notEqual(await p.locator('.point.here').getAttribute('data-quest'), String(key(0, 0)))
  for (const n of [0, 4, 5, 6]) {
    await profile(0, n)
    const l = charts[0][n]
    await p.locator('[data-quest="' + l.id + '"]').click()
    await p.emulateMedia({ reducedMotion: 'reduce' })
    for (const { t } of rounds(l, 0)) await solveOn(p, t)
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.waitForFunction(() => +document.querySelector('.walker')?.dataset.distance > 25)
    const a = await p.locator('.walker').evaluate((e) => e.style.transform)
    await p.waitForTimeout(290)
    const b = await p.locator('.walker').evaluate((e) => e.style.transform)
    assert.notEqual(a, b)
    await shot('勇者前进' + n)
    if (n === 5) await p.locator('.skip-walk').click()
    await p.locator('.celebrate').waitFor()
    if (n === 0 || n === 4) await p.locator('.tale-frame').waitFor()
    await p.getByTitle('回到地图').click()
    if (!n) {
      await checkMist(0)
      assert.equal(await p.locator('.point.here').getAttribute('data-quest'), String(key(0, 1)))
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'All four coasts, hidden buildings, minimap, 4 walking sequences (branch, bend, boss, first), story and skip passed'
  )
} finally {
  await browser.close()
}
