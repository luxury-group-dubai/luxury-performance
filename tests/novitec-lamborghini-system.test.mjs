import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { lamborghiniOptions, lamborghiniSystems, resolveLamborghiniParts, validLamborghiniBuild } from '../lib/shop/novitec-lamborghini-system.ts';
import { partsTotal, systemRequest, systemVariant } from '../lib/shop/capristo-system.ts';
import { lamborghiniPhoto } from '../components/partners/novitec-photos.ts';
import bounds from '../components/partners/novitec-lamborghini-bounds.json' with { type: 'json' };
import applications from '../lib/shop/novitec-huracan-skus.json' with { type: 'json' };

function productsFor(route) {
  const products = new Map();
  for (const { handle, sku, article } of lamborghiniOptions(route)) {
    if (!products.has(handle)) products.set(handle, { handle, variants: { nodes: [], pageInfo: { hasNextPage: false } } });
    products.get(handle).variants.nodes.push({
      id: 'gid://shopify/ProductVariant/' + article, sku, title: 'Default Title',
      availableForSale: true, price: { currencyCode: 'AED', amount: '123.45' },
    });
  }
  return [...products.values()];
}

function request(route, ...articles) {
  const options = resolveLamborghiniParts(route, productsFor(route));
  const parts = articles.map(article => {
    const part = options.find(p => p.article === article);
    assert.ok(part, article);
    return part;
  });
  return systemRequest('NOVITEC Lamborghini ' + lamborghiniSystems[route], parts, ['Tailpipes']);
}

test('All Lamborghini programmes have a valid initial selection and preview assets for every choice', () => {
  const root = new URL('../public/', import.meta.url);
  assert.equal(Object.keys(lamborghiniSystems).length, 20);
  for (const route of Object.keys(lamborghiniSystems)) {
    const products = productsFor(route);
    const options = resolveLamborghiniParts(route, products);
    const initial = [options[0], options.find(p => p.kind === 'cross')].filter(Boolean);
    assert.ok(validLamborghiniBuild(request(route, ...initial.map(p => p.article))), route);
    assert.equal(options.length, lamborghiniOptions(route).length);
    for (const part of options) {
      if (part.kind === 'switch' || part.kind === 'tec') {
        const file = part.kind === 'tec' ? '80.webp' : '90.webp';
        assert.ok(existsSync(new URL('images/partners/novitec-ferrari-system/' + file, root)));
      } else {
        const { photo, src, mask } = lamborghiniPhoto(part.article);
        assert.equal(bounds[photo]?.length, 6, photo);
        for (const asset of [src, mask]) assert.ok(existsSync(new URL(asset.slice(1), root)), asset);
      }
    }
  }
});

test('EVO, Performante and original Huracán match the body and drivetrain fitment list', () => {
  for (const body of ['huracan/evo', 'huracan/performante']) {
    for (const route of Object.keys(lamborghiniSystems).filter(key => key.startsWith(body + '/'))) {
      assert.deepEqual(lamborghiniOptions(body), lamborghiniOptions(route), route);
    }
  }
  for (const [key, products] of Object.entries(applications)) {
    const options = lamborghiniOptions('huracan/' + key);
    // The fitment table includes two legacy Inconel options absent from the 2027 lists.
    const skus = Object.values(products).flat().filter(sku =>
      sku.startsWith('L1 ') && !['L1 222 62', 'L1 222 65'].includes(sku));
    assert.deepEqual(options.map(p => p.sku).sort(), skus.sort(), key);
    for (const p of options) assert.ok(products[p.handle].includes(p.sku));
  }
  assert.deepEqual(lamborghiniOptions('aventador/sv'), []);
});

test('Aventador S shows SWITCHTRONIC only in the catalogue, never as a complete system', () => {
  const controller = request('aventador/svj', '11191');
  for (const [key, body] of [['s', 'Coupé'], ['s_roadster', 'Roadster']]) {
    assert.deepEqual(lamborghiniOptions('aventador/' + key), []);
    assert.ok(!validLamborghiniBuild({
      ...controller, configuration: 'NOVITEC Lamborghini Aventador S ' + body,
    }));
  }
});

test('Urus requires its own X-pipe and all seven review lines resolve to the selected AED variants', () => {
  const route = 'urus/original';
  const build = request(route, '33350', '33355', '33330', '33360', '33366', '33380', '33390');
  assert.ok(validLamborghiniBuild(build));
  const products = productsFor(route);
  const variants = build.parts.map(line => systemVariant(products.find(p => p.handle === line.handle), line));
  assert.equal(partsTotal(variants).amount, '864.15');
  assert.equal(build.parts[3].sku, 'L1-333-60');
  assert.ok(!validLamborghiniBuild(request(route, '33350')));
  assert.ok(!validLamborghiniBuild(request(route, '33355')));
  assert.ok(!validLamborghiniBuild({ ...build, configuration: 'NOVITEC Lamborghini Urus S' }));
  const missingPipe = products.filter(p => p.handle !== build.parts[1].handle);
  assert.ok(!resolveLamborghiniParts(route, missingPipe).some(p => p.group === 'rear'));
  const product = products.find(p => p.handle === build.parts[0].handle);
  assert.equal(systemVariant(product, { ...build.parts[0], fils: 1 }), undefined);
  assert.equal(systemVariant(product, { ...build.parts[0], variantId: '9999' }), undefined);
});

test('Rear exhaust, matching tips, valve controls and catalyst electronics cannot conflict', () => {
  assert.ok(validLamborghiniBuild(request('revuelto', '44410', '44441', '44413', '44480', '44491')));
  assert.ok(!validLamborghiniBuild(request('revuelto', '44441')));
  assert.ok(!validLamborghiniBuild(request('revuelto', '44411', '44491')));
  assert.ok(!validLamborghiniBuild(request('revuelto', '44411', '44431')));
  assert.ok(validLamborghiniBuild(request('temerario', '55510', '55580')));
  assert.ok(!validLamborghiniBuild(request('temerario', '55510', '55515')));
  assert.ok(validLamborghiniBuild(request('temerario', '55515', '55599')));
  assert.ok(!validLamborghiniBuild(request('temerario', '55515', '55580')));
  assert.ok(!validLamborghiniBuild(request('urus/se', '33371', '33373', '33372', '33399')));
});

test('All four Urus builders accept the appropriate X-pipe and sport catalysts together', () => {
  const routes = Object.keys(lamborghiniSystems).filter(route => {
    const options = lamborghiniOptions(route);
    return options.some(o => o.kind === 'cross') && options.some(o => o.kind === 'sport');
  });
  assert.deepEqual(routes.sort(), ['urus/original','urus/performante','urus/s','urus/se']);
  for (const route of routes) {
    const options = lamborghiniOptions(route);
    const articles = ['valved','cross','sport','tec'].map(kind => options.find(o => o.kind === kind).article);
    assert.ok(validLamborghiniBuild(request(route, ...articles)), route);
  }
});

test('2027 Lamborghini systems keep the two STO carbon finishes distinct and reject unlisted articles', () => {
  const unlisted = new Set(['44421','44420','55520','22265','22262','55521','55522','33381']);
  for (const route of Object.keys(lamborghiniSystems)) {
    for (const option of lamborghiniOptions(route)) assert.ok(!unlisted.has(option.article), option.sku);
  }
  const old = request('revuelto', '44411');
  old.parts[0].sku = 'L1 444 21';
  assert.ok(!validLamborghiniBuild(old));
  const products = productsFor('huracan/sto');
  for (const product of products) for (const variant of product.variants.nodes) {
    if (/ 3[34]$/.test(variant.sku)) variant.title = 'Gold-Plated · ' + variant.sku;
    if (variant.sku === 'L1 222 72') variant.title = 'Gold-Plated Inconel';
  }
  const parts = resolveLamborghiniParts('huracan/sto', products);
  for (const [article, finish] of [['22233','999 Gold Plated · Gloss carbon'],
    ['22234','999 Gold Plated · Matte carbon'], ['22272','999 Gold Plated']]) {
    const part = parts.find(p => p.article === article);
    assert.equal(part.detail, finish);
    assert.equal(part.selectedOptions[0].value, finish);
  }
});
