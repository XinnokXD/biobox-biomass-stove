import { initNavigation, translate } from './i18n.js';

initNavigation('home');

const hero = document.querySelector('.hero');
const toggle = document.getElementById('xray');
const pointCard = document.getElementById('spot-card');
const wall = hero.querySelector('.point-wall');
let currentPoint = null;
let cooking = 'open';
const lid = hero.querySelector('.point-lid');
const modes = hero.querySelectorAll('[data-top]');
const [firstLine, secondLine] = hero.querySelectorAll('.intro span');

function selectMode(mode) {
  cooking = mode;
  toggle.setAttribute('aria-pressed', 'false');
  showPoint(null);
  updateView();
  if (matchMedia('(max-width:740px)').matches && window.scrollY > 45) {
    hero.scrollIntoView({block:'start'});
  }
}
modes.forEach(button => button.onclick = () => selectMode(button.dataset.top));

function showPoint(point) {
  currentPoint?.setAttribute('aria-expanded', 'false');
  currentPoint = point;
  pointCard.hidden = !point;
  if (!point) return;
  const part = 'part_' + point.dataset.spot;
  point.setAttribute('aria-expanded', 'true');
  pointCard.querySelector('h3').textContent = translate(part + '_name');
  pointCard.querySelector('strong').textContent = translate(part + '_dim');
  pointCard.querySelector('p').textContent = translate(part + '_desc');
  pointCard.dataset.part = point.dataset.spot;
}

function updateView() {
  const on = toggle.getAttribute('aria-pressed') === 'true';
  hero.classList.toggle('show-core', on);
  const image = hero.querySelector('.landscape');
  const active = on ? 'open' : cooking;
  hero.dataset.cooking = active;
  image.dataset.alt = on ? 'forest_x_alt' : active === 'open' ? 'forest_alt' : active + '_alt';
  modes.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.top === active));
  lid.dataset.spot = active === 'open' ? 'lid' : active;
  lid.dataset.label = 'part_' + lid.dataset.spot + '_name';
  lid.setAttribute('aria-label', translate(lid.dataset.label));
  firstLine.textContent = translate(active === 'open' ? 'home_lead' : active + '_lead');
  secondLine.textContent = translate(active === 'open' ? 'home_lead_end' : active + '_end');
  document.getElementById('open-studio').href = './exploded.html?' + (on ? 'view=cutaway' : 'top=' + active);
  image.alt = translate(image.dataset.alt);
  toggle.querySelector('[data-i18n]').textContent = translate(on ? 'see_outside' : 'see_inside');
  wall.dataset.spot = on ? 'inner' : 'outer';
  wall.dataset.label = 'part_' + wall.dataset.spot + '_name';
  wall.setAttribute('aria-label', translate(wall.dataset.label));
  if (currentPoint) showPoint(currentPoint);
}
toggle.addEventListener('click', () => {
  showPoint(null);
  toggle.setAttribute('aria-pressed', toggle.getAttribute('aria-pressed') !== 'true');
  updateView();
  if (matchMedia('(max-width: 740px)').matches && hero.getBoundingClientRect().top < -60) {
    hero.scrollIntoView({block:'start'});
  }
});
window.addEventListener('biobox:langchange', updateView);
updateView();
document.addEventListener('click', e => {
  const point = e.target.closest('.point');
  if (point) showPoint(currentPoint === point ? null : point);
  else if (e.target.closest('.spot-close') || !pointCard.contains(e.target)) showPoint(null);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && currentPoint) {
    currentPoint.focus();
    showPoint(null);
  }
});

// Anchor the ember trails to the fire, even as the image changes size.
const sparks = document.querySelector('.sparks');
for (let i = 0; i < 6; i++) {
  const spark = document.createElement('i');
  spark.style.cssText = `left:${Math.random()*85}%;--drift:${Math.random()*100-45}px;animation-duration:${1.9+Math.random()*3.1}s;animation-delay:${-Math.random()*5}s`;
  sparks.append(spark);
}
const comparison = document.querySelector('.comparison');
const slider = document.getElementById('cut-slider');
slider.addEventListener('input', () => comparison.style.setProperty('--reveal', slider.value + '%'));
const drawing = document.getElementById('blueprint');
document.querySelector('.drawing').onclick = () => drawing.showModal();
drawing.querySelector('button').onclick = () => drawing.close();
drawing.onclick = e => {
  if (e.target === drawing) drawing.close();
  if (e.target.tagName === 'IMG') e.target.classList.toggle('zoomed');
};
drawing.onclose = () => drawing.querySelector('img').classList.remove('zoomed');

// Time represents a stage in a qualitative burn, not a measured duration.
const stage = document.getElementById('burn-stage');
const play = document.getElementById('play-burn');
const figure = document.querySelector('.simulation');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;
let progress = +stage.value;
function renderStage(value) {
  progress = value;
  stage.value = value;
  const y = 158 + value * 1.73;
  document.getElementById('char-bed').setAttribute('height',y - 153);
  document.getElementById('front').setAttribute('transform','translate(0,' + y + ')');
  for (const [id,x] of [['gas-a',219],['gas-b',261]]) {
    const path = 'M' + x + ' ' + (y - 5) + ' Q' + (x+14) + ' ' + (y+118)/2 + ' ' + x + ' 118';
    document.getElementById(id).setAttribute('d',path);
  }
}
function playing(on) {
  cancelAnimationFrame(frame);
  frame = 0;
  figure.classList.toggle('running',on);
  play.dataset.label = on ? 'pause' : 'play';
  play.setAttribute('aria-label',translate(play.dataset.label));
  play.querySelector('path').setAttribute('d',on?'M5 3h5v18H5ZM14 3h5v18h-5Z':'M6 3 21 12 6 21Z');
  if (!on) return;
  const start = performance.now() - (progress>=99.9?0:progress)*130;
  function animate(time) {
    renderStage(Math.min(100,Math.max(0,(time-start)/130)));
    if (progress<100) frame=requestAnimationFrame(animate);
    else playing(false);
  }
  frame=requestAnimationFrame(animate);
}
play.onclick = () => playing(!frame);
stage.oninput = () => {playing(false);renderStage(+stage.value)};
renderStage(progress);
let seen = false;
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) playing(false);
  else if (!seen && !motion.matches) {seen=true; playing(true)}
}, {threshold:.28}).observe(figure);
motion.addEventListener('change',()=>playing(false));
document.addEventListener('visibilitychange',()=>{if (document.hidden) playing(false)});
