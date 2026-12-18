import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { charts } from '../src/expedition.js'
import { raceRiddle } from '../src/riddles.js'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await b.newPage({ offline: true, viewport: { width: 1366, height: 768 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(6000)
const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
const text = (t) => p.getByText(t, { exact: true }).first()
const shot = async (name) => {
  await p.waitForTimeout(480)
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
}
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('code-islands:personal:v1')))
try {
  await p.addInitScript(() => {
    Math.random = () => 0.34
  })
  await p.goto(pathToFileURL('dist/index.html').href)
  await click('跳过')
  await click('关闭音效')
  await click('快艇竞速')
  await click('开始比赛')
  await shot('快艇竞速')
  for (let i = 0; i < 10; i++) {
    const t = raceRiddle(0, i, () => 0.34)
    await click(t.answers[0])
    await click('加速过门')
    await text('完美通过！').waitFor()
    await click(i === 9 ? '到达终点' : '下一道水门')
  }
  assert.equal((await saved()).records['0-0'], 10)
  await click('6 秒')
  await click('四级')
  await click('再来一局')
  await p.keyboard.press('ArrowLeft')
  assert.match(await p.locator('.lane.aimed').getAttribute('aria-label'), /航道 1/)
  await click('暂停')
  await text('歇一会儿').waitFor()
  await click('继续航行')
  await p.setViewportSize({ width: 375, height: 812 })
  await shot('竞速竖屏')
  await text('下一道水门').waitFor({ timeout: 9500 })
  await click('回到地图')
  await p.setViewportSize({ width: 1280, height: 800 })
  await p.evaluate((u) => localStorage.setItem('code-islands:personal:v1', JSON.stringify(u)), {
    ...(await saved()),
    stars: Object.fromEntries(
      charts
        .slice(0, 2)
        .flat()
        .map((l) => [l.id, 3])
    ),
  })
  await p.reload()
  await p.locator('.world').click()
  await text('三级 · 霜晶岛').click()
  await p.locator('.start').click()
  await click('动手实验室')
  for (const i of [8, 4, 1]) await click('位权 ' + i)
  await p.locator('.l34-win').waitFor()
  await shot('进制灯塔')
  assert((await saved()).labs[48])
  await click('关闭')
  await click('回到地图')
  await click('航海日志')
  const [file] = await Promise.all([p.waitForEvent('download'), click('导出给老师')])
  const report = JSON.parse(fs.readFileSync(await file.path(), 'utf8'))
  assert.deepEqual(report.drafts, {})
  await click('关闭')
  await click('教师课堂')
  await click('班级学情')
  const reports = [
    { ...report, name: '蓝鲸', miss: { '0-1': 1, '74-2': 1 } },
    { ...report, name: '鱼仔', miss: { '0-1': 2 } },
  ]
  const buffers = reports.map((x, i) => ({
    name: i + '.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(x)),
  }))
  await p.locator('input[type=file]').setInputFiles(buffers)
  await text('已汇总 2 份存档').waitFor()
  await shot('模拟班级学情')
  await click('投屏讲解 点亮星星屏')
  await p.locator('.project').waitFor()
  await click('返回')
  await text('已汇总 2 份存档').waitFor()
  assert.deepEqual(errors, [])
  console.log('Arcade perfect run, timer, lab 48, import, class reports & projection passed')
} catch (e) {
  console.error(e, errors, (await p.locator('body').innerText()).slice(-700))
  process.exitCode = 1
} finally {
  await b.close()
}
