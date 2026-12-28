import {drawRoast,grillMist,wispTexture} from './grill-food.js';
import { RenderQuality } from './render-quality.js';
import { createFireColumn } from './fire-column.js';

// Orthographic product illustration. All geometry (including the fuel and fittings)
// is in centimetres. Y points up, Z faces the viewer. Scroll controls the camera
// and the part transforms, while the clock drives only air, light and steam.
const {PI,cos,sin,min,max,abs,sqrt,atan2}=Math;
const TAU=2*PI;
const mix=(a,b,f)=>a+(b-a)*f;
const unit=x=>min(1,max(0,x));
const ease=x=>unit(x)**2*(3-2*unit(x));
const at=(p,a,b)=>ease((p-a)/(b-a));
function series(p,keys){
  const k=min(keys.length-2,Math.floor(p));
  return mix(keys[k],keys[k+1],ease(p-k));
}
function random(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
function steelGrain(){
  const tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const ctx=tile.getContext('2d'),rng=random(503);
  const pixels=ctx.createImageData(256,256);
  for(let i=0;i<pixels.data.length;i+=4){
    const value=rng()>.48?245:24;
    pixels.data.set([value,value,value,rng()*16],i);
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<900;i++){
    const x=rng()*256,y=rng()*256;
    ctx.fillStyle=rng()<.6?'#49250b20':'#ffffff12';
    ctx.fillRect(x,y,rng()*13+.5,.4);
    if(i%5===0)ctx.fillRect(x,y,1+rng()*1.4,1+rng());
  }
  return tile;
}
const silver=['#4a5554','#c4c5b9','#f5eee0','#83877d','#c1bbae','#626962'];
const chrome=['#333f40','#aeb8b2','#f8f9ed','#8b948d','#515854','#fff7e5','#57615e'];
const iron=['#0a1317','#54605c','#898983','#323b3c','#202b2b','#4c5355'];
const rim='#e0e4d9';
const squares=(y,r=12)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]];
const circle=(y,r,a=0,b=TAU,n=60)=>Array.from({length:n+1},(_,i)=>{
  const t=mix(a,b,i/n);return [sin(t)*r,y,cos(t)*r];
});
const hole=(theta,y,r=.68,n=12)=>Array.from({length:n},(_,i)=>{
  const u=TAU*i/n, angle=theta+r/9.8*cos(u);
  return [9.805*sin(angle),y+r*sin(u),9.805*cos(angle)];
});

export class StoveScene {
  constructor(canvas,quality=new RenderQuality(canvas)){
    this.quality=quality;
    this.el=canvas;
    this.c=canvas.getContext('2d');
    this.grain=this.c.createPattern(steelGrain(),'repeat');
    this.holes=Array.from({length:20},(_,j)=>{
      const theta=j*TAU/20;
      return {theta,ports:Array.from({length:7},(_,row)=>hole(theta,2.35+row*3.55))};
    });
    const rand=random(53);
    this.logs=Array.from({length:38},(_,i)=>({
      x:(rand()-.5)*7.6,z:(rand()-.5)*9,height:7+3*rand(),r:rand()*2.8+.5,
      tilt:(rand()-.5)*.46,shade:rand(),drop:rand()*6+25
    }));
    this.resize();
  }
  adapt(now,budget){
    if(this.quality.sample(now,budget))this.resize();
  }
  resize(w=this.el.clientWidth,h=this.el.clientHeight){
    if(!w||!h)return;
    const dpr=this.quality.ratio(w,h);
    if(this.w===w&&this.h===h&&this.dpr===dpr)return;
    this.w=w;this.h=h;this.dpr=dpr;
    this.el.width=Math.round(w*dpr);
    this.el.height=Math.round(h*dpr);
    this.c.setTransform(dpr,0,0,dpr,0,0);
  }
  draw(p,time,air,tool,oldTool,swap,turn,shot=null){
    const {c,w,h}=this;
    if(!w||!h)return;
    const part=(a,b)=>at(p,a,b);
    const split=shot?.split??part(.34,.99)*(1-part(1.06,1.66));
    const coverLift=part(.03,.45)*8+part(.28,1)*30;
    const lidOpacity=shot?.drumOnly?0:shot?1:1-part(1.12,1.52)+part(2.10,2.77);
    const lid=shot?33+41*shot.lift:33+(1-part(1.24,1.94))*coverLift+8*part(1.94,2.1)*(1-part(2.1,2.77));
    const core=7+(shot?31.5:30)*split;
    const opened=shot?.open??part(1.16,1.66)*(1-part(4.11,4.72));
    const fill=shot?.fill??1;
    const fuel=shot?.fuel??part(1.42,1.98);
    const fire=shot?.fire??part(2.25,2.95);
    const vent=shot?.flow??part(3.06,3.86)*(1-part(4.18,4.6));
    const installed=shot?.installed??part(4.43,5);
    const exposure=fire*(.27+.73*air);
    const angle=(shot?.angle??series(p,[-.5,.35,-.24,.25,-.13,.48]))+turn;
    const elevation=shot?.elevation??series(p,[.32,.139,.42,.23,.145,.3]);
    const cy=cos(angle),sy=sin(angle),ce=cos(elevation),se=sin(elevation);
    const current=swap<.47?oldTool:tool;
    const fitted=installed*(swap<.47?1-at(swap,0,.47):at(swap,.47,1));
    const accessory=current==='open'?0:fitted;
    const kettle=current==='boil'?installed*(swap<.47?1-at(swap,.2,.47):at(swap,.47,.71)):0;
    // Reserve headroom for the lifted lid and the kettle bail throughout each move.
    const total=series(p,[45,82,53,57,57,61])+sin(PI*min(p,1))*6.5+8*kettle+5*at(p,1,1.19)*(1-at(p,1.28,1.65));
    const s=shot?.scale??min(w/42,h/total);
    const ox=w*.5,oy=shot?.origin??h*.49+s*ce*(series(p,[16.8,35.5,21,22.8,22.8,25.5])+2.7*kettle);
    const pos=([x,y,z])=>[ox+s*(x*cy-z*sy),oy+s*((x*sy+z*cy)*se-y*ce)];
    const trace=(paths)=>{
      for(const points of paths){
        for(let i=0;i<points.length;i++){
          const [x,y]=pos(points[i]);
          if(!i)c.moveTo(x,y);else c.lineTo(x,y);
        }
        c.closePath();
      }
    };
    const poly=(points,fill,edge,width=1,holes=[])=>{
      c.beginPath();trace([points,...holes]);
      if(fill){c.fillStyle=fill;c.fill('evenodd')}
      if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
    };
    const line=(points,color,width=1)=>{
      c.beginPath();
      points.forEach((v,i)=>i?c.lineTo(...pos(v)):c.moveTo(...pos(v)));
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    };
    const stops=(g,colors)=>{
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
    };
    const ramp=(a,b,colors)=>stops(c.createLinearGradient(...pos(a),...pos(b)),colors);
    const metal=(width,colors)=>stops(c.createLinearGradient(ox-s*width,0,ox+s*width,0),colors);
    const shine=(pt,r,colors,ratio=1)=>{
      const [x,y]=pos(pt);
      c.save();c.translate(x,y);c.scale(1,ratio);
      c.fillStyle=stops(c.createRadialGradient(0,0,0,0,0,r*s),colors);
      c.fillRect(-r*s,-r*s,r*s*2,r*s*2);c.restore();
    };
    const alpha=(a,draw)=>{if(a<=0)return;c.save();c.globalAlpha*=min(1,a);draw();c.restore()};
    const dot=(pt,r,color)=>{
      c.beginPath();c.arc(...pos(pt),s*r,0,TAU);c.fillStyle=color;c.fill();
    };
    const band=(y0,y1,r,fill,edge,from=angle-PI/2,to=angle+PI/2)=>{
      poly([...circle(y0,r,from,to),...circle(y1,r,to,from)],fill,edge,.75);
    };
    const ring=(y,r,fill,width=1)=>poly(circle(y,r),null,fill,width);
    c.clearRect(0,0,w,h);
    c.lineJoin='round';c.lineCap='round';
    // Ground plane and dial remain fixed in world space as the view changes.
    const view={quality:this.quality,c,w,h,s,pos,poly,line,metal,alpha,dot,shine,ramp,trace,angle,ce,se,ox,oy,fire,time,opened,core,lid};
    if(shot)shot.finish.stage(shot.drumOnly?{...view,oy:oy-s*ce*core}:view);
    else {
      shine([0,0,0],22,['#010808f2','#000709ad','#040b0b00'],.32);
      const rad=18.8;
      ring(-.19,rad,'#afd8c658',.75);
      ring(-.19,rad+.68,'#9dbaae25',.8);
      for(let j=0;j<96;j++){
        const a=TAU*j/96;
        const mark=r=>[r*sin(a),-.19,r*cos(a)];
        line([mark(rad+.82),mark(rad+(j%8?1.2:1.73))],j%8?'#a9c9bd50':'#daeadaae',.7);
      }
      line(circle(-.18,rad,angle-.18,angle+.18,14),'#ffb669',1.7);
    }
    // The shell has a real 19 x 9 cm opening. Its floor stays clear throughout.
    const bottom=squares(0);
    const face=(i,y0=.18,y1=32.9,inset=0)=>{
      const [x,,z]=bottom[i],[u,,v]=bottom[(i+1)%4];
      const point=(y,f)=>[mix(x,u,f),y,mix(z,v,f)];
      return [point(y0,inset),point(y0,1-inset),point(y1,1-inset),point(y1,inset)];
    };
    const near=i=>{const [x,,z]=bottom[i],[u,,v]=bottom[(i+1)%4];return (x+u)*sy+(v+z)*cy>0};
    if(!shot?.drumOnly)poly(bottom,metal(12,iron),'#8d948d');
    for(let i=0;i<4;i++)if(!shot?.drumOnly&&!near(i)){
      const f=face(i);
      poly(f,ramp(f[0],f[2],['#0c1719','#35413f','#111c20']),'#879693');
      poly(f,this.grain);
    }
    if(!shot?.drumOnly)line([...squares(33),squares(33)[0]],'#dde0d7',1.4);
    alpha(split,()=>{
      c.setLineDash([3,5]);
      for(const x of [-8,8])line([[x,32.8,0],[x,lid,0]],'#e6c09095',1);
      c.setLineDash([]);
    });
    const lip=core+26;
    const chamber=metal(9.8,['#434c4e','#868f91','#c3c7c2','#e9e7da','#a6a9a3','#606b68','#343f3e','#818985']);
    const frontHalf=[...circle(core,9.8,angle-PI/2,angle+PI/2),...circle(lip,9.8,angle+PI/2,angle-PI/2)];
    poly(frontHalf,metal(10,['#161c1e','#070f11','#323731','#151b1b']));
    poly(circle(lip,9.8),metal(10,['#273535','#050b0a','#202b28']));
    // Keep the rear surface visible through the cut. Each stick tumbles on its
    // own trajectory, with acceleration towards its final layer in the basket.
    if(fuel>0&&(!shot||opened>0)){
      c.save();
      c.beginPath();trace([[[-10,core,0],[10,core,0],[10,core+59,0],[-10,core+59,0]].map(([x,y])=>[x*cy,y,-x*sy])]);c.clip();
      alpha(at(fuel,.26,.94),()=>{
        band(core+.2,core+.2+fuel*14.9*fill,9.04,metal(9,['#221912','#59361d','#26140b']),null);
        for(let row=0;row<3;row++){
          const a=angle-1,b=angle+.92;
          const y=core+1.02+row*1.48;
          line(circle(y,8.9,a,b,10),row%2?'#6e4523':'#815230',s*1.56);
          line(circle(y+.33,8.9,a,b,10),'#b17740',s*.2);
        }
      });
      for(const [i,stick] of this.logs.entries()){
        const land=unit(fuel*1.65-i/this.logs.length*.65);
        if(!land)continue;
        const r=stick.r+3*(1-land),len=stick.height;
        const layer=(Math.floor(i/3)*1.19+1.23)*fill;
        const y=core+layer+(1-land*land)*stick.drop;
        const dx=cos(r)*len/2,dz=sin(r)*len/2,dy=len*stick.tilt*.5+(1-land)*3;
        const a=[stick.x-dx,y-dy,stick.z-dz],b=[stick.x+dx,y+dy,stick.z+dz];
        const char=fire>.2&&layer>(shot?.front??fill*mix(15,10.5,shot?.burn??part(2.4,4)));
        alpha(min(land*5,1),()=>{
          if(shot)return shot.finish.stick(view,a,b,char,i);
          line([a,b],char?'#160e0c':'#482913',s*2.05);
          line([a,b],char?'#39302a':stick.shade>.5?'#b16a31':'#89552d',s*1.76);
          const high=([x,y,z])=>[x,y+.35,z];
          line([high(a),high(b)],char?'#615147':stick.shade>.5?'#dfaa6e':'#c78951',s*.28);
          dot(a,.71,char?'#241b17':'#c39163');
          dot(a,.4,char?'#33221b':'#aa6e34');
        });
      }
      c.restore();
    }
    const heatLine=core+(shot?.front??fill*mix(16.8,11.2,shot?.burn??part(2.5,4)));
    alpha(exposure,()=>{
      c.globalCompositeOperation='lighter';
      shine([0,heatLine,1],10,['#ffb02b','#ff4606a8','#ff360000'],.24);
      for(let i=0;i<21;i++){
        const x=sin(i*8.5)*6.8;
        dot([x,heatLine+sin(i*3.52+time*2)*.48,1],.14+.1*sin(i*2+time*3),'#ffa02b');
      }
      shine([0,core+21,0],11,['#ff83045c','#ff470032','#fc471000'],.88);
      shine([0,core+15.4,0],8.3,['#ff780d66','#ff4e032f','#ff4e0300'],.26);
    });
    let drawFire;
    if(fire>0){
      this.fireColumn??=createFireColumn();
      // The two synchronized cutaway passes share the same flame field.
      if(!shot?.reuseFire)this.fireTexture=this.fireColumn(time,air,fire,angle,accessory,this.quality.detail.flameWidth);
      const texture=this.fireTexture;
      const bed=core+13.2*fill;
      const left=ox-10*s,rise=30+11*(1-fill),top=oy-(bed+rise)*s*ce;
      drawFire=()=>c.drawImage(texture,left,top,20*s,rise*s*ce);
      // Keep the flow arrows legible when viewed through the hot chamber.
      // The seam between passes is hidden behind the solid rolled rim.
      alpha(opened*fire*(1-.38*vent),()=>{
        const cut=oy-s*((lid+.96)*ce-10*se);
        c.beginPath();c.rect(left,cut,20*s,oy-cut);c.clip();
        drawFire();
      });
    }
    // Cut a sector from the drum wall. Its rolled edges and seven rows of
    // perforations stay on the same radius as the body turns.
    const frontA=angle-PI/2,frontB=angle+PI/2;
    const gap=(shot?.section??opened)*.81;
    for(const [lo,hi] of [[frontA,angle-gap],[angle+gap,frontB]]){
      band(core,lip,9.8,chamber,'#bbc5bd',lo,hi);
      if(this.quality.level>0)band(core,lip,9.8,this.grain,null,lo,hi);
      alpha(exposure*.68,()=>band(core+15,lip,9.8,stops(c.createLinearGradient(...pos([0,lip,0]),...pos([0,core+15,0])),['#eb6328','#ff943508']),null,lo,hi));
    }
    c.save();c.translate(0,-s*core*ce);
    for(const {theta,ports} of this.holes){
      if(cos(theta-angle)<.06 || (gap>.001&&cos(theta-angle)>cos(gap+.055)))continue;
      for(let i=0;i<ports.length;i++){
        const warm=i>=5&&fire>.4;
        if(this.quality.level>0){c.save();c.translate(0,s*.11);poly(ports[i],'#ffffeca3');c.restore()}
        poly(ports[i],warm?'#ba4e0f':'#091313',warm?'#ffb665':'#3c463f',.68);
      }
    }
    c.restore();
    band(core,core+.48,10,metal(10,chrome),'#242a29');
    line(circle(core+.48,10,frontA,frontB),'#fff4d8',.9);
    ring(lip,9.82,'#f9f9ee',max(1.2,s*.17));
    // Brushed tin, a folded seam, pressed panel and rolled bottom edge.
    for(let i=0;i<4;i++)if(!shot?.drumOnly&&near(i)){
      const f=face(i);
      const ventHole=face(0,1.4,10.4,2.5/24);
      const color=i===0?silver:['#767e76','#b0ab9b','#747970','#4b5551'];
      alpha(i===0?1-opened:1,()=>{
        poly(f,ramp(f[0],f[2],color),'#ccd2c7',.9);
        poly(f,this.grain);
        poly(face(i,1,31.95,.038),null,'#29352e80',max(1,s*.21));
        poly(face(i,1.12,31.8,.044),null,'#fffef3aa',max(.7,s*.115));
        for(const y of [.12,32.54]){
          const a=face(i,y,y+.46,0);
          poly(a,ramp(a[0],a[1],chrome),'#475753',.68);
          line([a[3],a[2]],'#fffff6bb',.8);
        }
        if(shot)shot.finish.panel(view,f,i);
        else if(i===0){
          poly(ventHole,ramp(ventHole[0],ventHole[3],['#252926','#070c0e','#030908']),'#161d18',1.2);
          line(ventHole.slice(0,2),'#e3dfd1',1.5);
          const a=face(0,1.4,10.4,.106);
          line([a[3],a[2]],'#524e40',.8);
        }
      });
    }
    if(shot&&!shot.drumOnly)shot.finish.seams(view);
    alpha(shot?.drumOnly?0:opened,()=>{
      for(const x of [-12,12])line([[x,.14,12],[x,33,12]],'#fbead0b0',s*.18);
      line([[-12,.21,12],[12,.21,12]],'#b7c4b9',s*.36);
      line([[-12,33,12],[12,33,12]],'#fff1d1',.8);
    });
    alpha(lidOpacity,()=>{
      const cover=squares(lid+.36,12.2);
      for(let i=0;i<4;i++)if(near(i)){
        const f=face(i,lid-.19,lid+.38);
        poly(f,ramp(f[0],f[1],chrome),'#adb5aa',.65);
      }
      const mouth=circle(lid+.36,10);
      poly(cover,metal(15,iron),'#c6ccc3',1,[mouth]);
      poly(cover,this.grain,null,0,[mouth]);
      if(shot)shot.finish.plate(view,cover,mouth);
      band(lid+.34,lid+1.08,10.45,metal(10.5,iron),'#939787');
      poly(circle(lid+1.08,10.45),metal(10.5,chrome),'#d2cec4',.85,[circle(lid+1.08,10)]);
      for(let j=0;j<10;j++){
        const a=j*TAU/10;
        dot([10.88*sin(a),lid+.45,10.88*cos(a)],.23,'#ccccba');
        dot([10.88*sin(a),lid+.45,10.88*cos(a)],.1,'#303a3b');
      }
    });
    if(fire>0){
      const height=(3+air*11.8)*(1-.84*accessory)*fire;
      alpha(part(2.53,2.98),()=>{
        // The front arc of the mouth masks the column, even as the camera turns.
        c.beginPath();c.moveTo(ox-10*s,0);
        for(const point of circle(lid+1.08,9.95,frontA,frontB))c.lineTo(...pos(point));
        c.lineTo(ox+10*s,0);c.closePath();
        c.clip();drawFire();
      });
      alpha(exposure,()=>{
        shine([0,lid+1.8,0],11,['#ffad345a','#ee50092b','#f4400000'],.48);
        shine([0,lid+height*.42,0],13,['#ff8a1524','#ff610714','#ff620000'],1);
      });
      alpha(exposure*(1-accessory*.88),()=>{
        for(let i=0;i<this.quality.detail.sparks;i++){
          const t=(time*(.26+.12*sin(i*5))+i*.623)%1;
          const x=(7-3*t)*sin(i*9.73)+t*2*sin(t*6+i);
          alpha(1-t,()=>dot([x,lid+3+t*height*1.15,cos(i*2.44)*3],.06+.06*(1-t),'#ffbe59'));
        }
      });
    }
    this.ctx3={s,pos,poly,alpha,line,metal,band,ring,dot,shine,ramp,angle,time,view,finish:shot?.finish};
    if(vent>0)this.streams(vent,shot?.inlet??air,time);
    if(accessory>0){
      const base=lid+.45+(current==='grill'?9:4)*(1-fitted);
      alpha(unit(accessory*1.7),()=>current==='grill'?this.grill(base,accessory):this.kettle(base,accessory));
    }
    if(shot)shot.finish.annotate(view,shot);
  }
  streams(fade,air,time){
    const {alpha,poly,line,dot,s,pos}=this.ctx3;
    const c=this.c;
    function path(points,t){
      const u=unit(t)*(points.length-1),i=min(points.length-2,Math.floor(u)),v=u-i;
      const a=points[max(0,i-1)],b=points[i],d=points[i+1],e=points[min(i+2,points.length-1)];
      return b.map((n,k)=>n+.5*v*((d[k]-a[k])+v*((2*a[k]-5*n+4*d[k]-e[k])+v*(-a[k]+3*n-3*d[k]+e[k]))));
    }
    function flow(points,hue,id){
      const curve=Array.from({length:46},(_,i)=>path(points,i/45));
      line(curve,hue+'59',1.2);
      const density=air<.35?1:air<.8?2:3;
      for(let i=0;i<density;i++){
        const t=(time*(.16+.24*air)+i/density+id*.27)%1;
        const trace=Array.from({length:9},(_,j)=>path(points,max(0,t-(8-j)*.018)));
        alpha(.3+air*.7,()=>{
          line(trace,hue+'38',max(3,s*.61));line(trace,hue,max(1.6,s*.25));
          dot(path(points,t),.21,'#fffeed');
        });
      }
      const [x,y]=pos(path(points,.98)),[u,v]=pos(path(points,.92));
      c.save();c.translate(x,y);c.rotate(atan2(y-v,x-u));c.scale(max(.8,s/10),max(.8,s/10));
      c.beginPath();c.moveTo(4,0);c.lineTo(-4,-4);c.lineTo(-2,0);c.lineTo(-4,4);c.closePath();c.fillStyle=hue;c.fill();c.restore();
    }
    alpha(fade,()=>{
      const opening=1.3+air*7.5;
      poly([[-9.45,1.4,12],[9.45,1.4,12],[9.45,1.4+opening,12],[-9.45,1.4+opening,12]],'#45cdff20','#76e6ffad',1.2);
      for(const side of [-1,1]){
        const level=1.5+opening*.46;
        const x=side*10.85;
        flow([[side*4,level,19],[side*5,level,12],[side*8,3,4],[x,5,1],[x,9.6,0],[side*8.6,12.8,0],[side*5,13.25,.2]],'#64deff',side);
        flow([[x,8.4,.3],[x,15,.3],[x,23,.3],[x,27,.3],[side*9,27.5,.7],[side*4,27.5,.8]],'#ffda59',2+side);
        flow([[side*3.1,19,3],[side*3.9,22.4,3],[side*2.3,25.5,3],[side*2,29,2.7],[side*1.4,32,.3]],'#ff834d',4+side);
      }
    });
  }

  grill(y,progress){
    const {line,ring,s,angle,alpha,pos,dot,band,metal,finish,view}=this.ctx3;
    const c=this.c;
    const top=y+3.35;
    for(let j=0;j<4;j++){
      const a=PI/4+j*PI/2;
      const foot=[10.93*sin(a),y,10.93*cos(a)];
      const leg=[foot,[foot[0],top,foot[2]]];
      line(leg,'#343830',s*.56);line(leg,'#bcafa1',s*.19);
    }
    band(top-.19,top+.2,12.26,metal(12.26,chrome),'#251d16');
    for(let i=-9;i<=9;i++){
      const x=i*1.25,z=sqrt(12.15**2-x*x);
      const bar=[[x,top,-z],[x,top,z]];
      line(bar,'#2a211c',max(1,s*.28));line(bar,'#dbceba',max(.72,s*.13));
    }
    ring(top+.2,12.25,'#eadfcd',max(.9,s*.16));
    const mist=()=>{
      if(view.fire<=0 || set<.9)return;
      const count=view.quality.detail.steam;
      c.save();
      for(let i=0;i<count;i++){
        const w=grillMist(this.food,view.time,i,count);
        const [x,y]=pos([w.x,top+w.y,w.z]),r=w.size*s;
        c.save();c.translate(x,y);c.scale(i%2?-1:1,1);
        c.globalAlpha*=w.opacity*view.fire;
        c.drawImage(wispTexture(),-r*.69,-r,r*1.38,r*2);c.restore();
      }
      c.restore();
    };
    const set=at(progress,.31,1);
    alpha(set,()=>{
      if(this.food==='beef'||this.food==='chicken'){
        drawRoast(view,this.food,top+.18,set);
        mist();
        return;
      }
      const rand=random(29);
      const ears=[-1,0,1].sort((a,b)=>sin(angle)*(a-b));
      for(const j of ears){
        const x=j*5.21,base=top+2.56+(1-set)*(4+j);
        const length=j?14.4:16.8;
        line([[x,base,-length/2],[x,base,length/2]],'#9a4a0d',s*3.5);
        dot([x,base,length/2+.5],1.38,'#dba960');
        dot([x,base,length/2+.72],.85,'#f9d691');
        for(let i=0;i<17;i++){
          const z=(i/16-.5)*length;
          const rad=1.9-.52*(abs(i-8)/8)**3;
          const kernels=finish?(this.quality.level===0?12:18):14;
          for(let k=0;k<kernels;k++){
            const theta=k*TAU/kernels+.035*(i%2);
            const lighting=sin(theta)*sin(angle)*.85+cos(theta)*.42;
            if(lighting<-.32)continue;
            const [px,py]=pos([x+rad*sin(theta),base+rad*cos(theta),z]);
            const brown=rand()<.125;
            const light=unit(.32+.61*cos(theta)+.22*rand());
            if(finish){
              finish.kernel(view,px,py,brown,light);
              continue;
            }
            c.fillStyle=brown?'#77340a':'rgb('+Math.round(173+82*light)+','+Math.round(76+116*light)+',24)';
            c.beginPath();c.ellipse(px,py,s*.52,s*.49,angle,0,TAU);c.fill();
            if(light>.5&&!brown){
              c.fillStyle='#ffed9199';c.beginPath();c.ellipse(px-s*.12,py-s*.17,s*.24,s*.14,0,0,TAU);c.fill();
            }
          }
        }
      }
      mist();
    });
  }

  kettle(y,progress){
    const {poly,line,ring,band,metal,s,angle,alpha,dot,pos,time,finish,view}=this.ctx3;
    const c=this.c;
    const base=y+3.5;
    for(let j=0;j<3;j++){
      const a=j*TAU/3;
      const frame=[[11.4,y],[11.4,base],[6.8,base]].map(([r,h])=>[sin(a)*r,h,cos(a)*r]);
      line(frame,'#111a19',s*.94);line(frame,'#a8aca3',s*.52);
    }
    ring(y+.33,11.4,'#c4c6b9',s*.23);
    const set=at(progress,.21,1);
    alpha(set,()=>{
      const h=base+(1-set)*2;
      if(finish)return finish.kettle(view,h);
      const handle=Array.from({length:35},(_,i)=>[8*cos(i*PI/34),h+9+10.8*sin(i*PI/34),0]);
      line(handle,'#1c211e',s*.98);line(handle,'#756f61',s*.42);line(handle.slice(10,25),'#292e29',s*1.41);
      const spout=[[-6.6,h+4,.2],[-10.7,h+6,.2],[-12.6,h+11,.2],[-14,h+11.9,.2]];
      line(spout,'#4c514c',s*2.1);line(spout,'#aaa396',s*1.5);line(spout,'#f1e7d4',s*.39);
      const wall=[[0,7.7],[.4,8.8],[1.5,9.45],[6.6,9.7],[8.1,9.4],[9.4,8.6],[10.7,6.25]];
      for(let i=1;i<wall.length;i++){
        const [a,r]=wall[i-1],[b,q]=wall[i];
        const surface=[...circle(h+a,r,angle-PI/2,angle+PI/2),...circle(h+b,q,angle+PI/2,angle-PI/2)];
        poly(surface,metal(10,i<3?iron:chrome));
        poly(surface,this.grain);
        if(i===3)poly(surface,'#43321848');
      }
      poly(circle(h+10.65,6.3),metal(6.3,silver),'#343a33');
      band(h+10.55,h+11,6.55,metal(7,chrome),'#232620');
      poly(circle(h+11,6.55),metal(6.5,iron),'#d3cfc2');
      poly(circle(h+11.46,5.3),metal(5.5,silver));
      band(h+11.45,h+12.96,1.4,'#222522');
      poly(circle(h+13,1.46),'#42443d');
      for(const x of [-7.37,7.37])dot([x,h+9,2.5],.48,'#261f18');
      for(let j=0;j<8;j++){
        const r=(j*.124+time*.27)%1;
        const [x0,y0]=pos([-14+.8*sin(time+r*4+j),h+12.5+r*7,.2]);
        const radius=s*(.45+1.45*r);
        const g=c.createRadialGradient(x0,y0,0,x0,y0,radius);
        g.addColorStop(0,'rgba(230,255,246,'+(.32*(1-r))+')');g.addColorStop(1,'#e7fffa00');
        c.fillStyle=g;c.fillRect(x0-radius,y0-radius,2*radius,2*radius);
      }
    });
  }
}
