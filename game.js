'use strict';
const main=$('main'), modal=$('modal'), SAVE='c-adventure-v1';
const db={last:0,muted:false,steps:{},solved:{},earned:[],mistakes:[],papers:{},notes:{},home:'classroom',lesson:0,lessons:{}};
let saved=true;
try {Object.assign(db,JSON.parse(localStorage.getItem(SAVE)||'{}'));} catch { saved=false; }
let level=db.last, page='play',timer,wrong=-1,hint=false,toastTimer,ac;
const current=()=>LEVELS[level];
const step=()=>db.steps[level]||0;
const last=()=>current().frames.length-1;
const frame=()=>current().frames[step()];
const questions=i=>LEVELS[i].frames.flatMap((f,j)=>f.quiz?[j]:[]);
const earned=id=>db.earned.includes(id);
const keyAt=(i,j)=>i+'-'+j;
const score=i=>questions(i).filter(j=>earned(keyAt(i,j))).length;
const passed=i=>score(i)===questions(i).length;
const done=()=>db.solved[level]||[];
const solved=j=>done().includes(j);
const finished=()=>questions(level).every(solved);
const idNow=()=>keyAt(level,step());
function message(text){
  const host=modal.open?modal:document.body;
  if(!$('toast')){const el=document.createElement('div');el.id='toast';el.role='status';host.append(el);}
  else if($('toast').parentNode!==host)host.append($('toast'));
  $('toast').textContent=text;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast')?.classList.remove('show'),2100);
}
function save(){
  try{localStorage.setItem(SAVE,JSON.stringify(db));saved=true;}
  catch { if(saved) message('浏览器未允许保存进度，本次仍可正常游玩');saved=false; }
  $('xp').textContent=db.earned.reduce((n,id)=>n+(id.startsWith('exam')?30:10),0)+' XP';
  $('sound').innerHTML=icon(db.muted?'mute':'sound',21);
  $('sound').title=db.muted?'打开音效':'关闭音效';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function reward(id){
  if(earned(id))return;
  db.earned.push(id); save(); message('获得 '+(id.startsWith('exam')?30:10)+' XP！');
}
function miss(id){if(!db.mistakes.includes(id)){db.mistakes.push(id);save();}}
function beep(kind='step'){
  if(db.muted)return;
  try {
    ac=ac||new AudioContext();
    if(ac.state==='suspended')ac.resume();
    const tones={step:[510],win:[523,659,784,1046],ok:[659,880],wrong:[330,247]};
    tones[kind].forEach((hz,i)=>{
      let osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.085*i;
      osc.type='triangle';osc.frequency.value=hz;g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(.105,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.16);
      osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+.17);
    });
  } catch {}
}
function header(which){
  page=which;
  document.querySelectorAll('nav button').forEach(b=>{
    if(b.dataset.action===which)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
}
const btn=(action,text,cls='',value='',disabled=false)=>`<button class="btn ${cls}" data-action="${action}" data-v="${value}" ${disabled?'disabled':''}>${text}</button>`;
function dialog(title,body,wide=false){
  stop();
  if(modal.contains($('toast')))document.body.append($('toast'));
  modal.className=wide?'wide':'';
  modal.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2>
    <button class="icon-button" data-action="close" aria-label="关闭">${icon('close',24)}</button></div>
    <div class="dialog-body">${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function start(i=level){
  stop();modal.close();level=i;db.last=i;db.home='play';save();header('play');
  hint=false;wrong=-1;
  const l=current();
  main.innerHTML=`<div class="title-row">
    <div class="title"><span class="level-badge">LEVEL ${number(i+1)}</span><h1>${l.title}</h1>
      <button class="learn" data-action="learn">${icon('book',19)} 知识卡片</button>
    </div>
    <button class="progress" title="打开关卡地图" data-action="map">
      ${pix('flag')}<span>关卡进度</span><span class="track">${LEVELS.map((_,j)=>`<b class="${passed(j)?'cleared':j===i?'here':''}"></b>`).join('')}</span>
      <strong>${i+1}<span> / ${LEVELS.length}</span></strong>
    </button>
  </div>
  <div class="workspace">
    <section class="panel game-panel" aria-label="可视化演示">
      <div id="scene"></div>
      <div class="controls" id="controls"></div>
    </section>
    <section class="panel editor" aria-label="C 语言代码">
      <div class="editor-top"><strong>${icon('code',23)}C 代码</strong><span class="code-actions">
        <button title="查看完整 C 程序和预期输出" data-action="example">完整程序</button>
        <button title="复制画面中的代码" data-action="copy">${icon('copy',17)} 复制</button></span></div>
      <div id="source"></div>
      <div class="note" id="note" aria-live="polite"></div>
    </section>
  </div>
  <section class="panel quiz" id="quiz"></section>
  <footer>← → 切换步骤 <span>·</span> 空格键 播放 / 暂停 <span>·</span> A – D 选择答案</footer>`;
  update();
}
function controls(){
  const n=step();
  $('controls').innerHTML=`<div class="status">
    <button class="icon-button" title="回到第一步" aria-label="回到第一步" data-action="reset">${icon('reset')}</button>
    <div><span>步骤 </span><strong>${n+1}</strong> / ${last()+1}</div></div>
    <div class="control-group">
    ${btn('back',icon('left',17)+'上一步','plain','',!n)}
    ${btn('auto',timer?icon('pause',16)+'暂停':icon('play',16)+'自动播放','auto')}
    ${btn('forward','下一步'+icon('right',17),'primary','',n===last())}</div>`;
}
function update(){
  const f=frame();
  $('scene').innerHTML=scene(f,current(),level);
  $('source').innerHTML=codeBlock(current().code,f.line);
  const marked=$('source').querySelector('.current');
  if(marked){
    const p=$('source');
    if(marked.offsetTop<p.scrollTop||marked.offsetTop+marked.offsetHeight>p.scrollTop+p.clientHeight)
      p.scrollTop=marked.offsetTop-p.clientHeight/2+marked.offsetHeight/2;
  } else $('source').scrollTop=0;
  $('note').innerHTML=icon('terminal',20)+'<div>'+fmt(f.note)+'</div>';
  controls(); renderQuiz();save();
}
function stop(){
  if(!timer)return;
  clearInterval(timer);timer=null;
  if($('controls'))controls();
  if($('lesson-controls'))lessonControls();
}
function seek(n,manual=true){
  const old=step(),previous=frame();
  if(manual)stop();
  db.steps[level]=Math.min(last(),Math.max(0,n));wrong=-1;hint=false;
  if(step()===last())stop();
  update();
  if(step()===old+1)transfer(previous,frame(),level);
  if(manual)beep();
}
function auto(){
  if(timer){stop();return;}
  if(step()===last())seek(0);
  timer=setInterval(()=>seek(step()+1,false),1950);
  controls();
}
function options(q,chosen,ok,action='choose'){
  return `<div class="answers">${q.options.map((answer,i)=>{
    const cls=ok&&q.answer===i?'good':chosen===i?'bad':'';
    return `<button class="answer ${cls}" data-action="${action}" data-v="${i}" ${ok?'disabled':''}><kbd>${'ABCD'[i]}</kbd><span>${fmt(answer)}</span>${cls?icon(cls==='good'?'check':'close'):''}</button>`;
  }).join('')}</div>`;
}
function feedback(q,choice,ok,showHint){
  if(ok)return `<div class="feedback yes" role="status">${icon('check')}<span><b>答对啦！</b> ${fmt(q.why)}</span></div>`;
  let text=choice>=0?`<div class="feedback no" role="status">${icon('reset')}<span><b>再试一次。</b> ${fmt(q.wrong?.[choice]||q.hint)}</span></div>`:'';
  if(showHint&&(choice<0||q.wrong?.[choice]))text+=`<div class="feedback hint">${icon('bulb')}<span>${fmt(q.hint)}</span></div>`;
  return text;
}
function renderQuiz(){
  const q=frame().quiz, qs=questions(level),at=step(),ok=solved(at);
  const upcoming=qs.find(n=>n>at&&!solved(n))??qs.find(n=>!solved(n));
  const all=finished();
  const count=q?qs.indexOf(at)+1:done().length;
  const title=`<div class="quiz-top"><div>${pix('block')}<h2>随堂挑战</h2><span class="count">${count} / ${qs.length}</span></div>
    ${q&&!ok?`<button class="hint-btn" data-action="hint">${icon('bulb',18)}${hint?'收起提示':'提示'}</button>`:''}</div>`;
  let next=all?btn('summary','通关小结 '+icon('next'),'primary'):btn('seek','前往第 '+(upcoming+1)+' 步答题 '+icon('next'),'primary',upcoming);
  if(all&&at<last())next=btn('seek','查看运行结果 '+icon('next'),'primary',last());
  $('quiz').innerHTML=title+(q?
    `<div class="question">${fmt(q.q)}</div>${options(q,wrong,ok)}
      <div class="quiz-result">${feedback(q,wrong,ok,hint)}${ok?next:''}</div>`:
    `<div class="waiting"><div><h3>${all?'全部答对了，挑战成功！':at===last()?'本关演示结束':'跟着代码走一走'}</h3><p>${all?fmt(current().exam.idea):at===last()?'可以回到题目练习，或点击「自动播放」从头再看一遍。':'点击「自动播放」连续看完本关，想答题时可以随时暂停。'}</p></div>${next}</div>`);
}
function choose(i){
  const q=frame().quiz;
  if(!q||solved(step()))return;
  stop();
  if(i===q.answer){
    (db.solved[level]??=[]).push(step());reward(idNow());
    beep(finished()?'win':'ok');celebrate();save();
    document.querySelector('.track b:nth-child('+(level+1)+')').classList.toggle('cleared',passed(level));
  } else {beep('wrong');wrong=i;miss(idNow());}
  renderQuiz();
  $('quiz').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function knowledge(){
  const l=current();
  dialog(icon('book',25)+' 知识卡片',`<h3>${l.title}</h3>
    <p>${fmt(l.intro)}</p><h3>本关目标</h3><p>${fmt(l.concept)}</p>
    <div class="tint"><b>怎么看演示？</b><p>代码高亮表示刚执行的语句。带问号的格子表示还没放入确定的值。点击「下一步」一次看一处变化，遇到随堂挑战可以先猜，再运行验证。</p></div>
    <div class="actions">${btn('example','完整程序') }${btn('prereq',icon('book')+' 补基础') }${btn('close','继续闯关 '+icon('next'),'primary') }</div>`);
}
function example(){
  const {source,output}=EXAMPLES[level];
  dialog(icon('code',24)+' 完整程序 · '+current().title,`
    <p>复制到 C 编译器中就可以运行。示例补上了输入数据和输出语句，方便你改数字、看结果。${level===8?'为兼容更多编译器，这里由调用者提供栈数组。':''}</p>
    <div class="example-source">${codeBlock(source.trim().split('\n'))}</div>
    <h3>预期输出</h3><pre class="out">${safe(output)}</pre>
    <div class="actions">${btn('close','返回演示')}${btn('copyExample',icon('copy',17)+' 复制完整程序','primary')}</div>`,true);
}
function complexity(e){
  return `<div class="cost"><span>时间 <code>${safe(e.time)}</code></span><span>额外空间 <code>${safe(e.space)}</code></span></div><p>${fmt(e.cost)}</p>`;
}
function summary(){
  const e=current().exam;
  dialog(pix('star')+' 第 '+(level+1)+' 关已通过',`<h3>408 考点 · ${e.topic}</h3><p>${fmt(e.idea)}</p>
    ${complexity(e)}<div class="tint">时间复杂度看执行次数如何随输入规模增长，空间复杂度看要额外借用多少存储空间。</div>
    <div class="actions">${btn('bonus','变式练习') }${btn('restart','重玩本关')}
    ${level+1<LEVELS.length?btn('level','下一关 '+icon('next'),'primary',level+1):btn('exam','408 训练场 '+icon('next'),'primary')}</div>`);
}
function mapPage(){
  stop();modal.close();header('map');
  const total=LEVELS.filter((_,i)=>passed(i)).length;
  main.innerHTML=`<div class="title-row"><h1>关卡地图</h1><b>已通关 ${total} / ${LEVELS.length}</b></div>
    <div class="regions">${zones.map((z,k)=>`<section class="panel region"><div class="biome" style="background-image:url(${ART.land[k]})"><h2>${z}</h2></div>
      ${LEVELS.map((l,i)=>zoneAt(i)!==k?'':`<button class="map-item ${level===i?'selected':''}" data-action="level" data-v="${i}">
        <b>${number(i+1)}</b><span><strong>${l.title}</strong><small>${passed(i)?'已通关':level===i?'继续学习':'开始学习'} · 已答对 ${score(i)} / 3</small></span>
        ${passed(i)?pix('star'):icon('right',18)}</button>`).join('')}</section>`).join('')}</div>
      <div class="map-foot">可以自由选择任意关卡。每道随堂挑战首次答对可获得 10 XP。</div>`;
}
async function copyText(text){
  try { await navigator.clipboard.writeText(text);message('代码已复制'); }
  catch {
    const t=document.createElement('textarea');t.value=text;(modal.open?modal:document.body).append(t);t.select();
    const copied=document.execCommand('copy');t.remove();message(copied?'代码已复制':'请选中代码手动复制');
  }
}
const actions={
  play:()=>start(),map:mapPage,level:v=>start(+v),sound:()=>{db.muted=!db.muted;save();beep('ok');},
  learn:knowledge,example,copyExample:()=>copyText(EXAMPLES[level].source),close:()=>modal.close(),reset:()=>seek(0),back:()=>seek(step()-1),forward:()=>seek(step()+1),
  auto,seek:v=>{seek(+v);$('scene').scrollIntoView({block:'nearest',behavior:'smooth'});},
  hint:()=>{stop();hint=!hint;renderQuiz();$('quiz').scrollIntoView({block:'nearest'});},
  choose:v=>choose(+v),summary,restart:()=>{db.solved[level]=[];db.steps[level]=0;start();},copy:()=>copyText(current().code.join('\n'))
};
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if(button&&!button.disabled)actions[button.dataset.action]?.(button.dataset.v);
});
document.addEventListener('keydown',e=>{
  if(modal.open||page!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(step()+(e.key==='ArrowLeft'?-1:1));}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();auto();}
  if(/^[a-d]$/i.test(e.key))choose('ABCD'.indexOf(e.key.toUpperCase()));
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
modal.addEventListener('click',e=>{
  if(e.target===modal&&e.clientX!==0){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  }
});
modal.addEventListener('close',()=>{if(modal.contains($('toast')))document.body.append($('toast'));});
document.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i,21));
$('logo').src=ART.face;$('xp-star').src=ART.star;
document.head.insertAdjacentHTML('beforeend','<link rel="icon" href="'+ART.face+'">');
