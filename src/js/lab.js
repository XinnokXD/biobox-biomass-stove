import {translate as t} from './i18n.js';
import {StoveScene} from './stove-scene.js';
import {ShowFinish} from './show-finish.js';

class FuelFinish extends ShowFinish {
  stick(view,a,b,char,i){
    if(this.kind==='twigs')return super.stick(view,a,b,char,i);
    const {c,s,pos}=view;
    if(i<12){
      const y=view.core+(i+.7)*this.depth/12;
      const back={...view};
      this.stick(back,[-8.1,y,2],[-1.8,y,2],char,i+50);
      this.stick(back,[1.8,y,2],[8.1,y,2],char,i+82);
    }
    const pellet=this.kind==='pellets', n=pellet?8:4;
    const simple=view.quality.level===0;
    // Use the same centre lines for each fill, split into chips or small pellets.
    for(let j=0;j<n;j++){
      const f=j/n;
      const [x,y]=pos(a.map((v,k)=>v+(b[k]-v)*f));
      c.save();c.translate(x,y+.43*s*Math.sin(i*4+j*23));c.rotate(Math.sin(i*34+j*71)*.78);c.scale(s,s);
      if(simple){
        c.fillStyle=char?'#492b1e':pellet?(j%2?'#b17d52':'#ce9965'):(j%2?'#f2c480':'#c89354');
        c.fillRect(-.91,-.48,pellet?1.82:2.6,1);c.restore();continue;
      }
      const shade=c.createLinearGradient(0,-.72,0,.62);
      shade.addColorStop(0,char?'#684935':pellet?'#d8b28a':'#ffe0a0');
      shade.addColorStop(1,char?'#170e08':pellet?'#865026':'#986239');
      c.beginPath();
      if(pellet)c.roundRect(-.93,-.5,1.86,1,.37);
      else{c.moveTo(-1.72,-.17);c.lineTo(1.1,-.64);c.lineTo(1.64,.13);c.lineTo(-.96,.72);c.closePath()}
      c.fillStyle=shade;c.fill();c.lineWidth=.1;c.strokeStyle='#3516099e';c.stroke();c.restore();
    }
  }
}

// Visual scenarios only. These coefficients control drawing, not measured emissions.
function plume(scene,time,air,scale,top,density) {
  const c=scene.c;
  c.save();
  const count=Math.ceil(15*scene.quality.detail.scale);
  for(let i=0;i<count;i++){
    const u=(time*.32+i/count)%1;
    const x=scene.w/2+scale*(Math.sin(time*1.4+u*6)*(1+3*u)+Math.sin(21*i)*2);
    const y=top-scale*(2+u*14);
    const r=scale*(1.8+u*3);
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'#c8c4b9');grad.addColorStop(1,'#c8c4b900');
    c.globalAlpha=(1-air)**2*density*.26*Math.sin(u*Math.PI);
    c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);
  }
  c.restore();
}

export function initLab(){
  const $=s=>document.querySelector(s);
  const panel=$('#fuel-lab'),canvas=$('#lab-canvas'),depth=$('#lab-depth'),inlet=$('#lab-air');
  const compare=$('#lab-compare'),saved=$('#lab-saved'),layout=$('.studio-layout');
  const lowMotion=matchMedia('(prefers-reduced-motion:reduce)');
  let on=false,visible=true,scene,finish,kind='twigs',turn=.11,raf=0,last=0,clock=0,reference=null;
  const current=()=>({kind,depth:depth.value,air:inlet.value});
  function draw(now){
    raf=0;
    if(!on||!visible||document.hidden||document.body.classList.contains('present-mode'))return;
    if(now-last>=38||!last||lowMotion.matches){
      if(!lowMotion.matches)scene.adapt(now,50);
      if(last&&!lowMotion.matches)clock+=Math.min(.12,(now-last)/1000);
      last=now;
      const {w,h}=scene;
      const scale=Math.min(w/40,h/58),origin=h/2+scale*20.5;
      const fill=depth.value/15,air=inlet.value/100;
      finish.kind=kind;finish.depth=+depth.value;
      const density={twigs:.84,chips:1,pellets:1.18}[kind];
      const intensity=Math.min(1,(.15+.92*air)*(.91+.08*fill)/density);
      const shot={angle:turn,elevation:.205,open:1,split:0,lift:0,installed:0,
        origin,scale,inlet:air,flow:1,fuel:1,fire:.8+intensity*.2,fill,burn:.28,finish};
      scene.draw(4,clock,intensity,'open','open',1,0,shot);
      plume(scene,clock,air,scale,origin-scale*33,density);
    }
    if(!lowMotion.matches)wake();
  }
  function wake(){if(on&&!raf)raf=requestAnimationFrame(draw)}
  function sync(){
    panel.querySelectorAll('[data-fuel]').forEach(b=>{
      b.setAttribute('aria-pressed',kind===b.dataset.fuel);b.classList.toggle('active',kind===b.dataset.fuel);
    });
    for(const input of [depth,inlet]){
      const value=input===depth?depth.value+' '+t('cm'):inlet.value+'%';
      input.setAttribute('aria-valuetext',value);
      input.previousElementSibling.querySelector('output').textContent=value;
      input.style.setProperty('--fill',100*(input.value-input.min)/(input.max-input.min)+'%');
    }
    $('#lab-lesson').textContent=t(inlet.value<35?'lab_low':inlet.value>75?'lab_high':'lab_mid');
    compare.textContent=t(reference?'lab_swap':'lab_compare');
    saved.hidden=!reference;
    if(reference)saved.querySelector('span').textContent=[t(reference.kind),reference.depth+' '+t('cm'),reference.air+'%'].join('  ·  ');
    wake();
  }
  function choose(active){
    on=active;last=0;scene?.quality.pause();
    const url=new URL(location.href);
    if(on)url.searchParams.set('lab','1');else url.searchParams.delete('lab');
    history.replaceState(history.state,'',url);
    $('#view-model').setAttribute('aria-pressed',!on);$('#view-lab').setAttribute('aria-pressed',on);
    $('#studio-3d-canvas').hidden=$('.studio-panel').hidden=on;
    layout.classList.toggle('lab-open',on);panel.hidden=canvas.hidden=!on;
    $('.part-info').hidden=true;
    for(const [selector,key] of [['h1',on?'lab':'exp_title'],['p',on?'lab_sub':'exp_sub']]){
      const el=$('.studio-top '+selector);el.dataset.i18n=key;el.textContent=t(key);
    }
    if(on){
      scene??=new StoveScene(canvas);finish??=new FuelFinish();scene.resize();sync();
    }else window.dispatchEvent(new Event('resize'));
  }
  $('#view-model').onclick=()=>choose(false);$('#view-lab').onclick=()=>choose(true);
  panel.querySelectorAll('[data-fuel]').forEach(b=>b.onclick=()=>{kind=b.dataset.fuel;sync()});
  depth.oninput=inlet.oninput=sync;
  compare.onclick=()=>{
    const prev=reference;reference=current();
    if(prev){kind=prev.kind;depth.value=prev.depth;inlet.value=prev.air}
    sync();
  };
  saved.querySelector('button').onclick=()=>{reference=null;sync();compare.focus()};
  $('#lab-reset').onclick=()=>{kind='twigs';depth.value=15;inlet.value=65;turn=.11;reference=null;sync()};
  const rotate=a=>{turn=Math.max(-.62,Math.min(.62,a));wake()};
  let down;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=[turn,e.clientX]};
  canvas.onpointermove=e=>{if(down)rotate(down[0]+(down[1]-e.clientX)*2/scene.w)};
  canvas.onlostpointercapture=()=>{down=null};
  canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(turn+(e.key==='ArrowLeft'?-.1:.1))}};
  new ResizeObserver(()=>{if(on&&canvas.clientWidth){scene.resize();wake()}}).observe(canvas);
  window.addEventListener('biobox:langchange',sync);
  function resume(){last=0;scene?.quality.pause();wake()}
  document.addEventListener('visibilitychange',resume);
  lowMotion.addEventListener('change',resume);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    resume();
  }).observe(canvas);
  new MutationObserver(resume).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(new URL(location.href).searchParams.get('lab')==='1')choose(true);
}
