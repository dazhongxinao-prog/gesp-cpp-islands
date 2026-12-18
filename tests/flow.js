import { solveOn } from './solve.js'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
import { quests as lessons, itinerary, rounds } from '../src/expedition.js'
import { routes } from '../src/navigation.js'
import { problems } from '../src/problems.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const url = pathToFileURL(process.argv[2] || 'dist/index.html').href
const ctx = await browser.newContext({
  offline: true,
  reducedMotion: 'reduce',
  viewport: { width: 1366, height: 768 },
})
const p = await ctx.newPage(),
  errors = []
p.on('pageerror', (e) => errors.push(e.stack))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
p.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url())
})
p.setDefaultTimeout(4500)
const load = () => p.goto(url)
const txt = (t) => p.getByText(t, { exact: true }).first()
const click = (t) => txt(t).click()
const button = (t) => p.getByRole('button', { name: t, exact: true }).first().click()
const stored = () => p.evaluate(() => JSON.parse(localStorage.getItem('code-islands:personal:v1')))
const shot = async (name) => {
  if (process.env.SHOTS) {
    await p.waitForTimeout(250)
    await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  }
}
const solve = (t) => solveOn(p, t)
try {
  await load()
  await click('下一幕')
  await click('下一幕')
  await shot('开场漫画')
  await click('登岛冒险')
  assert.equal(await p.locator('.point').count(), 1)
  await p.locator('.point').first().waitFor()
  await shot('冒险地图')
  await button('关闭音效')
  await click('开始冒险')
  await click('动手实验室')
  await p.locator('.lab').waitFor()
  await shot('动手实验室')
  for (let i = 0; i < 12; i++)
    await p
      .locator('.a12-circuit button')
      .nth(i % 4)
      .click()
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('code-islands:personal:v1')).labs[0])
  await button('关闭')
  await click('看讲解')
  await click('继续战斗')
  await click('键盘')
  await click('确认答案')
  await p.locator('.retry').waitFor()
  assert.equal((await stored()).miss['0-0'], 1)
  await solve(lessons[0].tasks[0])
  await button('回到地图')
  await p.locator('nav button').nth(4).click()
  await p.locator('.journal .tile').last().click()
  await solve(lessons[0].tasks[0])
  await button('关闭')
  assert.equal(Object.keys((await stored()).miss).length, 0)
  await p.reload()
  await click('继续冒险')
  for (const [i, l] of itinerary.entries()) {
    if (i) {
      if (i % 54 === 0) {
        await p.locator('.celebrate .btn.orange').last().click()
        await p.locator('.start').waitFor()
        assert.equal((await stored()).w, l.w)
        assert.equal(await p.locator('.point').count(), 1)
        await click('开始冒险')
      } else if (l.branch) {
        await p.locator('.fork').click()
      } else await p.locator('.celebrate .btn.orange').last().click()
    }
    for (const [j, { t }] of rounds(l, 0).entries()) if (i || j) await solve(t)
    assert.equal((await stored()).stars[l.id], 3)
    if (i % 54 === 53) console.log('Island ' + (l.w + 1) + ' passed all 45 main encounters and 9 branches')
  }
  await button('回到地图')
  assert.equal(
    Object.values((await stored()).stars).reduce((a, b) => a + b),
    648
  )
  await click('宝藏图鉴')
  await click('设为领航员')
  await p.locator('.pet-pilot').waitFor()
  await p.locator('.objective button').last().click()
  await click('迎战！')
  for (let i = 0; i < 6; i++) {
    let q = await p.locator('.q').textContent()
    let task
    const c = await p.locator('.puzzle-core>pre').allTextContents()
    task = lessons.flatMap((l) => l.tasks).find((t) => t.q === q && (t.code || '') === (c[0] || ''))
    await solve(task)
  }
  await txt('击败天穹魔瞳，赢得皇冠！').waitFor()
  assert.equal((await stored()).medals[3], true)
  await button('回到地图')
  const before = await stored()
  await click('教师课堂')
  await p.getByPlaceholder('搜索所有等级，如 指针').fill('指针')
  await click('指针与地址')
  await click('参考思路')
  await shot('课堂投屏')
  await click('开始抢答')
  await click('倒计时')
  await button('珊瑚队加分')
  await click('揭晓答案')
  await click('下一题')
  assert.deepEqual(await stored(), before)
  await button('回到地图')
  await click('航线解谜')
  for (const [i, [a, b]] of routes.entries()) {
    if (i === 0) await p.locator('.chooser').selectOption('0')
    await p.locator('.sailing').waitFor()
    const send = async (s) => {
      for (const c of s) await p.getByTitle({ L: '左', R: '右', U: '上', D: '下' }[c], { exact: true }).click()
    }
    await send(a)
    if (typeof b === 'string') {
      await p.locator('.orders .stretch button').last().click()
      await send(b)
    }
    if (b === 3) await click('3 次')
    await click('航速 ×1')
    if ([0, 7, 13, 21].includes(i)) await click('用 C++ 驾驶')
    if (i === 7) await shot('航线编程')
    await click('起航')
    await txt('顺利靠岸！').waitFor({ timeout: 15000 })
    if (i !== 23) await click('下一条航线')
  }
  assert.equal(Object.keys((await stored()).ships).length, 24)
  console.log('24 navigation missions completed')
  await click('回到地图')
  await click('代码工坊')
  for (const i of [0, 6, 12, 18, 23]) {
    await p.locator('.chooser').selectOption(String(i))
    await p.locator('.cm-content').click()
    await p.keyboard.press(process.platform === 'darwin' ? 'Meta+a' : 'Control+a')
    await p.keyboard.insertText(problems[i].solution)
    await click('提交测试')
    await p.getByText('全部通过！', { exact: false }).waitFor({ timeout: 15000 })
    assert.equal((await stored()).codes[i], true)
    if (i === 18) await shot('代码工坊')
  }
  await button('回到地图')
  await button('设置与存档')
  const [dl] = await Promise.all([p.waitForEvent('download'), click('导出存档')])
  const data = fs.readFileSync(await dl.path(), 'utf8')
  assert.deepEqual(JSON.parse(data), await stored())
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(data) })
  await click('确认替换')
  assert.deepEqual(await stored(), JSON.parse(data))
  assert.deepEqual(errors, [])
  console.log('Boss, portable save, classroom isolation and WASM passed offline in Chrome')
} catch (e) {
  console.error(
    e,
    errors,
    await p
      .locator('body')
      .innerText()
      .then((x) => x.slice(-1100))
  )
  await p.screenshot({ path: '/tmp/gesp-personal-island-failure.png' })
  process.exitCode = 1
} finally {
  await browser.close()
}
