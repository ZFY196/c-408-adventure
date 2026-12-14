(() => {
  "use strict";

  function frame(line, note, view, quiz) {
    return quiz ? { line, note, view, quiz } : { line, note, view };
  }

  function vars(names, values, active = [], arrows = [], stats = []) {
    const cells = names.map((name, i) => [name, String(values[i])]);
    return { kind: "vars", cells, active, arrows, stats };
  }

  // 只把已经生效的赋值显示出来。问号表示此时还不能读取这个变量。
  function branchLevel() {
    const state = (a = "?", b = "?", max = "?", active) =>
      vars(["a", "b", "max"], [a, b, max], active);
    return {
      title: "分支判断",
      concept: "用 if 和 else 从两个整数中选出较大的数。",
      intro: "把 `if` 读作“如果”，`else` 读作“否则”。圆括号里写判断条件，花括号里写要执行的语句。条件成立就走第一条路，条件不成立就走第二条路。每次只走其中一条。",
      code: [
        "int a = 3, b = 7;",
        "int max;",
        "if (a > b) {",
        "    max = a;",
        "} else {",
        "    max = b;",
        "}"
      ],
      frames: [
        frame(0, "准备三个格子。让 a 和 b 比大小，用 max 记录结果。", state()),
        frame(1, "一行可以声明两个整数。现在 a 是 3，b 是 7。", state(3, 7, "?", [0, 1])),
        frame(2, "声明了 max，还没给它赋值。问号可不能当作 0。", state(3, 7, "?", [2]), {
          q: "接下来判断 a > b，会走哪条路？",
          options: ["只走 if 分支", "只走 else 分支", "两条都走", "两条都跳过"],
          answer: 1,
          hint: "把 a 和 b 换成格子里的数字，读一遍“大于”。",
          why: "3 大于 7 不成立，所以执行 else 里的语句。",
          wrong: ["只有 a 更大时才走 if。", "", "if 和 else 只会选一个。", "有 else 时，条件不成立就走它。"]
        }),
        frame(3, "3 > 7 不成立，跳过第 4 行，进入 else 分支。", state(3, 7, "?", [0, 1]), {
          q: "执行 max = b 后，哪个格子会被写入？",
          options: ["a", "b", "max", "b 和 max"],
          answer: 2,
          hint: "先读等号右边，再写入等号左边。",
          why: "等号左边的 max 接收 7。读取 b 的值不会改变 b。"
        }),
        frame(6, "把 b 的值复制给 max。两个输入都保留了原值。", state(3, 7, 7, [2]), {
          q: "如果改成 a = 7、b = 7，会选中哪条赋值语句？",
          options: ["max = b;", "max = a;", "两条都执行", "都不执行"],
          answer: 0,
          hint: "`>` 表示大于，`>=` 才表示大于或等于。",
          why: "7 > 7 不成立，还是执行 else 里的 max = b。"
        })
      ],
      exam: {
        topic: "比较与分支选择",
        idea: "先写出要保留的结果，再列出比较条件。求较大值时，两数相等可以任选一个。若题目要求保留先出现的位置，就要单独考虑等号。",
        time: "O(1)", space: "O(1)",
        cost: "比较一次、赋值一次，只用一个额外的整数记录结果。"
      },
      challenge: {
        q: "保留两个分支里的赋值语句，把任务改成求较小值。条件该怎么写？",
        options: ["a > b", "a == b", "a >= b", "a < b"],
        answer: 3,
        hint: "第一个分支会选 a。试着读一遍这些符号，`<` 表示小于，`==` 表示相等。",
        why: "a 更小时选 a，其余情况选 b。相等时选 b 也正确。"
      }
    };
  }

  function loopLevel() {
    const state = (sum = "?", i = "?", active) => vars(["sum", "i"], [sum, i], active);
    return {
      title: "循环累加",
      concept: "跟着计数器 i，把 1、2、3 依次加到 sum 里。",
      intro: "`for` 括号里的三段依次写起点、继续条件和每轮结束后的动作。起点只设一次。每轮先检查条件，成立才执行花括号里的语句。这里 `i++` 让 i 增加 1，`<=` 表示小于或等于。",
      code: [
        "int sum = 0;",
        "int i;",
        "for (i = 1; i <= 3; i++) {",
        "    sum = sum + i;",
        "}"
      ],
      frames: [
        frame(0, "把 sum 当作记分牌，i 表示本轮要加的数。", state()),
        frame(1, "记分牌从 0 开始，第一次加法就有了起点。", state(0, "?", [0])),
        frame(2, "给计数器 i 留一个整数格子，起点在下一行设置。", state(0, "?", [1])),
        frame(3, "先令 i = 1。1 ≤ 3，进入第 1 轮。", state(0, 1, [1]), {
          q: "马上执行 sum = sum + i，sum 将变成多少？",
          options: ["0", "3", "2", "1"],
          answer: 3,
          hint: "等号右边用的是 sum 的旧值和本轮的 i。",
          why: "先算右边的 0 + 1，再把结果 1 写回 sum。"
        }),
        frame(4, "第 1 轮加上 1，sum 从 0 变成 1。", state(1, 1, [0])),
        frame(3, "执行 i++，i 变成 2。2 ≤ 3，进入第 2 轮。", state(1, 2, [1])),
        frame(4, "第 2 轮加上 2，sum 变成 1 + 2 = 3。", state(3, 2, [0]), {
          q: "回到第 3 行后，接下来会发生什么？",
          options: ["i 重置为 1", "i 变成 3，继续", "i 变成 3，结束", "sum 清零"],
          answer: 1,
          hint: "每轮结束后先执行 i++，再检查 i <= 3。",
          why: "i 从 2 变成 3。等于 3 也满足条件，所以还要再加一次。",
          wrong: ["i = 1 只在最开始执行。", "", "<= 包括相等的情况。", "sum = 0 在循环外，只执行一次。"]
        }),
        frame(3, "i 增加到 3。3 ≤ 3，进入第 3 轮。", state(3, 3, [1])),
        frame(4, "第 3 轮加上 3，sum 得到 1 + 2 + 3 = 6。", state(6, 3, [0])),
        frame(3, "i 又增加了 1。4 ≤ 3 不成立，循环结束。", state(6, 4, [1]), {
          q: "第 4 行的加法总共执行了几次？",
          options: ["1 次", "2 次", "3 次", "4 次"],
          answer: 2,
          hint: "只数真正进入循环体的轮次。",
          why: "i 为 1、2、3 时各加一次。i 为 4 时只判断条件，没有做加法。"
        })
      ],
      exam: {
        topic: "循环边界与执行次数",
        idea: "在草稿上列出 i 的起点和最后一个满足条件的值。若从 1 累加到 n，每轮结束时 sum 都等于从 1 到当前 i 的和。",
        time: "O(n)", space: "O(1)",
        cost: "把上限 3 换成正整数 n，加法执行 n 次。始终只需要 sum 和 i 两个整数。"
      },
      challenge: {
        q: "只把循环条件改成 i < 3，退出时 sum 等于多少？",
        options: ["3", "6", "2", "4"],
        answer: 0,
        hint: "< 表示严格小于。写下所有满足条件的 i。",
        why: "只有 1 和 2 小于 3。循环做两次加法，结果为 3。"
      }
    };
  }

  function arrayLevel() {
    const values = [-3, -8, -2, -6];
    const state = (max, i, active = []) => ({
      kind: "array",
      values: max === undefined && i === undefined ? values.map(() => "?") : values.slice(),
      active,
      marks: Number.isInteger(i) && i < values.length ? { i } : {},
      stats: [
        ...(max === undefined ? [] : ["max = " + max]),
        ...(i === undefined ? [] : ["i = " + i])
      ]
    });
    return {
      title: "数组找最大值",
      concept: "从左到右扫描数组，记住目前见过的最大值。",
      intro: "数组把同类型的数据排成一行。方括号里的编号叫下标，从 0 开始，`a[0]` 就是第一个数。这里 C 会根据初始值的个数确定数组长度。让 i 表示正在看的下标，max 保存已经看过的最大值。",
      code: [
        "int a[] = {-3, -8, -2, -6};",
        "int max = a[0];",
        "int i;",
        "for (i = 1; i < 4; i++) {",
        "    if (a[i] > max) {",
        "        max = a[i];",
        "    }",
        "}"
      ],
      frames: [
        frame(0, "准备读入四个整数。格子下标从 0 数到 3。", state()),
        frame(1, "四个数按顺序放进数组 a，注意区分下标和格子里的值。", state("?", undefined, [0, 1, 2, 3]), {
          q: "a[1] 是哪个数？",
          options: ["-3", "-2", "-8", "-6"],
          answer: 2,
          hint: "从最左边开始找下标 0，再向右走一格。",
          why: "a[1] 对应第二个格子，其中保存的是 -8。"
        }),
        frame(2, "先把第一个数 -3 记作当前最大值。", state(-3, undefined, [0])),
        frame(3, "声明下标 i。第一个数已看过，接下来从第二个看起。", state(-3, "?")),
        frame(4, "i 从 1 开始。1 < 4，可以读取 a[1]。", state(-3, 1, [1])),
        frame(5, "-8 比 -3 小，跳过更新，max 仍为 -3。", state(-3, 1, [1])),
        frame(4, "i 增加到 2。2 < 4，轮到 a[2]。", state(-3, 2, [2])),
        frame(5, "-2 比 -3 大，判断成立，接下来执行第 6 行。", state(-3, 2, [2]), {
          q: "执行 max = a[i] 后，max 里会存什么？",
          options: ["-2", "2", "-3", "-8"],
          answer: 0,
          hint: "i 是位置，a[i] 才是这个位置上的数。",
          why: "i 等于 2，取 a[2] 里的 -2 写入 max，数组本身保持不变。"
        }),
        frame(6, "更新 max。前三个数里最大的值是 -2。", state(-2, 2, [2])),
        frame(4, "i 增加到 3，来到最后一个格子。", state(-2, 3, [3])),
        frame(5, "-6 没有超过 -2，保留原来的 max。", state(-2, 3, [3])),
        frame(4, "i 增加到 4，条件不成立。扫描结束，最大值是 -2。", state(-2, 4), {
          q: "如果第 2 行误写成 int max = 0，最后 max 会是多少？",
          options: ["-2", "-3", "-6", "0"],
          answer: 3,
          hint: "想想数组里有没有一个数能超过新的起点。",
          why: "数组全是负数，没人能超过 0。程序会错误地留下 0，所以要从真实元素开始。"
        })
      ],
      exam: {
        topic: "顺序表的单趟扫描",
        idea: "先确认表非空，用首元素初始化最大值。从下标 1 扫描到 n−1，遇到更大的元素就更新。若要求最大元素的位置，可以记录下标 k，改用 a[k] 比较。",
        time: "O(n)", space: "O(1)",
        cost: "n 个元素只需比较 n−1 次。输入数组以外，只用两个整数。"
      },
      challenge: {
        q: "保持数组长度为 4，若改成 i <= 4，首次越界访问的是哪一项？",
        options: ["a[0]", "a[4]", "a[3]", "没有越界"],
        answer: 1,
        hint: "长度为 n 的数组，最后一个有效下标是 n−1。",
        why: "有效下标是 0 到 3。i 等于 4 时还会进入循环，读取 a[4] 会产生未定义行为。"
      }
    };
  }

  function pointerLevel() {
    const state = (x = "?", p = "?", y = "?", active) =>
      vars(["x", "p", "y"], [x, p, y], active, p === "&x" ? [["p", "x"]] : []);
    return {
      title: "指针与解引用",
      concept: "分清地址和数值，试着通过指针改写一个整数。",
      intro: "把变量看成有门牌号的格子。`&x` 取出 x 的地址。`int *p` 声明一个能存放整数地址的指针。声明之后，在表达式中写 `*p` 就是沿地址找到目标格子，这一步叫解引用。",
      code: [
        "int x = 5;",
        "int *p = &x;",
        "int y = *p;",
        "*p = y + 2;",
        "x++;"
      ],
      frames: [
        frame(0, "留意箭头从哪里出发，指向哪一个格子。", state()),
        frame(1, "整数 x 的值是 5。下一步我们要记住它的地址。", state(5, "?", "?", [0])),
        frame(2, "p 保存了 x 的地址。沿着箭头就能找到 x。", state(5, "&x", "?", [1]), {
          q: "现在读取 *p，会得到什么？",
          options: ["&x", "5", "0", "&p"],
          answer: 1,
          hint: "p 记录地址。加上 * 以后，要沿着箭头走到终点去读。",
          why: "指针 p 指向 x，所以 *p 读到的是 x 里的整数 5。",
          wrong: ["&x 是 p 本身的值。", "", "目标格子已经有初始值。", "&p 是指针变量自己的地址。"]
        }),
        frame(3, "通过 *p 读出 5，复制到 y。现在 y 有自己的格子。", state(5, "&x", 5, [2]), {
          q: "接下来执行 *p = y + 2，哪个变量会被改写？",
          options: ["p", "y", "x 和 y", "x"],
          answer: 3,
          hint: "看等号左边。找到 p 的箭头终点，那里才是写入的位置。",
          why: "*p 和 x 表示同一个格子，所以 5 + 2 的结果会写入 x。"
        }),
        frame(4, "通过 *p 把 7 写入 x。p 指向的地址没有变。", state(7, "&x", 5, [0])),
        frame(5, "x++ 让 x 从 7 增加到 8。再沿箭头读一次。", state(8, "&x", 5, [0]), {
          q: "此时 *p 和 y 的值依次是多少？",
          options: ["8 和 5", "7 和 5", "8 和 8", "5 和 5"],
          answer: 0,
          hint: "每次读取 *p 都看 x 的当前值。y 只在第 3 行复制过一次。",
          why: "*p 读到最新的 x，也就是 8。后来没有给 y 赋值，所以它仍为 5。"
        })
      ],
      exam: {
        topic: "指针指向与间接访问",
        idea: "先画变量，再从指针连到目标。遇到 p = &x 就移动箭头，遇到 *p = 值 就改写箭头终点。解引用前要保证指针指向有效对象。",
        time: "O(1)", space: "O(1)",
        cost: "取一次地址、通过指针读写一次整数，所需操作数和额外空间都是固定的。"
      },
      challenge: {
        q: "接着执行 p = &y 和 *p = 9，x 和 y 依次变成多少？",
        options: ["9 和 5", "9 和 9", "8 和 9", "8 和 5"],
        answer: 2,
        hint: "先把箭头移到新目标，再在终点写入 9。",
        why: "第一句让 p 改为指向 y，第二句只修改 y。x 仍为 8。"
      }
    };
  }

  function swapLevel() {
    function state(a = "?", b = "?", active = [], inside = false, t) {
      if (!inside) return vars(["a", "b"], [a, b], active);
      return vars(["a", "b", "p", "q"], [a, b, "&a", "&b"], active,
        [["p", "a"], ["q", "b"]], t === undefined ? [] : ["t = " + t]);
    }
    return {
      title: "函数与地址传参",
      concept: "把两个变量的地址交给函数，在函数里交换它们的值。",
      intro: "程序从 `main` 开始。调用 `swap` 时，C 会把传入的两个地址分别复制给参数 p 和 q。函数通过这两个地址就能修改外面的变量。函数名前的 `void` 表示它不用返回一个值。",
      code: [
        "void swap(int *p, int *q) {",
        "    int t = *p;",
        "    *p = *q;",
        "    *q = t;",
        "}",
        "int main(void) {",
        "    int a = 3, b = 8;",
        "    swap(&a, &b);",
        "    return 0;",
        "}"
      ],
      frames: [
        frame(0, "上面是交换函数，下面是程序入口。先找 main。", state()),
        frame(6, "进入 main。只有调用 swap 时，才会运行上面的函数。", state()),
        frame(7, "准备好 a 和 b。现在想把 3 和 8 交换位置。", state(3, 8, [0, 1]), {
          q: "第 8 行传给 swap 的两个参数分别是什么？",
          options: ["3 和 8", "8 和 3", "a 和 b 的地址", "p 和 q 的地址"],
          answer: 2,
          hint: "注意 a 和 b 前面都有取地址符 &。",
          why: "传入的是 &a 和 &b。函数得到地址的副本，能沿地址找到原来的两个变量。"
        }),
        frame(8, "调用 swap。main 暂时停在这里，等交换完成。", state(3, 8, [0, 1])),
        frame(1, "按顺序接收两个地址。p 指向 a，q 指向 b。", state(3, 8, [2, 3], true)),
        frame(2, "用函数里的临时变量 t 存一份 *p，也就是原来的 3。", state(3, 8, [0], true, 3)),
        frame(3, "把 *q 复制到 *p。现在 a 和 b 都是 8。", state(8, 8, [0], true, 3), {
          q: "为了完成交换，下一步要把哪个值写到 *q？",
          options: ["t", "*p", "*q", "a"],
          answer: 0,
          hint: "找找哪里还保留着交换前的 3。",
          why: "t 在覆盖 a 之前保存了 3。此时读取 *p 只能得到 8。"
        }),
        frame(4, "把 t 中的 3 写入 *q，b 就变成了 3。", state(8, 3, [1], true, 3)),
        frame(5, "离开 swap，局部变量 p、q、t 消失，a、b 仍在。", state(8, 3, [0, 1])),
        frame(9, "main 返回 0，表示程序正常结束。画面保留最后的值。", state(8, 3), {
          q: "为什么离开 swap 之后，交换结果还能保留在 main 中？",
          options: ["t 一直存在", "返回了两个整数", "参数名相同", "通过地址改了原值"],
          answer: 3,
          hint: "回想 *p 和 *q 两次写入的箭头终点。",
          why: "p、q 虽然只在 swap 内存在，但被改写的是 main 里的 a 和 b。"
        })
      ],
      exam: {
        topic: "函数参数与原地修改",
        idea: "C 的参数按值传递。需要修改调用者的整数时，定义 int * 类型的参数，调用时传入整数的地址，在函数内用 * 访问原变量。",
        time: "O(1)", space: "O(1)",
        cost: "交换两个整数只需固定次数的读写，函数使用两个指针和一个临时整数。"
      },
      challenge: {
        q: "另写一个函数，只接收两个 int 类型的值，在函数内交换这两个副本。调用后原来的 a、b 呢？",
        options: ["也会交换", "保持原值", "都会清零", "都会变成 8"],
        answer: 1,
        hint: "想一想这次函数有没有收到能找到原变量的地址。",
        why: "只交换了函数中的两个局部副本，调用者的原变量没有被写入。"
      }
    };
  }

  function listLevel() {
    const state = (n, p, active = [], entered = true) => ({
      kind: "list",
      values: [2, 5, 9],
      links: [1, 2, null],
      pointers: !entered ? {} : p === undefined ? { head: 0 } : { head: 0, p },
      active,
      stats: n === undefined ? [] : ["n = " + n]
    });
    const frames = [
      frame(0, "三个结点已经连好。沿着每个结点的 next 箭头向后走。", state(undefined, undefined, [], false)),
      frame(1, "进入 count。head 指向第一个存数据的结点。", state(undefined, undefined, [0])),
      frame(2, "计数器 n 从 0 开始，目前还没数过任何结点。", state(0)),
      frame(3, "把 head 保存的地址复制给 p，两个指针指向同一处。", state(0, 0, [0]), {
        q: "第一次执行 p = p->next 后，p 会指向哪里？",
        options: ["值为 2 的结点", "值为 5 的结点", "值为 9 的结点", "NULL"],
        answer: 1,
        hint: "从 p 当前指向的结点出发，只沿 next 走一步。",
        why: "值为 2 的结点的 next 保存着第二个结点的地址。"
      })
    ];
    for (let i = 0; i < 3; i++) {
      const next = i === 2 ? null : i + 1;
      frames.push(
        frame(4, "p 指向第 " + (i + 1) + " 个结点，非空，进入循环。", state(i, i, [i])),
        frame(5, "数到第 " + (i + 1) + " 个结点，n 增加到 " + (i + 1) + "。", state(i + 1, i, [i])),
        frame(6, next === null ? "尾结点的 next 为空，p 现在是 NULL。" : "沿 next 前进一步，p 到了第 " + (i + 2) + " 个结点。",
          state(i + 1, next, next === null ? [] : [next]), i === 0 ? {
            q: "现在 p 移动了，head 会怎样？",
            options: ["跟着 p 移动", "指向尾结点", "变成 NULL", "仍指向首结点"],
            answer: 3,
            hint: "检查第 6 行等号左边，哪一个指针被重新赋值了？",
            why: "p 和 head 是两个指针变量。只改变 p，仍可从 head 找到链表开头。"
          } : undefined)
      );
    }
    frames.push(
      frame(4, "p != NULL 不成立，退出循环。此时不能再读 p->next。", state(3, null)),
      frame(8, "return 把 n 的值 3 交给调用者，计数完成。", state(3, null), {
        q: "如果传入空链表，也就是 head 为 NULL，函数会返回多少？",
        options: ["0", "1", "3", "无法结束"],
        answer: 0,
        hint: "从 n 的初值开始，想想第一次 while 判断会不会通过。",
        why: "p 一开始就是 NULL，循环体执行 0 次，直接返回 n 的初值 0。"
      })
    );
    return {
      title: "单链表遍历",
      concept: "让指针顺着链表走到末尾，数出数据结点的个数。",
      intro: "每个 `Node` 结点保存数据和下个结点的地址。head 指向首个数据结点。`p->next` 读出下个地址。`!=` 表示不等于，`NULL` 表示空指针。只要 p 非空，`while` 就继续循环。",
      code: [
        "int count(Node *head) {",
        "    int n = 0;",
        "    Node *p = head;",
        "    while (p != NULL) {",
        "        n++;",
        "        p = p->next;",
        "    }",
        "    return n;",
        "}"
      ],
      frames,
      exam: {
        topic: "单链表遍历与空表处理",
        idea: "先看题目是否带头结点。本题不带头结点，从 head 开始。若有不存数据的头结点，则从 head->next 开始。每轮先判断 p 非空，处理当前结点，再向后移动。",
        time: "O(n)", space: "O(1)",
        cost: "每个数据结点只访问一次，额外只使用一个工作指针和一个计数器。"
      },
      challenge: {
        q: "对图中这条有 3 个结点的链表，若把条件改为 p->next != NULL，最终会数到几个？",
        options: ["3 个", "1 个", "2 个", "0 个"],
        answer: 2,
        hint: "当 p 指向尾结点时，先检查它的 next，能进入本轮吗？",
        why: "尾结点的 next 是 NULL，因此最后一个结点会被漏掉。这个写法还会在空表上解引用空指针。"
      }
    };
  }

  window.BASICS = [branchLevel(), loopLevel(), arrayLevel(), pointerLevel(), swapLevel(), listLevel()];
})();
