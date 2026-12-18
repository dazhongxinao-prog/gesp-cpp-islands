import { briefings } from './briefings.js'
// Forward tracing and inverse questions use the exact same C++ program.
export const station = (name, ...lessons) => ({ name, lessons })
export function trail(title, topic, refs, teach, program, input, output, hint, ask, guide) {
  const tags = topic.split('、')
  const [defs, main] = program.includes('@main') ? program.split('@main ') : ['', program]
  const code = (n) => {
    const body = 'int n = ' + n + ';\n' + main
    return defs ? defs + 'int main(){\n  ' + body.replaceAll('\n', '\n  ') + '\n}' : body
  }
  const options = [output[1], output[1] + 1, output[1] - 1, output[1] + 2].map(String)
  const answer = (i) => '当 n = ' + input[i] + ' 时，输出 ' + output[i] + '。' + hint
  const candidates = [input[3], input[0], input[1], input[2]]
  if (new Set(candidates).size !== 4 || output.filter((n) => n === output[3]).length !== 1) throw Error(title)
  return {
    title,
    tags,
    refs,
    teach,
    example: code(input[0]) + '\n// 输出 ' + output[0],
    ask,
    guide,
    tasks: [
      briefings[title] || {
        type: 'pick',
        q: '「' + title + '」这段程序会输出哪个数？',
        code: code(input[1]),
        options,
        hint,
        why: answer(1),
      },
      {
        type: 'fill',
        q: '「' + title + '」现在 n = ' + input[2] + '。写出程序输出的整数。',
        code: code(input[2]),
        answers: [String(output[2])],
        hint,
        why: answer(2),
      },
      {
        type: 'pick',
        q: '「' + title + '」想让程序输出 ' + output[3] + '，应选哪一个初值 n？',
        code: code('/* 待填 */'),
        options: candidates.map(String),
        hint: '试着逐个代入，先排除不可能的初值。' + hint,
        why: '输入与输出依次为 ' + input.map((n, i) => n + ' → ' + output[i]).join('，') + '。' + hint,
      },
    ],
  }
}
