import {grillMenu,currentDish,dishes,chooseDish} from './grill-menu.js';
import { readEstimate, budget, money } from './budget.js';
import { initNavigation, getLang, setLang, translate as t } from './i18n.js';
import { icon } from './icons.js';
import { StoveScene } from './stove-scene.js';
import { ShowFinish } from './show-finish.js';

initNavigation('exploded');
const $=s=>document.querySelector(s);
const root=$('#present-hud'),canvas=$('#show-stove'),play=$('#show-play'),full=$('#show-full');
const wipe=$('#show-wipe'),reveal=$('#show-xray'),inlet=$('#show-inlet'),measures=$('#show-measures');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const steps=['leaf','layers','wind','flame','rack'].map((symbol,i)=>{
  const b=document.createElement('button');
  b.innerHTML=icon(symbol)+'<span></span><i></i>';
  b.onclick=()=>jump(i);
  $('#show-steps').append(b);
  return b;
});
const picks=Array.from(root.querySelectorAll('[data-accessory]'));
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,u)=>a+(b-a)*u;
// The camera and the parts share a single continuous timeline. Heights are cm.
const poses=[
  {angle:.48,elevation:.347,split:0,lift:0,open:0,flow:0,fire:1,fuel:1,installed:0,frame:48},
  {angle:.36,elevation:.174,split:1,lift:1,open:0,flow:0,fire:0,fuel:0,installed:0,frame:79},
  {angle:-.12,elevation:.195,split:0,lift:0,open:1,flow:1,fire:1,fuel:1,installed:0,frame:48},
  {angle:.18,elevation:.235,split:0,lift:0,open:1,flow:0,fire:1,fuel:1,installed:0,frame:50},
  {angle:.49,elevation:.37,split:0,lift:0,open:0,flow:0,fire:1,fuel:1,installed:1,frame:46}
];
const durations=[8300,9900,12200,11800,12800];
let scene,finish,studio,raf=0,origin,pose,previous,slide=0,studioScroll=0;
let elapsed=0,shotTime=0,clock=0,last=0,playing=false,ended=false;
let tool='grill',oldTool='grill',swap=1,air=.75,drag=null,turn=0,tilt=0;
let wipeTouched=false,manualTool=false,transitionTime=0,initial=true;
let food=currentDish();
const menu=grillMenu('#show-food',next=>{
  food=next;chooseDish(food);accessory('grill');
});
const label=(el,key)=>{el.title=t(key);el.setAttribute('aria-label',t(key))};
function playback(){
  label(play,playing?'ps_pause':ended?'ps_again':'ps_play');
  play.innerHTML=icon(playing?'stop':ended?'reload':'start');
  play.setAttribute('aria-pressed',playing);
  root.classList.toggle('is-playing',playing);
}
function pause(){
  if(playing){playing=false;playback()}
}
function accessory(next,manual=true){
  if(manual){pause();manualTool=true}
  if(tool!==next){
    oldTool=swap<.47?oldTool:tool;
    tool=next;
    swap=motion.matches||oldTool===tool?1:0;
  }
  menu(slide===4&&tool==='grill'&&!question,food);
  for(const p of picks)p.setAttribute('aria-pressed',p.dataset.accessory===tool);
  wake();
}
function airLabel(){
  $('.show-air output').textContent=inlet.value+'%';
  inlet.style.setProperty('--air',(inlet.value-10)/.9+'%');
}
// Keep the presenter's place, including partially revealed and rotated views.
const questions=$('#questions');
const answers={holes:[2,'why_holes'],top:[3,'why_top'],cost:[1,'how_much'],local:[4,'community_who']};
let bookmark,question,continueOnClose=false;
function ask(){
  if(questions.open)return;
  continueOnClose=playing;
  pause();
  questions.showModal();
}
function resume(){
  const back=bookmark;
  if(!back)return;
  question=null;bookmark=null;
  jump(back.slide);
  ({elapsed,playing,ended,turn,tilt,air,tool,oldTool,food,swap,manualTool,wipeTouched,shotTime,previous,transitionTime,initial}=back);
  inlet.value=back.inlet;reveal.value=back.reveal;
  last=0;refresh();render();wake();
  $('#ask').focus({preventScroll:true});
}
function answer(key){
  bookmark??={slide,elapsed,playing:continueOnClose,ended,turn,tilt,air,tool,oldTool,food,swap,manualTool,
    wipeTouched,shotTime,previous,transitionTime,initial,inlet:inlet.value,reveal:reveal.value};
  continueOnClose=false;
  questions.close();
  question=key;
  jump(answers[key][0],true);
  if(key==='holes'){wipeTouched=true;reveal.value='100'}
  $('#qa-back').focus({preventScroll:true});
}
function answerText(){
  const estimate=readEstimate(),cost=budget(estimate);
  const data={unit:money(cost.unit),wages:money(cost.wages),labor:money(estimate.input[3]),count:estimate.count};
  return t('qa_'+question).replace(/\{(\w+)\}/g,(_,key)=>data[key]);
}
$('#ask').onclick=ask;
$('#qa-actions button').onclick=ask;
$('#qa-back').onclick=resume;
questions.querySelector('button').onclick=()=>questions.close();
questions.addEventListener('close',()=>{
  if(continueOnClose&&!root.hidden){playing=true;playback();wake()}
  continueOnClose=false;
});
for(const b of questions.querySelectorAll('[data-question]'))b.onclick=()=>answer(b.dataset.question);
function refresh(){
  root.dataset.slide=slide;
  root.classList.toggle('answering',!!question);
  $('#qa-actions').hidden=!question;
  const key='ps'+(slide+1);
  $('#show-number').textContent='0'+(slide+1)+' / 05';
  $('#show-chapter').textContent=question?t('ask'):t(key+'_k');
  $('#present-title').textContent=t(question?answers[question][1]:key+'_t');
  $('#present-desc').textContent=question?answerText():t(key+'_d');
  $('#show-lang').textContent=getLang().toUpperCase();
  $('#show-lang').title=getLang()==='th'?'English':'ภาษาไทย';
  steps.forEach((b,i)=>{
    b.setAttribute('aria-label',(i+1)+' · '+t('ps'+(i+1)+'_t'));
    b.title=t('ps'+(i+1)+'_t');
    b.querySelector('span').textContent=t('ps_tabs')[i];
    b.setAttribute('aria-current',i===slide?'step':'false');
  });
  for(const el of root.querySelectorAll('[data-detail]'))el.hidden=!!question||Number(el.dataset.detail)!==slide;
  $('#present-prev').disabled=slide===0;
  label($('#present-next'),slide===4?'ps_toStart':'next');
  $('#present-next').innerHTML=icon(slide===4?'reload':'down');
  measures.hidden=slide!==1;
  wipe.hidden=slide!==2;
  playback();airLabel();fullscreenLabel();
  accessory(tool,false);
}
function resetAir(){
  inlet.value=inlet.defaultValue;
  air=Number(inlet.value)/100;
}
function jump(next,auto=false){
  if(!auto){question=null;bookmark=null;pause()}
  previous={...pose,angle:pose.angle+turn,elevation:pose.elevation+tilt};
  turn=tilt=0;drag=null;
  slide=Math.max(0,next)%5;
  ended=false;elapsed=shotTime=0;initial=false;wipeTouched=false;
  transitionTime=motion.matches?0:1.42;
  if(slide===0)resetAir();
  if(slide===4){tool=oldTool='grill';food=currentDish();manualTool=false;swap=1}
  if(slide===2)reveal.value='84';
  refresh();
  if(!motion.matches){
    $('.show-text').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
  }
  wake();
}
function samplePose(){
  const next=poses[slide],from=previous;
  const f=transitionTime?clamp(shotTime/transitionTime):1;
  const result={};
  for(const key of Object.keys(next)){
    let u=ease(f);
    if(!initial){
      if(key==='lift')u=next.split?ease(f/.82):ease((f-.19)/.81);
      if(key==='split')u=next.split?ease((f-.23)/.77):ease(f/.78);
      if(key==='fuel'||key==='fire')u=next.split?ease(f/.23):from.split?ease((f-.73)/.27):u;
      if(key==='open'||key==='flow')u=next.open?ease((f-.4)/.6):ease(f/.56);
      if(key==='installed')u=next.installed?ease((f-.41)/.59):ease(f/.51);
    }else if(key==='fire')u=ease((f-.32)/.59);
    result[key]=mix(from[key],next[key],u);
  }
  // A push-in settles into a still composition that the presenter can orbit.
  if(question==='holes')result.angle=mix(from.angle,0,ease(f));
  if(question==='top')result.elevation=mix(from.elevation,.39,ease(f));
  if(!motion.matches){
    result.angle+=(slide===2 ? .045 : .115)*ease((shotTime-transitionTime)/5);
  }
  return result;
}
function render(){
  if(!scene.w||!scene.h)return;
  pose=samplePose();
  const {w,h}=scene;
  const angleLimit=pose.open>.1 ? .58 : slide===1 ? .84 : Math.PI;
  const angle=Math.max(-angleLimit,Math.min(angleLimit,pose.angle+turn));
  const elevation=Math.max(.12,Math.min(slide===1 ? .28 : .57,pose.elevation+tilt));
  const fit=tool==='boil'?ease(swap/.48):oldTool==='boil'?1-ease((swap-.5)/.5):0;
  const clear=16.7*Math.tan(elevation);
  const height=Math.max(pose.frame+12*fit*pose.installed,35+41*pose.lift+clear,34+31.5*pose.split+clear);
  const head=height*Math.cos(elevation)+1.6;
  const floor=19.3*Math.sin(elevation)+2.8;
  const scale=Math.min(w/(41+27*pose.split),h/(head+floor));
  const origin=h*.5+(head-floor)*scale*.5;
  const settle=motion.matches?1:ease((shotTime-transitionTime*.64)/.66);
  const burn=slide===3?(motion.matches?1:ease((shotTime-.7)/5)):.12;
  const shot={...pose,scale,angle,elevation,origin,finish,burn,notes:slide===1,noteAlpha:settle};
  scene.food=food;
  const draw=frame=>scene.draw(4,clock,air,tool,oldTool,swap,0,frame);
  draw(shot);
  if(slide===1)measures.style.opacity=settle;
  if(slide===2){
    // Reproject the intact stove into one side of a movable cut plane.
    // Both passes use the same clock, camera and light.
    const span=(24*(Math.cos(angle)+Math.abs(Math.sin(angle)))+1)*scale;
    const x0=(w-span)*.5;
    const ratio=wipeTouched?1-reveal.value/100:mix(.82,.16,settle);
    const x=x0+span*ratio;
    if(!wipeTouched)reveal.value=Math.round(100*(1-ratio));
    if(ratio>0){
      scene.c.save();scene.c.beginPath();scene.c.rect(0,0,x,h);scene.c.clip();
      draw({...shot,open:0,flow:0,reuseFire:true});
      scene.c.restore();
    }
    wipe.style.cssText='left:'+x0+'px;width:'+span+'px;top:'+(origin-scale*37.5)+'px;height:'+scale*40+'px;--cut:'+ratio*100+'%;opacity:'+settle;
    reveal.setAttribute('aria-valuetext',t('ps_inside')+' '+reveal.value+'%');
  }
  const fraction=ended?1:elapsed/durations[slide];
  steps[slide].style.setProperty('--played',fraction*100+'%');
}
function frame(now){
  raf=0;
  if(root.hidden||document.hidden)return;
  if(last&&now-last<30){wake();return}
  // The cutaway paints two layers during a single display frame.
  if(!last||motion.matches)scene.quality.pause();
  if(!motion.matches)scene.adapt(now);
  const delta=last?Math.min(now-last,110):0;last=now;
  if(playing){
    elapsed+=delta;
    if(slide===4&&!manualTool&&tool==='grill'){
      const step=elapsed<3100?0:elapsed<5800?1:2;
      const next=dishes[(dishes.indexOf(currentDish())+step)%dishes.length];
      if(elapsed>8600)accessory('boil',false);
      else if(next!==food){food=next;menu(true,food)}
    }
    if(elapsed>=durations[slide]){
      if(slide===4){ended=true;pause()}
      else jump(slide+1,true);
    }
  }
  if(!motion.matches){
    shotTime+=delta/1000;clock+=delta/1000;
    swap=Math.min(1,swap+delta/880);
    air+=(inlet.value/100-air)*(1-Math.exp(-delta*.011));
  }else{swap=1;air=inlet.value/100}
  render();
  if(playing||(!motion.matches&&(slide!==1||shotTime<7)))wake();
  else last=0;
}
function wake(){
  if(!raf&&!document.hidden&&!root.hidden)raf=requestAnimationFrame(frame);
}
function resize(){
  if(root.hidden||!scene)return;
  scene.resize();wake();
}
function fullscreenLabel(){
  const on=!!(document.fullscreenElement||document.webkitFullscreenElement)||root.classList.contains('immersive');
  full.setAttribute('aria-pressed',on);label(full,on?'ps_unfull':'ps_full');
  full.innerHTML=on?'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/></svg>':icon('expand');
}
async function toggleFull(){
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(root.requestFullscreen||root.webkitRequestFullscreen)await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    else root.classList.toggle('immersive');
  }catch{root.classList.toggle('immersive')}
  fullscreenLabel();resize();
}
function openDeck(){
  if(!root.hidden)return;
  origin=document.activeElement;
  studioScroll=window.scrollY;
  document.body.classList.add('present-mode');
  root.hidden=false;
  if(!scene){scene=new StoveScene(canvas);finish=new ShowFinish()}
  initial=true;slide=0;playing=ended=false;turn=tilt=clock=shotTime=elapsed=last=0;
  transitionTime=motion.matches?0:2.05;
  previous={...poses[0],angle:1.07,elevation:.18,fire:0,frame:55};
  tool=oldTool='grill';swap=1;
  resetAir();
  pose={...poses[0]};
  refresh();resize();render();wake();
  if(!motion.matches)canvas.animate([{filter:'brightness(.2)',opacity:.1},{filter:'brightness(1)',opacity:1}],{duration:1040,easing:'ease-out'});
  play.focus({preventScroll:true});
}
async function showStudio(){
  question=null;bookmark=null;continueOnClose=false;
  if(raf)cancelAnimationFrame(raf);
  raf=0;drag=null;playing=false;
  if(document.fullscreenElement===root||document.webkitFullscreenElement===root)await toggleFull();
  root.classList.remove('immersive');
  root.hidden=true;
  document.body.classList.remove('present-mode');
  const link=new URL(location.href);
  if(link.searchParams.has('present')){
    link.searchParams.delete('present');
    history.replaceState(history.state,'',link);
  }
  studio??=import('./exploded.js');
  await studio;
  if(!root.hidden)return;
  window.dispatchEvent(new Event('resize'));
  if(origin){
    window.scrollTo({top:studioScroll,behavior:'instant'});
    (origin===document.body?$('.present-btn'):origin).focus({preventScroll:true});
  }
}
function next(){jump(slide+1)}
function prev(){if(slide>0)jump(slide-1)}
$('#btn-enter-present').onclick=openDeck;
$('.present-btn').onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();openDeck()}};
$('#btn-exit-present').onclick=showStudio;
$('#present-prev').onclick=prev;$('#present-next').onclick=next;
$('#show-lang').onclick=()=>setLang(getLang()==='th'?'en':'th');
full.onclick=toggleFull;
play.onclick=()=>{
  if(bookmark){bookmark.playing=true;resume();return}
  if(ended)jump(0);
  playing=!playing;playback();wake();
};
inlet.oninput=()=>{pause();airLabel();wake()};
reveal.oninput=()=>{pause();wipeTouched=true;wake()};
// Mobile browsers can suppress the first click after a swipe. Accept a
// stationary touch release as well. Selection is idempotent on a normal click.
for(const button of picks){
  let press;
  const choose=()=>accessory(button.dataset.accessory);
  button.onclick=choose;
  button.onpointerdown=e=>{
    if(e.isPrimary&&e.pointerType==='touch')press={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  button.onpointercancel=()=>{press=null};
  button.onpointerup=e=>{
    if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<12)choose();
    press=null;
  };
}
canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  pause();canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:turn,b:tilt};
};
canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const view=slide===1 ? .84 : slide===2||slide===3 ? .58 : Math.PI;
  turn=Math.min(view-pose.angle,Math.max(-view-pose.angle,drag.a+(drag.x-e.clientX)*4.6/scene.w));
  tilt=drag.b+(e.clientY-drag.y)*1.55/scene.h;wake();
};
canvas.onlostpointercapture=()=>{drag=null;wake()};
canvas.ondblclick=()=>{turn=tilt=0;wake()};
let swipe;
$('.show-story').onpointerdown=e=>{if(!e.target.closest('button,input,label'))swipe=[e.clientX,e.clientY]};
$('.show-story').onpointerup=e=>{
  if(!swipe)return;
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
  if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.6))dx<0?next():prev();
};
$('.show-story').onpointercancel=()=>{swipe=null};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  if(questions.open)return;
  if(e.key==='Escape'&&!root.hidden){if(question)resume();else showStudio();return}
  if(e.key.toLowerCase()==='q'&&!root.hidden){ask();return}
  if(e.target.matches('input,select,textarea'))return;
  const key=e.key.toLowerCase();
  if(key==='p'){root.hidden?openDeck():showStudio();return}
  if(root.hidden)return;
  if(key==='f')toggleFull();
  else if(key==='arrowright'||key==='pagedown')next();
  else if(key==='arrowleft'||key==='pageup')prev();
  else if(key==='home')jump(0);
  else if(key==='end')jump(4);
  else if(key===' '&&!e.target.closest('button'))play.click();
  else if(key==='arrowup'||key==='arrowdown'){turn+=key==='arrowup' ? .18 : -.18;wake()}
  else return;
  e.preventDefault();
});
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()});
for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,()=>{fullscreenLabel();resize()});
motion.addEventListener('change',()=>{transitionTime=0;wake()});
window.addEventListener('biobox:langchange',()=>{if(!root.hidden){refresh();wake()}});
if(new URLSearchParams(location.search).get('present')==='1')openDeck();
else showStudio();
