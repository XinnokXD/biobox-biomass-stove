// The iris opens directly onto the stove in the existing responsive hero.
export function initOpening(){
  const dialog=document.querySelector('#kindle');
  const word=dialog.querySelector('strong'),sheet=dialog.querySelector('canvas');
  const source=document.querySelector('.scene'),mark=document.querySelector('.brand-logo');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const again=document.querySelector('#replay-opening');
  const key='biobox.opened.1';
  let raf=0,timer=0;
  function close(){
    clearTimeout(timer);cancelAnimationFrame(raf);
    if(dialog.open)dialog.close();
    document.documentElement.classList.remove('lighting');
  }
  function start(){
    if(dialog.open)return;
    window.scrollTo({top:0,behavior:'instant'});
    word.style.opacity='0';
    dialog.showModal();
    timer=setTimeout(close,3400);
    const c=sheet.getContext('2d');
    const w=sheet.width=innerWidth,h=sheet.height=innerHeight;
    const hero=source.getBoundingClientRect(),logo=mark.getBoundingClientRect();
    const x=hero.left+.72*hero.width,y=hero.top+.36*hero.height;
    const centerX=w<741?w*.5:w*.34,centerY=w<741?h*.54:h*.49;
    const wordWidth=word.offsetWidth,scale=logo.width/wordWidth;
    const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
    const maxR=Math.hypot(w,h);
    const startTime=performance.now();
    function frame(now){
      const t=(now-startTime)/1000;
      if(t>=2.55){close();return}
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
      c.clearRect(0,0,w,h);
      const open=ease((t-.5)/1.83),draw=ease((t-1.39)/.88);
      const lit=ease(t/.68)*(1-ease((t-1.36)/.72));
      const r=50+maxR*(.09+open*.86);
      const field=c.createRadialGradient(x,y,0,x,y,r);
      field.addColorStop(0,'#824019');field.addColorStop(.36,'#342211');field.addColorStop(1,'#020e0d');
      c.globalAlpha=1-ease((t-1.45)/.91);c.fillStyle=field;c.fillRect(0,0,w,h);
      if(t<.58){c.globalAlpha=1-ease(t/.58);c.fillStyle='#010906';c.fillRect(0,0,w,h)}
      c.globalCompositeOperation='destination-out';c.globalAlpha=ease((t-.5)/.76);
      const iris=c.createRadialGradient(x,y,0,x,y,1+open*maxR);
      iris.addColorStop(0,'#000');iris.addColorStop(.32,'#000d');iris.addColorStop(1,'#0000');
      c.fillStyle=iris;c.fillRect(0,0,w,h);
      c.globalCompositeOperation='lighter';
      for(let j=1;j<=72;j++){
        const life=t-(j*.137)%1.48;
        if(life<=0||life>1.24)continue;
        const dx=Math.sin(23*j)*(.4+(j%14)/15);
        const px=x+dx*(14+life*130)+9*Math.sin(life*6+j);
        const py=y+13*Math.cos(j)-life*(64+j%9*26)-28*life*life;
        c.globalAlpha=lit*Math.sin(life*2.5)*.95;
        c.strokeStyle=j%5?'#ff9f37':'#ffed9b';c.lineWidth=.8+(j%4)*.45;
        c.beginPath();c.moveTo(px,py);c.lineTo(px-dx*1.7,py+1+j%4);c.stroke();
      }
      const tx=centerX+(logo.x+logo.width/2-centerX)*draw;
      const ty=centerY+(logo.y+logo.height/2-centerY)*draw;
      word.style.transform='translate('+tx+'px,'+ty+'px) translate(-50%,-50%) scale('+(1+draw*(scale-1))+')';
      word.style.opacity=ease((t-.13)/.49)*(1-ease((t-1.62)/.57));
      raf=requestAnimationFrame(frame);
    }
    frame(startTime);
  }
  dialog.querySelector('button').onclick=close;
  dialog.addEventListener('cancel',close);
  window.addEventListener('pagehide',close);
  window.addEventListener('orientationchange',close);
  reduced.addEventListener('change',close);
  again.onclick=start;
  let seen=false;
  try{seen=sessionStorage.getItem(key)==='yes';sessionStorage.setItem(key,'yes')}catch{}
  if(!reduced.matches&&!location.hash&&!location.search&&!seen&&scrollY<5)start();
  else close();
}
