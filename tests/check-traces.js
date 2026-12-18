import { quests as lessons } from '../src/expedition.js'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
// Only the bundled authored snippets are compiled, never student code or imported saves.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-traces-'))
const data = []
const wrap = (cpp) =>
  cpp.includes('int main()') ? cpp.replace('int main()', 'void run()') : 'void run(){\n' + cpp + '\n}'
for (const l of lessons.filter(
  (l) => l.difficulty && !l.boss && l.tasks[2].type === 'pick' && l.tasks[2].q.includes('初值')
)) {
  const [easy, hard, reverse] = l.tasks
  const [sample, result] = l.example.split('\n// 输出 ')
  data.push({ label: l.title + ' 示例', cpp: sample, expected: result })
  if (easy.code && easy.type === 'pick' && easy.q.includes('输出哪个数'))
    data.push({ label: l.title + ' 正推', cpp: easy.code, expected: easy.options[0] })
  data.push({ label: l.title + ' 填空', cpp: hard.code, expected: hard.answers[0] })
  const target = reverse.q.match(/输出 (-?\d+)/)[1]
  reverse.options.forEach((n, i) =>
    data.push({
      label: l.title + ' 初值 ' + n,
      cpp: reverse.code.replace('/* 待填 */', n),
      expected: target,
      inverse: i > 0,
    })
  )
}
try {
  const src = [
    '#include <iostream>',
    '#include <string>',
    '#include <algorithm>',
    '#include <cmath>',
    'using namespace std;',
    ...data.map(({ cpp }, i) => 'namespace trace' + i + '{\n' + wrap(cpp) + '\n}'),
    'int main(){',
    ...data.map((_, i) => 'trace' + i + '::run(); cout<<endl;'),
    '}',
  ].join('\n')
  const bin = path.join(dir, 'run')
  const build = spawnSync('clang++', ['-std=c++11', '-pedantic-errors', '-x', 'c++', '-', '-o', bin], {
    input: src,
    encoding: 'utf8',
  })
  assert.equal(build.status, 0, build.stderr)
  const exec = spawnSync(bin, [], { encoding: 'utf8', timeout: 4000 })
  assert.equal(exec.status, 0)
  const rows = exec.stdout.trim().split('\n')
  assert.equal(rows.length, data.length)
  const wrong = []
  data.forEach(({ label, expected, inverse }, i) => {
    if ((rows[i] === expected) === !!inverse) wrong.push([label, rows[i], expected])
  })
  assert.deepEqual(wrong, [])
  console.log(rows.length, 'C++11 trace results checked, including all inverse choices')
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}
