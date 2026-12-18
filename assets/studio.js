'use strict';
const one = selector => document.querySelector(selector);
const many = selector => [...document.querySelectorAll(selector)];
const toggle = one('#theme');
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark',dark);
  toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  one('meta[name=theme-color]').content = dark ? '#090b0a' : '#f9f9f7';
}
try { applyTheme(localStorage.getItem('mj-playground-theme') !== 'light'); } catch { applyTheme(true); }
toggle.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  applyTheme(dark);
  try { localStorage.setItem('mj-playground-theme',dark ? 'dark' : 'light'); } catch {}
};
const nav = one('#links');
const menu = one('#menu');
function setMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e => {if(!menu.contains(e.target)) setMenu(false);});
document.addEventListener('focusin',e => {if(!e.target.closest('nav')) setMenu(false);});
const navLinks = many('#links a');
const navSections = [...navLinks.map(link=>one(link.hash)),one('#contact')];
function markCurrent() {
  const scroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  document.documentElement.style.setProperty('--read',Math.min(1,Math.max(0,window.scrollY/scroll)));
  let current = null;
  for(const section of navSections) {
    if(section.getBoundingClientRect().top < 138) current = section;
  }
  navLinks.forEach((a,i) => {
    if (current === navSections[i]) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',markCurrent,{passive:true});
markCurrent();
const cards=many('.project'), search=one('input[type=search]'), filters=many('[data-filter]');
const matches=cards.map(card=>(card.textContent+' '+card.id).toLowerCase().replace(/\s+/g,' '));
let group='all', selected=cards;
function filter(){
  const words=search.value.trim().toLowerCase().split(/\s+/);
  selected=cards.filter((card,i)=>{
    card.hidden=(group!=='all' && group!==card.dataset.category)||!words.every(term=>matches[i].includes(term));
    return !card.hidden;
  });
  filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===group)));
  one('#count').textContent=selected.length+' project'+(selected.length===1?'':'s');
  one('#empty').hidden=!!selected.length;
  one('#surprise').disabled=!selected.length;
  one('.collection').classList.toggle('filtered',selected.length!==cards.length);
  markCurrent();
}
for (const btn of filters) btn.onclick=()=>{group=btn.dataset.filter;filter();};
search.oninput=filter;
one('#empty button').onclick=()=>{search.value='';group='all';filter();search.focus();};
const dialog=one('#study');
let currentCard=0;
one('#layout').onclick=()=>{
  const list=one('.collection').classList.toggle('list');
  const title=list?'Switch to grid view':'Switch to list view';
  one('#layout').setAttribute('aria-label',title);
  one('#layout').title=title;
  one('#layout i').textContent=list?'\uf00a':'\uf03a';
};
one('#surprise').onclick=()=>{if(selected.length)showCard(Math.floor(Math.random()*selected.length));};
const demoPanel=one('#demo');
let restore=null;
function resetDemo(){
  if(restore)restore();
  restore=null;
  demoPanel.replaceChildren();
  demoPanel.className='';
}

function showCard(index) {
  currentCard=(index+selected.length)%selected.length;
  const card=selected[currentCard];
  resetDemo();
  demoPanel.style.setProperty('--tone',card.style.getPropertyValue('--hue'));
  if(experiments[card.id])restore=experiments[card.id](demoPanel);

  one('#study-name').textContent=card.querySelector('.focus').textContent;
  one('#project-date').textContent=[...card.querySelector('.spec').children].map(el=>el.textContent).join(' / ');
  const body=one('#study-body');
  body.replaceChildren(...[...card.querySelectorAll('.case-copy > :not(.focus)')].map(el=>el.cloneNode(true)));
  one('#prev').hidden=one('#next').hidden=selected.length===1;
  one('#share-project').hash=card.id;
  one('#share-project span').textContent='Copy link';
  if(cards.some(item=>location.hash==='#'+item.id))
    history.replaceState(null,'','#'+card.id);
  if(!dialog.open)dialog.showModal();
  else one('#close').focus({preventScroll:true});
  dialog.scrollTop=0;
}
cards.forEach(card=>card.querySelector('button').onclick=()=>showCard(selected.indexOf(card)));
one('#prev').onclick=()=>showCard(currentCard-1);
one('#next').onclick=()=>showCard(currentCard+1);
one('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  const outside=e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
  if(e.target.closest('.try')){
    resetDemo();
    dialog.close();
  }else if(outside) dialog.close();
});
// Each case study has a permanent, static-host-friendly link.
function openSharedProject(){
  const target=cards.find(card=>location.hash==='#'+card.id);
  if(!target){if(dialog.open)dialog.close();return;}
  if(target.hidden){group='all';search.value='';filter();}
  showCard(selected.indexOf(target));
}
window.addEventListener('hashchange',openSharedProject);
dialog.addEventListener('close',()=>{
  resetDemo();
  if(cards.some(card=>location.hash==='#'+card.id))history.replaceState(null,'','#projects');
});
openSharedProject();
one('#share-project').onclick=async e=>{
  e.preventDefault();
  const link=e.currentTarget,url=link.href;
  try{
    await navigator.clipboard.writeText(url);
    if(link.href===url)one('#share-project span').textContent='Copied!';
  }catch{
    window.prompt('Copy this project link',url);
  }
};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey) return;
  if(dialog.open) {
    if(e.target.closest?.('#demo'))return;
    if(e.key==='ArrowRight')showCard(currentCard+1);
    if(e.key==='ArrowLeft')showCard(currentCard-1);
    return;
  }
  if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus();}
  if(e.key==='/'&&!e.target.matches('input,textarea')){
    e.preventDefault();setMenu(false);one('#projects').scrollIntoView();search.focus({preventScroll:true});
  }
});
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Karachi'});
function timeNow(){many('.clock').forEach(el=>el.textContent=clock.format(new Date())+' PKT');}
timeNow();setInterval(timeNow,15000);
one('#year').textContent=new Date().getFullYear();
const form=one('#contact-form');
form.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(form),name=data.get('name').trim();
  const body=data.get('message').trim()+'\r\n\r\n'+name+'\r\n'+data.get('email').trim();
  location.href=form.action+'?subject='+encodeURIComponent('Portfolio enquiry from '+name)+'&body='+encodeURIComponent(body);
};
one('#copy').onclick=async()=>{
  const email=one('.reach a');
  try {await navigator.clipboard.writeText(email.textContent);one('#copy-note').textContent='Email address copied.';}
  catch {const range=document.createRange();range.selectNodeContents(email);getSelection().removeAllRanges();getSelection().addRange(range);one('#copy-note').textContent='Email selected. Use Copy to copy it.';}
};

// Open a related case study without changing the visitor’s gallery filters.
function showRelated(project){
  const previous=selected;
  selected=cards;
  dialog.addEventListener('close',()=>{selected=previous;},{once:true});
  showCard(cards.indexOf(project));
}
one('.bio a[href="#cofound"]').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  showRelated(one('#cofound'));
};
function relatedProject(id){
  const project=one('#'+id);
  const link=document.createElement('button');
  link.type='button';
  link.className='example-link';
  link.style.setProperty('--swatch',project.style.getPropertyValue('--hue'));
  link.textContent=project.querySelector('h3 button').firstChild.textContent;
  link.setAttribute('aria-haspopup','dialog');
  link.onclick=()=>showRelated(project);
  return link;
}

(()=>{
  const stack=one('#skills .stack');
  const groups=[...stack.children];
  const examples=[
    ['benchmarks','traffic','agricrop'],['wumpus','cpp','registration'],
    ['cofound','portfolio','fitness'],['campus','hospital','registration'],
    ['portfolio','benchmarks'],['traffic','cpp','registration']
  ];
  const glyphs=['\uf5dc','\uf121','\uf108','\uf1c0','\uf7d9','\uf542'];
  const menu=document.createElement('div'),panel=document.createElement('section');
  menu.className='skill-menu';
  menu.setAttribute('role','group');
  menu.setAttribute('aria-label','Skill categories');
  panel.className='skill-panel';panel.id='skill-panel';
  panel.setAttribute('aria-labelledby','skill-title');
  stack.replaceWith(menu,panel);
  const shell=document.createElement('div');
  shell.className='skill-browser';
  menu.before(shell);shell.append(menu,panel);
  // A connection is either a documented project tool or an explicitly labelled
  // practice example. Do not imply undocumented tools were used in a project.
  const connections=[
    ['agricrop|Build a matrix of rainfall and yield observations.', 'traffic agricrop|Group observations and compare alternative routes or crop yields.', 'agricrop|Fit a regression model and test how one observation changes the prediction.', 'benchmarks|Compare matrix workloads on different hardware.', 'benchmarks|Study the cost of running different network architectures.', 'benchmarks|Explore the work behind a compiled matrix product.', 'agricrop|Plot observations with a fitted trend line.', 'agricrop|Compare distributions and look for outliers.', 'traffic|Represent junctions as nodes and roads as edges.', 'traffic|Change a route and inspect the result in an interactive dashboard.'],
    ['traffic wumpus agricrop|Model decisions, explore a graph or test a statistical relationship.', 'registration|Coordinate threads competing for a shared seat.', 'cpp|Give two characters the same command and different movement rules.', 'portfolio fitness|Make a page respond to a slider or validate a booking.', 'cofound|Track proposals and decisions as agents hand a plan to the founder.', 'hospital|Query a schedule and keep bookings consistent.', 'breakout|Translate movement into coordinates and detect boundary collisions.'],
    ['portfolio fitness agricrop|Structure accessible controls and meaningful page content.', 'portfolio fitness agricrop|Adapt layouts and visual feedback to different screens.', 'cofound|Keep a founder’s decision and the agent interface in sync.', 'wumpus|Show the evidence behind an agent’s next move in a web interface.', 'cofound|Bring the startup workspace into a desktop application.', 'cofound|Render the animated virtual office and its agents.', 'cofound|Prototype the path from proposal to approval before implementation.'],
    ['hospital|Organize patient, booking and billing records in a relational database.', 'hospital|Implement checks and updates with stored procedures and triggers.', 'registration|Simulate competing requests with Linux threads.', 'wumpus|Practice packaging a Python web interface and its dependencies.', 'campus|Test redundant links and simulate network failures.', 'campus|Inspect TCP and UDP packets to understand network behavior.'],
    ['portfolio traffic|Track changes to code and review earlier revisions.', 'portfolio traffic wumpus|Explore source code and published project history.', 'benchmarks agricrop|Keep experiments, calculations and charts together.', 'portfolio cofound|Navigate interface code and debug interactions.'],
    ['traffic wumpus|Use a queue or a graph to organize possible moves.', 'traffic wumpus|Compare search strategies and the states they visit.', 'cpp|Switch character types while keeping the same movement command.', 'agricrop|Change a data point and inspect the correlation and fitted line.', 'campus|Cut a link and check how a backup path responds.', 'registration|Compare two competing threads with and without a mutex.']
  ];
  const palette=['#c1fa68','#8ec6ff','#ccb0ff','#6cebd6','#ffbd84','#ff9ea0'];
  const ray=(color,y)=>'<path d="M 0 75 C 40 75 44 '+y+' 100 '+y+'" stroke="'+color+'"/>';
  function choose(index){
    const name=groups[index].querySelector('h3').textContent;
    const names=groups[index].querySelector('p').textContent.split(', ');
    [...menu.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    panel.style.setProperty('--gem',palette[index]);
    panel.innerHTML='<div class="skill-entry"><h3 id="skill-title"></h3><ul aria-label="Explore individual skills"></ul><div class="signal-map"><div class="hub" aria-hidden="true"><i class="icon"></i></div><svg aria-hidden="true" viewBox="0 0 100 150" preserveAspectRatio="none"></svg><div class="examples"></div></div><div class="skill-caption" role="status"></div></div>';
    one('#skill-title').textContent=name;
    const graph=panel.querySelector('.signal-map'),wires=graph.querySelector('svg');
    const hub=graph.querySelector('.hub'),links=graph.querySelector('.examples');
    hub.firstElementChild.textContent=glyphs[index];
    const caption=panel.querySelector('.skill-caption');
    let active=-1;
    function trace(i){
      active=i;
      const [ids,description]=i===-1?[examples[index].join(' '),'Select a skill to see related demos. Choose a project to try it.']:connections[index][i].split('|');
      const projects=ids.split(' ');
      [...panel.querySelectorAll('li button')].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      links.replaceChildren(...projects.map(relatedProject));
      wires.innerHTML=[...links.children].map((b,k)=>{
        const y=75+(k-(projects.length-1)/2)*50;
        const line=ray(b.style.getPropertyValue('--swatch'),y);
        return '<g>'+line+line+'</g>';
      }).join('');
      caption.textContent=(i<0?'':names[i]+' · ')+description;
      graph.style.setProperty('--turn',((i+1)*36)+'deg');
    }
    for(const [i,skill] of names.entries()){
      const chip=document.createElement('li'),button=document.createElement('button');
      button.type='button';button.textContent=skill;
      button.onclick=()=>trace(active===i?-1:i);
      chip.style.setProperty('--delay',i*12+'ms');
      chip.append(button);panel.querySelector('ul').append(chip);
    }
    trace(-1);
  }
  groups.forEach((entry,i)=>{
    const button=document.createElement('button');
    button.type='button';button.setAttribute('aria-controls',panel.id);
    const icon=document.createElement('i');icon.className='icon';icon.setAttribute('aria-hidden','true');icon.textContent=glyphs[i];
    button.append(icon,entry.querySelector('h3').textContent);
    button.onclick=()=>choose(i);
    menu.append(button);
  });
  choose(0);
})();

(()=>{
  const heading=one('#certifications>div'), milestones=many('.timeline li');
  const types=['Campus','Competitions','Competitions','Competitions','Training','Training','Competitions','Campus'];
  const links={3:'agriculture',4:'agricrop',5:'campus'};
  const bar=document.createElement('div'),count=document.createElement('output');
  bar.className='journey-filter';
  bar.setAttribute('role','group');bar.setAttribute('aria-label','Filter milestones');
  count.className='milestone-count';
  count.setAttribute('aria-live','polite');
  heading.append(bar,count);
  for(const [index,id] of Object.entries(links)){
    const button=relatedProject(id);
    button.prepend(index==='3'?'Hackathon project · ':'Related demo · ');
    milestones[index].querySelector('div').append(button);
  }
  const labels=['External relations','Bug Buster · Round 2','Programming competition','Build with AI','Data science & ML','Networking','Speed programming','Security team'];
  const icons=['\uf2b5','\uf188','\uf121','\uf0eb','\uf201','\uf6ff','\uf135','\uf3ed'];
  const tones=['#c1fa68','#ffb595','#c8a3ff','#7cebdc','#8bbbff','#83e4ff','#ffca67','#fca8ce'];
  const focus=document.createElement('div');
  focus.className='journey-focus';
  focus.innerHTML='<div class="print-area"><div class="stamp"></div></div><div class="journey-controls"><button type="button" aria-label="Previous milestone">←</button><span aria-live="polite"></span><button type="button" aria-label="Next milestone">→</button></div>';
  const stamp=focus.querySelector('.stamp'),stage=focus.firstElementChild;
  const [prev,next]=focus.querySelectorAll('button');
  const small=matchMedia('(max-width: 900px)');
  let current=0,visible=[];
  const titles=milestones.map(li=>li.querySelector('h3').textContent);
  const dates=milestones.map(li=>li.firstElementChild.textContent);
  const subheads=milestones.map(li=>li.querySelector('p').textContent);
  const stops=milestones.map((li,i)=>{
    const title=li.querySelector('h3'),b=document.createElement('button');
    b.type='button';b.textContent=titles[i];
    b.className='milestone-link';title.replaceChildren(b);
    b.onclick=()=>pick(i,true);
    return b;
  });
  // Each milestone has a different set of loops, cut from the same engraving.
  function engraving(i){
    let paths='';
    const petals=[9,6,11,5,8,12,7,10][i];
    for(let j=0;j<23;j++){
      const t=j/22,rx=68+t*41,ry=44+t*9;
      paths+='<ellipse cx="0" cy="0" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(j*180/23+i*17)+')" opacity="'+(.27+t*.56)+'"/>';
    }
    for(let j=0;j<petals*3;j++){
      paths+='<ellipse cx="0" cy="-78" rx="'+(105/petals+3)+'" ry="43" transform="rotate('+(j*120/petals)+')" opacity=".68"/>';
    }
    return '<svg viewBox="-133 -133 266 266" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".82"><circle r="129" stroke-dasharray="1 5"/><g class="spin-print">'+paths+'</g><circle r="39" fill="#0d1310"/><circle r="34" opacity=".55"/></g></svg>';
  }
  function place(){
    if(small.matches)milestones[current].append(focus);
    else heading.append(focus);
  }
  function pick(i,move=false){
    current=i;
    stops.forEach((b,n)=>{
      b.setAttribute('aria-pressed',String(i===n));
      milestones[n].classList.toggle('picked',i===n);
    });
    const pos=visible.indexOf(i);
    focus.style.setProperty('--foil',tones[i]);
    stamp.innerHTML='<div class="edition"><span>'+types[i]+'</span><span>'+dates[i]+'</span></div><div class="seal">'+engraving(i)+'<i class="icon" aria-hidden="true">'+icons[i]+'</i></div><div class="milestone-name">'+labels[i]+'</div>';
    focus.querySelector('.journey-controls span').textContent=String(pos+1).padStart(2,'0')+' / '+String(visible.length).padStart(2,'0');
    focus.setAttribute('aria-label',titles[i]+' · '+subheads[i]);
    focus.setAttribute('role','group');
    place();
    if(move&&small.matches){
      const row=milestones[i],r=row.getBoundingClientRect();
      if(r.top<76||r.bottom>window.innerHeight)row.scrollIntoView({block:'start'});
    }
  }
  function turn(delta,control){
    pick(visible[(visible.indexOf(current)+delta+visible.length)%visible.length],true);
    if(control)control.focus({preventScroll:true});
  }
  prev.onclick=()=>turn(-1,prev);
  next.onclick=()=>turn(1,next);
  small.addEventListener?.('change',place);
  let startX=0,startY=0;
  stage.onpointerdown=e=>{startX=e.clientX;startY=e.clientY;stage.setPointerCapture(e.pointerId);};
  stage.onpointerup=e=>{
    if(!stage.hasPointerCapture(e.pointerId))return;
    const dx=e.clientX-startX;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.clientY-startY)*1.5)turn(dx<0?1:-1);
  };
  stage.onpointermove=e=>{
    if(e.pointerType!=='mouse'||document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    stamp.style.transform='perspective(800px) rotateY('+((x-.5)*11)+'deg) rotateX('+((.5-y)*10)+'deg)';
    stamp.style.setProperty('--glint',x*100+'%');
  };
  stage.onpointerleave=()=>{stamp.style.transform='';stamp.style.removeProperty('--glint');};
  function update(category){
    visible=[];
    for(const item of bar.children)item.setAttribute('aria-pressed',String(item.textContent===category));
    milestones.forEach((li,i)=>{
      li.hidden=category!=='All'&&types[i]!==category;
      if(!li.hidden)visible.push(i);
    });
    count.textContent=visible.length+' of '+milestones.length+' milestones';
    pick(visible.includes(current)?current:visible[0]);
    markCurrent();
  }
  for(const category of ['All','Campus','Competitions','Training']){
    const button=document.createElement('button');button.type='button';button.textContent=category;
    button.onclick=()=>update(category);
    bar.append(button);
  }
  update('All');
})();
