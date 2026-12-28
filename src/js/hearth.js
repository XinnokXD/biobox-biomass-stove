// The plate stays fixed. Only the light emitted by gas over the opening changes.
// Coordinates refer to the uncropped 1672 × 941 cover image.
import { RenderQuality } from './render-quality.js';

const views=[
  {mode:'open',selector:'.scene > .landscape:not(.accessory)',left:1080,top:67,width:252,height:316},
  {mode:'grill',selector:'.scene .grill',left:1104,top:339,width:198,height:46,
    plume:{left:1032,top:60,width:346,height:322}},
  {mode:'boil',selector:'.scene .boil img',left:1134,top:343,width:156,height:42,
    plume:{left:905,top:14,width:188,height:164,source:149}},
];
const {min,max,abs,sin,cos,exp,sqrt}=Math;
const sat=x=>max(0,min(1,x));
const fade=x=>sat(x)**2*(3-2*sat(x));
const mix=(a,b,t)=>a+(b-a)*t;
function sourceField(pixels,{mode,left,top,width,height}){
  const count=width*height,heat=new Float32Array(count),mask=heat.slice(),feed=heat.slice();
  const ambient=new Uint8ClampedArray(count*3);
  for(let i=0;i<count;i++){
    const x=i%width+left+.5, y=(i/width|0)+top+.5;
    const r=pixels[i*4],g=pixels[i*4+1],b=pixels[i*4+2];
    if(mode!=='open'){
      // The rack and the kettle occlude different arcs of the fire. Keep the
      // iron supports, lip and metal reflections outside the moving light.
      const kettle=mode==='boil';
      const dx=(x-1201)/105;
      const front=349+33.5*sqrt(max(0,1-dx*dx))-.015*(x-1201);
      const ceiling=kettle?max(347,350-.0011*(x-1218)**2):345.5-.00048*(x-1200)**2;
      const sides=kettle?min(x-1139,1289-x):min(x-1105,1298-x);
      mask[i]=fade((y-ceiling)/2)*fade((front-y)/2.2)*fade(sides/9);
      const warm=fade((r-g-3)/22)*fade((r-b-6)/28);
      heat[i]=max(0,(r+g-31)/320)*warm*mask[i];
      feed[i]=fade(1-(front-y)/9);
      ambient[3*i]=mix(r,28,warm);
      ambient[3*i+1]=mix(g,12,warm);
      ambient[3*i+2]=mix(b,5,warm);
      continue;
    }
    const dx=(x-1205)/105;
    // Project the front lip of the stove. Fade the new light to zero before
    // the steel edge, including the two fasteners in the foreground.
    const front=341+36.5*sqrt(max(0,1-dx*dx))-.022*(x-1205);
    const opening=fade((front-y)/3.2)*fade((1-abs(dx))*18);
    const air=fade((y-70)/31)*fade((121-abs(x-1206))/22);
    const inside=fade((y-305)/32);
    mask[i]=air*mix(1,opening,inside);
    // Discriminate orange emission from leaves, grey metal and reflections.
    const tree=fade((x-1252)/56);
    const warm=fade((r-g-4-tree*9)/24)*fade((r-b-9)/30);
    feed[i]=inside*fade(1-(front-y)/18);
    const rim=fade((y-276)/12)*(1-fade((y-299)/18));
    const signal=mix((r+g-54+inside*26)/315,(r-b+.67*(g-b)-12)/239,rim);
    heat[i]=max(0,signal)*warm*mask[i];
    // Approximate the ambient colour behind the plume once. The plate and
    // rolled lip retain the original photograph, including its reflections.
    const key=fade((r-g+6-tree*11)/29);
    const depth=mix(1,.91,inside);
    ambient[3*i]=mix(r,mix(23+tree*46,25,inside),key*depth);
    ambient[3*i+1]=mix(g,mix(29+tree*29,12,inside),key*depth);
    ambient[3*i+2]=mix(b,mix(20+tree*24,4,inside),key*depth);
  }
  return {heat,mask,feed,ambient};
}

// Continuous curl at four scales entrains the surrounding air. A repeatable
// noise tile lets both depths sample the same eddies at different phases.
function makeNoise(){
  const tile=new Float32Array(256*256);
  let seed=731;
  for(let i=0;i<tile.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    tile[i]=(seed/2147483648)-1;
  }
  return (x,y)=>{
    const xx=Math.floor(x), yy=Math.floor(y);
    const x0=xx&255,x1=(xx+1)&255,y0=(yy&255)*256,y1=((yy+1)&255)*256;
    const u=fade(x-xx),v=fade(y-yy);
    return mix(mix(tile[y0+x0],tile[y0+x1],u),mix(tile[y1+x0],tile[y1+x1],u),v);
  };
}
const sample=(field,x,y,width,height)=>{
  x=max(0,min(width-1.01,x));y=max(0,min(height-1.01,y));
  const i=(y|0)*width+(x|0),u=x-(x|0),v=y-(y|0);
  return mix(mix(field[i],field[i+1],u),mix(field[i+width],field[i+width+1],u),v);
};
function makeVolume(photo,view){
  const {width,height,top,mode}=view;
  const compact=mode!=='open';
  const {heat,mask,feed,ambient}=sourceField(photo.data,view);
  const noise=makeNoise();
  const frame=new ImageData(width,height);
  const output=frame.data;
  const planes=[0,1].map(()=>({gas:heat.slice(),next:new Float32Array(heat.length)}));
  const stride=6,cols=Math.ceil(width/stride)+1,rows=Math.ceil(height/stride)+1;
  const horizontal=new Float32Array(cols*rows),vertical=horizontal.slice(),fuel=horizontal.slice();
  // Adjacent cells share their stream-function samples. Interpolate flow once
  // per scanline and increment it across each block instead of resampling it.
  const stream=new Float32Array((cols+1)*(rows+1));
  const dxRow=new Float32Array(cols),dyRow=dxRow.slice(),feedRow=dxRow.slice();
  const rim=new Float32Array(height),exposure=rim.slice();
  for(let row=0;row<height;row++){
    const y=row+top;
    rim[row]=compact?0:.8*fade((y-274)/10)*(1-fade((y-301)/24));
    exposure[row]=compact ? .91 : .963-.095*fade((y-300)/38);
  }
  const wind=(x,y,time,z)=>
    noise(x/54+z+time*.55,y/56+time*2.35)
    +.41*noise(x/26-time*.73,y/29+time*4.7+z)
    +.146*noise(x/11+time*.8+z,y/19+time*7)+.056*noise(x/6-time*.9,y/10+time*10+z);
  function move(plane,z,time,dt){
    const {gas,next}=plane;
    // A stream function supplies transverse motion, with an upward buoyant drift.
    for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      stream[k++]=wind((i-.5)*stride,(j-.5)*stride,time,z);
    }
    for(let row=0,i=0;row<rows;row++){
      const y=row*stride;
      const lift=compact ? .48*(1-.8*fade(y/height)) : (1-.56*fade((y-191)/115))*(1-.88*fade((y-286)/26));
      const sway=42*sin(3.7*time+.022*y+z)+23*sin(6*time+.044*y);
      for(let col=0;col<cols;col++,i++){
        const x=col*stride;
        const k=i+row;
        const l=stream[k],r=stream[k+1],bl=stream[k+cols+1],br=stream[k+cols+2];
        horizontal[i]=lift*((bl+br-l-r)*141+sway);
        vertical[i]=lift*(125+(r+br-l-bl)*109);
        fuel[i]=noise(x/19+time*.5+z,y/34+time*3.7)+.4*noise(x/8-time*.8,y/16+time*7.3+z);
      }
    }
    const refresh=1-exp(-dt*6.35);
    for(let y=0,i=0;y<height;y++){
      const row=(y/stride|0)*cols,v=y%stride/stride;
      for(let j=0;j<cols;j++){
        const k=row+j;
        dxRow[j]=mix(horizontal[k],horizontal[k+cols],v)*dt;
        dyRow[j]=mix(vertical[k],vertical[k+cols],v)*dt;
        feedRow[j]=mix(fuel[k],fuel[k+cols],v)*.42;
      }
      for(let j=0,x=0;j<cols-1;j++){
        let dx=dxRow[j],dy=dyRow[j],f=feedRow[j];
        const ax=(dxRow[j+1]-dx)/stride,ay=(dyRow[j+1]-dy)/stride,af=(feedRow[j+1]-f)/stride;
        for(let u=0;u<stride&&x<width;u++,i++,x++,dx+=ax,dy+=ay,f+=af){
          if(!mask[i])continue;
          const upstream=sample(gas,x-dx,y+dy+34*gas[i]*dt,width,height);
          const source=heat[i]*(1+f);
          next[i]=max(0,mix(upstream,source,refresh+.61*feed[i])-dt*.225);
        }
      }
    }
    plane.gas=next;plane.next=gas;
  }

  // The luminous edges are thin reaction fronts between hot and cool gas.
  function sheet(n,scale){
    const d=n*scale;
    return 1/(1+d*d);
  }
  // Stagger the two flow fields under load, retaining the original
  // photograph and the same rim mask at every detail level.
  let tick=0;
  const pending=[0,0];
  return (time,dt,level)=>{
    tick++;
    for(let i=0;i<planes.length;i++){
      pending[i]+=dt;
      if(level<2 && (level===0||i===0) && tick%2===i)continue;
      move(planes[i],i*.38,time,min(.1,pending[i]));
      pending[i]=0;
    }
    const far=planes[0].gas,near=planes[1].gas;
    const ref=photo.data;
    const pulse=1+.038*sin(time*12)+.027*sin(time*19.2);
    for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i++){
      const k=i*4;
      const a=near[i],b=far[i];
      const h=(a*.6+b*.4)*pulse;
      if(!mask[i] || (max(h,heat[i])<.001 && ref[k]===ambient[3*i])){
        output[k+3]=0;continue;
      }
      const old=heat[i];
      const edge=.28*sheet(a-.63,23)+.25*sheet(b-.7,25)+
        .23*sheet(a-1.06,18)+.24*sheet(b-1.04,26)+
        .18*sheet(a-b+.06,32)+.13*sheet(a-.33,29);
      const thin=fade(h*3)*edge*.65;
      const value=max(0,h*1.095+abs(a-b)*.18+thin-.036);
      const light=value*exposure[y];
      const sr=min(238,233*light+15*light*light);
      const sg=min(197,78*light+32*light*light*light+33*max(0,light-.96));
      const sb=12*light+86*max(0,light-1);
      const change=light-old;
      output[k+3]=230*mask[i];
      output[k]=mix(ambient[3*i]+sr,ref[k]+159*change,rim[y]);
      output[k+1]=mix(ambient[3*i+1]+sg,ref[k+1]+107*change,rim[y]);
      output[k+2]=mix(ambient[3*i+2]+sb,ref[k+2]+41*change,rim[y]);
    }
    return frame;
  };
}

function placeCanvas(after,area,className,resolution=1){
  const {left,top,width,height}=area;
  const canvas=document.createElement('canvas');
  canvas.width=width*resolution;canvas.height=height*resolution;
  canvas.className=className;
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{
    left:left/1672*100+'%',top:top/941*100+'%',
    width:width/1672*100+'%',height:height/941*100+'%'
  });
  after.after(canvas);
  return canvas;
}

// Coordinates on the original plate, one cluster per piece of food.
const glaze={
  corn:[[1142,273],[1125,292],[1209,279],[1196,298],[1275,281],[1260,300]],
  beef:[[1140,288],[1169,266],[1120,303],[1272,283],[1248,302],[1302,267]],
  chicken:[[1123,286],[1143,267],[1213,284],[1227,265],[1291,282],[1306,270]]
};

function grillPlume(ctx,area,hero){
  const {width:w,height:h}=ctx.canvas,frame=ctx.createImageData(w,h),noise=makeNoise();
  const pixels=frame.data;
  for(let i=0;i<pixels.length;i+=4){
    pixels[i]=255;pixels[i+1]=238;pixels[i+2]=214;
  }
  function sheen(x,y,rx,ry,color,amount){
    ctx.save();ctx.translate((x-area.left)/2,(y-area.top)/2);
    ctx.rotate(-.35);ctx.scale(rx/2,ry/2);
    const light=ctx.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,color);light.addColorStop(1,'transparent');
    ctx.fillStyle=light;ctx.globalAlpha=amount;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  return (time,level)=>{
    const dish=hero.dataset.dish,meat=dish!=='corn';
    const sources=dish==='beef'?[1140,1270]:[1136,1211,1283];
    // Advect a narrow, uneven stream from each hot spot. Visit only the
    // portion of a scanline inside that stream, even on high-DPI screens.
    for(let k=3;k<pixels.length;k+=4)pixels[k]=0;
    for(let j=0;j<sources.length;j++){
      const phase=7*j+time,rate=66+j*8;
      const foot=282-area.top-7*(j%2);
      for(let y=0;y<foot/2;y++){
        const rise=foot-y*2,u=rise/foot,flow=rise-time*rate;
        const width=12+u*25;
        const axis=sources[j]-area.left+u*22+width*1.26*noise(phase*.68,flow/54)
          +9*sin(flow/26+j*3+time)*fade(u*5);
        const opacity=(meat?91:65)*fade(rise/23)*(1-fade(u))*(.73+.27*sin(phase*2.8-u*8));
        const end=min(w,Math.ceil((axis+width*1.6)/2));
        for(let x=max(0,Math.floor((axis-width*1.6)/2));x<end;x++){
          const eddy=noise(x/11+j,flow/23)+.46*noise(x/5+time*.57,flow/11);
          const d=abs((2*x-axis)/width+eddy*.58);
          const density=fade(1-d)*fade(.64+eddy*.36+noise(x/15,flow/36)*.54);
          pixels[(y*w+x)*4+3]+=opacity*density*fade((w-x)/10);
        }
      }
    }
    ctx.putImageData(frame,0,0);
    const flicker=.5+.27*sin(9*time)+.23*sin(16.3*time);
    sheen(1202+12*sin(4*time),334,112,34,'#ff8426',.10+.17*flicker);
    const points=glaze[dish]||glaze.corn;
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],pulse=(.5+.5*sin(time*(3.1+i*.21)+i*2.4))**4;
      sheen(x,y,12,5,'#ffba60',.06+.21*pulse);
      if(level>0)sheen(x+1.6*pulse,y,5,2.8,'#fff4d2',.09+.71*pulse);
    }
  };
}

function makePlume(canvas,view,hero){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  if(view.mode==='grill')return grillPlume(ctx,view.plume,hero);
  const {width,height}=canvas,frame=ctx.createImageData(width,height);
  const noise=makeNoise();
  const source=view.plume.source;
  for(let k=0;k<frame.data.length;k+=4){
    frame.data[k]=238;frame.data[k+1]=240;frame.data[k+2]=236;
  }
  return time=>{
    for(let y=0;y<height;y++){
      const rise=(height-y)*2-1,t=rise/(height*2);
      const flow=rise-time*61;
      const spread=7+rise*.25;
      const drift=-rise*.42;
      const center=source+drift+noise(time*.63,flow/49)*spread*.78;
      const strength=62*fade(rise/12)*(1-fade(t));
      for(let x=0;x<width;x++){
        const k=(y*width+x)*4+3,d=(2*x-center)/spread;
        if(abs(d)>1.6){frame.data[k]=0;continue}
        const eddy=noise(x/12,flow/29)+.49*noise(x/6+time*.41,flow/16);
        const density=fade(1-abs(d+eddy*.43))*fade(.61+noise(x/9+time*.22,flow/23)*.72+eddy*.24);
        frame.data[k]=strength*density;
      }
    }
    ctx.putImageData(frame,0,0);
  };
}

export function initHearth(hero){
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const layers=views.map(view=>createLayer(hero,view));
  let current=null,id=0,last=0;
  function tick(now){
    id=requestAnimationFrame(tick);
    if(last && now-last<31)return;
    const dt=last?min(.05,(now-last)/1000):1/30;
    last=now;
    current.quality.sample(now);
    current.paint(dt);
  }
  function sync(){
    const active=layers.find(layer=>layer.mode===hero.dataset.cooking);
    const next=!still.matches&&!document.hidden&&active?.ready()?active:null;
    if(next===current)return;
    cancelAnimationFrame(id);
    current?.canvas.classList.remove('lit');
    current?.plume?.classList.remove('lit');
    current=next;
    last=0;
    if(current){current.quality.pause();id=requestAnimationFrame(tick)}
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      layers.find(layer=>layer.canvas===entry.target).visible=entry.isIntersecting;
    }
    sync();
  });
  for(const layer of layers){
    observer.observe(layer.canvas);
    layer.image.addEventListener('load',sync);
  }
  new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-cooking']});
  still.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
}

function createLayer(hero,view){
  const {mode,selector,left,top,width,height}=view;
  const image=hero.querySelector(selector);
  const canvas=placeCanvas(image,view,'live-flame');
  canvas.dataset.fire=mode;
  const plume=view.plume&&placeCanvas(mode==='grill'?hero.querySelector('.rack-chicken'):image.closest('.accessory'),view.plume,'live-plume',.5);
  let draw,drawPlume,ctx,elapsed=0;
  return {
    mode,image,canvas,plume,visible:false,quality:new RenderQuality(canvas),
    ready(){
      if(!this.visible||!canvas.isConnected||image.naturalWidth!==1672||image.naturalHeight!==941)return false;
      if(draw)return true;
      // If the source cannot be read, keep the original cover as-is.
      try{
        ctx=canvas.getContext('2d');
        ctx.drawImage(image,left,top,width,height,0,0,width,height);
        draw=makeVolume(ctx.getImageData(0,0,width,height),view);
        if(plume)drawPlume=makePlume(plume,view,hero);
        return true;
      }catch{canvas.remove();return false}
    },
    paint(dt){
      elapsed+=dt;
      ctx.putImageData(draw(elapsed,dt,this.quality.level),0,0);
      drawPlume?.(elapsed,this.quality.level);
      if(!canvas.classList.contains('lit')){
        canvas.classList.add('lit');
        plume?.classList.add('lit');
      }
    }
  };
}
