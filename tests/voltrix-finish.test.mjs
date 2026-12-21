import assert from 'node:assert/strict';
import test from 'node:test';
import { generatedMask, generatedTrim } from '../app/brands/voltrix/photo-mask.ts';
import { paintRenderer, uploadedPaint } from '../app/brands/voltrix/finish.ts';
import films from '../app/brands/voltrix/films.json' with { type: 'json' };

const film = films.find(f => f.code === 'TPU-0489');

test('colour shift films have valid stops and distinct codes', () => {
  assert.equal(new Set(films.map(f => f.code)).size, films.length);
  for (const f of films) {
    if (/Chameleon|Iridescent/.test(f.name)) assert.ok(f.shift, f.code);
    if (!f.shift) continue;
    assert.ok(f.shift.length >= 2);
    for (const stop of f.shift) assert.match(stop, /^[0-9A-F]{6}$/);
  }
});

for (const studio of [false, true]) {
  test((studio ? 'studio' : 'photo') + ' uses panel lighting and keeps trim, alpha and solid colours intact', () => {
    const width = 16;
    const data = new Uint8ClampedArray(width * 4);
    const coverage = new Float32Array(width);
    const light = studio ? new Float32Array(width) : undefined;
    for (let i = 0; i < width; i++) {
      const reflection = i < 5 ? 0 : i < 10 ? 28 : 56;
      if (studio) light[i] = reflection;
      else data.fill(reflection, i*4, i*4+3);
      data[i*4+3] = 255;
      coverage[i] = .7;
    }
    coverage[15] = 0;
    data.set([88, 122, 200, 128], 60);
    const render = paintRenderer({ data, width, height: 1 }, data.slice(), coverage, light);
    const solid = render(film.hex).data.slice();
    const result = render(film.hex, film.shift).data;
    const pixel = i => Array.from(result.slice(i*4, i*4+4));
    const [blue, purple, gold] = [pixel(2),pixel(7),pixel(12)];
    assert.ok(blue[2] > blue[1] && blue[1] > blue[0]);
    assert.ok(purple[2] > purple[0] && purple[0] > purple[1]);
    assert.ok(gold[0] > gold[1] && gold[1] > gold[2]);
    assert.deepEqual(pixel(15), [88,122,200,128]);
    assert.deepEqual(render(film.hex).data, solid);
  });
}

for (const studio of [false, true]) {
  test((studio ? 'studio' : 'photo') + ' softens the same colour and layers stable metallic highlights', () => {
    const width = 32;
    const data = new Uint8ClampedArray(width * 4);
    const light = studio ? new Float32Array(width) : undefined;
    const coverage = new Float32Array(width).fill(.65);
    for (let i = 0; i < width; i++) {
      const reflection = i === 10 ? 140 : 20;
      if (studio) light[i] = reflection;
      else data.fill(reflection, i*4, i*4+3);
      data[i*4+3] = 255;
    }
    coverage[0] = 0;
    data.set([11, 27, 34, 137]);
    const render = paintRenderer({ data, width, height: 1 }, data.slice(), coverage, light);
    const finish = name => render('305080', undefined, name).data.slice();
    const gloss = finish('Gloss'), satin = finish('Satin'), matte = finish('Matte');
    assert.ok(gloss[40] > satin[40] && satin[40] > matte[40]);
    const metal = finish('Satin Metallic');
    assert.notDeepEqual(metal, satin);
    assert.notDeepEqual(metal, finish('Gloss Metallic'));
    assert.notDeepEqual(metal, finish('Matte Metallic'));
    assert.ok(new Set(metal.filter((_, i) => i > 60 && i % 4 === 0)).size > 1);
    assert.notDeepEqual(render('305080', film.shift, 'Satin Metallic').data, metal);
    assert.deepEqual(finish('Satin Metallic'), metal);
    assert.deepEqual(finish('Gloss'), gloss);
    for (const pixels of [gloss, satin, matte, metal]) {
      assert.deepEqual([...pixels.slice(0,4)], [11, 27, 34, 137]);
      assert.equal(pixels[43], 255);
    }
  });
}

function photo(width, height, grey) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let j = 0; j < data.length; j += 4) data.set([grey, grey, grey, 255], j);
  return { width, height, data };
}

test('generated frame supplies the panel detail for all finishes', t => {
  const previous = globalThis.ImageData;
  globalThis.ImageData = class { constructor(w,h) { return photo(w,h,0); } };
  t.after(() => { if (previous) globalThis.ImageData = previous; else delete globalThis.ImageData; });
  const width = 64, height = 32;
  const original = photo(width,height,14);
  for (let y=0; y<height; y++) for (let x=0; x<44; x++) {
    const value = x === 12 ? 12 : x>=24 && x<36 ? 165 : 60;
    original.data.set([value,value+80,value,255],(y*width+x)*4);
  }
  const mask = generatedMask(original,'green');
  assert.equal(mask[width*10+44],0);
  assert.equal(mask[width*10+43],1);
  const render = uploadedPaint(original,mask);
  for (const code of ['TPU-0001','TPU-0195','TPU-0146','TPU-0114','TPU-0055','TPU-0256']) {
    const {hex,shift,name} = films.find(f=>f.code===code);
    const {data} = render(hex,shift,name);
    const green = x => data[(width*10+x)*4+1];
    assert.ok(green(12) < green(13)-15, name);
    if (!shift) assert.ok(green(13) < green(25), name);
    assert.equal(green(44),14);
    assert.equal(green(50),14);
    assert.equal(data[3],255);
  }
  assert.equal(original.data[0],60);
});

test('warm stone and silver accents next to the car stay unwrapped', () => {
  const base = photo(96,48,160);
  for (let i=0; i<96*48; i++) {
    if (i%96 < 30) base.data.set([152,99,90,255],i*4);
    else if (i%96 < 70) base.data.set([54,218,45,255],i*4);
  }
  const mask = generatedMask(base,'green');
  for (let i=0; i<mask.length; i++) assert.equal(mask[i],Number(i%96>=30 && i%96<70));
});

test('generated wrap keys the actual lit and shaded panels, excluding carbon, glass and neutral surroundings', () => {
  const width=96, height=48;
  const base = photo(width,height,26);
  for (let i=0; i<width*height; i++) {
    const x = i%width;
    if (x>=20 && x<61) base.data.set(x===33 ? [17,47,20,255] : [15,211,33,255],i*4);
    if (x<10) base.data.set([76,89,35,255],i*4);
  }
  const mask = generatedMask(base,'green');
  for (const x of [4,19,61,65,93]) assert.equal(mask[width*20+x],0);
  for (const x of [20,33,60]) assert.equal(mask[width*20+x],1);
  assert.throws(()=>generatedMask(base,'magenta'), /wrapped panels/);
  assert.throws(()=>generatedMask(photo(width,height,40),'green'), /wrapped panels/);
});

test('a thin magenta key switches locally, preserves reflections and restores exactly', t => {
  const previous = globalThis.ImageData;
  globalThis.ImageData = class { constructor(w,h) { return photo(w,h,0); } };
  t.after(() => { if (previous) globalThis.ImageData = previous; else delete globalThis.ImageData; });
  const base = photo(100,60,20);
  const at = (x,y=25) => 100*y+x;
  for (let y=15; y<45; y++) for (let x=20; x<80; x++) base.data.set([18,210,48,255],4*at(x,y));
  for (const [x,rgb] of [
    [1,[249,20,240]], [30,[255,2,5]], [39,[41,4,41]], [40,[190,0,190]],
    [41,[255,195,255]], [42,[252,252,252]], [43,[10,11,12]], [44,[10,50,180]],
  ]) base.data.set([...rgb,255],4*at(x));
  const body = generatedMask(base,'green');
  const trim = generatedTrim(base,body);
  for (const x of [1,30,42,43,44,65]) assert.equal(trim[at(x)],0);
  const paint = uploadedPaint(base,body,trim);
  assert.ok(paint.hasChrome);
  const normal = paint('ffbb44').data.slice();
  const black = paint('ffbb44',undefined,'',true).data.slice();
  const value = (pixels,x) => pixels[at(x)*4];
  assert.equal(value(normal,40),normal[at(40)*4+1]);
  assert.ok(value(black,40) < value(normal,40)*.5);
  assert.ok(value(black,39) < value(black,40));
  assert.ok(value(black,41) > 170);
  for (let i=0; i<body.length; i++) {
    if (!trim[i]) assert.equal(black[4*i],normal[4*i]);
  }
  assert.equal(value(paint('2244ff',undefined,'',true).data,40),value(black,40));
  assert.deepEqual(paint('ffbb44').data,normal);
});

test('cars with no chrome still support ordinary film changes', () => {
  const base = photo(64,48,32);
  for (let i=0; i<400; i++) base.data.set([10,210,45,255],4*i);
  const body = generatedMask(base,'green');
  assert.equal(generatedTrim(base,body).some(Boolean),false);
});

test('Stealth leaves coloured badges, dark wheels and painted mirrors intact', t => {
  const previous = globalThis.ImageData;
  globalThis.ImageData = class { constructor(w,h) { return photo(w,h,0); } };
  t.after(() => { if (previous) globalThis.ImageData = previous; else delete globalThis.ImageData; });
  const source = photo(160,90,20), keyed = photo(320,180,20);
  const at = (x,y) => 2*y*keyed.width + 2*x;
  const key = [205,0,205], red = [210,15,21], dark = [24,26,30], gold = [225,174,33];
  function piece(x,y,w,h,original,generated) {
    for (let row=y; row<y+h; row++) for (let col=x; col<x+w; col++) {
      source.data.set(original,4*(row*source.width+col));
      for (const d of [0,1,keyed.width,keyed.width+1]) keyed.data.set(generated,4*(at(col,row)+d));
    }
  }
  piece(10,10,140,70,red,[0,200,45]);
  piece(15,20,10,6,red,key);
  piece(110,20,10,6,red,key);
  piece(40,58,24,8,dark,key);
  piece(100,52,24,28,dark,key);
  piece(102,56,4,10,dark,[172,172,172]);
  piece(70,29,14,2,[171,173,179],key);
  piece(50,34,4,4,gold,gold);
  piece(75,40,4,4,gold,key);
  piece(71,61,3,4,red,red);
  const body = generatedMask(keyed,'green');
  const trim = generatedTrim(keyed,body,source);
  const draw = uploadedPaint(keyed,body,trim,true);
  const normal = draw('1030ff').data.slice();
  const stealth = draw('1030ff',undefined,'',true).data.slice();
  const rgb = (buf,x,y) => [...buf.slice(4*at(x,y),4*at(x,y)+3)];
  for (const x of [17,113]) {
    assert.equal(body[at(x,22)],1);
    assert.equal(trim[at(x,22)],0);
    assert.ok(rgb(normal,x,22)[2] > rgb(normal,x,22)[0]);
    assert.deepEqual(rgb(stealth,x,22),rgb(normal,x,22));
  }
  for (const [x,y] of [[46,60],[112,61],[104,57]]) {
    assert.equal(trim[at(x,y)],0);
    assert.deepEqual(rgb(normal,x,y),dark);
    assert.deepEqual(rgb(stealth,x,y),dark);
  }
  for (const [x,y] of [[51,35],[76,41],[73,29]]) {
    assert.deepEqual(rgb(normal,x,y),x===73 ? [171,173,179] : gold);
    if (x === 73) assert.ok(Math.max(...rgb(stealth,x,y)) < 90);
    else assert.deepEqual(rgb(stealth,x,y),gold);
  }
  assert.deepEqual(rgb(stealth,72,62),red);
  assert.deepEqual(draw('1030ff').data,normal);
});

test('scenery cannot enter the wrap or chrome mask, including inside the car bounding box', () => {
  const source = photo(100,60,36), frame = photo(100,60,36);
  const distance = new Float32Array(6000).fill(12);
  const green = [18,233,32], pink = [215,10,210];
  const at = (x,y) => y*100+x;
  for (let y=10; y<50; y++) for (let x=y<30?45:10; x<90; x++) {
    const i = at(x,y);
    frame.data.set(green,4*i);
    source.data.set([209,40,26],4*i);
    distance[i] = -5;
  }
  for (const [x,y,key,original] of [
    [20,14,green,green], [18,18,pink,[179,179,179]], [20,21,green,[38,70,42]],
    [2,2,pink,pink], [44,14,green,green],
  ]) {
    source.data.set(original,4*at(x,y));
    frame.data.set(key,4*at(x,y));
  }
  distance[at(44,14)] = .5;
  // One painted mirror and an unrelated silver object are both just outside.
  for (let y=14; y<18; y++) for (let x=30; x<36; x++) {
    for (const dx of [0,-10]) {
      const i = at(x+dx,y);
      source.data.set(dx ? [176,176,176] : [203,35,26],4*i);
      frame.data.set(pink,4*i);
      distance[i] = 4;
    }
  }
  const body = generatedMask(frame,'green');
  const trim = generatedTrim(frame,body,source,{distance,width:100,height:60});
  for (const [x,y] of [[20,14],[18,18],[20,21],[2,2],[44,14]]) {
    const i = at(x,y);
    assert.equal(body[i],0);
    assert.equal(trim[i],0);
    assert.deepEqual(frame.data.slice(4*i,4*i+3),source.data.slice(4*i,4*i+3));
  }
  assert.equal(body[at(32,15)],1);
  assert.equal(trim[at(32,15)],0);
  assert.equal(body[at(22,15)],0);
  assert.equal(trim[at(22,15)],0);
  assert.equal(body[at(45,14)],1);
  assert.equal(body[at(25,40)],1);
});

test('slightly shifted trim cannot copy the old paint back onto a thin panel edge', t => {
  const previous = globalThis.ImageData;
  globalThis.ImageData = class { constructor(w,h) { return photo(w,h,0); } };
  t.after(() => { if (previous) globalThis.ImageData = previous; else delete globalThis.ImageData; });
  const source = photo(320,120,25), frame = photo(320,120,25);
  const at = (x,y) => y*320+x;
  const red = [212,26,32];
  for (let y=12; y<107; y++) for (let x=20; x<300; x++) {
    const j = at(x,y)*4;
    const grille = y >= 80 && x >= 55 && x <= 240;
    if (!grille || y < 83) source.data.set(red,j);
    frame.data.set(grille ? [180,0,180] : [10,217,50],j);
  }
  // A separate red detail further inside the grille must not be painted.
  source.data.set(red,4*at(150,92));
  const body = generatedMask(frame,'green');
  const trim = generatedTrim(frame,body,source);
  const draw = uploadedPaint(frame,body,trim,true);
  for (const stealth of [true,false]) {
    const out = draw('d9efff',undefined,'Gloss',stealth).data;
    for (let y=80; y<83; y++) {
      const i = at(150,y);
      assert.equal(body[i],1);
      assert.equal(trim[i],0);
      assert.ok(out[i*4+2] > out[i*4]);
    }
    const detail = at(150,92)*4;
    assert.deepEqual([...out.slice(detail,detail+3)],red);
    assert.equal(out[4*at(150,83)],25);
  }
});
