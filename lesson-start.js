'use strict';
(() => {
  function hello(word){
    return {label:word,code:['#include <stdio.h>','','int main(void) {','    printf("'+word+'\\n");','    return 0;','}'],
      frames:[
        {line:1,note:'运行之前，先让编译器读入 `stdio.h` 里的声明，这样它就认识输出工具 `printf` 了。'},
        {line:3,note:'程序从 `main` 进入。顺着左花括号往下看，里面就是要做的事。'},
        {line:4,note:'执行 `printf`，屏幕显示 `'+word+'`。末尾的 `\\n` 让光标换到下一行。',output:word+'\n'},
        {line:5,note:'`return 0;` 把成功状态交还给系统。屏幕上不会多出一个 0。',output:word+'\n'}
      ]};
  }
  function symbols(skip){
    return {label:skip?'注释第二句':'执行两句',
      code:['#include <stdio.h>','int main(void) {','    printf("A");','    '+(skip?'// ':'')+'printf("B");','    return 0;','}'],
      frames:[
        {line:2,note:'从 `main` 开始，进入这对花括号包起来的代码。'},
        {line:3,note:'第一条输出语句写出 A，分号告诉编译器这条语句到此结束。',output:'A'},
        ...(skip?[]:[{line:4,note:'这一句接着写 B。第一句没有换行，所以两次输出紧挨着。',output:'AB'}]),
        {line:5,note:skip?'第 4 行开头有 `//`，这一整行都是注释。程序直接结束，只留下 A。':'两条输出语句都执行了。换成「注释第二句」再看一次。',output:skip?'A':'AB'}
      ]};
  }
  function types(letter){
    const ch=letter?'B':'A',num=letter?8:3;
    return {label:letter?'第 8 个 · B':'第 3 个 · A',
      code:['int n = '+num+';','double price = '+num+'.5;', "char grade = '"+ch+"';"],
      frames:[
        {line:1,note:'`int` 用来存整数，`n` 是自己取的名字。它现在装着 '+num+'。',cells:[['n',num]],active:[0]},
        {line:2,note:'`double` 用来存浮点数。小数点也是代码的一部分，这里写的是 '+num+'.5。',cells:[['n',num],['price',num+.5]],active:[1]},
        {line:3,note:'单引号里的 `'+ch+'` 是一个字符。`grade` 保存的是这个字符对应的编码值。',cells:[['n',num],['price',num+.5],['grade',"'"+ch+"'"]],active:[2]}
      ]};
  }
  function assign(n){
    return {label:'a 从 '+n+' 开始',code:['int a = '+n+';','int b = a;','a = a + 1;'],
      frames:[
        {line:1,note:'准备一个叫 `a` 的整数格子，给它初始值 '+n+'。',cells:[['a',n]],active:[0]},
        {line:2,note:'新建 `b`，把 `a` 里的 '+n+' 复制进去。现在两个格子各有一份。',cells:[['a',n],['b',n]],active:[1]},
        {line:3,note:'先算 '+n+' 加 1，再把 '+(n+1)+' 写回 `a`。`b` 里原来的值不会跟着变。',cells:[['a',n+1],['b',n]],active:[0]}
      ]};
  }
  function arithmetic(n){
    const q=Math.floor(n/2),r=n%2;
    return {label:n+' 颗糖',code:['int n = '+n+';','int each = n / 2;','int left = n % 2;','double half = n / 2.0;'],
      frames:[
        {line:1,note:'有 '+n+' 颗糖，准备分给 2 个人。',cells:[['n',n]],active:[0]},
        {line:2,note:'两个整数相除，只取整数部分。每人能分到 '+q+' 颗完整的糖。',cells:[['n',n],['each',q]],active:[1]},
        {line:3,note:'`%` 取余数。分完以后还剩 '+r+' 颗。',cells:[['n',n],['each',q],['left',r]],active:[2]},
        {line:4,note:'把除数写成 `2.0` 就会做浮点除法。允许切开糖时每人得到 '+(n/2).toFixed(1)+' 颗。',cells:[['n',n],['each',q],['left',r],['half',(n/2).toFixed(1)]],active:[3]}
      ]};
  }
  function io(n){
    return {label:'输入 '+n,code:['#include <stdio.h>','int main(void) {','    int n;','    scanf("%d", &n);','    printf("%d\\n", n + 1);','    return 0;','}'],
      frames:[
        {line:3,note:'程序进入 `main` 后，先给整数 `n` 留出位置。问号表示还没有确定的值。',cells:[['n','?']],active:[0]},
        {line:4,note:'模拟键盘输入 '+n+'。`scanf` 按 `%d` 读整数，沿着 `&n` 给的地址写进 `n`。',cells:[['n',n]],active:[0]},
        {line:5,note:'`printf` 用 '+(n+1)+' 替换 `%d`。只算了 `n + 1`，所以 `n` 本身还是 '+n+'。',cells:[['n',n]],output:String(n+1)+'\n'},
        {line:6,note:'程序正常结束。换一个输入，再看看输出和变量有什么不同。',cells:[['n',n]],output:String(n+1)+'\n'}
      ]};
  }
  window.START_LESSONS=[
    {title:'第一段 C 程序',level:1,
      goal:'程序是写给电脑的一组指令。第一课只做一件事，让屏幕显示一句问候。点「自动播放」，跟着高亮逐行读。',
      points:[
        ['#include','写好的 C 代码通常保存在 `.c` 文件里。编译器会把代码翻译成计算机能执行的指令。第一行让编译器认识 `printf` 等标准输入输出函数。'],
        ['int main(void)','`main` 是程序入口。`int` 表示最后交回一个整数，`void` 表示这里不用传入参数。先从大括号里的第一句开始读。'],
        ['printf','函数是一段有名字、可以反复使用的代码。调用 `printf` 就能输出文字。双引号圈出文字范围，`\\n` 表示换行，引号本身不会显示。'],
        ['return 0;','结束 `main`，向操作系统报告程序正常完成。要在屏幕上显示数字 0，可以写 `printf("0");`。']
      ],
      tip:'想在自己的电脑上运行时，把完整代码保存成 .c 文件，再用 C 编译器编译并运行。课堂里已做好演示，先学会读懂每句的作用就行。',
      demo:[hello('Hello!'),hello('Hi, 408!')],
      quiz:{q:'在 `main` 里先执行 `printf("Hi");`，再执行 `return 0;`。屏幕会显示什么？',options:['Hi0','Hi','0','"Hi"'],answer:1,hint:'找出专门负责屏幕输出的那条语句。',why:'只有 `printf` 写出 Hi。双引号标出文字范围，0 作为程序的结束状态交给系统。'}},
    {title:'标点与注释',level:1,
      goal:'一行代码里有好几种括号。先找到语句的边界，再看看加上两个斜杠会发生什么。',
      points:[
        ['{ }','花括号把一组语句包起来，形成一个代码块。缩进能帮你看出哪些语句属于同一组。'],
        ['( ) 和 " "','调用函数时，圆括号里放要交给它的内容。`printf("A");` 中的双引号把字母 A 标成一段文字。'],
        [';','分号标出许多语句的结尾，换行通常不能代替它。`#include` 这类预处理指令末尾不用加分号。'],
        ['// 和 /* */','`//` 后到行末是单行注释。`/*` 和 `*/` 之间是块注释，可以跨行。注释可以写给自己看，也能暂时停用代码。']
      ],
      tip:'代码中的引号、括号和分号要用英文半角符号。`printf` 是小写，写成 `Printf` 就变成了另一个名字。',
      demo:[symbols(false),symbols(true)],
      quiz:{q:'这一整行是 `// printf("OK");`。它会输出什么？',options:['OK','//','报错','没有输出'],answer:3,hint:'先看这行最左边的两个字符。',why:'开头的 `//` 把后面的内容变成了注释，输出语句不会执行。'}},
    {title:'三种基本类型',level:1,
      goal:'人数、价格和一个字母，适合用不同的类型保存。观察类型、名字和值在代码中各写在哪里。',
      points:[
        ['int','整数类型能存 0、正整数和负整数，适合当下标或计数器。`int n = 3;` 中的 `n` 是变量名。'],
        ['double / float','这两种浮点类型可以近似表示小数，通常 `double` 更精确。把 `3.9` 赋给 `int` 时，小数部分会被截去，得到 3。'],
        ['char',"在这个例子里，`char` 存一个英文字母。`'A'` 是字符常量，`\"A\"` 是字符串，后面还包含一个结束标记。"],
        ['取名字','建议用英文字母开头，后面可以加数字和下划线。`sum2` 可以，`2sum` 不行。`a` 和 `A` 是两个名字，`int` 等关键字不能当变量名。']
      ],
      tip:'从这一课开始，有些示例只展示核心语句。可以把这些语句放进第一课的 `main` 大括号内，在 `return 0;` 之前执行。',
      demo:[types(false),types(true)],
      quiz:{q:'想让变量保留数值 3.5，选哪一行？',options:['double x = 3.5;','int x = 3.5;', "char x = '3';",'int x = 35;'],answer:0,hint:'哪种类型可以保存小数部分？',why:'`double` 可以表示 3.5。把 3.5 存进整数变量只会得到 3。'}},
    {title:'变量与赋值',level:1,
      goal:'把变量想成有名字的格子。看看把 a 的值复制给 b 以后，再给 a 加 1，b 会不会跟着变。',
      points:[
        ['int a = 3;','定义变量时，先写类型，再写名字。把第一个值放进去叫初始化。局部变量只写 `int a;` 时，不要直接读取它。'],
        ['b = a;','把单个等号读作“把右边的值写进左边”。右边可以是一个算式，左边要能存结果，例如一个已定义的变量。'],
        ['a = a + 1;','先读出 a 的旧值，再加 1，最后覆盖原来的 a。可以把这句话拆成读、算、写三个动作。'],
        ['a += 2;','这里是 `a = a + 2;` 的简写。单独写一句 `a++;` 或 `++a;` 都会让 a 加 1。放在表达式里，前者取旧值，后者取加 1 后的值。']
      ],
      tip:'交换两个值时，先用一个临时变量保存可能被覆盖的旧值。第 1 关会用三个木箱演示这个过程。',
      demo:[assign(3),assign(7)],
      quiz:{q:'执行 `int x = 4; int y = x; x = 9;` 之后，y 是多少？',options:['9','13','4','0'],answer:2,hint:'找最后一次给 y 写入数值的地方。',why:'初始化 y 时读到的 x 是 4。最后一句只改了 x。'}},
    {title:'算术与整除',level:1,
      goal:'把几颗糖平均分给两个人。能分几颗、还剩几颗、允许掰开又能分多少？这三个问题对应三种写法。',
      points:[
        ['+  -  *  /','加、减、乘、除。先算乘除，再算加减。`2 + 3 * 4` 得 14，`(2 + 3) * 4` 得 20。'],
        ['/','两个整数相除，结果向 0 截断。`7 / 2` 得 3，`-7 / 2` 得 -3。若写成 `7 / 2.0` 则得到 3.5。'],
        ['%','余数运算用于整数。`7 % 2` 是 1，`8 % 2` 是 0。可以用它判断一个整数能否被另一个整数整除。除数不能是 0。']
      ],
      tip:'`double x = 7 / 2;` 先算出了整数 3，存进 x 后是 3.0。需要小数结果时，要在运算前就把其中一个数写成浮点数。',
      demo:[arithmetic(7),arithmetic(8)],
      quiz:{q:'`11 / 4` 和 `11 % 4` 依次是多少？',options:['2.75 和 0','2 和 3','3 和 2','2 和 1'],answer:1,hint:'从 11 里能拿走几组 4，还剩几个？',why:'11 可以拆成 2 组 4 加 3。整数商为 2，余数为 3。'}},
    {title:'键盘输入与输出',level:1,
      goal:'选一个模拟的键盘输入，让程序读入整数、加 1 再显示。看清输入、计算和输出分别发生在哪一句。',
      points:[
        ['scanf("%d", &n);','`scanf` 从输入中读取数据。`%d` 表示按十进制整数读取，`&n` 是变量 n 的地址，告诉它把结果写到哪里。这里假设输入有效。'],
        ['printf("%d", n);','输出时，`%d` 在文字里给整数留了一个位置，后面的 n 提供要显示的值。逗号隔开传给函数的不同内容。'],
        ['%d  %c  %f','输出一个 `int` 用 `%d`，一个字符用 `%c`，输出 `double` 可用 `%f`。用 `scanf` 读一个 `double` 时要用 `%lf`。']
      ],
      tip:'实际写程序时，要检查输入有没有成功。读取一个整数时，`scanf` 返回 1 表示成功写入一个数。下一课会学怎么判断结果。',
      demo:[io(4),io(9)],
      quiz:{q:'已有 `int n;`，想把键盘输入的整数存进 n，该怎么写？',options:['printf("%d", n);','scanf("%d", n);','printf("n");','scanf("%d", &n);'],answer:3,hint:'输入要用 scanf，还要告诉它把结果写到哪里。',why:'`&n` 给出 n 的地址，`%d` 指定整数格式，`scanf` 把读到的整数写进 n。'}}
  ];
})();
