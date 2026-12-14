(() => {
  'use strict';

  // 沿用关卡里的代码，补上输入数据、程序入口及结果输出。
  const lines = number => LEVELS[number - 1].code;
  const example = (body, output) => ({
    source: ['#include <stdio.h>', '', ...body].join('\n') + '\n',
    output
  });

  function withMain(number, print, output) {
    const body = lines(number).map(line => '    ' + line);
    return example(['int main(void) {', ...body, '    ' + print, '    return 0;', '}'], output);
  }

  function swapExample(number, output) {
    const body = lines(number).slice();
    body.splice(body.indexOf('    return 0;'), 0, '    printf("a = %d, b = %d\\n", a, b);');
    return example(body, output);
  }

  const listType = [
    'typedef struct Node {',
    '    int data;',
    '    struct Node *next;',
    '} Node;',
    ''
  ];
  const listMain = [
    '',
    'int main(void) {',
    '    Node c = {9, NULL};',
    '    Node b = {5, &c};',
    '    Node a = {2, &b};',
    '    Node *head = &a;'
  ];

  window.EXAMPLES = [
    swapExample(1, 'a = 5, b = 3'),
    withMain(2, 'printf("max = %d\\n", max);', 'max = 7'),
    withMain(3, 'printf("sum = %d, i = %d\\n", sum, i);', 'sum = 6, i = 4'),
    withMain(4, 'printf("max = %d\\n", max);', 'max = -2'),
    withMain(5, 'printf("x = %d, *p = %d, y = %d\\n", x, *p, y);', 'x = 8, *p = 8, y = 5'),
    swapExample(6, 'a = 8, b = 3'),
    example([
      ...listType, ...lines(7), ...listMain,
      '    printf("n = %d\\n", count(head));',
      '    return 0;',
      '}'
    ], 'n = 3'),
    example([
      ...lines(8),
      '',
      'int main(void) {',
      '  int a[] = {2, 2, 3, 3, 5};',
      '  int n = (int)(sizeof a / sizeof a[0]);',
      '  int len = unique(a, n);',
      '  printf("len = %d\\n", len);',
      '  for (int i = 0; i < len; ++i) {',
      '    if (i > 0) printf(" ");',
      '    printf("%d", a[i]);',
      '  }',
      '  printf("\\n");',
      '  return 0;',
      '}'
    ], 'len = 3\n2 3 5'),
    // 将栈移至 main，避免依赖 MSVC 不支持的变长数组。
    example([
      'int match(char s[], int n, char st[]) {',
      '  int top = 0;',
      ...lines(9).slice(2),
      '',
      'int main(void) {',
      '  char s[] = "([]]";',
      '  char st[sizeof s];',
      '  int n = (int)sizeof s - 1;',
      '  printf("match = %d\\n", match(s, n, st));',
      '  return 0;',
      '}'
    ], 'match = 0'),
    example([
      ...listType, ...lines(10), ...listMain,
      '    head = reverse(head);',
      '    for (Node *p = head; p != NULL; p = p->next) {',
      '        printf("%d -> ", p->data);',
      '    }',
      '    printf("NULL\\n");',
      '    return 0;',
      '}'
    ], '9 -> 5 -> 2 -> NULL'),
    example([
      'typedef struct Node {',
      '  char data;',
      '  struct Node *left, *right;',
      '} Node;',
      '',
      'void visit(char data) {',
      '  printf("%c", data);',
      '}',
      '',
      ...lines(11),
      '',
      'int main(void) {',
      "  Node d = {'D', NULL, NULL};",
      "  Node b = {'B', NULL, &d};",
      "  Node c = {'C', NULL, NULL};",
      "  Node a = {'A', &b, &c};",
      '  pre(&a);',
      '  printf("\\n");',
      '  return 0;',
      '}'
    ], 'ABDC')
  ];
})();
