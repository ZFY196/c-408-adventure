/* Pixel sprites and scenery, drawn on a small integer grid. */
(() => {
  const canvas = (w,h) => Object.assign(document.createElement('canvas'),{width:w,height:h});
  function surface(w,h) {
    const img=canvas(w,h), c=img.getContext('2d');
    const r=(x,y,w,h,color)=>{c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    function oval(x,y,rx,ry,color,step=1){
      for(let z=-ry;z<=ry;z+=step){
        const d=Math.round(rx*Math.sqrt(Math.max(0,1-z*z/(ry*ry)))/step)*step;
        r(x-d,y+z,d*2,step,color);
      }
    }
    return {img,c,r,oval};
  }
  const palette={
    '#':'#27312f',Y:'#ffda47',O:'#ef9a24',W:'#fff7b5',A:'#ffb92b',R:'#ee5735',D:'#bf3828',P:'#fe9261',
    w:'#ffffff',g:'#319752',G:'#75d848',l:'#c4f75d',o:'#eb7328',a:'#ffc145',
    b:'#2b5847',B:'#4ab975',m:'#a5ee9c',s:'#72381e',f:'#fff9ed',t:'#5d351c'
  };
  function sprite(rows,p=palette){
    let {img,r}=surface(Math.max(...rows.map(row=>row.length)),rows.length);
    rows.forEach((row,y)=>[...row].forEach((cell,x)=>{if(p[cell])r(x,y,1,1,p[cell]);}));
    return img.toDataURL();
  }
  const duck=[
    '            ####         ',
    '      #### #lGGG#        ',
    '     #lGGG##GGg#         ',
    '      #ggGG#g##          ',
    '       ####g#            ',
    '         ##g######       ',
    '       ##YYYYYYYYY##     ',
    '      #YYWWWWYYYYYYY#    ',
    '     #YYWWYYYYYYYYYYY#   ',
    '     #YWYYYYYYYYYYYYY#   ',
    '    #YYWYYYYYYYYYYYYYY#  ',
    '    #YYYYYYY##YYYYY##Y#  ',
    '    #YYYYYYY##YYYYY##Y#  ',
    '    #YYYYYYY##YY###YY### ',
    '    #YYYYYPPYYY#aaa##Pa# ',
    '     #AYYYYYYYYY####YY## ',
    '      #AYYYYYYYYYYYY##   ',
    '  ######OAAYYYYYYA##     ',
    ' #RRRR#RR#########R#     ',
    '#RRRD#DRRRRRRRRRRRD#     ',
    ' ###D#A##DDDRRRDD##      ',
    '  #R#YYYY########AY#     ',
    '  ###YYYYYY#YWWWWWY#     ',
    ' ##Y#AAYYY#YWWWWWWY#     ',
    ' #YYY#AAA#YYWWWWWWY#     ',
    '  #YYY###YYYWWWWWA#      ',
    '   ##AAYYYYYYYYYA#       ',
    '     ##OOOOOOOO##        ',
    '      ##########         ',
    '      #oaa#  #oaa#       ',
    '      #####  #####       '
  ];
  const art={
    duck:sprite(duck),
    blink:sprite(duck.map((row,i)=>[11,12].includes(i)?row.replaceAll('#','Y').replace(/^    Y/,'    #').replace(/Y  $/,'#  '):row)),
    face:sprite(duck.slice(0,17).concat(['       ############  ','       #RRRRRRRRRD#','        ##########']).map(row=>row.slice(3))),
    star:sprite([
      '       ##       ','      #WW#      ','      #WY#      ','     #WYYY#     ',
      ' ####WYYYY####  '.replace('  ','# '),'#WWWWYYYYYYYYYA#','#WYYYYYYYYYYYYO#',
      ' #YYYYYYYYYYAO# ','  #YY#YYYY#YO#  ','   #Y#YYYY#A#   ',
      '   #YYYYYYYA#   ','  #WYYYYYYAAO#  ','  #YYYAAAYYAO#  ',
      '  #YA##  ##AO#  ','  ###      ###  '
    ]),
    block:sprite(['  ############  ',' #WWWWWWWWWWWW# ','#WYYYYYYYYYYYYA#','#WY#YYYYYYYY#YA#','#WYYYY####YYYYA#','#WYYY##ww##YYYA#','#WYYY##YY##YYYA#','#WYYYYYY##YYYYA#','#WYYYYY##YYYYYA#','#WYYYYY##YYYYYA#','#WYYYYYYYYYYYYA#','#WYYYYY##YYYYYA#','#WY#YYYYYYYY#YA#','#AYYYYYYYYYYYY+#',' #OOOOOOOOOOOO# ','  ############  ']),
    flag:sprite(['  ##           ',' #WW#          ','  ##########   ','  #w#RRRRRRR## ','  #w#RRRRRRRD# ','  #w#RRRRRRR#  ','  #w#DDD##RRD# ','  #w####  #### ','  #w#          ','  #w#          ','  #w#          ','  #w#          ',' ##w##         ','#ggGGG##       ','#########      ']),
    arrow:sprite(['   #####   ','   #WWY#   ','   #WYY#   ','####WYY####','#WWYYYYYYA#',' #YYYYYYO# ','  #YYYYO#  ','   #YAO#   ','    #O#    ','     #     '])
  };
  function crate(){
    const {img,r}=surface(38,36);
    const edge='#502d20',brown='#9b4c22',shade='#c56a26',mid='#e89037',light='#ffbe55',shine='#ffe68f';
    r(1,1,36,34,edge);r(0,2,38,32,edge);r(2,0,34,36,edge);
    r(1,2,36,31,mid);r(2,1,34,32,light);
    r(3,1,32,1,shine);r(2,2,1,30,shine);
    r(1,32,36,2,brown);r(2,34,34,1,brown);r(2,32,34,1,shade);
    r(1,5,36,26,brown);r(2,6,34,24,shade);r(5,5,28,26,edge);
    r(6,6,26,24,brown);
    for(let i=0;i<3;i++){
      r(6,i*8+7,26,7,mid);r(7,i*8+7,24,1,'#ffac47');
      r(7,i*8+13,25,1,'#db7c29'); r(8+i*7,11+i*8,4,1,'#e1822c');
      r(9+i*7,10+i*8,6,1,'#f3a344');
    }
    r(1,6,4,24,mid);r(2,6,2,24,light);r(33,6,3,24,mid);r(33,6,2,23,light);
    r(1,30,35,2,mid);r(2,30,34,2,light);r(3,30,31,1,shine);
    r(5,5,28,1,'#7e3b21');r(3,4,30,1,'#f7a13b');
    [2,34].forEach(x=>[2,30].forEach(y=>{r(x,y+1,2,2,brown);r(x,y,2,2,edge);r(x,y,1,1,'#dba46e');}));
    [7,23,27].forEach((x,i)=>{r(x,2+i%2,4,1,'#ffce66');r(36-x,31,3,1,'#f19835');});
    return img.toDataURL();
  }
  art.crate=crate();
  function landscape(zone=0) {
    const {img,c,r,oval}=surface(360,168);
    let seed=4763;
    function rand(min,max){seed=seed*16807%2147483647;return min+Math.floor((seed/2147483647)*(max-min+1));}
    const skies=[['#71cef6','#bcf1fc','#fffbd5'],['#83bbfa','#e0e8fc','#fff8dc'],['#feae87','#ffdb9b','#fffad3']][zone];
    let gradient=c.createLinearGradient(0,0,0,114);
    skies.forEach((v,i)=>gradient.addColorStop(i/2,v));r(0,0,360,168,gradient);
    const cloud=(x,y,k)=>{
      const bar=(a,b,w,h,col)=>r(x+a*k,y+b*k,w*k,h*k,col);
      const white='#ffffee',blue='#def6f6';
      bar(-3,0,50,2,blue);bar(1,-2,43,3,blue);bar(5,-5,31,4,blue);
      bar(12,-8,22,6,white);bar(15,-11,16,5,white);bar(18,-13,9,3,white);
      bar(6,-6,10,5,white);bar(3,-4,31,3,white);bar(0,-2,28,2,white);
      bar(31,-6,9,4,white);bar(40,-4,3,3,white);bar(42,-2,5,2,white);
      bar(50,0,6,2,white);bar(20,4,9,1,white);bar(-10,0,4,1,white);
    };
    cloud(-27,29,1.6);cloud(151,44,.85);cloud(201,23,1);cloud(269,45,1.25);cloud(326,20,1);
    for(let i=0;i<19;i++)r(rand(0,357),rand(5,59),rand(3,13),1,'#ffffff62');
    for(const [x,y] of [[179,15],[255,35],[263,12],[323,29],[139,52],[52,27],[82,52]]){
      r(x-2,y,5,1,'#ffffef');r(x,y-2,1,5,'#ffffef');
    }
    function mountain(x,y,w,h,lit,shadow,haze){
      for(let z=0;z<h;z+=2){
        const half=Math.round(w*(.07+.9*Math.pow(z/h,.86))*.5)*2;
        let a=Math.round((Math.sin(z*.16)+Math.sin(z*.32))*1.6)*2;
        r(x-half+a,y+z,2*half,2,lit);
        r(x+Math.round(z*.24)+a,y+z,Math.max(0,half-Math.round(z*.24)),2,shadow);
        if(z>7&&z<h*.8){
          const size=Math.round(Math.sin(z*.21+1)*4+z*.21);
          r(x-half+a+4,y+z,size,2,haze);
        }
      }
    }
    const mountains=[['#92dadd','#72c8d5','#aae6e3'],['#a7c3e9','#90acda','#c7d7f1'],['#ecc6a3','#d3a299','#f7daaa']][zone];
    for(let [x,y,w] of [[12,43,90],[60,35,85],[111,54,60],[154,67,61],[204,53,57],[250,31,76],[300,54,70],[354,34,85]])mountain(x,y,w,120-y,...mountains);
    const far=zone===2?'#98b598':zone===1?'#69b3bd':'#58c4b1';
    const near=zone===2?'#649682':zone===1?'#468fa7':'#38a697';
    for(let layer=0;layer<2;layer++){
      let col=layer?near:far;
      for(let x=0;x<360;x+=2){
        const y=Math.round(75+19*layer+7*Math.sin(.041*x+1+layer)-9*Math.cos(.021*x)+rand(-1,1));
        r(x,y,2,128-y,col);
        if(rand(0,2)) {
          const h=rand(3,10);
          r(x,y-h,1,h+1,col);r(x-1,y-h+3,3,h,col);r(x-2,y-h+6,5,h,col);
        }
      }
    }
    function bush(x,y,s,colors){
      const [edge,shade,leaf,light]=colors;
      oval(x,y,s,s*.7|0,edge,2);oval(x,y-2,s-2,s*.68|0,shade,2);
      oval(x-1,y-s*.25,s-3,s*.47|0,leaf,2);
      for(let i=0;i<s*.8;i++){
        let dx=rand(3-s,s-3),top=y-Math.sqrt(s*s-dx*dx)*.7;
        r(x+dx,top+rand(0,3),rand(2,4),2,light);r(x+dx-1,top+s*.4+rand(0,3),rand(2,4),2,shade);
      }
    }
    const green=['#237457','#3d9d50','#78c946','#b4e650'], lime=['#459443','#70bc36','#a1db44','#e0f669'];
    for(let x=0;x<380;x+=rand(7,17)){
      bush(x,111,rand(10,20),rand(0,2)?green:lime);
    }
    function tree(x,y,s){
      const wood='#62452d',bark='#aa6838';
      r(x-6,y,12,121-y,wood);r(x-4,y,8,121-y,bark);r(x-3,y,2,121-y,'#df8b4c');
      for(let i=0;i<6;i++){r(x-6-i,109+i*2,12+i*2,2,wood);r(x-4-i,109+i*2,8+i*2,2,bark);}
      for(let i=0;i<12;i++)r(x+5+i,y+24-i,5,7,wood);
      const forest=['#205e45','#288353','#40aa4b','#85da43'];
      bush(x,y+4,s+4,forest);bush(x-12,y+5,s*.68|0,forest);bush(x+14,y+8,s*.61|0,forest);
      bush(x+2,y-8,s,green);bush(x-10,y-12,s*.65|0,green);bush(x+7,y-20,s*.68|0,lime);
    }
    tree(344,69,24);tree(12,67,25);tree(367,48,23);tree(-13,54,25);
    for(let x of [-1,12,25,331,346,360])bush(x,110,rand(10,16),rand(0,1)?lime:green);
    r(0,113,360,24,'#98d941');r(0,116,360,15,'#aee84a');r(0,131,360,1,'#78c535');
    for(let i=0;i<190;i++){
      const x=rand(0,360),y=rand(113,132);
      r(x,y,rand(2,6),1,['#cdee59','#daf560','#94d440','#83c640'][i%4]);
      if(i%4===0){r(x,y-2,1,2,'#76be37');r(x+2,y-1,1,2,'#76be37');}
    }
    r(0,134,360,34,'#af6a38');
    for(let i=0;i<360;i+=6){
      let y=rand(139,144);
      r(i,135,6,33,'#bd7540');r(i,135,6,y-131,'#744330');r(i,134,6,y-133,'#385a2d');
      r(i,134,6,y-135,'#4d982f');r(i,132,6,y-135,'#81ca32');r(i,131,6,rand(2,5),'#b6ef40');
    }
    for(let i=0;i<165;i++){
      const x=rand(0,356),y=rand(147,168);
      r(x,y,rand(2,6),rand(1,3),['#964f32','#d98c4c','#e49b54','#a35f36'][i%4]);
    }
    const petals=['#fffae1','#ff7b60','#ffe33b','#fff8f1'];
    for(let [x,y] of [[4,126],[12,120],[20,126],[33,116],[87,125],[94,122],[100,114],[316,122],[322,117],[333,129],[341,123],[352,118],[359,127]]){
      r(x,y-4,1,6,'#387e3c');r(x-2,y-1,2,1,'#489634');r(x+1,y-2,2,1,'#489634');
      const color=petals[rand(0,3)];r(x-1,y-6,3,5,color);r(x-2,y-5,5,3,color);r(x,y-4,2,2,'#fb9f1f');
    }
    return img.toDataURL();
  }
  art.land=Array.from({length:3},(_,i)=>landscape(i));
  window.ART=art;
})();
