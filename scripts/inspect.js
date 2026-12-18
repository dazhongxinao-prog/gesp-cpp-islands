import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const p = await b.newPage({ viewport: { width: 1280, height: 770 } })
p.on('pageerror', (e) => console.error(e))
p.on('console', (m) => m.type() === 'error' && console.error(m.text()))
const url = pathToFileURL(process.argv[2] || 'dist/index.html').href
p.setDefaultTimeout(3000)
const snap = async (name) => {
  await p.waitForTimeout(350)
  await p.screenshot({ path: '/tmp/gesp-personal-ge' + name + '.png' })
}
const click = (t) => p.getByText(t, { exact: true }).first().click()
for (let x of process.argv.slice(3)) {
  await p.goto(url)
  await p.reload()
  if (x === 'teacher') {
    await click('教师课堂')
    await snap('dir')
    await click('点亮星星屏')
    await snap('proj')
    await click('开始抢答')
    await snap('team')
  } else if (x === 'intro') {
    await click('开始冒险')
    await snap('intro')
    await click('开始挑战')
    await snap('quiz')
    await click('显示屏')
    await click('确认答案')
    await click('下一题')
    await snap('pair')
  } else if (x === 'station') {
    await p.locator('.point').first().click()
    await snap('station')
  } else {
    await click(x)
    await snap(x)
  }
}
await b.close()
