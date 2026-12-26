import { Vector3 } from 'three';

// Software view for devices without WebGL2. Share the studio camera, dimensions,
// orbit controls, animation state and particle positions with the WebGL scene.
export class CanvasView {
  constructor(stove) {
    this.stove = stove;
    this.domElement = document.createElement('canvas');
    this.ctx = this.domElement.getContext('2d');
    this.domElement.dataset.view = 'illustration';
  }
  setSize(width, height) {
    const ratio = Math.min(devicePixelRatio, 2);
    this.domElement.width = width * ratio;
    this.domElement.height = height * ratio;
    this.domElement.style.width = width + 'px';
    this.domElement.style.height = height + 'px';
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.w = width;
    this.h = height;
  }
  dispose() {}
  render(scene, camera) {
    const {ctx: c, stove: model, w, h} = this;
    const {mode, fire, airflow, cutaway, explode} = model.state;
    const wire = mode === 'blueprint', heat = mode === 'thermal';
    const edge = wire ? '#92deff' : heat ? '#ffdd85' : '#ebf5f8';
    const bottom = model.outerGroup.position.y, top = bottom + 3.3;
    const core = model.innerGroup.position.y + .68, lid = model.lidGroup.position.y + 3.35;
    const v = new Vector3();
    const project = ([x,y,z]) => {
      v.set(x,y,z).project(camera);
      return [(v.x+1)*.5*w,(1-v.y)*.5*h];
    };
    const path = (points, fill, stroke=edge, width=1, closed=true) => {
      c.beginPath();
      points.forEach((p,i) => i ? c.lineTo(...project(p)) : c.moveTo(...project(p)));
      if (closed) c.closePath();
      if (fill) {c.fillStyle=fill;c.fill();}
      if (stroke) {c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
    };
    const arc = (y,r,from=0,to=Math.PI*2,n=56) => Array.from({length:n+1},(_,i)=>{
      const angle = from + (to-from)*i/n;
      return [r*Math.sin(angle),y,r*Math.cos(angle)];
    });
    const ramp = (a,b,colors) => {
      const gradient = c.createLinearGradient(...project(a),...project(b));
      colors.forEach((color,i) => gradient.addColorStop(i/(colors.length-1),color));
      return gradient;
    };
    const dot = (p,r,color) => {
      c.beginPath();c.arc(...project(p),r,0,Math.PI*2);c.fillStyle=color;c.fill();
    };
    const square = (y,r) => [[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]];
    c.clearRect(0,0,w,h);
    path(arc(bottom-.06,2.2),'#020a0b58','#b6e5f02b');
    path(arc(bottom-.06,2.36),null,'#ff934859');
    if (explode>.05) {
      c.setLineDash([4,7]);path([[0,bottom,0],[0,lid,0]],null,'#ffc08a8c');c.setLineDash([]);
    }
    const cam = camera.position;
    const corners = square(bottom,1.2);
    const wall = (i,near) => {
      if (i===0 && cutaway) return;
      const [x,,z] = corners[i], [X,,Z] = corners[(i+1)%4];
      if (near !== ((x+X)*cam.x+(z+Z)*cam.z>2.88)) return;
      const face = [[x,bottom,z],[X,bottom,Z],[X,top,Z],[x,top,z]];
      let colors = i%2 ? ['#6a6d68','#a19c92','#7a7772'] : ['#b4ada4','#e0d9cf','#aaa499','#dfd9d1'];
      if (!near) colors = ['#253438','#475058'];
      if (heat) colors = ['#006fb6','#595ade','#c4464e','#ff8e31'];
      const fill = wire ? '#248ee02b' : ramp(face[0],face[2],colors);
      path(face,fill,edge,1.2);
      const rim = (y0,y1,margin) => [[x+(X-x)*margin,y0,z+(Z-z)*margin],[X+(x-X)*margin,y0,Z+(z-Z)*margin],[X+(x-X)*margin,y1,Z+(z-Z)*margin],[x+(X-x)*margin,y1,z+(Z-z)*margin]];
      path(rim(bottom+.09,top-.11,.036),null,'#21353f6b',1.4);
      path(rim(bottom+.11,top-.09,.043),null,'#ffffff70',1);
      if (i===0) {
        path(rim(bottom+.14,bottom+1.04,.104),heat?'#0d2853':'#071013',edge);

      }
    };
    path(square(bottom,1.2),'#152026');
    for (let i=0;i<4;i++) wall(i,false);
    const angle = Math.atan2(cam.x,cam.z), a = angle-Math.PI/2, b=angle+Math.PI/2;
    const drum = [...arc(core,.98,a,b),...arc(core+2.6,.98,b,a)];
    const metal = ramp(drum[0],drum[56],heat ? ['#fb4124','#fff280','#fc5b1e'] : ['#283338','#9bacb1','#d8e2e0','#8d979b','#313b3f']);
    const open = cutaway && cam.z>0;
    path(drum,open?'#232727':wire?'#17a1ec25':metal);
    for(let j=0;j<20;j++){
      const t = 2*Math.PI*j/20;
      if(Math.cos(t-angle)<.14) continue;
      for(let i=0;i<7;i++){
        const y = core+.244+i*.352;
        const hole = Array.from({length:12},(_,k)=>{
          const u = k*Math.PI/6, ang = t+.072*Math.cos(u);
          return [.98*Math.sin(ang),y+.072*Math.sin(u),.98*Math.cos(ang)];
        });
        path(hole,fire && y>core+1.77?'#a45431':'#0b1b20',wire?edge:'#624731',.8);
      }
    }
    if (open) {
      const band = (from,to,palette) => {
        const section=[...arc(core+from,.935,a,b),...arc(core+to,.935,b,a)];
        path(section,ramp(section[0],section[56],palette),null);
      };
      if (fire) {
        band(.04,1.11,heat?['#065698','#2591af']:['#513425','#b78353','#65452c']);
        band(1.11,1.19,['#e25812','#fffda6','#ff7928']);
        band(1.19,1.63,heat?['#b43316','#fe9a32']:['#221e1a','#493b32','#171a1a']);
        path(arc(core+1.63,.934),'#342d29','#815136');
        for(let j=0;j<6;j++) for(let i=0;i<12;i++){
          const t=a+(.5+i+.15*Math.sin(j))*Math.PI/12, y=core+.14+j*.17;
          const chip=(offset,dy)=>[.94*Math.sin(t+offset),y+dy,.94*Math.cos(t+offset)];
          path([chip(-.1,-.03),chip(.07,.055),chip(.1,.015),chip(-.06,-.065)],heat?'#77afc0':'#d8a36988',null);
        }
      }
      for(const dir of [-1,1]){
        const first=angle+dir*.75, last=angle+dir*Math.PI/2;
        path([...arc(core,.98,first,last),...arc(core+2.6,.98,last,first)],wire?'#184662aa':metal);
        for(let r=0;r<7;r++) for(let col=0;col<2;col++) {
          const y=core+.244+r*.352;
          const theta=first+dir*(.16+.32*col);
          const p=arc(y,.98,theta-.091,theta+.091,14);
          p.forEach((xyz,i)=>xyz[1]+=.063*Math.sin(Math.PI*i/14));
          path([...p,...p.slice().reverse().map(([x,cy,z])=>[x,2*y-cy,z])],'#102326',null);
        }
      }
      path(arc(core+.03,.98,a,b),null,edge,2.2,false);
    }
    if (cam.y > core+2.6) path(arc(core+2.6,.98),fire?'#8e3415':'#11191d',edge,2);
    for (let i=0;i<4;i++) wall(i,true);
    if (cutaway) path([corners[0],[-1.2,top,1.2],[1.2,top,1.2],corners[1]],null,'#ffb963',2,false);
    path(square(lid,1.24),wire?'#259de542':heat?'#f69636':'#536067',edge,1.6);
    path(arc(lid+.04,1.11),'#172126',edge);
    path(arc(lid+.1,1),wire?'#12283a':fire && explode<.3?'#bd4917':'#111b1e',edge,2);
    for(let j=0;j<8;j++)dot([Math.sin(j*Math.PI/4)*1.075,lid+.06,Math.cos(j*Math.PI/4)*1.075],2,edge);
    const scale = h/camera.position.distanceTo(model.controls.target);
    const particles = (points, draw) => {
      const attr = points.geometry.attributes.position;
      for(let i=0;i<attr.count;i++) draw([attr.getX(i),attr.getY(i),attr.getZ(i)],i);
    };
    if(fire) {
      // Project the bases on the rim so the flame stays attached during orbit.
      const time=model.reducedMotion.matches?0:model.clock.elapsedTime;
      const intensity=model.state.flameLevel===2 ? 1 : .73;
      const height=model.state.top==='open'?intensity*1.48:.36;
      for (let j=0;j<14;j++) {
        const phi = j*2.4, swirl=time*4.3+phi;
        const xx=.53*Math.cos(phi), zz=.48*Math.sin(phi);
        const [x,y] = project([xx,lid+.11,zz]);
        const [u,v] = project([xx*.72,lid+.11+height*(.81+.21*Math.sin(swirl)),zz*.76]);
        const span=scale*.24, sway=scale*.13*Math.cos(swirl);
        const flame=c.createLinearGradient(x,y,u,v);
        flame.addColorStop(0,'#ffd074df');flame.addColorStop(.46,'#ff9126bd');flame.addColorStop(1,'#f752154d');
        c.fillStyle=flame;c.beginPath();c.moveTo(x-span,y);
        c.bezierCurveTo(x-span*1.6,y+(v-y)*.32,u+sway*2,v+(y-v)*.32,u-sway,v);
        c.bezierCurveTo(u+sway*3,v+(y-v)*.48,x+span*.8,y+(v-y)*.6,x+span,y);
        c.quadraticCurveTo(x,y+span*.5,x-span,y);c.fill();
      }
      c.globalCompositeOperation='lighter';
      particles(model.flamePoints,(p,i)=>{
        const [x,y]=project(p), r=scale*.44*(1-model.flameParticles[i].y/3);
        const glow=c.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,model.state.top==='open'?'#ff740a30':'#ff66060c');glow.addColorStop(1,'#fa420000');
        c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
      });
      particles(model.sparkPoints,p=>dot(p,1.1,'#ff9148b0'));
      c.globalCompositeOperation='source-over';
    }
    if (model.state.top === 'grill') {
      path(arc(lid+.33,1.23),null,edge,2.6);
      for(let j=-8;j<=8;j++) {
        const x = j*.14, z = Math.sqrt(1.23**2-x*x);
        path([[x,lid+.33,z],[x,lid+.33,-z]],null,edge,1.7,false);
      }
    } else if (model.state.top === 'boil') {
      path(arc(lid+.17,1.07),null,edge,3);
      for(let j=0;j<3;j++) {
        const angle = j*Math.PI*2/3, x=Math.sin(angle), z=Math.cos(angle);
        path([[x*.54,lid+.09,z*.54],[x*1.21,lid+.09,z*1.21],[x*1.21,lid+.39,z*1.21],[x*.54,lid+.39,z*.54]],'#839094',edge,1.5);
      }
    }
    if(model.airflowGroup.visible) particles(model.airflowPoints,(p,i)=>{
      dot(p,2.8,model.airParticles[i].tint);
    });
  }
}
