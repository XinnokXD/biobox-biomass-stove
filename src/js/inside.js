import {grillMenu,currentDish} from './grill-menu.js';
import {getLang,setLang} from './i18n.js';
import {icon,renderIcons} from './icons.js';
import {copy} from './inside-copy.js';
import {FilmScene} from './inside-scene.js';
import {cuts,chapterAt,shotAt} from './inside-timeline.js';
import {palette} from './inside-art.js';

const $=q=>document.querySelector(q);
const seek=$('#seek'),play=$('#play'),notes=$('#notes'),air=$('#air'),burn=$('#burn');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const end=cuts.at(-1),lab={air:.75,burn:.45,part:0};
const menu=grillMenu('#film-food');
if(new URLSearchParams(location.search).get('top')==='grill')lab.part=4;
const stills=[7.8,18.6,27,39.8,44];
const titles=['Anatomy','Ignition','Invisible Flow','Inside the Fire','Experiment'];
const requested=Number(new URLSearchParams(location.search).get('scene'))-1;
let playing=!motion.matches&&!stills[requested];
let time=stills[requested]??(motion.matches?stills[0]:0);
let clock=time,prev=0,raf=0,dirty=true,active,labels,scene,resume=false;
renderIcons();
const buttons=(target,n,fn)=>Array.from({length:n},(_,i)=>{
  const b=document.createElement('button');b.onclick=()=>fn(i);$(target).append(b);return b;
});
const tabs=buttons('#chapters',5,i=>go(i));
const parts=buttons('#parts',5,i=>{lab.part=i;refresh()});
const name=(el,text)=>{el.title=text;el.setAttribute('aria-label',text)};
const percent=el=>el.style.setProperty('--pct',(el.value-el.min)/(el.max-el.min)*100+'%');
function controls(){
  play.innerHTML=icon(playing?'stop':time>=end?'reload':'start');
  name(play,playing?labels.pause:time>=end?labels.replay:labels.play);
  $('#prev').disabled=active===0;$('#next').disabled=active===4;
  name($('#full'),document.fullscreenElement?labels.restore:labels.full);
}
function levels(){
  lab.air=air.value/100;lab.burn=burn.value/100;
  const phase=labels.stages[lab.burn<.33?0:lab.burn<.67?1:2];
  $('output[for=air]').textContent=air.value+'%';
  $('output[for=burn]').textContent=phase;burn.setAttribute('aria-valuetext',phase);
  percent(air);percent(burn);repaint();
}
function refresh(){
  active=chapterAt(time);
  $('#index').textContent='0'+(active+1)+' / 05';
  $('#name').textContent=titles[active];
  $('h1').textContent=labels.titles[active];
  $('#detail').textContent=active===4?labels.descriptions[lab.part]:labels.captions[active];
  $('#key').hidden=active!==2;$('#lab').hidden=$('#motion-hint').hidden=active!==4;
  $('#reset-camera').hidden=active!==4;
  lab.food=currentDish();
  menu(active===4&&lab.part===4);
  $('#lab').querySelectorAll('label').forEach(el=>el.hidden=lab.part===3||([1,4].includes(lab.part)&&el.htmlFor==='burn'));
  tabs.forEach((b,i)=>i===active?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  parts.forEach((b,i)=>b.setAttribute('aria-pressed',i===lab.part));
  $('#model').setAttribute('aria-label',labels.titles[active]+' — '+$('#detail').textContent);
  controls();levels();
}
function language(){
  labels=copy[getLang()];
  document.documentElement.lang=getLang();
  $('#current-lang').textContent=getLang().toUpperCase();
  for(const el of document.querySelectorAll('[data-text]'))el.textContent=labels[el.dataset.text];
  tabs.forEach((b,i)=>{
    b.innerHTML=icon(['layers','flame','wind','sticks','cube'][i])+'<span>'+labels.names[i]+'</span>';
    name(b,(i+1)+' · '+labels.titles[i]);
  });
  parts.forEach((b,i)=>b.textContent=labels.parts[i]);
  $('#key').innerHTML=labels.key.map((s,i)=>'<span style="--swatch:'+palette[i]+'">'+s+'</span>').join('');
  for(const id of ['prev','next','seek','exit','lang'])name($('#'+id),labels[id]);
  name($('#reset-camera'),labels.reset);name($('#info'),labels.notes);name($('#notes button'),labels.close);
  name($('#chapters'),labels.chapter);name($('#parts'),labels.partsTitle);
  refresh();
}
function repaint(){dirty=true;wake()}
function wake(){
  if(!raf&&!document.hidden&&!notes.open)raf=requestAnimationFrame(draw);
}
function draw(now){
  raf=0;
  if(document.hidden||notes.open)return;
  const moving=playing||(time===end&&!motion.matches&&lab.part!==3);
  if(!dirty&&moving&&prev&&now-prev<30){wake();return}
  const dt=prev?Math.min(.12,(now-prev)/1000):0;prev=now;
  if(playing){
    time=Math.min(end,time+dt);clock=time;
    if(time===end)playing=false;
    if(chapterAt(time)!==active)refresh();
  }else if(moving)clock+=dt;
  seek.value=time;percent(seek);
  const position='00:'+String(Math.floor(time)).padStart(2,'0');
  $('#counter').textContent=position;seek.setAttribute('aria-valuetext',position+' · '+labels.names[active]);
  dirty=false;
  scene.draw(shotAt(time,lab),clock,now,moving,labels);
  if(moving)wake();else prev=0;
}
function go(i){
  if(i<0||i>4)return;
  time=clock=playing?cuts[i]:stills[i];
  if(i===4)playing=false;
  prev=0;refresh();
}
function toggle(){
  if(time===end){time=clock=0;playing=true}
  else playing=!playing;
  prev=0;refresh();
}
seek.oninput=()=>{
  playing=false;time=clock=Number(seek.value);
  if(chapterAt(time)!==active)refresh();
  else {controls();repaint()}
};
$('#reset-camera').onclick=()=>{scene.reset();repaint()};
play.onclick=toggle;
$('#prev').onclick=()=>go(active-1);$('#next').onclick=()=>go(active+1);
air.oninput=burn.oninput=levels;
$('#lang').onclick=()=>{setLang(getLang()==='th'?'en':'th');language()};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('#full').hidden=true}
};
document.addEventListener('fullscreenchange',controls);
$('#info').onclick=()=>{
  resume=playing;playing=false;controls();notes.showModal();
};
notes.onclose=()=>{playing=resume;prev=0;controls();repaint()};
document.addEventListener('keydown',e=>{
  if(notes.open||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input'))return;
  if(e.key==='ArrowRight')go(active+1);
  else if(e.key==='ArrowLeft')go(active-1);
  else if(e.code==='Space'&&!e.target.closest('button,a'))toggle();
  else if(/^[1-5]$/.test(e.key))go(+e.key-1);
  else return;
  e.preventDefault();
});
if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1){
  $('#exit').onclick=e=>{e.preventDefault();history.back()};
}
document.addEventListener('visibilitychange',()=>{
  prev=0;scene.m.quality.pause();
  if(!document.hidden)repaint();
});
motion.addEventListener('change',()=>{if(motion.matches)playing=false;refresh()});
language();
scene=new FilmScene($('#model'),$('#overlay'),repaint);
document.fonts.ready.then(repaint);
window.addEventListener('pageshow',repaint);
window.addEventListener('biobox:food',refresh);
