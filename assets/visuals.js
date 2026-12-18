'use strict';
(()=>{
  // Render glyphs from the exact crop displayed in the responsive portrait.
  const container=document.querySelector('.portrait');
  const img=container.querySelector('img'),canvas=document.getElementById('ascii');
  const range=document.getElementById('reveal');
  const setSplit=()=>{
    const val=range.valueAsNumber;
    const refresh=val<100 && canvas.hidden;
    canvas.hidden=val===100;
    if(refresh)raster();
    container.style.setProperty('--split',val+'%');
    range.setAttribute('aria-valuetext',val+'% photo, '+(100-val)+'% ASCII');
    document.querySelectorAll('[data-at]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.at===range.value)));
  };
  range.oninput=setSplit;
  function slide(e){
    const r=container.getBoundingClientRect();
    range.value=Math.round(100*(e.clientX-r.left)/r.width);
    setSplit();
  }
  // A tap or vertical scroll on the photo should never obscure the face.
  let gesture=null;
  container.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0){
      container.setPointerCapture(e.pointerId);
      gesture={x:e.clientX,y:e.clientY,drag:false};
    }
  };
  container.onpointermove=e=>{
    if(!gesture||!container.hasPointerCapture(e.pointerId))return;
    const dx=Math.abs(e.clientX-gesture.x),dy=Math.abs(e.clientY-gesture.y);
    if(!gesture.drag && (dx<7||dx<dy))return;
    gesture.drag=true;
    slide(e);
  };
  container.onlostpointercapture=()=>{gesture=null;};
  document.querySelectorAll('[data-at]').forEach(btn=>btn.onclick=()=>{
    range.value=btn.dataset.at; setSplit();
  });
  range.value=range.defaultValue;
  setSplit();
  const glyphs=[" ",".",":",";.",":-","!|/","<>:","+=1","*x0","o*1","OX","08","%&","#","@"];
  function raster(){
    if(!img.naturalWidth||!canvas.clientWidth)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const box=container.getBoundingClientRect(),photo=img.getBoundingClientRect();
    const scale=img.naturalWidth/photo.width;
    const cols=Math.max(72,Math.round(w/4.35)),rows=Math.round(h/(w/cols*1.38));
    const grid=document.createElement('canvas');grid.width=cols;grid.height=rows;
    const source=grid.getContext('2d');
    source.imageSmoothingQuality='high';
    source.drawImage(img,(box.left-photo.left)*scale,(box.top-photo.top)*scale,box.width*scale,box.height*scale,0,0,cols,rows);
    const data=source.getImageData(0,0,cols,rows).data;
    const c=canvas.getContext('2d'),dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1));
    canvas.width=w*dpr;canvas.height=h*dpr;
    c.scale(dpr,dpr);
    c.fillStyle='#101809';c.fillRect(0,0,w,h);
    c.font='bold '+(h/rows*1.1)+'px Jet,monospace';
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<cols*rows;i++){
      let light=(data[4*i]*.25+data[4*i+1]*.61+data[4*i+2]*.14)/255;
      const x=(i%cols)*w/cols, y=Math.floor(i/cols)*h/rows;
      const t=Math.pow(Math.max(0,(light-.07)/.93),.82);
      c.fillStyle='rgb('+Math.round(4+45*t)+','+Math.round(7+60*t)+','+Math.round(3+24*t)+')';
      c.fillRect(x,y,w/cols+.4,h/rows+.4);
      c.fillStyle='rgba(206,255,132,'+Math.min(1,.18+t*1.3)+')';
      // Vary equal-weight characters so the background reads as a texture.
      const options=glyphs[Math.min(glyphs.length-1,Math.floor(t*glyphs.length))];
      const character=options[((Math.imul(i+31,0x45d9f3b)^(i*i))>>>9)%options.length];
      c.fillText(character,x+w/cols/2,y+h/rows/2);
    }
  }
  if(img.complete)raster();
  img.addEventListener('load',raster);
  document.fonts.ready.then(raster);
  new ResizeObserver(raster).observe(container);
})();

(()=>{
  // Four original covers, rendered at display resolution without model screenshots.
  const TAU=Math.PI*2,{cos,sin}=Math;
  const fill=(c,color)=>{c.fillStyle=color;c.fillRect(0,0,1080,620)};
  function poly(c,points,stroke,width,background){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    if(background){c.closePath();c.fillStyle=background;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function dot(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function texture(c){
    let seed=9;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<37000;i++){
      c.fillStyle=i%2?'#ffffff0a':'#00000009';
      c.fillRect(rand()*1080,rand()*620,2,2);
    }
  }
  function cofound(c){
    const bg=c.createLinearGradient(0,600,1050,0);
    bg.addColorStop(0,'#08158f');bg.addColorStop(.54,'#254cf3');bg.addColorStop(1,'#629ffd');fill(c,bg);
    c.save();c.translate(540,312);c.rotate(-.26);
    for(let i=0;i<4;i++){
      c.rotate(TAU/4);
      for(let j=0;j<55;j++){
        const p=j/54;
        c.beginPath();c.ellipse(80+45*p,8-61*p,180-62*p,51+47*p,.74*p-.14,0,TAU);
        c.strokeStyle='rgba(210,246,255,'+(.32+.6*p)+')';c.lineWidth=1.6;c.stroke();
      }
    }
    c.restore();
    for(const [x,y] of [[58,58],[1022,58],[58,562],[1022,562]]){
      poly(c,[[x-9,y],[x+9,y]],'#ffffffaf',2);poly(c,[[x,y-9],[x,y+9]],'#ffffffaf',2);
    }
  }
  function benchmarks(c){
    const bg=c.createLinearGradient(0,0,870,620);
    bg.addColorStop(0,'#ffe6ba');bg.addColorStop(.65,'#ff9b5f');bg.addColorStop(1,'#ff673e');fill(c,bg);
    for(let z=-54;z<60;z++){
      const pts=[];
      for(let x=-85;x<=85;x++){
        const y=94*sin(x*.061+z*.033)+85*cos(z*.084-x*.04)+38*sin(x*.08+z*.12);
        const px=540+x*8+z*3.8,py=319+z*4.05-y;
        pts.push([px,py]);
        dot(c,px,py,(1.15+1.15*(z+54)/114)*(1+y/550),'#361526');
      }
      if(z%4===0)poly(c,pts,'#410a184d',1);
    }
  }
  function campus(c){
    fill(c,'#032f34');
    const iso=(x,y,z)=>[540+(x-y)*48,318+(x+y)*23-z*32];
    const line=(a,b,color='#63ffe8',w=1.4)=>poly(c,[iso(...a),iso(...b)],color,w);
    for(let i=-18;i<=18;i++){
      line([i,-18,0],[i,18,0],'#57cdbe34',1);line([-18,i,0],[18,i,0],'#57cdbe34',1);
    }
    for(const [a,b] of [[[-5,2,0],[0,2,0]],[[0,2,0],[0,-3,0]],[[0,2,0],[4,2,0]],[[4,2,0],[4,-1,0]],[[0,2,0],[0,7,0]]]){
      line(a,b,'#00ffde32',15);line(a,b,'#6dffe6',5);
    }
    function block(x,y,h){
      const w=1.42,Z='#9dffe9';
      const top=[[x-w,y-w,h],[x+w,y-w,h],[x+w,y+w,h],[x-w,y+w,h]];
      for(const [j,side] of [[1,'#065257'],[2,'#0e8074']]){
        let [a,b]=top[j],[d,e]=top[j+1];
        poly(c,[iso(a,b,0),iso(d,e,0),iso(d,e,h),iso(a,b,h)],Z,2,side);
        for(let z=.4;z<h;z+=.4)line([a,b,z],[d,e,z],'#81ffdf90',1.3);
        for(let t=.1;t<1;t+=.1)line([a+t*(d-a),b+t*(e-b),0],[a+t*(d-a),b+t*(e-b),h],'#9bfde571',1.2);
      }
      poly(c,top.map(v=>iso(...v)),Z,2,'#6afbd8');
      for(let i=-1;i<=1;i+=.45)line([x+i,y-w,h],[x+i,y+w,h],'#09575c88',1.8);
    }
    block(-1.7,-3.2,4.8);block(-3,2.65,3.6);block(4.7,-.85,5.25);
    for(const [x,y] of [[0,2],[0,7]]){const [u,v]=iso(x,y,0);dot(c,u,v,14,'#003e48');dot(c,u,v,8,'#afffed')}
  }
  function traffic(c){
    fill(c,'#b9a6f0');c.save();c.translate(530,306);c.rotate(-.35);
    let seed=7;const rnd=()=>((seed=seed*48271%2147483647)/2147483647);
    for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
      const x=i*106,y=j*72;
      const w=Math.round(26+39*rnd()),color=['#a993e8','#d2c4ff','#a18bdd','#9784d9','#e0d6ff'];
      for(const [dx,wide] of [[5,w],[10+w,91-w]]){
        c.fillStyle=color[Math.floor(rnd()*color.length)];c.fillRect(x+dx,y+5,wide,61);
        c.strokeStyle='#eae4ff6b';c.lineWidth=2;c.strokeRect(x+dx,y+5,wide,61);
      }
    }
    c.lineJoin='round';c.lineCap='round';
    const line=[[-424,0],[-212,0],[-212,-144],[0,-144],[0,72],[210,72],[210,-1],[424,-1]];
    poly(c,line,'#ffffffcc',34);poly(c,line,'#3722af',21);
    for(const x of [-424,424]){dot(c,x,0,31,'#fff');dot(c,x,0,22,'#3523ae');dot(c,x,0,10,'#fff')}
    dot(c,0,-43,20,'#fff');dot(c,0,-43,13,'#ff6538');c.restore();
  }
  for(const canvas of document.querySelectorAll('canvas[width="1080"]')){
    const ctx=canvas.getContext('2d');
    const paint={cofound,benchmarks,campus,traffic}[canvas.dataset.art];
    paint(ctx);texture(ctx);
  }
})();

// A projected field of particles bends around the portrait. Motion stops off screen.
(()=>{
  const field=document.querySelector('#field'),ctx=field.getContext('2d');
  const stage=field.parentElement,figure=stage.querySelector('figure'),motion=document.querySelector('#motion');
  const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,cx,cy,size,frame,t=0,last=0,visible=true,x=0,y=0,tx=0,ty=0;
  let moving=!reduced.matches;
  try{if(localStorage.getItem('mj-motion')==='off')moving=false;}catch{}
  const tau=Math.PI*2;
  function resize(){
    w=field.clientWidth;h=field.clientHeight;
    const ratio=Math.min(2,devicePixelRatio||1);
    field.width=Math.round(w*ratio);field.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const box=figure.getBoundingClientRect(),r=field.getBoundingClientRect();
    const portrait=figure.querySelector('.portrait').getBoundingClientRect();
    cx=portrait.left-r.left+portrait.width*.5;cy=portrait.top-r.top+portrait.height*.46;
    size=Math.min(box.width*.47,box.height*.505);
    paint();
  }
  function paint(){
    const dark=root.classList.contains('dark'),tone=dark?'188,252,109':'63,107,29';
    const c=ctx,s=size,X=cx+x*s*.049,Y=cy+y*s*.041;
    c.clearRect(0,0,w,h);
    const glow=c.createRadialGradient(X,Y,0,X,Y,s*1.52);
    glow.addColorStop(0,'rgba('+tone+',.25)');glow.addColorStop(.56,'rgba('+tone+',.091)');glow.addColorStop(1,'rgba('+tone+',0)');
    c.fillStyle=glow;c.fillRect(0,0,w,h);
    c.save();c.translate(X,Y);c.rotate(-.46+.04*x);
    for(let k=0;k<3;k++){
      const a=s*(1.24+k*.099),b=s*(.84+k*.081);
      c.strokeStyle='rgba('+tone+','+(k===1?.23:.105)+')';c.lineWidth=.8;
      c.beginPath();c.ellipse(0,0,a,b,0,0,tau);c.stroke();
      for(let i=0;i<4;i++){
        const v=t*(k%2?.11:-.09)+i*tau/4+k*1.1;
        const px=a*Math.cos(v),py=b*Math.sin(v);
        c.fillStyle='rgba('+tone+','+(k===1?.96:.53)+')';
        c.beginPath();c.arc(px,py,k===1?3.2:1.6,0,tau);c.fill();
        if(k===1){c.beginPath();c.arc(px,py,7.3,0,tau);c.stroke();}
      }
    }
    c.restore();
    // Equal angular increments produce a twisting, densely woven helical band.
    c.save();c.translate(X,Y);c.rotate(-.51+.08*x);
    const N=w<760?140:230;
    for(let layer=0;layer<37;layer++){
      const q=layer/36,phase=q*tau,shift=Math.sin(t*.29+phase);
      const radius=s*(.95+.155*shift);
      c.fillStyle='rgba('+tone+','+(.19+.48*(1-q))+')';
      const dim=.69+1.12*(1-q);
      for(let i=0;i<N;i++){
        const a=tau*i/N+t*.039;
        const r=radius*(1+.11*Math.cos(3*a+q*4+t*.28));
        const u=Math.cos(a)*r*1.2;
        const v=Math.sin(a)*r*(.69+y*.08)+s*.18*Math.cos(2*a+phase+t*.32);
        c.fillRect(u,v,dim,dim);
      }
    }
    c.restore();
  }
  function loop(now){
    if(!last||now-last>=32){
      t+=Math.min(70,now-last)/1000;last=now;
      x+=(tx-x)*.075;y+=(ty-y)*.075;paint();
    }
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    root.classList.toggle('still',!moving);
    motion.setAttribute('aria-pressed',String(moving));
    motion.querySelector('span').textContent=moving?'Motion on':'Motion off';
    motion.querySelector('i').textContent=moving?'\uf04c':'\uf04b';
    if(moving&&visible&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(loop);
    else paint();
  }
  motion.onclick=()=>{moving=!moving;try{localStorage.setItem('mj-motion',moving?'on':'off');}catch{}sync();};
  reduced.onchange=e=>{moving=!e.matches;sync();};
  stage.onpointermove=e=>{tx=e.clientX/w*2-1;ty=(e.clientY-stage.getBoundingClientRect().top)/h*2-1;};
  stage.onpointerleave=()=>{tx=ty=0;};
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(stage);
  new MutationObserver(sync).observe(document.querySelector('#study'),{attributes:true,attributeFilter:['open']});
  document.querySelector('#theme').addEventListener('click',paint);
  document.addEventListener('visibilitychange',sync);
  resize();sync();
})();

// Compact covers are drawn only as the gallery approaches the viewport.
(()=>{
  function paint(canvas){
    const c=canvas.getContext('2d'),{sin,cos,PI}=Math;
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    function path(points,color,width=1,fill=false){
      c.beginPath();for(const p of points)c.lineTo(...p);
      if(fill){c.fillStyle=color;c.fill();}
      else{c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    }
    function ball(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();
    }
    function fade(color,shade){
      const grad=c.createLinearGradient(0,0,900,516);
      grad.addColorStop(0,color);grad.addColorStop(1,shade);rect(0,0,900,516,grad);
    }
    let seed=36;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    c.save();
    switch(canvas.dataset.art){
      case 'wumpus':{
        fade('#26190d','#512c0b');
        c.translate(450,258);c.rotate(-.37);
        for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++){
          const x=i*74-37,y=j*74-37;
          path(rand()<.5?[[x,y],[x+74,y+74]]:[[x+74,y],[x,y+74]],'#ffb841',9);
        }
        ball(0,0,135,'#211607');ball(0,0,112,'#ffc654');
        path(Array.from({length:180},(_,i)=>[cos(i*PI/90)*91,sin(i*PI/90)**3*50]),'#211607',1,true);
        ball(0,0,35,'#ffbf4d');ball(0,0,23,'#211607');ball(-12,-12,8,'#fff8b5');break;
      }
      case 'agricrop':{
        fade('#e8ffad','#8ccd45');
        for(let row=0;row<7;row++){
          for(let j=0;j<19;j++){
            const pts=[];
            for(let x=-10;x<=920;x+=5){
              const y=50+row*83+j*4+sin(row*.82+x*.007)*46+cos(.004*x+j*.045+row)*27-x*.07;
              pts.push([x,y]);
            }
            path(pts,row%2?'#12462e':'#2a772c',1.9);
          }
        }
        ball(671,119,71,'#fff29e');break;
      }
      case 'hospital':{
        fade('#3b86ff','#112178');
        c.translate(450,255);c.rotate(-.17);
        for(let i=40;i>=0;i--){
          const y=i*2-36;
          const points=[[-52,-165],[52,-165],[52,-52],[165,-52],[165,52],[52,52],[52,165],[-52,165],[-52,52],[-165,52],[-165,-52],[-52,-52],[-52,-165]].map(([a,b])=>[a,b+y]);
          path(points,i?'#2151b3':'#ccecff',1,true);
          path(points,i?'#abdfff90':'#fff',1.2);
        }
        path([[-490,0],[-298,0],[-244,-55],[-205,53],[-176,0],[176,0],[220,0],[237,-69],[275,43],[305,0],[515,0]],'#b7f6ff',5);break;
      }
      case 'registration':{
        fade('#ffce99','#fe7151');c.translate(450,260);
        for(let j=-110;j<=110;j++){
          const p=[];
          for(let i=-480;i<480;i+=4)p.push([i,112*sin(i*.008+j*.007)+j*.84*cos(i*.011)+i*.16]);
          path(p,j%4?'#411528aa':'#ffebc9',1.05);
        }
        ball(0,0,28,'#fbefca');ball(0,0,14,'#27152b');break;
      }
      case 'portfolio':{
        fade('#182411','#050907');
        c.font='bold 17px monospace';c.textAlign='center';
        for(let y=5;y<540;y+=16)for(let x=5;x<915;x+=12){
          const w=sin(x*.014+cos(y*.016)*1.4)+cos(y*.027+sin(x*.015)*2);
          c.fillStyle='rgba(194,255,99,'+(.48+w*.23)+')';
          c.fillText('0+1.#*'[Math.floor(rand()*6)],x,y);
        }
        c.font='italic 900 212px Arial';c.lineWidth=22;c.strokeStyle='#0d1309';c.strokeText('MJ',450,332);c.fillStyle='#c1fa68';c.fillText('MJ',450,332);break;
      }
      case 'agriculture':{
        fade('#044139','#005b44');c.translate(450,256);c.rotate(-.46);
        for(let x=-580;x<590;x+=169){
          for(let y=-590;y<590;y+=137){
            const color=['#aff8b3','#259978','#73d4a4','#4fb291','#d6f392'][Math.floor(rand()*5)];
            rect(x,y,161,130,color);
            const vert=rand()<.5;
            for(let n=2;n<(vert?161:130);n+=6)rect(x+(vert?n:0),y+(vert?0:n),vert?2:161,vert?130:2,'#12493066');
          }
        }
        path([[-630,-270],[-190,-270],[80,0],[80,199],[560,199]],'#124139',45);
        path([[-630,-270],[-190,-270],[80,0],[80,199],[560,199]],'#7be6f8',25);
        ball(80,0,32,'#ebffdd');ball(80,0,17,'#124139');break;
      }
      case 'breakout':{
        fade('#271128','#863243');
        const points=[[0,380],[251,66],[556,450],[852,66],[950,190]];
        for(let i=0;i<4;i++){
          const [x,y]=points[i],[u,v]=points[i+1];
          for(let k=0;k<40;k++){
            const q=k/40;
            ball(x+(u-x)*q,y+(v-y)*q,8+q*13,'rgba(255,166,64,'+(.05+.74*q)+')');
          }
        }
        for(const [x,y] of points.slice(1,4)){
          const g=c.createRadialGradient(x-11,y-9,2,x,y,36);
          g.addColorStop(0,'#fffbd5');g.addColorStop(.65,'#ffad31');g.addColorStop(1,'#ff5416');ball(x,y,36,g);
        }
        break;
      }
      case 'cpp':{
        fade('#815ae9','#d7baff');
        const cube=(x,y,h,top,side)=>{
          path([[x-72,y],[x,y+36],[x,y+h+36],[x-72,y+h]],side,1,true);
          path([[x+72,y],[x,y+36],[x,y+h+36],[x+72,y+h]],'#49318b',1,true);
          path([[x-72,y],[x,y-36],[x+72,y],[x,y+36]],top,1,true);
        };
        for(let i=-2;i<10;i++){
          const x=108+i*91,y=435-i*38;
          cube(x,y,370,'#eadfff','#a186ff');
          if(i===2||i===5){ball(x,y-41,42,i===5?'#ffee87':'#5df9cf');ball(x+10,y-50,5,'#281749');ball(x+27,y-52,5,'#281749');}
        }
        break;
      }
      case 'fitness':{
        fade('#ffb79b','#f4492d');c.translate(450,260);c.rotate(-.32);
        for(let i=-20;i<=20;i++){
          const h=29+162*Math.exp(-i*i/82)*(1+.26*sin(i*.94));
          c.lineWidth=13;c.lineCap='round';
          path([[i*24,-h],[i*24,h]],i%6===0?'#ffe3bc':'#2b1924',14);
        }
        break;
      }
    }
    c.restore();
    for(let n=0;n<13000;n++)rect(rand()*900,rand()*516,2,2,n%2?'#ffffff0c':'#0000000c');
  }
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){paint(entry.target);watch.unobserve(entry.target);}
  },{rootMargin:'450px'});
  document.querySelectorAll('.compact canvas').forEach(e=>watch.observe(e));
})();
