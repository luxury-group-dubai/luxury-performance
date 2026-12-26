import { readFileSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = new Map();
function load(path) {
  if (extname(path) === '.json') return JSON.parse(readFileSync(path, 'utf8'));
  if (!extname(path)) path += '.ts';
  if (modules.has(path)) return modules.get(path).exports;
  const compiled = { exports: {} }; modules.set(path, compiled);
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } });
  new Function('require', 'module', 'exports', outputText)(specifier => load(specifier.startsWith('@/') ? resolve(root, specifier.slice(2)) : resolve(dirname(path), specifier)), compiled, compiled.exports);
  return compiled.exports;
}
const { searchShopDestinations } = load(resolve(root, 'app/preview/shop/search.ts'));
const { previewSearchHref } = load(resolve(root, 'app/preview/shop/search-navigation.ts'));
const brand = (name, slug, model, body) => ({ name, slug, href: `/shop/${slug}/ferrari/${model}/${body.replaceAll('_', '-')}` });
const coupe = { slug: '12cilindri', body: 'coupe', name: '12Cilindri Coupé', brands: [brand('NOVITEC', 'novitec', '12cilindri', 'coupe'), brand('Capristo', 'capristo', '12cilindri', 'coupe')] };
const spider = { slug: '12cilindri', body: 'spider', name: '12Cilindri Spider', brands: [brand('NOVITEC', 'novitec', '12cilindri', 'spider')] };
const nlargo = { slug: '12cilindri', body: 'n_largo', name: '12Cilindri N-LARGO', brands: [brand('NOVITEC', 'novitec', '12cilindri', 'n_largo')] };
const models = { ferrari: [{ slug: '12cilindri', name: '12Cilindri', brands: [], variants: [coupe, spider, nlargo] }] };

test('brand and manufacturer searches open the new selectors', () => {
  assert.equal(searchShopDestinations(models, 'novitec').brands[0].href, '/brands/novitec#top');
  assert.equal(searchShopDestinations(models, 'ferrari').vehicles[0].href, '/vehicles/ferrari');
  assert.equal(searchShopDestinations(models, 'FI exhaust').brands[0].href, '/brands/fi-exhaust#top');
});
test('body variants stay distinct and unaccented coupe matches Coupé', () => {
  const result = searchShopDestinations(models, '12cilindri');
  assert.equal(result.vehicles.length, 1);
  assert.equal(searchShopDestinations(models, '12cilindri coupe').vehicles[0].href, '/vehicles/ferrari/12cilindri?version=coupe');
  assert.equal(searchShopDestinations(models, '12cilindri spider').vehicles[0].href, '/vehicles/ferrari/12cilindri?version=spider');
  assert.equal(searchShopDestinations(models, 'n largo').vehicles[0].href, nlargo.brands[0].href);
});
test('brand plus model searches route directly to the compatible brand only', () => {
  assert.equal(searchShopDestinations(models, 'novitec 12cilindri coupe').collections[0].href, coupe.brands[0].href);
  assert.equal(searchShopDestinations(models, 'capristo 12cilindri coupe').collections[0].href, coupe.brands[1].href);
  assert.equal(searchShopDestinations(models, 'capristo 12cilindri spider').collections.length, 0);
});
test('empty, punctuation-only and unmatched queries do not suggest arbitrary cars', () => {
  for (const query of ['', 'f', '---', 'zzzzzz']) {
    assert.deepEqual(searchShopDestinations(models, query), { brands: [], vehicles: [], collections: [] });
  }
});
test('model-only searches include each compatible brand collection with logo metadata', () => {
  const purosangue = { slug: 'purosangue', name: 'Purosangue', brands: [brand('NOVITEC', 'novitec', 'purosangue', 'suv'), brand('Capristo', 'capristo', 'purosangue', 'suv')] };
  const result = searchShopDestinations({ ferrari: [purosangue] }, 'purosangue');
  assert.equal(result.vehicles[0].make, 'ferrari');
  assert.equal(result.vehicles[0].logoName, 'Ferrari');
  assert.equal(result.collections.length, 2);
  const novitec = result.collections.find(item => item.artwork === 'novitec');
  assert.equal(novitec.name, 'NOVITEC · Ferrari Purosangue');
  assert.equal(novitec.href, purosangue.brands[0].href);
  assert.equal(novitec.logoName, 'NOVITEC');
  assert.equal(searchShopDestinations(models, 'novitec').brands[0].artwork, 'novitec');
});
test('all-results links use the production search route and preserve special characters in queries', () => {
  const url = new URL(previewSearchHref('  carbon & exhaust + Ferrari  '), 'https://example.com');
  assert.equal(url.pathname, '/search');
  assert.equal(url.searchParams.get('q'), 'carbon & exhaust + Ferrari');
  assert.equal(new URL(previewSearchHref('x'.repeat(150)), 'https://example.com').searchParams.get('q').length, 100);
});

const { searchDirectory } = load(resolve(root, 'app/preview/shop/search.ts'));
const { searchProducts } = load(resolve(root, 'lib/shop/search.ts'));

test('Live CAPRISTO groups replace only their own sources and keep SKU search working', () => {
  const { consolidatedCapristoCards } = load(resolve(root, 'lib/shop/capristo-product-groups.ts'));
  const card = handle => ({ handle, title: 'Midpipes', vendor: 'Capristo', tags: [] });
  const originals = ['capristo-02fe14903004', 'capristo-02fe14903005', 'capristo-02fe14903010'].map(card);
  const group = card('capristo-ferrari-12cilindri-midpipes');
  assert.deepEqual(consolidatedCapristoCards(originals), originals);
  const visible = consolidatedCapristoCards([...originals, group]);
  assert.deepEqual(visible, [originals[2], group]);
  for (const sku of ['02FE14903004', '02FE14903005']) assert.deepEqual(searchProducts(visible, sku), [group]);
});

test('Ferrari groups replace earlier listings and keep original references searchable', () => {
  const { consolidatedCapristoCards, completeCapristoGroup } = load(resolve(root, 'lib/shop/capristo-product-groups.ts'));
  const card = slug => ({ handle: 'capristo-' + slug, title: 'Ferrari', vendor: 'Capristo', tags: [] });
  const early = card('ferrari-testarossa-1985-1987-exhaust');
  for (const [slug, previous, refs, skus] of [
    ['f430-and-430-scuderia-sport-catalysts', ['ferrari-f430-sport-catalysts', 'ferrari-430-scuderia-sport-catalysts'],
      ['02FE02303010', '02FE02303020'], ['02FE02303021', '02FE02303020', '02FE02303014', '02FE02303010', '02FE02303023', '02FE02303022']],
    ['360-exhaust', ['ferrari-360-valved-exhaust', '02fe02203001'], ['02FE02203001', '02FE02203002'],
      ['02FE02203002', '02FE02203010', 'LP-02FE02203001-S1', 'LP-02FE02203001-S2', 'LP-02FE02203001-S3']],
    ['512-testarossa-exhaust', ['ferrari-512-testarossa-valved-exhaust', 'ferrari-512-testarossa-non-valved-exhaust'],
      ['02FE05903001', '02FE05903014'], ['02FE05903002', '02FE05903010', '02FE05903014',
        'LP-02FE05903001-S1', 'LP-02FE05903001-S2', 'LP-02FE05903001-S3']],
    ['488-f8-carbon-fuel-filler-cap', ['03fe08710005', '03fe08710043'], ['03FE08710005', '03FE08710043'],
      ['03FE08710005LG', '03FE08710005LM', '03FE08710043LG', '03FE08710043LM']],
    ['488-spider-rear-lid', ['03fe08710012', '03fe08710013'], ['03FE08710012', '03FE08710013'],
      ['03FE08710012', '03FE08710013LG', '03FE08710013LM']],
  ]) {
    const combined = card('ferrari-' + slug);
    const fallback = previous.map(card);
    assert.deepEqual(consolidatedCapristoCards(fallback), fallback);
    assert.ok(completeCapristoGroup(combined.handle, skus.map(sku => ({ sku }))));
    for (const sources of [fallback, refs.map(ref => card(ref.toLowerCase()))]) {
      const visible = consolidatedCapristoCards([early, ...sources, combined]);
      assert.deepEqual(visible, [early, combined]);
      for (const ref of [...refs, ...skus]) assert.deepEqual(searchProducts(visible, ref), [combined]);
    }
  }
});

test('global search uses the main directories without duplicating model results by supplier', () => {
  assert.equal(searchDirectory(models, 'novitec').brands[0].href.split('#')[0], '/brands/novitec');
  assert.equal(searchDirectory(models, 'wheels').categories[0].href, '/categories/wheels');
  const result = searchDirectory(models, '12 cilindri');
  assert.equal(result.vehicles.length, 1);
  assert.equal(result.vehicles[0].href, '/vehicles/ferrari/12cilindri');
  assert.equal('collections' in result, false);
  assert.equal(searchDirectory(models, 'novitec 12cilindri coupe').vehicles[0].href, coupe.brands[0].href);
});

test('compact and punctuated article numbers rank the exact reference first', () => {
  const part = { title: 'NOVITEC - Front Spoiler for Ferrari 12Cilindri - F6 012 21', tags: [], vendor: 'NOVITEC', productType: 'Spoiler' };
  const similar = { ...part, title: part.title + '1' };
  for (const q of ['F6 012 21', 'f601221', 'F6-012-21']) {
    assert.equal(searchProducts([similar,part], q)[0], part);
  }
  assert.deepEqual(searchProducts([part], 'f601222'), []);
  assert.deepEqual(searchProducts([part], '12 cilindri'), [part]);
  assert.deepEqual(searchProducts([part], '---'), []);
});

test('homepage previews link to the filtered shop and skip drafts, missing photos and held products', () => {
  const { featuredProductTabs } = load(resolve(root, 'lib/shop/home-featured.ts'));
  const items = Array.from({ length: 6 }, (_, i) => ({
    id: String(i), handle: 'part-' + i, productType: 'Exhaust', title: 'Valved exhaust ' + i,
    vendor: 'Valvetronic Designs', tags: ['make_ferrari'], featuredImage: { url: 'photo-' + i },
    availableForSale: true, priceRange: { minVariantPrice: { amount: '5600' } },
  }));
  const tabs = featuredProductTabs([
    { ...items[0], id: 'draft', draftReference: 'X' },
    { ...items[0], id: 'held', tags: ['review_fitment'] },
    { ...items[0], id: 'placeholder', featuredImage: null },
    ...items,
  ]);
  assert.deepEqual(tabs.map(t => t.href), ['/shop', '/shop?upgrade=performance-and-exhausts#parts']);
  for (const tab of tabs) {
    assert.equal(tab.count, 8);
    assert.deepEqual(tab.picks.map(p => p.id), ['0', '1', '2', '3', '4']);
  }
  const wheel = { ...items[1], handle: 'techart-formula-ix-race-wheel-set-for-porsche-911-992-2-turbo-s' };
  const [all, byCategory] = featuredProductTabs([
    { ...items[0], handle: 'techart-gtstreet-r-aerokit-for-porsche-911-992-1-turbo-turbo-s' },
    wheel,
    items[2],
  ]);
  assert.equal(all.count, 3);
  assert.equal(all.picks[0].id, '1');
  for (const tab of [all, byCategory]) {
    assert.equal(tab.picks.find(p => p.id === '1').featuredImage.url, '/images/home/featured/techart-formula-ix-angle.webp');
    assert.equal(tab.picks.find(p => p.id === '2').featuredImage.url, 'photo-2');
  }
  assert.equal(wheel.featuredImage.url, 'photo-1');
  assert.ok([all, byCategory].every(tab => tab.picks.every(item => item.id !== '0')));
  assert.deepEqual(featuredProductTabs([]), []);
});

test('featured tabs keep category photos scoped, respect eligibility and backfill removed picks', () => {
  const { featuredProductTabs } = load(resolve(root, 'lib/shop/home-featured.ts'));
  const { highlights, categoryPhotoOrder, withFeaturedPhoto } = load(resolve(root, 'lib/shop/featured-photos.ts'));
  const handles = [...new Set([...highlights.keys(), ...categoryPhotoOrder])];
  for (const handle of handles) {
    const source = { handle, featuredImage: { url: 'original' } };
    const card = withFeaturedPhoto(source);
    assert.match(card.featuredImage.url, /^\/images\/home\/featured\/[^/]+\.webp$/);
    assert.equal(readFileSync(resolve(root, 'public' + card.featuredImage.url), 'ascii').slice(8, 12), 'WEBP');
    assert.equal(source.featuredImage.url, 'original');
  }
  const parts = ['ordinary', ...categoryPhotoOrder.slice(0, 5)].map((handle, index) => ({
    handle, id: String(index), title: 'Part ' + index, tags: ['category_exhaust'], productType: 'Exhaust',
    vendor: 'NOVITEC', availableForSale: index !== 2, priceRange: { minVariantPrice: { amount: '1500' } },
    featuredImage: { url: 'photo-' + index },
  }));
  const [, tab] = featuredProductTabs(parts);
  assert.deepEqual(tab.picks.map(p => p.id), ['1', '3', '4', '5', '0']);
  assert.equal(tab.picks.at(-1).featuredImage.url, 'photo-0');
});

test('homepage keeps FI between CAPRISTO and Gintani only when live or in the development preview', () => {
  const { featuredProductTabs } = load(resolve(root, 'lib/shop/home-featured.ts'));
  const handles = [
    'novitec-nf10-wheel-set-purosangue',
    'lamborghini-revuelto-f1-exhaust-package',
    'techart-formula-ix-race-wheel-set-for-porsche-911-992-2-turbo-s',
    'capristo-03fe13810006',
    'fi-exhaust-lamborghini-revuelto-lm-rvtu-cboe',
    'gintani-mclaren-765lt'
  ];
  const items = handles.map((handle, i) => ({
    id: String(i), handle, title: 'Product ' + i, vendor: i === 4 ? 'FI Exhaust' : 'Valvetronic Designs',
    tags: ['fi-2026'], productType: 'Exhaust', featuredImage: { url: 'photo-' + i },
    availableForSale: true, priceRange: { minVariantPrice: { amount: '5600' } },
  })).reverse();
  const before = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    assert.deepEqual(featuredProductTabs(items)[0].picks.map(p => p.handle), handles);
    const draft = items.map(item => item.id === '4' ? { ...item, draftReference: 'LM-RVTU-CBOE', availableForSale: false } : item);
    assert.deepEqual(featuredProductTabs(draft)[0].picks.map(p => p.id), ['0', '1', '2', '3', '5']);
    process.env.NODE_ENV = 'development';
    const [all, category] = featuredProductTabs(draft);
    assert.deepEqual(all.picks.map(p => p.handle), handles);
    assert.equal(all.count, 5);
    assert.ok(!category.picks.some(p => p.id === '4'));
  } finally {
    if (before === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = before;
  }
});

test('shop mixes parts brands and leaves collectibles available in the original search input', () => {
  const { shopFeaturedOrder } = load(resolve(root, 'lib/shop/vehicle-parts.ts'));
  const products = [
    { vendor: 'NOVITEC', id: 1, featuredImage: {} },
    { vendor: 'NOVITEC', id: 2, featuredImage: {} },
    { vendor: 'TECHART', id: 3, featuredImage: null },
    { vendor: 'TECHART', id: 4, featuredImage: {} },
    { vendor: 'CAPRISTO', id: 5, featuredImage: {} },
    { vendor: 'LXP Collectibles', id: 6, featuredImage: {} },
  ];
  assert.deepEqual(shopFeaturedOrder(products).map(item => item.id), [1, 4, 5, 2, 3]);
  assert.deepEqual(products.map(item => item.id), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(shopFeaturedOrder([]), []);
});

const { searchCardCopy } = load(resolve(root, 'lib/shop/vehicle-parts.ts'));
test('the combined F430 card uses the shorter title without changing the product name', () => {
  const part = { handle: 'capristo-ferrari-f430-and-430-scuderia-sport-catalysts', tags: [],
    title: 'Ferrari F430 & 430 Scuderia Sport Catalytic Converters' };
  assert.equal(searchCardCopy(part).title, 'Ferrari F430 Sport Catalytic Converters');
  assert.equal(searchCardCopy({ ...part, handle: 'other' }).title, part.title);
});
test('search cards retain fitment and separate part references from titles', () => {
  assert.deepEqual(searchCardCopy({ tags: [], title: 'NOVITEC - Front Spoiler for Ferrari 12Cilindri - F6 012 21' }, 'F601221'),
    { title: 'Front Spoiler for Ferrari 12Cilindri', reference: 'F6 012 21' });
  assert.deepEqual(searchCardCopy({ tags: [], title: 'CAPRISTO - Exhaust for Ferrari 12Cilindri Spider' }, '02FE14903007'),
    { title: 'Exhaust for Ferrari 12Cilindri Spider', reference: '02FE14903007' });
  assert.deepEqual(searchCardCopy({ tags: [], title: 'Valvetronic Designs - Lamborghini Revuelto F1 Exhaust Package' }),
    { title: 'Lamborghini Revuelto F1 Exhaust Package', reference: undefined });
});

test('used OEM cards show the supplied manufacturer references instead of stockroom SKUs', () => {
  const part = { tags: ['LXP Used'], vendor: 'Ferrari', title: 'Ferrari SF90 OEM GPF Pair - Left / Right - 867549 / 867548 - Used' };
  assert.deepEqual(searchCardCopy(part, 'LXP02-003-002'), {
    title: 'Ferrari SF90 OEM GPF Pair - Left / Right', reference: '867549 / 867548',
  });
  const wheel = { ...part, title: 'Ferrari F8 Wheel Set - 861242 / 861243 / 861251 / 861252 - Used' };
  assert.equal(searchCardCopy(wheel, 'LXP02-002-005 / LXP02-002-006 …').reference, '861242 / 861243 / 861251 / 861252');
  for (const title of ['Ferrari Wheel - Used', 'Ferrari Wheel - LXP02-002-005 - Used', 'Ferrari Wheel - Left / Right - Used']) {
    assert.equal(searchCardCopy({ ...part, title }, 'LXP02-002-005').reference, undefined);
  }
  assert.equal(searchCardCopy({ ...part, tags: ['manufacturer_unconfirmed'] }).reference, undefined);
});
