// Run with Node. No browser libraries, network or build-time packages are required.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { baseStations, stations, islands, grades, lessonCode } from '../src/course.js'
import { problems } from '../src/problems.js'
import assert from 'node:assert/strict'

const syllabus = [
  [
    '电脑组成、系统与历史',
    '集成开发环境',
    '输入、输出与赋值',
    '标识符、关键字和表达式',
    '常量与变量、自增自减',
    '算术表达式',
    '逻辑运算',
    '关系运算',
    '基本数据类型',
    '顺序执行',
    '分支和三目运算',
    '循环和跳转',
    '注释与调试',
  ],
  [
    '存储器',
    '网络、协议与子网',
    '编程语言分类',
    '流程图',
    'ASCII 编码',
    '类型转换',
    '多层分支',
    '多层循环',
    '数学与随机数函数',
  ],
  ['原码、反码与补码', '进制转换', '位运算', '算法与描述', '一维数组', '字符串', '枚举与模拟', '模拟算法'],
  [
    '指针',
    '结构体与多维数组',
    '函数、形参与实参',
    '变量作用域',
    '三种传参方式',
    '递推',
    '排序性质与选型',
    '三种基础排序',
    '复杂度估算',
    '文件读写与重定向',
    '异常处理',
  ],
]
// The sequence in each row is goal, warm-up, live demonstration, team activity,
// misconception, counterexample, exit ticket, and grading key.
const plans = [
  [
    '能用一次按键解释输入、处理和输出，并完成保存、编译、运行。',
    '按键盘上一颗星，屏幕为什么能多一颗星？请四位同学分别拿起键盘、内存、CPU 和屏幕的名牌。',
    '让“内存”举起 2，“CPU”算出 3，“屏幕”报出结果。在编辑器里保存问候程序，分别指出源文件、编译和运行。',
    '把“复制地图”和“移动地图”做成两次演示。两人交换鼠标，画出两次操作后各文件夹的内容。再把计算元件按年代排队。',
    '保存了新文字，屏幕一定会显示新文字。',
    '保存只改变文件。让学生先预测旧程序的输出，再重新编译并运行新代码，比对屏幕。',
    '若海图只存在内存里，关机后还能从哪里找回它？',
    '只在普通内存里通常会丢失，关机前应把海图保存到磁盘。',
  ],
  [
    '能为数字、字符和真假值选择类型，追踪赋值前后的变化。',
    '在黑板上画三只箱子。星星数、船旗字母、是否开航分别放进哪只？',
    '写 int n = 4; int a = n++;，把 n 和 a 分成两列。对比改用 ++n 的结果，再用 cout 输出两列。',
    '一人写两个合法的变量名和一个不合法的名字，另一人找出原因。互换后，各写一条赋值，让星星数多 2。',
    'n++ 和 ++n 在赋值里总是一样。',
    '两次都从 4 开始。a = n++ 先交出 4，a = ++n 交出 5，两次 n 最终都为 5。',
    'int n = 8; int k = --n; 执行后 k 和 n 各是多少？',
    '先减再取值，k = 7，n = 7。',
  ],
  [
    '能按顺序读取、计算和输出，并借助断点定位一步错误。',
    '两条船一共能装多少箱？请写出程序需要先知道的两个数。',
    '用 3 和 5 演示 cin、求和与 cout。把加号改成减号，在计算前后分别停下，记录哪一行使结果偏离预期。',
    '甲写 cin、cout 版，乙用 scanf、printf 读写同样的整数。把输入和结果互相核对，圈出 scanf 中的取址符。',
    '程序能编译就一定算得对。',
    '把 (7 - 2) * 4 错写为 7 - 2 * 4 也能编译。分别算出 20 和 −1，找出先算的部分。',
    '输入 a = 2，b = 8。cout << a << b; 与 cout << a + b; 各输出什么？',
    '第一句依次打印 2 和 8，得到 28。第二句先算和，输出 10。',
  ],
  [
    '能用比较和逻辑运算组合条件，在边界处检验 if 分支。',
    '闸口只在水深 2 到 8 且风力小于 6 时放行。水深恰好 2 算合格吗？',
    '先用 17 / 5 和 17 % 5 算满袋、余数。再把开闸规则拆成三盏真假灯，用 && 串起来。',
    '每组画三栏，分别代入水深 1、2、8、9。固定风力 5 后再改为 6，圈出结果变化的那条规则。',
    '写 2 <= d <= 8 就能判断区间。',
    '令 d = 9，前半变成 true，随后 1 <= 8 依旧成立。应拆成 d >= 2 && d <= 8。',
    '水深 8、风力 6 时会放行吗？指明哪盏灯没有亮。',
    '不会，6 < 6 为假。',
  ],
  [
    '能选择合适的分支结构，并明确 for 循环的第一轮和最后一轮。',
    '两盏灯二选一，四色灯按编号选择。哪种场景更适合用 switch？',
    '写一段 switch 处理灯号 1、2，再擦掉第一个 break 对比输出。把两种票价的 if-else 改写为三目运算。',
    '一位同学扮演计数器，另一位扮演灯。从 i = 0 开始，每次先判断 i < 3，再亮灯、更新，记录停止时的 i。',
    'switch 运行完一个 case 会自动离开。',
    '进入匹配的 case 后会继续往下执行。把 break 放回去，观察第二盏灯是否还会被点亮。',
    'for (int i = 1; i < 5; i += 2) 会依次用哪些 i 执行循环体？',
    '1、3。更新到 5 后条件不成立。',
  ],
  [
    '能比较先判断和后判断的循环，使用 continue 与 break 控制巡检。',
    '如果当前水位已经合格，还需要强制报一次水位吗？请画出两种检测顺序。',
    '从水位 0 开始，分别执行条件为 h > 0 的 while 和 do-while。在循环体里打印一次标记并减一，对比次数。',
    '用 1 到 6 的数字卡模拟巡检。遇 3 跳过，遇 5 结束，其他数累加。两人分别记录访问过的编号和计入的编号。',
    'continue 与 break 都会结束整段循环。',
    '代入 1 到 6。跳过 3 之后还会看到 4，遇到 5 停止后不会看到 6。计入的编号是 1、2、4。',
    'while 循环把 i++ 放在 continue 后面，可能有什么问题？',
    '若当前值一直触发 continue，变量没有更新，循环可能无法结束。',
  ],
  [
    '能区分常见存储器和网络，按地址前缀判断设备是否在同一子网。',
    '没有保存的电报断电后消失了，为什么上周的海图还在？',
    '画 CPU、Cache、RAM、磁盘的访问路线，再指出 ROM 的用途。画出从船内局域网到另一岛的路径，标出路由器。',
    '给两组分发 TCP/IP 四层和 OSI 七层名称卡。按发送顺序排列，再用 10.3.6.20/24 判断两张同伴地址卡是否在同一子网。',
    '只要前两个数字相同，就在同一个子网。',
    '比较 10.3.6.20/24 和 10.3.7.20/24。前 24 位包含第三段，网络地址不同。',
    '一个普通 IPv4 /25 子网共有几个地址？扣除网络和广播地址后可分几个？',
    '主机位有 7 位，共 128 个地址，通常可分配 126 个。',
  ],
  [
    '能用流程图表达顺序、选择和循环，沿箭头追踪一次执行。',
    '给同伴画一个不写代码的温度报警程序，怎样表示“达到 80”这个问题？',
    '将高级语言、汇编语言和机器语言分层。接着画输入框、判断菱形、两条分支和出口，给两条路径标上是、否。',
    '每组把“燃料反复减半”画成循环图。一人沿箭头走，另一人记录 9、4、2、1、0，找出该回到哪里。',
    '循环画一条回头箭头就够了。',
    '如果一直回到重新赋初值的框，就可能永远重复。让箭头回到判断框，确认循环体会改变条件。',
    '若流程为“读 n，n > 0 时整数减半并回到判断”，n = 1 会减半几次？',
    '一次。1 整除 2 得到 0，下一次判断时退出。',
  ],
  [
    '能在字符和编号间转换，解释整数除法发生在类型转换之前的后果。',
    '数字字符 7 和整数 7 能直接当成同一个值吗？在纸上写下两者的 ASCII 含义。',
    '把 A、D、a 和 0 排到编号轴上。演示 char 转 int，以及用数字字符减去字符 0 得到数值。',
    '两人分别预测 double(5 / 2) 和 double(5) / 2。交换草稿，圈出首次出现浮点数的位置，再上机验证。',
    '把结果存进 double 就能恢复小数。',
    '先做 5 / 2 得到 2，后续转成 double 也无法恢复 0.5。让一个操作数先转成实数。',
    '已知大写 A 的 ASCII 编号是 65，大写 H 的编号是多少？',
    'H 比 A 多 7，编号为 72。',
  ],
  [
    '能选用距离、开方、最值与随机数函数，解释输入范围和边界。',
    '气温从 4 度降到 −6 度，变化幅度和变化方向怎么区分？',
    '在数轴上演示 abs(a-b)，画面积 25 的正方形说明 sqrt。用嵌套 min 或 max 从三个读数挑出极值。',
    '准备 0、1、4、5、17 五张卡代替 rand() 返回值，计算每个值经 % 5 + 4 后会落在哪个编号，检查上下界。',
    'rand() % 5 + 4 可以抽到 9。',
    '除以 5 的余数只能是 0 到 4，再加 4 便是 4 到 8。这个范围说明不保证每个值等概率。',
    '三个读数全是负数。用 0 初始化最大值可能出什么错？',
    '结果可能一直是 0，未出现于任何读数。用第一个实际读数初始化。',
  ],
  [
    '能追踪多层分支，明确 else 的配对方式和各个出口。',
    '矿井关闭时，列车还应该检查里面的轨道编号吗？',
    '画出开关与轨道号组成的两层树。先检查外层，再在打开时选轨道。把大括号标上颜色，依次沿两条路线走。',
    '甲写温度分档，乙用 39、40、79、80 测试。把两个独立 if 改成 if 与 else if，讨论会不会同时输出两句。',
    'else 会与缩进看起来最近的 if 配对。',
    '没有大括号时，else 结合最近一个尚未配对的 if。加上大括号明确外层和内层。',
    '把高温档 t >= 80 放在 else if (t >= 40) 之后，有什么风险？',
    '若先在同一条互斥判断链中匹配 t >= 40，则 80 以上的值也会提前进入这一档，高温档到达不了。',
  ],
  [
    '能按行列设计嵌套循环，并解释内层计数器什么时候重新开始。',
    '给三排座位，每排四个。能用两个编号说清每个座位的位置吗？',
    '画 3 × 4 方阵。让一位同学报行，另一位逐列走，换行时重新从第一列开始。再把每行长度改成该行行号。',
    '同伴各写一版楼梯图。删去一次内层初始化，记录哪一行开始异常。再把换行放进内层，比较图形。',
    '内层计数器只需要在整个程序开始时初始化。',
    '第一行结束时计数器已经超出范围，下一行会立刻跳过内层。把初值放到外层循环体中。',
    '第一行 1 颗，之后每行多 1 颗，前 5 行一共打印几颗？',
    '1 + 2 + 3 + 4 + 5 = 15 颗。',
  ],
  [
    '能在二、八、十、十六进制间转换，用位权检查答案。',
    '四盏灯的权值是 8、4、2、1。如何用它们发出十进制 11？',
    '点亮 8、2、1，写出 1011。再把 11 不断除以 2，记录余数，比较两种路线。按三位和四位分组读成八进制、十六进制。',
    '一人写一串二进制灯语，另一人分别按位权和按分组解码，交换结果。核对每组从哪端开始，缺位时在哪端补零。',
    '除二取余后按记录顺序从左到右写。',
    '6 的余数依次为 0、1、1，第一枚余数属于最低位。反向读是 110，按位权验算为 6。',
    '十六进制 1A 表示多少颗星？用十进制写。',
    '1 × 16 + 10 = 26。',
  ],
  [
    '能在固定位宽下写出原码、反码和补码，解读负数。',
    '只给八盏灯，如何让同一块灯板既能写正数，又能写负数？',
    '固定八位，先写 +5。保留符号位写出 −5 原码，再反转数值位得到反码，加一得到补码。板书三行并标明码制。',
    '一人把 −3 或 −8 编成补码，另一人按最高位权 −128 解码。交换方向，用相反过程验证一次。',
    '负数的补码只需给正数最高位加个 1。',
    '10000101 作八位补码时是 −123，而非 −5。八位 −5 的补码应是 11111011。',
    '八位补码 11111111 是几？',
    '最高位权是 −128，其余各位合计 127，得到 −1。',
  ],
  [
    '能使用掩码读写指定位并区分按位运算和逻辑运算。',
    '六盏灯中只想翻转第 2 位，其余保持不变，能用哪个开关？',
    '画两行二进制灯板，用同一列演示 &、| 和 ^，再取反观察低四位。用 1u << 2 造出目标掩码。',
    '两人分别用 5 和 6 当作初始灯号。统一用掩码 4 做检测、置位、清位、翻转，每一步都从原值开始。',
    'x & 4u 的值一定是 0 或 1。',
    '以 5 为例，0101 与 0100 按位与得到 0100，数值为 4。可用 (x & 4u) != 0 判断是否亮着。',
    '对 unsigned x，连续两次 x ^= 8u; 会怎样？',
    '同一位翻转两次，所有位恢复原样。',
  ],
  [
    '能用合法下标遍历数组，用计数桶统计出现次数。',
    '十格雪橇的第一格标为 0，最后一格的标签应该写几？',
    '在五个格子中写 3、1、3、0、2，一行标下标，一行标数值。演示寻找最大数与更新 cnt[a[i]] 的区别。',
    '一人从左向右报下标，另一人报反转时的搭档。交换后用临时变量完成一对交换，记录两边都没有丢失的数据。',
    '长度为 n 的数组最后一个下标是 n。',
    '用 3 个格子画出 0、1、2。条件 i <= 3 会试图访问第四个格子，应在 i < 3 时继续。',
    '长度为 9 的数组做反转，下标 1 和哪个下标交换？',
    'n - 1 - i = 9 - 1 - 1 = 7。',
  ],
  [
    '能用 find、substr 和 replace 处理字符串，验证位置和长度。',
    '遇险信号在串首，搜索结果为 0。能否直接把它当作没找到？',
    '给 ICE-ICE 逐格编号，找两次 ICE。取出连字符后的三格并替换成灯号，比较替换前后的下标。',
    '甲写含两个 SOS 的呼号，乙用手指模拟搜索、替换和移动起点。再试没有匹配的情况，说明何时停止。',
    'substr(2, 3) 是取下标 2 到 3。',
    '对 ABCDEF 操作，第二个参数是长度。从下标 2 开始取 3 个字符，得到 CDE。',
    's.find("GO") 没有找到时应与什么值比较？',
    '与 string::npos 比较。找到的位置可能正好是 0。',
  ],
  [
    '能完整列出候选方案，并按指定规则逐步更新状态。',
    '五格冰道上站在最后一格。边界原地等待和首尾相接，向右走一步分别到哪里？',
    '画一条带回环的冰道。先用自然语言描述，再写伪代码。外层枚举每个起点，内层模拟走两步并记录得分。',
    '一人提出路线，另一人列表记录步数、当前位置和已访问标记。互换后试一次重复访问，再核查起点是否计入。',
    '走了几步，就一定新增几个位置。',
    '从 0 走 RLR，位置依次是 0、1、0、1。走了三步，连起点一共只访问了两个不同的位置。',
    '把 8 枚币正好花完，3 枚和 2 枚的商品各可买 0 件。有几组买法？',
    '两组。3 枚商品买 0 件、2 枚商品买 4 件，或分别买 2 件、1 件。',
  ],
  [
    '能区分参数副本、引用、指针和同名变量的作用范围。',
    '一张油箱记录、一张复印件和一张写着记录位置的纸，改哪张才会改变原数？',
    '给 n 画一个存储格，依次演示 void f(int x)、void g(int& x)、void h(int* p)。三个函数体分别写 x++、x++、(*p)++。',
    '每次把 n 重置为 5，甲模拟传参，乙记录函数退出后的 n。再在函数内部遮住外部同名变量，辨认当前读的是谁。',
    '把地址传给函数后，直接给形参 p 重新赋值就能修改原整数。',
    'p 保存的是地址副本。要修改指向的整数，应在确认指针有效后写 *p = 新值。',
    'int n = 3; int& r = n; r += 4; 执行后 n 是多少？',
    'r 是 n 的别名，所以 n 变为 7。',
  ],
  [
    '能遍历多维数组，用结构体同时保存位置和观测值。',
    '找到最亮的星以后，如何同时记住它的行、列和亮度？',
    '画一张 2 × 3 星图。给 Star 加上 r、c 和 light，按行扫描并更新。画出对象访问和指针访问成员的两种方式。',
    '每组在不同格子写下同样的最大亮度。分别用 > 和 >= 手推扫描，把第一次或最后一次出现的位置贴上标签。',
    '第一行第一列就该写 a[1][1]。',
    '普通 C++ 数组从 0 开始，左上角应是 a[0][0]。若题目要求从 1 报坐标，只在记录或输出时转换。',
    'p 指向有效的 Star 对象。p->light 用解引用改写是什么？',
    '(*p).light。先解引用，再访问成员。',
  ],
  [
    '能从最后一步推导递推式，列出初值并检查更新顺序。',
    '每次跳一级或两级，到第 4 级的最后一步，可能从哪一级跳来？',
    '用两色箭头标出从 3 和 2 出发的路线。把所有走法分为两组，写出 f[n] = f[n-1] + f[n-2] 并补上初值。',
    '甲按完整数组填到第 6 级，乙只用两个旧值与一个临时量。每算一步就对照，发现分歧时回到上一步。',
    '依次写 a = b; b = a + b; 就能得到下一对。',
    '原来是 3 和 5，第一句覆盖了 3，第二句算成 10。先暂存 3 + 5，才会得到 5 和 8。',
    '一次跳 1 或 2 级，为什么从起点到起点的走法数设为 1？',
    '空走法也有一种，使直接跳 2 级的情况能在递推中被计入。',
  ],
  [
    '能手推三种基础排序的一轮，判断同分元素的相对位置。',
    '给两张同分的船票写上甲和乙。按分数排序时，怎样辨认它们是否换了先后？',
    '用 4、2、3、1 排队。冒泡执行一趟相邻比较，插入把第二张放入前面的有序段，选择找最小值换到队首。每次从原队列开始。',
    '每组拿 甲2、乙2、丙1 三张卡，分别做升序冒泡与交换式选择。比较最后的甲乙次序，解释稳定性的含义。',
    '只要每一趟都找到最小值，排序就一定稳定。',
    '第一轮把丙1 与甲2 交换，结果是丙1、乙2、甲2。甲乙相同分数的相对位置发生了变化。',
    '升序冒泡想保持稳定，遇到相等的两个元素应交换吗？',
    '不交换。仅在左边大于右边时交换。',
  ],
  [
    '能估算简单循环的运算次数和额外空间，比较增长量级。',
    '把 n 翻倍，扫描一遍、填 n × n 表、枚举 n 盏灯所有状态，工作量分别怎样变化？',
    '取 n = 3、4、5，列 n、n²、2ⁿ 的实际值。算两段顺序循环，再算两层嵌套循环，强调乘法需要每轮都执行。',
    '一人记录排序时的比较次数，另一人记录同时使用的临时格子数。比较已升序时普通选择排序和可提前停止的冒泡。',
    '循环执行 n 次，就一定额外用了 n 个变量。',
    '同一个临时变量反复使用，只同时占一个位置。额外开长度为 n 的数组才会使辅助空间随 n 线性增长。',
    '两个依次执行的循环各做 n 次常量操作，总体时间量级是多少？',
    '共约 2n 次，时间复杂度 O(n)。',
  ],
  [
    '能按正确顺序读写文本文件，并在输入异常时进入处理分支。',
    '日志需要保留昨天的观测值。打开文件时，覆盖写与追加写有什么不同？',
    '演示写入、关闭、重新读取同一文件。标出输入流和输出流，比较重定向与新建文件流。指出沙盒内的文件只在本次运行中存在。',
    '一人输入正常数，另一人输入负数。分别沿 try 语句追踪执行顺序，圈出抛出异常后跳过的语句，互换检查。',
    '读取失败一定会自动跳进 catch。',
    '普通输入流通常先设置失败状态。用 if (in >> x) 检查成功与否，需要异常处理时再主动 throw。',
    '已有日志内容为 ABC，想在末尾添加 D，输出流应使用哪种模式？',
    '用 ios::app 追加写入，得到 ABCD。',
  ],
]

const choices = [
  'mpop',
  'fpmp',
  'omfp',
  'fmpp',
  'pfmf',
  'fpmf',
  'moop',
  'mopf',
  'mfpf',
  'fpof',
  'opfo',
  'ompf',
  'fofm',
  'mpff',
  'fmpf',
  'mopf',
  'pfpf',
  'mffo',
  'ofmf',
  'fopm',
  'pfom',
  'pofm',
  'fomp',
  'fmpf',
]
assert.equal(stations.length, 36)
assert.equal(baseStations.length, 24)
assert.equal(baseStations.length, plans.length)
assert.equal(baseStations.length, choices.length)
assert.equal(baseStations.length, problems.length)
const letter = (i) => String.fromCharCode(65 + i)
// Estimate printed height in lines. Code, wrap points and two-column options
// count separately. Prefer self-contained prompts for work away from the game.
function lines(text, width) {
  if (!text) return 0
  return String(text)
    .split('\n')
    .reduce((n, row) => {
      const units = row.replace(/[^\x00-\x7F]/gu, 'xx').length
      return n + Math.max(1, Math.ceil(units / width))
    }, 0)
}
function taskSize(t) {
  const items = t.options || t.items || t.pairs || []
  const choices = t.pairs
    ? t.pairs.reduce((n, pair) => n + Math.max(...pair.map((v) => lines(v, 34))), 0)
    : items.every((v) => v.length <= 7)
      ? Math.ceil(items.length / (t.code ? 1 : 4))
      : Math.ceil(items.reduce((n, v) => n + lines(v, 36), 0) / (t.code ? 1 : 2))
  const context = /上[一道]*题|刚才|上一个问题|沿用|接上|上关/.test(t.q) ? 50 : 0
  return (
    context +
    lines(t.q, 76) +
    Math.max(lines(t.code, t.type === 'fill' ? 53 : 44), choices) +
    (t.code ? 0.4 : 0) +
    t.q.length / 180
  )
}
function printable(lesson, type) {
  const t = type
    ? lesson.tasks.find((t) => t.type[0] === type)
    : [...lesson.tasks].sort((a, b) => taskSize(a) - taskSize(b))[0]
  assert(t, 'Missing worksheet item ' + lessonCode(lesson))
  let seq = (t.items || t.options || t.pairs || []).map((_, i) => i)
  let seed = Math.imul(lesson.id + 53, 2654435761) >>> 0
  function mix() {
    for (let i = seq.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const j = Math.floor((seed / 4294967296) * (i + 1))
      ;[seq[i], seq[j]] = [seq[j], seq[i]]
    }
  }
  mix()
  if (t.type === 'match' || t.type === 'order') {
    for (let i = 0; i < 32 && seq.filter((n, k) => n === k).length > 1; i++) mix()
    if (seq.every((n, k) => n === k)) seq.push(seq.shift())
  }
  const q = { type: t.type, question: t.q, code: t.code }
  let key
  if (t.type === 'pick') {
    q.list = seq.map((i) => t.options[i])
    key = letter(seq.indexOf(0)) + '　' + t.options[0]
  } else if (t.type === 'order') {
    q.list = seq.map((i) => t.items[i])
    key = t.items.map((_, i) => letter(seq.indexOf(i))).join(' → ')
  } else if (t.type === 'match') {
    q.left = t.pairs.map((p) => p[0])
    q.list = seq.map((i) => t.pairs[i][1])
    key = t.pairs.map((_, i) => i + 1 + '–' + letter(seq.indexOf(i))).join('　')
  } else key = t.answers[0]
  return { q, key, why: t.why }
}

const collection = stations.map((s, index) => {
  assert.equal(s.id, index, 'Print pages follow the permanent station IDs')
  const p = problems[s.id]
  const lessons = s.lessons.map((l, i) => ({
    code: lessonCode(l),
    title: l.title,
    tags: l.tags,
    refs: l.refs,
    teach: l.teach,
    example: l.example,
    ask: l.ask,
    guide: l.guide,
    ...printable(l, choices[s.id]?.[i]),
  }))
  assert.equal(lessons.length, 4)
  return {
    grade: grades[s.w],
    island: islands[s.w],
    name: s.name,
    id: s.id,
    number: s.i + 1,
    difficulty: s.difficulty,
    w: s.w,
    lessons,
    plan: plans[s.id],
    problem: p && { title: p.title, q: p.q, solution: p.solution, hint: p.hint, tests: p.tests },
  }
})
for (let g = 0; g < 4; ++g) {
  const all = new Set(collection.filter((s) => s.w === g).flatMap((s) => s.lessons.flatMap((l) => l.refs)))
  assert.deepEqual(
    [...all].sort((a, b) => a - b),
    syllabus[g].map((_, i) => i + 1)
  )
}

const mascot =
  'data:image/webp;base64,' + readFileSync(new URL('../src/assets/cat.webp', import.meta.url)).toString('base64')
const styles = `
*{box-sizing:border-box}
:root{--ink:#163a52;--navy:#0c354f;--sea:#007c80;--deep:#005961;--edge:#ccdee2;--pale:#eaf7f5;--sand:#fff3d8;--gold:#935016;color:var(--ink);font:16px/1.6 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;background:#ebf3f4}
body,h1,h2,h3,p,pre{margin:0}
button,input,select{font:inherit;color:inherit}
button{background:none;border:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.5em;transition:background .15s}
button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible,a:focus-visible{outline:3px solid #e89b1e;outline-offset:2px}
button:hover{background:#e5f3f5}
a{color:var(--deep)}
button:disabled{opacity:.45;cursor:default}
.top,nav,.tools,.group,.brand,.sheethead,.foot,.searchhead,.row,.stat{display:flex;align-items:center;gap:12px}
.top,.sheethead,.foot,.tools,.searchhead,.row{justify-content:space-between}
.top{position:sticky;top:0;z-index:2;background:var(--navy);color:white;padding:12px clamp(18px,3vw,44px);box-shadow:0 2px 10px #10394916}
.brand{font-size:19px;font-weight:800;letter-spacing:.02em;white-space:nowrap}
.brand b{font-size:14px;color:#aed6dc;border-left:1px solid #456379;padding-left:12px;letter-spacing:.08em}
.emblem,.top button svg,.small svg{width:1.22em;height:1.22em;flex:none}
.emblem{color:#ffcf60;width:34px;height:34px}
.top button{border-radius:9px;padding:8px 13px;font-size:15px;font-weight:650}
.top button:hover{background:#285068}
.top .primary,.top .primary:hover{color:#593101;background:#ffcd62}
.workspace{display:grid;grid-template-columns:278px minmax(0,1fr);max-width:1340px;margin:auto;align-items:start}
aside{height:calc(100dvh - 64px);position:sticky;top:64px;display:flex;flex-direction:column;min-height:400px;padding:24px 15px 0 20px;background:#f9fcfb;border-right:1px solid #d6e5e5;border-left:1px solid #d6e5e5}
.searchhead{font-size:18px;margin-bottom:12px}
.searchhead small,.muted{font-size:13px;color:#577183}
.small{color:var(--sea);font-size:14px;font-weight:650;border-radius:6px;padding:5px}
.filters{display:grid;gap:8px}
input,select{border:1px solid #c6dadd;border-radius:8px;min-width:0;width:100%;font-size:14px;background:white;padding:9px;height:39px}
.filters .pair{display:grid;grid-template-columns:1fr 1.6fr;gap:7px}
#hits{padding:10px 0 5px}
#list{overflow:auto;padding:0 4px 35px 0;overscroll-behavior:contain;scrollbar-width:thin}
#list h3{font-size:13px;margin:16px 8px 5px;color:#527180}
#list h3:first-child{margin-top:6px}
#list button{display:grid;text-align:left;grid-template-columns:30px 1fr;gap:7px;width:100%;padding:8px 7px;border-radius:10px;align-items:center}
#list button b,#list button small{display:block}
#list button small{font-size:12px;font-weight:500;color:#587187}
#list button[aria-current=true]{background:#d9f1ed;color:#00575c}
#list button[aria-current=true] i{background:var(--sea);color:white}
#list i,.num,.stat i{font-style:normal;display:inline-grid;place-items:center;color:var(--sea);background:#e7f2f3;font-weight:750;font-size:14px;width:29px;height:29px;border-radius:50%;flex:none}
main{padding:22px clamp(14px,4vw,70px) 70px;width:100%;min-width:0}
.tools,.sheet,#extra,.paging,.callout{margin:0 auto;max-width:870px}
.tools{gap:10px;flex-wrap:wrap;margin-bottom:16px}
nav{border-radius:11px;padding:4px;gap:2px;background:#dce9eb}
nav button{font-size:15px;font-weight:700;padding:8px 16px;border-radius:8px;color:#486377}
nav button[aria-pressed=true]{background:white;color:var(--deep);box-shadow:0 1px 5px #193d581c}
.group{gap:7px}
.paging{display:flex;gap:8px;align-items:center}
.paging button,.fold{font-size:14px;background:white;border:1px solid var(--edge);border-radius:8px;padding:7px 10px}
.paging button:not(:disabled):hover{border-color:#008e86}
.paging{margin:0}
.fold{display:none}
#export{background:#e6f8f1;color:var(--deep)}
.callout{font-size:14px;background:#fff9e9;border:1px solid #e6cd8f;padding:8px 15px;border-radius:8px;margin-bottom:14px;color:#76531e}
[hidden]{display:none!important}
.sheet{padding:32px clamp(24px,3vw,46px) 24px;background:white;box-shadow:0 5px 21px #12374b0d,0 1px 2px #12374b11;border:1px solid var(--edge);border-radius:14px;overflow-wrap:anywhere}
.sheethead{border-bottom:2px solid var(--navy);padding-bottom:13px;position:relative;margin-bottom:21px}
.sheethead small{font-size:.83em;letter-spacing:.05em;color:var(--sea);font-weight:750}
.sheethead h1{font-size:1.9em;line-height:1.35;font-weight:860;margin-top:3px;letter-spacing:.035em}
.sheethead .caption{font-size:.46em;display:inline-block;margin-left:14px;padding:4px 11px;vertical-align:middle;border-radius:6px;color:var(--sea);background:var(--pale);letter-spacing:.02em}
.sheethead img{display:block;width:92px;height:92px;object-fit:contain;margin:-10px 3px -12px}
.foot{border-top:1px solid var(--edge);font-size:.79em;color:#597485;padding-top:12px;margin-top:22px;flex-wrap:wrap;gap:5px}
h2{font-size:1.12em;line-height:1.6;letter-spacing:.02em}
section{margin:21px 0}
section>h2{margin-bottom:10px}
h2 em,.row em{font-style:normal;font-size:.82em;color:var(--sea);margin-left:12px;font-weight:650;letter-spacing:0}
.goal,.warn,.project,.exit,.keymemo{border-radius:9px;background:var(--pale);padding:14px 16px}
.warn{background:var(--sand);color:#714116}
.goal b,.warn b,.exit b{margin-right:10px}
.goal b,.key b,.stat i{color:var(--deep)}
.goal{border-left:4px solid var(--sea)}
.stat{padding:10px 0;border-bottom:1px dashed var(--edge);gap:14px;align-items:start}
.stat:last-child{border-bottom:0}
.stat>div{min-width:0}
.stat .range{font:700 .87em/1.8 ui-monospace,Menlo,monospace;color:var(--sea);width:5.2em;white-space:nowrap;flex:none}
.stat b:first-of-type{margin-right:10px}
.voyage .stat b{min-width:4.2em}
.voyage .stat{align-items:baseline}
.voyage .stat p{flex:1}
.indexgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px 14px}
.indexgrid article{border:1px solid var(--edge);border-radius:8px;padding:10px 12px}
.indexgrid .tag{font-size:.8em;color:var(--sea);font-weight:640;display:block}
.indexgrid article p{font-size:.94em;margin-top:.25em}
.project p,.exit p,.warn p+p{margin-top:5px}
.project{background:#f4f8f8}
.keymemo{background:#f7faf9;color:#375267;border:1px solid var(--edge);font-size:.93em}
.write{display:flex;align-items:center;gap:12px;white-space:nowrap;font-size:.87em;margin-bottom:16px}
.write i{display:block;border-bottom:1px solid #8b9eaa;height:1.7em;flex:1}
.write i:first-of-type{flex:1.35}
.questions article{border-bottom:1px dashed var(--edge);padding:15px 0}
.questions article:first-child{padding-top:0}
.questions .row{justify-content:flex-start;align-items:baseline;gap:7px}
.num{border-radius:7px;background:var(--navy);color:white;line-height:1.2;width:1.75em;height:1.75em}
.kind{color:var(--sea);font-weight:700;white-space:nowrap;font-size:.9em}
.taskbody{padding-left:2.05em}
.taskbody .choices,.mat{display:grid;gap:6px 18px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px;font-size:.93em}
.mat>div{display:grid;grid-template-columns:1fr;gap:5px}
.item{display:flex;gap:8px;align-items:baseline;white-space:pre-wrap}
.item b{flex:none;color:var(--sea);font:700 .96em/1.4 ui-monospace,Menlo,monospace}
.taskbody .short{grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr))}
pre{font-family:Menlo,Consolas,monospace;font-size:.84em;line-height:1.44;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:3;padding:10px 12px;background:#f1f5f7;color:#173850;border-radius:8px}
.taskbody pre{margin:8px 0}
.split{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:15px;align-items:center}
.split .choices{grid-template-columns:1fr}
.line{display:flex;gap:10px;align-items:flex-end;margin-top:7px;color:#415c70;font-size:.86em}
.line span{flex:1;display:block;border-bottom:1px solid #97abb3;height:1.7em}
.assignment{margin:17px 0}
.assignment h2{font-size:1.01em}
.assignment .line{margin-top:11px}
.assignment .line span{height:1.9em}
.key{line-height:1.58}
.key h2{font-size:1.04em}
.key .stat{gap:.72em}
.key p{font-size:.97em}
.key .keymemo{margin-top:.8em}
.sol{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:start}
.sol pre{font-size:.8em}
.sol .case{border-top:1px dashed var(--edge);margin:.6em 0;padding-top:.5em;font-size:.89em}
.case b{display:block;margin-bottom:5px}
.case pre{font-size:.96em;background:transparent;padding:0}
.case pre span{color:#577183}
.studycase pre{margin-top:.55em;background:#fff;border:1px solid var(--edge)}
.challenge .stat p+p{margin-top:.35em}
.challenge .stat small{display:block;color:var(--sea);font-size:.93em;font-weight:650}
.rewind{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.rewind b{color:var(--deep)}
#extra:not(:empty){margin-top:21px;background:white;padding:22px 28px;border:1px solid var(--edge);border-radius:14px}
#extra h2{margin-bottom:10px}
details{padding:11px 0;border-top:1px solid var(--edge)}
summary{font-weight:700;cursor:pointer}
details p,details pre{margin:.65em 0}
details[open] summary{color:var(--sea)}
details p b{margin-right:.6em}
#attribution{font-size:13px;color:#546d80;margin:17px auto 0;max-width:870px}
[aria-live]{min-height:1em}
@media screen and (max-width:1000px){
  .workspace{grid-template-columns:242px minmax(0,1fr)}
  main{padding-left:15px;padding-right:15px}
  .sheet{font-size:15px;padding:22px}
  aside{padding-left:11px}
  .top{padding:10px 14px}
  .top button{font-size:14px;padding:8px}
  nav button{padding:7px 10px;font-size:14px}
  .paging{margin-left:auto}
}
@media screen and (max-width:780px){
  .workspace{display:block}
  .fold{display:inline-flex;align-items:center;margin:0;color:white;background:#285068;border:0}
  .top{padding:8px 10px;gap:7px;flex-wrap:wrap}
  .brand{font-size:16px;gap:7px}
  .brand b{font-size:13px;padding-left:7px}
  .emblem{width:25px;height:25px}
  .top .group{margin-left:auto}
  .top button{font-size:13px;padding:7px 9px}
  aside{display:none;position:fixed;top:0;left:0;z-index:5;max-width:85vw;width:340px;height:100dvh;box-shadow:0 0 0 100vw #0a2e4877;padding:14px}
  aside.show{display:flex}
  aside .fold{display:inline-flex}
  .tools{gap:8px}
  .tools .paging{margin-left:auto}
  .paging button{font-size:13px}
  .sheet{padding:17px 14px;border-radius:10px}
  .sheethead img{width:62px;height:62px;margin-right:0}
  .sheethead h1{font-size:1.47em}
  .sheethead .caption{margin-left:.5em;font-size:.58em}
  .indexgrid,.sol,.split{grid-template-columns:1fr}
  .split{gap:0}
  .stat{flex-wrap:wrap;gap:5px 10px}
  .stat>div{flex:1}
  .voyage .stat p{flex:1 1 100%}
  .taskbody{padding-left:0}
  .taskbody .choices:not(.short){grid-template-columns:1fr}
  .write{gap:7px}
  main{padding:12px 9px 35px}
  #extra:not(:empty){padding:18px}
}
@page{size:A4;margin:12mm 14mm}
@media print{
  :root{background:white;--ink:#172833;--edge:#b5c7cb;--navy:#162e3d;--sea:#105c62}
  .top,aside,.tools,#extra,#attribution,.callout,.fold,.noprint{display:none!important}
  body,main,.workspace,.sheet{position:static;display:block;width:100%;max-width:none;box-shadow:none;padding:0;margin:0;border:0;border-radius:0}
  .sheet{font-size:10.5pt;line-height:1.52;min-height:268mm;display:flex;flex-direction:column}
  .sheethead{margin:0 0 3.5mm;padding-bottom:2.7mm}
  .sheethead img{width:18mm;height:18mm;margin:0 1mm -1mm 0}
  .sheethead h1{font-size:18pt}
  .sheethead small{font-size:9pt}
  .sheethead .caption{border:1px solid #b6caca}
  .foot{margin-top:auto;padding-top:2mm}
  .goal,.project,.warn,.keymemo,.exit{border:1px solid #b6caca;padding:2.5mm 3mm}
  section{margin:3.2mm 0}
  section>h2{margin-bottom:1.2mm}
  .stat{padding:1.8mm 0}
  .indexgrid{gap:2mm 3mm}
  .indexgrid article{padding:2mm 3mm}
  .write{margin:0 0 4mm}
  .num,.stat i{color:var(--ink);border:1px solid currentColor;background:white;width:1.7em;height:1.7em;font-size:1em}
  .questions article{padding:3mm 0}
  .taskbody .choices,.mat{gap:1mm 3mm;margin-top:1.5mm}
  .mat>div{gap:.5mm}
  .line,.assignment .line{margin-top:1.6mm}
  .line span,.assignment .line span{height:6.5mm}
  .assignment{margin:3.5mm 0}
  pre{border:1px solid #c8d5d9;padding:1.4mm 2mm;line-height:1.36}
  .taskbody pre{margin:1.4mm 0}
  .fillcode{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:4mm;align-items:center}
  .fillcode .line{margin-top:0}
  .options .line,.compact .order .line{margin-top:.8mm}
  .options .line span{height:4.5mm}
  .oral{font-size:9pt;line-height:1.44}
  .oral b{color:var(--sea)}
  .oral .indexgrid{gap:2mm 4mm}
  .case pre{border:none}
  .key{line-height:1.45}
  .sol{grid-template-columns:1.7fr 1fr;gap:3mm}
  .sol pre{font-size:8.7pt}
  .sol .case{font-size:9.5pt}
  .compact{font-size:10pt}
  .compact .questions article{padding:1.8mm 0}
  .compact .mat>div{gap:0}
  .compact section{margin:2.4mm 0}
  .compact .stat{padding:1.25mm 0}
  .compact .assignment{margin:2.5mm 0}
  .compact pre{font-size:8.25pt}
  .compact .assignment .line{margin-top:1mm}
  .compact .assignment .line span{height:6mm}
  .compact:not(.challenge) .assignment:last-child .line+.line{display:none}
  .sheet.challenge.compact .assignment .line span{height:6.3mm}
  .challenge .indexgrid article{padding:1.6mm 2.6mm}
  .challenge .project,.challenge .goal,.challenge .keymemo{padding:2.1mm 3mm}
  .challenge .stat{padding:1.35mm 0}
  .challenge .assignment .line span{height:7.5mm}
  .challenge .studycase pre{font-size:9pt}
  .sheet article,.goal,.warn,.project,pre,.assignment{break-inside:avoid}
}
`

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const icon = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const logo =
  '<svg class="emblem" viewBox="0 0 40 40" aria-hidden="true" fill="currentColor"><path d="M18 2 2 25h16zm4 4 14 19H22zM2 28h36l-6 7H9z"/><path fill="#7ADAD8" d="M1 37h38v2H1z"/></svg>'
const printIcon = icon('M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM17 11.5h1')
const saveIcon = icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')
const numbered = (n) => String(n).padStart(2, '0')
const types = { pick: '单选', fill: '填空', match: '配对', order: '排序' }
const line = (label) => `<div class="line">${label}<span></span></div>`
const sample = (x) => `<pre>${esc(x)}</pre>`
const tight = {
  plan: [],
  sheet: [5, 10, 11, 18, 23, 29, 33, 35],
  key: [11, 17, 19, 23],
}
function compose(s, mode, body) {
  const title = { plan: '40 分钟教案', sheet: '学生学案', key: '教师讲评' }[mode]
  const code =
    'GESP C++ · ' +
    s.grade +
    ' · ' +
    s.island +
    ' · 第 ' +
    s.number +
    ' 站' +
    (s.difficulty ? ' · ' + s.difficulty : '')
  return `<article class="sheet ${mode} ${tight[mode].includes(s.id) ? 'compact' : ''}${s.difficulty ? ' challenge' : ''}">
    <header class="sheethead"><div><small>${code}</small><h1>${esc(s.name)}<span class="caption">${title}</span></h1></div><img src="${mascot}" alt=""></header>
    <div class="sheetbody">${body}</div>
    <footer class="foot"><span>码力群岛　/　${title}</span><span>${mode === 'sheet' ? '完成后给最想再试一遍的题画颗星。' : '教师用页 · 请分发学生学案'}</span><b>${s.w + 1} – ${numbered(s.number)}</b></footer></article>`
}

// The extension has no programming project. Use one complete example for the
// board, and let each of the four lessons supply its own discussion question.
function challengePlan(s) {
  const size = (l) => lines(l.teach, 92) + lines(l.example, 84)
  const demo = [...s.lessons].sort((a, b) => size(a) - size(b))[0]
  const topics = [...new Set(s.lessons.map((l) => l.tags[0]))].join('、')
  const approach = {
    进阶: '找出决定答案的条件，分步写出推理过程。',
    困难: '比较两条解题思路，指出结论从哪一步开始分歧。',
    大师: '检验关键条件，尝试用反例说明结论的适用范围。',
  }[s.difficulty]
  const schedule = [
    ['00–04', '提出问题', '从《' + demo.title + '》开始。' + demo.ask + ' 先记录两种猜想。'],
    ['04–12', '教师示范', '展示下方示例，先遮住结论。请一名同学口述每一步的依据，再核对开场猜想。'],
    ['12–24', '独立闯关', '每题约 3 分钟。圈出题目中的条件，保留中间步骤，暂时拿不准的地方画问号。'],
    ['24–35', '同伴互评', '两人轮流讲两题，听的人用下方追问检查解释。选一处分歧，请全班核对依据。'],
    ['35–40', '离堂小试', '独立完成学案末尾的复盘。收齐后，按最需要重讲的题号分组，留作下次热身。'],
  ]
  return compose(
    s,
    'plan',
    `
    <p class="goal"><b>学习目标</b>围绕${esc(topics)}，${esc(approach)}</p>
    <section class="voyage"><h2>课堂安排<em>纸笔练习 · 每人一份学案</em></h2>
      ${schedule.map(([time, label, detail]) => `<div class="stat"><span class="range">${time}</span><b>${label}</b><p>${esc(detail)}</p></div>`).join('')}
    </section>
    <div class="project studycase"><h2>板书示范<em>${demo.code}　${esc(demo.title)}</em></h2>
      <p>${esc(demo.teach)}</p>${sample(demo.example)}</div>
    <section><h2>四关追问<em>对应学案第 1 至 4 题</em></h2><div class="indexgrid">
      ${s.lessons
        .map(
          (l) => `<article><span class="tag">${l.code}　大纲 ${l.refs.map((n) => '(' + n + ')').join(' ')}</span>
        <b>${esc(l.title)}</b><p>${esc(l.ask)}</p></article>`
        )
        .join('')}
    </div></section>
    <div class="rewind"><b>收课检查</b>□ 四题都有判断依据　□ 能回应同伴追问　□ 能独立复核一题</div>`
  )
}

function plan(s) {
  if (s.difficulty) return challengePlan(s)
  const [goal, hook, demo, team, , , exit] = s.plan
  const schedule = [
    ['00–04', '导入', hook],
    ['04–14', '教师示范', demo],
    ['14–24', '同伴练习', team],
    [
      '24–36',
      '编程挑战',
      s.id === 0
        ? '打开《向大海问好》，对照信号修改双引号内的文字。交换后运行并圈出差异。没有电脑就手写输出语句，互相核对。'
        : '打开《' +
          s.problem.title +
          '》，每组先写一个输入并预测结果，交换后运行。失败时只改一处再试。没有电脑就手推程序。',
    ],
    ['36–40', '离堂小试', exit],
  ]
  return compose(
    s,
    'plan',
    `
    <p class="goal"><b>学习目标</b>${esc(goal)}</p>
    <section class="voyage"><h2>课堂安排<em>两人一组 · 一份学案 / 人</em></h2>
      ${schedule.map(([time, label, detail]) => `<div class="stat"><span class="range">${time}</span><b>${label}</b><p>${esc(detail)}</p></div>`).join('')}
    </section>
    <section><h2>四关追问<em>开口说清推理过程</em></h2>
      <div class="indexgrid">${s.lessons
        .map(
          (l) => `<article>
        <span class="tag">${l.code}　大纲 ${l.refs.map((n) => '(' + n + ')').join(' ')}</span>
        <b>${esc(l.title)}</b><p>${esc(l.ask)}</p></article>`
        )
        .join('')}</div>
    </section>
    <div class="project"><h2>上机任务<em>${esc(s.problem.title)}</em></h2><p>${esc(s.problem.q)}</p>
      <p><b>需要提示时　</b>${esc(s.problem.hint)}</p></div>
    <section><h2>收课检查</h2><p>□ 四关都能说出理由　　□ 预测与运行结果相符　　□ 能独立完成离堂题</p>
      <p>仍有困难的同学先复盘一道错题，能独立完成的同学再给伙伴设计${s.id === 0 ? '一句新的问候语' : '一组边界输入'}。</p></section>
  `
  )
}

function question(q, i) {
  const item = (x, j, number = false) =>
    `<div class="item"><b>${number ? j + 1 : letter(j)}</b><span>${esc(x)}</span></div>`
  const content =
    q.type === 'match'
      ? `<div class="mat"><div>${q.left.map((x, j) => item(x, j, true)).join('')}</div><div>${q.list.map((x, j) => item(x, j)).join('')}</div></div>`
      : q.list
        ? `<div class="choices ${q.list.every((x) => x.length <= 7) ? 'short' : ''}">${q.list.map((x, j) => item(x, j)).join('')}</div>`
        : ''
  const where = { match: '请按左列顺序写字母', order: '请按顺序写字母', pick: '选择', fill: '填写' }[q.type]
  return `<article><div class="row"><b class="num">${i + 1}</b><span class="kind">${types[q.type]}</span><span>${esc(q.question)}</span></div>
    <div class="taskbody ${q.type === 'pick' ? 'options' : q.type === 'fill' && q.code ? 'fillcode' : q.type}"><div class="${q.code && content ? 'split' : ''}">${q.code ? sample(q.code) : ''}${content}</div>
      ${line(where)}</div></article>`
}

function worksheet(s) {
  if (s.difficulty)
    return compose(
      s,
      'sheet',
      `
    <div class="write">班级<i></i>姓名<i></i>日期<i></i></div>
    <div class="questions">${s.lessons.map((l, i) => question(l.q, i)).join('')}</div>
    <section class="assignment"><h2>离堂小试<em>回看四题，任选一题写出依据</em></h2>
      ${line('我选第几题')}${line('我用到的条件')}${line('我是这样推理的')}${line('')}${line('我的检查方法')}
    </section>`
    )
  return compose(
    s,
    'sheet',
    `
    <div class="write">班级<i></i>姓名<i></i>日期<i></i></div>
    <div class="questions">${s.lessons.map((l, i) => question(l.q, i)).join('')}</div>
    <section class="assignment"><h2>上机任务<em>${esc(s.problem.title)}</em></h2>
      <p>${esc(s.problem.q)}</p>
      ${line(s.problem.tests[0][0] ? '我设计的输入' : '我的输出语句')}${line('我预测的输出')}
    </section>
    <section class="assignment"><h2>离堂小试</h2><p>${esc(s.plan[6])}</p>
      ${line('我的想法')}${line('')}</section>`
  )
}

function key(s) {
  if (s.difficulty)
    return compose(
      s,
      'key',
      `
    <p class="goal"><b>讲评顺序</b>先让学生说出判断依据，再核对答案。追问时暂时遮住参考回应。</p>
    <section><h2>学案讲评<em>题号与选项对应学生页</em></h2>
      ${s.lessons
        .map(
          (l, i) => `<div class="stat"><i>${i + 1}</i><div><small>${l.code}　${esc(l.title)}</small>
        <b>${esc(l.key)}</b><p>${esc(l.why)}</p></div></div>`
        )
        .join('')}
    </section>
    <section><h2>四关追问参考<em>让学生用自己的话解释</em></h2>
      ${s.lessons.map((l, i) => `<div class="stat"><i>${i + 1}</i><div><b>${esc(l.ask)}</b><p>${esc(l.guide)}</p></div></div>`).join('')}
    </section>
    <p class="keymemo"><b>离堂题参考　</b>按学生自选的题号核对上方讲评。能找全条件、解释关键步骤、独立复核各记一项。只写结果时，请学生补上省略的那一步。</p>`
    )
  const p = s.problem
  const cases = p.tests.length > 1 ? [p.tests[0], p.tests.at(-1)] : p.tests
  return compose(
    s,
    'key',
    `
    <div class="warn"><p><b>试着找错</b>“${esc(s.plan[4])}”</p><p><b>用例子纠正</b>${esc(s.plan[5])}</p></div>
    <section><h2>学案讲评<em>题号和选项与学生页一致</em></h2>
      ${s.lessons.map((l, i) => `<div class="stat"><i>${i + 1}</i><div><b>${esc(l.key)}</b><p>${esc(l.why)}</p></div></div>`).join('')}
      <p class="keymemo"><b>离堂题参考　</b>${esc(s.plan[7])}</p>
    </section>
    <section><h2>${esc(p.title)}<em>C++11 参考程序</em></h2>
    <div class="sol">${sample(p.solution.trim())}<div><b>讲解线索</b><p>${esc(p.hint)}</p>
      ${cases.map(([input, output], i) => `<div class="case"><b>测试 ${i + 1}</b><pre><span>输入</span>　${esc(input || '（无）')}\n<span>输出</span>　${esc(output)}</pre></div>`).join('')}
    </div></div></section>
    <section class="oral"><h2>四关追问参考</h2><div class="indexgrid">${s.lessons.map((l) => `<p><b>${l.code}　</b>${esc(l.guide)}</p>`).join('')}</div></section>`
  )
}

const extra = (s) =>
  `<h2>展开备课材料<em>仅在屏幕显示</em></h2>` +
  s.lessons
    .map(
      (l) => `
  <details><summary>${l.code}　${esc(l.title)}</summary>
  <p class="muted">${esc(l.tags.join(' · '))}</p><p>${esc(l.teach)}</p>${sample(l.example)}
  <p><b>课堂追问</b>${esc(l.ask)}</p><p><b>参考回应</b>${esc(l.guide)}</p></details>`
    )
    .join('')
const serialized = collection.map((s) => ({
  id: s.id,
  w: s.w,
  grade: s.grade,
  island: s.island,
  name: s.name,
  number: s.number,
  difficulty: s.difficulty,
  refs: [...new Set(s.lessons.flatMap((l) => l.refs))],
  search: [
    s.grade,
    s.island,
    s.name,
    s.difficulty || '基础',
    s.problem?.title,
    ...s.lessons.flatMap((l) => [l.code, l.title, ...l.tags, ...l.refs.map((n) => syllabus[s.w][n - 1])]),
  ].join(' '),
  plan: plan(s),
  sheet: worksheet(s),
  key: key(s),
  extra: extra(s),
}))
// Remove the repeated 106 KiB image URI from the inline data. Only reinsert it
// when rendering the one selected page.
const embedded = JSON.stringify({ stations: serialized, syllabus, grades })
  .replaceAll(mascot, '__CAT__')
  .replaceAll('<', '\\u003c')

function app({ stations, syllabus, grades }, mascot) {
  const el = (id) => document.getElementById(id)
  const nav = document.querySelectorAll('nav button')
  const query = el('query'),
    grade = el('grade'),
    refs = el('ref')
  const norm = (v) => v.normalize('NFKC').toLowerCase().replace(/\s/g, '')
  // Keep ID order for printing. The interactive catalogue follows the voyage.
  const menu = [...stations].sort((a, b) => a.w - b.w || a.number - b.number)
  let active = 0,
    mode = 'plan',
    filtered = menu

  for (let g = 0; g < 4; g++) {
    grade.add(new Option(grades[g], g))
    const group = document.createElement('optgroup')
    group.label = grades[g]
    syllabus[g].forEach((name, i) =>
      group.append(new Option(grades[g] + ' (' + (i + 1) + ') ' + name, g + '-' + (i + 1)))
    )
    refs.append(group)
  }
  function rebuild() {
    const q = norm(query.value),
      target = Number(refs.value.split('-')[1])
    filtered = menu.filter(
      (s) =>
        (grade.value === '' || s.w === Number(grade.value)) &&
        (!target || s.refs.includes(target)) &&
        (!q || norm(s.search).includes(q))
    )
    el('hits').textContent = '找到 ' + filtered.length + ' / ' + stations.length + ' 站'
    const list = el('list')
    list.replaceChildren()
    let last = -1
    for (const s of filtered) {
      if (s.w !== last) {
        const title = document.createElement('h3')
        title.textContent = s.grade + '　' + s.island
        list.append(title)
        last = s.w
      }
      const btn = document.createElement('button')
      btn.dataset.id = s.id
      const num = document.createElement('i')
      num.textContent = String(s.number).padStart(2, '0')
      const title = document.createElement('b')
      title.textContent = (s.difficulty ? s.difficulty + ' · ' : '') + s.name
      const sub = document.createElement('small')
      sub.textContent =
        '第 ' +
        (s.id + 1) +
        ' 页　大纲 ' +
        s.refs
          .slice()
          .sort((a, b) => a - b)
          .map((n) => '(' + n + ')')
          .join(' ')
      title.append(sub)
      btn.append(num, title)
      btn.onclick = () => {
        openMenu(false)
        select(s.id)
      }
      list.append(btn)
    }
    if (!filtered.length) {
      list.textContent = '没有匹配的航站。换一个关键词或清空筛选。'
      el('prev').disabled = el('next').disabled = true
    } else {
      if (!filtered.some((s) => s.id === active)) active = filtered[0].id
    }
    render(false)
  }

  function select(id) {
    if (id === undefined) return
    active = id
    render()
  }
  function render(scroll = true) {
    const s = stations[active]
    const at = filtered.indexOf(s)
    for (const id of ['print', 'printStudent', 'export']) el(id).disabled = at === -1
    el('paper').hidden = el('extra').hidden = at === -1
    el('empty').hidden = at !== -1
    document.title =
      '自用版 · ' +
      s.grade +
      '第' +
      s.number +
      '站 · ' +
      s.name +
      ' · ' +
      { plan: '教案', sheet: '学生学案', key: '教师讲评' }[mode]
    el('paper').innerHTML = s[mode].replace('__CAT__', mascot)
    el('extra').innerHTML = mode === 'sheet' ? '' : s.extra
    el('attribution').hidden = mode === 'sheet'
    el('notice').hidden = mode !== 'sheet'
    el('export').hidden = mode !== 'sheet'
    el('print').hidden = mode === 'sheet'
    el('printName').textContent = mode === 'plan' ? '打印教案' : '打印讲评'
    el('prev').disabled = at <= 0
    el('next').disabled = at === -1 || at === filtered.length - 1
    for (const btn of nav) btn.setAttribute('aria-pressed', btn.dataset.mode === mode)
    for (const btn of el('list').querySelectorAll('button'))
      btn.setAttribute('aria-current', Number(btn.dataset.id) === active)
    const target = el('list').querySelector('[aria-current=true]')
    if (scroll && target) target.scrollIntoView({ block: 'nearest' })
    window.scrollTo(0, 0)
  }
  function openMenu(open) {
    el('menu').classList.toggle('show', open)
    el('toggle').setAttribute('aria-expanded', open)
    if (open) query.focus()
  }
  function clear() {
    query.value = grade.value = refs.value = ''
    rebuild()
  }
  function jump(step) {
    const at = filtered.findIndex((s) => s.id === active)
    select(filtered[at + step]?.id)
  }
  function exportStudent() {
    if (mode !== 'sheet') return
    // Copy the student DOM only. No script tags, teacher notes, hidden answers
    // or metadata from the full book are sent to the student file.
    const html =
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      document.title +
      '</title><style>' +
      document.querySelector('style').textContent +
      '@media screen{body{padding:16px 0}.sheet{margin:auto}}</style><body>' +
      el('paper').innerHTML +
      '</body></html>'
    const a = document.createElement('a')
    a.download = document.title + '.html'
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=UTF-8' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  for (const b of nav)
    b.onclick = () => {
      mode = b.dataset.mode
      render()
    }
  el('prev').onclick = () => jump(-1)
  el('next').onclick = () => jump(1)
  el('reset').onclick = clear
  el('toggle').onclick = () => openMenu(true)
  el('close').onclick = () => openMenu(false)
  grade.onchange = () => {
    refs.value = ''
    rebuild()
  }
  refs.onchange = () => {
    if (refs.value) grade.value = refs.value.split('-')[0]
    rebuild()
  }
  query.oninput = rebuild
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') openMenu(false)
    if (e.target.matches('input,select') || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowRight') jump(1)
    if (e.key === 'ArrowLeft') jump(-1)
  })
  document.addEventListener('pointerdown', (e) => {
    if (el('menu').classList.contains('show') && !el('menu').contains(e.target)) openMenu(false)
  })
  el('print').onclick = () => window.print()
  el('printStudent').onclick = async () => {
    mode = 'sheet'
    render()
    await document
      .querySelector('.sheethead img')
      .decode()
      .catch(() => {})
    if (mode === 'sheet') window.print()
  }
  el('export').onclick = exportStudent
  rebuild()
}

const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>码力群岛 · 自用版 · 教师备课本</title><style>${styles}</style></head>
<body>
<header class="top">
  <div class="brand">${logo}码力群岛 <b>教师备课本</b></div>
  <button id="toggle" class="fold" aria-expanded="false" aria-controls="menu">选课目录</button>
  <div class="group">
    <button id="print">${printIcon}<span id="printName">打印教案</span></button>
    <button id="export" hidden>${saveIcon}导出无答案学案</button>
    <button id="printStudent" class="primary">${printIcon}打印学生学案</button>
  </div>
</header>
<div class="workspace">
  <aside id="menu">
    <div class="searchhead"><b>选课目录</b><button class="small" id="reset">清空筛选</button><button class="fold" id="close">关闭</button></div>
    <div class="filters">
      <input id="query" type="search" aria-label="搜索知识点和课程" placeholder="搜索知识点、关名或关卡号">
      <div class="pair"><select id="grade" aria-label="认证等级"><option value="">全部等级</option></select>
      <select id="ref" aria-label="大纲知识点详述编号"><option value="">大纲编号</option></select></div>
    </div>
    <div id="hits" class="muted" aria-live="polite"></div><div id="list"></div>
  </aside>
  <main>
    <div class="tools">
      <nav aria-label="备课视图">
        <button data-mode="plan">课堂教案</button><button data-mode="sheet">学生学案</button><button data-mode="key">答案与错因</button>
      </nav>
      <div class="paging"><button id="prev">‹ 上一站</button><button id="next">下一站 ›</button></div>
    </div>
    <p class="callout" id="notice" hidden>分发给学生时，请打印本页或导出无答案学案。整本备课本含教师答案。</p>
    <p class="callout" id="empty" hidden>暂无符合条件的课程，请在选课目录中调整筛选。</p>
    <div id="paper"></div>
    <div id="extra"></div>
    <p id="attribution">大纲编号对应 <a href="https://gesp.ccf.org.cn/101/attach/1725701770182688.pdf" target="_blank" rel="noopener">CCF GESP 认证标准</a> 各级“知识点详述”，依据 <a href="https://gesp.ccf.org.cn/101/1002/10255.html" target="_blank" rel="noopener">2026 年 1 月修订说明</a>。本站教案与练习为原创，非官方试题。按 ← → 切换航站。建议使用 A4 纵向打印，关闭浏览器页眉和页脚。</p>
  </main>
</div>
<script>(${app.toString()})(${embedded},${JSON.stringify(mascot)})</script>
<script type="text/plain" id="licenses">${readFileSync(new URL('../LICENSE', import.meta.url), 'utf8')}</script>
</body></html>`
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true })
writeFileSync(new URL('../dist/教师备课本.html', import.meta.url), html)
console.log(
  'dist/教师备课本.html · ' + collection.length + ' 站 · ' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KiB'
)
