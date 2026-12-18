// The UI shuffles the three lanes. Sampling is bounded even with a constant RNG.
export function raceRiddle(w, stage, random = Math.random) {
  const roll = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1))
  const pick = (a) => a[roll(0, a.length - 1)]
  const draw = (n, lo = 1, hi = 9) => {
    const pool = Array.from({ length: hi - lo + 1 }, (_, i) => i + lo)
    return Array.from({ length: n }, () => pool.splice(roll(0, pool.length - 1), 1)[0])
  }
  const ask = (q, code, values, why) => {
    const [v] = values
    const options = typeof v === 'number' ? [...values, v + 1, v - 1, v + 2] : values
    return { q, code, answers: [...new Set(options.map(String))].slice(0, 3), why }
  }
  const chr = String.fromCharCode
  const bin = (x) => x.toString(2).padStart(4, '0')
  if (w === 0) {
    switch (stage) {
      case 0: {
        const a = roll(1, 6),
          b = roll(2, 5),
          c = roll(2, 4)
        return ask(
          '补给单一共几颗星？',
          `${a} + ${b} * ${c}`,
          [a + b * c, (a + b) * c, a + b + c],
          `先做乘法得 ${b * c}，再加 ${a}。`
        )
      }
      case 1:
      case 2: {
        const d = roll(3, 7),
          b = roll(2, 5),
          r = roll(0, d - 1),
          a = b * d + r
        return ask(
          stage === 1 ? '取余后剩几颗星？' : '整数相除，商是多少？',
          `${a} ${stage === 1 ? '%' : '/'} ${d}`,
          stage === 1 ? [r, b, d] : [b, r, b + 1],
          `${a} = ${b} × ${d} + ${r}，商是 ${b}，余数是 ${r}。`
        )
      }
      case 3: {
        const x = roll(2, 9),
          k = roll(2, 5)
        return ask(
          '更新后 x 是几？',
          `int x=${x}; x+=${k}; --x;`,
          [x + k - 1, x + k, x + 1],
          `先加 ${k} 得 ${x + k}，再减一。`
        )
      }
      case 4: {
        const x = roll(2, 8),
          y = x + roll(-1, 1),
          [a, b, c] = draw(3)
        return ask(
          '屏幕显示几？',
          `cout << (${x} >= ${y} ? ${a} : ${b});`,
          [x >= y ? a : b, x >= y ? b : a, c],
          `条件为${x >= y ? '真，选问号后的' : '假，选冒号后的'} ${x >= y ? a : b}。`
        )
      }
      case 5: {
        const x = roll(1, 7),
          d = x + roll(0, 1),
          k = roll(2, 5)
        return ask(
          '闸门检查后 s 是几？',
          `int s=${x}; if(s<${d}) s+=${k};`,
          [x < d ? x + k : x, x < d ? x : x + k, x + 1],
          `${x} < ${d} 为${x < d ? '真，给 s 加 ' + k : '假，跳过加法'}。`
        )
      }
      case 6: {
        const n = roll(2, 9)
        return ask(
          '一共输出几个星号？',
          `for(int i=0;i<${n};i++) cout<<"*";`,
          [n, n + 1, n - 1],
          `i 从 0 到 ${n - 1}，每轮一颗星。`
        )
      }
      case 7: {
        const [x, y] = draw(2)
        return ask(
          '屏幕显示什么？',
          `cout << ${x} << ${y};`,
          ['' + x + y, '' + y + x, x + y],
          `两次输出紧挨着，先显示 ${x}，再显示 ${y}。`
        )
      }
      case 8: {
        const x = roll(1, 4),
          d = roll(6, 9)
        let y = x
        while (y < d) y += 2
        return ask(
          '循环停下时 n 是几？',
          `int n=${x}; while(n<${d}) n+=2;`,
          [y, y - 2, y + 1],
          `每轮加 2。${y - 2} 还小于 ${d}，加到 ${y} 就停。`
        )
      }
      case 9: {
        const i = roll(2, 7),
          d = i + pick([-1, 0, 2])
        const y = Math.max(i + 1, d)
        return ask(
          '循环停下时 i 是几？',
          `int i=${i}; do{++i;}while(i<${d});`,
          [y, i, y + 1],
          `先加一到 ${i + 1} 才检查条件，${i + 1 < d ? '还要再加一次' : '这时就停'}。`
        )
      }
    }
  }
  if (w === 1) {
    switch (stage) {
      case 0: {
        const base = pick([65, 97, 48]),
          d = roll(0, 8),
          x = base + d
        return ask(
          '这个字符的 ASCII 码是几？',
          `int('${chr(x)}')`,
          [x, x + 1, x - 1],
          `'${chr(base)}' 的编码是 ${base}，向后数 ${d} 格就到 '${chr(x)}'。`
        )
      }
      case 1: {
        const x = roll(0, 20) + 65,
          d = roll(1, 4),
          y = x + d
        return ask(
          '发报机显示哪个字母？',
          `cout << char('${chr(x)}' + ${d});`,
          [chr(y), chr(y - 1), chr(y + 1)],
          `从大写 ${chr(x)} 向后移动 ${d} 格，得到 ${chr(y)}。`
        )
      }
      case 2: {
        const t = roll(1, 9),
          x = 2 * t + 1
        return ask(
          '默认输出是什么？',
          `double x=${x}/2; cout<<x;`,
          [t, t + 0.5, t + 1],
          '先做整数除法，丢掉小数部分。存进 double 也补不回来。'
        )
      }
      case 3: {
        const n = roll(2, 8),
          a = roll(n * n + 1, (n + 1) * (n + 1) - 1)
        return ask(
          '开方再转整数，得到几？',
          `int(sqrt(${a}))`,
          [n, n + 1, n - 1],
          `${n}² < ${a} < ${n + 1}²，正数去掉小数部分得 ${n}。`
        )
      }
      case 4: {
        const x = roll(2, 8),
          y = roll(1, 6)
        return ask(
          '两地温差是多少度？',
          `abs(-${x} - ${y})`,
          [x + y, -x - y, Math.abs(x - y)],
          `括号里是 −${x + y}，取绝对值得 ${x + y}。`
        )
      }
      case 5: {
        const [a, b, c] = draw(3),
          x = Math.max(b, c),
          y = Math.min(a, x)
        return ask(
          '两次选数，最终得到几？',
          `min(${a}, max(${b}, ${c}))`,
          [y, a, b, c],
          `内层先选较大的 ${x}，外层再选 ${a} 和 ${x} 中较小的。`
        )
      }
      case 6: {
        const x = roll(9, 39),
          d = roll(3, 7),
          y = x % d
        return ask(
          `rand() 返回 ${x}，得几？`,
          `rand() % ${d} + 1`,
          [y + 1, y, y + 2],
          `${x} 除以 ${d} 余 ${y}，然后再加一。`
        )
      }
      case 7: {
        const k = roll(2, 5),
          total = (k * (k + 1)) / 2
        return ask(
          'i、j 为整数，内层共循环几次？',
          `for(i=1;i<${k + 1};i++)for(j=0;j<i;j++);`,
          [total, k * k, k],
          `每轮内层执行 i 次，${Array.from({ length: k }, (_, i) => i + 1).join(' + ')} = ${total}。`
        )
      }
      case 8: {
        const a = roll(1, 9),
          b = 2 * a + 1
        return ask(
          '先转换再除，得到多少？',
          `double(${b}) / 2`,
          [a + 0.5, a, a + 1],
          `先把 ${b} 转成浮点数，除以 2 能保留半颗。`
        )
      }
      case 9: {
        const lo = roll(1, 5),
          hi = lo + 3,
          a = lo + roll(0, 3)
        const enter = a > lo && a < hi
        return ask(
          '两层判断后 n 是几？',
          `int n=${a};if(n>${lo})if(n<${hi})n+=2;`,
          [enter ? a + 2 : a, a + 1, enter ? a : a + 2],
          `n 要同时大于 ${lo} 且小于 ${hi}。本次${enter ? '两个条件都满足，加 2' : '没能通过两道门，保持原值'}。`
        )
      }
    }
  }
  if (w === 2) {
    switch (stage) {
      case 0: {
        const n = roll(5, 15),
          a = bin(n)
        return ask(
          '二进制灯号等于十进制几？',
          a,
          [n, n ^ 1, n ^ 2],
          `亮灯的位权相加，${[8, 4, 2, 1].filter((i) => n & i).join(' + ')} = ${n}。`
        )
      }
      case 1: {
        const a = roll(1, 4),
          b = roll(0, 7)
        return ask(
          '默认输出的十进制数是几？',
          `cout << 0${a}${b};`,
          [a * 8 + b, 10 * a + b, 16 * a + b],
          `源代码里前导 0 表示八进制，${a} × 8 + ${b} = ${a * 8 + b}。`
        )
      }
      case 2: {
        const a = roll(1, 4),
          b = roll(10, 15),
          c = chr(55 + b)
        return ask(
          '十六进制密钥等于十进制几？',
          `0x${a}${c}`,
          [a * 16 + b, 10 * a + b, 16 * a + b + 1],
          `${c} 代表 ${b}，${a} × 16 + ${b} = ${a * 16 + b}。`
        )
      }
      case 3: {
        const n = roll(8, 15)
        return ask(
          '这串四位补码表示十进制几？',
          bin(n),
          [n - 16, n, 15 - n],
          `最高位为 1，按无符号读作 ${n}，再减 16 得 ${n - 16}。`
        )
      }
      case 4: {
        const [a, b] = draw(2, 2, 9),
          op = pick(['&', '|', '^'])
        const rule = { '&': '两位都亮才亮', '|': '有一位亮就亮', '^': '两位不同才亮' }[op]
        const x = { '&': a & b, '|': a | b, '^': a ^ b }[op]
        return ask(
          '位运算结果是十进制几？',
          `${a} ${op} ${b}`,
          [x, a | b, a & b, a ^ b, a, b],
          `${rule}。${bin(a)} ${op} ${bin(b)} = ${bin(x)}，也就是 ${x}。`
        )
      }
      case 5: {
        const a = roll(3, 12),
          k = roll(1, 2),
          left = roll(0, 1)
        const x = left ? a << k : a >> k
        return ask(
          '移位后是十进制几？',
          `${a}u ${left ? '<<' : '>>'} ${k}`,
          [x, a, left ? a >> k : a << k],
          `这里${left ? '左移' : '右移'} ${k} 位，相当于${left ? '乘以' : '整除'} ${1 << k}。`
        )
      }
      case 6: {
        const x = roll(1, 14)
        return ask(
          '只留低四位，十进制几？',
          `(~${x}u) & 15u`,
          [15 - x, x, 16 - x, 14 - x],
          `低四位 ${bin(x)} 翻转成 ${bin(15 - x)}，再用 & 15u 清掉高位。`
        )
      }
      case 7: {
        const a = draw(3),
          i = roll(0, 2)
        return ask(
          '雪橇交出哪个数字？',
          `int a[]={${a}}; cout<<a[${i}];`,
          [a[i], ...a],
          `下标从 0 开始，a[${i}] 是第 ${i + 1} 项。`
        )
      }
      case 8: {
        const s = pick(['WIND', 'BOAT', 'STAR', 'FISH', 'SAIL']),
          k = roll(0, 3)
        return ask(
          '首次找到的下标是几？',
          `string s="${s}";cout<<s.find('${s[k]}');`,
          [k, k + 1, (k + 2) % 4],
          `从下标 0 开始数，${s[k]} 在第 ${k + 1} 格，下标是 ${k}。`
        )
      }
      case 9: {
        const path = draw(4, 0, 7).map((x) => (x < 4 ? 'L' : 'R'))
        const r = path.filter((x) => x === 'R').length,
          x = r * 2 - 4
        return ask(
          '从 0 出发，最终坐标是几？',
          `L 左移 1，R 右移 1   ${path.join('')}`,
          [x, x - 1, x + 1],
          `向右 ${r} 次，向左 ${4 - r} 次，终点为 ${r} − ${4 - r} = ${x}。`
        )
      }
    }
  }
  if (w === 3) {
    switch (stage) {
      case 0: {
        const x = roll(1, 9),
          d = roll(2, 5)
        return ask(
          '指针操作后 x 是几？',
          `int x=${x}; int* p=&x; *p+=${d};`,
          [x + d, x, x + 1],
          `p 存的是 x 的地址，*p 加 ${d} 就是给 x 加 ${d}。`
        )
      }
      case 1: {
        const x = roll(1, 9),
          ref = roll(0, 1),
          d = roll(2, 5)
        return ask(
          `x=${x}，f(x) 后 x 是几？`,
          `void f(int${ref ? '&' : ''} n){ n+=${d}; }`,
          [ref ? x + d : x, ref ? x : x + d, x + 1],
          ref ? 'n 是 x 的引用，修改会留在 x 上。' : '值传递只改形参副本，原来的 x 保持不变。'
        )
      }
      case 2: {
        const x = roll(2, 5),
          k = roll(2, 4),
          d = roll(1, 4)
        return ask(
          `f(${x}) 的返回值是几？`,
          `int f(int x){return x*${k}+${d};}`,
          [x * k + d, x * k, x * (k + d)],
          `形参 x 得到 ${x}，返回 ${x} × ${k} + ${d} = ${x * k + d}。`
        )
      }
      case 3: {
        const [a, b, c, d] = draw(4),
          i = roll(0, 1),
          j = roll(0, 1)
        return ask(
          `a[${i}][${j}] 里放着几？`,
          `int a[2][2]={{${a},${b}},{${c},${d}}};`,
          [
            [
              [a, b],
              [c, d],
            ][i][j],
            a,
            b,
            c,
            d,
          ],
          `先找第 ${i + 1} 行，再读第 ${j + 1} 列。两个下标都从 0 起。`
        )
      }
      case 4: {
        const a = roll(1, 4),
          b = roll(1, 5)
        return ask(
          `数列从 ${a},${b} 开始，第 4 项？`,
          'f[i] = f[i-1] + f[i-2]',
          [a + 2 * b, a + b, 2 * (a + b)],
          `先算第三项 ${a + b}，再加第二项 ${b}，得到 ${a + 2 * b}。`
        )
      }
      case 5:
      case 6:
      case 7: {
        const [a, b, c] = draw(3).sort((x, y) => x - y)
        const asc = [a, b, c],
          first = [b, a, c],
          mid = [b, c, a],
          rev = [c, b, a],
          left = [c, a, b]
        const input = pick([mid, rev, left, first, [a, c, b]])
        const result = input.slice()
        const swap = (i, j) => {
          ;[result[i], result[j]] = [result[j], result[i]]
        }
        if (stage === 5) {
          for (let i = 0; i < 2; i++) if (result[i] > result[i + 1]) swap(i, i + 1)
        } else if (stage === 6) swap(0, result.indexOf(a))
        else if (result[0] > result[1]) swap(0, 1)
        const q = ['从左往右冒泡一趟后？', '选择排序首趟选最小放到首位后？', '插入排序刚排完前两项后？'][stage - 5]
        const why = [
          '依次比较第 1、2 项和第 2、3 项，逆序才交换。',
          '找到最小的 ' + a + '，与第一项交换。',
          '把第二项插入第一项所在的有序段，第三项暂时不动。',
        ][stage - 5]
        return ask(q, `升序   [${input}]`, [result, input, asc, first, mid, rev, left].map(String), why)
      }
      case 8: {
        const n = roll(2, 7)
        return ask(
          '全灭也算，共有几种灯号？',
          `${n} 个独立开关，每个开或关`,
          [2 ** n, n * n, 2 * n, 2 ** n - 1],
          `每多一个开关，方案数翻倍。共 2 的 ${n} 次方种，全灭也算。`
        )
      }
      case 9: {
        const v = roll(2, 9)
        return ask(
          '离开 catch 前 x 是几？',
          `try{throw ${v};}catch(int x){x++;}`,
          [v + 1, v, v - 1],
          `抛出的整数 ${v} 被 x 接住，再执行一次自增。`
        )
      }
    }
  }
  throw new RangeError('raceRiddle requires w in 0..3 and stage in 0..9')
}
