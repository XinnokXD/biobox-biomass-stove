import { mix, smooth } from './inside-timeline.js';
import { createFireColumn } from './fire-column.js';

const {sin,cos,PI,max,min}=Math;
export const palette=['#62dcff','#ffda63','#ff9248','#ff5c46'];
const tau=2*PI;
function line(c,points,color,weight=1){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineWidth=weight;c.strokeStyle=color;c.stroke();
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function label(c,x,y,text,color,size,anchor='left'){
  c.save();c.font='600 '+size+'px Space,Thai,sans-serif';
  const width=c.measureText(text).width+18;
  x=anchor==='right'?x-width:x;
  c.fillStyle='#051513df';c.strokeStyle=color+'88';c.lineWidth=.8;
  c.beginPath();c.roundRect(x,y-size*.96,width,size*1.92,7);c.fill();c.stroke();
  c.fillStyle=color;c.textBaseline='middle';c.fillText(text,x+9,y+1);
  c.restore();return width;
}

function anatomy(c,{w,h,pos,shot},size){
  c.save();c.globalAlpha=shot.marks;
  const items=[
    [[9,34+shot.lift*41,3],'Ø 20',1],
    [[-8,21+shot.split*31.5,1],'Ø 19.6 × 26',-1],
    [[10,17,12],'24 × 24 × 33',1]
  ];
  for(const [point,text,side] of items){
    const [x,y]=pos(point);
    if(y<0||y>h)continue;
    const edge=w*.5+side*min(w*.48,h*.48);
    const offset=max(16,min(h-16,y-(side>0?1:-1)*h*.045));
    const ink='#ffcb93';
    line(c,[[x,y],[x+side*12,offset],[edge,offset]],ink+'ae');
    dot(c,x,y,5,'#f4a95e44');dot(c,x,y,2.5,ink);
    label(c,edge,offset,text,ink,size,side>0?'right':'left');
  }
  c.fillStyle='#d4e7dc';c.textAlign='center';c.font='500 '+size+'px Space';
  c.fillText('cm',max(22,w*.5-min(w*.43,h*.44)),max(22,h*.072));
  c.restore();
}

function stream(c,color,path,t,unit,air){
  const curve=[];
  // Projected cubic splines follow the actual sides and holes of the drum.
  for(let i=0;i<path.length-1;i++){
    const a=path[max(0,i-1)],b=path[i],d=path[i+1],e=path[min(path.length-1,i+2)];
    for(let j=0;j<12;j++){
      const v=j/12;
      curve.push(b.map((x,k)=>x+.5*v*(d[k]-a[k]+v*(2*a[k]-5*x+4*d[k]-e[k]+v*(3*x-3*d[k]+e[k]-a[k])))));
    }
  }
  curve.push(path.at(-1));
  line(c,curve,'#03090873',unit*4.5);line(c,curve,color+'a6',unit*1.7);
  const n=curve.length;
  for(let k=0;k<(air<.45?1:2);k++){
    const at=Math.floor(n*((t+k*.48)%1));
    if(at>1){
      const part=curve.slice(max(0,at-7),at+1);
      line(c,part,color+'46',unit*7);line(c,part,color,unit*2.8);
      dot(c,...curve[at],unit*1.75,'#fff7da');
    }
  }
  const [x,y]=curve[n-1],[u,v]=curve[n-4];
  c.save();c.translate(x,y);c.rotate(Math.atan2(y-v,x-u));c.scale(unit,unit);
  c.fillStyle=color;c.beginPath();c.moveTo(3,0);c.lineTo(-7,-5);c.lineTo(-4,0);c.lineTo(-7,5);c.fill();c.restore();
}

function flow(c,{pos,h,w,shot,time,visible,front}){
  const a=shot.air,t=time*(.13+.28*a),s=max(.75,min(w/380,h/420,1.65));
  c.save();c.globalAlpha=shot.flow*visible;
  const opening=1.4+9*a;
  const face=[[-9.5,1.4,12],[9.5,1.4,12],[9.5,opening,12],[-9.5,opening,12]].map(pos);
  line(c,[...face,face[0]],palette[0]+'9c',1);
  c.fillStyle='#65ddff1c';c.fill();
  for(const sign of [-1,1]){
    const point=p=>pos([p[0]*sign,p[1],p[2]||0]);
    const draw=(i,points)=>stream(c,palette[i],points.map(point),t+i*.145+.06*sign,s,a);
    draw(0,[[3.9,2.1+3*a,17],[5,2+3*a,11],[9,3,3],[10.95,6],[10.75,11.8],[8.9,12.9],[5.5,13]]);
    draw(1,[[10.9,9],[10.95,17],[10.9,24],[10.55,26.9],[8.7,27.15],[4.4,27.15]]);
    draw(2,[[2.9,7+front,4],[3.1,23,3],[2,26,3],[2.15,29,3],[1.45,31.4,3]]);
  }
  const band=Array.from({length:45},(_,i)=>pos([-6.5+i*13/44,7+front+.19*sin(i*1.9+time*2),6]));
  line(c,band,'#ff29196c',8*s);line(c,band,palette[3],2.3*s);
  c.restore();
}

// Matching bark and char textures share the same cross-section, so the
// moving reaction front transforms each existing branch in place.
function bundle(charred) {
  let seed=971;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const page=document.createElement('canvas');page.width=940;page.height=720;
  const c=page.getContext('2d');
  c.fillStyle=charred?'#100e0e':'#2d160b';c.fillRect(0,0,940,720);
  for(let j=0;j<15;j++){
    for(let i=-1;i<=4;i++){
      const r=23+random()*13,len=135+random()*193;
      c.save();c.translate(i*195+random()*90,700-j*49+random()*14);
      c.rotate((random()-.5)*.48);c.scale(random()>.5?1:-1,1);
      const g=c.createLinearGradient(0,-r,0,r);
      const colors=charred?['#171616','#605852','#37302d','#191618','#090909']:['#53331f','#d7a469','#965a32','#713617','#341c10'];
      colors.forEach((color,n)=>g.addColorStop(n*.25,color));
      c.fillStyle=g;c.beginPath();c.roundRect(-len/2,-r,len,2*r,11);c.fill();
      for(let k=0;k<61;k++){
        const x=(random()-.5)*len*.89,y=(random()-.5)*r*1.85;
        const l=4+random()*min(len*.3,len*.5-x);
        line(c,[[x,y],[x+l*.4,y+random()*4],[x+l,y+random()*2]],random()>.38?'#0e030355':charred?'#dfc6a524':'#ffebaa4d',.6+random()*2.4);
      }
      for(let k=0;k<6;k++){
        const x=(random()-.5)*len*.9;
        line(c,[[x,-r*.92],[x+random()*12,-r*.42],[x-3,0],[x+random()*11,r*.82]],charred?'#100a09b0':'#53311c18',charred?3:1);
      }
      c.translate(len/2-3,0);c.scale(.2+.56*random(),1);
      dot(c,0,0,r,'#160e0a');
      dot(c,0,0,r*.92,charred?'#302d2c':'#d7a66c');
      for(let k=1;k<6;k++){
        c.strokeStyle=charred?'#14100da0':'#77472588';c.lineWidth=1.55;
        c.beginPath();c.arc(1,2,k*r*.155,0,tau);c.stroke();
      }
      line(c,[[0,0],[-4,8],[2,r*.91]],'#1e0b0896',1.8);
      c.restore();
    }
  }
  return page;
}
function macroView(c,state,art,size) {
  const {w,h,labels,shot,time,quality,portRadius}=state;
  const wide=min(w*.96,h*1.12),tall=min(h*.95,wide*1.22);
  const x=(w-wide)/2,y=(h-tall)/2;
  const ratio=portRadius/Math.hypot(w,h);
  c.save();
  c.beginPath();c.arc(w/2,h/2,portRadius,0,tau);c.clip();
  c.fillStyle='#091a17';c.fillRect(0,0,w,h);
  c.translate(x,y);
  c.beginPath();c.roundRect(0,0,wide,tall,20);c.clip();
  c.fillStyle='#140d0b';c.fill();
  const top=tall*.26,bottom=tall*.96;
  const hot=mix(top,bottom,(15.6-state.front)/15.6);
  art.wood??=bundle(false);art.coal??=bundle(true);art.fire??=createFireColumn();
  const mouth=art.fire(time,.72,1,0,0,quality.detail.flameWidth);
  c.drawImage(mouth,0,top-tall*.69,wide,tall*.73);
  c.drawImage(art.wood,0,top,wide,bottom-top);
  const boundary=Array.from({length:92},(_,i)=>[i*wide/91,hot+tall*(.009*sin(i*1.8)+.012*sin(i*.47)+.007*cos(i*2.3))]);
  c.save();line(c,[[0,top],...boundary,[wide,top]],'#0000',0);c.clip();
  c.drawImage(art.coal,0,top,wide,bottom-top);c.restore();
  c.save();c.globalCompositeOperation='lighter';
  for(const [stroke,ink] of [[.22,'#971d071b'],[.115,'#ea260a42'],[.05,'#ff390870'],[.014,'#ff7c15c4']])line(c,boundary,ink,tall*stroke);
  for(let i=0;i<100;i++){
    const [px,py]=boundary[(i*13)%91],age=(time*.38+i*.618)%1;
    c.globalAlpha=(1-age)*.9;
    dot(c,px+sin(i+age*7)*wide*.014,py-(i%3?.034:.25)*age*tall,tall*(.0015+.004*(1-age)),i%3?'#ff8d25':'#ff4f18');
  }
  c.restore();
  const shade=c.createRadialGradient(wide*.5,tall*.49,0,wide*.5,tall*.49,max(wide,tall)*.68);
  shade.addColorStop(.19,'#00000000');shade.addColorStop(1,'#080808e6');
  c.fillStyle=shade;c.fillRect(0,0,wide,tall);
  c.globalAlpha=smooth((ratio-.18)/.2);
  const f=min(size*1.07,tall/16);
  for(const [key,py,color] of [['flame',.145*tall,'#ffb06b'],['char',(hot+top)/2,'#f4e7d5'],['front',hot,'#ff9c69'],['wood',(hot+bottom)*.5,'#ffdaa2']]){
    const left=key==='front'||key==='flame';
    const px=wide*(left?.055:.945),end=wide*(left?.45:.58);
    line(c,[[px,py],[end,py]],color+'bb');dot(c,end,py,3,color);
    label(c,px,py,labels[key],color,f,left?'left':'right');
  }
  c.restore();
}
export class Illustration{
  constructor(surface){
    this.el=surface;this.c=surface.getContext('2d');
  }
  draw(state){
    const {w,h,shot,macro,pos,portRadius,behind,visible}=state,c=this.c;
    const dpr=min(devicePixelRatio,2,1600/max(w,h));
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(this.el.width!==width||this.el.height!==height){this.el.width=width;this.el.height=height}
    c.setTransform(width/w,0,0,height/h,0,0);c.clearRect(0,0,w,h);
    c.lineCap=c.lineJoin='round';
    const size=min(16,max(11,min(w/29,h/27)));
    if(shot.marks>0)anatomy(c,state,size);
    if(shot.flow>0&&visible>0)flow(c,state);
    if(shot.port>.05&&!behind){
      const [x,y]=pos([0,19.8,9.8]);
      c.save();c.globalAlpha=shot.port;
      c.beginPath();c.arc(x,y,max(5,portRadius+2),0,tau);
      c.strokeStyle='#ffc080';c.lineWidth=2;c.stroke();c.restore();
    }
    if(macro)macroView(c,state,this,size);
  }
}
