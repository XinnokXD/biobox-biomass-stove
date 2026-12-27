// The plate stays fixed. Only the light emitted by gas over the opening changes.
// Coordinates refer to the uncropped 1672 × 941 cover image.
const left=1080, top=67, width=252, height=316;
const count=width*height;
const {min,max,abs,sin,cos,exp,sqrt}=Math;
const sat=x=>max(0,min(1,x));
const fade=x=>sat(x)**2*(3-2*sat(x));
const mix=(a,b,t)=>a+(b-a)*t;
const grid=()=>new Float32Array(count);

function sourceField(pixels){
  const heat=grid(),mask=grid(),feed=grid(),ambient=new Uint8ClampedArray(count*3);
  for(let i=0;i<count;i++){
    const x=i%width+left+.5, y=(i/width|0)+top+.5;
    const dx=(x-1205)/105;
    // Project the front lip of the stove. Fade the new light to zero before
    // the steel edge, including the two fasteners in the foreground.
    const front=341+36.5*sqrt(max(0,1-dx*dx))-.022*(x-1205);
    const opening=fade((front-y)/3.2)*fade((1-abs(dx))*18);
    const air=fade((y-70)/31)*fade((121-abs(x-1206))/22);
    const inside=fade((y-305)/32);
    mask[i]=air*mix(1,opening,inside);
    const r=pixels[i*4],g=pixels[i*4+1],b=pixels[i*4+2];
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
const sample=(field,x,y)=>{
  x=max(0,min(width-1.01,x));y=max(0,min(height-1.01,y));
  const i=(y|0)*width+(x|0),u=x-(x|0),v=y-(y|0);
  return mix(mix(field[i],field[i+1],u),mix(field[i+width],field[i+width+1],u),v);
};
function makeVolume(photo){
  const {heat,mask,feed,ambient}=sourceField(photo.data);
  const noise=makeNoise();
  const frame=new ImageData(width,height);
  const output=frame.data;
  const planes=[0,1].map(()=>({gas:heat.slice(),next:grid()}));
  const stride=6,cols=Math.ceil(width/stride)+1,rows=Math.ceil(height/stride)+1;
  const horizontal=new Float32Array(cols*rows),vertical=horizontal.slice(),fuel=horizontal.slice();
  // Adjacent cells share their stream-function samples. Interpolate flow once
  // per scanline and increment it across each block instead of resampling it.
  const stream=new Float32Array((cols+1)*(rows+1));
  const dxRow=new Float32Array(cols),dyRow=dxRow.slice(),feedRow=dxRow.slice();
  const rim=new Float32Array(height),exposure=rim.slice();
  for(let row=0;row<height;row++){
    const y=row+top;
    rim[row]=.8*fade((y-274)/10)*(1-fade((y-301)/24));
    exposure[row]=.963-.095*fade((y-300)/38);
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
      const lift=(1-.56*fade((y-191)/115))*(1-.88*fade((y-286)/26));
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
          const upstream=sample(gas,x-dx,y+dy+34*gas[i]*dt);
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
  return (time,dt)=>{
    for(let i=0;i<planes.length;i++)move(planes[i],i*.38,time,dt);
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

export function initHearth(hero){
  const image=hero.querySelector('.landscape:not(.accessory)');
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  canvas.className='live-flame';
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{
    left:left/1672*100+'%',top:top/941*100+'%',
    width:width/1672*100+'%',height:height/941*100+'%'
  });
  image.after(canvas);
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let draw,ctx,id=0,visible=false,last=0,elapsed=0;
  function tick(now){
    id=requestAnimationFrame(tick);
    if(last && now-last<31)return;
    const dt=last?min(.05,(now-last)/1000):1/30;
    last=now;elapsed+=dt;
    ctx.putImageData(draw(elapsed,dt),0,0);
    if(!canvas.classList.contains('lit'))canvas.classList.add('lit');
  }
  function sync(){
    const active=visible&&!document.hidden&&!still.matches&&hero.dataset.cooking==='open'&&image.naturalWidth===1672&&image.naturalHeight===941;
    if(!active || !canvas.isConnected){
      cancelAnimationFrame(id);id=last=0;canvas.classList.remove('lit');
      return;
    }
    if(id)return;
    if(!draw){
      // If the source cannot be read, keep the original cover as-is.
      try{
        ctx=canvas.getContext('2d');
        ctx.drawImage(image,left,top,width,height,0,0,width,height);
        draw=makeVolume(ctx.getImageData(0,0,width,height));
      }catch{canvas.remove();return}
    }
    id=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-cooking']});
  image.addEventListener('load',sync);
  still.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
}
