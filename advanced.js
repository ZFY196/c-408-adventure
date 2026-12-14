// 408 进阶关卡。每一帧记录执行高亮行之后的状态。
(function () {
  'use strict';

  function uniqueLesson() {
    const a = [2, 2, 3, 3, 5];
    const n = a.length;
    const frames = [];
    let w;
    function step(line, note, r, active, quiz) {
      const marks = {};
      if (r !== undefined) marks.r = r;
      if (w !== undefined) marks.w = w;
      const stats = ['n = ' + n];
      if (r !== undefined) stats.push('r = ' + r);
      if (w !== undefined) stats.push('w = ' + w);
      frames.push({ line, note, quiz,
        view: { kind: 'array', values: a.slice(), active, marks, stats }
      });
    }

    step(0, '相同的数挨在一起。让 r 逐个读，让 w 指向下一个写入位置。', undefined, []);
    w = 0;
    step(2, '还没保留任何数，第一次写入的位置是下标 0。', undefined, [w]);
    for (let r = 0; r < n; ++r) {
      step(3, '读到 a[' + r + ']，值为 ' + a[r] + '。目前保留了 ' + w + ' 个数。', r, [r],
        r === 0 ? {
          q: '第一次判断时 w 为 0，程序会读取 a[-1] 吗？',
          options: ['会，读到 0', '会，读到末尾', '不会，左边已为真', '会，导致越界'],
          answer: 2,
          wrong: ['C 不会自动把越界访问变成 0。看看右边需要求值吗？', '负下标在这里不能表示数组末尾。再看逻辑或的左边。', '', '真去读取会越界，但先判断左边是否已经成立。'],
          hint: '逻辑或 `||` 只需一边成立。想想左边成立时，右边还需要算吗？',
          why: 'C 的 `||` 从左到右求值。左边为真就跳过右边，这叫短路求值，刚好保护了首元素。'
        } : undefined);
      const keep = w === 0 || a[r] !== a[w - 1];
      const reason = w === 0 ? '第一个数一定保留。' :
        keep ? a[r] + ' 与上个保留的 ' + a[w - 1] + ' 不同，准备写入。' :
          a[r] + ' 与上个保留的数重复，跳过写入，w 不动。';
      step(4, reason, r, w ? [w - 1, r] : [r], r === 2 ? {
        q: '现在 r 为 2，w 为 1。下一行要把 3 写到哪里？',
        options: ['a[0]', 'a[1]', 'a[2]', 'a[3]'],
        answer: 1,
        wrong: ['下标 0 的 2 已经保留，写入位置随后前进了一格。', '', 'r 记录从哪里读。找找赋值号左边使用的下标。', '3 是要复制的值，写入位置要看 w。'],
        hint: '赋值号左边是写入位置。刚才跳过的重复元素留下了空位。',
        why: 'w 指向下一个空位。读 a[2]，覆盖 a[1] 中重复的 2，写完再增加 w。'
      } : undefined);
      if (keep) {
        a[w] = a[r];
        step(5, r === w ? '读写位置重合，把首元素写回原处。' :
          '把 ' + a[r] + ' 复制到 a[' + w + ']。原来的 a[' + r + '] 仍在。', r, [w]);
        ++w;
        step(6, 'w 加 1。前 ' + w + ' 格已去重，下次写入下标 ' + w + '。', r, [w - 1]);
      }
    }
    const valid = a.slice(0, w).map((_, i) => i);
    step(3, 'r 增至 5，与 n 相等，循环结束。', undefined, valid);
    step(9, '返回有效长度 3。末尾两格的旧值无需清空。', undefined, valid, {
      q: '调用者拿到返回值 3，应该使用哪一段结果？',
      options: ['2, 3, 5, 3, 5', '2, 2, 3', '3, 5', '2, 3, 5'],
      answer: 3,
      wrong: ['数组确实还有 5 格，但尾部有已经失效的旧值。', '去重会覆盖原先重复的元素。看看第二格现在存的是什么。', '数组从下标 0 开始，记得把首元素也算上。', ''],
      hint: '从下标 0 开始，只数返回值指定的格数。',
      why: '有效区间是下标 0 到 w−1。数组容量没变，逻辑长度已经变为 3。'
    });

    return {
      title: '有序表去重',
      concept: '用读写两个下标，在原数组里删掉重复元素。',
      intro: '顺序表用数组依次存放数据。这里的数组已按从小到大排好，相同元素一定相邻。r 负责读，w 记录已保留的个数。每次只需和最后保留的数 `a[w-1]` 比较。',
      code: [
        'int unique(int a[], int n) {',
        '  int w = 0;',
        '  for (int r=0; r<n; ++r) {',
        '    if (w==0 || a[r]!=a[w-1]) {',
        '      a[w] = a[r];',
        '      ++w;',
        '    }',
        '  }',
        '  return w;',
        '}'
      ],
      frames,
      exam: {
        topic: '顺序表的原地去重',
        idea: '从左到右扫描有序表。始终让前 w 个位置保存已经去重的结果。若 w 为 0 或当前值与最后保留的值不同，就把它写到下标 w 并将 w 加 1。最后用 w 更新表长。空表直接返回 0。',
        time: 'O(n)', space: 'O(1)',
        cost: 'r 从左到右扫描一遍，每轮至多写一次。写入时 w 不超过 r，不会覆盖未读元素，只需两个下标。'
      },
      challenge: {
        q: '若直接传入无序数组 [2, 3, 2, 3]，这段代码会返回几？',
        options: ['1', '2', '3', '4'], answer: 3,
        hint: '沿着数组走一遍。每次都只和最后一个已保留的值比较。',
        why: '相邻元素各不相同，4 个数都会保留。要用这种方法彻底去重，必须保证相同值聚在一起。'
      }
    };
  }

  function bracketLesson() {
    const input = ['(', '[', ']', ']'];
    const stack = [];
    const frames = [];
    function step(line, note, index, quiz) {
      frames.push({ line, note, quiz, view: {
        kind: 'stack', input: input.slice(), index, stack: stack.slice(),
        stats: ['top = ' + stack.length, 'n = ' + input.length]
      } });
    }
    step(0, '从左向右读括号。每个右括号都要找最近一个还没配对的左括号。', 0);
    step(2, '准备一个空栈。top 既是元素个数，也是下一次写入的下标。', 0);
    for (let i = 0; i < input.length; ++i) {
      const c = input[i];
      step(3, 'i 为 ' + i + '，小于长度 4，可以继续。', i);
      step(4, '把 s[' + i + '] 中的字符 ' + c + ' 读入 c。', i);
      if (c === '(' || c === '[') {
        step(5, '读到左括号，先放进栈里等待配对。', i);
        stack.push(c);
        step(6, '先写入 st[' + (stack.length - 1) + ']，再把 top 加 1。', i, i === 0 ? {
          q: '第一个左括号入栈后，下一次入栈会写到哪里？',
          options: ['st[0]', 'st[1]', 'st[2]', 'st[4]'], answer: 1,
          wrong: ['st[0] 里还放着第一个左括号，不能覆盖它。', '', '写入后才执行自增，试着从 0 数一次。', '4 是输入长度。入栈下标由 top 决定。'],
          hint: '后置 `top++` 先使用旧下标，再增加 top。',
          why: '第一个左括号已经占了 st[0]。此时 top 等于 1，下一次写入 st[1]。'
        } : undefined);
        continue;
      }
      step(5, '读到右括号。下一步先检查栈是否为空，再取栈顶。', i, i === 2 ? {
        q: '遇到第一个右方括号，应该取出哪个字符配对？',
        options: ['(', ']', '[', ')'], answer: 2,
        wrong: ['左圆括号最先入栈，后来放上的左方括号还压在它上面。', '这是刚读到的右括号。请从栈里找等待配对的左括号。', '', '右括号不会被这段代码压入栈。看看刚才压入的两个左括号。'],
        hint: '栈遵循后进先出。前置 `--top` 会先减 1，再用这个下标取值。',
        why: 'top 从 2 减到 1，取出 st[1] 的左方括号，恰好匹配。左圆括号继续留在栈中。'
      } : undefined);
      const want = c === ')' ? '(' : '[';
      const left = stack.pop();
      step(8, left === want ? '弹出 ' + left + '，与 ' + c + ' 匹配。这一对处理完了。' :
        '弹出 ' + left + '，但 ' + c + ' 需要 ' + want + '，类型不匹配。', i);
      if (left !== want) {
        step(9, '返回 0，表示匹配失败。只要有一对出错就可以停下。', i, {
          q: '此时栈已经空了，为什么仍然失败？',
          options: ['栈的容量太小', '漏读一个字符', '最后一对类型不同', '输入长度是偶数'], answer: 2,
          wrong: ['最多只有两个左括号同时在栈里，数组能装下。', '下标 0 到 3 都已处理过。回看最后一次出栈。', '', '一对括号就有两个字符，偶数长度完全可以匹配。'],
          hint: '回忆刚才弹出的字符，右方括号只能与谁配对？',
          why: '最后弹出的是左圆括号，遇到的却是右方括号。每一对都要类型正确，扫描结束时栈还要为空。'
        });
        break;
      }
    }
    return {
      title: '括号匹配',
      concept: '用栈检查括号的类型和嵌套顺序。',
      intro: '想象一摞盘子，最后放上去的最先拿走。栈也遵守后进先出。输入只含圆括号和方括号。代码中 `!top` 表示栈为空，`条件 ? 甲 : 乙` 表示条件成立就选甲，否则选乙。',
      code: [
        'int match(char s[], int n) {',
        '  char st[n+1]; int top = 0;',
        '  for (int i=0; i<n; ++i) {',
        '    char c = s[i];',
        "    if (c=='(' || c=='[')",
        '      st[top++] = c;',
        '    else if (!top || st[--top]',
        "           != (c==')'?'(':'['))",
        '      return 0;',
        '  }',
        '  return top == 0;',
        '}'
      ],
      frames,
      exam: {
        topic: '栈的应用与边界判断',
        idea: '遇左括号入栈。遇右括号先判空，栈空或弹出的左括号类型不符就返回失败。扫描结束时仅当栈空才成功。短路求值让空栈时不会执行出栈操作。',
        time: 'O(n)', space: 'O(n)',
        cost: '每个字符最多入栈、出栈各一次。若全是左括号，栈要同时容纳 n 个字符。示例用 C99 变长数组存栈。'
      },
      challenge: {
        q: '输入改为 `([)]`，最早在哪个下标发现错误？',
        options: ['0', '1', '2', '3'], answer: 2,
        hint: '下标从 0 开始。试着把前两个左括号压入栈，再读第一个右括号。',
        why: '下标 2 读到右圆括号，此时栈顶却是左方括号。即使每种括号数量都对，嵌套顺序也可能错。'
      }
    };
  }

  function reverseLesson() {
    const values = [2, 5, 9];
    const links = [1, 2, null];
    let p = 0;
    let prev;
    const frames = [];
    function step(line, note, active, next, quiz) {
      const pointers = { p };
      if (prev !== undefined) pointers.prev = prev;
      if (next !== undefined) pointers.next = next;
      frames.push({ line, note, quiz, view: {
        kind: 'list', values: values.slice(), links: links.slice(), pointers, active
      } });
    }
    step(0, '从首个数据结点 2 开始。结点保持原位，只改变连接方向。', [p]);
    prev = null;
    step(2, '已逆置的链还是空的，prev 先指向 NULL。', []);
    while (p !== null) {
      step(3, 'p 指向结点 ' + values[p] + '，还有结点要处理。', [p]);
      const next = links[p];
      step(4, next === null ? '已到原链末尾，保存的 next 为 NULL。' :
        '先用 next 记住后继结点 ' + values[next] + '，防止改线后找不到它。', [p], next,
        p === 0 ? {
          q: '要是没保存 next 就把 2 的后继改成 NULL，会怎样？',
          options: ['从 2 找不到 5 和 9', '结点 2 被释放', '结点值自动交换', '链表已成功逆置'], answer: 0,
          wrong: ['', '改变指针的值不会释放结点。这里只是把一条连接断开了。', '改变后继指针不会修改数据域。', '只处理了第一个结点，5 和 9 的连接方向还没改。'],
          hint: '想象把第一条箭头擦掉。现在从 2 出发还能走到哪里？',
          why: '改写 p->next 会覆盖原后继地址。先保存后继，才能在改线后沿原链继续。'
        } : undefined);
      links[p] = prev;
      step(5, prev === null ? '让 2 指向 NULL。它会成为新链的尾结点。' :
        '让 ' + values[p] + ' 指向 ' + values[prev] + '，把当前结点接到新链最前面。', [p], next,
        p === 1 ? {
          q: '现在 5 已连向 2。要继续处理原链中的 9，应该用谁的地址？',
          options: ['p->next', 'prev', 'next', 'p'], answer: 2,
          wrong: ['这条连接刚刚被反转。此时从 5 出发会回到 2。', 'prev 还在已逆置的部分，指向 2。', '', 'p 仍指向当前结点 5。想想改线前把后继存到了哪里。'],
          hint: '局部变量 next 保存旧后继。结点里的 p->next 刚刚被改过。',
          why: '局部变量 next 仍然指向 9，p->next 已指向 2。接下来先让 prev 接管 5，再让 p 走到 9。'
        } : undefined);
      prev = p;
      step(6, 'prev 移到 ' + values[prev] + '，它现在是已逆置部分的首结点。', [prev], next);
      p = next;
      step(7, p === null ? 'p 走到 NULL，所有结点都已处理。' :
        'p 沿保存的地址走到 ' + values[p] + '，准备下一轮。', p === null ? [] : [p]);
    }
    step(3, 'p 为空，循环结束。prev 还记着新链的入口。', [prev]);
    step(9, '返回 prev。从这个入口沿箭头即可读到逆置后的全部结点。', [prev], undefined, {
      q: '从函数返回的指针出发，依次读到哪些数？',
      options: ['2 → 5 → 9', '9 → 2 → 5', '只能读到 2', '9 → 5 → 2'], answer: 3,
      wrong: ['这是原来的读取顺序。图中结点没挪动，箭头方向却已经改变。', '入口找对了，接着看 9 的箭头指向哪一个结点。', '2 是新的尾结点，要从返回的 prev 出发。', ''],
      hint: '从 prev 开始顺着箭头走，直到遇见 NULL。',
      why: 'prev 指向 9，9 的后继是 5，5 的后继是 2，2 指向 NULL。内存中的结点位置没有移动。'
    });
    return {
      title: '单链表逆置',
      concept: '保住原链的后继地址，再逐个反转指针。',
      intro: '这里的单链表不带头结点。每个结点都有数据和指向后继的 next 域，`p->next` 就是 p 所指结点里的后继地址。prev 记住已逆置的链，p 指向待处理的结点，局部变量 next 临时保存原后继。',
      code: [
        'Node *reverse(Node *p) {',
        '  Node *prev = NULL;',
        '  while (p != NULL) {',
        '    Node *next = p->next;',
        '    p->next = prev;',
        '    prev = p;',
        '    p = next;',
        '  }',
        '  return prev;',
        '}'
      ],
      frames,
      exam: {
        topic: '单链表原地逆置',
        idea: '用 prev 指向已逆置部分的首结点，初值为空。逐个取出原链结点，先保存后继，再把当前结点接到 prev 之前，最后更新 prev 和 p。返回 prev。若有头结点 L，可写 `L->next = reverse(L->next);`。',
        time: 'O(n)', space: 'O(1)',
        cost: '每个结点只改一次后继指针。只用固定数量的指针，无需新建结点或递归调用。'
      },
      challenge: {
        q: '如果传入的是空链表，函数会返回什么？',
        options: ['NULL', '一个新结点', '未初始化的地址', '进入死循环'], answer: 0,
        hint: 'p 一开始就是 NULL。检查循环条件，再看 prev 的初值。',
        why: '循环一次也不执行，直接返回初始化为 NULL 的 prev。空链表逆置后仍为空。'
      }
    };
  }

  function preorderLesson() {
    const values = ['A', 'B', 'C', null, 'D'];
    const visited = [];
    const frames = [];
    function step(line, note, i, quiz) {
      const name = values[i];
      const stats = ['输出 ' + (visited.map(k => values[k]).join('') || '—')];
      if (i !== undefined) stats.unshift('p = ' + (name || 'NULL'));
      frames.push({ line, note, quiz, view: {
        kind: 'tree', values: values.slice(), active: name ? [i] : [],
        visited: visited.slice(), stats
      } });
    }
    function walk(i) {
      const name = values[i];
      if (!name) {
        const parent = values[Math.floor((i - 1) / 2)];
        step(2, '这里是空指针，不输出，直接回到 ' + parent + ' 的那层调用。', i);
        return;
      }
      if (i === 0) step(2, '根结点 A 存在，跳过 return，继续向下执行。', i);
      visited.push(i);
      step(3, '当前结点 ' + name + ' 非空。访问它，把 ' + name + ' 加到输出末尾。', i, i === 0 ? {
        q: '访问根结点 A 后，下一次递归会走向谁？',
        options: ['B', 'C', 'D', '回到 A'], answer: 0,
        wrong: ['', 'C 在 A 的右边。代码会在左子树处理完后才访问右子树。', 'D 也在左子树，但要先访问它的父结点。', '刚访问完 A，还要处理它的两棵子树。'],
        hint: '看看 visit 之后先调用的是 left 还是 right。',
        why: '前序遍历先访问根，然后递归遍历整棵左子树，最后才走右子树。A 的左孩子是 B。'
      } : undefined);
      const left = 2 * i + 1;
      const right = left + 1;
      step(4, '从 ' + name + ' 进入左子树，传入 ' + (values[left] || 'NULL') + '。', i);
      walk(left);
      step(5, name + ' 的左子树处理完了，接着递归处理它的右子树。', i, i === 1 ? {
        q: 'B 的左孩子为空。下一次输出的是哪个结点？',
        options: ['A', 'B', 'C', 'D'], answer: 3,
        wrong: ['根已经输出过了，从递归返回时无需再次输出。', '回到了 B 的调用现场，继续执行下一句，不会重复输出 B。', '要等 B 的整棵子树处理完，才会访问 A 的右孩子。', ''],
        hint: '回到 B 后，还有 B 自己的右子树没处理。',
        why: '递归会先处理完 B 的两棵子树。D 是 B 的右孩子，等 D 访问完，才轮到 A 的右孩子 C。'
      } : undefined);
      walk(right);
    }
    step(0, '从根结点出发。每进一层递归，都把当前子树当作一棵完整的树。');
    walk(0);
    step(6, '右子树也处理完了，回到根这一层，函数结束。', undefined, {
      q: '前序遍历的输出顺序是什么？',
      options: ['ABCD', 'ABDC', 'BDAC', 'DBCA'], answer: 1,
      wrong: ['这是按层访问的顺序。递归会先走完 A 的整棵左子树。', '', '这是把根放在左右子树之间的中序遍历。', '这是把根留到最后的后序遍历。'],
      hint: '先根，再整棵左子树，最后整棵右子树。每棵子树都用同一个规则。',
      why: '先访问 A，再依次访问左子树的 B 和 D，最后访问右子树的 C。'
    });
    return {
      title: '二叉树前序遍历',
      concept: '跟着递归走，按根、左、右的顺序访问结点。',
      intro: '递归就是函数调用自己。每次调用都有自己的指针 p。遇到空树就返回上一层，接着执行调用处后面的语句。`visit` 在这里表示输出一个结点的数据，left 和 right 分别指向左右孩子。',
      code: [
        'void pre(Node *p) {',
        '  if (!p) return;',
        '  visit(p->data);',
        '  pre(p->left);',
        '  pre(p->right);',
        '}'
      ],
      frames,
      exam: {
        topic: '二叉树递归遍历',
        idea: '先写空树的返回条件，再访问根，递归遍历左子树和右子树。在题目要求的位置处理结点数据。将访问语句放到两次递归之间就是中序，放到两次递归之后就是后序。',
        time: 'O(n)', space: 'O(h)',
        cost: '设树有 n 个结点，高度 h 按层数计。每个结点只访问一次，调用栈深度随树高增长。若树退化成一条链，辅助空间为 O(n)。'
      },
      challenge: {
        q: '仍用这棵树，把 visit 移到两次递归调用之间，输出会变成什么？',
        options: ['ABDC', 'DBCA', 'BDAC', 'ABCD'], answer: 2,
        hint: '对每棵子树都按左、根、右的顺序走。D 是 B 的右孩子。',
        why: '中序遍历先输出左子树的 B、D，再输出根 A，最后输出右子树的 C。'
      }
    };
  }

  window.ADVANCED = [uniqueLesson(), bracketLesson(), reverseLesson(), preorderLesson()];
})();
