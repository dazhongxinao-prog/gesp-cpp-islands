import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const js = await build({
  bundle: true,
  entryPoints: ['scripts/paint.jsx'],
  write: false,
  jsx: 'automatic',
  jsxImportSource: 'preact',
})
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ offline: true })
  page.on('console', (msg) => console.log(msg.text()))
  page.on('pageerror', console.error)
  await page.addScriptTag({ content: js.outputFiles[0].text })
  for (let w = 0; w < 4; w++) {
    const pages = await page.evaluate((w) => window.paint(w), w)
    for (const [key, data] of Object.entries(pages)) {
      if (!data.startsWith('data:image/webp;base64,')) throw Error(key)
      const file = Buffer.from(data.split(',')[1], 'base64')
      fs.writeFileSync('src/assets/' + key + '.webp', file)
      console.log(key, Math.round(file.length / 1024) + ' KiB')
    }
  }
} finally {
  await browser.close()
}
