'use strict';
(()=>{
  // Render glyphs from the exact crop displayed in the responsive portrait.
  const container=document.querySelector('.portrait');
  const img=container.querySelector('img'),canvas=document.getElementById('ascii');
  const range=document.getElementById('reveal');
  const setSplit=()=>{
    const val=range.valueAsNumber;
    container.style.setProperty('--split',val+'%');
    range.setAttribute('aria-valuetext',val+'% photo, '+(100-val)+'% ASCII');
    container.classList.toggle('edge',val===100||val===0);
  };
  range.oninput=setSplit;
  document.querySelectorAll('[data-at]').forEach(btn=>btn.onclick=()=>{
    range.value=range.value===btn.dataset.at?'68':btn.dataset.at; setSplit();
  });
  setSplit();
  const glyphs=[" ",".",":",";.",":-","!|/","<>:","+=1","*x0","o*1","OX","08","%&","#","@"];
  function raster(){
    if(!img.naturalWidth||!canvas.clientWidth)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    const cols=Math.max(72,Math.round(w/4.35)),rows=Math.round(h/(w/cols*1.38));
    const grid=document.createElement('canvas');grid.width=cols;grid.height=rows;
    const source=grid.getContext('2d');
    source.imageSmoothingQuality='high';
    source.drawImage(img,(img.naturalWidth-w/scale)*.5,(img.naturalHeight-h/scale)*.32,w/scale,h/scale,0,0,cols,rows);
    const data=source.getImageData(0,0,cols,rows).data;
    const c=canvas.getContext('2d'),dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1));
    canvas.width=w*dpr;canvas.height=h*dpr;
    c.scale(dpr,dpr);
    c.fillStyle='#0c24ac';c.fillRect(0,0,w,h);
    c.font='bold '+(h/rows*1.1)+'px Jet,monospace';
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<cols*rows;i++){
      let light=(data[4*i]*.25+data[4*i+1]*.61+data[4*i+2]*.14)/255;
      const x=(i%cols)*w/cols, y=Math.floor(i/cols)*h/rows;
      const t=Math.pow(Math.max(0,(light-.07)/.93),.82);
      c.fillStyle='rgb('+Math.round(13+112*t)+','+Math.round(33+125*t)+','+Math.round(140+115*t)+')';
      c.fillRect(x,y,w/cols+.4,h/rows+.4);
      c.fillStyle='rgba(245,255,255,'+Math.min(1,.18+t*1.3)+')';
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
  for(const canvas of document.querySelectorAll('[data-art]')){
    const ctx=canvas.getContext('2d');
    const paint={cofound,benchmarks,campus,traffic}[canvas.dataset.art];
    paint(ctx);texture(ctx);
  }
})();
