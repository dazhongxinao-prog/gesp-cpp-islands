import { build } from 'esbuild'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

// Keep generated files inside this copy, even when invoked from another project.
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const dev = process.argv.includes('--dev')
const dist = dev ? 'preview' : 'dist'
fs.mkdirSync(dist, { recursive: true })
const config = {
  bundle: true,
  minify: !dev,
  charset: 'utf8',
  target: ['es2020'],
  write: false,
  platform: 'browser',
  format: 'iife',
  jsx: 'automatic',
  jsxImportSource: 'preact',
  loader: { '.webp': 'dataurl', '.mp3': 'dataurl' },
  legalComments: 'inline',
  metafile: true,
}
const [js, css] = await Promise.all(
  ['src/main.jsx', 'src/style.css'].map((entry) => build({ ...config, entryPoints: [entry] }))
)
const names = [
  ...new Set(
    Object.keys(js.metafile.inputs)
      .filter((n) => n.startsWith('node_modules/'))
      .map((n) =>
        n
          .split('/')
          .slice(1, n.startsWith('node_modules/@') ? 3 : 2)
          .join('/')
      )
  ),
]
const notices =
  fs.readFileSync('LICENSE', 'utf8') +
  '\nThird-party notices\n\n' +
  names
    .sort()
    .map((n) => {
      const path = 'node_modules/' + n
      const license = fs.readdirSync(path).find((name) => /^licen[cs]e(\.md|\.txt)?$/i.test(name))
      if (!license) throw Error('No license file for ' + n)
      return n + '\n' + fs.readFileSync(path + '/' + license, 'utf8')
    })
    .join('\n\n') + '\n\nKenney Interface Sounds · CC0 1.0 · https://kenney.nl/assets/interface-sounds\n'
const contents = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const page = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#14bccc"><title>码力群岛 · 自用版 · GESP C++ 航海冒险</title>
<style>${css.outputFiles[0].text}</style></head><body><div id="app"></div>
<script>${contents}</script>
<script type="text/plain" id="licenses">${notices.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
const out = dist + '/index.html'
fs.writeFileSync(out, page)
console.log(out, (fs.statSync(out).size / 1048576).toFixed(2) + ' MiB')
