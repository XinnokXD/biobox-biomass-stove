// A section through the rising gases, in centimetres. Both the cutaway and
// the opening show this same field, with the metal drawn between them.
const {abs,min,max,sin,cos,floor}=Math;
const clamp=x=>max(0,min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,t)=>a+t*(b-a);

// Cache turbulence at different scales. The field wraps at the edges so it
// can be sampled at any time, including after a pause or a scroll backwards.
function turbulence(){
  const tile=new Float32Array(256*256);
  let seed=391;
  for(let cell=32,gain=1;cell>=2;cell/=2,gain*=.53){
    const n=256/cell;
    const grid=new Float32Array(n*n);
    for(let i=0;i<grid.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      grid[i]=seed/2147483648-1;
    }
    for(let y=0;y<256;y++){
      const a=floor(y/cell)*n,b=(a+n)%grid.length,ty=smooth(y%cell/cell);
      for(let x=0;x<256;x++){
        const i=floor(x/cell),j=(i+1)%n,tx=smooth(x%cell/cell);
        tile[y*256+x]+=gain*mix(mix(grid[a+i],grid[a+j],tx),mix(grid[b+i],grid[b+j],tx),ty);
      }
    }
  }
  return (x,y)=>{
    const a=floor(x),b=floor(y),i=a&255,j=(a+1)&255,u=(b&255)*256,v=((b+1)&255)*256;
    return mix(mix(tile[u+i],tile[u+j],x-a),mix(tile[v+i],tile[v+j],x-a),y-b);
  };
}

// Thin reaction fronts glow more brightly than the fuel-rich gas behind them.
function sheet(gas){
  const edge=(gas-.1)*14,core=(gas-.35)*24;
  return smooth((gas+.11)*6)*(.23+.63/(1+edge*edge)+.35/(1+core*core));
}

export function createFireColumn(){
  const noise=turbulence();
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  let frame;
  return (time,air,ignition,angle,accessory,width)=>{
    const height=width*1.5;
    if(!frame||frame.width!==width){
      canvas.width=width;canvas.height=height;
      frame=ctx.createImageData(width,height);
    }
    const pixels=frame.data;
    const reach=1+ignition*(15.8+11.8*air);
    const drift=sin(time*2.6)*.59+sin(time*4.7)*.28;
    const yaw=sin(angle)*11;
    const pulse=1+.044*sin(time*9)+.029*cos(time*14.5);
    for(let y=0;y<height;y++){
      const h=(height-y-.5)*30/height;
      const fraction=h/reach;
      const row=y*width*4;
      const wind=drift*fraction+sin(h*.62-time*6)*(.15+.54*fraction);
      const up=h*3.4-time*54;
      const openness=smooth((h-10)/4.8);
      const limit=(1-smooth((fraction-.74)/.26))*(1-smooth((h-14.5)/2.3)*accessory);
      if(!limit){pixels.fill(0,row,row+width*4);continue}
      const radius=7.15-3.8*fraction;
      const power=pulse*(.69+.31*air)*(.84+.29*openness);
      for(let x=0;x<width;x++){
        const k=row+x*4;
        const lateral=(x+.5)*20/width-10;
        const u=lateral-wind;
        const curl=noise(u*5.4+yaw+time*9,up*.69);
        const cross=noise(u*8.5-time*13,up*.91+67);
        const column=u+curl*(.62+fraction*1.3);
        const far=noise(column*11.6-time*3,up+cross*4);
        const near=noise(column*16.5+102+yaw+cross*7,up*1.18+curl*5);
        const taper=abs(column)/radius;
        const gas=.7-.42*fraction-.69*taper;
        const back=sheet(gas+.5*far-.13*cross);
        const front=sheet(gas-.14+.56*near+.15*curl);
        const foot=smooth((h+far*.92-.15)/2.6);
        const edge=1-smooth((abs(lateral)-7.35)/2.6);
        const light=power*(back+.95*front)*foot*edge*limit;
        pixels[k]=255;
        pixels[k+1]=31+light*142+light*light*21;
        pixels[k+2]=3+light*10+max(0,light-.78)**2*225;
        pixels[k+3]=238*smooth(light*1.31);
      }
    }
    ctx.putImageData(frame,0,0);
    return canvas;
  };
}
