'use strict';
// Four-way travel with unit costs. A* uses Manhattan distance; BFS uses a FIFO queue.
function findRoute(cols,rows,walls,start,goal,method){
  const cost=Array(cols*rows).fill(Infinity),previous=[],order=[],path=[],seen=new Set();
  const distance=n=>Math.abs(n%cols-goal%cols)+Math.abs(Math.floor(n/cols)-Math.floor(goal/cols));
  const open=[start];
  cost[start]=0;
  while(open.length){
    if(method==='a')open.sort((x,y)=>cost[x]+distance(x)-cost[y]-distance(y)||distance(x)-distance(y));
    const n=open.shift();
    if(seen.has(n))continue;
    seen.add(n);order.push(n);
    if(n===goal){
      for(let i=goal;i!==undefined;i=previous[i])path.unshift(i);
      break;
    }
    for(const next of [n+1,n+cols,n-1,n-cols]){
      if(next<0||next>=cols*rows||Math.abs(n%cols-next%cols)>1||walls.has(next))continue;
      if(cost[n]+1>=cost[next])continue;
      cost[next]=cost[n]+1;
      previous[next]=n;
      open.push(next);
    }
  }
  return {order,path};
}
(()=>{
  const board=document.getElementById('board'),C=21,R=13,start=C*6+1,goal=C*6+19;
  const walls=new Set(),cells=[];
  let timer,active='a',painting=null,lastIndex,focusIndex=start;
  const buttons=[...document.querySelectorAll('[data-algo]')];
  const status=document.getElementById('result'),play=document.getElementById('run');
  const prompt=play.innerHTML;
  function paint(i){
    const kind=i===start?'start':i===goal?'goal':walls.has(i)?'wall':'empty';
    cells[i].className=kind;
    cells[i].setAttribute('aria-label','Row '+(1+Math.floor(i/C))+', column '+(1+i%C)+', '+kind);
  }
  function reset(){
    clearInterval(timer);
    play.innerHTML=prompt;
    status.textContent='';
    cells.forEach((cell,i)=>paint(i));
    for(const id of ['av','as','bv','bs'])document.getElementById(id).textContent='—';
  }
  function run(animate=true){
    reset();
    const results={};
    for(const id of ['a','b']){
      const r=findRoute(C,R,walls,start,goal,id);
      document.getElementById(id+'v').textContent=r.order.length;
      document.getElementById(id+'s').textContent=r.path.length?r.path.length-1:'—';
      results[id]=r;
    }
    const route=results[active];
    const frames=[...route.order.map(n=>[n,'seen']),...route.path.map(n=>[n,'path'])];
    const batch=animate&&!document.documentElement.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.max(1,Math.ceil(frames.length/75)) : frames.length;
    const draw=()=>{
      for(const [n,style] of frames.splice(0,batch)){
        if(n!==start&&n!==goal)cells[n].className=style;
      }
      if(!frames.length){
        clearInterval(timer);
        status.textContent=route.path.length?(active==='a'?'A*':'Breadth-first')+' found a route in '+(route.path.length-1)+' steps.':'No route. Remove a wall to connect start and goal.';
        play.innerHTML=prompt;
      }
    };
    play.textContent='Restart';
    timer=setInterval(draw,22); draw();
  }
  function change(i,value) {
    if(i===start||i===goal||walls.has(i)===value)return;
    if(value)walls.add(i);else walls.delete(i);
    paint(i);
  }
  for(let i=0;i<C*R;i++){
    const b=document.createElement('button');
    b.type='button';b.dataset.i=i;b.tabIndex=i===start?0:-1;
    b.textContent=i===start?'S':i===goal?'G':'';
    cells.push(b);board.append(b);
    b.addEventListener('keydown',e=>{
      const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-C,ArrowDown:C}[e.key];
      if(!d)return;
      e.preventDefault();
      const next=i+d;
      if(!cells[next]||Math.abs(i%C-next%C)>1)return;
      cells[focusIndex].tabIndex=-1;cells[next].tabIndex=0;focusIndex=next;cells[next].focus({preventScroll:true});
    });
    b.addEventListener('click',e=>{if(e.detail===0){reset();change(i,!walls.has(i));}});
  }
  board.onpointerdown=e=>{
    if(e.button!==0||!e.target.matches('button'))return;
    reset();board.setPointerCapture(e.pointerId);
    const i=Number(e.target.dataset.i);
    painting=!walls.has(i);lastIndex=i;change(i,painting);
  };
  board.onpointermove=e=>{
    if(painting===null||!board.hasPointerCapture(e.pointerId))return;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if(!el||el.parentElement!==board)return;
    const i=Number(el.dataset.i);
    const dx=i%C-lastIndex%C,dy=Math.floor(i/C)-Math.floor(lastIndex/C),n=Math.max(Math.abs(dx),Math.abs(dy));
    for(let j=1;j<=n;j++)change(lastIndex+Math.round(dx*j/n)+C*Math.round(dy*j/n),painting);
    lastIndex=i;
  };
  board.onlostpointercapture=()=>{painting=null;};
  for(const b of buttons)b.onclick=()=>{
    active=b.dataset.algo;
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    run();
  };
  play.onclick=()=>run();
  document.getElementById('clear').onclick=()=>{walls.clear();reset();};
  document.getElementById('new').onclick=()=>{
    let tries=0;
    do{
      walls.clear();
      for(let i=0;i<C*R;i++)if(i!==start&&i!==goal&&Math.random()<.29)walls.add(i);
    }while(!findRoute(C,R,walls,start,goal,'b').path.length&&++tries<80);
    if(tries===80)walls.clear();
    reset();
  };
  for(const [x,lo,hi] of [[4,0,8],[8,5,12],[12,0,7],[16,6,12]])for(let y=lo;y<=hi;y++)walls.add(y*C+x);
  for(const [x,y] of [[2,2],[3,2],[5,5],[6,5],[9,9],[10,9],[11,3],[14,1],[15,1],[17,8],[18,8],[18,4],[2,11]])walls.add(y*C+x);
  run(false);
})();
