import test from 'node:test';
import assert from 'node:assert/strict';
import { chromeMask, withStealth } from '../app/brands/voltrix/stealth.ts';

const width=240, height=140;
function photo(gray=18) {
  const data=new Uint8ClampedArray(width*height*4).fill(gray);
  for (let i=3; i<data.length; i+=4) data[i]=255;
  return {width,height,data};
}

test('black trim and isolated glints survive while broad silver strips are selected', () => {
  const image=photo();
  const mask=new Uint8Array(width*height).fill(255);
  const pixel=(x,y) => y*width+x;
  const rgb=(x,y,l) => image.data.fill(l,4*pixel(x,y),4*pixel(x,y)+3);
  for (let y=10; y<100; y++) {
    rgb(25,y,175);
    for (let x=80;x<120;x++) rgb(x,y,170);
  }
  rgb(33,50,198);
  rgb(100,50,252);
  rgb(105,50,30);
  const coverage=new Float32Array(width*height);
  coverage[pixel(87,50)]=1;
  chromeMask(image,mask,coverage);
  assert.equal(mask[pixel(87,50)],0);
  assert.equal(mask[pixel(33,50)],0);
  assert.equal(mask[pixel(100,50)],0);
  assert.equal(mask[pixel(105,50)],0);
  assert.equal(mask[pixel(90,50)],255);
  assert.equal(mask[pixel(36,50)],0);
  assert.ok(mask[pixel(25,50)]<mask[pixel(90,50)]);
});

function fixture() {
  const coverage=new Float32Array(width*height);
  const source=photo(140);
  const rect=(x,y,w,h,amount) => {
    for (let row=y;row<y+h;row++) coverage.fill(amount,row*width+x,row*width+x+w);
  };
  rect(12,20,216,98,1);
  rect(45,27,99,28,0); // glass
  rect(57,39,14,6,1);  // painted mirror
  rect(28,82,39,36,0); // wheel arch
  rect(154,94,49,15,0); // grille
  source.data.set([207,17,8,255],(width*103+40)*4);
  return {coverage,source};
}

test('repeated toggles restore standard colours and do not accumulate darkness', t => {
  const ctx = {
    beginPath() {}, ellipse() {}, fill() {},
    getImageData: () => photo(255),
  };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  globalThis.Path2D = class {};
  t.after(() => { delete globalThis.document; delete globalThis.Path2D; });
  const {source,coverage}=fixture();
  const original=source.data.slice();
  const result={width,height,data:source.data.slice()};
  function draw(hex) {
    for (let i=0;i<coverage.length;i++) if (coverage[i]) {
      result.data.set([parseInt(hex,16),22,60,255],i*4);
    }
    return result;
  }
  const render=withStealth(Object.assign(draw,{width,height,coverage}),source,'12cilindri');
  const standard=render('ba').data.slice();
  const black=render('ba',undefined,'',true).data.slice();
  assert.ok(black[4*(width*103+47)] < standard[4*(width*103+47)]);
  assert.deepEqual(render('ba',undefined,'',true).data,black);
  assert.deepEqual(render('ba').data,standard);
  render('ca',undefined,'',true);
  assert.deepEqual(render('ba').data,standard);
  assert.deepEqual(source.data,original);
});

test('one generation requests both material keys and the old paid Stealth mode is rejected', async t => {
  const { POST } = await import('../app/api/voltrix/route.ts');
  const { default: sharp } = await import('sharp');
  const before = process.env;
  process.env = { ...before, NODE_ENV:'development', OPENAI_API_KEY:'test-only' };
  t.after(() => { process.env = before; });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, {body}) => {
    calls.push(body);
    return Response.json({data:[{b64_json: Buffer.from('edited').toString('base64')}]});
  });
  const send = (body, mode, origin='http://localhost:3000') => POST(new Request('http://localhost:3000/api/voltrix', {
    method:'POST', body, headers: {host:'localhost:3000', origin, 'content-type':'image/jpeg',
      'content-length':String(body.length), 'x-voltrix-preview':mode},
  }));
  const car = sharp({create:{width:960,height:640,channels:3,background:'#777'}});
  const raw = await car.clone().jpeg().toBuffer();
  assert.equal((await send(raw,'prepare','https://example.org')).status,403);
  assert.equal((await send(raw,'stealth')).status,400);
  assert.equal((await send(Buffer.from('invalid'),'prepare')).status,400);
  assert.equal(calls.length,0);
  assert.equal(await (await send(raw,'prepare')).text(),'edited');
  assert.equal(calls.length,1);
  assert.match(calls[0].get('prompt'),/#00FF45/);
  assert.match(calls[0].get('prompt'),/#FF00FF/);
  assert.match(calls[0].get('prompt'),/Never tint headlamps/);
  assert.equal(calls[0].get('quality'),'high');
});
