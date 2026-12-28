import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ferrariSystems, fitsBuild, programmeOptions, resolveFerrariParts, validFerrariBuild } from '../lib/shop/novitec-ferrari-system.ts';
import { exhaustRange } from '../lib/shop/novitec-system.ts';
import { basePhoto, bounds, ferrariPreviewParts, imageKey, sharedCutouts, tailpipeFinishes296, tipPreviews } from '../components/partners/novitec-photos.ts';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { systemRequest, systemVariant } from '../lib/shop/capristo-system.ts';

function request(route, ...articles) {
  const options = programmeOptions(route);
  return {
    configuration: 'NOVITEC Ferrari ' + ferrariSystems[route],
    parts: articles.map(article => {
      const option = options.find(p => p.article === article);
      assert.ok(option, article);
      return { sku: option.sku, handle: option.handle, variantId: '123', fils: 1500 };
    }),
  };
}

test('Each Ferrari version has a valid starting part and a local preview for every selection', async () => {
  const directory = new URL('../public/images/partners/novitec-ferrari-system/', import.meta.url);
  const cutouts = new Set();
  for (const { code, skus } of exhaustRange) {
    for (const sku of skus) cutouts.add(imageKey({ code, sku }));
  }
  assert.equal(Object.keys(ferrariSystems).length, 32);
  for (const route of Object.keys(ferrariSystems)) {
    const options = programmeOptions(route);
    assert.ok(validFerrariBuild(request(route, options[0].article)), route);
    for (const option of options) {
      const preview = tipPreviews[option.article];
      if (preview && !preview.illustration) {
        assert.ok(bounds[preview.photo], preview.photo);
        for (const asset of [preview.photo + '.svg', 'tip-' + preview.photo + '.jpg']) {
          assert.ok(existsSync(new URL(asset, directory)), asset);
        }
      } else {
        const key = option.group === 'insert' ? '29660' : imageKey(option);
        cutouts.add(preview ? 'tip-' + preview.photo : sharedCutouts[key] ?? key);
      }
    }
  }
  for (const id of cutouts) {
    const path = fileURLToPath(new URL(id + '.webp', directory));
    assert.ok(existsSync(path), path);
    assert.ok((await sharp(path).metadata()).hasAlpha, id + ' needs transparency');
  }
  assert.deepEqual(programmeOptions('296'), []);
  assert.deepEqual(programmeOptions('not-a-ferrari'), []);
});

test('Shared Ferrari builders match every version and keep the same cart rules', () => {
  for (const model of ['f8', 'roma', '812', 'f12', 'sf90']) {
    const versions = Object.keys(ferrariSystems).filter(key => key.startsWith(model + '/'));
    assert.equal(versions.length, 2);
    for (const route of versions) assert.deepEqual(programmeOptions(model), programmeOptions(route), route);
  }
  for (const model of ['296', '458', '488']) assert.deepEqual(programmeOptions(model), []);
  assert.ok(validFerrariBuild(request('f8', '44441', '44490')));
  assert.ok(!validFerrariBuild(request('f8', '44441', '44495')));
});

test('Amalfi bundles show both controllers while standalone SWITCHTRONIC shows only its own hardware', () => {
  const options = programmeOptions('amalfi');
  for (const article of ['33396', '33397']) {
    const kit = options.find(p => p.article === article);
    const images = ferrariPreviewParts(kit);
    assert.deepEqual(images.map(p => [p.title, imageKey(p)]), [['TECTRONIC', '80'], ['SWITCHTRONIC', '90']]);
    assert.equal(kit.kind, 'combo');
  }
  assert.deepEqual(ferrariPreviewParts(options.find(p => p.article === '33392')).map(imageKey), ['90']);
});

test('SF90 Stradale and Spider use an individual cutout for each tailpipe finish', () => {
  for (const route of ['sf90/stradale', 'sf90/spider']) {
    const tips = programmeOptions(route).filter(part => part.group === 'tips');
    assert.equal(tips.length, 6);
    for (const { article } of tips) {
      assert.equal(tipPreviews[article].photo, article);
      assert.equal(tipPreviews[article].illustration, true);
    }
  }
});

test('296 outlet finishes follow the article, independently of insert and shared photo', () => {
  for (const route of ['296/gtb', '296/gts', '296/speciale', '296/speciale_a']) {
    const options = programmeOptions(route);
    for (const kind of new Set(options.filter(p => p.group === 'tips').map(p => p.kind))) {
      const tips = options.filter(p => p.kind === kind);
      assert.equal(new Set(tips.map(p => basePhoto[p.article] ?? p.article)).size, 1);
      const finishes = tips.map(p => tailpipeFinishes296[p.article]);
      for (const { article } of tips) {
        const photo = new URL('../public/images/partners/novitec-ferrari-system/tip-' + article + '.webp', import.meta.url);
        assert.equal(existsSync(photo), Boolean(tailpipeFinishes296[article]), article);
      }
      if (kind === 'carbon') {
        assert.deepEqual(finishes.map(f => f.cover), ['gloss', 'matt', 'gloss', 'matt']);
        assert.deepEqual(finishes.map(f => f.metal), ['black', 'black', 'gold', 'gold']);
      } else if (kind === 'steel') {
        assert.deepEqual(finishes.map(f => f.metal), ['black', 'polished', 'gold']);
      } else {
        assert.deepEqual(finishes.map(f => f.metal), ['polished', 'black', 'gold', 'black', 'gold']);
        assert.deepEqual(finishes.map(f => f.cover), [undefined, undefined, undefined, 'gloss', 'gloss']);
      }
    }
  }
});

test('296 requires a matching grid for GTB and GTS only, even though both products list the same grid SKUs', () => {
  const route = '296/gts';
  const build = request(route, '29611', '29652', '29660');
  assert.ok(validFerrariBuild(build));
  assert.ok(!validFerrariBuild(request(route, '29652')));
  assert.ok(!validFerrariBuild(request(route, '29650', '29660')));
  assert.ok(!validFerrariBuild(request(route, '29665')));
  assert.ok(validFerrariBuild(request('296/speciale_a', '29611', '29633')));
  const handle = build.parts[1].handle;
  const product = { handle, variants: { pageInfo: { hasNextPage: false }, nodes: build.parts.slice(1).map((part,i) => ({
    sku: part.sku, id: 'gid://shopify/ProductVariant/' + (i + 1), title: 'Finish',
    availableForSale: true, price: { amount: '15', currencyCode: 'AED' },
  })) }};
  const parts = resolveFerrariParts(route, [product]);
  const system = systemRequest(build.configuration, parts, ['Rear exhaust']);
  assert.ok(validFerrariBuild(system));
  for (const part of system.parts) assert.equal(systemVariant(product, part).sku, part.sku);
  product.variants.nodes[1].availableForSale = false;
  assert.deepEqual(resolveFerrariParts(route, [product]), []);
  product.variants.nodes[1].availableForSale = true;
  product.variants.nodes[0].availableForSale = false;
  assert.deepEqual(resolveFerrariParts(route, [product]), []);
});

test('Checks the version, controller and catalyst requirements before cart submission', () => {
  assert.ok(!validFerrariBuild({ ...request('458/italia', '45821'), configuration: 'NOVITEC Ferrari 458 Speciale' }));
  assert.ok(!validFerrariBuild(request('812/gts', '81221', '81225', '81233')));
  assert.ok(validFerrariBuild(request('812/gts', '81221','81222','81223','81232','81280','81290')));
  assert.ok(validFerrariBuild(request('roma/coupe', '33332','33333+BL','33395')));
  assert.ok(!validFerrariBuild(request('sf90/spider', '09011', '09090')));
  assert.ok(validFerrariBuild(request('sf90/spider', '09011', '09045', '09080', '09090')));
  assert.ok(!validFerrariBuild(request('sf90/spider', '09010', '09045', '09080', '09090')));
  assert.ok(!validFerrariBuild(request('purosangue', '66612', '66688')));
  assert.ok(validFerrariBuild(request('purosangue', '66612', '66615', '66688')));
  assert.ok(!validFerrariBuild(request('amalfi', '33351', '33360', '33396', '33392')));
  assert.ok(!validFerrariBuild(request('f8/tributo', '44441', '44495')));
  assert.ok(validFerrariBuild(request('f8/tributo', '44441', '44490')));
});

test('Every selectable Ferrari build passes the same cart rules, including required inserts', () => {
  for (const route of Object.keys(ferrariSystems)) {
    const options = programmeOptions(route);
    const groups = [...new Set(options.map(p => p.group))];
    const selected = {};
    function visit(index) {
      if (index === groups.length) {
        const lines = Object.values(selected);
        if (!lines.length) return;
        const system = {
          configuration: 'NOVITEC Ferrari ' + ferrariSystems[route],
          parts: lines.map(({ handle, sku }) => ({ handle, sku, variantId: '123', fils: 1500 })),
        };
        assert.ok(validFerrariBuild(system), route + ' ' + lines.map(p => p.sku).join(', '));
        return;
      }
      const group = groups[index];
      const available = options.filter(p => p.group === group && fitsBuild(p, selected));
      if (group !== 'insert' || !available.length) visit(index + 1);
      for (const part of available) {
        selected[group] = part;
        visit(index + 1);
        delete selected[group];
      }
    }
    visit(0);
  }
});

test('Every programme offering both modules or both pipes can combine them in one build', () => {
  const dualModules = [];
  const dualPipes = [];
  for (const route of Object.keys(ferrariSystems)) {
    const options = programmeOptions(route);
    const find = kind => options.find(p => p.kind === kind);
    const cats = find('sport') ?? find('sportOpf');
    const pipe = find('cross');
    const gt = find('gt');
    const tec = find('tec');
    if (gt && tec) dualModules.push(route);
    if (pipe && cats) dualPipes.push(route);
    if (!(gt && tec) && !(pipe && cats)) continue;
    const build = [find('valved'), pipe, cats, gt, tec, find('switch')].filter(Boolean);
    assert.ok(validFerrariBuild(request(route, ...build.map(p => p.article))), route);
  }
  assert.deepEqual(dualModules.sort(), ['296/gtb','296/gts','296/speciale','296/speciale_a',
    '849_testarossa','amalfi','purosangue','sf90','sf90/spider','sf90/stradale']);
  assert.deepEqual(dualPipes.sort(), ['812','812/gts','812/superfast','amalfi','f12','f12/berlinetta','f12/tdf','gtc4_lusso','purosangue']);
  assert.ok(validFerrariBuild(request('296/gtb','29611','29652','29660','29645','29680','29688','29690')));
  assert.ok(validFerrariBuild(request('purosangue','66612','66617','66616','66615','66680','66688','66690')));
  assert.ok(validFerrariBuild(request('amalfi','33351','33360','33393','33396')));
  assert.ok(!validFerrariBuild(request('amalfi','33351','33360','33393','33396','33392')));
  assert.ok(!validFerrariBuild(request('amalfi','33351','33360','33393','33396','33381')));
  assert.ok(!validFerrariBuild(request('sf90/spider','09011','09088','09090')));
});

test('2027 Ferrari systems hide unlisted articles and use the confirmed finish in the review and enquiry', () => {
  const unlisted = new Set('66620 66621 66613 81240 81270 81241 09025 09026 44471 44470 84925 84926 29625 29626 48870 48875 48846 48847 55541 45845 45846 45840 45841 22240 22241'.split(' '));
  for (const route of Object.keys(ferrariSystems)) {
    for (const option of programmeOptions(route)) assert.ok(!unlisted.has(option.article), option.sku);
  }
  const old = request('488/gtb', '48841');
  old.parts[0].sku = 'F1 488 47';
  assert.ok(!validFerrariBuild(old));

  for (const [route, article, oldTitle, expected] of [
    ['488/gtb', '48858', 'Stainless Steel · F1 488 58', '999 Gold Plated'],
    ['sf90/spider', '09050', 'Carbon Gloss', 'Black with gloss carbon'],
    ['purosangue', '66617', 'Stainless steel', 'Black'],
    ['f8/spider', '44476', 'Inconel Gold 999', '999 Gold Plated'],
  ]) {
    const { handle, sku } = programmeOptions(route).find(o => o.article === article);
    const variant = { id: 'gid://shopify/ProductVariant/123', sku, title: oldTitle,
      selectedOptions: [{ name: 'Configuration', value: oldTitle }],
      availableForSale: true, price: { amount: '1200', currencyCode: 'AED' } };
    const product = { handle, variants: { pageInfo: { hasNextPage: false }, nodes: [variant] } };
    const [part] = resolveFerrariParts(route, [product]);
    assert.equal(part.detail, expected);
    assert.equal(part.selectedOptions[0].value, expected);
    assert.equal(part.price, variant.price);
    assert.equal(part.sku, sku);
  }
});
