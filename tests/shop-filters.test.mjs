import { existsSync, readFileSync } from 'node:fs';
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
const { updateFilters, filterUrl, fitOptions, filterProducts, techartFitmentLabel } = load(resolve(root, 'lib/shop/taxonomy.ts'));
const { novitecModelProducts, novitecModelScope, novitecModelFamily, novitecModelPickerCover, novitecShopProfile } = load(resolve(root, 'lib/shop/novitec-models.ts'));
const { prepareNovitecProgramme, prepareNovitecShop, novitecArticleNumbers } = load(resolve(root, 'lib/shop/novitec-programme.ts'));
const { normalizeNovitecFilters, novitecFilterVariants, novitecListedVariants } = load(resolve(root, 'lib/shop/novitec-variants.ts'));
const { huracanVersions } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
const { lamborghiniVariantFamilies } = load(resolve(root, 'lib/shop/novitec-lamborghini-range.ts'));
const novitecPlaceholders = load(resolve(root, 'lib/generated/novitec-selector-placeholders.json'));

const { stockCards, stockSelection } = load(resolve(root, 'lib/shop/stock-catalogue.ts'));
test('stock thumbnails keep the original AMG silver-lip set and pair separate from featured artwork', () => {
  const { stockThumbnail } = load(resolve(root, 'lib/shop/stock-thumbnails.ts'));
  for (const [handle, file] of [
    ['amg-22-inch-wheels-black-silver-lip-set-of-4', 'lxp06-002-001-dsc03294.jpg'],
    ['amg-22-inch-wheels-black-silver-lip', 'lxp06-002-005-dsc03305.jpg'],
  ]) {
    const featuredImage = { url: 'https://cdn.shopify.com/files/' + file + '?v=123' };
    const product = { handle, featuredImage };
    const card = { ...product, ...stockThumbnail(product) };
    assert.equal(card.featuredImage, featuredImage);
    assert.ok(card.wheelFrame);
    const changed = { handle, featuredImage: { url: '/replacement.jpg' } };
    const replacement = { ...changed, ...stockThumbnail(changed) };
    assert.equal(replacement.featuredImage, changed.featuredImage);
    assert.equal(replacement.wheelFrame, undefined);
  }
  const product = { handle: 'mclaren-720s-valved-exhaust', featuredImage: { url: '/original.jpg' } };
  const { featuredImage } = stockThumbnail(product);
  assert.equal(product.featuredImage.url, '/original.jpg');
  assert.ok(existsSync(resolve(root, 'public' + featuredImage.url)));
});

test('All combines stock groups once per product and preserves fitment, variants and OEM references', () => {
  const product = { id: 'a', handle: 'a', vendor: 'Valvetronic Designs', title: 'Valvetronic Designs - Exhaust',
    tags: ['car_make_lamborghini', 'car_model_urus'], productType: 'Exhaust', stockedVariantId: '412', stockedSku: 'VT-412' };
  const available = stockCards([product, { ...product, id: 'b', handle: 'b', vendor: 'URBAN Automotive' }], {});
  const used = stockCards([{ ...product, id: 'c', handle: 'c', vendor: 'Lamborghini', tags: ['LXP Used'],
    title: 'Lamborghini Urus 23" Wheel - 4ML601025AE - Used' }], { lamborghini: [{ name: 'Urus', slug: 'urus' }] });
  const all = stockSelection('all', available, used);
  assert.deepEqual(all.products.map(item => item.id), ['a', 'b', 'c']);
  assert.deepEqual(all.fitments.byHandle.c, [{ generation: 'lamborghini-urus' }]);
  const overlap = stockSelection('all', [...available, { ...used[0] }], used);
  assert.deepEqual(overlap.products.map(item => item.id), ['a', 'b', 'c']);
  assert.deepEqual(stockSelection('all', [], used).products, used);
  assert.deepEqual(all.counts, { all: 3, new: 2, used: 1, urban: 1 });
  assert.deepEqual(overlap.counts, all.counts);
  assert.deepEqual(stockSelection('new', [...available, ...used], used).products, available);
  assert.deepEqual(stockSelection('new', [], used).products, []);
  assert.deepEqual(stockSelection('urban', available, used).products.map(item => item.id), ['b']);
  assert.equal(available[0].stockedVariantId, '412');
  assert.equal(available[0].reference, 'VT-412');
  const group = stockSelection('used', available, used);
  assert.deepEqual(group.products.map(item => item.reference), ['4ML601025AE']);
  assert.equal(group.fitments.modelByGeneration['lamborghini-urus'], 'lamborghini');
  assert.deepEqual(group.fitments.byHandle.c, [{ generation: 'lamborghini-urus' }]);
});

test('CAPRISTO dropdown search matches grouped vehicle names without changing selections or counts', () => {
  const { searchVehicleOptions } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const options = [
    { name: 'Coupé', slug: 'ferrari-12cilindri:coupe', group: '12Cilindri', count: 2 },
    { name: 'Coupé', slug: 'lamborghini-huracan:coupe', group: 'Huracán', count: 3 },
    { name: 'SF90', slug: 'ferrari-sf90', count: 0 },
  ];
  assert.deepEqual(searchVehicleOptions(options, 'huracan coupe'), [options[1]]);
  assert.deepEqual(searchVehicleOptions(options, 'COUPE'), options.slice(0, 2));
  assert.deepEqual(searchVehicleOptions(options, 'SF-90'), [options[2]]);
  assert.deepEqual(searchVehicleOptions(options, 'nothing'), []);
  assert.equal(searchVehicleOptions(options, '  '), options);
});

test('changing stock condition retains selected vehicles without broadening an empty match', () => {
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const product = { id: 'a', handle: 'a', vendor: 'Valvetronic Designs', title: 'Exhaust',
    tags: ['car_make_lamborghini', 'car_model_revuelto'], productType: 'Exhaust' };
  const available = stockCards([product], {});
  const used = stockCards([{ ...product, id: 'b', handle: 'b', vendor: 'OEM',
    tags: ['condition_used', 'car_make_lamborghini', 'car_model_urus'] },
    { ...product, id: 'c', handle: 'c', vendor: 'OEM', tags: ['condition_used', 'car_make_bentley'] }], {});
  const params = new URLSearchParams('make=lamborghini&model=lamborghini-urus&make=bentley');
  const fresh = stockSelection('new', available, used, params);
  assert.deepEqual(fresh.vehicleMakes.sort(), ['bentley', 'lamborghini']);
  assert.equal(fresh.fitments.modelByGeneration['lamborghini-urus'], 'lamborghini');
  const filter = { vehicle: params.getAll('make'), generation: params.getAll('model'), version: [], body_style: [] };
  assert.equal(matchesFitment(fresh.fitments, 'a', filter, ['lamborghini']), false);
  const restored = stockSelection('used', available, used, params);
  assert.equal(matchesFitment(restored.fitments, 'b', filter, ['lamborghini']), true);
  assert.equal(matchesFitment(restored.fitments, 'c', filter, ['bentley']), true);
  assert.deepEqual(stockSelection('new', available, used).vehicleMakes, ['lamborghini']);
});

test('used stock detects makes outside the eight menu shortcuts and avoids partial model matches', () => {
  const used = { handle: 'used', vendor: 'OEM', tags: ['condition_used'], stockedVariantId: '443' };
  const choices = { bentley: [{ name: 'Bentayga', slug: 'bentayga' }], mercedes: [{ name: 'GT', slug: 'gt' }] };
  const cards = stockCards(['Bentley Bentayga wheels', 'Land Rover Range Rover wheels', 'Mercedes-AMG GT63 exhaust']
    .map(title => ({ ...used, title })), choices);
  assert.deepEqual(cards.map(card => card.fittedModels), [['bentley'], ['land_rover'], ['mercedes']]);
  assert.deepEqual(cards[0].models.map(model => model.slug), ['bentley-bentayga']);
  assert.deepEqual(cards[2].models, []);
});

const { availabilityFilters, combinedAvailability } = load(resolve(root, 'lib/shop/availability-filters.ts'));

test('availability controls only appear when they can narrow the catalogue', () => {
  const products = [{ id: 'a' }, { id: 'b' }];
  const choices = (a, b) => availabilityFilters(products, { a, b, unrelated: 'In Stock' });
  for (const status of ['In Stock', 'Special Order', 'Out of stock', undefined]) {
    assert.deepEqual(choices(status, status), { stock: false, order: false });
  }
  assert.deepEqual(choices('Special Order', undefined), { stock: false, order: false });
  assert.deepEqual(choices('In Stock', 'Special Order'), { stock: true, order: true });
  assert.equal(combinedAvailability(new Set(['Special Order', 'In Stock'])), 'In Stock');
  assert.equal(combinedAvailability(new Set(['Out of stock', 'Special Order'])), 'Special Order');
  assert.equal(combinedAvailability(new Set([undefined, 'In Stock'])), 'In Stock');
  assert.equal(combinedAvailability(new Set([undefined, 'Out of stock'])), undefined);
  assert.deepEqual(choices('In Stock', 'Out of stock'), { stock: true, order: false });
});

const programmePart = (article, productType = 'Exhaust') => ({
  id: article, title: 'NOVITEC part ' + article, handle: 'part-' + article.replaceAll(' ', '-'),
  vendor: 'NOVITEC', productType, tags: ['car_ferrari', 'model_12cilindri'],
  priceRange: { minVariantPrice: { amount: article.endsWith('10') ? '200' : '100' } },
});

test('NOVITEC model order follows publisher sequence rather than article number', () => {
  const parts = ['F1 012 10', 'F1 012 88', 'F1 012 11', 'F1 012 90', 'F1 012 80'].map(article => programmePart(article));
  assert.deepEqual(prepareNovitecProgramme(parts, '12cilindri_coupe').map(p => p.id),
    ['F1 012 11', 'F1 012 10', 'F1 012 80', 'F1 012 90', 'F1 012 88']);
  assert.deepEqual(prepareNovitecProgramme(parts, '12cilindri_spider').map(p => p.id),
    ['F1 012 10', 'F1 012 11', 'F1 012 80', 'F1 012 90', 'F1 012 88']);
});

test('NOVITEC McLaren body pages only include parts verified for that version', () => {
  const part = (id, tags) => ({ ...programmePart(id), tags: ['car_mclaren', ...tags] });
  const products = [
    part('coupe-intakes', ['model_720s', 'model_765lt', 'fit_720s_coupe', 'fit_765lt_coupe']),
    part('spider-intakes', ['model_720s', 'model_765lt', 'fit_720s_spider', 'fit_765lt_spider']),
    part('shared-exhaust', ['model_720s', 'fit_720s_coupe', 'fit_720s_spider']),
    part('unverified-body', ['model_720s']),
    part('gt-only', ['model_gt']),
  ];
  const ids = model => novitecModelProducts(products, 'mclaren', model).map(product => product.id);
  assert.deepEqual(ids('720s_coupe'), ['coupe-intakes', 'shared-exhaust']);
  assert.deepEqual(ids('720s_spider'), ['spider-intakes', 'shared-exhaust']);
  assert.deepEqual(ids('765lt_spider'), ['spider-intakes']);
  assert.deepEqual(ids('gt'), ['gt-only']);
  assert.deepEqual(ids('720s'), ['coupe-intakes', 'spider-intakes', 'shared-exhaust', 'unverified-body']);
  for (const model of ['artura', '765lt', '720s', '600lt', '570s']) {
    const variants = novitecFilterVariants({ brand: 'novitec', make: 'mclaren', model });
    assert.deepEqual(variants.map(variant => variant.key).sort(), ['coupe', 'spider']);
  }
});

test('NOVITEC McLaren catalogue headers have an exact profile and separate shadow', () => {
  const selections = ['artura', '765lt', '720s', '600lt', '570s']
    .flatMap(model => ['coupe', 'spider'].map(body => [model, body]));
  selections.push(['gt']);
  for (const [model, body] of selections) {
    const profile = novitecShopProfile(model, body);
    const slug = [model, body].filter(Boolean).join('-');
    assert.equal(profile?.src, `/images/novitec-models/shop-profiles/mclaren-${slug}-v2.webp`);
    assert.ok(profile.separateShadow);
    assert.ok(existsSync(resolve(root, 'public', '.' + profile.src)), profile.src);
    assert.ok(novitecPlaceholders[profile.src], profile.src);
  }
});

test('NOVITEC Ferrari catalogue headers have current cutouts for the available versions', () => {
  const standalones = ['849_testarossa', 'amalfi', 'daytona_sp3', 'purosangue', 'gtc4_lusso'];
  const families = ['296', '12cilindri', 'sf90', 'roma', '812', 'f8', '488', '458', 'f12'];
  const selections = [
    ...standalones.map(model => [model]),
    ...families.flatMap(model => novitecListedVariants('ferrari', model).map(variant => [model, variant.key])),
  ];
  const profiles = new Set();
  for (const [model, body] of selections) {
    const profile = novitecShopProfile(model, body);
    assert.ok(profile?.separateShadow, [model, body].filter(Boolean).join('/'));
    if (model === '812' && ['competizione', 'competizione_a'].includes(body)) {
      assert.equal(profile.src, '/images/brand-models/ferrari/812-' + body.replaceAll('_', '-') + '.webp');
    } else assert.match(profile.src, /-profile-v3\.webp$/);
    assert.ok(existsSync(resolve(root, 'public', '.' + profile.src)), profile.src);
    assert.ok(novitecPlaceholders[profile.src], profile.src);
    profiles.add(profile.src);
  }
  assert.equal(profiles.size, 31);
});

test('NOVITEC Rolls-Royce groups matching catalogue variants and uses distinct header cutouts', () => {
  const make = 'rolls_royce';
  const families = ['cullinan', 'ghost', 'phantom'];
  const profiles = [
    ...['spectre', 'wraith', 'dawn'].map(model => novitecShopProfile(model)),
    ...families.flatMap(model => novitecListedVariants(make, model).map(variant => novitecShopProfile(model, variant.key))),
  ];
  assert.equal(new Set(profiles.map(profile => profile?.src)).size, 11);
  assert.ok(profiles.every(profile => profile?.separateShadow && existsSync(resolve(root, 'public', '.' + profile.src))));
  assert.ok(profiles.every(profile => novitecPlaceholders[profile.src]));
  for (const model of [...families, 'spectre', 'wraith', 'dawn']) {
    const newest = novitecListedVariants(make, model)[0]?.key;
    assert.equal(novitecModelPickerCover(make, model), novitecShopProfile(model, newest)?.src);
  }
  assert.equal(novitecModelPickerCover(make, 'cullinan', 'series_i'), novitecShopProfile('cullinan', 'series_i')?.src);

  const part = (model) => ({ vendor: 'Novitec', tags: ['brand_novitec', 'car_rolls_royce', `model_${model}`] });
  const ghost = part('ghost_ii');
  const ghostSeriesII = part('ghost_ii_series_ii');
  const dawn = part('dawn');
  const scope = { brand: 'novitec', make, model: 'ghost' };
  assert.deepEqual(filterProducts([ghost, ghostSeriesII, dawn], scope), [ghost, ghostSeriesII]);
  assert.deepEqual(filterProducts([ghost, ghostSeriesII, dawn], { ...scope, body: 'ii' }), [ghost]);
  assert.deepEqual(filterProducts([ghost, ghostSeriesII, dawn], { ...scope, body: 'ii_series_ii' }), [ghostSeriesII]);
});

test('NOVITEC family cards show the first listed profile or the requested version', () => {
  const cases = [
    ['ferrari', '296', 'speciale_a', 'gtb'],
    ['ferrari', 'sf90', 'spider', 'stradale'],
    ['lamborghini', 'urus', 'se', 'performante'],
    ['lamborghini', 'huracan', 'sterrato', 'tecnica'],
    ['mclaren', '720s', 'spider', 'coupe'],
    ['mclaren', '570s', 'coupe', 'spider'],
  ];
  for (const [make, model, first, other] of cases) {
    assert.equal(novitecModelPickerCover(make, model), novitecShopProfile(model, first)?.src);
    assert.equal(novitecModelPickerCover(make, model, other), novitecShopProfile(model, other)?.src);
    assert.notEqual(novitecModelPickerCover(make, model), novitecModelPickerCover(make, model, other));
  }
  for (const model of ['750s', 'senna']) {
    const cover = novitecModelPickerCover('mclaren', model);
    assert.ok(cover && existsSync(resolve(root, 'public', '.' + cover)));
    assert.ok(novitecPlaceholders[cover], cover);
  }
  const { nlargoSelectorProfile } = load(resolve(root, 'lib/nlargo-allocation.ts'));
  for (const body of [undefined, 'spider', 'coupe']) {
    assert.equal(novitecModelPickerCover('ferrari', '12cilindri', body), nlargoSelectorProfile);
  }
  assert.ok(novitecPlaceholders[nlargoSelectorProfile], nlargoSelectorProfile);
});

test('NOVITEC Lamborghini catalogue headers have profiles for every selectable version', () => {
  const photos = new Set();
  const models = [['temerario'], ['revuelto'], ...Object.entries(lamborghiniVariantFamilies)
    .flatMap(([model, variants]) => variants.map(variant => [model, variant.key]))];
  for (const [model, body] of models) {
    const profile = novitecShopProfile(model, body);
    assert.ok(profile?.separateShadow, [model, body].filter(Boolean).join('/'));
    photos.add(profile.src);
  }
  for (const body of ['base', 'evo', 'performante']) {
    const versions = huracanVersions({ brand: 'novitec', make: 'lamborghini', model: 'huracan', body });
    for (const version of versions) {
      const slug = `huracan-${body}-${version.key.replaceAll('_', '-')}`;
      assert.equal(version.profile, `/images/novitec-models/shop-profiles/${slug}-profile-v3.webp`);
      photos.add(version.profile);
    }
  }
  assert.equal(photos.size, 28);
  for (const src of photos) {
    assert.ok(existsSync(resolve(root, 'public', '.' + src)), src);
    assert.ok(novitecPlaceholders[src], src);
  }
});

test('NOVITEC abbreviated article variants match their published product group', () => {
  assert.deepEqual(novitecArticleNumbers('F4 012 00 / 01 / 70 / 96 /97'),
    ['F401200', 'F401201', 'F401270', 'F401296', 'F401297']);
  const parts = [programmePart('F4-012-62', 'Wheels'), programmePart('F4 012 70', 'Wheels')];
  assert.deepEqual(prepareNovitecProgramme(parts, '12cilindri_coupe').map(p => p.id), ['F4 012 70', 'F4-012-62']);
});

test('F8 reflectors sit with aerodynamic bodywork rather than a standalone special-parts section', () => {
  const reflector = { ...programmePart('F9 444 06', 'Accessories'), title: 'NOVITEC - Reflector for Ferrari F8 Tributo / F8 Spider - F9 444 06', tags: ['car_ferrari', 'model_f8'] };
  for (const version of ['f8_tributo', 'f8_spider']) {
    const prepared = prepareNovitecProgramme([reflector], version);
    assert.equal(prepared[0].programmeCategory, 'Aerodynamics');
    assert.equal(filterProducts(prepared, { category: 'Aerodynamics' }).length, 1);
    assert.equal(filterProducts(prepared, { category: 'Special Parts' }).length, 0);
  }
});

test('NOVITEC groups retain every item, preserve source products and allow price sorting', () => {
  const parts = [programmePart('F6 012 21', 'Aerodynamics'), programmePart('F5 012 31', 'Suspension'),
    programmePart('F4 012 70', 'Wheels'), programmePart('F1 012 10'), programmePart('F1 012 11'), programmePart('unlisted part')];
  const prepared = prepareNovitecProgramme(parts, '12cilindri_coupe');
  assert.equal(prepared.length, parts.length);
  assert.equal(parts[0].programmeCategory, undefined);
  assert.deepEqual([...new Set(prepared.map(p => p.programmeCategory))], ['Performance & Exhaust', 'Wheels', 'Suspension', 'Aerodynamics']);
  const selected = filterProducts(prepared, { category: 'Performance & Exhaust', sort: 'price-up' });
  assert.equal(selected.length, 3);
  assert.equal(selected.at(-1).id, 'F1 012 10');
  assert.equal(filterProducts(prepared, { category: 'Exhaust' }).length, 3);
  assert.equal(filterProducts(parts, { category: 'Exhaust' }).length, 3);
});

test('NOVITEC shop groups mixed models without changing other supplier tabs or counts', () => {
  const coupe = ['F1 012 10', 'F1 012 11'].map(article => programmePart(article));
  const f8 = ['F1 444 41', 'F1 444 40'].map(article => ({ ...programmePart(article), tags: ['car_ferrari', 'model_f8'] }));
  const wheel = programmePart('F4 012 70', 'Wheels');
  const other = { ...programmePart('other exhaust'), vendor: 'CAPRISTO' };
  const products = [wheel, f8[0], coupe[0], other, f8[1], coupe[1]];
  const prepared = prepareNovitecShop(products, { brand: 'novitec' });
  assert.deepEqual(filterProducts(prepared, { brand: 'novitec' }).map(p => p.id),
    ['F1 012 11', 'F1 012 10', 'F1 444 40', 'F1 444 41', 'F4 012 70']);
  assert.equal(prepared.length, products.length);
  assert.equal(prepared.find(p => p.vendor === 'CAPRISTO'), other);
  assert.equal(prepareNovitecShop(products, { brand: 'capristo' }), products);
  assert.deepEqual(filterProducts(prepared, { brand: 'novitec', category: 'Performance & Exhaust', model: 'f8' }).map(p => p.id), ['F1 444 40', 'F1 444 41']);
  assert.deepEqual(prepareNovitecShop(coupe, { brand: 'novitec', model: '12cilindri', body: 'spider' }).map(p => p.id), ['F1 012 10', 'F1 012 11']);
});

test('legacy 812 links select the family and correct variant, including exclusive fitment', () => {
  const filters = normalizeNovitecFilters({ brand: 'novitec', make: 'ferrari', model: '812_gts', category: 'Aerodynamics' });
  assert.deepEqual(filters, { brand: 'novitec', make: 'ferrari', model: '812', body: 'gts', category: 'Aerodynamics' });
  assert.deepEqual(novitecFilterVariants(filters).map(v => v.name),
    ['812 GTS', '812 Superfast', '812 Competizione', '812 Competizione A']);
  const shared = { ...programmePart('F6 812 01', 'Aerodynamics'), title: 'Front spoiler for 812 Superfast and GTS', tags: ['car_ferrari', 'model_812_superfast', 'model_812_gts'] };
  const coupe = { ...shared, title: 'Rear spoiler for 812 Superfast' };
  const spider = { ...shared, title: 'Rear spoiler for 812 GTS' };
  assert.deepEqual(filterProducts([shared, coupe, spider], filters), [shared, spider]);
  assert.deepEqual(filterProducts([shared, coupe, spider], { ...filters, body: 'superfast' }), [shared, coupe]);
  assert.equal(filterProducts([shared, coupe, spider], { ...filters, body: undefined }).length, 3);
  assert.equal(updateFilters(filters, { model: 'f8' }).body, undefined);
});

test('12Cilindri Spider filter uses verified shared fitment without the Coupé spoiler', () => {
  const shared = { ...programmePart('F1 012 10'), handle: 'novitec-ferrari-12cilindri-f1-012-10' };
  const coupe = { ...programmePart('F6 012 25'), handle: 'novitec-rearspoiler-carbon-12cilindri-coupe' };
  const filters = { brand: 'novitec', make: 'ferrari', model: '12cilindri', body: 'spider' };
  assert.deepEqual(filterProducts([shared, coupe], filters), [shared]);
  assert.deepEqual(filterProducts([shared, coupe], { ...filters, body: 'coupe' }), [shared, coupe]);
});

test('Urus and Cullinan families offer catalogue variants with distinct model tags', () => {
  const families = [
    ['lamborghini', 'urus', ['urus', 'urus_s', 'urus_performante', 'urus_se']],
    ['rolls_royce', 'cullinan', ['cullinan', 'cullinan_series_ii']],
  ];
  for (const [make, family, variantTags] of families) {
    const products = variantTags.map(model => ({ ...programmePart(model), tags: ['car_' + make, 'model_' + model] }));
    const filters = { brand: 'novitec', make, model: family };
    assert.equal(filterProducts(products, filters).length, products.length);
    for (const variant of novitecFilterVariants(filters)) {
      assert.deepEqual(filterProducts(products, { ...filters, body: variant.key }).map(p => p.id), [variant.tag]);
    }
  }
  assert.equal(novitecFilterVariants({ brand: 'novitec', make: 'ferrari', model: 'purosangue' }).length, 0);
});

test('12Cilindri Spider includes verified shared parts and excludes conflicting or unknown fitment', () => {
  const part = { title: '12Cilindri part', vendor: 'NOVITEC', tags: ['car_ferrari', 'model_12cilindri'] };
  const exhaust = { ...part, handle: 'novitec-ferrari-12cilindri-f1-012-10' };
  const spring = { ...part, handle: 'novitec-ferrari-12cilindri-f5-012-31' };
  const coupeSpoiler = { ...part, handle: 'novitec-rearspoiler-carbon-12cilindri-coupe' };
  const unknown = { ...part, handle: 'new-unverified-12cilindri-part' };
  const otherBrand = { ...exhaust, vendor: 'CAPRISTO' };
  const catalogue = [exhaust, spring, coupeSpoiler, unknown, otherBrand];
  assert.deepEqual(novitecModelProducts(catalogue, 'ferrari', '12cilindri_spider'), [exhaust, spring]);
  assert.deepEqual(novitecModelProducts(catalogue, 'ferrari', '12cilindri_coupe'), [exhaust, spring, coupeSpoiler, unknown]);
  assert.deepEqual(novitecModelScope('ferrari', '12cilindri_spider'), { brand: 'novitec', make: 'ferrari', model: '12cilindri' });
  assert.equal(novitecModelFamily('ferrari', '12cilindri_spider'), '12cilindri');
});
const products = [
  { title: 'Shared wheels', vendor: 'TECHART', productType: 'Wheels', tags: ['make_porsche', 'model_911', 'model_cayenne', 'fit_992_1', 'fit_e3_2'], priceRange: { minVariantPrice: { amount: '2000' } } },
  { title: 'Cayenne spoiler', vendor: 'TECHART', productType: 'Spoiler', tags: ['make_porsche', 'model_cayenne', 'fit_e3_2'], priceRange: { minVariantPrice: { amount: '1000' } } },
];

test('changing vehicle clears dependent selections and returns to page one', () => {
  const current = { brand: 'techart', make: 'porsche', model: '911', fit: '992_1', page: '4', category: 'Wheels' };
  const model = updateFilters(current, { model: 'cayenne' });
  assert.equal(model.fit, undefined);
  assert.equal(model.page, undefined);
  assert.equal(model.category, 'Wheels');
  const make = updateFilters(current, { make: 'ferrari' });
  assert.equal(make.model, undefined);
  assert.equal(make.fit, undefined);
  assert.deepEqual(updateFilters(current, { brand: 'novitec' }), { brand: 'novitec' });
  assert.equal(updateFilters(current, { category: 'Exhaust' }).page, undefined);
});

test('shared TECHART parts do not mix Porsche family fitment options', () => {
  assert.deepEqual(fitOptions(products, { brand: 'techart', model: 'cayenne' }), ['e3_2']);
  assert.deepEqual(fitOptions(products, { brand: 'techart', model: '911' }), ['992_1']);
  assert.deepEqual(fitOptions(products, { brand: 'techart' }), ['992_1', 'e3_2']);
});

test('combined filters and prices produce the matching subset', () => {
  const selection = { brand: 'techart', model: 'cayenne', fit: 'e3_2' };
  assert.equal(filterProducts(products, selection).length, 2);
  assert.equal(filterProducts(products, { ...selection, category: 'Aerodynamics' })[0].title, 'Cayenne spoiler');
  assert.equal(filterProducts(products, { ...selection, sort: 'price-up' })[0].title, 'Cayenne spoiler');
  assert.equal(filterProducts(products, { ...selection, q: 'missing part' }).length, 0);
});

test('filter URLs preserve the collection, encode values, and omit cleared filters', () => {
  assert.equal(filterUrl('/collections/techart', { brand: 'techart', q: ' Turbo S ', model: '', page: undefined }), '/collections/techart?brand=techart&q=Turbo+S');
  assert.equal(filterUrl('/shop', {}), '/shop');
});


test('a TECHART generation includes its trim and generation tags but excludes other generations', () => {
  const carrera = { ...products[0], title: '992.1 Carrera', tags: ['model_911', 'fit_992_1_carrera'] };
  const laterCarrera = { ...carrera, title: '992.2 Carrera', tags: ['model_911', 'fit_992_2_carrera'] };
  const filters = { brand: 'techart', model: '911', generation: '992_1' };
  assert.deepEqual(filterProducts([...products, carrera, laterCarrera], filters), [products[0], carrera]);
  assert.equal(filterUrl('/shop', filters), '/shop?brand=techart&model=911&generation=992_1');
});

test('changing TECHART generation clears fitment and body, and clearing a legacy fit retains generation', () => {
  const legacy = { brand: 'techart', model: '911', fit: '992_1_carrera_4s', body: 'targa' };
  assert.equal(techartFitmentLabel(legacy.fit), 'Carrera 4S');
  assert.equal(updateFilters(legacy, { fit: '' }).generation, '992_1');
  const next = updateFilters(legacy, { generation: '992_2' });
  assert.equal(next.fit, undefined);
  assert.equal(next.body, undefined);
  assert.equal(updateFilters(next, { model: 'cayenne' }).generation, undefined);
});

const { capristoFitment, capristoFitmentOptions } = load(resolve(root, 'lib/shop/capristo-fitment.ts'));
const capristoPart = (id, fits, model = '911') => ({
  ...programmePart(id), vendor: 'Capristo',
  tags: ['brand_capristo', 'make_porsche', 'model_' + model, ...fits.map(fit => 'fit_' + fit)],
});
test('CAPRISTO filters preserve exact generation, version and OPF requirements', () => {
  const parts = [
    capristoPart('carrera', ['992_1_carrera_s']),
    capristoPart('gt3', ['992_1_gt3', '992_1_gt3_touring']),
    capristoPart('race', ['992_2_gt3']),
    capristoPart('opf', ['991_2_carrera_with_opf']),
    capristoPart('no-opf', ['991_2_carrera_without_opf']),
  ];
  const scope = { brand: 'capristo', make: 'porsche', model: '911' };
  assert.equal(filterProducts(parts, scope).length, 5);
  assert.deepEqual(filterProducts(parts, { ...scope, generation: '992_1' }).map(p => p.id), ['carrera', 'gt3']);
  assert.deepEqual(filterProducts(parts, { ...scope, generation: '992_1', fit: '992_1_gt3' }).map(p => p.id), ['gt3']);
  assert.equal(filterProducts(parts, { ...scope, generation: '992_2', fit: '992_1_gt3' }).length, 0);
  assert.deepEqual(filterProducts(parts, { ...scope, fit: '991_2_carrera_without_opf' }).map(p => p.id), ['no-opf']);
});
test('CAPRISTO options parse generations and exclude unrelated model tags on shared parts', () => {
  assert.equal(capristoFitment('992_1_gt3_rs', 'porsche', '911').version, 'GT3 RS');
  assert.equal(capristoFitment('987_2_euro_5', 'porsche', 'boxster').generationLabel, '987.2');
  assert.equal(capristoFitment('g82_competition', 'bmw', 'm3'), undefined);
  assert.equal(capristoFitment('rs5_b9_coupe', 'audi', 'rs4'), undefined);
  assert.equal(capristoFitment('gt63_e_performance_c192', 'mercedes', 'gt63').generation, 'c192');
  assert.equal(capristoFitment('f8_spider', 'ferrari', 'f8').version, 'Spider');
  const shared = capristoPart('shared', ['992_1_gt3', '992_1_gt3_rs', '992_1_gt3']);
  assert.equal(capristoFitmentOptions([shared], 'porsche', '911')[0].count, 1);
});

const { valvetronicProductFitments, valvetronicFitmentOptions } = load(resolve(root, 'lib/shop/valvetronic-fitment.ts'));
const { prepareBrandCatalogue } = load(resolve(root, 'app/preview/shop/brand-catalogue.ts'));
const valvetronicPart = (handle, make, model) => ({
  ...programmePart(handle), handle, vendor: 'Valvetronic Designs',
  tags: ['brand_valvetronic', 'make_' + make, 'model_' + model],
});
test('Valvetronic shared Porsche exhaust spans verified generations without mixing GT2 and GT3', () => {
  const parts = [
    valvetronicPart('porshce-gt3-991-exhaust', 'porsche', '911'),
    valvetronicPart('f1-exhaust-system-for-porsche-991-2-gt2rs', 'porsche', '911'),
    valvetronicPart('porsche-992-gt3-valved-sport-exhaust-system', 'porsche', '911'),
  ];
  const scope = { brand: 'valvetronic', make: 'porsche', model: '911' };
  assert.equal(filterProducts(parts, { ...scope, generation: '991_1' }).length, 1);
  assert.deepEqual(filterProducts(parts, { ...scope, generation: '991_2', fit: '991_2_gt3' }).map(p => p.handle), ['porshce-gt3-991-exhaust']);
  assert.deepEqual(filterProducts(parts, { ...scope, generation: '991_2', fit: '991_2_gt2_rs' }).map(p => p.handle), ['f1-exhaust-system-for-porsche-991-2-gt2rs']);
  assert.equal(filterProducts(parts, { ...scope, generation: '992', fit: '991_2_gt3' }).length, 0);
  assert.equal(valvetronicFitmentOptions(parts, 'porsche', '911').find(x => x.key === '991_2_gt3').count, 1);
});
test('Valvetronic shared M3/M4 listings keep chassis specific to the chosen model', () => {
  const product = valvetronicPart('bmw-m3-m4-g8x-midpipe', 'bmw', 'm3');
  assert.deepEqual(valvetronicProductFitments(product, 'bmw', 'm3').map(x => x.generation), ['g80']);
  assert.deepEqual(valvetronicProductFitments(product, 'bmw', 'm4').map(x => x.generation), ['g82', 'g83']);
});
test('Valvetronic preparation repairs misleading broad-model tags and preserves real shared models', () => {
  const raw = valvetronicPart('bmw-x5m-x6m-f95-f96-valved-sport-exhaust-system', 'bmw', 'x5');
  raw.title = 'BMW X5M / X6M F95 / F96 Valved Sport Exhaust System';
  const [prepared] = prepareBrandCatalogue([raw]);
  assert.ok(prepared.tags.includes('model_x5m'));
  assert.ok(prepared.tags.includes('model_x6m'));
  assert.ok(!prepared.tags.includes('model_x5'));
  assert.equal(filterProducts([prepared], { brand: 'valvetronic', make: 'bmw', model: 'x5' }).length, 0);
  assert.equal(filterProducts([prepared], { brand: 'valvetronic', make: 'bmw', model: 'x5m', generation: 'f95' }).length, 1);
});
test('Valvetronic keeps unreviewed products visible broadly, without assuming exact compatibility', () => {
  const raw = valvetronicPart('unknown-new-system', 'porsche', '911');
  const scope = { brand: 'valvetronic', make: 'porsche', model: '911' };
  assert.equal(filterProducts([raw], scope).length, 1);
  assert.equal(filterProducts([raw], { ...scope, generation: '991_1' }).length, 0);
});

test('750S roof scoop, intakes and shared parts follow the published references', () => {
  const parts = ['63', '64', '84', '61', '00'].map(id => ({
    ...programmePart(id), title: 'McLaren 750S - C6 750 ' + id,
    tags: ['brand_novitec', 'car_mclaren', 'model_750s'],
  }));
  const forBody = body => novitecModelProducts(parts, 'mclaren', '750s_' + body).map(p => p.id);
  assert.deepEqual(forBody('coupe'), ['63', '64', '61']);
  assert.deepEqual(forBody('spider'), ['84', '61']);
});

test('720S module with shared tags stays off Artura pages until the SKU is confirmed', () => {
  const part = { ...programmePart('module'), handle: 'novitec-mclaren-720s-c1-720-85',
    tags: ['brand_novitec', 'car_mclaren', 'model_720s', 'model_artura', 'fit_artura_coupe', 'fit_720s_coupe'] };
  assert.equal(novitecModelProducts([part], 'mclaren', '720s_coupe').length, 1);
  assert.equal(novitecModelProducts([part], 'mclaren', 'artura_coupe').length, 0);
});

test('every NOVITEC McLaren catalogue opens an eight-photo local gallery', () => {
  const { buildPhotos } = load(resolve(root, 'app/brands/novitec/mclaren/programmes.ts'));
  const { mclarenModelOrder, mclarenVariantFamilies } = load(resolve(root, 'lib/shop/novitec-mclaren-range.ts'));
  for (const model of mclarenModelOrder) {
    for (const body of mclarenVariantFamilies[model] ?? [undefined]) {
      const key = body ? model + '-' + body.key : model;
      const build = buildPhotos(key);
      assert.equal(new Set(build.photos).size, 8, key);
      assert.ok(build.photos.includes(build.detail));
      for (const src of build.photos) assert.ok(existsSync(resolve(root, 'public', '.' + src)), src);
    }
  }
});

test('only verified shared SPOFEC listings carry across to Cullinan Series I', () => {
  const { sharedCullinanListings } = load(resolve(root, 'lib/shop/novitec-rolls-royce-range.ts'));
  const parts = [...sharedCullinanListings, 'spofec-cullinan-series-ii-r5-333-02', 'new-part'].map(handle => ({
    ...programmePart(handle), handle, tags: ['brand_novitec', 'car_rolls_royce', 'model_cullinan_series_ii'],
  }));
  const scope = { brand: 'novitec', make: 'rolls_royce', model: 'cullinan' };
  const original = filterProducts(parts, { ...scope, body: 'series_i' });
  assert.equal(original.length, 5);
  assert.deepEqual(new Set(original.map(p => p.handle)), sharedCullinanListings);
  assert.equal(filterProducts(parts, { ...scope, body: 'series_ii' }).length, parts.length);
  assert.equal(filterProducts(parts, scope).length, parts.length);
});

test('all eleven Rolls-Royce catalogues have local eight-image SPOFEC galleries', () => {
  const { buildPhotos } = load(resolve(root, 'app/brands/novitec/rolls-royce/programmes.ts'));
  const { rollsRoyceModelOrder, rollsRoyceVariantFamilies } = load(resolve(root, 'lib/shop/novitec-rolls-royce-range.ts'));
  const galleries = new Set();
  for (const model of rollsRoyceModelOrder) {
    for (const body of rollsRoyceVariantFamilies[model] ?? [undefined]) {
      const key = body ? model + '-' + body.key.replaceAll('_', '-') : model;
      const build = buildPhotos(key);
      assert.equal(new Set(build.photos).size, 8, key);
      assert.ok(build.photos.includes(build.hero) && build.photos.includes(build.detail));
      for (const src of build.photos) assert.ok(existsSync(resolve(root, 'public', '.' + src)), src);
      galleries.add(key);
    }
  }
  assert.equal(galleries.size, 11);
});

test('Performante exhaust references stay the same on both roofs while the scoop is Coupé only', () => {
  const { huracanProductSkus } = load(resolve(root, 'lib/shop/novitec-huracan-fitment.ts'));
  const skus = (submodel, code) => huracanProductSkus({
    brand: 'novitec', make: 'lamborghini', model: 'huracan', body: 'performante', submodel,
  }, 'novitec-lamborghini-huracan-' + code);
  for (const code of ['l1-222-52', 'l1-222-55', 'l1-222-90']) {
    assert.ok(skus('coupe', code).length);
    assert.deepEqual(skus('spyder', code), skus('coupe', code));
  }
  assert.deepEqual(skus('coupe', 'l6-222-65'), ['L6 222 65']);
  assert.deepEqual(skus('spyder', 'l6-222-65'), []);
  const { performanteRestriction } = load(resolve(root, 'app/vehicles/[make]/[...vehicle]/performante.ts'));
  assert.equal(performanteRestriction('novitec-lamborghini-huracan-l6-222-65'), 'Coupé only');
  assert.equal(performanteRestriction('novitec-lamborghini-huracan-l1-222-55'), undefined);
  assert.equal(performanteRestriction('capristo-02la08203043'), undefined);
});

test('stock cards omit the variant only when the wheel detail page selects that exact offer', () => {
  const product = { id: 'gid://shopify/Product/15458829991989', handle: '22-black-and-machined-split-spoke-wheel-ffr-5-used',
    vendor: 'OEM', title: 'FFR-5 - Used', tags: ['LXP Used'], stockedVariantId: '67845376016437' };
  const second = { ...product, id: 'gid://shopify/Product/15458829959221', stockedVariantId: '67845375983669' };
  const cards = stockCards([product, second, { ...product, stockedVariantId: '123' }, { ...product, id: 'other' }], {});
  assert.deepEqual(cards.map(card => card.stockedVariantId), [undefined, undefined, '123', '67845376016437']);
  assert.equal(product.stockedVariantId, '67845376016437');
});
