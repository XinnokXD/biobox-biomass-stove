import {grillMenu,currentDish,studioUrl} from './grill-menu.js';
import {initOpening} from './opening.js';
import { initHearth } from './hearth.js';
import { initNavigation, translate } from './i18n.js';

import { initJourney } from './journey.js';
import { initSection } from './section-view.js';

initNavigation('home');
initSection();
const journey = initJourney();

const hero = document.querySelector('.hero');
initHearth(hero);
initOpening();
const pointCard = document.getElementById('spot-card');
let currentPoint = null;
const heroFood=grillMenu('#hero-food');
const initialTop=new URLSearchParams(location.search).get('top');
let cooking=['grill','boil'].includes(initialTop)?initialTop:'open';
if(cooking!=='open')journey.select(cooking);
const lid = hero.querySelector('.point-lid');
const modes = hero.querySelectorAll('[data-top]');
const dock=hero.querySelector('.modes');
const lens=dock.querySelector('.mode-lens');
function placeLens() {
  const selected=dock.querySelector('[aria-pressed=true]');
  lens.style.setProperty('--lens-x',selected.offsetLeft+'px');
  lens.style.setProperty('--lens-y',selected.offsetTop+'px');
  lens.style.width=selected.offsetWidth+'px';
  lens.style.height=selected.offsetHeight+'px';
}
new ResizeObserver(placeLens).observe(dock);
const [firstLine, secondLine] = hero.querySelectorAll('.intro span');

function selectMode(mode) {
  cooking = mode;
  journey.select(mode);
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
  const image = hero.querySelector('.landscape');
  const active = cooking;
  hero.dataset.cooking = active;
  const dish=currentDish();
  hero.dataset.dish=dish;
  heroFood(active==='grill');
  const subject=active==='grill'&&dish!=='corn'?dish:active;
  image.dataset.alt = active === 'open' ? 'forest_alt' : subject + '_alt';
  modes.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.top === active));
  placeLens();
  lid.dataset.spot = active === 'open' ? 'lid' : active;
  lid.dataset.label = 'part_' + lid.dataset.spot + '_name';
  lid.setAttribute('aria-label', translate(lid.dataset.label));
  firstLine.textContent = translate(active === 'open' ? 'home_lead' : subject + '_lead');
  secondLine.textContent = translate(active === 'open' ? 'home_lead_end' : active + '_end');

  document.querySelector('[data-key="exploded"]').href=studioUrl(active);
  document.querySelector('.present-btn').href='./exploded.html?present=1'+(active==='grill'?'&food='+dish:'');
  const detail=hero.querySelector('.film-link');
  detail.href=active==='boil'?studioUrl(active):active==='grill'
    ?'./inside.html?scene=5&top=grill&food='+dish:'./inside.html';
  detail.querySelector('b').textContent=active==='boil'?'BIOBOX 3D':'Inside the Fire';
  const label=detail.querySelector('span');
  label.dataset.i18n=active==='open'?'film_link':'inspect_'+active;
  label.textContent=translate(label.dataset.i18n);
  image.alt = translate(image.dataset.alt);
  if (currentPoint) showPoint(currentPoint);
}
document.getElementById('journey').addEventListener('biobox:tool',event=>{
  cooking=event.detail;
  showPoint(null);
  updateView();
});
window.addEventListener('biobox:langchange', updateView);
window.addEventListener('biobox:food',()=>{
  cooking='grill';
  showPoint(null);
  updateView();
});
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
