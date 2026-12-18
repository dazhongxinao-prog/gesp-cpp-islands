// Each project lives at one nautical station. Independent stdin fixtures double as classroom examples.
const p = (title, topic, q, starter, solution, hint, tests, headers = [], outside = '') => {
  const wrap = (main) =>
    ['iostream', ...headers].map((h) => '#include <' + h + '>').join('\n') +
    '\nusing namespace std;\n\n' +
    outside +
    'int main() {\n    ' +
    main.replaceAll('\n', '\n    ') +
    '\n    return 0;\n}\n'
  return { title, topic, q, starter: wrap(starter), solution: wrap(solution), hint, tests }
}
const f = (...args) => args.map((s) => s.split('→'))
export const problems = [
  p(
    '向大海问好',
    '第一个程序',
    '船长在等出发信号。没有输入，请输出一行大写的 AHOY!，别漏掉感叹号。',
    'cout << "HELLO";',
    'cout << "AHOY!";',
    '改动英文双引号里的文字。cout 是把消息送到屏幕上的出口。',
    f('→AHOY!')
  ),
  p(
    '补给入库',
    '输入与加法',
    '两只木箱各装了 a、b 枚星币。输入两个 0 到 1000 的整数，输出总数。',
    'int a, b;\ncin >> a >> b;\ncout << a;',
    'int a, b;\ncin >> a >> b;\ncout << a + b;',
    '加号可以把两个整数相加，把和交给 cout。',
    f('2 5→7', '0 0→0', '28 0→28', '999 1000→1999')
  ),
  p(
    '航程时钟',
    '整除与取余',
    '输入航行的总分钟数 n（0 到 10000）。输出整小时和剩余的分钟数，用一个空格隔开。',
    'int n;\ncin >> n;\n// 输出小时和余下的分钟',
    'int n;\ncin >> n;\ncout << n / 60 << " " << n % 60;',
    '每满 60 分钟凑一小时。整数除法算出小时，取余得到零头。',
    f('75→1 15', '59→0 59', '60→1 0', '0→0 0', '10000→166 40')
  ),
  p(
    '闸口通行证',
    '逻辑与分支',
    '吃水深度 d 在 2 到 8 米之间（含两端）并且风力 w 小于 6 时输出 GO，否则输出 WAIT。输入 d、w 两个 0 到 20 的整数。',
    'int d, w;\ncin >> d >> w;\nif (true) cout << "GO";\nelse cout << "WAIT";',
    'int d, w;\ncin >> d >> w;\nif (d >= 2 && d <= 8 && w < 6) cout << "GO";\nelse cout << "WAIT";',
    '三个条件必须同时为真，使用 && 连接。',
    f('4 5→GO', '2 0→GO', '8 5→GO', '1 4→WAIT', '9 0→WAIT', '4 6→WAIT')
  ),
  p(
    '升起灯旗',
    'for 循环',
    '输入正整数 n（1 到 50），在一行连续输出 n 个星号 *。',
    'int n;\ncin >> n;\n// 重复 n 次',
    'int n;\ncin >> n;\nfor (int i = 0; i < n; ++i) cout << "*";',
    '循环变量从 0 走到 n−1，每次只输出一颗星。',
    f('4→****', '1→*', '7→*******', '10→**********')
  ),
  p(
    '海峡巡检',
    '循环与累计',
    '输入 n（1 到 1000）。航标从 1 编到 n，3 的倍数都在维修。输出其余航标编号之和。',
    'int n, sum = 0;\ncin >> n;\n// 累加可用航标\ncout << sum;',
    'int n, sum = 0;\ncin >> n;\nfor (int i = 1; i <= n; ++i) {\n    if (i % 3 == 0) continue;\n    sum += i;\n}\ncout << sum;',
    '用 i % 3 判断，余数为 0 时跳过这轮。',
    f('5→12', '1→1', '3→3', '9→27', '1000→333667')
  ),
  p(
    '电台存储量',
    '单位换算',
    '电台有 n KiB 可用空间，每条讯息占 b 字节。输入整数 n 和 b（均为 1 到 10000），最多存下几条完整讯息？1 KiB 等于 1024 字节。',
    'int n, b;\ncin >> n >> b;',
    'int n, b;\ncin >> n >> b;\ncout << n * 1024 / b;',
    '先统一成字节，再整除。',
    f('2 500→4', '1 1025→0', '3 1024→3', '10000 1→10240000')
  ),
  p(
    '画出返航线',
    '条件循环',
    '输入整数 n（1 到 100000）。每次把燃料值按整数除法减半，直到它为 0。输出共减半多少次。',
    'int n, turns = 0;\ncin >> n;\nwhile (n > 0) {\n    // 处理燃料并计数\n    break;\n}\ncout << turns;',
    'int n, turns = 0;\ncin >> n;\nwhile (n > 0) {\n    n /= 2;\n    ++turns;\n}\ncout << turns;',
    '从判断菱形沿“是”走回判断前，每绕一圈就加 1 次。删除示例的 break。',
    f('9→4', '1→1', '2→2', '7→3', '100000→17')
  ),
  p(
    '字母转盘',
    'ASCII 与转换',
    '输入一个大写英文字母和一个整数 k（0 到 1000），将字母沿字母表向后移动 k 位，Z 的下一位是 A。输出新字母。',
    'char c; int k;\ncin >> c >> k;\ncout << c;',
    "char c; int k;\ncin >> c >> k;\ncout << char('A' + (c - 'A' + k) % 26);",
    '先减去字符 A 得到从零起的序号，再移动、绕圈并转回字符。',
    f('Y 3→B', 'A 0→A', 'Z 1→A', 'F 52→F', 'B 1000→N')
  ),
  p(
    '热泉边界',
    '数学函数',
    '取水点的整数坐标 x、y 均在 −100 到 100 之间。输出它到原点的直线距离向下取整后的整数。',
    'int x, y;\ncin >> x >> y;\n// 已引入 cmath',
    'int x, y;\ncin >> x >> y;\ncout << int(sqrt(x * x + y * y));',
    '勾股定理给出距离的平方，sqrt 开方，非负实数转 int 会去掉小数部分。',
    f('3 4→5', '0 0→0', '-6 8→10', '1 1→1', '2 2→2', '100 100→141'),
    ['cmath']
  ),
  p(
    '选择矿道',
    '多层分支',
    '输入整数温度 t（0 到 120）和通风标记 v（0 或 1）。低于 40 输出 SAFE。40 到 79 之间仅当 v 是 1 时输出 FAST，否则输出 SLOW。80 及以上输出 STOP。',
    'int t, v;\ncin >> t >> v;',
    'int t, v;\ncin >> t >> v;\nif (t < 40) cout << "SAFE";\nelse if (t < 80) {\n    if (v) cout << "FAST";\n    else cout << "SLOW";\n} else cout << "STOP";',
    '先按温度分三段，仅在中间一段再次判断通风。',
    f('60 1→FAST', '60 0→SLOW', '40 1→FAST', '40 0→SLOW', '39 0→SAFE', '79 1→FAST', '80 1→STOP', '120 0→STOP')
  ),
  p(
    '矿晶阶梯',
    '嵌套循环',
    '输入整数 n（1 到 15），输出 n 行，第 i 行连续打印 i 个 #。行号从 1 开始。',
    'int n;\ncin >> n;\nfor (int i = 1; i <= n; ++i) {\n    // 填写内层循环\n    cout << endl;\n}',
    'int n;\ncin >> n;\nfor (int i = 1; i <= n; ++i) {\n    for (int j = 0; j < i; ++j) cout << "#";\n    cout << endl;\n}',
    '外层管行数，内层每次都从头数到当前行的星矿数。',
    f('3→#\n##\n###', '1→#', '4→#\n##\n###\n####', '6→#\n##\n###\n####\n#####\n######')
  ),
  p(
    '逆向灯语',
    '进制转换',
    '输入一串 1 到 15 位的二进制数字，可有前导零。输出它的十进制值。',
    'string s; cin >> s;\nint n = 0;\n// 从左到右\ncout << n;',
    "string s; cin >> s;\nint n = 0;\nfor (char c : s) n = n * 2 + (c - '0');\ncout << n;",
    '在二进制数右边添一位，相当于旧值乘 2 再加新的一位。',
    f('1011→11', '0→0', '00001→1', '111111111111111→32767', '1010001→81'),
    ['string']
  ),
  p(
    '档案解冻',
    '补码解码',
    '输入 8 位补码的无符号读数 n（十进制 0 到 255），输出这个补码表示的有符号十进制整数。',
    'int n; cin >> n;',
    'int n; cin >> n;\ncout << (n < 128 ? n : n - 256);',
    '把最高位的权从 +128 换成 −128，读数变化了多少？',
    f('254→-2', '127→127', '128→-128', '0→0', '255→-1')
  ),
  p(
    '修复极光灯',
    '位运算',
    '灯阵由一个 0 到 255 的整数 n 表示。输入 n 和灯号 k（最右为 0，最大为 7），把第 k 盏灯的状态翻转一次，输出新的十进制数。',
    'int n, k; cin >> n >> k;',
    'int n, k; cin >> n >> k;\ncout << (n ^ (1 << k));',
    '让 1 左移到目标位，再用异或只改变这个位置。',
    f('5 1→7', '0 7→128', '255 0→254', '8 3→0', '100 4→116')
  ),
  p(
    '雪橇平衡',
    '一维数组',
    '输入 n（1 到 100），随后是 n 个 0 到 100 的整数重量。输出严格高于平均重量的雪橇数。',
    'int n, a[100], s = 0, ans = 0;\ncin >> n;\n// 先读入，再判断\ncout << ans;',
    'int n, a[100], s = 0, ans = 0;\ncin >> n;\nfor (int i = 0; i < n; ++i) {\n    cin >> a[i];\n    s += a[i];\n}\nfor (int i = 0; i < n; ++i)\n    if (a[i] * n > s) ++ans;\ncout << ans;',
    '比较 a[i] × n 和总重，能避免平均值被截断。',
    f('3\n2 3 7→1', '1\n100→0', '4\n3 3 3 3→0', '4\n1 2 2 2→3', '5\n0 100 1 2 80→2')
  ),
  p(
    '替换求救信号',
    '字符串',
    '输入一串 1 到 100 个大写英文字母，从左到右将不重叠的 SOS 换成 !，输出处理结果。',
    'string s; cin >> s;\n// 查找并替换\ncout << s;',
    'string s; cin >> s;\nsize_t pos = 0;\nwhile ((pos = s.find("SOS", pos)) != string::npos) {\n    s.replace(pos, 3, "!");\n    ++pos;\n}\ncout << s;',
    '用 find 找下一处。替换完成后，从感叹号的下一位继续。',
    f('ASOSB→A!B', 'SOSOS→!OS', 'SOSSOS→!!', 'HELLO→HELLO', 'SOS→!'),
    ['string']
  ),
  p(
    '冰面足迹',
    '模拟与枚举',
    '雪狐从数轴的 0 出发，读入一串 1 到 100 个 L 和 R。L 左移一格，R 右移一格。输出走过的不同位置数，包含起点。',
    'string s; cin >> s;\nint x = 0;\n// 标记每个位置',
    "string s; cin >> s;\nint x = 0, ans = 0;\nbool seen[201] = {};\nseen[100] = true;\nfor (char c : s) {\n    x += (c == 'R' ? 1 : -1);\n    seen[x + 100] = true;\n}\nfor (bool b : seen) if (b) ++ans;\ncout << ans;",
    '坐标可能为负，可以把 −100 到 100 平移到数组下标 0 到 200。',
    f('LRR→3', 'LLLL→5', 'RLRL→2', 'L→2', 'RRRLLRLLLL→6'),
    ['string']
  ),
  p(
    '共享燃料',
    '函数与传参',
    '输入三个整数，分别为两个油箱的油量 a、b 和转移量 k（0 ≤ k ≤ a ≤ 100，0 ≤ b ≤ 100）。实现 moveFuel，利用指针和引用，把 k 单位从 a 转到 b。用空格分隔输出转移后的 a 和 b。',
    'int a, b, k; cin >> a >> b >> k;\nmoveFuel(&a, b, k);\ncout << a << " " << b;',
    'int a, b, k; cin >> a >> b >> k;\nmoveFuel(&a, b, k);\ncout << a << " " << b;',
    '*from 能访问 a，to 是 b 的另一个名字。',
    f('9 4 2→7 6', '0 0 0→0 0', '5 7 5→0 12', '100 90 15→85 105'),
    [],
    'void moveFuel(int* from, int& to, int k) {\n    // 在这里转移燃料\n}\n\n'
  ),
  p(
    '定位新星',
    '结构体与矩阵',
    '输入行数 n 和列数 m（1 到 8），接着 n 行每行 m 个 0 到 99 的整数亮度。用空格分隔输出最亮一格的行和列，从 1 开始。并列时选按行从左到右扫描时最早遇到的格。',
    'int n,m,a[8][8]; cin >> n >> m;\nStar best = {0, 0, -1};\n// 扫描所有格子\ncout << best.r << " " << best.c;',
    'int n,m,a[8][8]; cin >> n >> m;\nStar best = {0, 0, -1};\nfor (int r = 0; r < n; ++r) {\n    for (int c = 0; c < m; ++c) {\n        cin >> a[r][c];\n        if (a[r][c] > best.light)\n            best = {r+1, c+1, a[r][c]};\n    }\n}\ncout << best.r << " " << best.c;',
    '让结构体一次记录行、列和亮度。严格大于时才更新。',
    f('2 3\n1 0 9\n2 7 4→1 3', '1 1\n0→1 1', '2 2\n3 8\n8 3→1 2', '3 1\n4\n5\n9→3 1'),
    [],
    'struct Star { int r, c, light; };\n\n'
  ),
  p(
    '跃迁阶梯',
    '递推关系',
    '一次能跳 1 级或 2 级，从第 0 级刚好跳到第 n 级（输入 1 到 40）有几种不同跳法？例如先 1 后 2 与先 2 后 1 算两种。',
    'int n, a[41] = {1, 1}; cin >> n;\n// 从第二级开始推\ncout << a[n];',
    'int n, a[41] = {1, 1}; cin >> n;\nfor (int i = 2; i <= n; ++i) a[i] = a[i-1] + a[i-2];\ncout << a[n];',
    '最后一步要么从前一级来，要么从前两级来。留在起点的空方案有一种。',
    f('4→5', '1→1', '2→2', '10→89', '40→165580141')
  ),
  p(
    '彗星重排',
    '冒泡排序',
    '输入 n（1 到 50）和 n 个彗星速度（0 到 999 的整数）。用冒泡排序从小到大排列。输出一行，数字之间用空格分隔。',
    'int n, a[50]; cin >> n;\nfor (int i=0;i<n;i++) cin >> a[i];\n// 每一趟把较大的数向右交换\nfor (int i=0;i<n;i++) cout << a[i] << " ";',
    'int n, a[50]; cin >> n;\nfor (int i=0;i<n;i++) cin >> a[i];\nfor (int end=n-1; end>0; --end)\n    for (int j=0; j<end; ++j)\n        if (a[j]>a[j+1]) swap(a[j],a[j+1]);\nfor (int i=0;i<n;i++) cout << a[i] << " ";',
    '内层只比较相邻的一对，每趟结束就能少比较末尾一个数。',
    f('4\n9 1 7 2→1 2 7 9', '1\n0→0', '5\n3 2 3 2 3→2 2 3 3 3', '3\n90 99 100→90 99 100', '5\n5 4 3 2 1→1 2 3 4 5'),
    ['utility']
  ),
  p(
    '观测预算',
    '算法效率',
    '有 n 颗星，方案甲需要 n² 次观测，方案乙需要 2ⁿ 次。输入整数 n（1 到 50），输出较少的次数；相等时直接输出共同的值。',
    'long long n; cin >> n;\n// 用 long long 保存次数',
    'long long n; cin >> n;\nlong long b = 1;\nfor (int i=0; i<n; ++i) b *= 2;\ncout << min(n*n, b);',
    '2ⁿ 可以从 1 开始乘 n 次 2。这里的 ^ 是按位异或，不是乘方。',
    f('3→8', '1→1', '2→4', '4→16', '10→100', '50→2500'),
    ['algorithm']
  ),
  p(
    '修补观测日志',
    '文件与异常',
    '输入一个整数 x（−100 到 100），将它写入沙盒文件 star.txt，关闭后重新读出。若读出的值小于 0，抛出并捕获 int 异常，输出 BAD；否则输出读出的值的两倍。',
    'int x; cin >> x;\nofstream out("star.txt");\nout << x;\nout.close();\n// 重新读入，检查异常',
    'int x; cin >> x;\nofstream out("star.txt");\nout << x;\nout.close();\nifstream in("star.txt");\nint y; if (!(in >> y)) return 1;\ntry {\n    if (y < 0) throw y;\n    cout << 2 * y;\n} catch (int) {\n    cout << "BAD";\n}',
    '用 ifstream 打开同名文件，try 内做检查，catch (int) 接住负数。',
    f('17→34', '-1→BAD', '0→0', '100→200', '-100→BAD'),
    ['fstream']
  ),
]
problems[18].solution = problems[18].solution.replace('// 在这里转移燃料', '*from -= k;\n    to += k;')
export const compare = (a, b) =>
  [a, b]
    .map((x) =>
      x
        .trim()
        .split('\n')
        .map((l) => l.trim().replace(/[ \t]+/g, ' '))
        .join('\n')
    )
    .every((x, _, v) => x === v[0])
