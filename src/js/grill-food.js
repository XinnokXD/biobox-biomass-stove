// Shared rack coordinates, in cm. Each ring runs from the underside over
// the crown and back. The taper at the end of a drumstick forms the bone.
const {sin,cos,PI,abs,max,min,pow}=Math;
const sq=x=>x*x;
const clamp=x=>min(1,max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const signed=(n,k)=>Math.sign(n)*pow(abs(n),k);
const cuts={
  beef:[[-4.32,.24,15.9,.09],[4.33,-.35,15.4,.115]],
  chicken:[[-6.12,0,14.3,.09],[0,.28,16.3,.065],[6.12,-.06,14.5,.045]]
};
function profile(chicken,u){
  if(!chicken)return pow(max(0,1-pow(abs(2*u-1),3.2)),.39);
  if(u<.655)return Math.sqrt(max(0,1-sq((u-.3275)/.3275)))*(.98-.32*u)+.185*u/.655;
  if(u<.874)return .18+.028*cos(13*(u-.655));
  return .145*(1-(u-.874)/.126)+.253*Math.sqrt(max(0,1-sq((u-.937)/.063)));
}
export function surface(item,u,angle){
  const {chicken,index,x,z,len,turn}=item;
  const span=profile(chicken,u);
  const bone=chicken&&u>=.655;
  const irregular=bone?1:1+.023*sin(u*43+index+angle*3)+.026*cos(8*angle+u*28);
  const radius=(chicken?2.85:3.92)*span*irregular;
  const rise=(chicken?2.64:1.39)*span;
  const along=(u-.5)*len;
  const dx=radius*signed(sin(angle),chicken?.89:.65)+.21*sin(6*u+index);
  const center=chicken?mix(2.72,.97,clamp((u-.39)/.36)):1.44;
  const height=rise*signed(cos(angle),chicken?.88:.43)*irregular;
  return [x+along*sin(turn)+dx*cos(turn),max(0,center+height),z+along*cos(turn)-dx*sin(turn)];
}

// Bake the char, fat, pepper and glaze once. Both renderers sample the same
// surface texture, so the grill marks stay on the meat while it turns.
const width=256,height=192;
function seasoning(item){
  let seed=722+item.index*121;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const pixels=new Uint8ClampedArray(width*height*4);
  const chicken=item.chicken;
  for(let j=0;j<height;j++){
    const a=((j+.5)/height-.5)*PI*2,up=cos(a),side=sin(a);
    for(let i=0;i<width;i++){
      const u=(i+.5)/width,k=(j*width+i)*4;
      const bone=chicken&&u>.638+.006*sin(a*6);
      const uneven=.5+.25*sin(23*u+a*3+item.index)+.25*cos(15*a-u*47);
      const salt=random(),grain=random();
      const x=side*profile(chicken,u),v=u*item.len+.115*uneven;
      const line=n=>clamp((.283-abs(sin(n*1.32)))*6);
      const cross=chicken?line(v+.53*x):max(line(v+x*3.3),line(v-x*3.3));
      const burnt=bone?0:cross*clamp((up-.03)*2)*(.74+.2*grain);
      const rim=!chicken&&side>.84+.08*sin(u*38);
      const base=bone?[237,197,143]:chicken?[215,108,35]:rim?[181,102,49]:[138,67,40];
      const value=.72+.29*uneven+.29*(grain-.5)+.085*sin(u*68+cos(a*8))+.08*up;
      const pepper=salt<.023&&!bone?.4:1;
      const gloss=pow(max(0,cos(a+.56)),8)*(.33+.67*salt)*(grain>.82?105:23);
      for(let channel=0;channel<3;channel++){
        const warm=channel===1&&chicken&&!bone?33*(uneven-.45):0;
        pixels[k+channel]=mix((base[channel]*value+warm+gloss)*pepper,[45,19,9][channel],burnt);
      }
      pixels[k+3]=255;
    }
  }
  return pixels;
}
const cache=new Map();
export function portions(food){
  if(!cache.has(food))cache.set(food,cuts[food].map(([x,z,len,turn],index)=>{
    const item={chicken:food==='chicken',index,x,z,len,turn};
    item.texture=seasoning(item);
    return item;
  }));
  return cache.get(food);
}
export function crust(item){
  return {pixels:new Uint8Array(item.texture.buffer),width,height};
}

export function rackMesh(item,rows,sides){
  const xyz=[],uv=[],triangles=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
    const u=i/rows,v=j/sides;
    xyz.push(...surface(item,u,(v-.5)*PI*2));uv.push(u,v);
    if(i<rows&&j<sides){
      const a=i*(sides+1)+j,b=a+sides+1;
      triangles.push(a,b,a+1,b,b+1,a+1);
    }
  }
  return {xyz,uv,triangles};
}

// A small orthographic depth buffer for the software view. Restrict work to
// the footprint of the rack. The stove itself never needs a pixel readback.
const rasters=new WeakMap();
function raster(c,w,h){
  let r=rasters.get(c);
  if(!r||r.w!==w||r.h!==h){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    r={canvas,ctx,w,h,depth:new Float32Array(w*h),image:ctx.createImageData(w,h)};
    rasters.set(c,r);
  }
  r.depth.fill(-Infinity);r.image.data.fill(0);
  return r;
}

function paint(r,item,s,angle,elevation){
  const {w,h,image,depth}=r;
  const mesh=item.simple??=rackMesh(item,34,22);
  const {xyz,uv,triangles}=mesh,pixels=image.data,texture=item.texture;
  const p=mesh.projected??=new Float32Array(xyz.length);
  const ca=cos(angle),sa=sin(angle),ce=cos(elevation),se=sin(elevation);
  for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],y=xyz[i+1],z=xyz[i+2],d=x*sa+z*ca;
    p[i]=w*.5+(x*ca-z*sa)*s;
    p[i+1]=h*.5+((2.6-y)*ce+d*se)*s;
    p[i+2]=d*ce+y*se;
  }
  for(let i=0;i<triangles.length;i+=3){
    const ia=triangles[i],ib=triangles[i+1],ic=triangles[i+2];
    const a=ia*3,b=ib*3,d=ic*3;
    const x=p[a],y=p[a+1],z=p[a+2],ex=p[b]-x,ey=p[b+1]-y,fx=p[d]-x,fy=p[d+1]-y;
    const det=ex*fy-ey*fx;
    if(det>=-.0001)continue;
    const left=max(0,Math.ceil(min(x,p[b],p[d]))),right=min(w-1,Math.floor(max(x,p[b],p[d])));
    const top=max(0,Math.ceil(min(y,p[b+1],p[d+1]))),bottom=min(h-1,Math.floor(max(y,p[b+1],p[d+1])));
    const u=uv[ia*2],v=uv[ia*2+1];
    for(let py=top;py<=bottom;py++)for(let px=left;px<=right;px++){
      const m=((px-x)*fy-(py-y)*fx)/det,n=((py-y)*ex-(px-x)*ey)/det;
      if(m<-.0001||n<-.0001||m+n>1.0001)continue;
      const id=py*w+px,dist=z+(p[b+2]-z)*m+(p[d+2]-z)*n;
      if(depth[id]>dist)continue;
      depth[id]=dist;
      const U=u+(uv[ib*2]-u)*m+(uv[ic*2]-u)*n;
      const V=v+(uv[ib*2+1]-v)*m+(uv[ic*2+1]-v)*n;
      const tex=4*(min(width-1,max(0,U*width|0))+width*min(height-1,max(0,V*height|0)));
      const light=.87+.34*cos((V-.5)*PI*2)+.08*sin(U*PI);
      pixels[id*4]=texture[tex]*light;pixels[id*4+1]=texture[tex+1]*light;
      pixels[id*4+2]=texture[tex+2]*light;pixels[id*4+3]=255;
    }
  }
}
export function drawRoast(view,food,top,progress){
  const {c,s,pos,angle,se,ce,quality,shine}=view;
  const elevation=Math.asin(se);
  const lift=top+(1-progress)*4;
  const size=max(4,min([7,12,21][quality.level],s*1.65));
  const w=Math.ceil(size*24),h=Math.ceil(size*(6*ce+24*se+1));
  const r=raster(c,w,h);
  for(const item of portions(food)){
    shine([item.x,top,item.z],5.9,['#100401ab','#13040044','#10040100'],.15+se*.56);
    paint(r,item,size,angle,elevation);
  }
  r.ctx.putImageData(r.image,0,0);
  const [x,y]=pos([0,lift+2.6,0]);
  c.drawImage(r.canvas,x-w*s/(2*size),y-h*s/(2*size),w*s/size,h*s/size);
}

// Shared centimetre coordinates for the WebGL sprites and the canvas projection.
// Each wisp starts on a crown. Drift grows as it leaves the food.
export function grillMist(food,time,i,count){
  const beef=food==='beef',chicken=food==='chicken';
  const lanes=beef?2:3,lane=i%lanes;
  const age=(time*(.53+.075*lane)+Math.floor(i/lanes)/Math.ceil((count-lane)/lanes)+lane*.31)%1;
  const phase=lane*4.6+time*2.3-5*age;
  const x=(lane-(lanes-1)*.5)*(beef?8.6:chicken?6.12:5.21);
  const y=beef?2.78:chicken?5.12:4.38;
  return {x:x+age*(1.1+1.36*sin(phase)),y:y+age*9.2,z:(chicken?-2:0)+sin(lane*5+time)*1.3,
    size:2.45+age*3.6,opacity:(beef||chicken ? .17 : .115)*sin(PI*age)*(.8+.2*cos(phase))};
}

// Precompute a soft, split ribbon once. The two renderers move the same
// translucent texture, without repainting a noise field for every particle.
let vapour;
export function wispTexture(){
  if(vapour)return vapour;
  vapour=document.createElement('canvas');
  vapour.width=64;vapour.height=128;
  const c=vapour.getContext('2d'),frame=c.createImageData(64,128);
  for(let y=0;y<128;y++){
    const u=y/128,width=12-7*u,axis=32+6*sin(u*7)+3*cos(u*13);
    for(let x=0;x<64;x++){
      const first=(x-axis)/width,second=(x-axis-8*sin(u*6))/width;
      const density=.63*Math.exp(-first*first)+.37*Math.exp(-2*second*second);
      const index=4*(y*64+x);
      frame.data[index]=frame.data[index+1]=frame.data[index+2]=255;
      frame.data[index+3]=255*density*sin(PI*u)**1.4;
    }
  }
  c.putImageData(frame,0,0);
  return vapour;
}
