import {portions,rackMesh,crust} from './grill-food.js';
import * as T from 'three';

// Randomness is seeded so the same sheet of tin survives navigation and reloads.
function randomSource(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

export function tinTexture() {
  const random=randomSource(91);
  const sheet=document.createElement('canvas');
  sheet.width=768;sheet.height=896;
  const c=sheet.getContext('2d');
  const base=c.createLinearGradient(0,0,760,165);
  ['#656059','#a5a299','#cecabe','#aaa89c','#bdb6a8','#827f76','#928c81'].forEach((color,i)=>base.addColorStop(i/6,color));
  c.fillStyle=base;c.fillRect(0,0,768,896);
  const image=c.getImageData(0,0,768,896),d=image.data;
  for(let n=0;n<d.length;n+=4){
    const tone=(random()-.5)*37;
    d[n]+=tone;d[n+1]+=tone;d[n+2]+=tone;
  }
  c.putImageData(image,0,0);
  for(let i=0;i<9500;i++){
    c.fillStyle=random()>.54?'#2b21152b':'#fffdef38';
    c.fillRect(random()*768,random()*896,random()**4*148+1,random()*1.25);
  }
  for(let i=0;i<1800;i++){
    const x=random()*768,y=random()*896,edge=Math.min(x,y,768-x,896-y);
    const size=.35+random()**5*(edge<29?17:3.1);
    c.fillStyle=random()>.79?'#fffced69':edge<29?'#66331466':'#472c1b55';
    c.beginPath();c.ellipse(x,y,size,.36*size+.23,random()-.5,0,Math.PI*2);c.fill();
  }
  for(const [offset,color] of [[0,'#21190e6e'],[4,'#fff8e1a1'],[8,'#4a403733']]){
    c.strokeStyle=color;c.lineWidth=4;c.beginPath();
    c.roundRect(21+offset,22+offset,726-2*offset,852-2*offset,11);c.stroke();
  }
  for(let i=0;i<430;i++){
    const x=random()*768,y=random()*896,spot=1+random()**3*4;
    c.strokeStyle=random()<.38?'#fff9e872':'#361f1266';
    c.lineWidth=spot*.46;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()**3*94,y+random()*12-6);c.stroke();
  }
  const aging=c.createLinearGradient(0,0,0,896);
  for(const [u,tint] of [[0,'#241300b0'],[.046,'#17120530'],[.13,'#532e0b00'],[.89,'#38170000'],[1,'#38170080']])aging.addColorStop(u,tint);
  c.fillStyle=aging;c.fillRect(0,0,768,896);
  // Small patches of oxidation collect under the folded rim and at the feet.
  for(let i=0;i<180;i++){
    const x=random()*768,y=random()>.45?random()**2*90:896-random()**2*56;
    const wash=c.createRadialGradient(x,y,0,x,y,4+random()*36);
    wash.addColorStop(0,'#51260933');wash.addColorStop(1,'#65301400');
    c.fillStyle=wash;c.fillRect(x-40,y-40,80,80);
  }
  const tex=new T.CanvasTexture(sheet);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}

// Model-space flame volume. Integrate translucent sheets along the viewing ray.
// Warm, dense sections absorb light from behind instead of adding white blobs.
export function flameVolume() {
  const side=256,random=randomSource(591);
  const data=new Uint8Array(side*side);
  for(let i=0;i<data.length;i++)data[i]=random()*256;
  const noise=new T.DataTexture(data,side,side,T.RedFormat);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
  const material=new T.ShaderMaterial({
    uniforms:{raySteps:{value:10},t:{value:0},noiseField:{value:noise},height:{value:2.5},strength:{value:1}},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec3 start;
      void main(){
        start=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D noiseField;
      uniform float height,strength,t;
      uniform int raySteps;
      varying vec3 start;
      float noise(vec3 p){
        vec3 cell=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 q=(cell.xy+f.xy+vec2(37.,17.)*cell.z+.5)/256.;
        return mix(texture2D(noiseField,q).r,texture2D(noiseField,q+vec2(37.,17.)/256.).r,f.z)-.5;
      }
      void main(){
        vec3 ro=cameraPosition-vec3(0.,2.18,0.);
        vec3 dir=normalize(start-ro);
        float endY=((dir.y<0.?0.:height)-start.y)/(dir.y+0.00001);
        float endR=-2.*dot(start.xz,dir.xz)/max(.0001,dot(dir.xz,dir.xz));
        if(start.y>2.89||start.y<.001){
          float d=dot(start.xz,dir.xz);
          float l=max(.0001,dot(dir.xz,dir.xz));
          endR=(-d+sqrt(max(0.,d*d+l*(.81-dot(start.xz,start.xz)))))/l;
        }
        float span=min(endR,endY);
        float offset=0.;
        if(start.y>height){
          if(dir.y>=0.)discard;
          offset=(height-start.y)/dir.y;
        }
        float stepSize=(span-offset)/float(raySteps);
        if(stepSize<=0.)discard;
        vec4 outColor=vec4(0.);
        for(int i=0;i<10;i++){
          if(i>=raySteps)break;
          vec3 p=start+dir*(offset+stepSize*(float(i)+.5));
          float v=clamp(p.y/height,0.,1.);
          vec3 u=p*vec3(2.65,1.42,2.65)-vec3(0.,t*2.7,0.);
          float bend=noise(u*.86);
          p.xz+=v*vec2(.19*sin(4.*v-2.5*t)+.24*bend,.096*cos(3.*v-t*3.4));
          float n=noise(u*2.14+1.7*bend)+.44*noise(4.52*u+vec3(.9,1.,.65)*bend*3.);
          float r=length(p.xz);
          float g=.79-.75*v-r+(.34+.22*v)*n+.27*bend;
          float sheet=1./(1.+pow(abs(g-.07)*13.,2.));
          float fade=smoothstep(-.18,.08,g)*(1.-smoothstep(.76,1.,v))*(1.-smoothstep(.68,.91,length(p.xz)));
          float power=(.28+sheet*.95+max(g,0.)*.66)*strength;
          float a=1.-exp(-stepSize*fade*(power*5.2+.54));
          vec3 color=mix(vec3(.94,.125,.01),vec3(1.,.59,.037),smoothstep(.14,.9,power));
          color=mix(color,vec3(1.,.92,.47),smoothstep(.84,1.44,power)*(1.-.52*v));
          outColor+=vec4(color*a,a)*(1.-outColor.a);
        }
        if(outColor.a<.009)discard;
        gl_FragColor=vec4(outColor.rgb/outColor.a,outColor.a);
      }`
  });
  const mesh=new T.Mesh(new T.CylinderGeometry(.9,.9,2.9,64).translate(0,1.45,0),material);
  mesh.position.y=2.18;mesh.renderOrder=3;
  return mesh;
}

// Rolled vertical seams, pressed edges and the folded lip of the intake.
export function foldedEdges(viewer, steel, dark, thermal, wire) {
  const bar=(parent,x,y,z,length,axis,r,mat)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(r,r,length,12),mat);
    if(axis==='x')mesh.rotation.z=Math.PI/2;
    if(axis==='z')mesh.rotation.x=Math.PI/2;
    mesh.position.set(x,y,z);
    viewer._registerPartMesh(mesh,parent===viewer.frontWallGroup?'intake':'outer',thermal,wire);
    parent.add(mesh);
  };
  for(const sign of [-1,1]){
    for(const z of [-1.177,1.177])bar(viewer.outerGroup,sign*1.18,1.66,z,3.29,'y',.038,steel);
    bar(viewer.frontWallGroup,sign*.963,.59,1.204,.9,'y',.015,dark);
    for(const y of [.055,3.247]){
      bar(viewer.outerGroup,sign*1.198,y,0,2.38,'z',.034,steel);
      bar(viewer.outerGroup,0,y,sign*1.198,2.38,'x',.034,steel);
    }
  }
  for(const y of [1.12,3.20]){
    bar(viewer.frontWallGroup,0,y,1.2,2.21,'x',.014,steel);
    for(const x of [-1.2,1.2])bar(viewer.outerGroup,x,y,0,2.21,'z',.014,steel);
  }
  for(const y of [.14,1.04])bar(viewer.frontWallGroup,0,y,1.202,1.93,'x',.014,dark);
}

export function cookware(viewer,add,steel,dark) {
  const kettle=viewer.stand;
  const aluminum=new T.MeshStandardMaterial({color:0x999486,roughness:.32,metalness:.86,envMapIntensity:.6});
  const profile=[[0,0],[.72,0],[.89,.09],[.98,.26],[.99,.63],[.96,.81],[.91,.9],[.69,1.05],[.63,1.08],[0,1.08]];
  add(kettle,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),64),[0,3.74,0],[0,0,0],aluminum);
  add(kettle,new T.CylinderGeometry(.27,.64,.12,48),[0,4.87,0]);
  add(kettle,new T.CylinderGeometry(.155,.098,.15,32),[0,4.99,0],[0,0,0],dark);
  const curve=(pts,r,m)=>add(kettle,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),32,r,12,false),[0,0,0],[0,0,0],m);
  curve([[-.86,4.52,0],[-.8,5.18,0],[-.48,5.56,0],[0,5.68,0],[.48,5.56,0],[.8,5.18,0],[.86,4.52,0]],.043,dark);
  curve([[-.51,5.54,0],[0,5.68,0],[.51,5.54,0]],.085,dark);
  const spout=curve([[-.79,4.04,0],[-1.08,4.26,0],[-1.4,4.83,0],[-1.61,4.93,0]],.13,aluminum);
  spout.material.side=T.DoubleSide;
  for(const x of [-.85,.85]){
    add(kettle,new T.CylinderGeometry(.075,.075,.04,16),[x,4.55,.23],[Math.PI/2,0,0],dark);
  }
  add(kettle,new T.CircleGeometry(.108,20),[-1.615,4.93,0],[0,-1.57,.1],dark);
  viewer.meals={corn:new T.Group()};
  viewer.grill.add(viewer.meals.corn);
  viewer.state.food='corn';
  const random=randomSource(450);
  const kernel=new T.SphereGeometry(1,7,5);
  const colors=['#fbd36e','#f4aa35','#dc8928','#ffc65a','#993e13'].map(v=>new T.Color(v));
  for(let i=-1;i<=1;i++){
    const cob=new T.Group();cob.position.set(i*.53,3.925,0);cob.rotation.y=.14;
    viewer.meals.corn.add(cob);
    add(cob,new T.CylinderGeometry(.179,.173,1.61,20),[0,0,0],[Math.PI/2,0,0],new T.MeshStandardMaterial({color:0xab641d}));
    const seeds=new T.InstancedMesh(kernel,new T.MeshStandardMaterial({roughness:.65,envMapIntensity:.32,color:0xb69677}),16*17);
    const point=new T.Object3D();
    for(let j=0;j<16*17;j++){
      const k=Math.floor(j/16),a=(j%16+k*.14)*Math.PI/8;
      point.position.set(.193*Math.cos(a),.193*Math.sin(a),.091*(k-8));
      point.rotation.z=a;point.scale.set(.055,.043,.056);point.updateMatrix();
      seeds.setMatrixAt(j,point.matrix);
      seeds.setColorAt(j,colors[random()>.92?4:Math.floor(random()*4)]);
    }
    cob.add(seeds);
  }
}

// Build a menu item only when selected. Its local frame moves with the rack.
export function roast(food){
  const group=new T.Group();
  for(const portion of portions(food)){
    const {xyz,uv,triangles}=rackMesh(portion,68,40);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    const {pixels,width,height}=crust(portion);
    const map=new T.DataTexture(pixels,width,height);
    map.colorSpace=T.SRGBColorSpace;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;
    map.generateMipmaps=true;map.needsUpdate=true;
    const material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.002,roughness:.39,metalness:0,envMapIntensity:.29,color:0xc7ab91});
    const mesh=new T.Mesh(geometry,material);
    mesh.position.y=3.701;mesh.scale.setScalar(.1);group.add(mesh);
  }
  return group;
}
