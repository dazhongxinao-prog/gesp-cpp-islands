import { problems, compare } from '../src/problems.js'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import os from 'node:os'
// Compile only the bundled reference programs in a throwaway directory.
const dir = fs.mkdtempSync(os.tmpdir() + '/island-cpp-')
let total = 0
try {
  for (const [id, p] of problems.entries()) {
    fs.writeFileSync(dir + '/test.cpp', p.solution)
    execFileSync('clang++', ['-std=c++11', '-pedantic-errors', 'test.cpp', '-o', 'test'], { cwd: dir })
    for (const [input, expected] of p.tests) {
      const s = execFileSync('./test', [], { cwd: dir, input, encoding: 'utf8', timeout: 10000 })
      if (!compare(s, expected)) throw Error(JSON.stringify({ id, input, expected, s }))
      total++
    }
  }
  console.log(total + ' cases passed')
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}
