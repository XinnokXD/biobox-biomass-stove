import * as T from 'three';
import { BiomassStoveViewer } from './stove3d.js';
import { clamp, mix, frontAt } from './inside-timeline.js';
import { Illustration } from './inside-art.js';

const {sin,cos,PI,min,max}=Math;
const unitY=new T.Vector3(0,1,0);
const piece=new T.Object3D(),axis=new T.Vector3(),tint=new T.Color();

// The drum is 19.6 cm wide. Each row is a bundle of short, alternating
// lengths, cut to the chord at its offset inside the circular grate.
function fuelBed(parent) {
  const wood=document.createElement('canvas');
  wood.width=128;wood.height=256;
  const brush=wood.getContext('2d');
  brush.fillStyle='#cfbfac';brush.fillRect(0,0,128,256);
  for(let i=0;i<960;i++){
    brush.fillStyle=i%2?'#38190644':'#ffefca44';
    brush.fillRect(64+64*sin(271*i),128+128*cos(i*127),1+cos(i*23),17+16*sin(i*.18));
  }
  const bark=new T.CanvasTexture(wood);
  bark.colorSpace=T.SRGBColorSpace;
  const geo=new T.CylinderGeometry(.89,1,1,12);
  const side=new T.MeshStandardMaterial({map:bark,roughness:1});
  const end=new T.MeshStandardMaterial({roughness:.86,color:0xe1b16f});
  const sticks=[];
  for(let row=0;row<10;row++){
    const theta=row*1.63+.29;
    for(let col=-4;col<=4;col++){
      const i=sticks.length;
      const r=.073+.011*sin(i*61);
      const offset=col*.175+.012*cos(i);
      const length=2*Math.sqrt(.847**2-offset**2);
      sticks.push({offset,length,theta,r,y:.815+row*.151+.018*cos(i*39),i});
    }
  }
  const mesh=new T.InstancedMesh(geo,[side,end,end],sticks.length);
  parent.add(mesh);
  mesh.frustumCulled=false;
  return (fuel,fire,front)=>{
    mesh.visible=fuel>0;
    if(!mesh.visible)return;
    let count=0;
    for(const {i,theta,y,offset,length,r} of sticks){
      const land=clamp(fuel*1.9-i*.9/sticks.length);
      if(!land)break;
      const a=theta+1.4*(1-land),dy=1-land*land;
      const tilt=sin(i*8.6)*(.04+.64*dy);
      // Rotating both the offset and axis keeps the logs inside the lip.
      piece.position.set(-sin(a)*offset,mix(y,4.86,dy),cos(a)*offset);
      piece.quaternion.setFromUnitVectors(unitY,axis.set(cos(a),tilt,sin(a)).normalize());
      piece.scale.set(r*min(land*10,1),length,r*min(land*10,1));
      piece.updateMatrix();mesh.setMatrixAt(i,piece.matrix);
      const distance=y-.7-front/10;
      tint.set(fire>.08&&distance>0?0x302a25:i%2?0xc18147:0x986239).multiplyScalar(.82+.18*cos(i*7));
      if(fire>.05&&Math.abs(distance)<.13)tint.lerp(new T.Color(0xff490b),.7*fire);
      mesh.setColorAt(i,tint);count++;
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    if(count)mesh.instanceColor.needsUpdate=true;
  };
}

function fading(group) {
  // The studio shares metals across walls, so only clone the moving face.
  const copies=new Map();
  group.traverse(obj=>{
    if(!obj.isMesh)return;
    if(!copies.has(obj.material)){
      const m=obj.material.clone();m.transparent=true;
      copies.set(obj.material,m);
    }
    obj.material=copies.get(obj.material);
  });
  return opacity=>{
    group.visible=opacity>.005;
    for(const mat of copies.values())mat.opacity=opacity;
  };
}

export class FilmScene {
  constructor(surface,overlay,repaint) {
    const m=this.m=new BiomassStoveViewer(surface,{
      manualRender:repaint,interactive:false,enableOrbit:false,initialFire:false
    });
    m.camera.near=.018;
    m.controls.minDistance=3;m.controls.maxDistance=44;
    m.controls.enableDamping=false;
    m.controls.addEventListener('change',()=>{if(m.controls.enabled)repaint()});
    this.art=new Illustration(overlay);
    this.fuel=fuelBed(m.innerGroup);
    this.front=fading(m.frontWallGroup);
    this.skin=fading(m.innerCylFull);
    // Aim a real hole in the centre row towards the camera for the push-in.
    m.innerCylFull.rotation.y=-PI/20;
    this.heat=new T.PointLight(0xff5314,0,1.6,1.8);
    m.scene.add(this.heat);
    this.orbit=null;
    this.projector=new T.Vector3();
    new ResizeObserver(()=>{this.orbit=null;repaint()}).observe(surface);
  }
  reset(){this.orbit=null}
  draw(shot,time,now,moving,labels) {
    const m=this.m,{camera,controls,quality,renderer}=m;
    const w=m.container.clientWidth,h=m.container.clientHeight;
    if(!w||!h)return;
    if(!moving)quality.pause();
    if((moving&&quality.sample(now))||this.width!==w||this.height!==h){
      m._onResize();this.width=w;this.height=h;
    }
    const {fire,split,lift,push,port,air,burn,open,section,focus}=shot;
    const free=focus!==undefined;
    const gl=renderer.isWebGLRenderer;
    const target=controls.target;
    camera.fov=24-14*split;
    const scale=min(w/(42+5*split),(h-(free?26:0))/(shot.frame+(free?4:0)));
    const distance=h/(20*scale*Math.tan(PI*camera.fov/360));
    if(!free||this.orbit!==focus) {
      controls.enabled=false;
      target.set(0,mix(shot.center/10,1.98,port)-(free?1.3/scale:0),0);
      const d=.98+(distance-.98)*Math.pow(.075/(distance-.98),push);
      const e=shot.elevation,a=shot.angle;
      camera.position.set(d*sin(a)*cos(e),target.y+d*sin(e),d*cos(a)*cos(e));
      camera.lookAt(target);camera.updateProjectionMatrix();
      if(free) {
        controls.minDistance=distance*.57;
        controls.maxDistance=distance*1.65;
        controls.update();controls.enabled=true;
      }
      this.orbit=focus;
    }
    camera.updateMatrixWorld();
    const eye=camera.position.clone().sub(target);
    const angle=Math.atan2(eye.x,eye.z),elevation=Math.asin(eye.y/eye.length());
    const front=frontAt(burn);
    const visible=clamp((Math.cos(angle)-.42)*2.45);
    const macro=push>.21;
    const shotScale=gl?scale:scale*distance/(eye.length()-.98*Math.min(1,push*4));
    let pos;
    if(gl){
      pos=([x,y,z])=>{
        const pt=this.projector.set(x/10,y/10,z/10).project(camera);
        return [(pt.x+1)*w/2,(1-pt.y)*h/2];
      };
    }
    const zoom=gl?Math.max(.01,eye.length()-.98):distance*scale/shotScale;
    const portRadius=h*.078/(zoom*2*Math.tan(camera.fov*PI/360));
    const behind=macro&&portRadius>=Math.hypot(w,h)*.51;
    if(!behind&&gl){
      m.grill.visible=!!shot.grill;
      if(shot.grill)m.setFood(shot.grill);
      m.outerGroup.visible=m.lidGroup.visible=!shot.drumOnly;
      m.shadow.position.y=shot.drumOnly?.64:-.015;
      m.innerGroup.position.y=3.15*split;m.lidGroup.position.y=4.1*lift;
      m.guideLineMat.opacity=.39*split;
      this.front(1-open);m.cutawayOutline.visible=open>.55;
      this.skin(1-section);m.innerCylCut.visible=section>.05;
      this.fuel(shot.fuel,fire,front);
      m.flameGroup.visible=m.fireLight.visible=fire>.01;
      m.halo.visible=quality.level>0;
      m.halo.material.opacity=fire*(.05+.05*air+.01*sin(time*11));
      const u=m.column.material.uniforms;
      u.raySteps.value=quality.detail.raySteps;u.t.value=time;
      u.strength.value=fire*(.55+.48*air);
      u.height.value=fire*(shot.grill?1.18+.31*air:1.03+1.58*air);
      m.updateVapour(shot.grill?'grill':'open',time,quality.detail.steam,fire);
      m.fireLight.position.set(.12*sin(time*6.2),shot.grill?3.42:2.87,.08*sin(time*4.1));
      m.fireLight.intensity=fire*(.45+air)*(.85+.06*sin(time*10));
      this.heat.position.set(0,.7+front/10,.81);
      this.heat.intensity=.24*fire*(.75+air*.35);
      renderer.render(m.scene,camera);
    }else if(!behind){
      const stage=renderer.stage;
      const s=min(shotScale,max(w,h)*.6);
      const frame={...shot,angle,elevation,front,installed:shot.grill?1:0,open:open*visible,section:section*visible,
        flow:0,scale:s,origin:h/2+s*target.y*10*cos(elevation),finish:renderer.finish};
      const top=shot.grill?'grill':'open';
      stage.food=shot.grill;
      stage.draw(4,time,air,top,top,1,0,frame);
      pos=stage.ctx3.pos;
    }
    this.art.draw({shot,time,pos,w,h,front,visible,labels,quality,portRadius,macro,behind});
    m.container.parentNode.style.setProperty('--glow',fire.toFixed(2));
  }
}
