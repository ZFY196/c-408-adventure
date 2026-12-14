// 每题按 C11 编写。填空编号与 gaps 下标一一对应。
window.PAPERS = [
  {
    title: '原地删除区间内的元素',
    level: 8,
    question: '顺序表 `a` 有 `n` 个整数，顺序任意，`n ≥ 0`。给定 `lo ≤ hi`，删除所有落在闭区间 `[lo, hi]` 内的元素。把剩余元素按原顺序放回表头，返回新长度。只允许扫描一遍，额外空间为常数。',
    example: 'a = [5, 2, 7, 4, 3, 1]，lo = 2，hi = 4。返回 3，前 3 项为 [5, 7, 1]。',
    thinking: '用读下标 `r` 逐个检查元素，写下标 `w` 指向下一个空位。遇到区间外的数，就把它写到空位并让 `w` 加一。始终有 `w ≤ r`（写入时），所以不会覆盖尚未读取的数。扫描结束时，`w` 就是保留的元素个数。',
    code: [
      'int retain(int a[], int n, int lo, int hi)',
      '{',
      '    int w = 0;',
      '    for (int r = 0; r < n; ++r) {',
      '        if ({{0}}) {',
      '            {{1}};',
      '            ++w;',
      '        }',
      '    }',
      '    return {{2}};',
      '}'
    ],
    gaps: [
      {
        options: ['a[r] <= lo || a[r] >= hi', 'a[r] < lo || a[r] > hi', 'a[r] < lo && a[r] > hi', 'lo <= a[r] && a[r] <= hi'],
        answer: 1,
        why: '这里要挑出保留的数。小于下界或大于上界，满足任一条件即可。恰好等于端点的数也要删除。'
      },
      {
        options: ['a[r] = a[w]', 'a[w] = r', 'a[w] = a[r]', 'a[r] = w'],
        answer: 2,
        why: '赋值号右边取出读位置的值，左边指定写入位置。样例中的 7 会从下标 2 移到下标 1。'
      },
      {
        options: ['w', 'n - w', 'w - 1', 'n'],
        answer: 0,
        why: '每保留一个元素，w 加一。即使全部删除，w 仍能正确地返回 0。'
      }
    ],
    time: 'O(n)',
    space: 'O(1)',
    cost: '每项读一次，至多写一次，只用两个下标。新长度之后的旧值已经不属于顺序表，无需清零。'
  },
  {
    title: '折半查找第一个达标值',
    level: 4,
    question: '数组 `a` 的 `n` 个整数按非递减顺序排列，允许重复，`n ≥ 0`。给定整数 `x`，找出第一个大于或等于 `x` 的元素，返回它从 0 开始的下标。若不存在，返回 `n`。要求用折半查找。',
    example: 'a = [1, 3, 3, 7]。当 x 为 3、4、8 时，分别返回 1、3、4。',
    thinking: '维护左闭右开的区间 `[l, r)`。下标小于 `l` 的元素都未达标，从 `r` 起的元素都达标。若中点值太小，排除中点及左侧。否则把右边界移到中点，继续向左找更早的位置。当边界重合时，它们恰好指向第一个达标位置，或数组末尾之后。',
    code: [
      'int firstGE(const int a[], int n, int x)',
      '{',
      '    int l = 0, r = n;',
      '    while (l < r) {',
      '        int mid = l + (r - l) / 2;',
      '        if ({{0}})',
      '            l = {{1}};',
      '        else',
      '            r = {{2}};',
      '    }',
      '    return l;',
      '}'
    ],
    gaps: [
      {
        options: ['a[mid] <= x', 'a[mid] > x', 'a[mid] == x', 'a[mid] < x'],
        answer: 3,
        why: '这个分支要向右移动左边界。只有中点值严格小于 x 时，才能排除中点。等于 x 时仍应向左找。'
      },
      {
        options: ['mid + 1', 'mid', 'mid - 1', 'r'],
        answer: 0,
        why: '中点已经不合格，下一轮从它的右邻开始。若只写 mid，区间只剩一个元素时可能永远不变。'
      },
      {
        options: ['mid - 1', 'mid + 1', 'mid', 'l'],
        answer: 2,
        why: '中点达标，可以作为答案的右边界。减一会漏掉候选位置，加一则可能让区间无法缩小。'
      }
    ],
    time: 'O(log n)',
    space: 'O(1)',
    cost: '每轮把待查区间至少缩短一半，只用三个下标。空数组的两个边界初始都为 0，直接返回 0。'
  },
  {
    title: '一趟找到倒数第 k 个结点',
    level: 7,
    question: '给定不带头结点的无环单链表，`head` 指向首个数据结点，空表为 `NULL`。只从表头出发一趟，返回倒数第 `k` 个结点的指针，倒数第 1 个是尾结点。若 `k ≤ 0` 或超过表长，返回 `NULL`。不得改变链表。',
    example: '链表 8 → 2 → 6 → 5。k = 2 时返回指向 6 的指针，k = 5 时返回 NULL。',
    thinking: '让快指针先走 `k` 步，若没走够就已到空指针，说明表长不足。随后两个指针同步前进，始终相距 `k` 步。快指针到达尾结点之后的空位置时，从慢指针到链尾正好还有 `k` 个结点。',
    code: [
      '#include <stddef.h>',
      'typedef struct Node {',
      '    int data;',
      '    struct Node *next;',
      '} Node;',
      '',
      'Node *kthLast(Node *head, int k)',
      '{',
      '    if (k <= 0) return NULL;',
      '    Node *fast = head, *slow = head;',
      '    for (int i = 0; {{0}}; ++i) {',
      '        if ({{1}}) return NULL;',
      '        fast = fast->next;',
      '    }',
      '    while ({{2}}) {',
      '        fast = fast->next;',
      '        slow = slow->next;',
      '    }',
      '    return slow;',
      '}'
    ],
    gaps: [
      {
        options: ['i <= k', 'i == k', 'i < k', 'i < k - 1'],
        answer: 2,
        why: '从 i = 0 开始，到 i = k - 1 为止，恰好走 k 次。k = 1 时快指针应先走一步。'
      },
      {
        options: ['fast == slow', 'fast == NULL', 'fast != NULL', 'k == 1'],
        answer: 1,
        why: '每次取 next 前先检查快指针。若刚好走完第 k 步才到 NULL，表长就等于 k，应当返回首结点。'
      },
      {
        options: ['slow == NULL', 'fast == NULL', 'slow != NULL', 'fast != NULL'],
        answer: 3,
        why: '快指针决定何时停。样例中快指针先到 6，再同步走两步到 NULL，此时慢指针正好在 6。'
      }
    ],
    time: 'O(n)',
    space: 'O(1)',
    cost: '设表长为 n。两个指针都只向后移动，各自至多走 n 步，无需辅助数组。空表和非法 k 都返回 NULL。'
  },
  {
    title: '统计二叉树的单分支结点',
    level: 11,
    question: '二叉树采用二叉链表存储，空指针用 `NULL` 表示。请递归统计整棵树中恰好有一个孩子的结点数并返回，结点总数在 `int` 范围内。叶子和同时拥有两个孩子的结点都不计入。',
    example: 'A 的两个孩子是 B、C。B 只有左孩子 D，C 只有右孩子 E，D 和 E 是叶子。返回 2。',
    thinking: '空树贡献 0。对每个非空结点，分别判断左、右孩子是否存在。两个判断的结果不同，就说明恰有一个孩子，当前结点贡献 1。再递归统计左右子树，把三部分相加。',
    code: [
      '#include <stddef.h>',
      'typedef struct Tree {',
      '    int data;',
      '    struct Tree *left, *right;',
      '} Tree;',
      '',
      'int countOne(const Tree *t)',
      '{',
      '    if (t == NULL) return {{0}};',
      '    int one = (t->left != NULL)',
      '              {{1}} (t->right != NULL);',
      '    int L = countOne(t->left);',
      '    int R = countOne(t->right);',
      '    return {{2}};',
      '}'
    ],
    gaps: [
      {
        options: ['0', '1', '-1', '2'],
        answer: 0,
        why: '空树里没有结点，因此计数为 0。先处理空树，也保证了后面可以安全访问孩子指针。'
      },
      {
        options: ['||', '&&', '==', '!='],
        answer: 3,
        why: '两个括号各得到 0 或 1。只有结果不同，即一边有孩子、另一边为空时，one 才等于 1。'
      },
      {
        options: ['L + R', 'one + L + R', 'one + L', 'L > R ? L : R'],
        answer: 1,
        why: '左右子树互不重叠，且都不含当前根结点。要把两棵子树的计数和根结点的贡献相加。'
      }
    ],
    time: 'O(n)',
    space: 'O(h)',
    cost: 'n 个结点各访问一次。递归同时保留的调用层数随树高 h 增长。树退化成一条链时，辅助空间达到 O(n)。'
  },
  {
    title: '判断出栈序列是否合法',
    level: 9,
    question: '整数 1 到 `n` 必须依次进同一个初始为空的栈，进栈和出栈可以交替。给定这 n 个整数的一个排列 `out`，判断它能否作为出栈序列，能则返回 1，否则返回 0。提供容量为 n 的独立数组 `s` 作辅助栈，`n ≥ 0`，空序列合法。',
    example: 'n = 3 时，[2, 1, 3] 合法。[3, 1, 2] 不合法，因为 3 出栈后，2 挡在 1 上方。',
    thinking: '按顺序把每个数压栈。每次压栈后，只要栈顶等于下一个期望输出，就连续弹出。每个数只出现一次，栈顶一旦匹配就必须先弹出，否则新压入的数会挡住它。所有数入栈后，检查是否已匹配完整序列。',
    code: [
      'int valid(const int out[], int n, int s[])',
      '{',
      '    int top = 0, j = 0;',
      '    for (int i = 0; i < n; ++i) {',
      '        s[{{0}}] = i + 1;',
      '        while (top > 0 && j < n &&',
      '               {{1}}) {',
      '            --top;',
      '            ++j;',
      '        }',
      '    }',
      '    return {{2}};',
      '}'
    ],
    gaps: [
      {
        options: ['++top', 'top', 'top + 1', 'top++'],
        answer: 3,
        why: 'top 表示栈内元素个数，也是下一个空位的下标。后缀自增用原下标写入，随后 top 增加 1。'
      },
      {
        options: ['s[top - 1] == out[j]', 's[0] == out[j]', 's[top] == out[j]', 's[top - 1] == out[i]'],
        answer: 0,
        why: '栈顶在 top - 1，j 是下一个待匹配的出栈下标。同一次入栈可能触发多次出栈，所以 j 和 i 不一定相同。'
      },
      {
        options: ['j > 0', 'top == n', 'j == n', 'j == 0'],
        answer: 2,
        why: 'j 记录已成功匹配的个数。全部 n 项都匹配才算合法。n 为 0 时，这个条件也成立。'
      }
    ],
    time: 'O(n)',
    space: 'O(n)',
    cost: '虽然有两层循环，但每个数只入栈一次、至多出栈一次。逆序输出时需要先存入全部 n 个数，辅助栈占 O(n) 空间。'
  }
];
