'use strict';
const CHAPTERS=['从零读懂 C','控制流程与数组','指针与数据结构'];
const lessonKey=i=>'lesson-'+i;
const lessonScore=()=>LESSONS.filter((_,i)=>earned(lessonKey(i))).length;
const subject=()=>LESSONS[db.lesson];
const lessonState=()=>db.lessons[db.lesson];
const demo=()=>subject().demo[lessonState().sample];
const lessonEnd=()=>demo().frames.length-1;
let chapter,lessonWrong=-1,lessonOK=false,lessonHint=false;
function lessonLinks(indices){
  return indices.map(i=>`<button class="topic" data-action="lesson" data-v="${i}" ${i===db.lesson?'aria-current="step"':''}>
      <b>${number(i+1)}</b><span>${safe(LESSONS[i].title)}</span>${earned(lessonKey(i))?icon('check',17):''}</button>`).join('');
}
function contents(){
  const score=lessonScore();
  const word=$('find-topic').value.trim().toLowerCase();
  $('course-count').textContent=score+' / '+LESSONS.length;
  $('course-bar').style.width=(100*score/LESSONS.length)+'%';
  if(word){
    const hits=LESSONS.flatMap((l,i)=>[l.title,l.goal,l.tip,...l.points.flat(),...l.demo.flatMap(d=>d.code)].join(' ').toLowerCase().includes(word)?[i]:[]);
    $('topics').innerHTML=lessonLinks(hits)||'<p class="no-topics">没找到，试试「循环」或「指针」。</p>';
  }else{
    $('topics').innerHTML=CHAPTERS.map((name,k)=>`<button class="chapter" data-action="chapter" data-v="${k}" aria-expanded="${chapter===k}">${name}${icon('right',16)}</button>
      ${chapter===k?lessonLinks(LESSONS.map((_,i)=>i).slice(k*6,k*6+6)):''}`).join('');
  }
}
function classroom(i=db.lesson){
  stop();modal.close();header('classroom');
  db.lesson=i;db.home='classroom';chapter=Math.floor(i/6);
  db.lessons[i]??={sample:0,at:0};
  lessonWrong=-1;lessonHint=false;lessonOK=earned(lessonKey(i))&&!db.mistakes.includes(lessonKey(i));
  const l=subject();
  main.innerHTML=`<div class="school">
    <aside class="panel syllabus" id="syllabus">
      <div class="syllabus-title"><h2>${icon('book')}课程目录</h2><b id="course-count"></b></div>
      <div class="course-progress"><div id="course-bar"></div></div>
      <div class="topic-search"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="6"/><path d="M12 12l6 6"/></svg><input id="find-topic" type="search" placeholder="查知识点或符号" aria-label="查知识点或符号"></div>
      <div id="topics"></div>
    </aside>
    <article class="course">
      <div class="course-heading"><div class="title"><span class="level-badge">第 ${number(i+1)} 课</span><h1>${l.title}</h1></div>
        <button class="learn open-menu" data-action="catalog">${icon('book',17)}目录</button>
        <div class="lesson-arrows">
          <button data-action="lesson" data-v="${i-1}" ${i===0?'disabled':''}>${icon('left',16)}上一课</button>
          ${i===LESSONS.length-1?btn('exam','408 训练场'):`<button data-action="lesson" data-v="${i+1}">下一课${icon('right',16)}</button>`}
        </div>
      </div>
      <p class="goal">${fmt(l.goal)}</p>
      <section class="panel lab">
        <div class="playground">
          <div id="lab-art"></div>
          <div class="lab-code paper-code">
            <div class="editor-top"><strong>${icon('code')}${[0,1,5].includes(i)?'示例程序':'示例片段'}</strong>
              <span class="code-actions"><button data-action="demoFull">完整程序</button><button data-action="demoCopy" title="复制当前显示的代码">${icon('copy',16)}复制</button></span>
            </div>
            <div id="demo-source"></div>
          </div>
        </div>
        <div class="explain" aria-live="polite" id="description"></div>
        <div id="lesson-controls"></div>
      </section>
      <section class="panel theory"><h2>${icon('book')}知识点拆解</h2>
        <dl>${l.points.map(([name,desc])=>`<div><dt><code>${safe(name)}</code></dt><dd>${fmt(desc)}</dd></div>`).join('')}</dl>
        <div class="feedback hint">${icon('bulb')}<span>${fmt(l.tip)}</span></div>
      </section>
      <section class="panel quiz" id="lesson-test"></section>
      <div class="course-footer">
        ${btn('level',icon('game')+' 练一练 · '+LEVELS[l.level-1].title,'',l.level-1)}
        ${i<LESSONS.length-1?btn('lesson','下一课 · '+LESSONS[i+1].title+icon('next',17),'primary',i+1):btn('exam','进入 408 训练场'+icon('next'),'primary')}
      </div>
    </article>
  </div>`;
  $('find-topic').addEventListener('input',contents);
  contents();lessonUpdate();lessonTest();
}
function labImage(f){
  const cells=f.cells||[],n=cells.length;
  const hasText=f.output!=null;
  const caption=n?('观察'+(db.lesson===16?'递归返回':'变量变化')):hasText?'输出成功！':db.lesson===0?'我会说什么呢？':'看看会发生什么';
  const bg=`<div class="mini-land" style="background-image:url(${ART.land[Math.floor(db.lesson/6)]})"></div>`;
  const duck=`<div class="hero">${pix('duck','awake')+pix('blink','blink')}</div>`;
  const bubble=`<div class="bubble">${caption}</div>`;
  const screen=`<div class="crt"><div class="monitor">
      <div class="display" aria-label="屏幕输出"><span>${hasText?safe(f.output):''}<i></i></span></div>
      <div class="vents"></div><span class="led"></span></div><div class="foot"></div>
      <b class="output-tag">屏幕输出</b></div>`;
  const pointers=cells.map(([k,v],j)=>{
    if(!String(v).startsWith('&'))return '';
    const target=cells.findIndex(([name])=>name===v.slice(1)||name===v.slice(1)+'.val');
    if(target<0)return '';
    const from=(j+.5)*100/n, to=(target+.5)*100/n, y=4+j*1.8;
    return `<path d="M${from} 19V${y}H${to}V18m-1.6-2 1.6 2 1.6-2" stroke="${j%2?'#683788':'#17568d'}" fill="none" stroke-width="1.15"/>`;
  }).join('');
  const data=`<div class="lab-cells ${n>3?'dense':''}">
    ${pointers?`<svg viewBox="0 0 100 20" preserveAspectRatio="none">${pointers}</svg>`:''}
    ${cells.map(([k,v],j)=>`<div class="lab-cell ${f.active?.includes(j)?'changed':''}">
      <b class="${String(v).length>2?'small':''}">${safe(v)}</b><span>${safe(k)}</span></div>`).join('')}</div>`;
  const out=hasText?`<div class="printed">输出　<samp>${safe(f.output)}</samp></div>`:'';
  return `<div class="world classroom-art ${n?'memory':''}">${bg}${duck}${n>3?'':bubble}${n?data+out:screen}</div>`;
}
function demoFull(){
  const {source,output,input}=lessonProgram(db.lesson,lessonState().sample);
  const detail=input?'运行后在键盘输入 '+input+'，按回车确认。完整版本加了一句检查，读不到整数就结束程序。':
    demo().frames.at(-1).output==null?'这个版本加上了输出语句，可以直接看到最后每个格子的值。':'可以把下面的代码复制到 C 编译器里运行，和课堂结果对照。';
  dialog(icon('code',22)+' 完整程序 · '+subject().title,`<p>${detail}</p>
    <div class="example-source">${codeBlock(source.trim().split('\n'))}</div>
    <h3>预期输出</h3><pre class="out">${safe(output.trimEnd())}</pre>
    <div class="actions">${btn('close','返回课堂')}${btn('demoFullCopy',icon('copy',17)+' 复制完整程序','primary')}</div>`,true);
}
function lessonControls(){
  const {at,sample}=lessonState(),end=lessonEnd();
  $('lesson-controls').innerHTML=`<div class="samples" aria-label="切换演示示例">${subject().demo.map((d,i)=>`<button data-action="sample" data-v="${i}" aria-pressed="${sample===i}">${safe(d.label)}</button>`).join('')}</div>
    <div class="lesson-play">
      <button class="rewind" title="回到第一步" aria-label="回到第一步" data-action="demoSeek" data-v="0">${icon('reset',18)}</button>
      ${btn('demoSeek',icon('left',16)+'上一步','',at-1,at===0)}
      ${btn('demoPlay',timer?icon('pause',15)+'暂停':icon('play',15)+(at===end?'重新播放':'自动播放'),'primary')}
      ${btn('demoSeek','下一步'+icon('right',16),'',at+1,at===end)}
    </div>`;
}
function lessonUpdate(){
  const {at}=lessonState();
  const sample=demo(),f=sample.frames[at];
  $('lab-art').innerHTML=labImage(f);
  const source=$('demo-source');
  source.innerHTML=codeBlock(sample.code,f.line);
  const row=source.querySelector('.current');
  if(row&&(row.offsetTop<source.scrollTop||row.offsetTop+row.offsetHeight>source.scrollTop+source.clientHeight))
    source.scrollTop=row.offsetTop-source.clientHeight/2;
  $('description').innerHTML=`<b>步骤 ${at+1}/${sample.frames.length}</b><span>${fmt(f.note)}</span>`;
  lessonControls();save();
}
function lessonSeek(n,manual=true){
  if(manual||n>=lessonEnd())stop();
  lessonState().at=Math.max(0,Math.min(n,lessonEnd()));
  lessonUpdate();
  if(manual)beep();
}
function lessonPlay(){
  if(timer){stop();return;}
  if(lessonState().at===lessonEnd())lessonSeek(0,false);
  timer=setInterval(()=>lessonSeek(lessonState().at+1,false),3000);
  lessonControls();
}
function lessonTest(){
  const q=subject().quiz;
  $('lesson-test').innerHTML=`<div class="quiz-top"><div>${pix('block')}<h2>课后自测</h2></div>
    ${lessonOK?`<button class="learn" data-action="retryLesson" data-v="${db.lesson}">${icon('reset',16)}再练一次</button>`:`<button class="hint-btn" data-action="lessonHint">${icon('bulb',18)}${lessonHint?'收起提示':'提示'}</button>`}</div>
    <div class="question">${fmt(q.q)}</div>${options(q,lessonWrong,lessonOK,'lessonChoose')}
    <div class="quiz-result">${feedback(q,lessonWrong,lessonOK,lessonHint)}</div>`;
}
function lessonChoose(v){
  if(lessonOK)return;
  stop();
  const q=subject().quiz,id=lessonKey(db.lesson);
  lessonWrong=+v;
  if(+v===q.answer){
    lessonOK=true;
    db.mistakes=db.mistakes.filter(m=>m!==id);
    reward(id);beep('ok');save();contents();
  }else{miss(id);beep('wrong');}
  lessonTest();
  $('lesson-test').scrollIntoView({block:'nearest'});
}
Object.assign(actions,{
  classroom:()=>classroom(),lesson:v=>classroom(+v),prereq:()=>classroom([3,7,8,9,12,13,15,9,10,15,16][level]),
  chapter:v=>{chapter=chapter===+v?-1:+v;contents();},
  catalog:()=>{$('syllabus').classList.toggle('expanded');window.scrollTo(0,0);},
  sample:v=>{if(+v===lessonState().sample)return;lessonState().sample=+v;lessonSeek(0);},
  demoSeek:v=>lessonSeek(+v),demoPlay:lessonPlay,demoCopy:()=>copyText(demo().code.join('\n')),
  demoFull,demoFullCopy:()=>copyText(lessonProgram(db.lesson,lessonState().sample).source),
  lessonHint:()=>{stop();lessonHint=!lessonHint;lessonTest();$('lesson-test').scrollIntoView({block:'nearest'});},
  lessonChoose,
  retryLesson:v=>{
    if(page!=='classroom'||db.lesson!==+v)classroom(+v);
    modal.close();stop();lessonWrong=-1;lessonHint=false;lessonOK=false;lessonTest();
    $('lesson-test').scrollIntoView({block:'center'});
  }
});
document.addEventListener('keydown',e=>{
  if(page!=='classroom'||modal.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();lessonSeek(lessonState().at+(e.key==='ArrowLeft'?-1:1));}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();lessonPlay();}
});
if(db.home==='play')start();else classroom();
