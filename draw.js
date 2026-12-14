'use strict';
const $=id=>document.getElementById(id);
function safe(s) {
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
const fmt=s=>safe(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const icons={
  game:'<path d="M7 5h10c3 0 4 4 5 11 .6 5-4 4-7-1H9c-3 5-7.6 6-7 1C3 9 4 5 7 5Z"/><path d="M8 8v5m-2.5-2.5h5m4.5 1h.1m2.4-2.5h.1"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  cap:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-1v7"/>',
  notebook:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h3"/>',
  sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5ZM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5ZM16 9l6 6m0-6-6 6"/>',
  book:'<path d="M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15"/>',
  right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
  next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  prev:'<path d="M21 12H4m7-7-7 7 7 7"/>',
  play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  reset:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6m-3-15-4 18"/>',
  bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m4 12 5 5 11-11"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
  flag:'<path d="M5 22V4q3-2 7 0t8 0v10q-4 2-8 0t-7 0"/>',
  terminal:'<path d="m4 5 7 7-7 7m9-1h7"/>'
};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const pix=(key,cl='')=>`<img class="pixel ${cl}" alt="" draggable="false" src="${ART[key]}">`;
const number=i=>String(i).padStart(2,'0');
function syntax(s) {
  const tokens=String(s).match(/\/\/.*|"(?:\\.|[^"\\])*"|'[^']*'|[a-zA-Z_]\w*|\d+|./g)||[];
  return tokens.map((t,i)=>{
    let cls=/^(int|char|void|bool|struct|double|float|Node|TreeNode|BiTree|ListNode|size_t)$/.test(t)?'type':
      /^(return|if|else|while|for|break|continue|const|sizeof|typedef|include)$/.test(t)?'keyword':
      /^\d|^['"]|^NULL$|^true$|^false$/.test(t)?'num':t.startsWith('//')?'comment':
      (/^\w/.test(t)&&tokens[i+1]==='(')?'function':'';
    return cls?`<span class="${cls}">${safe(t)}</span>`:safe(t);
  }).join('');
}
function codeBlock(code,line=0) {
  return code.map((s,i)=>`<div class="line ${i+1===line?'current':''}"><span class="ln">${i+1}</span><span>${syntax(s)}</span></div>`).join('');
}
const dotDigits={
 '0':'01110 11011 11011 11011 11011 11011 01110',
 '1':'00110 01110 00110 00110 00110 00110 01111',
 '2':'11110 00011 00011 01110 11000 11000 11111',
 '3':'11110 00011 00011 01110 00011 00011 11110',
 '4':'00011 00111 01111 11011 11111 00011 00011',
 '5':'11111 11000 11000 11110 00011 00011 11110',
 '6':'01110 11000 11000 11110 11011 11011 01110',
 '7':'11111 00011 00110 00110 01100 01100 01100',
 '8':'01110 11011 11011 01110 11011 11011 01110',
 '9':'01110 11011 11011 01111 00011 00011 01110',
 '?':'01110 11011 00011 00110 00110 00000 00110'
};
function digit(d){
  if(!dotDigits[d]) return `<b>${safe(d)}</b>`;
  const bits=dotDigits[d].split(' ').flatMap((row,y)=>[...row].map((v,x)=>v==='1'?`M${x} ${y}h1v1h-1Z`:'')).join('');
  return `<svg aria-hidden="true" viewBox="-1 -1 7 9"><path d="${bits}" fill="#502c20" stroke="#502c20" stroke-width="1.1" transform="translate(0 .23)"/><path d="${bits}" fill="#fff9d1"/></svg>`;
}
function variables(v) {
  const n=v.cells.length, width=n===4?16:20;
  const center=i=>58.5+width*(i-(n-1)/2);
  const crates=v.cells.map(([key,value],i)=>{
    const active=v.active.includes(i);
    return `<div aria-label="${safe(key)} = ${safe(value)}" class="box ${active?'lit':''}" style="left:${center(i)}%;width:${n===4?12:14}%">
      ${active&&!v.arrows?.length?pix('arrow','cursor'):''}${pix('crate','crate')}
      <span class="box-num">${digit(value)}</span><b class="tag">${safe(key)}</b></div>`;
  }).join('');
  if(!v.arrows?.length)return crates;
  let links=v.arrows.map(([a,b],j)=>{
    const src=center(v.cells.findIndex(c=>c[0]===a)),dst=center(v.cells.findIndex(c=>c[0]===b));
    const y=15+j*3;
    return `<path d="M${src} 22V${y}H${dst}V21m-1.2-1.4 1.2 1.4 1.2-1.4" stroke="${j?'#714497':'#215992'}" stroke-width=".65" fill="none"/>`;
  }).join('');
  return crates+`<svg class="links" viewBox="0 0 100 47" preserveAspectRatio="none">${links}</svg>`;
}
const labels=(refs,i)=>Object.keys(refs||{}).filter(k=>refs[k]===i).join(' · ');
function arrayScene(v){
  return `<div class="array-scene">${v.values.map((a,i)=>`<div class="node ${v.active.includes(i)?'active-node':''}"><span class="above">${safe(labels(v.marks,i))}</span>${safe(a)}<span class="below">[${i}]</span></div>`).join('')}</div>`;
}
function listScene(v){
  let nodes='',links='';
  const x=i=>11+i*26;
  for(let i=0;i<v.values.length;i++){
    const to=v.links[i];
    const p=labels(v.pointers,i);
    nodes+=`<div class="node ${v.active.includes(i)?'active-node':''}" style="left:${x(i)}%"><span class="above">${safe(p)}</span>${safe(v.values[i])}${to===null?'<span class="below">↓ NULL</span>':''}</div>`;
    if(to!==null){
      const start=x(i)+Math.sign(to-i)*8,end=x(to)-Math.sign(to-i)*8;
      const tail=-Math.sign(to-i)*2;
      links+=`<path d="M${start} 15H${end}l${tail} -2M${end} 15l${tail} 2"/>`;
    }
  }
  const p=labels(v.pointers,null);
  return `<div class="list-scene"><svg viewBox="0 0 100 30" class="links" preserveAspectRatio="none" stroke="#27362f" fill="none" stroke-width="1">${links}</svg>${nodes}${p?`<div class="node null" style="left:89%"><span class="above">${safe(p)}</span>NULL</div>`:''}</div>`;
}
function stackScene(v){
  return `<div class="stack-scene">
    <div class="input">${v.input.map((c,i)=>`<div class="node ${v.index===i?'active-node':''}">${c}<span class="below">[${i}]</span></div>`).join('')}</div>
    <div class="rack">${v.stack.map(c=>`<b>${c}</b>`).join('')||'<small>空</small>'}<span class="below">栈</span></div>
  </div>`;
}
function treeScene(v){
  const coords=[[50,11],[25,50],[75,50],[12,89],[38,89],[62,89],[88,89]];
  let nodes='',links='';
  v.values.forEach((a,i)=>{
    if(a==null)return;
    const [x,y]=coords[i];
    if(i!==0)links+=`<line x1="${x}" y1="${y}" x2="${coords[(i-1)>>1][0]}" y2="${coords[(i-1)>>1][1]}"/>`;
    nodes+=`<div style="left:${x}%;top:${y}%" class="node ${v.visited.includes(i)?'seen':''} ${v.active.includes(i)?'active-node':''}">${safe(a)}</div>`;
  });
  return `<div class="tree-scene"><svg viewBox="0 0 100 100" class="links" preserveAspectRatio="none" stroke="#233735" stroke-width="1.6">${links}</svg>${nodes}</div>`;
}
function scene(frame,level,index) {
  const v=frame.view;
  const paint={vars:variables,array:arrayScene,list:listScene,stack:stackScene,tree:treeScene}[v.kind];
  const stats=v.stats||[];
  const speech=frame.speech||level.concept;
  return `<div class="world ${v.kind}" style="background-image:url(${ART.land[zoneAt(index)]})">
    <div class="bubble ${speech.length>21?'long':''}">${fmt(speech)}</div>
    <div class="hero">${pix('duck','awake')+pix('blink','blink')}</div>
    ${paint(v)}
    ${stats.length?`<div class="stats">${stats.map(t=>`<span>${safe(t)}</span>`).join('')}</div>`:''}
  </div>`;
}

// Show a copied value travelling without erasing its source.
function transfer(prev,f,levelIndex){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const v=f.view;
  let from,to,items,value,kind;
  if(v.kind==='vars'){
    const move={0:{5:[0,2],6:[1,0],7:[2,1]},1:{6:[1,2]},4:{3:[0,2]},5:{3:[1,0]}}[levelIndex]?.[f.line];
    if(!move)return;
    [from,to]=move;
    kind='.box';
    value=v.cells[to][1];
  }else if(v.kind==='array'&&levelIndex===7&&f.line===5){
    from=v.marks.r;to=v.marks.w;value=v.values[to];kind='.array-scene .node';
  }else return;
  if(from===to)return;
  items=$('scene').querySelectorAll(kind);
  const origin=items[from].getBoundingClientRect(),target=items[to].getBoundingClientRect();
  const first=origin.left+origin.width/2,dx=target.left+target.width/2-first;
  const world=$('scene').firstElementChild,bounds=world.getBoundingClientRect();
  const token=document.createElement('div');
  token.className='flying';
  token.textContent=value;
  token.style.left=first-bounds.left+'px';token.style.top=origin.top-bounds.top+origin.height*.34+'px';
  world.append(token);
  const path=Array.from({length:17},(_,i)=>{
    const t=i/16, y=-3.5*origin.height*t*(1-t);
    return {transform:`translate(-50%,-50%) translate(${dx*t}px,${y}px) scale(${.6+.55*Math.sin(Math.PI*t)})`,opacity:Math.min(1,i/2,(16-i)/2)};
  });
  const travel=token.animate(path,{duration:620,easing:'ease-in-out'});
  travel.onfinish=()=>token.remove();
  const number=items[to].querySelector('.box-num');
  if(number&&prev.view.cells){
    const old=number.cloneNode(false);
    old.innerHTML=digit(prev.view.cells[to][1]);old.style.animation='none';items[to].append(old);
    const reveal=number.animate([{opacity:0},{opacity:0,offset:.78},{opacity:1}],600);
    old.animate([{opacity:1},{opacity:1,offset:.72},{opacity:0}],{duration:600,fill:'forwards'});
    reveal.onfinish=()=>old.remove();
  }
  items[to].animate([{translate:'0 0'},{translate:'0 -5px'},{translate:'0 0'}],{duration:240,delay:475});
}
function celebrate(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const world=$('scene').firstElementChild;
  world.querySelector('.hero').animate([{translate:'0 0'},{translate:'0 -20%'},{translate:'0 0'}],{duration:380,easing:'ease-out'});
  for(let i=0;i<7;i++){
    const s=new Image();s.src=ART.star;s.className='prize pixel';s.alt='';
    world.append(s);
    const x=(i-3)*4,y=-14+Math.abs(i-3)*2;
    const frames=[{transform:'scale(.3)'},{transform:`translate(${x}cqw,${y}cqw) scale(1)`,opacity:1,offset:.6},
      {transform:`translate(${x*1.3}cqw,${y+2}cqw) scale(.4)`,opacity:0}];
    s.animate(frames,{duration:640+i*22,easing:'ease-out'}).onfinish=()=>s.remove();
  }
}
