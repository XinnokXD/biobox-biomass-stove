// The presentation uses the same measured geometry as the scrolling cutaway.
// Grain and wear live in the local coordinates of each panel as it turns.
const {PI,cos,sin,abs,min,max}=Math;
const TAU=2*PI;
function stops(g,colors){
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function brushedSteel(){
  const tile=document.createElement('canvas');
  const n=tile.width=tile.height=640;
  const c=tile.getContext('2d');
  let seed=74;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pixels=c.createImageData(n,n);
  for(let k=0;k<pixels.data.length;k+=4){
    const value=random()<.49?245:18;
    pixels.data[k]=value;pixels.data[k+1]=value;pixels.data[k+2]=value;
    pixels.data[k+3]=random()*23;
  }
  c.putImageData(pixels,0,0);
  for(let i=0;i<8400;i++){
    const x=random()*n,y=random()*n,wide=random();
    c.fillStyle=random()<.5?'#32251d19':'#fffff51c';
    c.fillRect(x,y,wide**5*110+1,.3+random()*.8);
  }
  for(let i=0;i<540;i++){
    const x=random()*n,y=random()*n;
    const edge=min(x,n-x,y,n-y)<29;
    const r=.4+random()**3*(edge?12:3);
    c.fillStyle=edge?'#512a1355':'#492f1a3b';
    c.beginPath();c.ellipse(x,y,r,r*(.2+random()*.53),random()*.8-.4,0,TAU);c.fill();
  }
  for(let i=0;i<100;i++){
    const x=random()*n,y=random()*n;
    c.strokeStyle=random()>.5?'#fbf5d24d':'#432b1f30';c.lineWidth=random()*.8+.2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()**4*95,y+random()*8-4);c.stroke();
  }
  return tile;
}
function mapPanel(c,pos,[a,b,,d],w,h){
  const [x,y]=pos(d),[u,v]=pos(a),[m,n]=pos(b);
  c.transform((m-u)/w,(n-v)/w,(u-x)/h,(v-y)/h,x,y);
}
export class ShowFinish {
  constructor(){
    this.grain=brushedSteel();
    this.labels=Array.from(document.querySelectorAll('#show-measures > div'));
  }
  stage({c,w,h,s,ox,oy,se,ce,fire,time,shine,quality}){
    const glint=fire*(.87+.095*sin(time*9)+.035*sin(time*16));
    if(quality.level>0)shine([0,23,0],32,['#91dcbe23','#63d1c211','#3fa19200'],.9);
    if(fire)shine([0,33,0],24,['rgba(255,117,25,'+glint*.24+')','#f979220c','#ff6a0500'],.83);
    c.save();c.translate(ox,oy);
    // Ground the can with an elliptical, blackened steel turntable.
    const radius=s*19.25,deep=se*radius,thick=.95*s*ce;
    const ellipse=(r,dy,fill,edge,width=1)=>{
      c.beginPath();c.ellipse(0,dy,r*radius,r*deep,0,0,TAU);
      if(fill){c.fillStyle=fill;c.fill()}
      if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
    };
    c.save();c.scale(1,max(.19,se));
    c.fillStyle=stops(c.createRadialGradient(0,0,0,0,0,radius*1.42),['#000908db','#010707e6','#0108089c','#02090700']);
    const extent=radius*1.42;
    c.fillRect(-extent,-extent,extent*2,extent*2);c.restore();
    const wall=stops(c.createLinearGradient(-radius,0,radius,0),
      ['#374a46','#182322','#050d0e','#232f2b','#0b1415','#030809','#38453e']);
    ellipse(1,thick,wall,'#b8e1cf25');
    c.fillStyle=wall;c.fillRect(-radius,0,radius*2,thick);
    ellipse(1,0,stops(c.createLinearGradient(0,-deep,0,deep),['#415652','#102425','#1c2e2d','#142222']),'#bce2d164',.85);
    ellipse(.951,0,null,'#99cebf4a',.7);
    c.save();c.scale(1,se);
    c.beginPath();c.arc(0,0,radius,0,TAU);c.clip();
    if(quality.level===2){c.globalAlpha=.59;c.drawImage(this.grain,-radius,-radius,2*radius,2*radius)}
    c.globalAlpha=1;
    c.fillStyle=stops(c.createRadialGradient(-s,0,0,0,0,radius*.97),['#010908','#010706fa','#020808a6','#02080800']);
    c.fillRect(-radius,-radius,2*radius,2*radius);
    c.restore();
    const line=stops(c.createLinearGradient(-radius,0,radius,0),['#f0974e00','#ff974b90','#ffd69f','#ff974bb3','#f0974e00']);
    c.strokeStyle=line;c.lineWidth=max(1,s*.105);
    c.beginPath();c.ellipse(0,0,radius*.996,deep,0,0,PI);c.stroke();
    c.restore();
  }
  panel(view,face,side){
    const {c,pos,angle,time,fire}=view;
    const width=480,height=655;
    const facing=cos(angle-side*PI/2);
    if(abs(facing)<.002)return;
    c.save();mapPanel(c,pos,face,width,height);
    // Cold reflected skylight and a warm grazing reflection from the lip.
    const sweep=sin(angle-side*PI/2)*147;
    const metal=stops(c.createLinearGradient(-70+sweep,0,width+120+sweep,height*.39),
      ['#555c5a','#c4c6b9','#898a83','#b5b5ab','#f3ecda','#b3afa2','#858888','#4c5757']);
    c.fillStyle=metal;c.fillRect(0,0,width,height);
    c.fillStyle=stops(c.createLinearGradient(0,0,0,height),
      ['#0f0900a3','#52462b05','#45464000','#18323327','#14170e5f']);
    c.fillRect(0,0,width,height);
    const bottom=side===0?426:626;
    const emboss=(inset,color,weight,dy=0)=>{
      c.beginPath();c.roundRect(inset,31+dy,width-2*inset,bottom-31,10);
      c.strokeStyle=color;c.lineWidth=weight;c.stroke();
    };
    emboss(26,'#fff9e860',10,3);emboss(26,'#2b282045',7,-1);emboss(26,'#2d211336',2,-4);
    emboss(26,'#fff9ee8a',2,3);
    if(view.quality.level>0)c.drawImage(this.grain,0,0,width,height);
    // Rolled side seams, the dark crease at each shoulder, and spot welds.
    for(const direction of [1,-1]){
      c.save();if(direction<0){c.translate(width,0);c.scale(-1,1)}
      c.fillStyle=stops(c.createLinearGradient(0,0,15,0),
        ['#464a47','#e5e3d5','#a09e94','#3f423b','#f1eede','#9b9c9290','#817a5d00']);
      c.fillRect(0,0,15,height);
      for(let y=62;y<height-10;y+=107){
        c.beginPath();c.arc(16,y,2.6,0,TAU);c.fillStyle='#2a231d6b';c.fill();
        c.beginPath();c.arc(16,y+1,2,0,PI);c.fillStyle='#fffde175';c.fill();
      }
      c.restore();
    }
    c.fillStyle='rgba(7,22,24,'+max(0,.57*(1-facing)) +')';c.fillRect(0,0,width,height);
    const flicker=(.88+.07*sin(time*10)+.05*sin(time*17))*fire;
    const highlight=stops(c.createLinearGradient(0,0,0,123),
      ['rgba(255,155,61,'+flicker*.56+')','rgba(255,111,20,'+flicker*.09+')','#f60a0000']);
    c.fillStyle=highlight;c.fillRect(0,0,width,124);
    if(side===0){
      // 19 × 9 cm intake, with a lip folded back into the shadowed cavity.
      c.fillStyle='#fff4db93';c.fillRect(48,449,384,183);
      c.fillStyle=stops(c.createLinearGradient(40,50,433,50),['#32332c','#817a68','#6a5845','#252321']);
      c.fillRect(49,448,382,182);
      c.fillStyle=stops(c.createLinearGradient(0,450,0,629),['#0d0c08','#05090a','#010507','#101515']);
      c.fillRect(52,451,376,174);
      c.fillStyle=stops(c.createLinearGradient(0,574,0,629),['#12121000','#39393486']);
      c.beginPath();c.moveTo(52,626);c.lineTo(117,583);c.lineTo(375,583);c.lineTo(428,626);c.fill();
      c.fillStyle='#fff4d999';c.fillRect(51,628,378,2.4);
      c.fillStyle='#141511ac';c.fillRect(48,444,384,5);
    }
    c.restore();
  }
  seams({s,angle,opened,line,metal,alpha}){
    for(let i=0;i<4;i++){
      if(cos(angle-i*PI/2)<=0)continue;
      const corners=[[-12,12],[12,12],[12,-12],[-12,-12]];
      const [x,z]=corners[i],[a,b]=corners[(i+1)%4];
      alpha(i===0?1-opened:1,()=>{
        for(const y of [.41,32.48]){
          const rail=dy=>[[x,y+dy,z],[a,y+dy,b]];
          line(rail(0),'#424239',s*.83);line(rail(.06),metal(14,['#777b76','#d0cdbe','#67695e','#c1bfb5','#5c605a']),s*.62);
          line(rail(.22),'#fff7e5ae',s*.105);
        }
      });
    }
  }
  plate({c,pos,trace,fire,time,angle,s,line},cover,mouth){
    c.save();c.beginPath();trace([cover,mouth]);c.clip('evenodd');
    mapPanel(c,pos,cover,480,480);
    c.fillStyle=stops(c.createLinearGradient(0,0,480,480),['#1b1e21','#686760','#323638','#656259']);
    c.fillRect(0,0,480,480);c.drawImage(this.grain,0,0,480,480);
    c.fillStyle=stops(c.createRadialGradient(240,240,195,240,240,242),
      ['#170d09c9','#4d2b1869','#42332c00']);
    c.fillRect(0,0,480,480);
    const hot=fire*(.8+.12*sin(time*11)+.07*sin(time*19));
    c.fillStyle=stops(c.createRadialGradient(240,240,194,240,240,292),
      ['rgba(255,122,27,'+hot*.88+')','rgba(224,82,20,'+hot*.17+')','#210d0000']);
    c.fillRect(0,0,480,480);
    c.restore();
    for(let i=0;i<4;i++)if(cos(angle-i*PI/2)>0){
      line([cover[i],cover[(i+1)%4]],'#181914',s*.32);
      line([cover[i],cover[(i+1)%4]],'#c9c7ba',s*.09);
    }
  }
  stick({c,pos,s,angle,quality},a,b,char,i){
    // Project each twig along its own axis so the grain stays attached.
    if((a[0]-b[0])*sin(angle)+(a[2]-b[2])*cos(angle)>0)[a,b]=[b,a];
    const [x,y]=pos(a),[u,v]=pos(b);
    const length=Math.hypot(u-x,v-y)/s;
    const tilt=Math.atan2(v-y,u-x);
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
    const bark=char?['#2e201b','#665244','#2f2926','#1a1614','#0f0d09']:
      ['#553318',i%2?'#daa664':'#c08c54','#916038','#6b4125','#2e180c'];
    c.fillStyle=stops(c.createLinearGradient(0,-1,0,1),bark);
    c.beginPath();c.roundRect(-.6,-.93,length+1.14,1.86,.62);c.fill();
    for(let j=1;j<9;j+=quality.level===0?4:1){
      const sy=sin(11*i+32*j)*.8,t=cos(i+j)*.2+.24;
      c.strokeStyle=char?(j%4?'#120d09a6':'#cc572a70'):(j%2?'#44200677':'#f4c38280');
      c.lineWidth=.036+(j%3)*.017;
      c.beginPath();c.moveTo(length*t,sy);c.lineTo(length*(t+.14),sy+.1*sin(j));c.lineTo(length*(t+.46),sy+.04);c.stroke();
    }
    c.translate(length,0);c.scale(max(.2,1-length/12),1);
    for(const [r,color] of [[.94,'#24170d'],[.79,char?'#332721':'#b98751'],[.6,char?'#211811':'#d39d5c'],[.35,char?'#1c1612':'#bf844b']]){
      c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=color;c.fill();
    }
    c.restore();
  }
  kernel({c,s,angle,quality},x,y,brown,light){
    // On small drawing buffers one kernel is only a few pixels across.
    // Preserve its silhouette and shading without a gradient per kernel.
    if(quality.level===0){
      c.fillStyle=brown?'#904009':light<.3?'#bd6616':light<.6?'#e8871a':light<.85?'#ffad29':'#ffcf58';
      c.beginPath();c.arc(x,y,s*.57,0,TAU);c.fill();return;
    }
    const size=s*.48;
    c.fillStyle=stops(c.createRadialGradient(x-size*.32,y-size*.48,0,x,y,size*1.17),
      brown?['#bb6921','#7f3708','#552006']:['#ffe587','#f7ac28','#ae4c06']);
    c.beginPath();c.ellipse(x,y,size,size*.95,angle,0,TAU);c.fill();
    if(light<.72){c.fillStyle='rgba(70,22,2,'+(.72-light)*.72+')';c.fill()}
  }
  steam({c,s,pos,time,quality},point,jet){
    const [x,y]=pos(point);
    c.save();
    for(let j=0;j<(jet?35:62)*quality.detail.scale;j++){
      const t=(j*.618+time*(jet?.45:.31))%1;
      const push=t*t*(sin(t*6.5-time*2.7)*1.35+.53*sin(j*9));
      const dx=jet?-t*3.2+push:sin(j*7.2)*3.7+push*2.5;
      const px=x+dx*s,py=y-(.5+t*(jet?7.7:5.6))*s;
      const r=s*(.39+t*1.52+(jet?0:.53));
      const g=c.createRadialGradient(px,py,0,px,py,r);
      g.addColorStop(0,'rgba(239,253,245,'+(jet?.095:.038)*sin(PI*t)+')');
      g.addColorStop(1,'#e5eee500');c.fillStyle=g;
      c.fillRect(px-r,py-r,r*2,r*2);
    }
    c.restore();
  }
  kettle(view,y){
    const {c,s,pos,angle,line,poly,metal,dot,fire,time}=view;
    const loop=(r,h,start=0,end=TAU)=>Array.from({length:55},(_,i)=>{
      const a=start+(end-start)*i/54;
      return [sin(a)*r,y+h,cos(a)*r];
    });
    const arc=(r,h)=>loop(r,h,angle-PI/2,angle+PI/2);
    const handle=Array.from({length:61},(_,i)=>[8.15*cos(i*PI/60),y+8.9+11.3*sin(i*PI/60),0]);
    line(handle,'#100e0d',s*.68);line(handle,'#b7b2a0',s*.23);
    line(handle.slice(15,46),'#161a17',s*1.24);
    line(handle.slice(16,45).map(([x,h,z])=>[x,h+.27,z]),'#706854',s*.19);
    const spout=()=>{
      const path=Array.from({length:25},(_,i)=>{
        const t=i/24;
        return [-7.2-8*(t+.05*sin(t*TAU)),y+3.8+8.1*t*t*(3-2*t),0];
      });
      for(let i=1;i<25;i++){
        const width=3.9-i*.107;
        const from=path[i-1],to=path[i];
        const [x0,y0]=pos(from),[x1,y1]=pos(to);
        const a=Math.atan2(y1-y0,x1-x0);
        const dx=sin(a)*s*width*.5,dy=-cos(a)*s*width*.5;
        const shade=stops(c.createLinearGradient(x1-dx,y1-dy,x1+dx,y1+dy),
          ['#37332e','#77776a','#eee6d2','#a2a397','#504c45']);
        line([from,to],shade,s*width);
      }
      const [x0,y0]=pos(path[24]);
      c.fillStyle='#272625';c.strokeStyle='#deddd0';c.lineWidth=s*.16;
      c.beginPath();c.ellipse(x0,y0,s*.89,s*.32,-.18,0,TAU);c.fill();c.stroke();
      this.steam(view,path[24],true);
    };
    if(sin(angle)>=0)spout();
    const silver=['#343532','#b7b4a7','#85897e','#ede6d5','#b8b8ab','#727675','#45463e','#969486','#565449'];
    const shape=[[0,7.4],[.28,8.5],[.7,9.12],[1.45,9.59],[2.6,9.8],[5.8,9.8],[7.3,9.56],[8.5,8.97],[9.45,8.1],[10.3,6.55],[10.82,6.28]];
    const flank=[];
    for(const [h,r] of shape)flank.push(arc(r,h)[0]);
    flank.push(...arc(6.28,10.82));
    for(const [h,r] of shape.slice().reverse())flank.push(arc(r,h)[54]);
    flank.push(...arc(7.4,0).reverse());
    poly(flank,metal(10,silver));
    c.save();c.beginPath();view.trace([flank]);c.clip();
    const [x,base]=pos([0,y,0]);
    const shade=stops(c.createLinearGradient(x,base-11*s,x,base+3*s),
      ['#1d181076','#fffceca8','#f9f7f136','#67675833','#533b1f27','#2f1c0e59','#170b08cc','#140b08eb']);
    c.fillStyle=shade;c.fillRect(x-11*s,base-13*s,22*s,20*s);
    c.drawImage(this.grain,x-11*s,base-13*s,22*s,17*s);
    const glow=c.createRadialGradient(x,base+3*s,0,x,base+3*s,9*s);
    glow.addColorStop(0,'rgba(244,84,6,'+fire*(.63+.09*sin(time*12))+')');glow.addColorStop(1,'#ff950000');
    c.fillStyle=glow;c.fillRect(x-11*s,base-6*s,22*s,12*s);
    c.restore();
    line(arc(8.47,.29),'#fd993c99',s*.1);
    poly(loop(6.52,10.7),metal(7,silver),'#222619',s*.14);
    line(arc(6.48,10.73),'#efe6ce',s*.1);
    poly([...arc(6.17,10.95),...arc(2.34,12.08).reverse()],metal(6,silver));
    poly(loop(2.4,12.08),metal(4,silver));
    poly([...arc(1.34,12),...arc(1.75,13.55).reverse()],metal(1.7,['#131511','#50473a','#13140f']));
    poly(loop(1.75,13.55),metal(2,['#535349','#2e302a']),'#928773',.5);
    for(const side of [-1,1]){
      line([[side*8.14,y+10.25,.41],[side*8.1,y+8.38,2.34]],'#494234',s*.69);
      dot([side*8.1,y+8.38,2.34],.49,'#c6baa6');
      dot([side*8.1,y+8.38,2.34],.29,'#282623');
    }
    if(sin(angle)<0)spout();
  }
  annotate({c,w,h,s,pos,ox,oy,ce,angle,core,lid},shot){
    const gap=shot.split;
    if(!shot.notes||gap<.05)return;
    // Leader lines share the object's projection and track its movement.
    const compact=w<540;
    const [x,y]=pos([12,17,12]);
    const points=[[ox+9*s,oy-s*ce*lid],[ox-9.8*s,oy-s*ce*(core+15)],[max(x,ox+11*s),y]];
    const pad=max(6,min(w*.037,28));
    this.labels.forEach((el,i)=>{
      const [px,py]=points[i];
      const left=i===1;
      const dx=left?1:-1;
      const yPos=max(23,min(h-24,py+(i===0?min(37,h*.053):i===2?-h*.035:0)));
      const lineEnd=left?pad:w-pad;
      el.style.top=yPos+'px';el.style[left?'left':'right']=pad+'px';
      el.style.textAlign=left?'left':'right';
      const lineY=yPos+(compact?18:23);
      c.save();c.globalAlpha=shot.noteAlpha;
      c.beginPath();c.moveTo(px,py);c.lineTo(px-dx*min(21,s*3),lineY);c.lineTo(lineEnd,lineY);
      c.strokeStyle='#ffbf7ca8';c.lineWidth=1;c.stroke();
      c.beginPath();c.arc(px,py,3,0,TAU);c.fillStyle='#ffc688';c.fill();c.restore();
    });
  }
}
