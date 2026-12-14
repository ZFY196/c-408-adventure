'use strict';
let reviewing,reviewWrong,reviewHint,reviewCorrect;
function records(){
  const rows=db.mistakes.map(id=>{
    const [i,s]=id.split('-');
    if(i==='lesson')return `<button class="map-item" data-action="retryLesson" data-v="${s}"><span><strong>${LESSONS[+s].title}</strong><small>基础课堂 · 第 ${+s+1} 课</small></span>重练 ${icon('right',17)}</button>`;
    const practice=i==='exam';
    const item=practice?PAPERS[+s]:LEVELS[+i];
    const label=practice?'408 训练场':('第 '+(+i+1)+' 关 · '+(s==='bonus'?'变式题':'步骤 '+(+s+1)));
    return `<button class="map-item" data-action="${practice?'paper':'review'}" data-v="${practice?s:id}">
      <span><strong>${item.title}</strong><small>${label}</small></span>重练 ${icon('right',17)}</button>`;
  }).join('');
  dialog(icon('notebook',24)+' 学习记录',`<div class="tint">
    基础课堂 <b>${lessonScore()} / ${LESSONS.length}</b> 课　 闯关 <b>${LEVELS.filter((_,i)=>passed(i)).length} / ${LEVELS.length}</b> 关　 训练场 <b>${PAPERS.filter((_,i)=>earned('exam-'+i)).length} / ${PAPERS.length}</b> 题
    <p>${saved?'进度保存在当前浏览器，换设备或清理浏览器数据后无法恢复。':'当前浏览器不允许保存进度，关闭页面后进度可能丢失。'}</p></div>
    <h3>错题本 · ${db.mistakes.length} 道</h3><p>${rows?'独立重练答对后，题目会自动移出错题本。':'还没有待复习的错题。答错的题会自动收在这里。'}</p>
    ${rows}<div class="actions">${btn('classroom','基础课堂')}${btn('map','关卡地图')}${btn('exam','408 训练场','primary')}</div>`);
}
function review(id){
  reviewing=id;reviewWrong=-1;reviewHint=false;reviewCorrect=false;
  reviewPanel();
}
function reviewData(){
  const [i,s]=reviewing.split('-'),l=LEVELS[+i],bonus=s==='bonus',f=bonus?null:l.frames[+s];
  return {i:+i,l,f,q:bonus?l.challenge:f.quiz,bonus};
}
function reviewPanel(){
  const {i,l,f,q,bonus}=reviewData();
  const context=f?`<div class="review-scene">${scene(f,l,i)}</div>
    <div class="review-source">${codeBlock(l.code,f.line)}</div>`:'';
  dialog(icon('book',23)+(bonus?'变式练习':'错题重练')+' · '+l.title,`${context}<div class="question">${fmt(q.q)}</div>
    ${options(q,reviewWrong,reviewCorrect,'reviewChoice')}
    ${feedback(q,reviewWrong,reviewCorrect,reviewHint)}
    <div class="actions">${reviewCorrect?
    (bonus?btn('level','回到本关','',i)+(i+1<LEVELS.length?btn('level','下一关','primary',i+1):btn('exam','408 训练场','primary')):btn('records','返回错题本','primary')):
    btn('reviewHint',icon('bulb')+(reviewHint?'收起提示':'提示'))}</div>`,true);
  if(reviewCorrect||reviewWrong!==-1||reviewHint)modal.scrollTop=modal.scrollHeight;
}
function reviewChoice(v){
  if(reviewCorrect)return;
  const {i,q,bonus,f}=reviewData();
  reviewWrong=+v;
  if(+v===q.answer){
    reviewCorrect=true;beep('ok');reward(reviewing);
    db.mistakes=db.mistakes.filter(id=>id!==reviewing);
    if(!bonus){
      const j=LEVELS[i].frames.indexOf(f);
      if(!db.solved[i]?.includes(j))(db.solved[i]??=[]).push(j);
      if(page==='play'&&level===i)update();
      if(page==='map')mapPage();
    }
    save();
  }else{miss(reviewing);beep('wrong');}
  reviewPanel();
}
function examPage(){
  stop();modal.close();header('exam');
  main.innerHTML=`<div class="title-row"><h1>408 训练场</h1><b>填空通关 ${PAPERS.filter((_,i)=>earned('exam-'+i)).length} / ${PAPERS.length}</b></div>
  <div class="panel exam-list"><div class="exam-intro">${pix('duck')}<div><h2>算法设计题 · 原创练习</h2>
  <p>先练代码填空，熟悉解法后再独立默写。写完对照参考解法，检查时间和空间复杂度。</p></div>
  <div class="modes">${btn('mode','代码填空',freeMode?'':'primary','fill') }${btn('mode','独立默写',freeMode?'primary':'','write')}</div></div>
  ${PAPERS.map((p,i)=>`<button class="map-item" data-action="paper" data-v="${i}"><b>${number(i+1)}</b><span><strong>${p.title}</strong>
  <small>建议先学第 ${p.level} 关 · ${LEVELS[p.level-1].title}　|　${p.gaps.length} 个填空</small></span>
  ${freeMode?(db.notes['code'+i]?'继续默写':'开始默写'):earned('exam-'+i)?pix('star')+'已完成':db.papers[i]?.length?'继续练习':'开始练习'}${icon('right',17)}</button>`).join('')}</div>`;
}
let paperIndex,graded=false,freeMode=false;
function paper(v){
  stop();modal.close();header('exam');paperIndex=+v;
  const p=PAPERS[paperIndex];
  graded=false;
  const draft=db.notes[paperIndex]||'';
  db.papers[paperIndex]??=[];
  main.innerHTML=`<div class="title-row"><div class="title"><span class="level-badge">408 · ${number(+v+1)}</span><h1>${p.title}</h1></div>
    <div class="modes">${btn('changeMode',freeMode?'改做填空':'独立默写') }${btn('exam','返回题单')}</div></div>
    <div class="paper-grid">
      <div class="paper-intro panel"><h2>题目要求</h2>
        <p>${fmt(p.question)}</p><div class="tint"><b>样例</b><p>${fmt(p.example)}</p></div>
        <h3><label for="draft">我的思路与复杂度</label></h3>
        <textarea rows="6" id="draft" placeholder="试着写下怎么做、要遍历几次、需要哪些额外变量。草稿自动保存，提交后自行对照参考答案。">${safe(draft)}</textarea>
        <div class="actions">${btn('level',icon('book')+' 回顾第 '+p.level+' 关','',p.level-1)}</div>
      </div>
      <div class="panel paper-code"><div class="editor-top"><strong>${icon('code')} ${freeMode?'独立默写':'补全 C 代码'}</strong><span>C11</span></div><div id="fill-code"></div></div>
    </div><div class="panel gap-box" id="gaps"></div><div id="check-result"></div>`;
  $('draft').addEventListener('input',e=>{db.notes[paperIndex]=e.target.value;save();});
  if(freeMode)writing();else showGaps();
}
function solution(p){
  return p.code.map(line=>line.replace(/\{\{(\d+)\}\}/g,(_,i)=>p.gaps[i].options[p.gaps[i].answer]));
}
function writing(){
  const key='code'+paperIndex;
  $('fill-code').innerHTML=`<textarea id="writing" aria-label="独立默写 C 代码" rows="18" wrap="off" spellcheck="false" placeholder="从函数定义开始，试着独立写出整个算法。&#10;&#10;代码草稿会自动保存。">${safe(db.notes[key]||'')}</textarea>`;
  $('writing').addEventListener('input',e=>{db.notes[key]=e.target.value;save();});
  $('gaps').innerHTML=`<div class="waiting"><div><h3>默写自查</h3><p>此处只保存草稿。写完后自行核对代码、边界条件和复杂度，不自动判分。</p></div>
    ${btn('compare','对照参考解法','primary')}</div>`;
}
function compare(){
  const p=PAPERS[paperIndex];
  const mine=db.notes['code'+paperIndex]||'';
  $('check-result').innerHTML=`<div class="paper-grid">
    <div class="panel paper-code"><div class="editor-top"><strong>我的作答</strong></div>
      <div class="comparison">${codeBlock(mine?mine.split('\n'):['// 尚未填写代码'])}</div></div>
    <div class="panel paper-code"><div class="editor-top"><strong>参考代码</strong>
      <button data-action="solutionCopy">${icon('copy',16)}复制</button></div>
      <div class="comparison">${codeBlock(solution(p))}</div></div>
    </div><div class="panel result"><h2>算法思想</h2><p>${fmt(p.thinking)}</p>
    <h3>关键步骤</h3>${p.gaps.map(g=>`<p><code>${safe(g.options[g.answer])}</code>　${fmt(g.why)}</p>`).join('')}
    <h3>复杂度分析</h3>${complexity(p)}
    <div class="actions">${btn('revise','返回修改')}${btn('exam','返回题单','primary')}</div></div>`;
  $('check-result').scrollIntoView({behavior:'smooth'});
}
function showGaps(){
  const p=PAPERS[paperIndex],choices=db.papers[paperIndex];
  const answered=p.gaps.every((g,i)=>Number.isInteger(choices[i]));
  const correct=p.gaps.every((g,i)=>g.answer===choices[i]);
  $('fill-code').innerHTML=p.code.map((s,i)=>{
    const parts=s.split(/\{\{(\d+)\}\}/);
    const k=+parts[1];
    const body=parts.length===1?syntax(s):syntax(parts[0])+`<span class="blank">${safe(p.gaps[k].options[choices[k]]??' 空 '+(k+1)+' ')}</span>`+syntax(parts[2]);
    return `<div class="line"><span class="ln">${i+1}</span><span>${body}</span></div>`;
  }).join('');
  $('gaps').innerHTML=p.gaps.map((g,i)=>`<div class="gap-line"><b>空 ${i+1}</b><div class="gap-answers">
    ${g.options.map((a,j)=>`<button class="gap ${choices[i]===j?'picked':''} ${graded&&(j===g.answer?'right-answer':choices[i]===j?'wrong-answer':'')}" data-action="fill" data-v="${i}-${j}" aria-pressed="${choices[i]===j}">${safe(a)}</button>`).join('')}</div></div>`).join('')+
    `<div class="actions">${btn('clearGaps','重选') }${btn('submitPaper','提交并查看解析','primary','',!answered)}</div>`;
  $('check-result').innerHTML=graded?`<div class="panel result"><h2>${correct?'填空全部正确！':('答对 '+p.gaps.filter((g,j)=>g.answer===choices[j]).length+' / '+p.gaps.length+' 空，再试一次吧！')}</h2>
    <h3>算法思想</h3><p>${fmt(p.thinking)}</p>
    <h3>代码解析</h3>
    ${p.gaps.map((g,i)=>`<p>空 ${i+1}　<code>${safe(g.options[g.answer])}</code>　${fmt(g.why)}</p>`).join('')}
    <h3>复杂度分析</h3>${complexity(p)}
    <div class="actions">${btn('solutionCopy',icon('copy')+' 复制参考代码') }${correct?btn('exam','返回题单','primary'):btn('clearGaps','重新作答','primary')}</div></div>`:'';
}
function submitPaper(){
  const p=PAPERS[paperIndex],answers=db.papers[paperIndex],id='exam-'+paperIndex;
  if(!p.gaps.every((g,i)=>Number.isInteger(answers[i])))return;
  graded=true;
  if(p.gaps.every((g,i)=>g.answer===answers[i])){
    db.mistakes=db.mistakes.filter(x=>x!==id);reward(id);beep('win');
  } else {miss(id);beep('wrong');}
  save();showGaps();$('check-result').scrollIntoView({behavior:'smooth'});
}
Object.assign(actions,{
  records,review,reviewChoice,reviewHint:()=>{reviewHint=!reviewHint;reviewPanel();},
  bonus:()=>review(keyAt(level,'bonus')),exam:examPage,paper:v=>{if(modal.open)freeMode=false;paper(v);},
  mode:v=>{freeMode=v==='write';examPage();},changeMode:()=>{freeMode=!freeMode;paper(paperIndex);},
  compare,revise:()=>{$('check-result').innerHTML='';$('writing').focus();$('writing').scrollIntoView({block:'center'});},
  fill:v=>{const [i,j]=v.split('-').map(Number);db.papers[paperIndex][i]=j;graded=false;save();showGaps();},
  clearGaps:()=>{db.papers[paperIndex]=[];graded=false;save();showGaps();$('gaps').scrollIntoView({block:'nearest'});},
  submitPaper,solutionCopy:()=>copyText(solution(PAPERS[paperIndex]).join('\n'))
});
