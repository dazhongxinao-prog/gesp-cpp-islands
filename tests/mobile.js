import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const page = await browser.newPage({
  offline: true,
  hasTouch: true,
  isMobile: true,
  reducedMotion: 'reduce',
  viewport: { width: 360, height: 736 },
})
page.setDefaultTimeout(4500)
const errs = []
page.on('pageerror', (e) => errs.push(e.message))
const url = pathToFileURL(process.argv[2] || 'dist/index.html').href
const click = (t) => page.getByText(t, { exact: true }).first().click()
const home = () => page.getByTitle('回到地图').first().click()
const back = () => page.getByTitle('返回').first().click()
const dismiss = () => page.locator('dialog').getByTitle('关闭').click()
let name
async function inspect(n, shot = true) {
  name = n
  await page.waitForTimeout(110)
  const width = page.viewportSize().width
  const overflows = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        '.screen,.board,.puzzle-core,.duel-scene,.prologue,.book,.paper,.content,.top,.lower,.strip,.work-grid,.row.options,.ide,.catalog,.pairs,.a12,.lab34,.slots,.task,.world-list .tile,.pet-desc'
      ),
    ]
      .filter((x) => x.scrollWidth > x.clientWidth + 3)
      .map((x) => x.className + ' ' + x.scrollWidth + ' > ' + x.clientWidth)
  )
  if (overflows.length) errs.push([width, n, ...overflows])
  if (shot && process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + n + '-' + width + '.png' })
}
try {
  await page.goto(url)
  await inspect('prologue')
  await click('跳过')
  for (const [width, height] of [
    [360, 736],
    [390, 844],
    [768, 1024],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.reload()
    await inspect('home')
    await page.getByTitle('选择岛屿').click()
    await inspect('islands')
    assert(await page.locator('.world-list .tile').last().isDisabled())
    await dismiss()
    await page.getByTitle('调整难度').click()
    await inspect('difficulty')
    await page.locator('dialog .mode-0').click()
    await page.locator('nav button').first().click()
    await inspect('list')
    await click('点亮星星屏')
    await inspect('learn')
    await click('动手实验室')
    await inspect('lab')
    await dismiss()
    await click('看讲解')
    await click('继续战斗')
    await inspect('quiz')
    await home()
    await click('代码工坊')
    await inspect('code')
    await home()
    await click('航线解谜')
    await inspect('sea')
    await home()
    await click('宝藏图鉴')
    await inspect('pet')
    await dismiss()
    await click('教师课堂')
    await inspect('teacher')
    await page.locator('.filters .btn').nth(3).click()
    await click('指针与地址')
    await inspect('project')
    await click('开始抢答')
    await inspect('game')
    await home()
    await page.getByTitle('设置与存档').click()
    await inspect('settings')
    await dismiss()
    await page.getByTitle('缩小地图').click()
    await page.getByTitle('放大地图').click()
    await page.locator('.point.here').click()
    await inspect('entry')
    await home()
  }
  console.log('4 mobile and tablet sizes', errs)
  assert.deepEqual(errs, [])
} catch (e) {
  console.log(
    name,
    e,
    errs,
    await page
      .locator('body')
      .innerText()
      .then((s) => s.slice(-280))
  )
  process.exitCode = 1
} finally {
  await browser.close()
}
