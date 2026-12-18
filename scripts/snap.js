import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e))
page.on('console', (m) => m.type() === 'error' && console.error(m.text()))
await page.goto(pathToFileURL(process.argv[2] || 'dist/index.html').href)
for (const [width, height] of [
  [1366, 768],
  [390, 844],
  [1024, 768],
]) {
  await page.setViewportSize({ width, height })
  await page.reload()
  await page.waitForTimeout(700)
  await page.screenshot({ path: '/tmp/gesp-personal-island' + width + '.png' })
}
await browser.close()
