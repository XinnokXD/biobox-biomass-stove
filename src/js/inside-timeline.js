// All shot times are editorial seconds. Distances in the film are centimetres.
export const cuts=[0,10,20,32,44];
export const chapterAt=t=>cuts.filter(start=>start<=t).length-1;
export const clamp=x=>Math.max(0,Math.min(x,1));
export const mix=(a,b,k)=>a+(b-a)*k;
export const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export const frontAt=burn=>mix(15.6,2.75,burn);

export function shotAt(t,lab) {
  const at=(a,b)=>smooth((t-a)/(b-a));
  const assemble=at(10,12.5);
  const split=at(3,6.6)*(1-assemble);
  const lift=at(2.2,6)*(1-at(10.5,13));
  const drop=at(12.7,16.6);
  const fire=at(16.85,18.75);
  const overhead=at(10,15.8)*(1-at(19,22.8));
  const open=at(12.7,14.7)*(1-at(16.5,18.8))+at(20,22.5);
  const orbit=mix(-.84,.46,at(-.55,5.3));
  const port=at(32,34.3);
  const push=at(34,37.4);
  const burn=mix(0,.28,at(17,33))+.55*at(37.2,43.8);
  if(t>=44){
    if(lab.part===4)return {
      angle:.42,elevation:.46,grill:lab.food,split:0,lift:0,open:0,section:0,
      flow:0,fuel:1,fire:1,frame:53,center:21,air:lab.air,burn:lab.burn,
      marks:0,port:0,push:0,focus:lab.part
    };
    const exploded=lab.part===3;
    const inside=lab.part===0||lab.part===2;
    return {angle:exploded?.41:.16,elevation:exploded?.22:.18,drumOnly:lab.part===2,split:+exploded,lift:+exploded,open:+inside,
      section:+inside,flow:lab.part===0?1:0,fuel:exploded?0:1,fire:exploded?0:1,
      frame:exploded?87:lab.part===2?45:51,center:exploded?37:lab.part===2?24:21,air:lab.air,burn:lab.burn,
      marks:+exploded,port:0,push:0,focus:lab.part};
  }
  return {
    angle:mix(mix(orbit,-.16,at(10,17)),.055,at(19,24))*(1-port),
    elevation:mix(.32,.148,at(1.7,6))+.068*split+.61*overhead-.148*port,
    frame:47+40*lift+8*at(12,13.6)*(1-at(15.6,18.1))+4*at(18,21),
    center:17+20*lift+6*at(11.1,14.2)-2*at(18,22.4),
    lift,split,open,section:open*(1-port),fuel:drop,fire,air:.75,burn,port,push,
    marks:at(5,6.5)*(1-at(9.8,10.4)),flow:at(21.7,24)*(1-at(31.8,33.3))
  };
}
