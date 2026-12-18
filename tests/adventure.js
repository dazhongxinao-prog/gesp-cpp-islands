import { charts, modes, bossHP } from '../src/expedition.js'
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const page = await browser.newPage({ offline: true, viewport: { width: 1280, height: 760 } })
page.setDefaultTimeout(8000)
const url = pathToFileURL(process.argv[2] || 'dist/index.html').href
const faults = []
page.on('pageerror', (error) => faults.push(error.message))
page.on('request', (r) => {
  if (/^https?:/.test(r.url())) faults.push(r.url())
})
const click = (t) => page.getByText(t, { exact: true }).first().click()
const byTitle = (t) => page.getByTitle(t, { exact: true }).first().click()
const shot = async (n) => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + n + '.png' })
}
const inspect = async (life, enemy) => {
  const health = await page.locator('.duel-scene').evaluate((n) => [+n.dataset.hero, +n.dataset.foe])
  assert.deepEqual(health, [life, enemy])
}
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('code-islands:personal:v1')))
const heroTurn = async (choice, status) => {
  await click(choice)
  const submit = page.getByText('确认答案', { exact: true })
  await submit.evaluate((e) => {
    e.click()
    e.click()
  })
  await page.locator('.arena-effects[data-hit=' + status + ']').waitFor()
  await page.waitForTimeout(465)
  await shot(status === 'no' ? '怪物反击' : '英雄出击')
  await page.waitForTimeout(470)
}
try {
  await page.goto(url)
  await page.locator('.frame.showing.panel-0').waitFor()
  await page.locator('.frame.showing.panel-2').waitFor()
  await page.waitForTimeout(550)
  await shot('开场漫画')
  await click('登岛冒险')
  assert.equal((await saved()).landed, true)
  await page.reload()
  await page.locator('.start').waitFor()
  await byTitle('设置与存档')
  await click('重看开场漫画')
  await click('跳过')
  await page.waitForTimeout(490)
  await shot('迷雾海图')
  const shown = async (n) => assert.equal(await page.locator('.point').count(), n)
  const fog = () =>
    page
      .locator('.fog-layer')
      .first()
      .evaluate((c) => {
        const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
        let sum = 0
        for (let i = 3; i < a.length; i += 4) sum += a[i]
        return sum
      })
  const fill = async (w, arr, difficulty = 0) => {
    const items = charts.slice(0, w).flat().concat(arr)
    await page.evaluate((u) => localStorage.setItem('code-islands:personal:v1', JSON.stringify(u)), {
      ...(await saved()),
      difficulty,
      w,
      stars: Object.fromEntries(items.map((l) => [l.id, 3])),
    })
    await page.reload()
    await page.locator('.start').waitFor()
  }
  const change = async (i) => {
    await byTitle('调整难度')
    await page.locator('.mode-select .mode').nth(i).click()
    assert.equal((await saved()).difficulty, i)
  }
  await shown(1)
  const initial = await fog()
  assert(initial > 0)
  await byTitle('选择岛屿')
  assert.equal(await page.locator('.world-list button.tile:disabled').count(), 3)
  await byTitle('关闭')
  await click('课程海图')
  assert.equal(await page.locator('.catalog button.tile:enabled').count(), 1)
  await page.locator('.filters .btn').last().click()
  assert.equal(await page.locator('.catalog button.tile:enabled').count(), 0)
  await byTitle('返回')
  await change(1)
  await click('开始冒险')
  await inspect(3, 3)
  await page.waitForTimeout(440)
  await shot('答题战斗')
  await click('提示')
  await inspect(3, 3)
  await click('收起提示')
  await heroTurn('键盘', 'no')
  await inspect(2, 3)
  assert.equal((await saved()).miss['0-0'], 1)
  await heroTurn('麦克风', 'no')
  await inspect(1, 3)
  await heroTurn('键盘', 'no')
  await inspect(0, 3)
  assert.equal((await saved()).miss['0-0'], 3)
  await click('补给再战')
  await inspect(3, 3)
  await heroTurn('显示屏', 'ok')
  await inspect(3, 2)
  assert.equal((await saved()).stars[0], 1)
  await click('下一题')
  await inspect(3, 2)
  await byTitle('回到地图')
  await page.reload()
  await click('继续冒险')
  await inspect(3, 2)
  await byTitle('回到地图')
  await shown(1)
  assert.equal(await fog(), initial)
  await fill(0, charts[0].slice(0, 1))
  assert((await fog()) < initial)
  await shown(2)
  const offset = () => page.locator('.fog-viewport').evaluate((el) => [el.scrollLeft, el.scrollTop])
  const before = await offset()
  await page.mouse.move(850, 450)
  await page.mouse.down()
  await page.mouse.move(650, 550, { steps: 8 })
  await page.mouse.up()
  assert.notDeepEqual(before, await offset())
  await byTitle('定位当前关卡')
  await page.waitForTimeout(700)
  assert.deepEqual(before, await offset())
  await fill(0, charts[0].slice(0, 4))
  for (const [i, mode] of modes.entries()) {
    await change(i)
    await page.reload()
    await shown(5)
    assert.equal(await page.locator('.point.secret').count(), 0)
    await page.locator('.point.gate').click()
    await inspect(mode.life, bossHP(i))
    assert.equal(await page.locator('.puzzle .difficulty').textContent(), mode.name)
    assert.equal(await page.getByText('提示', { exact: true }).count(), Number(i < 2))
    if (i === 3) {
      const choice = page.locator('.pairs button:nth-child(even)')
      const expected = ['送入按键', '执行加法', '暂存星星数', '播报成绩']
      for (let j = 0; j < 4; j++) {
        await page.locator('.pairs button:nth-child(odd)').nth(j).click()
        await choice.filter({ hasText: expected[(j + 1) % 4] }).click()
      }
      await click('确认答案')
      await inspect(0, 12)
      await click('重新挑战 BOSS')
      await inspect(1, 12)
      assert.equal((await saved()).stars[180], undefined)
    }
    await byTitle('回到地图')
  }
  await fill(0, charts[0].slice(0, 5))
  await shown(7)
  await page.locator('.objective button').click()
  await page.locator('dialog .tile').click()
  await inspect(4, 3)
  assert.match(await page.locator('.strip h2').innerText(), /海图备份室/)
  await byTitle('回到地图')
  for (let w = 0; w < 4; w++) {
    await fill(
      w,
      charts[w].filter((l) => !l.branch)
    )
    await shown(54)
    assert((await fog()) > 0)
    assert.equal((await saved()).w, w)
    await byTitle('选择岛屿')
    assert.equal(await page.locator('.world-list button.tile:disabled').count(), 3 - w)
    await byTitle('关闭')
    await fill(w, charts[w])
    assert.equal(await fog(), 0)
    if (w < 3) {
      await page.locator('.start').click()
      assert.equal((await saved()).w, w + 1)
      await shown(1)
      assert((await fog()) > 0)
    }
  }
  const original = await saved()
  await click('教师课堂')
  await page.locator('.group').last().locator('.tile').last().click()
  await click('开始抢答')
  await click('揭晓答案')
  assert.equal(await page.locator('.duel-scene').count(), 0)
  assert.deepEqual(await saved(), original)
  assert.deepEqual(faults, [])
  console.log(
    'Comic, replay, both attack directions, input lock, revive, persistence, 4 difficulties, fog, gates, branches, 4 islands with independent fog and classroom isolation passed.'
  )
} finally {
  await browser.close()
}
