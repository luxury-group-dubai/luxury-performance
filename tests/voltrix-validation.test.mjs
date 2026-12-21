import assert from 'node:assert/strict';
import test from 'node:test';
import { focusBox, framingError, subject, sharpEnough } from '../public/models/voltrix/quality.mjs';
import { PhotoCheckUnavailable, validatePhoto } from '../app/brands/voltrix/photo-validation.ts';

const car = { x: 120, y: 240, width: 600, height: 310, score: .92 };
const check = (...boxes) => subject(boxes, 1200, 720);

test('one clear car passes despite duplicate detections or distant traffic', () => {
  assert.equal(check(car).box, car);
  assert.equal(check(car, { ...car, x: 126 }, { ...car, x: 910, width: 120, height: 74 }).box, car);
});

test('requires a recognisable car and offers distinct cars in left to right order', () => {
  assert.match(check().error, /spot a car/);
  assert.match(check({ ...car, score: .18 }).error, /spot a car/);
  const right = { ...car, x: 680, width: 415 };
  assert.deepEqual(check(right,car,{...right,x:690},{...car,x:125}).choices,[car,right]);
  assert.deepEqual(check({...car,x:590}, {...car,x:30,width:450}).choices.map(b=>b.x),[30,590]);
});

test('requires adequate coverage and rejects heavy crops', () => {
  assert.match(check({ ...car, width: 200, height: 90 }).error, /far away/);
  assert.match(check({ ...car, x: 0, width: 1195 }).error, /cropped/);
  assert.equal(check({ ...car, x: 12 }).error, undefined);
});

test('rejects smooth and badly defocused crops while allowing sharp edges', () => {
  const width = 240, height = 160;
  const data = new Uint8ClampedArray(width*height*4);
  const measure = fn => {
    for (let i=0; i<width*height; i++) data.fill(fn(i%width), i*4, i*4+3);
    return sharpEnough({data,width,height});
  };
  assert.equal(measure(() => 120), false);
  assert.equal(measure(x => 120+100*Math.sin(x/8)), false);
  assert.equal(measure(x => x%24 < 12 ? 110 : 135), true);
});

test('small images and cancelled checks cannot proceed to generation', async () => {
  const controller = new AbortController();
  for (const [width,height] of [[599,450],[600,319],[319,670]]) {
    await assert.rejects(validatePhoto({width,height}, controller.signal), /larger photo/);
  }
  controller.abort();
  await assert.rejects(validatePhoto({width:800,height:600}, controller.signal), {name:'AbortError'});
});

test('worker errors fail closed and abort releases resources', async () => {
  const original = new Map(['Worker','OffscreenCanvas','createImageBitmap'].map(key => [key, globalThis[key]]));
  const ctrl = new AbortController();
  let closed = 0, terminated = 0;
  try {
    globalThis.OffscreenCanvas = class {};
    globalThis.createImageBitmap = async () => ({close(){closed++;}});
    globalThis.Worker = class {
      postMessage() { this.onmessage({data:null}); }
      terminate() { terminated++; }
    };
    const image = { width: 900, height: 640 };
    await assert.rejects(validatePhoto(image, ctrl.signal), PhotoCheckUnavailable);
    globalThis.Worker.prototype.postMessage = () => ctrl.abort();
    await assert.rejects(validatePhoto(image, ctrl.signal), {name:'AbortError'});
    assert.equal(closed, 2);
    assert.equal(terminated, 2);
  } finally {
    for (const [key,value] of original) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

test('a selected car is framed with room around it and without its neighbour', () => {
  const a = { x:40, y:155, width:410, height:280 }, b = {...a,x:510};
  const other = {...a, y:500};
  const cars = [a,b,other];
  const crop = focusBox(a,cars,960,800);
  assert.equal(crop.x,0);
  assert.ok(crop.y < a.y);
  assert.equal(crop.x+crop.width,480);
  assert.ok(crop.y+crop.height <= other.y);
  const right = focusBox(b,cars,960,800);
  assert.equal(right.x,480);
  assert.equal(right.x+right.width,960);
  assert.ok(right.height >= b.height);
  assert.match(framingError({...a,width:190,height:100},960,800,true),/far away/);
  assert.match(framingError({...a,x:0,y:0},960,800,true),/cropped/);
});

test('the validator preserves quality rejections and releases workers before car selection', async t => {
  const choices = [{box:car}, {box:{...car,x:650},error:'Too blurry'}];
  const old = new Map(['Worker','OffscreenCanvas','createImageBitmap'].map(k=>[k,globalThis[k]]));
  t.after(() => {
    for (const [k,v] of old) {
      if (v===undefined) delete globalThis[k];
      else globalThis[k]=v;
    }
  });
  let terminated=0;
  globalThis.OffscreenCanvas = class {};
  globalThis.createImageBitmap = async () => ({close() {}});
  globalThis.Worker = class {
    postMessage() { this.onmessage({data:{choices}}); }
    terminate() { terminated++; }
  };
  assert.deepEqual(await validatePhoto({width:1200,height:720},new AbortController().signal),choices);
  // A real rejection must never be replaced by a compatibility error.
  globalThis.Worker.prototype.postMessage = function () {
    this.onmessage({data:{error:'The car looks blurry.'}});
  };
  await assert.rejects(validatePhoto({width:1200,height:720},new AbortController().signal), /car looks blurry/);
  assert.equal(terminated,2);
});
