import { chromium } from 'playwright-core'
import { fileURLToPath, pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'

// Keep generated files inside this copy, even when invoked from another project.
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const browser = await chromium.launch({ channel: 'chrome' })
fs.mkdirSync('output/pdf', { recursive: true })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1320, height: 920 } })
  for (const [mode, title] of [
    ['plan', '教师教案'],
    ['sheet', '学生练习'],
    ['key', '答案讲评'],
  ]) {
    await page.goto(pathToFileURL('dist/教师备课本.html').href)
    await page.reload()
    await page.emulateMedia({ media: 'print' })
    await page.evaluate(
      async ([mode, title]) => {
        const sheets = []
        for (let i = 0; i < 36; i++) {
          document.querySelector('[data-id="' + i + '"]').click()
          document.querySelector('[data-mode="' + mode + '"]').click()
          const sh = document.querySelector('.sheet').cloneNode(true)
          if (i) sh.style.breakBefore = 'page'
          sheets.push(sh)
        }
        document.body.replaceChildren(...sheets)
        document.title = '码力群岛 · ' + title
        await document.fonts.ready
        await Promise.all([...document.images].map((i) => i.decode()))
      },
      [mode, title]
    )
    const stats = await page.evaluate(() =>
      [...document.querySelectorAll('.sheet')].map((sh) => ({
        height: sh.offsetHeight,
        overflow: [...sh.querySelectorAll('*')].filter((n) => n.scrollWidth > n.clientWidth + 3 && n.clientWidth)
          .length,
        text: sh.innerText,
      }))
    )
    for (const [i, s] of stats.entries()) {
      assert(!s.overflow && s.height < 1025, JSON.stringify({ mode, i, s }))
      if (mode === 'sheet') assert(!/教师用页|教师讲评|参考程序|试着找错|离堂题参考/.test(s.text))
      assert(s.text.includes(mode === 'key' ? '四关追问参考' : '离堂小试'))
    }
    const pdf = await page.pdf({
      path: 'output/pdf/' + title + '.pdf',
      preferCSSPageSize: true,
      outline: true,
      tagged: true,
      printBackground: true,
    })
    const pages = pdf.toString('latin1').match(/\/Type \/Page\b/g)?.length
    console.log(title, pages, Math.ceil(pdf.length / 1024) + ' KiB')
    assert.equal(pages, 36)
  }
} finally {
  await browser.close()
}
