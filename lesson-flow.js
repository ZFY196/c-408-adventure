(() => {
  "use strict";

  // 每一帧都保存当时的值，后续循环不会改动之前的画面。
  function step(line, note, state, active, output) {
    const cells = Object.entries(state).map(([name, value]) => [name, String(value)]);
    const frame = { line, note, cells, active };
    if (output !== undefined) frame.output = String(output);
    return frame;
  }

  function logic(x) {
    const inside = Number(x >= 1 && x <= 5);
    const edge = Number(x === 1 || x === 5);
    const out = 1 - inside;
    const diff = Number(x !== 5);
    return {
      label: "x = " + x,
      code: [
        "int x = " + x + ";",
        "int in = (x >= 1 && x <= 5);",
        "int edge = (x == 1 || x == 5);",
        "int out = !in;",
        "int diff = (x != 5);"
      ],
      frames: [
        step(1, "把 " + x + " 放进 x。下面每个判断都会得到 1 或 0。", { x }, [0]),
        step(2, inside ? "5 ≥ 1 和 5 ≤ 5 都成立，5 在范围内，in 得到 1。" : "8 ≥ 1 成立，但 8 ≤ 5 不成立，in 得到 0。",
          { x, in: inside }, [1]),
        step(3, edge ? "5 不等于 1，但等于 5。满足其中一个条件，edge 得到 1。" : "8 既不等于 1，也不等于 5，edge 得到 0。",
          { x, in: inside, edge }, [2]),
        step(4, "把 in 的判断结果反过来，!" + inside + " 得到 " + out + "。in 自己没有改变。",
          { x, in: inside, edge, out }, [3]),
        step(5, diff ? "8 确实不等于 5，diff 得到 1。" : "5 和 5 相等，所以“不等于”这个判断得到 0。",
          { x, in: inside, edge, out, diff }, [4])
      ]
    };
  }

  function branch(score) {
    const pass = Number(score >= 60);
    return {
      label: score + " 分",
      code: [
        "int score = " + score + ";",
        "int pass;",
        "if (score >= 60) {",
        "    pass = 1;",
        "} else {",
        "    pass = 0;",
        "}",
        'printf("%d", pass);'
      ],
      frames: [
        step(1, "用 score 保存成绩，这次是 " + score + " 分。", { score }, [0]),
        step(2, "准备一个整数 pass 记录是否及格。问号表示还没有赋值。", { score, pass: "?" }, [1]),
        step(3, pass ? "60 等于及格线，满足“大于或等于”，选中 if 里的语句。" : "59 小于 60，条件不成立，跳过第 4 行，走 else 分支。",
          { score, pass: "?" }, [0]),
        step(pass ? 4 : 6, pass ? "给 pass 写入 1，表示及格。接下来会跳过整个 else 分支。" : "给 pass 写入 0，表示没有及格。",
          { score, pass }, [1]),
        step(8, "两条路都通向这里。打印本次选中的结果 " + pass + "。", { score, pass }, [1], pass)
      ]
    };
  }

  function loop(useFor) {
    const code = useFor ? [
      "int i, sum = 0;",
      "for (i = 1; i <= 3; i++) {",
      "    sum = sum + i;",
      "}",
      'printf("%d", sum);'
    ] : [
      "int i = 1, sum = 0;",
      "while (i <= 3) {",
      "    sum = sum + i;",
      "    i++;",
      "}",
      'printf("%d", sum);'
    ];
    let sum = 0;
    const frames = [
      step(1, useFor ? "sum 从 0 开始。i 已声明，起点会在 for 里设置。" : "先设置起点 i = 1，累计值 sum 从 0 开始。",
        { i: useFor ? "?" : 1, sum }, useFor ? [1] : [0, 1])
    ];
    for (let i = 1; i <= 4; i++) {
      const prefix = !useFor ? "" : i === 1 ? "先令 i = 1。" : "先执行 i++。";
      frames.push(step(2, prefix + (i <= 3 ? i + " ≤ 3 成立，进入第 " + i + " 轮。" : "4 ≤ 3 不成立，退出循环。"),
        { i, sum }, [0]));
      if (i > 3) break;
      const old = sum;
      sum += i;
      frames.push(step(3, "用旧的 sum 加上 i，把 " + old + " + " + i + " 的结果 " + sum + " 写回 sum。", { i, sum }, [1]));
      if (!useFor) frames.push(step(4, "i 增加到 " + (i + 1) + "。回到 while 重新检查条件。", { i: i + 1, sum }, [0]));
    }
    frames.push(step(code.length, "打印 1 + 2 + 3 的和。i 为 4 时只做判断，没有再加。", { i: 4, sum }, [1], sum));
    return { label: useFor ? "for 写法" : "while 写法", code, frames };
  }

  function traverse(limit) {
    const values = [4, 1, 6];
    const cells = { "a[0]": 4, "a[1]": 1, "a[2]": 6 };
    let sum = 0;
    const frames = [
      step(1, "三个数排成一行，最左边的 4 对应下标 0。", cells, [0, 1, 2]),
      step(2, "准备下标 i 和累计值 sum。这里先给 sum 赋值 0。", { ...cells, i: "?", sum }, [4])
    ];
    for (let i = 0; i <= limit; i++) {
      const test = i + " < " + limit;
      frames.push(step(3, (i === 0 ? "先令 i = 0。" : "i 增加 1。") +
        (i < limit ? test + " 成立，准备读取 a[" + i + "]。" : test + " 不成立，退出循环。"),
        { ...cells, i, sum }, [3]));
      if (i === limit) break;
      const old = sum;
      sum += values[i];
      frames.push(step(4, "读取 a[" + i + "]，把 " + values[i] + " 加到 " + old + " 上，得到 " + sum + "。", { ...cells, i, sum }, [i, 4]));
    }
    frames.push(step(6, limit === 3 ? "三个格子都访问过了，打印总和 11。" : "只访问了下标 0 和 1。漏掉最后的 6，打印结果只有 5。",
      { ...cells, i: limit, sum }, [4], sum));
    return {
      label: "i < " + limit,
      code: [
        "int a[] = {4, 1, 6};",
        "int i, sum = 0;",
        "for (i = 0; i < " + limit + "; i++) {",
        "    sum = sum + a[i];",
        "}",
        'printf("%d", sum);'
      ],
      frames
    };
  }

  function stringLength(earlyEnd) {
    const literal = earlyEnd ? '"A\\0C"' : '"ABC"';
    const chars = ["A", earlyEnd ? "\\0" : "B", "C", "\\0"];
    const cells = Object.fromEntries(chars.map((c, i) => ["s[" + i + "]", "'" + c + "'"]));
    const frames = [
      step(1, earlyEnd ? "手动写了一个结束符，末尾还会自动补一个。C 仍存放在下标 2。" : "依次存入 A、B、C，末尾自动补上结束符，一共占四格。", cells, [0, 1, 2, 3]),
      step(2, "n 记录已数过的字符个数，也正好是下一个要检查的下标。", { ...cells, n: 0 }, [4])
    ];
    let n = 0;
    while (chars[n] !== "\\0") {
      frames.push(step(3, "s[" + n + "] 是字符 " + chars[n] + "，还没遇到结束符，进入循环。", { ...cells, n }, [n]));
      n++;
      frames.push(step(4, "又数到一个字符。n 变成 " + n + "，下一轮检查 s[" + n + "]。", { ...cells, n }, [4]));
    }
    frames.push(
      step(3, "s[" + n + "] 是结束符，循环在这里停下。结束符本身不计入长度。", { ...cells, n }, [n]),
      step(6, earlyEnd ? "第一个结束符之前只有 A，长度是 1。后面的 C 没被读取。" : "结束符前面有 A、B、C，打印长度 3。", { ...cells, n }, [4], n)
    );
    return {
      label: literal,
      code: [
        "char s[] = " + literal + ";",
        "int n = 0;",
        "while (s[n] != '\\0') {",
        "    n++;",
        "}",
        'printf("%d", n);'
      ],
      frames
    };
  }

  function call(save) {
    const a = save ? 4 : 3;
    return {
      label: save ? "接住返回值" : "忽略返回值",
      code: [
        "int a = 3;",
        "int inc(int x) {",
        "    x++;",
        "    return x;",
        "}",
        "int main(void) {",
        save ? "    a = inc(a);" : "    inc(a);",
        '    printf("%d", a);',
        "}"
      ],
      frames: [
        step(1, "a 定义在函数外，程序进入 main 前就已经有了初值 3。", { a: 3 }, [0]),
        step(6, "程序从 main 开始。上面的 inc 要等到被调用时才运行。", { a: 3 }, []),
        step(7, "调用 inc，把 a 的值 3 交给它。main 在这里等结果。", { a: 3 }, [0]),
        step(2, "参数 x 得到 3 的副本。现在 a 和 x 各有一个格子。", { a: 3, x: 3 }, [1]),
        step(3, "x++ 只把 x 改成 4。此时 a 仍然是 3。", { a: 3, x: 4 }, [1]),
        step(4, "return 把 4 交回调用处。离开 inc 后，参数 x 就消失了。", { a: 3, "返回值": 4 }, [1]),
        step(7, save ? "等号把返回值 4 写入 a。直到这一步，a 才改变。" : "没有用变量接住 4，返回值被丢弃，a 保持原值 3。", { a }, save ? [0] : []),
        step(8, "打印 a 的当前值 " + a + "。试试切换第 7 行的写法。", { a }, [0], a)
      ]
    };
  }

  window.FLOW_LESSONS = [
    {
      title: "比较与逻辑运算",
      goal: "检查 x 是否在 1 到 5 之间。x 为 5 时，`x >= 1 && x <= 5` 得到 1。",
      points: [
        ["比较大小", "`>` 和 `<` 分别表示大于和小于。加上等号就包含边界，例如 5 满足 `5 >= 5`。比较成立得到 1，否则得到 0。"],
        ["相等与不等", "`x == 5` 问 x 是否等于 5，`x != 5` 问它是否不等于 5。两种写法都只做检查，保留 x 原来的值。"],
        ["并且与或者", "`&&` 要求左右条件都成立，`||` 只需要一个成立。例如 `x == 1 || x == 5` 可以检查 x 是否在两个端点之一。"],
        ["取反 !", "在条件中，0 代表假，非零代表真。前面加 `!` 就把真假反过来，所以 `!0` 得到 1，`!8` 得到 0。"]
      ],
      tip: "别写成 `1 <= x <= 5`。C 会先把左边的比较算成 0 或 1，再拿它和 5 比，结果总为真。",
      level: 2,
      demo: [logic(5), logic(8)],
      quiz: {
        q: "已知 `x = 2`，表达式 `x != 0 && !(x > 1)` 的值是多少？",
        options: ["1", "0", "2", "-1"], answer: 1,
        hint: "分别算出左右两边，注意右边括号外还有一个取反符号。",
        why: "左边成立。右边 2 > 1 成立，取反后为假。两个条件没有同时成立，所以结果为 0。"
      }
    },
    {
      title: "if 条件分支",
      goal: "用 if 选择要执行的语句。及格线是 60 分时，59 分和 60 分会走进不同的分支。",
      points: [
        ["if 条件", "把 `if` 读作“如果”。程序先检查圆括号里的条件，结果为真就执行紧跟着的花括号里的语句。"],
        ["else 分支", "`else` 表示“否则”。条件为假时执行这里的语句。若只想在条件成立时做一件事，可以省略整个 else 分支。"],
        ["两条路汇合", "一次判断只走一条分支。分支执行完，就从整个结构后面的语句继续。例如无论及格与否，都要打印结果。"]
      ],
      tip: "比较相等要写 `if (x == 0)`。若写成 `if (x = 0)`，会先把 x 改成 0，再按假处理。",
      level: 2,
      demo: [branch(59), branch(60)],
      quiz: {
        q: "当 x 为 0 时，执行 `if (x > 0) { y = 1; } else { y = 2; }` 后，y 是多少？",
        options: ["0", "1", "2", "没有赋值"], answer: 2,
        hint: "判断用的是大于。把 x 换成 0，再决定走哪条路。",
        why: "0 大于 0 不成立，执行 else 分支的 y = 2。"
      }
    },
    {
      title: "两种循环写法",
      goal: "从 1 加到 3，先判断再累加，每轮让 i 增加 1。两种循环写法都能算出 6。",
      points: [
        ["初始化", "循环前给计数器 i 一个起点，给累计值 sum 赋初值 0。如果每轮都清零 sum，上一轮的结果就丢了。"],
        ["while 判断", "`while (i <= 3)` 表示只要 i 不超过 3，就执行一轮。每轮开始前都要判断，第一次就不满足时一轮也不执行。"],
        ["更新 i++", "`i++` 单独写一句时，相当于 `i = i + 1`。这里每轮加完当前的 i，再把 i 增加 1，准备下一轮。"],
        ["for 的顺序", "`for (起点; 条件; 更新)` 只设置一次起点。之后依次做判断、执行循环体、更新，再回到判断。"]
      ],
      tip: "对比 while 和 for 时，留意 i 在哪一行增加。i 等于 4 时退出，真正执行加法的只有 1、2、3 三轮。",
      level: 3,
      demo: [loop(false), loop(true)],
      quiz: {
        q: "`for (i = 2; i < 5; i++)` 的循环体执行几次？假设循环体不改 i，也不提前退出。",
        options: ["2 次", "4 次", "5 次", "3 次"], answer: 3,
        hint: "从 2 开始，列出每一个严格小于 5 的 i。",
        why: "i 为 2、3、4 时各执行一次。增加到 5 时条件为假，共 3 次。"
      }
    },
    {
      title: "数组与下标",
      goal: "用下标定位一排数据。数组有 3 个元素时，按 0、1、2 的顺序就能全部读到。",
      points: [
        ["数组", "`int a[3]` 给三个整数留出相邻的位置。写成 `int a[] = {4, 1, 6};` 时，编译器会根据初始值确定长度。"],
        ["下标", "从左向右，第一格叫 `a[0]`，第二格叫 `a[1]`。下标表示位置，例如 `a[0]` 的下标是 0，存放的数却是 4。"],
        ["遍历", "把每个元素依次访问一遍叫遍历。让 i 从 0 走到最后一个下标，每次读 `a[i]` 就能取出当前元素。"],
        ["边界", "长度为 n 时，合法下标从 0 到 n−1。写 `i < n` 可以在 i 到达 n 时停下，避免读取数组之外的内存。"]
      ],
      tip: "做 408 顺序表题时，先确认第一个元素的下标。这里从 0 开始，最后一个格子的下标比元素总数少 1。",
      level: 4,
      demo: [traverse(3), traverse(2)],
      quiz: {
        q: "声明 `int b[8];` 后，最后一个合法的元素是哪个？",
        options: ["b[7]", "b[8]", "b[9]", "b[6]"], answer: 0,
        hint: "把第一个格子编号为 0，往右数到第八个格子。",
        why: "八个格子的下标是 0 到 7。b[8] 已经越界。"
      }
    },
    {
      title: "字符数组与字符串",
      goal: "字符串读到第一个 `'\\0'` 就停止。例如 `\"ABC\"` 有 3 个字母，占 4 格。",
      points: [
        ["单引号", "`'A'` 表示一个字符，可以用 `char` 类型的格子保存。把许多个这样的格子排起来，就得到了字符数组。"],
        ["双引号", "用 `char s[] = \"ABC\";` 初始化数组时，编译器把三个字母依次存好，再在末尾放一个结束符。"],
        ["结束符", "`'\\0'` 是值为 0 的一个字符。它和可见的数字字符 `'0'` 不同。C 字符串以遇到的第一个结束符为界。"],
        ["长度", "从下标 0 开始数，遇到结束符就停下。这里每个英文字母占一格，计入长度的只有结束符之前的格子。"]
      ],
      tip: "字符数组里要给结束符留位置。存放 5 个英文字母组成的字符串，至少要准备 6 个 char 格子。",
      level: 4,
      demo: [stringLength(false), stringLength(true)],
      quiz: {
        q: "执行 `char s[] = \"C408\";` 后，字符串长度和数组格子数分别是多少？",
        options: ["3 和 4", "4 和 4", "4 和 5", "5 和 5"], answer: 2,
        hint: "字母 C 和三个数字各占一格。别把数字字符 0 当成结束符。",
        why: "C、4、0、8 是四个可见字符，后面还自动补了一个结束符，数组共占五格。"
      }
    },
    {
      title: "函数与返回值",
      goal: "函数拿到参数的副本。例如把 3 交给 inc，函数算出 4，调用处可以选择是否保存这个结果。",
      points: [
        ["函数定义", "`int inc(int x)` 定义了名叫 inc 的函数。前面的 int 表示返回一个整数，括号里的 int x 用来接收一个整数。"],
        ["调用", "程序从 main 开始运行。遇到 `inc(a)` 时，先读取 a 的值，进入 inc 执行它的语句，完成后再回到调用处。"],
        ["值传递", "调用时把传入的值复制给参数 x。就算最初 x 和 a 数值相同，它们也各有自己的格子。执行 `x++` 只改变 x。"],
        ["return", "`return x;` 结束当前函数并把 x 的值交回去。调用处写 `a = inc(a);` 才会把返回的整数存回 a。"]
      ],
      tip: "读函数时可以在草稿上分两列，左列写调用者的变量，右列写函数参数。每次赋值只改写相应的那一格。",
      level: 6,
      demo: [call(false), call(true)],
      quiz: {
        q: "已知 `int twice(int x) { return x * 2; }`。执行 `int a = 5; int b = twice(a);` 后，a 和 b 各是多少？",
        options: ["5 和 5", "5 和 10", "10 和 5", "10 和 10"], answer: 1,
        hint: "先看传给 x 的值，再看哪个变量接收了返回值。",
        why: "参数 x 收到 5，函数返回 10。只有 b 接收返回值，a 仍为 5。"
      }
    }
  ];
})();
