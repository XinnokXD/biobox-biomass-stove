import test from 'node:test';
import assert from 'node:assert/strict';
import {cuts,chapterAt,shotAt,frontAt} from '../src/js/inside-timeline.js';

const lab={air:.75,burn:.45,part:0};
test('the five chapter boundaries include the open-ended experiment',()=>{
  cuts.forEach((start,i)=>assert.equal(chapterAt(start),i));
  assert.equal(chapterAt(43.99),3);
  assert.equal(chapterAt(44),4);
});
test('the lid clears the drum, which returns before fuel and top ignition',()=>{
  for(let i=0;i<4400;i++){
    const p=shotAt(i/100,lab);
    assert.ok(p.lift*41+1e-9>=p.split*31.5);
    if(p.fuel>0)assert.equal(p.split,0);
    if(p.fire>0)assert.equal(p.fuel,1);
    if(p.flow>.1)assert.ok(p.open>.85);
    if(p.push>.1)assert.equal(p.section,0);
  }
});
test('the hot front descends, can be scrubbed back and remains above the grate',()=>{
  let y=Infinity;
  for(let t=17;t<44;t+=.1){
    const p=shotAt(t,lab);
    const position=frontAt(p.burn);
    assert.ok(position<=y&&position>0);
    y=position;
    assert.deepEqual(shotAt(t,lab),p);
  }
  assert.ok(frontAt(1)<y&&frontAt(1)>0);
});
test('opening the parts view stops combustion, returning preserves both inputs',()=>{
  const input={air:.22,burn:.8,part:3};
  const exploded=shotAt(44,input);
  assert.equal(exploded.fire+exploded.fuel+exploded.flow,0);
  assert.equal(exploded.split,1);
  const cut=shotAt(44,{...input,part:0});
  assert.equal(cut.air,.22);assert.equal(cut.burn,.8);assert.equal(cut.flow,1);
});
