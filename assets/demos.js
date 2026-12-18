'use strict';
const experiments={};
// Each mount owns its controls. The only shared widget is the original route explorer.
(()=>{
  const range=(name,min,max,value,step=1)=>`<label class="dial">${name}<input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const btn=(text,cls='')=>`<button type="button" class="${cls}">${text}</button>`;
  const svg=body=>`<svg class="plot" viewBox="0 0 400 192" aria-hidden="true">${body}</svg>`;
  const label=(x,y,text,color='#f6f8f3',size=13)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${text}</text>`;
  const circle=(x,y,r,tone='var(--tone)')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${tone}"/>`;
  const line=(x,y,X,Y,c,width=2)=>`<path d="M${x},${y}L${X},${Y}" stroke="${c}" stroke-width="${width}"/>`;
  const group=children=>`<div class="tools">${children}</div>`;
  const make=(root,title,caption,controls='')=>{
    root.innerHTML=`<div class="demo-label">${title}</div><div class="scene"></div><div class="controls">${controls}</div><div class="feedback" role="status"></div><p class="origin">${caption}</p>`;
    const get=s=>root.querySelector(s);
    return {get,scene:get('.scene'),knobs:[...root.querySelectorAll('input')],keys:[...root.querySelectorAll('button')],say:message=>get('.feedback').textContent=message};
  };
  function select(keys,index){
    keys.forEach((key,i)=>key.setAttribute('aria-pressed',String(i===index)));
  }
  experiments.cofound=root=>{
    const {scene,say,keys:[approve,revise,restart]}=make(root,'Founder review','Scripted demo · Sample costs in PKR. Select any agent to revisit a decision.',group(btn('Approve →','go')+btn('Revise')+btn('Restart')));
    const agents=['Research','Strategy','Finance','Tasks'];
    const proposals=[
      [['Interview 20 students about finding study partners.',3000],['Start with five interviews in one department.',500]],
      [['Build a matching prototype for two courses.',4500],['Test demand with a simple signup page.',1000]],
      [['Print posters for the campus launch.',2000],['Ask student societies to share the link.',0]],
      [['Run a two-week trial with study groups.',2500],['Host one feedback session with volunteers.',500]]
    ];
    let step=0;
    const budget=10000,choices=[0,0,0,0],approved=new Set();
    const money=n=>'Rs '+n.toLocaleString('en-US');
    const plan=()=>proposals.map((options,i)=>options[choices[i]]);
    scene.innerHTML='<div class="team" role="group" aria-label="Review agent proposals"></div><div class="cost"><span>Pilot estimate</span><strong></strong></div><div class="cost-track"><span></span></div><div class="brief"></div>';
    const team=scene.querySelector('.team'),brief=scene.querySelector('.brief');
    const agentButtons=agents.map((name,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.innerHTML='<span class="bot" aria-hidden="true"><span></span></span>'+name;
      b.onclick=()=>{step=i;draw();};
      team.append(b);return b;
    });
    function draw(){
      const plans=plan(),cost=plans.reduce((sum,p)=>sum+p[1],0),done=step===4;
      const over=cost>budget;
      scene.classList.toggle('over',over);
      scene.querySelector('.cost strong').textContent=money(cost)+' / '+money(budget);
      scene.querySelector('.cost-track span').style.width=Math.min(100,cost/budget*100)+'%';
      agentButtons.forEach((b,i)=>{
        b.classList.toggle('signed',approved.has(i));
        b.setAttribute('aria-pressed',String(i===step));
        b.setAttribute('aria-label',agents[i]+(approved.has(i)?', approved':', for review'));
      });
      const heading=done?(over?'Review the budget':'Pilot approved'):'Study partner app · '+agents[step];
      brief.innerHTML='<b>'+heading+'</b>'+(done?'<ol>'+plans.map(([p])=>'<li>'+p+'</li>').join('')+'</ol>':'<p>'+plans[step][0]+'</p><small>'+money(plans[step][1])+'</small>');
      approve.disabled=done;revise.disabled=done&&!over;
      approve.textContent=done?'Reviewed':approved.has(step)?'Continue →':'Approve →';
      revise.textContent=done?'Review cost':choices[step]?'Use original':'Revise';
      if(done&&!over)revise.hidden=true;else revise.hidden=false;
      const balance=over?money(cost-budget)+' over budget.':money(budget-cost)+' left.';
      say(done?'All four proposals approved. '+balance+(over?' Revise a proposal before launch.':' Ready to launch.'):
        approved.size+' of 4 approved. '+balance+(choices[step]?' Review the alternative.':''));
    }
    approve.onclick=()=>{
      approved.add(step);
      step=agents.findIndex((_,i)=>!approved.has(i));
      if(step===-1)step=4;
      draw();
      if(step===4)(revise.hidden?restart:revise).focus({preventScroll:true});
    };
    revise.onclick=()=>{
      if(step===4){
        const costs=plan().map(p=>p[1]);step=costs.indexOf(Math.max(...costs));
      }else{choices[step]^=1;approved.delete(step);}
      draw();
    };
    restart.onclick=()=>{step=0;choices.fill(0);approved.clear();draw();};
    draw();
  };

  experiments.benchmarks=root=>{
    const {scene,say,knobs:[size,batch]}=make(root,'Matrix multiplication','Model based on my 26.2 TFLOP/s TPU result. Assumes constant throughput and excludes transfer time.',range('Matrix side',9,14,12)+range('Batch size',1,16,4));
    function draw(){
      const n=2**Number(size.value),b=Number(batch.value);
      const gflops=2*n**3*b/1e9,time=gflops/26.2;
      const matrix=(x,y,count)=>{
        let tiles='';
        const unit=86/count;
        for(let i=0;i<count;i++)for(let j=0;j<count;j++)
          tiles+=`<rect x="${x+unit*i}" y="${y+unit*j}" width="${unit-1}" height="${unit-1}" fill="var(--tone)" opacity="${.22+((i*7+j*11)%13)/17}"/>`;
        return tiles;
      };
      const count=+size.value-5;
      scene.innerHTML=svg(matrix(25,39,count)+label(134,89,'×','#fff',22)+matrix(157,39,count)+label(266,89,'=','#fff',22)+matrix(289,39,count)+label(200,164,`${n} × ${n}   ·   ${b} product${b===1?'':'s'}`));
      size.setAttribute('aria-valuetext',n+' rows and columns');
      say(`${gflops.toFixed(2)} GFLOP · Estimated compute time ${time<1?(time*1000).toFixed(2)+' µs':time.toFixed(2)+' ms'}`);
    }
    size.oninput=batch.oninput=draw;draw();
  };

  experiments.campus=root=>{
    const {scene,say,keys}=make(root,'Campus failover','Simplified three-building model. Toggle a link to disable or restore it.',group(['A–B','B–C','A–C'].map(name=>btn(name)).join('')));
    const up=[true,true,true],points=[[57,136],[200,42],[343,136]];
    function draw(){
      const route=up[2]?[2]:up[0]&&up[1]?[0,1]:[];
      let paths='';
      [[0,1],[1,2],[0,2]].forEach(([a,b],i)=>{
        const [x,y]=points[a],[u,v]=points[b];
        const color=route.includes(i)?'var(--tone)':up[i]?'#69756e':'#fc8d79';
        paths+=line(x,y,u,v,color,2);
        if(!up[i])paths+=circle((x+u)/2,(y+v)/2,12,'#401316')+label((x+u)/2,(y+v)/2+5,'×',color,18);
        if(route.includes(i))paths+=`<path class="packet" d="M${x} ${y}L${u} ${v}"/>`;
        keys[i].setAttribute('aria-pressed',String(up[i]));
        keys[i].textContent=['A–B','B–C','A–C'][i]+(up[i]?' on':' off');
      });
      scene.innerHTML=svg(paths+points.map(([x,y],i)=>circle(x,y,26,'#243731')+circle(x,y,22,'#0b1211')+label(x,y+6,'ABC'[i],'#e9fff9',18)).join(''));
      say(!route.length?'C is unreachable from A. Restore a link.':up[2]?'A → C · Direct path. Switch off A–C to test failover.':'A → B → C · Backup route active.');
    }
    keys.forEach((key,i)=>key.onclick=()=>{up[i]=!up[i];draw();});draw();
  };

  experiments.traffic=root=>{
    const board=document.querySelector('.lab-widget'),results=document.querySelector('.results');
    const boardParent=board.parentNode,resultsParent=results.parentNode;
    root.innerHTML='<div class="demo-label">Draw walls, then run a search</div>';
    const height=boardParent.getBoundingClientRect().height;
    if(height)boardParent.style.minHeight=height+'px';
    root.append(board,results);
    return ()=>{boardParent.style.minHeight='';boardParent.append(board);resultsParent.insertBefore(results,resultsParent.querySelector('.repo'));};
  };

  experiments.wumpus=root=>{
    const {scene,say,keys:[step,reveal,restart]}=make(root,'Logic explorer','A small inference example. A breeze signals a nearby pit. A smell signals the creature.',group(btn('Next move','go')+btn('Reveal map')+btn('Reset')));
    // No breeze or smell proves all orthogonal neighbors safe.
    const neighbors=n=>[n-4,n+1,n-1,n+4].filter(i=>i>=0&&i<16&&Math.abs(i%4-n%4)<=1);
    let position=12,shown=false;
    const visited=new Set(),safe=new Set(),pit=10,creature=3,gold=1;
    function draw(){
      visited.add(position);
      const adjacent=neighbors(position),clue=adjacent.includes(pit)?'Breeze':adjacent.includes(creature)?'Smell':'';
      if(!clue)adjacent.forEach(i=>safe.add(i));
      const next=adjacent.find(i=>safe.has(i)&&!visited.has(i));
      const done=position===gold;
      scene.innerHTML='<div class="cave">'+Array.from({length:16},(_,i)=>{
        const code=i===position?'◎':visited.has(i)?'·':safe.has(i)?'✓':shown?i===pit?'Pit':i===creature?'W':i===gold?'Gold':'–':'?';
        return `<span class="${i===position?'here':safe.has(i)?'safe':''}">${code}</span>`;
      }).join('')+'</div>';
      step.disabled=done||next===undefined;
      reveal.textContent=shown?'Hide map':'Reveal map';
      say(done?'Gold found! Every move used a cell proven safe.':(clue?clue+' nearby.':'No breeze or smell. Adjacent cells are safe.')+' Move to the next check mark.');
      step.onclick=()=>{position=next;draw();};
    }
    reveal.onclick=()=>{shown=!shown;draw();};
    restart.onclick=()=>{shown=false;position=12;safe.clear();visited.clear();draw();};draw();
  };

  experiments.agricrop=root=>{
    const {scene,say,knobs:[last]}=make(root,'Rainfall and yield','Illustrative data for eight fields. The line is a least-squares fit. Correlation alone cannot establish cause.',range('Yield of the wettest field',.5,6,4.5,.1));
    function draw(){
      const ys=[1.4,2.2,1.85,2.9,3.25,3.1,4,+last.value];
      const sum=fn=>ys.reduce((v,y,i)=>v+fn(y,i),0),mean=sum(y=>y)/8;
      const xy=sum((y,i)=>(i-3.5)*(y-mean)),xx=sum((y,i)=>(i-3.5)**2),yy=sum(y=>(y-mean)**2);
      const fit=i=>mean+xy/xx*(i-3.5),Y=y=>157-y*23;
      let art='';
      for(let i=0;i<=6;i+=2)art+=line(43,Y(i),375,Y(i),'#3a4640',1)+label(26,Y(i)+4,i);
      art+=line(49,Y(fit(0)),364,Y(fit(7)),'var(--tone)');
      ys.forEach((y,i)=>{art+=circle(49+45*i,Y(y),i===7?8:5,i===7?'#ffae7f':'#fafdf6');});
      scene.innerHTML=svg(art+label(190,185,'Rainfall  →  (mm)')+label(53,185,'300')+label(358,185,'650'));
      say(`Yield ${ys[7].toFixed(1)} t/ha   ·   Correlation r = ${(xy/Math.sqrt(xx*yy)).toFixed(3)}`);
    }
    last.oninput=draw;draw();
  };


  experiments.hospital=root=>{
    const times=['09:00','09:30','10:00','10:30','11:00','11:30'];
    const {scene,say,keys:[patient,desk,cancel]}=make(root,'Clinic appointments','Fictional schedule. Reservations exist only in this demo.',group(btn('Patient')+btn('Front desk')+btn('Cancel visit')));
    let slot=-1,mode=0;
    const taken=[1,4];
    function draw(){
      select([patient,desk],mode);
      cancel.disabled=slot===-1;
      scene.innerHTML=mode?
        '<div class="brief"><b>Front desk · Morning visits</b>'+[...taken,...(slot>=0?[slot]:[])].sort().map(i=>`<p>${times[i]} · ${i===slot?'Your demo visit':'Existing visit'}</p>`).join('')+'</div>':
        '<div class="slots">'+times.map((time,i)=>`<button type="button" ${taken.includes(i)||slot===i?'disabled':''} class="${slot===i?'mine':''}">${time}<small>${taken.includes(i)?'Taken':slot===i?'Yours':'Free'}</small></button>`).join('')+'</div>';
      scene.querySelectorAll('button').forEach((key,i)=>key.onclick=()=>{
        slot=i;draw();desk.focus({preventScroll:true});
      });
      say(mode?`${taken.length+Number(slot!==-1)} of 6 slots reserved. Switch to Patient to select a time.`:slot===-1?'Choose a free slot, then check the front desk.':`Reserved at ${times[slot]}. Choose another time to reschedule.`);
    }
    patient.onclick=()=>{mode=0;draw();};desk.onclick=()=>{mode=1;draw();};cancel.onclick=()=>{slot=-1;draw();};draw();
  };

  experiments.registration=root=>{
    const {scene,say,keys:[advance,lock,reset]}=make(root,'One seat, two requests','Step through an example thread schedule. A mutex lets one thread check and update the seat at a time.',group(btn('Step →','go')+btn('Mutex off')+btn('Reset')));
    let guarded=false,index=0;
    function draw(){
      const steps=guarded?[
        ['Ready','Ready','Two students want the last seat.'],
        ['Holds lock','Waiting','A locks the seat and reads 1. B must wait.'],
        ['Enrolled','Waiting','A takes the seat, writes 0 and releases the lock.'],
        ['Enrolled','Reads 0','B obtains the lock and sees no seats left.'],
        ['Enrolled','Waitlisted','One enrollment. The mutex prevents double booking.']
      ]:[
        ['Ready','Ready','Two students want the last seat.'],
        ['Reads 1','Ready','A checks the last seat.'],
        ['Reads 1','Reads 1','B reads the same value before A writes.'],
        ['Enrolled','Reads 1','A takes the seat and writes 0. B still remembers 1.'],
        ['Enrolled','Enrolled','Race condition! Both enrolled for one seat. Turn the mutex on and try again.']
      ];
      const [a,b,message]=steps[index];
      lock.textContent=guarded?'Mutex on':'Mutex off';lock.setAttribute('aria-pressed',String(guarded));
      const count=Number(a==='Enrolled')+Number(b==='Enrolled');
      scene.innerHTML=`<div class="seat">${count} / 1 <small>enrolled</small></div><div class="threads"><span>Thread A<b>${a}</b></span><span>Thread B<b>${b}</b></span></div>`;
      say(`${index}/4 · ${message}`);advance.textContent=index===4?'Replay':'Step →';
    }
    advance.onclick=()=>{index=(index+1)%5;draw();};
    lock.onclick=()=>{guarded=!guarded;index=0;draw();};
    reset.onclick=()=>{index=0;draw();};draw();
  };

  experiments.portfolio=root=>{
    const {scene,say,knobs:[columns],keys}=make(root,'ASCII portrait studio','Each character represents the brightness of a small area of the original photo.',range('Columns',24,108,64,4)+group(btn('Symbols')+btn('Binary')+btn('Letters')));
    const image=document.querySelector('.portrait img'),sample=document.createElement('canvas');
    const render=document.createElement('canvas');render.width=600;render.height=500;
    render.setAttribute('aria-label','ASCII rendering of Jawad’s portrait');
    scene.append(render);
    let choice=0;
    function draw(){
      select(keys,choice);
      if(!image.naturalWidth)return;
      const w=+columns.value,h=Math.round(w*.54),step=600/w;
      sample.width=w;sample.height=h;
      const ctx=sample.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,139,66,867,723,0,0,w,h);
      const data=ctx.getImageData(0,0,w,h).data;
      const output=render.getContext('2d'),ramp=[' .:;!*+=ox#%@',' 0011','  mjJawADHM'][choice];
      output.clearRect(0,0,600,500);output.textBaseline='middle';output.textAlign='center';output.font=`bold ${step*1.6}px monospace`;
      for(let i=0;i<w*h;i++){
        const value=(data[i*4]*.3+data[i*4+1]*.59+data[i*4+2]*.11)/255;
        output.fillStyle=`rgba(212,255,145,${.18+value*.82})`;
        output.fillText(ramp[Math.floor(value*(ramp.length-.01))],(i%w+.5)*step,(Math.floor(i/w)+.5)*500/h);
      }
      say(`${w} columns × ${h} rows · ${(w*h).toLocaleString('en-US')} characters`);
    }
    keys.forEach((k,i)=>k.onclick=()=>{choice=i;draw();});columns.oninput=draw;
    image.addEventListener('load',draw);draw();
    return ()=>image.removeEventListener('load',draw);
  };

  experiments.agriculture=root=>{
    const {scene,say,keys,knobs:[area]}=make(root,'Field explorer','Illustrative parcels and crop yields. Production equals field area times yield per hectare.',group(btn('Wheat')+btn('Rice')+btn('Maize'))+range('Field size in hectares',1,50,12));
    const yields=[[3.2,4.1,6.2],[3.6,3.9,5.8],[2.8,4.5,6.9],[3.3,4.7,7.1],[3.9,3.2,5.9],[2.9,4.2,6.4]];
    let crop=0,plot=1;
    scene.innerHTML='<div class="fields">'+yields.map((_,i)=>btn('F'+(i+1))).join('')+'</div>';
    const parcels=[...scene.querySelectorAll('button')];
    function draw(){
      select(keys,crop);select(parcels,plot);
      parcels.forEach((key,i)=>{
        const y=yields[i][crop];
        key.style.setProperty('--shade',Math.round(y*7)+'%');
        key.innerHTML=`F${i+1}<small>${y.toFixed(1)} t/ha</small>`;
      });
      const f=yields[plot][crop];
      say(`F${plot+1} · ${area.value} ha × ${f.toFixed(1)} t/ha = ${(area.value*f).toFixed(1)} tonnes of ${keys[crop].textContent.toLowerCase()}`);
    }
    area.oninput=draw;
    keys.forEach((key,i)=>key.onclick=()=>{crop=i;draw();});
    parcels.forEach((key,i)=>key.onclick=()=>{plot=i;draw();});draw();
  };

  experiments.breakout=root=>{
    const {scene,say,knobs:[angle],keys:[go]}=make(root,'Reflection lab','A study of collision geometry. Adjust the launch angle to reach the target on the far side.',range('Launch angle',-60,60,36)+group(btn('Trace path','go')));
    let animation;
    function draw(){
      animation?.cancel();
      const slope=Math.tan(+angle.value*Math.PI/180);
      const travel=350,x0=25;
      let x=x0,y=96,vy=-slope,bounces=0,points=[[x,y]];
      while(x<375){
        const boundary=vy<0?18:174;
        const dx=vy===0?Infinity:(boundary-y)/vy;
        if(x+dx>=375){y+=vy*(375-x);x=375;}
        else{x+=dx;y=boundary;vy=-vy;bounces++;}
        points.push([x,y]);
      }
      const hit=Math.abs(y-49)<=14;
      const d='M'+points.map(p=>p.join(' ')).join(' L');
      scene.innerHTML=svg(line(20,18,380,18,'#64746a')+line(20,174,380,174,'#64746a')+circle(375,49,14,hit?'#bcfa71':'#814c35')+circle(375,49,6,'#101511')+`<path d="${d}" fill="none" stroke="var(--tone)" stroke-dasharray="5 5" stroke-width="2"/><circle r="6" fill="#fff" class="marble"/>`);
      const ball=scene.querySelector('.marble');
      ball.style.offsetPath=`path("${d}")`;ball.style.offsetDistance='100%';
      go.onclick=()=>{
        animation?.cancel();
        if(document.documentElement.classList.contains('still')){ball.style.offsetDistance=ball.style.offsetDistance==='0%'?'100%':'0%';return;}
        if(ball.animate)animation=ball.animate([{offsetDistance:'0%'},{offsetDistance:'100%'}],{duration:travel*Math.hypot(1,slope)*3,fill:'forwards'});
      };
      say(`${angle.value}° · ${bounces} reflection${bounces===1?'':'s'} · ${hit?'Target reached!':'Lands '+Math.round(Math.abs(y-49))+' units '+(y>49?'below':'above')+' center.'}`);
    }
    if(document.documentElement.classList.contains('still'))go.textContent='Toggle endpoints';
    angle.oninput=draw;draw();return ()=>animation?.cancel();
  };

  experiments.cpp=root=>{
    const {scene,say,keys:[walk,jump,undo,reset]}=make(root,'Two ways to move','Two character classes implement the same move command. Reach the star without landing on a gap.',group(btn('Walk +1')+btn('Jump +2')+btn('Undo')+btn('Reset')));
    class Walker{move(x){return x+1;}}
    class Jumper{move(x){return x+2;}}
    const walker=new Walker(),jumper=new Jumper(),trail=[0],holes=[2,5,7];
    let actor=walker;
    function draw(message){
      const pos=trail.at(-1);
      let art='';
      for(let i=0;i<10;i++){
        const x=20+i*40,y=125-(i%2)*12;
        if(!holes.includes(i))art+=`<rect x="${x-16}" y="${y}" width="32" height="31" rx="4" fill="${trail.includes(i)?'var(--tone)':'#39403e'}"/>`;
        else art+=label(x,145,'×','#ff9c82',20);
        if(i===pos)art+=actor===walker?circle(x,y-16,13):`<path d="M${x} ${y-32}l15 15 -15 15 -15 -15Z" fill="#82f3c9"/>`;
        if(i===9&&pos!==9)art+=label(x,y-9,'★','#fce477',26);
      }
      scene.innerHTML=svg(art+label(200,37,'Position '+(pos+1)+' / 10'));
      walk.disabled=jump.disabled=pos===9;undo.disabled=trail.length===1;
      say(pos===9?'Star collected in '+(trail.length-1)+' moves!':message||'Choose a walker or jumper for the next move.');
    }
    function move(character){
      const next=character.move(trail.at(-1));
      if(holes.includes(next)||next>9){draw('That landing is blocked. Try the other character.');return;}
      actor=character;trail.push(next);draw();
    }
    walk.onclick=()=>move(walker);jump.onclick=()=>move(jumper);
    undo.onclick=()=>{trail.pop();actor=trail.at(-1)-trail.at(-2)===2?jumper:walker;draw();};
    reset.onclick=()=>{trail.length=1;actor=walker;draw();};draw();
  };

  experiments.fitness=root=>{
    const {scene,say,keys:[reserve]}=make(root,'Class finder','Sample sessions only. This form runs locally and creates no real reservations.',group(btn('Reserve a spot','go')));
    const classes=[['Strength','07:00','45 min'],['Mobility','12:00','30 min'],['Cardio','18:30','50 min']];
    scene.innerHTML=`<div class="classes">${classes.map(([name,time,duration],i)=>`<button type="button"><span>0${i+1}</span><b>${name}</b><span>${time}</span><small>${duration}</small></button>`).join('')}</div><label class="agree"><input type="checkbox"> I can attend this time</label>`;
    const options=[...scene.querySelectorAll('button')],check=scene.querySelector('input');
    let active=0,booked=false;
    function draw(){
      select(options,active);check.disabled=booked;
      options.forEach(k=>k.disabled=booked);
      reserve.textContent=booked?'Cancel demo booking':'Reserve a spot';
      const [name,time]=classes[active];
      say(booked?`Demo confirmed · ${name} at ${time}.`:`${name} at ${time} selected. Confirm the time to continue.`);
    }
    options.forEach((key,i)=>key.onclick=()=>{active=i;check.checked=false;draw();});
    check.onchange=()=>check.checked?say('Time confirmed. You can reserve the demo spot.'):draw();
    reserve.onclick=()=>{
      if(!check.checked){say('Please confirm you can attend the selected time.');check.focus();return;}
      booked=!booked;if(!booked)check.checked=false;draw();
    };
    draw();
  };
})();
