import test from 'node:test';
import assert from 'node:assert/strict';
import { RenderQuality } from '../src/js/render-quality.js';

function animation(budget) {
  const el = { dataset: {} };
  const quality = new RenderQuality(el);
  let now = 0;
  function paint(count, interval) {
    const changes = [];
    for (let i = 0; i < count; i++) {
      now += interval;
      if (quality.sample(now, budget)) changes.push(el.dataset.quality);
    }
    return changes;
  }
  return { quality, paint, el };
}

test('steady 60, 30 and intentionally capped 20 FPS stay at full detail', () => {
  for (const [interval, budget] of [[16.67, 33.33], [33.34, 33.33], [50, 50]]) {
    const { paint, el } = animation(budget);
    assert.deepEqual(paint(600, interval), []);
    assert.equal(el.dataset.quality, 'high');
  }
});

test('a shader stall, hidden tab and a duplicate timestamp do not trigger a change', () => {
  const { quality, paint } = animation();
  paint(17, 33);
  paint(1, 1500);
  paint(150, 33);
  for(let i=0;i<10;i++){
    quality.pause();
    paint(1, 8000);
    paint(1, 0);
  }
  assert.equal(quality.level, 2);
});

test('sustained overload steps down, then recovers gradually and backs off after a failed probe', () => {
  const { paint, quality } = animation();
  assert.deepEqual(paint(48, 60), ['balanced', 'light']);
  assert.deepEqual(paint(130, 33.33), []);
  assert.deepEqual(paint(110, 33.33), ['balanced']);
  assert.deepEqual(paint(7, 160), ['light']);
  assert.deepEqual(paint(250, 33.33), []);
  assert.deepEqual(paint(500, 33.33), ['balanced', 'high']);
  assert.equal(quality.level, 2);
});

test('a slow viewer cannot change another scene, and pixel budgets honor both aspect ratios', () => {
  const viewer=animation(), lab=animation(50);
  globalThis.devicePixelRatio=3.25;
  try {
    assert.equal(viewer.quality.ratio(352,345,true),2.5);
    assert.equal(lab.quality.ratio(352,345),2);
    assert.deepEqual(viewer.paint(10, 300), ['balanced','light']);
    assert.equal(viewer.quality.ratio(352,345,true),1);
    assert.equal(lab.quality.level,2);
    for(const [w,h] of [[1680,1920],[1920,1680],[4000,2000]]){
      assert.ok(Math.max(w,h)*viewer.quality.ratio(w,h,true)<=1650);
      assert.ok(Math.max(w,h)*lab.quality.ratio(w,h)<=1450);
    }
    globalThis.devicePixelRatio=1;
    assert.equal(lab.quality.ratio(320,400),1);
    assert.equal(viewer.quality.ratio(320,400,true),.8);
  } finally {delete globalThis.devicePixelRatio}
});
