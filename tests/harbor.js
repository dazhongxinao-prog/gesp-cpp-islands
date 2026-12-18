import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { solveOn } from './solve.js'
import { charts, rounds } from '../src/expedition.js'
import { coins, equip, owns } from '../src/economy.js'
import { byId } from '../src/world.js'
import { parse, fresh } from '../src/store.js'

const legacy = { ...fresh(), paid: undefined, skin: undefined, unlocked: undefined }
assert.deepEqual(parse(JSON.stringify(legacy)), fresh())
const u = fresh()
const purchase = (key) => Object.assign(u, equip(u, key))
purchase('skin-4')
assert.equal(u.skin, 0)
purchase('pet-2')
purchase('pet-2')
purchase('skin-1')
purchase('skin-1')
assert.equal(u.pet, null)
assert.equal(coins(u), 50)
assert(owns(u, 2))
assert.deepEqual(parse(JSON.stringify(u)), u)
u.stars[0] = 3
u.stars[180] = 3
assert.equal(coins(u), 95)
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true, reducedMotion: 'reduce' })
p.setDefaultTimeout(5000)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
const title = (t) => p.getByTitle(t, { exact: true }).click()
const click = (t) => p.getByText(t, { exact: true }).first().click()
const btn = (s) => p.locator(s).first().click()
const save = (testing = false) =>
  p.evaluate((test) => JSON.parse(localStorage.getItem('code-islands:personal:v1' + (test ? ':test' : ''))), testing)
const toggle = async () => {
  await title('设置与存档')
  await btn('[role=switch]')
  await p.locator('.start').waitFor()
}
try {
  await p.goto(pathToFileURL('dist/index.html').href)
  await click('跳过')
  await title('海港商店')
  await btn('[data-item=skin-4]')
  assert(await p.locator('.caption button').isDisabled())
  await btn('[data-item=skin-1]')
  await btn('.caption button')
  await click('宠物伙伴')
  assert.equal(await p.locator('.item').count(), 24)
  await btn('[data-item=pet-2]')
  await btn('.caption button')
  await title('关闭')
  await p.reload()
  assert.equal((await save()).skin, 1)
  assert.equal((await save()).pet, 2)
  assert.equal(coins(await save()), 50)
  await btn('.start')
  await btn('.companion')
  await p.locator('.pet-help').waitFor()
  await click('继续答题')
  await btn('.companion')
  await click('继续答题')
  await solveOn(p, charts[0][0].tasks[0])
  assert(await p.locator('.companion').isDisabled())
  await title('回到地图')
  const normal = await save()
  assert.equal(coins(normal), 55)
  await toggle()
  for (let w = 0; w < 4; w++) {
    await title('选择岛屿')
    await p.locator('.world-list button.tile').nth(w).click()
    assert.equal(await p.locator('.point').count(), 54)
    assert.equal(await p.locator('.landmark').count(), w === 3 ? 56 : 55)
    assert.equal(await p.locator('.landscape').count(), 1)
    assert.equal(await p.locator('.fog-layer').count(), 1)
    // Geography differs by island. Check the order and hit boxes in actual
    // painting coordinates instead of enforcing alternating horizontal rows.
    for (const zoom of ['缩小地图', '放大地图']) {
      await title(zoom)
      const nodes = await p.locator('.point').evaluateAll((els) => {
        const image = document.querySelector('.landscape'),
          box = image.getBoundingClientRect()
        const scale = box.width / image.naturalWidth
        return els.map((el) => {
          const b = el.getBoundingClientRect()
          return {
            id: +el.dataset.quest,
            order: +el.dataset.order,
            x: (b.x + b.width * 0.5 - box.x) / scale,
            y: (b.y + b.height * 0.94 - box.y) / scale,
          }
        })
      })
      assert.deepEqual(
        nodes.map((a) => a.order),
        charts[w].map((l) => l.order)
      )
      for (const { id, x, y } of nodes) {
        const a = byId[id]
        assert(Math.hypot(a.homeX - x, a.homeY - y) < 1, 'Detached house ' + id)
      }
    }
    await title('群岛路线')
    assert.equal(await p.locator('.zone-line button:enabled:not(.jump-zone)').count(), 54)
    await title('关闭')
  }
  await title('群岛路线')
  await p.locator('.jump-zone').nth(1).click()
  await click('试玩第 141 关')
  await title('回到地图')
  await title('调整难度')
  await btn('.mode-3')
  await title('群岛路线')
  await p.locator('.zone-line .red').last().click()
  const boss = charts[3].at(-2)
  for (const [i, { t }] of rounds(boss, 3).entries()) {
    assert.equal(await p.locator('.duel-scene').getAttribute('data-foe'), String(12 - i))
    if (i < 2) {
      await btn('.companion')
      await click('继续答题')
    } else assert(await p.locator('.companion').isDisabled())
    await solveOn(p, t)
  }
  assert.equal((await save(true)).stars[boss.id], 3)
  await btn('.celebrate .btn')
  await title('海港商店')
  await click('宠物伙伴')
  await btn('[data-item=pet-6]')
  await btn('.caption button')
  await title('关闭')
  await p.reload()
  await p.locator('.pet-pilot').waitFor()
  assert.equal((await save(true)).pet, 6)
  await click('退出测试')
  assert.deepEqual(await save(), normal)
  assert.equal(await p.locator('.point').count(), 1)
  await toggle()
  assert.equal((await save(true)).pet, 6)
  assert.equal((await save(true)).w, 3)
  await toggle()
  assert.deepEqual(await save(), normal)
  assert.deepEqual(errors, [])
  console.log(
    'Shop and balance, equipment, pet help quotas, test isolation, all 216 unlocked, 12-hit gate boss passed'
  )
} finally {
  await browser.close()
}
