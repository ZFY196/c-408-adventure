// 在主程序中按场景逐帧播放。代码行号从 1 开始，格子下标从 0 开始。
(function () {
  'use strict';

  function frame(line, note, values, active, output) {
    const cells = Object.entries(values).map(([name, value]) => [name, String(value)]);
    const result = { line, note, cells, active };
    if (output !== undefined) result.output = output;
    return result;
  }

  function pointer(target) {
    const v = { x: 3, y: 6 };
    const address = '&' + target;
    const old = v[target];
    const frames = [
      frame(1, '准备两个整数。x 和 y 各有自己的存放位置。', v, [0, 1])
    ];
    v.p = address;
    frames.push(frame(2, '把 ' + target + ' 的地址交给指针 p。格子用 ' + address + ' 表示这个地址。', v, [2]));
    v.old = old;
    frames.push(frame(3, '顺着 p 找到 ' + target + '，读出 ' + old + '，复制到 old。', v, [3]));
    v[target] += 2;
    frames.push(frame(4, '把 ' + (old + 2) + ' 写回 p 指向的 ' + target + '。p 保存的地址没变。', v, [target === 'x' ? 0 : 1]));
    frames.push(frame(5, '按 x、y 的顺序输出，只有 ' + target + ' 增加了 2。', v, [0, 1], v.x + ' ' + v.y));
    return {
      label: 'p 指向 ' + target,
      code: [
        'int x = 3, y = 6;',
        'int *p = ' + address + ';',
        'int old = *p;',
        '*p = old + 2;',
        'printf("%d %d", x, y);'
      ], frames
    };
  }

  function argument(byAddress) {
    const arg = byAddress ? '&x' : 'x';
    const signature = byAddress ? 'int *p' : 'int a';
    const dest = byAddress ? '*p' : 'a';
    const after = byAddress ? 5 : 3;
    return {
      label: byAddress ? '传入 &x' : '传入 x',
      code: [
        'void add(' + signature + ') {',
        '  ' + dest + ' += 2;',
        '}',
        'int main(void) {',
        '  int x = 3;',
        '  add(' + arg + ');',
        '  printf("%d", x);',
        '  return 0;',
        '}'
      ],
      frames: [
        frame(5, '程序从 main 开始。先把整数 3 存入 x。', { x: 3 }, [0]),
        frame(1, byAddress ? '调用 add 时，把 x 的地址复制给参数 p。' : '调用 add 时，把 x 的值 3 复制给参数 a。',
          byAddress ? { x: 3, p: '&x' } : { x: 3, a: 3 }, [1]),
        frame(2, byAddress ? '通过 *p 找到 x，在原处加 2。p 仍指向 x。' : '只给 a 加 2。它有自己的格子，x 保持原值。',
          byAddress ? { x: 5, p: '&x' } : { x: 3, a: 5 }, [byAddress ? 0 : 1]),
        frame(6, 'add 执行完毕，参数的格子消失了。回到 main，x 为 ' + after + '。', { x: after }, [0]),
        frame(7, '输出 main 里的 x，结果为 ' + after + '。', { x: after }, [0], String(after))
      ]
    };
  }

  function structure(member) {
    const v = { 'a.x': 2, 'a.y': 5 };
    const frames = [
      frame(1, '这行给结构体类型取名 Pt，规定每个点都有整数成员 x 和 y。', { 类型: 'Pt', 成员1: 'x', 成员2: 'y' }, [0, 1, 2]),
      frame(2, '按声明顺序初始化点 a，先给 x 赋 2，再给 y 赋 5。', v, [0, 1])
    ];
    v['b.x'] = v['a.x'];
    v['b.y'] = v['a.y'];
    frames.push(frame(3, '新建点 b，把 a 的两个成员分别复制过去。', v, [2, 3]));
    v['b.' + member] += 1;
    frames.push(frame(4, '只把 b 的 ' + member + ' 坐标增加 1。点 a 还是原来的位置。', v, [member === 'x' ? 2 : 3]));
    frames.push(frame(5, '依次输出 b 的横坐标和纵坐标。切换场景，对比哪个坐标改变了。', v, [2, 3],
      v['b.x'] + ',' + v['b.y']));
    return {
      label: member === 'x' ? '向右一步' : '向上一步',
      code: [
        'typedef struct { int x, y; } Pt;',
        'Pt a = {2, 5};',
        'Pt b = a;',
        'b.' + member + ' += 1;',
        'printf("%d,%d", b.x, b.y);'
      ], frames
    };
  }

  function linked(connect) {
    const next = connect ? '&b' : 'NULL';
    const v = { 'b.val': 9, 'b后继': 'NULL' };
    const frames = [
      frame(1, '约定用 Node 表示 struct Node，方便后面写指针。', { 类型: 'Node' }, [0]),
      frame(5, '结点有两个成员，val 存整数，next 存后继，也就是下一个结点的地址。', { 成员1: 'val', 成员2: 'next' }, [0, 1]),
      frame(6, '先建结点 b，值为 9。它的 next 为空，后面没有结点。', v, [0, 1])
    ];
    v['a.val'] = 3;
    v['a后继'] = next;
    frames.push(frame(7, connect ? '建结点 a，把 b 的地址存入 a.next。现在可以从 a 走到 b。' :
      '建结点 a，a.next 为空。虽然 b 存在，但 a 没有连到它。', v, [2, 3]));
    v.p = '&a';
    frames.push(frame(8, 'p 先指向 a，此时 p->val 为 3。', v, [4]));
    if (connect) v.p = '&b';
    frames.push(frame(9, connect ? 'p->next 有地址，于是 p 沿着连接走到 b。' : 'p->next 为空，跳过赋值。p 仍然指向 a。', v, [3, 4]));
    frames.push(frame(10, connect ? 'p 现在指向 b，输出 b.val 的值 9。' : 'p 还在 a，输出 a.val 的值 3。', v, [connect ? 0 : 2], connect ? '9' : '3'));
    return {
      label: connect ? 'a 连到 b' : 'a 到此为止',
      code: [
        'typedef struct Node Node;',
        'struct Node {',
        '  int val;',
        '  Node *next;',
        '};',
        'Node b = {9, NULL};',
        'Node a = {3, ' + next + '};',
        'Node *p = &a;',
        'if (p->next) p = p->next;',
        'printf("%d", p->val);'
      ], frames
    };
  }

  function recursion(start) {
    const v = {};
    const frames = [];
    function sum(n) {
      const name = 'sum' + n;
      const index = start - n;
      v[name] = '?';
      frames.push(frame(1, index === 0 ? 'main 调用 sum(' + n + ')。每一格代表一次函数调用，问号表示结果待定。' :
        '进入新的一层，这一层的 n 是 ' + n + '。上层还在等结果。', v, [index]));
      if (n === 0) {
        v[name] = 0;
        frames.push(frame(2, '到达出口，sum(0) 直接返回 0，无需再调用自己。', v, [index]));
        return 0;
      }
      v[name] = n + '+?';
      frames.push(frame(3, 'n 不为 0。要算 ' + n + ' 加几，先等 sum(' + (n - 1) + ') 返回。', v, [index]));
      const smaller = sum(n - 1);
      v[name] = n + smaller;
      frames.push(frame(3, '回到 sum(' + n + ')，算出 ' + n + ' + ' + smaller + ' = ' + v[name] + '，把结果返回上一层。', v, [index]));
      return v[name];
    }
    v.s = sum(start);
    frames.push(frame(6, '回到 main，最外层的返回值存入 s。前面的格子保留每层的计算记录。', v, [start + 1]));
    frames.push(frame(7, '输出从 1 累加到 ' + start + ' 的和，结果为 ' + v.s + '。', v, [start + 1], String(v.s)));
    return {
      label: 'sum(' + start + ')',
      code: [
        'int sum(int n) {',
        '  if (n == 0) return 0;',
        '  return n + sum(n - 1);',
        '}',
        'int main(void) {',
        '  int s = sum(' + start + ');',
        '  printf("%d", s);',
        '  return 0;',
        '}'
      ], frames
    };
  }

  function cost(n) {
    const v = { n };
    const frames = [
      frame(1, '本次把输入规模 n 设为 ' + n + '。观察循环里的加 1 各执行几次。', v, [0])
    ];
    v.a = 0;
    v.b = 0;
    frames.push(frame(2, '用 a 记录单层循环的次数，用 b 记录双层循环里最内层的次数。', v, [1, 2]));
    for (let i = 0; i < n; ++i) {
      ++v.a;
      frames.push(frame(4, '单层循环，i 为 ' + i + '。执行一次 ++a，累计 ' + v.a + ' 次。', v, [1]));
    }
    for (let i = 0; i < n; ++i) {
      v.b += n;
      frames.push(frame(7, '外层 i 为 ' + i + '，这轮内层完整跑了 ' + n + ' 次，++b 累计执行 ' + v.b + ' 次。', v, [2]));
    }
    frames.push(frame(8, '单层共 ' + n + ' 次，双层共 ' + n + ' × ' + n + ' = ' + v.b + ' 次。切换 n 看增长幅度。', v, [1, 2], v.a + ' ' + v.b));
    return {
      label: 'n = ' + n,
      code: [
        'int n = ' + n + ';',
        'int a = 0, b = 0;',
        'for (int i = 0; i < n; ++i)',
        '  ++a;',
        'for (int i = 0; i < n; ++i)',
        '  for (int j = 0; j < n; ++j)',
        '    ++b;',
        'printf("%d %d", a, b);'
      ], frames
    };
  }

  window.MEMORY_LESSONS = [
    {
      title: '地址与指针',
      goal: '如果 p 存着 x 的地址，写 `*p = 5` 就能把 x 改成 5。',
      points: [
        ['&x', '变量住在内存里。x 表示这个位置里的数，`&x` 取得这个位置的地址，像查到一个门牌号。'],
        ['int *p', '声明一个能指向整数的指针 p。用 `int *p = &x;` 初始化后，p 保存着 x 的地址。'],
        ['*p', '在表达式里，星号表示沿地址找到变量，这叫解引用。右边的 `*p` 能读值，左边的 `*p` 能写值。']
      ],
      tip: '使用 *p 前，先确认 p 指向仍然有效的整数。刚声明却没有赋值的局部指针不能直接解引用。',
      level: 5,
      demo: [pointer('x'), pointer('y')],
      quiz: {
        q: '执行 `int m = 4; int *q = &m; *q = 7;` 后，m 和 q 分别是什么？',
        options: ['4 和 7', '7 和 &m', '7 和 7', '4 和 &m'], answer: 1,
        hint: '看赋值号左边，写入的是 q 本身，还是 q 指向的格子？',
        why: 'q 始终保存 m 的地址。通过 *q 写入 7，就改变了 m 的值。'
      }
    },
    {
      title: '函数参数与指针',
      goal: '给函数传 x，函数收到数值的副本。传 &x，函数能通过地址修改 x。',
      points: [
        ['形参与实参', '调用 `add(x)` 时提供的 x 叫实参。函数定义 `void add(int a)` 里的 a 叫形参。'],
        ['传值', 'C 把实参的值复制给形参。改动形参 a 只影响它自己的格子，函数结束后这个格子就消失了。'],
        ['传地址', '传入 `&x` 时，复制的是地址。形参 p 拿到同一个地址，执行 `*p += 2` 就能给原来的 x 加 2。'],
        ['void', '函数名前的 void 表示函数不返回值。它依然可以通过指针修改调用者的变量。']
      ],
      tip: '408 手写交换函数时，若要直接改动两个整数，形参可以用 int *，调用时把两个整数的地址传进去。',
      level: 6,
      demo: [argument(false), argument(true)],
      quiz: {
        q: '已知 `void set(int *a){ *a = 8; }` 和 `int k = 1;`，怎样调用才能把 k 改成 8？',
        options: ['set(k);', 'set(8);', 'set(*k);', 'set(&k);'], answer: 3,
        hint: '形参 a 要保存一个整数的地址。哪一个运算符能取得 k 的地址？',
        why: '把 &k 传给 a，函数通过 *a 就能改写 k。k 本身是整数，不能对它解引用。'
      }
    },
    {
      title: '结构体与 typedef',
      goal: '把横坐标 x 和纵坐标 y 放进同一个点 a，用 `a.x` 读取横坐标。',
      points: [
        ['struct', '结构体把一组有关联的数据放在一起。每一项都叫成员，有自己的名字和类型，成员之间可以类型不同。'],
        ['typedef', '用 typedef 给类型起别名，例如把点的类型叫作 Pt。之后写 `Pt a;` 才创建了一个名叫 a 的点。'],
        ['成员访问 .', '点号前面写结构体变量，后面写成员名。比如 `a.y = 4;` 只把 a 的纵坐标改成 4。'],
        ['整体复制', '写 `Pt b = a;` 就能把 a 的成员值复制到 b。在这个例子里，改动 b 的坐标不影响 a。']
      ],
      tip: '结构体定义的右花括号后要有分号。用 typedef 时，别名写在右花括号和分号之间。',
      level: 7,
      demo: [structure('x'), structure('y')],
      quiz: {
        q: '已有 `typedef struct { int id, score; } Stu;` 和 `Stu s = {7, 90};`。怎样只把成绩改成 95？',
        options: ['s.score = 95;', 's.id = 95;', 'Stu.score = 95;', 'score.s = 95;'], answer: 0,
        hint: '先找到实际存数据的结构体变量，再看看哪个成员代表成绩。',
        why: 'Stu 是类型，s 才是变量。s.score 表示成绩，s.id 表示编号。'
      }
    },
    {
      title: '结构体指针与链表',
      goal: 'a.next 存着 b 的地址时，执行 `p = p->next` 就能让 p 从 a 移到 b。',
      points: [
        ['结点', '链表由一个个结构体结点连接而成。示例用 val 存数据，用 next 存下一个结点的地址。'],
        ['->', '手里有结点 a，用 `a.val`。手里有指向它的指针 p，用 `p->val`，这和 `(*p).val` 相同。'],
        ['next', '当 p 指向 a，`p->next` 就是 a.next。把它赋给 p 可以走向后继，原来的连接保持不变。'],
        ['NULL', '空指针 NULL 表示没有指向任何结点。末尾结点的 next 为空，`if (p->next)` 在这里判断后面还有没有结点。']
      ],
      tip: '读取 p->next 前，必须先确定 p 本身有效。演示中 p 已经指向 a。遍历整条链时常写 while (p != NULL)。',
      level: 7,
      demo: [linked(true), linked(false)],
      quiz: {
        q: 'p 指向一个有效结点，且 `p->next == NULL`。执行 `p = p->next;` 后，p 是什么？',
        options: ['原结点的地址', '原结点的值', 'NULL', '首结点的地址'], answer: 2,
        hint: '先读取赋值号右边的 next 成员，再把它存入 p。',
        why: '末尾结点的后继是 NULL。移动后 p 为空，不能再执行 p->val。'
      }
    },
    {
      title: '递归与返回',
      goal: '求 1 到 3 的和时，先算 3 加上 1 到 2 的和，直到遇到可以直接返回的情况。',
      points: [
        ['递归调用', '函数在自己的代码中再次调用自己。每次调用都有自己的参数 n，上一层会暂停，等待下一层返回。'],
        ['递归出口', '对于非负整数，求和到 0 时直接返回 0。每次把 n 减 1，让问题越来越小，最终能到达出口。'],
        ['逐层返回', '最深一层先返回。比如 sum(1) 得到 sum(0) 的结果 0，算出 1，再把 1 交给等候中的 sum(2)。']
      ],
      tip: '408 二叉树遍历常把空树作为递归出口。先写清遇到空结点怎么办，再处理左右子树。',
      level: 11,
      demo: [recursion(2), recursion(3)],
      quiz: {
        q: '定义 `int f(int n){ if(n == 0) return 1; return 2 * f(n-1); }`，f(2) 返回几？',
        options: ['0', '1', '2', '4'], answer: 3,
        hint: '写下 f(0) 的值，再依次求 f(1) 和 f(2)。',
        why: 'f(0) 返回 1。上一层算 2 × 1 得 2，最外层再算 2 × 2 得 4。'
      }
    },
    {
      title: '时间与空间复杂度',
      goal: '输入规模 n 从 2 翻倍到 4，单层循环执行次数翻倍，两层各跑 n 次的循环则变为 4 倍。',
      points: [
        ['时间复杂度', '看输入规模 n 增大时，关键操作的执行次数怎样增长。用大 O 表示增长量级，通常省略常数倍和低次项。'],
        ['O(1) 与 O(n)', '固定读取首元素一次是常量级 O(1)。把 n 个数从头到尾扫一次是线性级 O(n)，扫两遍仍是 O(n)。'],
        ['O(n²)', '外层跑 n 次，每一轮里内层又跑 n 次，总共 n × n 次。再加一次线性扫描，整体仍是平方级 O(n²)。'],
        ['辅助空间', '只增加几个计数变量需要 O(1) 空间。另开 n 个整数的数组需要 O(n) 空间，递归调用占的栈空间也要算。']
      ],
      tip: '408 大题写完算法后，分别说明时间和辅助空间。示例把一次完整的内层循环合成一步，步数和实际运算次数要分开看。',
      level: 8,
      demo: [cost(2), cost(4)],
      quiz: {
        q: '用一个变量保存当前最大值，依次检查长度为 n 的非空数组。时间和辅助空间分别是什么量级？',
        options: ['O(1)，O(n)', 'O(n)，O(1)', 'O(n)，O(n)', 'O(n²)，O(1)'], answer: 1,
        hint: '每个元素看几次？除了原本的输入数组，还有没有新开一个随 n 变长的数组？',
        why: '一次扫描的工作量随 n 线性增长，只需固定数量的变量保存最大值和下标。输入数组不计入辅助空间。'
      }
    }
  ];
})();
