import test from 'node:test';
import assert from 'node:assert/strict';
import {portions,rackMesh,crust,grillMist} from '../src/js/grill-food.js';
import {shotAt} from '../src/js/inside-timeline.js';

for(const [dish,count] of [['beef',2],['chicken',3]]){
  test(dish+' portions stay on the grate in both renderers',()=>{
    const items=portions(dish);
    assert.equal(items.length,count);
    for(const [rows,sides] of [[34,22],[68,40]]){
      let edge=-Infinity;
      for(const item of items){
        const {xyz,uv,triangles}=rackMesh(item,rows,sides);
        const vertices=(rows+1)*(sides+1);
        assert.equal(xyz.length,vertices*3);
        assert.equal(uv.length,vertices*2);
        assert.ok(uv.every(v=>v>=0&&v<=1));
        assert.ok(triangles.every(index=>index>=0&&index<vertices));
        const {width,height,pixels}=crust(item);
        assert.equal(pixels.length,width*height*4);
        let left=Infinity,right=-Infinity,bottom=Infinity;
        for(let i=0;i<xyz.length;i+=3){
          const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
          assert.ok(Math.hypot(x,z)<12.2);
          left=Math.min(left,x);right=Math.max(right,x);
          bottom=Math.min(bottom,y);
        }
        assert.ok(left>edge);
        assert.ok(bottom>=0&&bottom<.1);
        edge=right;
      }
    }
  });
}
test('the film shows the rack only for the grill selection',()=>{
  for(const food of ['corn','beef','chicken']){
    const lab={part:4,food,air:.72,burn:.3};
    const shot=shotAt(44,lab);
    assert.equal(shot.grill,food);
    assert.equal(shot.air,.72);
    assert.equal(shot.open+shot.lift+shot.split,0);
    assert.equal(shotAt(28,lab).grill,undefined);
    assert.equal(shotAt(44,{...lab,part:0}).grill,undefined);
  }
});

test('grill mist rises above each dish, including at low detail',()=>{
  for(const dish of ['beef','chicken','corn']){
    for(const count of [4,8,12]){
      const start=grillMist(dish,0,0,count);
      assert.equal(start.opacity,0);
      assert.ok(grillMist(dish,.5,0,count).y>start.y);
      for(let i=0;i<count;i++){
        const w=grillMist(dish,2.45,i,count);
        assert.ok(w.y>=start.y&&w.y<=start.y+9.2);
        assert.ok(Math.hypot(w.x,w.z)<12.2);
        assert.ok(w.opacity>=0&&w.opacity<=.17);
      }
    }
  }
});
