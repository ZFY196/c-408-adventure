'use strict';
const LESSONS=[...START_LESSONS,...FLOW_LESSONS,...MEMORY_LESSONS];

// Give every snippet a runnable version. The short form keeps its original
// line numbers, so the classroom can highlight one statement at a time.
function lessonProgram(index,sample){
  const d=LESSONS[index].demo[sample], end=d.frames.at(-1);
  let code=d.code.slice(),output=end.output;
  const print={
    2:'printf("%d %.1f %c\\n", n, price, grade);',
    3:'printf("%d %d\\n", a, b);',
    4:'printf("%d %d %d %.1f\\n", n, each, left, half);',
    6:'printf("%d %d %d %d %d\\n", x, in, edge, out, diff);'
  }[index];
  if(print){
    code.push(print);
    output=end.cells.map(([,v])=>String(v).replaceAll("'","")).join(' ')+'\n';
  }
  if(index===5)code=code.map(line=>line.replace('scanf("%d", &n);','if (scanf("%d", &n) != 1) return 1;'));
  if(!code.some(line=>line.startsWith('int main('))){
    code=['int main(void) {',...code.map(line=>'    '+line),'    return 0;','}'];
  }
  if(!code[0].startsWith('#include'))code.unshift('#include <stdio.h>','');
  return {source:code.join('\n')+'\n',output,input:index===5?String(d.frames[1].cells[0][1]):null};
}
