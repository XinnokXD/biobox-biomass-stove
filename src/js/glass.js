// A small normal map bends only the scenery at the rounded edge.
// The glyphs and all touch targets live outside the filtered backdrop.
const svgNS = 'http://www.w3.org/2000/svg';
function makeSurface(width, height, radius) {
  const map=document.createElement('canvas');
  // A half-size map is sufficient for the smooth rim and inexpensive to regenerate on resize.
  const w=map.width=Math.ceil(width/2),h=map.height=Math.ceil(height/2);
  const ctx=map.getContext('2d'), pixels=ctx.createImageData(w,h);
  const r=Math.min(w/2,h/2,radius/2);
  const edge=Math.min(7,r*.72);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=4*(y*w+x);
    const u=x+.5-w/2, v=y+.5-h/2;
    const dx=Math.max(Math.abs(u)-w/2+r,0)*Math.sign(u);
    const dy=Math.max(Math.abs(v)-h/2+r,0)*Math.sign(v);
    const d=Math.hypot(dx,dy);
    const t=Math.max(0,Math.min(1,(r-d)/edge));
    const strength=d>0 ? -119*Math.pow(1-t,2)/d : 0;
    pixels.data[i]=128+dx*strength;
    pixels.data[i+1]=128+dy*strength;
    pixels.data[i+2]=128;
    pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  return map.toDataURL();
}

function mountRefraction() {
  // Other engines keep the frosted glass, highlights and moving selection.
  const chromium = !!window.chrome || /Chrom(e|ium)\//.test(navigator.userAgent);
  if (!chromium || !window.SVGFEDisplacementMapElement || !CSS.supports('backdrop-filter','url("#lens")')) return;
  const svg=document.createElementNS(svgNS,'svg');
  svg.setAttribute('aria-hidden','true');
  svg.style.cssText='position:absolute;pointer-events:none;width:0;height:0;overflow:hidden';
  document.body.append(svg);
  const nodes=document.querySelectorAll('.nav-inner,.modes,.slice i,.journey-console,.tool-picks,.show-dock,.show-tools,.mode-lens');
  const defs=new Map();
  const observer=new ResizeObserver(entries=>{
    for(const {target} of entries) {
      const entry=defs.get(target);
      const w=target.offsetWidth,h=target.offsetHeight;
      if(!w || !h || w===entry.w && h===entry.h) continue;
      const radius=Math.min(h/2,parseFloat(getComputedStyle(target).borderTopLeftRadius));
      const map=makeSurface(w,h,radius);
      const image=entry.filter.querySelector('feImage');
      image.setAttribute('width',w);
      image.setAttribute('height',h);
      image.setAttribute('href',map);
      entry.w=w;entry.h=h;
      target.style.setProperty('--lens-filter','url("#'+entry.filter.id+'")');
    }
  });
  nodes.forEach((node,i)=>{
    const filter=document.createElementNS(svgNS,'filter');
    filter.id='glass-edge-'+i;
    filter.setAttribute('color-interpolation-filters','sRGB');
    filter.setAttribute('x','0');filter.setAttribute('y','0');
    filter.setAttribute('width','100%');filter.setAttribute('height','100%');
    filter.innerHTML='<feImage x="0" y="0" preserveAspectRatio="none" result="edge"/><feDisplacementMap in="SourceGraphic" in2="edge" scale="30" xChannelSelector="R" yChannelSelector="G"/>';
    svg.append(filter);
    defs.set(node,{filter});
    observer.observe(node);
  });
}

export function initGlass() {
  mountRefraction();
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const targets=document.querySelectorAll('.nav-inner,.modes,.btn,.section-lens,.show-dock,.show-tools,.journey-console,.tool-picks');
  for(const element of targets) {
    let frame=0;
    let x=0;
    const track=event=>{
      if(still.matches) return;
      x=event.clientX;
      if(frame) return;
      frame=requestAnimationFrame(()=>{
        const rect=element.getBoundingClientRect();
        const position=Math.max(0,Math.min(100,(x-rect.left)*100/rect.width));
        element.style.setProperty('--light-x',position.toFixed(1)+'%');
        frame=0;
      });
    };
    const leave=()=>{
      cancelAnimationFrame(frame);frame=0;
      element.style.removeProperty('--light-x');
    };
    // Highlight travels from the contact point, even on screens with no hover.
    element.addEventListener('pointerdown',event=>{
      track(event);
      if(still.matches || !element.matches('.modes,.nav-inner,.tool-picks,.journey-console,.btn'))return;
      const rect=element.getBoundingClientRect();
      element.style.setProperty('--touch-x',(event.clientX-rect.left)+'px');
      element.style.setProperty('--touch-y',(event.clientY-rect.top)+'px');
      element.getAnimations().filter(a=>a.animationName==='glass-tap').forEach(a=>a.cancel());
      element.classList.remove('glass-contact');
      void element.offsetWidth;
      element.classList.add('glass-contact');
    },{passive:true});
    element.addEventListener('pointermove',track,{passive:true});
    element.addEventListener('pointerleave',leave,{passive:true});
    element.addEventListener('pointercancel',leave,{passive:true});
  }
}
