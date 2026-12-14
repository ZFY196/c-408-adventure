'use strict';
// Run with node tools/pack.cjs after editing the standalone game's sources.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const scripts=[];
const base=read('index.html')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+read(name)+'\n</style>')
 .replace(/[ \t]*<script defer src="([^"]+)"><\/script>\r?\n?/g,(_,name)=>{
   const contents=read(name);
   new vm.Script(contents,{filename:name});
   assert(!/<\/script/i.test(contents));
   scripts.push('<script>\n'+contents+'\n</script>');
   return '';
 });
const html=base.replace('</body>',()=>scripts.join('\n')+'\n</body>');
assert(!/\b(?:src|href)="[^"]+\.(css|js)"/.test(html));
const ctx=vm.createContext({});
vm.runInContext('globalThis.window=globalThis',ctx);
for(const file of ['basics','advanced','exam','levels','examples','lesson-start','lesson-flow','lesson-memory','lesson-programs'])vm.runInContext(read(file+'.js'),ctx);
const levels=vm.runInContext('LEVELS',ctx);
assert.equal(levels.length,ctx.EXAMPLES.length);
function check(q){
  assert(q.options.length===4&&q.why&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
  assert.equal(new Set(q.options).size,4);
}
for(const l of levels){
  assert.equal(l.frames.filter(f=>f.quiz).length,3);
  for(const f of l.frames){
    assert(f.note&&f.view&&f.line>=0&&f.line<=l.code.length);
    if(f.quiz)check(f.quiz);
  }
  check(l.challenge);
}
for(const p of ctx.PAPERS){
  p.gaps.forEach(check);
  const ids=[...p.code.join('\n').matchAll(/\{\{(\d+)\}\}/g)].map(m=>+m[1]);
  assert.equal(ids.length,p.gaps.length);
  assert(ids.every((id,i)=>id===i));
}
const lessons=vm.runInContext('LESSONS',ctx);
for(const [i,l] of lessons.entries()){
  assert(levels[l.level-1]&&l.demo.length===2&&l.points.length>=3);
  check(l.quiz);
  l.demo.forEach((d,k)=>{
    assert(d.frames.length>1);
    for(const f of d.frames){
      assert(d.code[f.line-1]&&f.note);
      assert((f.active||[]).every(j=>f.cells[j]));
    }
    const {source,output}=ctx.lessonProgram(i,k);
    assert(source.includes('int main(')&&typeof output==='string');
  });
}
const out=path.join(root,'C语言大冒险.html');
fs.writeFileSync(out,html);
console.log(out,lessons.length+' lessons, '+levels.length+' levels, '+ctx.PAPERS.length+' papers.');
