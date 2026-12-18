'use strict';

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navlinks');
const links = [...navigation.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(visible) {
  menu.setAttribute('aria-expanded', String(visible));
  navigation.classList.toggle('open', visible);
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('#navbar')) setMenu(false);
});

let active = -1;
function markSection() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < 130 || atBottom) index = i;
  });
  if (index === active) return;
  links.forEach(link => link.removeAttribute('aria-current'));
  links[index].setAttribute('aria-current', 'location');
  active = index;
}
window.addEventListener('scroll', markSection, {passive: true});
window.addEventListener('resize', markSection);
markSection();

const filters = document.querySelectorAll('[data-filter]');
const grid = document.querySelector('.projects-grid');
const cards = grid.querySelectorAll('article');
const count = document.querySelector('#result-count');
filters.forEach(button => button.addEventListener('click', () => {
  const selected = button.dataset.filter;
  filters.forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
  grid.classList.toggle('filtered', selected !== 'all');
  let total = 0;
  cards.forEach(card => {
    card.hidden = selected !== 'all' && card.dataset.category !== selected;
    if (!card.hidden) total++;
    else card.querySelector('details').open = false;
  });
  count.textContent = total + (total === 1 ? ' project' : ' projects');
  markSection();
}));

const form = document.querySelector('#contact-form');
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get('name').trim();
  const body = data.get('message').trim() + '\r\n\r\n' + name + '\r\n' + data.get('email').trim();
  window.location.href = form.action + '?subject=' + encodeURIComponent('Portfolio enquiry from ' + name)
    + '&body=' + encodeURIComponent(body);
});
document.querySelector('#year').textContent = new Date().getFullYear();

// Keep the network motif local and static when reduced motion is preferred.
const canvas = document.querySelector('#stars');
const ctx = canvas.getContext('2d');
if (ctx) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let points = [], width, height, visible = true, frame = 0, last = 0;
  function paint(time) {
    ctx.clearRect(0, 0, width, height);
    const t = motion.matches ? 0 : time / 7200;
    for (const point of points) {
      point.x = point.u * width + 13 * Math.sin(t + point.phase);
      point.y = point.v * height + 15 * Math.cos(t + point.phase);
    }
    points.forEach((p, i) => {
      for (let j = 0; j < i; j++) {
        const q = points[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d > 149) continue;
        ctx.strokeStyle = 'rgba(110, 164, 231,' + (.24 * (1 - d / 149)) + ')';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
      ctx.fillStyle = p.u > .6 ? '#99a7ff80' : '#55e4fc60';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, 2 * Math.PI);
      ctx.fill();
    });
  }
  function tick(now) {
    if (now - last >= 50) { paint(now); last = now; }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    paint(performance.now());
    if (!motion.matches) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    points = Array.from({length: Math.min(105, Math.ceil(width * height / 9900))}, () => ({
      u: Math.random(), v: Math.random(), phase: 6.28 * Math.random(), radius: .65 + Math.random() * 1.05
    }));
    sync();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}
