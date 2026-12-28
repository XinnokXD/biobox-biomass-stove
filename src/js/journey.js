import {grillMenu,currentDish,studioUrl} from './grill-menu.js';
import { icon } from './icons.js';
import { translate as t } from './i18n.js';
import { StoveScene } from './stove-scene.js';

const clamp=(n,max=1)=>Math.min(max,Math.max(0,n));
const smooth=x=>x*x*(3-2*x);

export function initJourney(){
  const root=document.querySelector('#journey');
  const pin=root.querySelector('.journey-pin');
  const canvas=root.querySelector('canvas');
  const scene=new StoveScene(canvas);
  const steps=[...root.querySelectorAll('[data-scene]')];
  const tools=[...root.querySelectorAll('[data-tool]')];
  const play=root.querySelector('#journey-play');
  const start=document.querySelector('#play-journey');
  const inlet=root.querySelector('#inlet');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const studio=root.querySelector('#open-studio');
  const menu=grillMenu('#tour-food');
  const script=root.querySelector('.journey-script');
  const top=()=>root.getBoundingClientRect().top+scrollY;
  const span=()=>root.offsetHeight-pin.offsetHeight;
  const duration=32000;
  let lastPaint=0, pinned=false, viewportWidth=innerWidth;
  // The browser can change its toolbar height during scroll. Only a real
  // width change should re-anchor an already pinned chapter.
  function maintainChapter(){
    if(viewportWidth===innerWidth)return;
    viewportWidth=innerWidth;
    if(!pinned || running || glide)return;
    setScroll(fractionAt(position));
  }
  window.addEventListener('resize',maintainChapter);
  let chapter=-1, position=0, selected='grill', oldPick='grill', pickAt=0;
  let visible=false, running=false, raf=0, lastTime=0, time=0, startingAt=0, glide=null, drag=null;
  let turn=0, velocity=0, airy=.75, airTarget=.75;
  const indexAt=p=>clamp((p-.035)/.875)*5;
  const fractionAt=i=>.035+.875*i/5;
  const setScroll=p=>window.scrollTo({top:Math.round(top()+span()*p),behavior:'instant'});
  for(const mark of root.querySelectorAll('[data-jump]')){
    mark.style.top='calc((100% - 100svh) * '+fractionAt(+mark.dataset.jump)+')';
  }
  function labelPlay(){
    const end=position>=4.998;
    play.innerHTML=icon(running?'stop':end?'reload':'start');
    play.dataset.label=running?'pause':end?'j_again':'play';
    play.setAttribute('aria-label',t(play.dataset.label));
    play.setAttribute('aria-pressed',running);
  }
  function inletText(){
    const n=+inlet.value;
    const text=t('j_gauge')+' '+n+'%';
    root.querySelector('#inlet-label').textContent=text;
    inlet.setAttribute('aria-valuetext',text);
    root.querySelector('#air-result').textContent=t(n<36?'j_low':n<80?'j_mid':'j_high');
    inlet.style.setProperty('--fill',((n-10)/.9)+'%');
  }
  function refresh(){
    root.dataset.chapter=chapter;
    root.querySelector('#chapter-number').textContent='0'+(chapter+1);
    root.querySelector('#journey-title').textContent=t('j_h'+chapter);
    const type=selected==='grill'&&currentDish()!=='corn'?currentDish():selected;
    root.querySelector('#journey-text').textContent=t(chapter===5?'j_'+(type==='open'?'fire':type):'j_d'+chapter);
    menu(selected==='grill');
    scene.food=currentDish();
    root.querySelector('#air-control').hidden=chapter!==4;
    root.querySelector('.stream-key').hidden=chapter!==4;
    root.querySelector('#tools-control').hidden=chapter!==5;
    root.querySelector('.scroll-tip').hidden=chapter>=4;
    for(const [i,btn] of steps.entries())btn.setAttribute('aria-pressed',chapter===i);
    for(const btn of tools)btn.setAttribute('aria-pressed',selected===btn.dataset.tool);
    root.style.setProperty('--chapter',chapter);
    root.style.setProperty('--tool',tools.findIndex(btn=>btn.dataset.tool===selected));
    studio.href=studioUrl(selected);
    inletText();
    labelPlay();
  }
  function select(mode){
    if(mode===selected)return;
    oldPick=selected;
    selected=mode;
    pickAt=performance.now();
    refresh();
    wake();
  }
  function pause(){
    glide=null;
    if(running){running=false;labelPlay()}
  }
  function moveTo(i,autoplay=false){
    pause();
    viewportWidth=innerWidth;
    const from=scrollY;
    const to=top()+span()*fractionAt(i);
    if(motion.matches || Math.abs(to-from)<3){
      setScroll(fractionAt(i));
      visible=true;
      if(autoplay) runFrom(i);
    }else{
      glide={from,to,start:performance.now(),length:Math.min(1050,410+Math.abs(to-from)*.24),i,autoplay};
    }
    wake();
  }
  function runFrom(i){
    running=true;
    startingAt=performance.now()-duration*i/6;
    labelPlay();wake();
  }
  function scroll(){
    if(visible)wake();
  }
  function wake(){
    if(!raf && !document.hidden) raf=requestAnimationFrame(draw);
  }
  function draw(now){
    raf=0;
    const dt=Math.min(.06,Math.max(0,(now-lastTime)/1000));
    lastTime=now;
    if(glide){
      const {from,to,start,length,i,autoplay}=glide;
      const k=clamp((now-start)/length);
      window.scrollTo({top:from+(to-from)*smooth(k),behavior:'instant'});
      if(k>=1){glide=null;if(autoplay)runFrom(i)}
    }
    if(running){
      const beat=clamp((now-startingAt)/duration)*6;
      const index=Math.min(5,Math.floor(beat));
      const sweep=smooth(clamp((beat-index-.46)/.54));
      const next=index===5?5:index+(motion.matches?Math.round(sweep):sweep);
      setScroll(fractionAt(next));
      if(beat>=6)pause();
    }
    if(!visible && !glide && !running)return;
    const fraction=(scrollY-top())/span();
    pinned=fraction>=0&&fraction<=1;
    const val=indexAt(fraction);
    const previous=position;
    position=motion.matches || Math.abs(val-Math.round(val)) < .0015 ? Math.round(val) : val;
    // Static phases sleep. Limit ambient flame motion between interactions.
    if(previous===position && !glide && !running && !drag && !turn && !motion.matches &&
       position>2.2 && airy===airTarget && now-pickAt>860 && now-lastPaint<31){
      lastTime-=dt*1000;
      wake();return;
    }
    lastPaint=now;
    if(!motion.matches)scene.adapt(now);
    if(chapter!==Math.round(position)){
      chapter=Math.round(position);refresh();
      if(!motion.matches)script.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:245,easing:'ease-out'});
    }
    if((previous>=4.998)!==(position>=4.998))labelPlay();
    root.style.setProperty('--progress',(position*20).toFixed(3)+'%');
    if(!motion.matches){
      time+=dt;
      if(!drag) {
        const f=(1+dt*10)**-2;
        velocity=(velocity-dt*100*turn)*f;
        turn=turn*(1+20*dt)*f+dt*velocity;
        if(Math.abs(turn)+Math.abs(velocity)<.0001)turn=velocity=0;
      }
      airy+=(airTarget-airy)*(1-Math.exp(-dt*10));
      if(Math.abs(airTarget-airy)<.001)airy=airTarget;
    }else{airy=airTarget}
    const swap=motion.matches?1:clamp((now-pickAt)/820);
    scene.draw(position,time,airy,selected,oldPick,swap,turn);
    if(glide || running || (!motion.matches && (turn!==0&&!drag || swap<1 || airy!==airTarget || position>2.2)))wake();
    else scene.quality.pause();
  }
  for(const [i,button] of steps.entries())button.onclick=()=>moveTo(i);
  for(const button of tools)button.onclick=()=>{
    pause();
    if(position<4.97)moveTo(5);
    select(button.dataset.tool);
    root.dispatchEvent(new CustomEvent('biobox:tool',{detail:selected}));
  };
  inlet.oninput=()=>{
    pause();
    if(Math.abs(position-4)>.14)setScroll(fractionAt(4));
    airTarget=inlet.value/100;inletText();wake();
  };
  start.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();
    moveTo(0,true);
    play.focus({preventScroll:true});
  };
  play.onclick=()=>{
    if(running || glide){pause();return}
    if(position>=4.998 || root.getBoundingClientRect().top>2) moveTo(0,true);
    else {
      const i=Math.floor(position);
      const distance=position-i;
      // Invert the easing curve so resuming mid-movement doesn't jump back.
      const fraction=distance<.003?0:.46+.54*(.5-Math.sin(Math.asin(1-2*distance)/3));
      runFrom(i+fraction);
    }
  };
  window.addEventListener('scroll',scroll,{passive:true});
  for(const event of ['wheel','touchstart','pointerdown'])window.addEventListener(event,e=>{
    if(!play.contains(e.target))pause();
  },{passive:true});
  window.addEventListener('keydown',e=>{
    if(['PageDown','PageUp','Home','End','ArrowUp','ArrowDown',' '].includes(e.key)&&e.target!==play)pause();
    if(e.target===inlet || !root.contains(e.target) || e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      const i=clamp(chapter+(e.key==='ArrowRight'?1:-1),5);
      moveTo(i);
      steps[i].focus({preventScroll:true});
    }
  });
  canvas.onpointerdown=e=>{
    if(drag||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,angle:turn};velocity=0;
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    turn=Math.max(-.72,Math.min(.72,drag.angle+(drag.x-e.clientX)*2.3/canvas.clientWidth));wake();
  };
  canvas.onlostpointercapture=()=>{drag=null;if(motion.matches)turn=0;wake()};
  new ResizeObserver(()=>{scene.resize();scroll()}).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    scene.quality.pause();
    if(visible)scroll();
    else if(!glide){pinned=false;pause()}
  },{rootMargin:'0px'}).observe(root);
  document.addEventListener('visibilitychange',()=>{
    scene.quality.pause();
    if(document.hidden){pause();cancelAnimationFrame(raf);raf=0}else if(visible)wake();
  });
  motion.addEventListener('change',()=>{pause();turn=velocity=0;wake()});
  window.addEventListener('biobox:langchange',refresh);
  window.addEventListener('biobox:food',()=>{refresh();wake()});
  chapter=0;refresh();
  return {select};
}
