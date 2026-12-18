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
