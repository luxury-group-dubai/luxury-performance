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
const { buildVehicleChoices, productFitmentNavigation } = load(resolve(root, 'app/preview/shop/vehicle-data.ts'));
const { prepareBrandCatalogue } = load(resolve(root, 'app/preview/shop/brand-catalogue.ts'));
const { vehicleChoiceHref, vehicleDirectory, vehicleFinderHref, vehicleStepHref } = load(resolve(root, 'app/preview/shop/vehicle-navigation.ts'));
const { selectRelatedProducts } = load(resolve(root, 'lib/shop/related-products.ts'));
const part = (vendor, make, model, title = `${vendor} exhaust`) => ({ id: `${vendor}-${make}-${model}`, title, vendor, tags: [`make_${make}`, `model_${model}`] });

const listing = (handle, vendor, make, model, tags = [], productType = 'Exhaust') => ({
  ...part(vendor, make, model, handle), handle, id: handle, productType, availableForSale: true,
  tags: [`make_${make}`, `model_${model}`, ...tags],
});

const { upgradeBrandDescription } = load(resolve(root, 'app/vehicles/[make]/upgrade-brand-copy.ts'));

test('make and model finders share available models and retain the current category on model links', () => {
  const directory = vehicleDirectory({
    rolls_royce: [{ slug: 'cullinan', name: 'Cullinan', brands: [] }],
    audi: [],
    ferrari: [{ slug: '12cilindri', name: '12Cilindri', variants: [{ body: 'spider' }], brands: [] }],
  });
  assert.deepEqual(directory.makes, [{ slug: 'ferrari', name: 'Ferrari' }, { slug: 'rolls_royce', name: 'Rolls-Royce' }]);
  assert.deepEqual(directory.models.ferrari, [{ slug: '12cilindri', name: '12Cilindri' }]);
  assert.equal(vehicleStepHref('ferrari', directory.models.ferrari[0].slug, undefined, 'wheels'), '/vehicles/ferrari/12cilindri?upgrade=wheels');
  assert.equal(vehicleStepHref('rolls_royce', directory.models.rolls_royce[0].slug), '/vehicles/rolls-royce/cullinan');
});

test('All Products distinguishes a confirmed version from model-only OEM parts', () => {
  const { allProductsFitments } = load(resolve(root, 'lib/shop/all-products-fitments.ts'));
  const coupe = listing('coupe-exhaust', 'CAPRISTO', 'ferrari', '12cilindri', ['category_exhaust', 'fit_12cilindri_12cilindri']);
  const wheels = { ...listing('used-wheels', 'LXP', 'ferrari', '12cilindri', [], 'Wheels'),
    tags: ['condition_used'], title: 'Ferrari 12Cilindri wheels - Used' };
  const other = { ...wheels, handle: 'other-wheels', id: 'other-wheels', title: 'Ferrari wheels - Used' };
  const cards = [coupe, wheels, other];
  const { products, fitments } = allProductsFitments(cards, buildVehicleChoices(cards));
  assert.deepEqual(products.map(p => p.handle), cards.map(p => p.handle));
  assert.deepEqual(products[1].fittedModels, ['ferrari']);
  assert.deepEqual(fitments.byHandle[coupe.handle], [{ generation: 'ferrari-12cilindri', version: 'coupe' }]);
  assert.deepEqual(fitments.byHandle[wheels.handle], [{ generation: 'ferrari-12cilindri', version: undefined }]);
  assert.equal(fitments.byHandle[other.handle], undefined);
});

test('Search retains version filtering and relevance order when just one model matches', () => {
  const { allProductsFitments } = load(resolve(root, 'lib/shop/all-products-fitments.ts'));
  const { catalogueVersionGroups, matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const cards = ['spider', '12cilindri'].map(version => listing(version, 'CAPRISTO', 'ferrari',
    '12cilindri', ['category_exhaust', 'fit_12cilindri_' + version]));
  const { products, fitments } = allProductsFitments(cards, buildVehicleChoices(cards));
  const family = 'ferrari-12cilindri';
  assert.deepEqual(products.map(p => p.handle), ['spider', '12cilindri']);
  assert.deepEqual(catalogueVersionGroups(fitments).get(family).map(v => v.slug).sort(), ['coupe', 'spider']);
  const selection = { vehicle: ['ferrari'], generation: [family], version: [family + ':spider'], body_style: [] };
  const filtered = products.filter(p => matchesFitment(fitments, p.handle, selection, p.fittedModels));
  assert.deepEqual(filtered.map(p => p.handle), ['spider']);
});

test('catalogue sitemaps keep standalone pages and omit retired Shop paths and filters', () => {
  const { cataloguePaths } = load(resolve(root, 'lib/sitemap-catalogue.ts'));
  const paths = cataloguePaths([
    listing('ff-wheels', 'NOVITEC', 'ferrari', 'ff', [], 'Wheels'),
    listing('12cilindri-exhaust', 'NOVITEC', 'ferrari', '12cilindri'),
    listing('audi-exhaust', 'CAPRISTO', 'audi', 'rs_q8'),
    listing('911-exhaust', 'TECHART', 'porsche', '911'),
  ]);
  for (const path of paths) assert.doesNotMatch(path, /^\/shop(?:\/|$)|\?/);
  for (const path of ['/vehicles/ferrari/ff', '/vehicles/audi/rs-q8', '/brands/capristo',
    '/brands/novitec/ferrari/12cilindri', '/brands/techart/911']) assert.ok(paths.has(path), path);
  assert.ok(!paths.has('/brands/novitec/ferrari/ff'));
});

test('vehicle cards use factory profiles even when the catalogue only has NOVITEC products', () => {
  const { vehicleModelProfile } = load(resolve(root, 'app/preview/shop/model-profile.ts'));
  const { novitecModelPickerCover, novitecShopProfile } = load(resolve(root, 'lib/shop/novitec-models.ts'));
  for (const [make, model] of [['ferrari','12cilindri'], ['lamborghini','revuelto'], ['mclaren','570s'], ['rolls_royce','cullinan']]) {
    const photo = vehicleModelProfile(make, model);
    assert.match(photo, /^\/images\/brand-models\//);
    assert.ok(readFileSync(resolve(root, 'public' + photo)).length);
    assert.notEqual(photo, novitecModelPickerCover(make, model));
  }
  const items = [listing('12cilindri-exhaust', 'NOVITEC', 'ferrari', '12cilindri')];
  const [car] = buildVehicleChoices(items).ferrari;
  const [build] = buildVehicleChoices(items, 'novitec').ferrari;
  assert.equal(car.profile, vehicleModelProfile('ferrari', '12cilindri'));
  assert.equal(build.profile, novitecModelPickerCover('ferrari', '12cilindri'));
  assert.ok(build.variants.length > 0);
  for (const version of build.variants) {
    assert.equal(version.profile, novitecShopProfile('12cilindri', version.body).src);
  }
});

test('812 Competizione editions are versions of the 812 and keep their own NOVITEC picker cutouts', () => {
  const slugs = ['812_competizione', '812_competizione_a', 'monza'];
  const items = slugs.map(slug => listing(slug, 'NOVITEC', 'ferrari', slug));
  for (const artwork of ['factory', 'novitec']) {
    const { ferrari } = buildVehicleChoices(items, artwork);
    assert.deepEqual(ferrari.map(car => car.slug), ['812', 'monza']);
    assert.equal(ferrari[1].profile, '/images/brand-models/ferrari/monza.webp');
    assert.deepEqual(ferrari[0].variants.map(v => v.body), ['competizione', 'competizione_a']);
    if (artwork === 'novitec') {
      for (const version of ferrari[0].variants) {
        assert.equal(version.profile, '/images/brand-models/ferrari/812-' + version.body.replaceAll('_', '-') + '.webp');
      }
    } else {
      assert.equal(ferrari[0].profile, '/images/brand-models/ferrari/812.webp');
    }
  }
});

test('vehicle brand copy uses distinct parts from the matching selection and preserves the version name', () => {
  const item = (title, category) => ({ ...listing(title, 'NOVITEC', 'lamborghini', 'huracan'), programmeCategory: category });
  const lip = item('Front Spoiler Lip', 'Aerodynamics');
  const wheels = item('NL5 Forged Wheels', 'Wheels');
  const exhaust = item('Valved Exhaust System', 'Performance & Exhaust');
  const parts = [item('Wheel Spacers', 'Suspension'), wheels, wheels, exhaust, lip];
  assert.equal(upgradeBrandDescription(parts, 'Huracán Performante'), 'Front spoilers, forged wheels and exhaust systems for the Huracán Performante.');
  assert.equal(upgradeBrandDescription([lip], 'Huracán'), 'Front spoiler for the Huracán.');
  assert.equal(upgradeBrandDescription([item('Module', 'Performance')], 'Urus SE'), 'Performance upgrades for the Urus SE.');
});

test('Porsche catalogue filters keep generation, trim and body approvals together', () => {
  const { porscheFitments } = load(resolve(root, 'lib/shop/porsche-fitments.ts'));
  const { matchesPorsche } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const spoiler = listing('techart-roof-spoiler-for-porsche-911-992-1-092-100-600-009',
    'TECHART', 'porsche', '911', ['fit_992_1_carrera', 'fit_e3_1_cayenne']);
  const shared = listing('shared', 'CAPRISTO', 'porsche', '911', ['fit_991_2_gt3_rs', 'fit_992_1_turbo']);
  const fits = porscheFitments([spoiler, shared], '911');
  const testFit = (handle, generation, version, body_style = []) =>
    matchesPorsche(fits, handle, { generation, version, body_style });
  assert.equal(testFit(spoiler.handle, ['992-1'], ['carrera'], ['coupe']), true);
  assert.equal(testFit(spoiler.handle, ['992-1'], ['carrera'], ['cabriolet']), false);
  assert.equal(testFit(spoiler.handle, ['e3-1'], []), false);
  assert.equal(testFit(shared.handle, ['991-2'], ['turbo']), false);
  assert.equal(testFit(shared.handle, ['991-2', '992-1'], ['turbo']), true);
  assert.equal(testFit(shared.handle, ['992-1'], ['turbo'], ['coupe']), false);
  assert.equal(testFit('unconfirmed', [], []), true);
  assert.equal(testFit('unconfirmed', ['992-1'], []), false);
});

test('both 992 GT3 exhausts appear in both phases with fitment confirmation', () => {
  const { porscheFitments, needs992Confirmation } = load(resolve(root, 'lib/shop/porsche-fitments.ts'));
  const { matchesPorsche, expand992Filters } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const parts = [
    listing('gintani-porsche-992-gt3-gt3rs', 'Gintani', 'porsche', '911'),
    listing('porsche-992-gt3-valved-sport-exhaust-system', 'Valvetronic Designs', 'porsche', '911'),
  ];
  const fits = porscheFitments(parts, '911');
  assert.deepEqual(fits.options.generation.map(item => item.slug), ['992-1', '992-2']);
  assert.deepEqual(expand992Filters(['991-2', '992']), ['991-2', '992-1', '992-2']);
  assert.deepEqual(expand992Filters(['992:gt3']), ['992-1:gt3', '992-2:gt3']);
  for (const { handle } of parts) {
    assert.equal(needs992Confirmation('911', handle), true);
    for (const phase of ['992-1', '992-2']) {
      const match = (version, style) => matchesPorsche(fits, handle,
        { generation: [phase], version: [version], body_style: [style] });
      assert.equal(match('gt3', 'coupe'), true);
      assert.equal(match('gt3-rs', 'coupe'), true);
      assert.equal(match('gt3', 'cabriolet'), false);
      assert.equal(match('carrera', 'coupe'), false);
    }
  }
});

test('TECHART filters refine each model independently and count shared parts once', () => {
  const { combinePorscheFitments, matchesPorsche, porscheVersionGroups } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const choices = values => values.map(slug => ({ slug, name: slug }));
  const group = (key, generation, versions, handles) => ({
    key, fits: {
      options: { generation: choices([generation]), version: choices(versions), body_style: [] },
      byHandle: Object.fromEntries(Object.entries(handles).map(([handle, trims]) =>
        [handle, trims.map(version => ({ generation, version }))])),
    },
  });
  const fits = combinePorscheFitments([
    group('911', '992-1', ['gt3-rs', 'turbo'], { wing: ['gt3-rs'], emblem: ['gt3-rs', 'gt3-rs'], wheel: ['turbo'] }),
    group('cayenne', 'e3-2', ['turbo', 'gts'], { emblem: ['gts'], trim: ['gts'], spoiler: ['turbo'] }),
  ]);
  const models = { wing: ['911'], emblem: ['911', 'cayenne'], wheel: ['911'], trim: ['cayenne'], spoiler: ['cayenne'] };
  const results = (vehicle, generation, version) => Object.keys(models).filter(handle =>
    matchesPorsche(fits, handle, { vehicle, generation, version, body_style: [] }, models[handle]));
  const both = ['911', 'cayenne'];
  assert.deepEqual(porscheVersionGroups(fits).get('e3-2'), choices(['turbo', 'gts']));
  assert.equal(fits.byHandle.emblem.length, 2);
  assert.deepEqual(results(both, [], []), Object.keys(models));
  assert.deepEqual(results(both, ['992-1'], ['992-1:gt3-rs']), ['wing', 'emblem', 'trim', 'spoiler']);
  assert.deepEqual(results(both, ['992-1', 'e3-2'], ['992-1:gt3-rs', 'e3-2:gts']), ['wing', 'emblem', 'trim']);
  assert.deepEqual(results(['911'], ['992-1'], ['992-1:turbo']), ['wheel']);
  assert.deepEqual(results(['cayenne'], ['e3-2'], ['e3-2:turbo']), ['spoiler']);
});

test('TECHART finder groups identical trim names by generation with independent counts', () => {
  const { porscheVersionOptions } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const generations = [{ slug: '992-1', name: '992.1' }, { slug: '992-2', name: '992.2' }];
  const turbo = { slug: 'turbo', name: 'Turbo' };
  const groups = new Map([['992-1', [turbo, { slug: 'gt3', name: 'GT3' }]], ['992-2', [turbo]]]);
  const counts = new Map([['992-1:turbo', 8], ['992-2:turbo', 3]]);
  const options = selected => porscheVersionOptions(generations, selected, groups, counts);
  assert.deepEqual(options([]).map(item => [item.group, item.slug, item.count]), [
    ['992.1', '992-1:turbo', 8], ['992.1', '992-1:gt3', 0], ['992.2', '992-2:turbo', 3],
  ]);
  assert.deepEqual(options(['992-2']), [{ slug: '992-2:turbo', name: 'Turbo', group: undefined, count: 3 }]);
  assert.deepEqual(options(['992-1', '992-2']), options([]));
  assert.deepEqual(options(['e3-1']), []);
});

test('nested Porsche versions stay with their generation across multiple selections', () => {
  const { matchesPorsche, porscheVersionGroups, scopedVersions } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const generation = ['991-2', '992-1'];
  const choices = slugs => slugs.map(slug => ({ slug, name: slug }));
  const fits = {
    options: { generation: choices(generation), version: choices(['carrera', 'gt3-rs', 'turbo']), body_style: [] },
    byHandle: {
      first: [{ generation: '991-2', version: 'carrera' }],
      second: [{ generation: '992-1', version: 'gt3-rs' }],
      crossed: [{ generation: '992-1', version: 'carrera' }, { generation: '991-2', version: 'gt3-rs' }],
      extra: [{ generation: '992-1', version: 'turbo' }],
    },
  };
  const groups = porscheVersionGroups(fits);
  assert.deepEqual(groups.get('991-2'), choices(['carrera', 'gt3-rs']));
  assert.deepEqual(groups.get('992-1'), fits.options.version);
  const results = versions => Object.keys(fits.byHandle).filter(handle =>
    matchesPorsche(fits, handle, { generation, version: scopedVersions(generation, versions), body_style: [] }));
  assert.deepEqual(results(['991-2:carrera', '992-1:gt3-rs']), ['first', 'second']);
  assert.deepEqual(results(['991-2:carrera', '992-1:gt3-rs', '992-1:turbo']), ['first', 'second', 'extra']);
  assert.deepEqual(results(['991-2:carrera']), ['first', 'second', 'crossed', 'extra']);
  assert.deepEqual(results(['gt3-rs']), ['second', 'crossed']);
  assert.deepEqual(scopedVersions(['992-1'], ['gt3-rs', '992-1:gt3-rs']), ['992-1:gt3-rs']);
  fits.byHandle.unknown = [{ version: 'turbo' }];
  assert.equal(porscheVersionGroups(fits).size, 0);
});

test('Cayenne CAPRISTO filters separate original and facelift applications', () => {
  const { porscheFitments, needsCayenneConfirmation } = load(resolve(root, 'lib/shop/porsche-fitments.ts'));
  const product = (sku, ...tags) => listing('capristo-02po' + sku, 'Capristo', 'porsche', 'cayenne', tags);
  const parts = [
    product('01703003', 'fit_92a_gts'),
    product('01703002', 'fit_92a_s_vor_facelift'),
    product('07703019', 'fit_92a_gts_facelift', 'fit_92a_s_facelift'),
    product('07703001', 'fit_92a_turbo_s_facelift'),
    product('07703038', 'fit_po536_s', 'fit_po536_e_hybrid_e_hybrid'),
    product('07703034', 'fit_po536_turbo_gt', 'fit_po536_gts_coupe'),
    product('07703013', 'fit_po536_cayenne_cayenne'),
    product('07703033', 'fit_po536_cayenne_cayenne'),
    product('07703039', 'fit_po536_cayenne_singlepipe'),
  ];
  const fits = porscheFitments(parts, 'cayenne');
  const rows = index => fits.byHandle[parts[index].handle];
  assert.deepEqual(fits.options.generation.map(entry => entry.name), ['E2.1', 'E2.2', 'E3.1', 'E3.2']);
  assert.deepEqual(rows(0), [{ generation: 'e2-1', version: 'gts', body_style: 'suv' }]);
  assert.deepEqual(rows(1), [{ generation: 'e2-1', version: 's', body_style: 'suv' }]);
  assert.deepEqual(rows(2).map(row => row.version), ['gts', 's']);
  assert.ok(rows(2).every(row => row.generation === 'e2-2'));
  assert.deepEqual(rows(3), [{ generation: 'e2-2', version: 'turbo-s', body_style: 'suv' }]);
  assert.deepEqual(rows(4).map(row => row.version), ['s', 'e-hybrid']);
  assert.ok(rows(4).every(row => row.generation === 'e3-1'));
  assert.deepEqual(rows(5)[0], { generation: 'e3-1', version: 'turbo-gt', body_style: 'coupe' });
  for (const index of [6, 7]) {
    assert.deepEqual(rows(index).map(row => row.generation), ['e3-1', 'e3-2']);
    assert.ok(needsCayenneConfirmation('cayenne', parts[index].handle));
  }
  assert.deepEqual(rows(8), [{ generation: 'e3-1', version: 'cayenne' }]);
});

test('legacy Cayenne filters retain phase and trim across comparisons', () => {
  const { cayenneFilters } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  assert.deepEqual(cayenneFilters(['92a'], []), { generation: ['e2-1', 'e2-2'], version: [] });
  assert.deepEqual(cayenneFilters(['92a'], ['gts-pre-facelift']), { generation: ['e2-1'], version: ['e2-1:gts'] });
  assert.deepEqual(cayenneFilters(['92a', 'po536'], ['92a:s-facelift', 'po536:cayenne']), {
    generation: ['e2-2', 'e3-1', 'e3-2'], version: ['e2-2:s', 'e3-1:cayenne', 'e3-2:cayenne'],
  });
  assert.deepEqual(cayenneFilters(['e3-2'], ['s']), { generation: ['e3-2'], version: ['s'] });
});

test('Cayenne Turbo GT uses Coupé fitment and never inherits the SUV body', () => {
  const { porscheFitments } = load(resolve(root, 'lib/shop/porsche-fitments.ts'));
  const part = listing('techart-floor-mat-set-4-pieces-for-porsche-cayenne-e3-1-e3-2',
    'TECHART', 'porsche', 'cayenne', ['fit_e3_1_turbo_gt']);
  const fits = porscheFitments([part], 'cayenne');
  assert.deepEqual(fits.byHandle[part.handle], [{ generation: 'e3-1', version: 'turbo-gt', body_style: 'coupe' }]);
});

test('related products rank verified trim matches first, keep other makes and conflicting trims out', () => {
  const current = listing('current', 'TECHART', 'porsche', '911', ['fit_992_2', 'fit_992_2_turbo']);
  const best = listing('same-trim', 'CAPRISTO', 'porsche', '911', ['fit_992_2_turbo']);
  const broad = listing('other-part-for-the-same-model', 'CAPRISTO', 'porsche', '911', [], 'Suspension');
  const inputs = [
    current, broad, best, { ...best, id: 'duplicate-handle' }, { ...best, handle: 'duplicate-id' },
    listing('wrong-trim', 'TECHART', 'porsche', '911', ['fit_992_2', 'fit_992_2_gt3_rs']),
    listing('other-gen', 'TECHART', 'porsche', '911', ['fit_991_2', 'fit_991_2_turbo']),
    listing('cayenne', 'CAPRISTO', 'porsche', 'cayenne'),
    listing('wrong-make', 'CAPRISTO', 'audi', '911'),
    listing('mixed-unpaired', 'CAPRISTO', 'porsche', '718', ['make_audi', 'model_911']),
    listing('pending', 'CAPRISTO', 'porsche', '911', ['fitment_pending']),
    listing('universal', 'CAPRISTO', 'porsche', '911'),
    listing('scale-model', 'Collectibles', 'porsche', '911'),
    { ...broad, handle: 'out-of-stock', id: 'out-of-stock', availableForSale: false },
  ];
  assert.deepEqual(selectRelatedProducts(current, inputs, ['porsche']), { products: [best, broad], sameModel: true });
  assert.deepEqual(selectRelatedProducts(current, inputs, []), { products: [], sameModel: false });
  assert.deepEqual(selectRelatedProducts(current, inputs, ['porsche'], 1).products, [best]);
});

test('M550i browsing fallback is separate, uses confirmed make and category and favours the same supplier', () => {
  const current = listing('bmw-g30-m550i-valved-sport-exhaust-system', 'Valvetronic Designs', 'audi', 'm3');
  const m5 = listing('bmw-f90-m5-valved-exhaust', 'Valvetronic Designs', 'bmw', 'm5');
  const capristo = listing('other-bmw-exhaust', 'CAPRISTO', 'bmw', 'm4');
  const wheel = listing('wheel', 'CAPRISTO', 'bmw', 'm3', [], 'Wheels');
  const unknown = listing('unconfirmed', 'CAPRISTO', 'bmw', 'm3', ['review_fitment']);
  const inputs = [wheel, capristo, unknown, m5, current];
  assert.deepEqual(selectRelatedProducts(current, inputs, ['bmw']), { products: [m5, capristo], sameModel: false, makeKey: 'bmw' });
  const sameModel = listing('m550i-kit', 'CAPRISTO', 'bmw', 'm550i');
  assert.deepEqual(selectRelatedProducts(current, [...inputs, sameModel], ['bmw']), { products: [sameModel], sameModel: true });
  assert.deepEqual(selectRelatedProducts(unknown, inputs, ['bmw']), { products: [], sameModel: false });
});

test('CAPRISTO source products remain eligible until their configured replacement is published', () => {
  const current = listing('kit', 'NOVITEC', 'ferrari', 'purosangue');
  const source = listing('capristo-02fe14403006', 'CAPRISTO', 'ferrari', 'purosangue');
  const grouped = listing('capristo-ferrari-purosangue-valved-exhaust', 'CAPRISTO', 'ferrari', 'purosangue');
  assert.deepEqual(selectRelatedProducts(current, [source], ['ferrari']).products, [source]);
  assert.deepEqual(selectRelatedProducts(current, [source, grouped], ['ferrari']).products, [grouped]);
});

test('NOVITEC variant titles resolve conflicting Ferrari tags before matching products', () => {
  const current = listing('f8-spider-diffuser', 'NOVITEC', 'ferrari', 'f8');
  const matching = listing('f8-spider-spoiler', 'NOVITEC', 'ferrari', 'f8_spider');
  const conflicting = listing('f8-tributo-diffuser', 'NOVITEC', 'ferrari', 'f8', ['model_f8_spider']);
  const unconfirmed = listing('f8-diffuser', 'NOVITEC', 'ferrari', 'f8');
  assert.deepEqual(selectRelatedProducts(current, [conflicting, unconfirmed, matching], ['ferrari']).products, [matching]);
});

test('product make links respect verified applications, multi-make parts and exclusions', () => {
  const bmw = { ...part('Valvetronic Designs', 'bmw', 'm550i'), handle: 'bmw-g30-m550i-valved-sport-exhaust-system' };
  bmw.tags.push('make_audi');
  const makes = (product, html) => productFitmentNavigation(product, html).makes.map(item => item.key);
  assert.deepEqual(makes(bmw), ['bmw']);
  const shared = part('Capristo', 'alpina', 'b3');
  shared.tags.push('make_bmw', 'model_m3');
  assert.deepEqual(makes(shared), ['alpina', 'bmw']);
  for (const flag of ['fitment_pending', 'review_fitment', 'fit_universal']) {
    assert.deepEqual(makes({ ...shared, tags: [...shared.tags, flag] }), []);
  }
  assert.deepEqual(makes(part('Collectibles', 'ferrari', 'sf90')), []);
  assert.deepEqual(makes({ ...shared, tags: ['make_bmw'] }), []);
  const lotus = { ...part('Valvetronic Designs', 'lotus', 'evora', 'Lotus Evora exhaust'), tags: ['car_model_evora'] };
  assert.deepEqual(makes(lotus), []);
  assert.deepEqual(makes(lotus, '<p>Does not fit the Lotus Evora</p>'), []);
  assert.deepEqual(makes(lotus, '<p>Lotus Evora V6</p>'), ['lotus']);
});

test('vehicle entry includes manufacturers beyond the old navigation list', () => {
  const choices = buildVehicleChoices([
    part('Capristo', 'alfa_romeo', '4c'), part('Capristo', 'bentley', 'bentayga'),
    part('Capristo', 'maserati', 'mc20'), part('Valvetronic Designs', 'toyota', 'supra'),
    part('Valvetronic Designs', 'subaru', 'wrx'),
  ]);
  assert.deepEqual(Object.keys(choices).sort(), ['alfa_romeo', 'bentley', 'maserati', 'subaru', 'toyota']);
  assert.equal(choices.subaru[0].name, 'WRX');
});
test('single and multi-supplier models open the same vehicle catalogue', () => {
  const choices = buildVehicleChoices([part('Capristo', 'toyota', 'supra'), part('Valvetronic Designs', 'toyota', 'supra'), part('Valvetronic Designs', 'subaru', 'wrx')]);
  assert.equal(vehicleChoiceHref('toyota', choices.toyota[0]), '/vehicles/toyota/supra');
  const target = new URL(vehicleChoiceHref('subaru', choices.subaru[0]), 'https://example.com');
  assert.equal(target.pathname, '/vehicles/subaru/wrx');
});
test('collectible-only vehicles do not become parts manufacturers', () => {
  const choices = buildVehicleChoices([part('Collectibles', 'bugatti', 'chiron'), part('Capristo', 'maserati', 'mc20')]);
  assert.equal(choices.bugatti, undefined);
  assert.equal(choices.maserati.length, 1);
});
test('Corvette remains under Chevrolet after shared catalogue preparation', () => {
  const product = part('Valvetronic Designs', 'corvette', 'c8', 'Chevrolet Corvette C8 exhaust');
  product.tags.push('make_chevrolet');
  const choices = buildVehicleChoices(prepareBrandCatalogue([product]));
  assert.deepEqual(Object.keys(choices), ['chevrolet']);
  assert.equal(choices.chevrolet[0].name, 'Corvette C8');
});

test('model aliases share a vehicle card while preserving supplier-specific fitment links', () => {
  const choices = buildVehicleChoices([
    part('Capristo', 'audi', 'rs_q8'),
    part('Valvetronic Designs', 'audi', 'rsq8'),
    part('Capristo', 'audi', 'tt_rs'),
    part('Valvetronic Designs', 'audi', 'ttrs'),
    part('Novitec', 'ferrari', 'gtc4_lusso'),
    part('Valvetronic Designs', 'ferrari', 'gtc4lusso'),
  ]);
  for (const [make, slug, name, links] of [
    ['audi', 'rs_q8', 'RS Q8', ['/brands/capristo?make=audi&model=audi-rs_q8', '/brands/valvetronic?make=audi&model=audi-rs_q8']],
    ['audi', 'tt_rs', 'TT RS', ['/brands/capristo?make=audi&model=audi-tt_rs', '/brands/valvetronic?make=audi&model=audi-tt_rs']],
    ['ferrari', 'gtc4_lusso', 'GTC4Lusso', ['/brands/valvetronic?make=ferrari&model=ferrari-gtc4_lusso', '/shop/novitec/ferrari/gtc4-lusso']],
  ]) {
    const matching = choices[make].filter(choice => choice.name === name);
    assert.equal(matching.length, 1);
    assert.equal(matching[0].slug, slug);
    const base = '/vehicles';
    assert.equal(vehicleChoiceHref(make, matching[0]), `${base}/${make}/${slug.replaceAll('_', '-')}`);
    assert.deepEqual(matching[0].brands.map(brand => brand.href).sort(), links);
  }
});

test('CAPRISTO 308 groups QV body styles by market and accepts the old version links', () => {
  const { multiMakeCatalogue } = load(resolve(root, 'lib/shop/multi-make-catalogue.ts'));
  const { capristoVersionKey, matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const exhaust = (handle, ...fits) => listing(handle, 'Capristo', 'ferrari', '308', fits.map(f => 'fit_308_' + f));
  const { makes, fitments, products } = multiMakeCatalogue([
    exhaust('us', 'gtb_qv_us_version', 'gts_qv_us_version'),
    exhaust('carb', 'gtb_carburatore'),
    exhaust('qv', 'gtb_qv', 'gts_qv'),
  ], 'capristo');
  const model = makes[0].models[0];
  assert.deepEqual(model.versions.map(v => v.name), ['GTB Carburettor', 'GTB / GTS QV', 'GTB / GTS QV (US Spec)']);
  const results = (...version) => products.filter(item => matchesFitment(fitments, item.handle,
    { generation: [model.key], version: version.map(capristoVersionKey), body_style: [] })).map(item => item.handle).sort();
  assert.deepEqual(model.versions.map(v => results(v.key)), [['carb'], ['qv'], ['us']]);
  assert.deepEqual(results('308_gts_qv', '308_gtb_qv_us_version'), ['qv', 'us']);
  assert.deepEqual(results('ferrari-308:308_gts_qv_us_version'), ['us']);
  assert.equal(fitments.byHandle.us.length, 1);
  assert.equal(capristoVersionKey('328_gts_qv'), '328_gts_qv');
});

test('CAPRISTO Universal filters verified accessories without adding a vehicle or guessing fitment', () => {
  const { catalogueMakes, multiMakeCatalogue } = load(resolve(root, 'lib/shop/multi-make-catalogue.ts'));
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const accessory = { ...listing('capristo-04az00703001', 'CAPRISTO', '', ''), tags: [] };
  const exhaust = listing('capristo-exhaust', 'CAPRISTO', 'ferrari', '488');
  const { makes, fitments } = multiMakeCatalogue([accessory, exhaust], 'capristo');
  assert.deepEqual(makes.map(make => make.key), ['ferrari']);
  const selected = { vehicle: ['universal'], generation: [], version: [], body_style: [] };
  const matches = part => matchesFitment(fitments, part.handle, selected, catalogueMakes(part, 'capristo'));
  assert.equal(matches(accessory), true);
  assert.equal(matches(exhaust), false);
  assert.equal(matches({ ...accessory, handle: 'capristo-untagged' }), false);
  assert.deepEqual(catalogueMakes(accessory, 'gintani'), []);
  assert.deepEqual(catalogueMakes({ ...accessory, tags: exhaust.tags }, 'capristo'), ['ferrari']);
});

test('CAPRISTO merges equivalent Huracán LP tags and keeps unassigned controls out of vehicle results', () => {
  const { multiMakeCatalogue } = load(resolve(root, 'lib/shop/multi-make-catalogue.ts'));
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const lp = listing('capristo-lp580', 'CAPRISTO', 'lamborghini', 'huracan', ['fit_huracan_lp580_2']);
  const alias = listing('capristo-lp-580', 'CAPRISTO', 'lamborghini', 'huracan', ['fit_huracan_lp_580_2']);
  const sto = listing('capristo-sto', 'CAPRISTO', 'lamborghini', 'huracan', ['fit_huracan_sto']);
  const control = { ...listing('capristo-control', 'CAPRISTO', '', ''), tags: [] };
  const { products, makes, fitments } = multiMakeCatalogue([lp, alias, sto, control], 'capristo');
  assert.equal(products.length, 4);
  assert.equal(makes.length, 1);
  const model = makes[0].models[0];
  assert.deepEqual(model.versions.map(v => v.name), ['LP 580-2', 'STO']);
  const selected = { vehicle: ['lamborghini'], generation: [model.key], version: [model.key + ':huracan_lp580_2'], body_style: [] };
  assert.equal(matchesFitment(fitments, lp.handle, selected, selected.vehicle), true);
  assert.equal(matchesFitment(fitments, alias.handle, selected, selected.vehicle), true);
  assert.equal(matchesFitment(fitments, sto.handle, selected, selected.vehicle), false);
  assert.equal(matchesFitment(fitments, control.handle, selected, []), false);
});

test('Valvetronic keeps verified Huracán versions scoped and a single BMW exhaust directly accessible', () => {
  const { multiMakeCatalogue } = load(resolve(root, 'lib/shop/multi-make-catalogue.ts'));
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const lp = listing('lamborghini-huracan-valved-exhaust', 'Valvetronic Designs', 'lamborghini', 'huracan');
  const sto = listing('lamborghini-huracan-performante-evo-sto-tecnica-true-f1-valved-exhaust-system', 'Valvetronic Designs', 'lamborghini', 'huracan');
  const bmw = listing('bmw-g30-m550i-valved-sport-exhaust-system', 'Valvetronic Designs', 'bmw', 'g30');
  const { makes, fitments } = multiMakeCatalogue([lp, sto, bmw], 'valvetronic');
  assert.equal(makes.length, 2);
  assert.deepEqual(makes[0].models[0].versions, []);
  const model = makes[1].models[0];
  const selected = { vehicle: ['lamborghini'], generation: [model.key], version: [model.key + ':sto'], body_style: [] };
  assert.equal(matchesFitment(fitments, sto.handle, selected, ['lamborghini']), true);
  assert.equal(matchesFitment(fitments, lp.handle, selected, ['lamborghini']), false);
  assert.equal(matchesFitment(fitments, bmw.handle, { ...selected, vehicle: ['lamborghini', 'bmw'] }, ['bmw']), true);
});

test('fitment shelves resolve the verified Valvetronic application and the directory’s supplier alias', () => {
  const m550i = listing('bmw-g30-m550i-valved-sport-exhaust-system', 'Valvetronic Designs', 'bmw', 'g30');
  assert.deepEqual(productFitmentNavigation(m550i).models, [
    { href: '/vehicles/bmw/m550i?supplier=valvetronic', name: 'BMW M550i' },
  ]);
  const capristo = listing('capristo-tt-rs', 'CAPRISTO', 'audi', 'tt_rs');
  assert.equal(productFitmentNavigation(capristo).models[0].href, '/vehicles/audi/tt-rs?supplier=capristo');
});

test('a multi-model TECHART product links each supported application once; unmatched and ambiguous tags do not create shelves', () => {
  const doorProjectors = listing('projectors', 'TECHART', 'porsche', '911',
    ['model_cayenne', 'fit_992_2', 'fit_992_2_carrera', 'fit_e3_1', 'fit_e3_2']);
  assert.deepEqual(productFitmentNavigation(doorProjectors).models, [
    { name: 'Porsche 911', href: '/brands/techart/911' },
    { name: 'Porsche Cayenne', href: '/brands/techart/cayenne' },
  ]);
  const wrongModel = listing('kit', 'TECHART', 'porsche', '911', ['model_cayenne', 'fit_992_2']);
  assert.deepEqual(productFitmentNavigation(wrongModel).models.map(item => item.name), ['Porsche 911']);
  for (const tags of [['make_ferrari'], ['fitment_pending'], ['fit_universal']]) {
    assert.deepEqual(productFitmentNavigation({ ...doorProjectors, tags: [...doorProjectors.tags, ...tags] }).models, []);
  }
});

test('NOVITEC versions link to their shared model shelf once', () => {
  const product = listing('artura-part', 'NOVITEC', 'mclaren', 'artura', ['fit_artura_spider', 'fit_artura_coupe']);
  assert.deepEqual(productFitmentNavigation(product).models, [
    { href: '/brands/novitec/mclaren/artura', name: 'McLaren Artura' },
  ]);
});

const { modelCatalogue } = load(resolve(root, 'lib/shop/model-catalogue.ts'));

test('model catalogues show shared parts once and never infer a version from model-only fitment', () => {
  const shared = listing('spring-set', 'NOVITEC', 'ferrari', '12cilindri');
  const spoiler = listing('rear-spoiler', 'NOVITEC', 'ferrari', '12cilindri');
  const exhaust = listing('unconfirmed', 'GINTANI', 'ferrari', '12cilindri');
  const parts = modelCatalogue([
    { slug: 'coupe', parts: [shared, spoiler] },
    { slug: 'spider', parts: [{ ...shared }] },
  ], [exhaust, exhaust, shared]);
  assert.deepEqual(parts, [
    { product: shared, versions: ['coupe', 'spider'] },
    { product: spoiler, versions: ['coupe'] },
    { product: exhaust, versions: [] },
  ]);
});

const { vehicleParts, modelOnlyExhausts } = load(resolve(root, 'lib/shop/vehicle-parts.ts'));
const { productBackLink } = load(resolve(root, 'lib/shop/product-breadcrumbs.ts'));
const { categoryCatalogue } = load(resolve(root, 'app/categories/[category]/catalogue.ts'));

test('category finder round-trips existing vehicle links and clears dependent versions', () => {
  const { categoryVehicle, writeCategoryVehicle } = load(resolve(root, 'lib/shop/category-filters.ts'));
  const { scopedVersions } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const selection = categoryVehicle('ferrari', '812', ['competizione', 'competizione_a']);
  const query = new URLSearchParams('supplier=novitec&make=porsche&model=911&body=old');
  writeCategoryVehicle(query, { ...selection, version: scopedVersions(selection.generation, selection.version) });
  assert.equal(query.toString(), 'supplier=novitec&make=ferrari&model=812&body=competizione&body=competizione_a');
  writeCategoryVehicle(query, { ...selection, generation: [] });
  assert.equal(query.toString(), 'supplier=novitec&make=ferrari');
  writeCategoryVehicle(query, { ...selection, vehicle: [] });
  assert.equal(query.toString(), 'supplier=novitec');
});

test('category finder uses confirmed applications and skips title-only OEM matches', () => {
  const { allProductsFitments } = load(resolve(root, 'lib/shop/all-products-fitments.ts'));
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const { categoryVehicle } = load(resolve(root, 'lib/shop/category-filters.ts'));
  const { scopedVersions } = load(resolve(root, 'lib/shop/matches-porsche.ts'));
  const cards = ['spider', '12cilindri'].map(version => listing(version, 'CAPRISTO', 'ferrari',
    '12cilindri', ['category_exhaust', 'fit_12cilindri_' + version]));
  cards.push({ ...listing('used', 'LXP', 'ferrari', '12cilindri'), tags: ['condition_used', 'category_exhaust'],
    title: 'Ferrari 12Cilindri exhaust - Used' });
  const { parts, models, applications } = categoryCatalogue(cards, 'exhausts');
  const { products, fitments } = allProductsFitments(parts(''), models, applications);
  assert.equal(products.length, 3);
  assert.deepEqual(products.find(item => item.handle === 'used').fittedModels, []);
  const selection = categoryVehicle('ferrari', '12cilindri', ['coupe']);
  const filters = { ...selection, body_style: [], version: scopedVersions(selection.generation, selection.version) };
  const filtered = products.filter(p => matchesFitment(fitments, p.handle, filters, p.fittedModels));
  assert.deepEqual(filtered.map(p => p.handle), ['12cilindri']);
});

test('one multi-make listing keeps the BMW and Alpina applications separate', () => {
  const item = listing('shared', 'CAPRISTO', 'alpina', 'b3', ['make_bmw', 'model_m3', 'fit_b3_g20_b3', 'fit_g80_m3']);
  const models = buildVehicleChoices([item]);
  assert.deepEqual(models.alpina.map(m => m.slug), ['b3']);
  assert.deepEqual(models.bmw.map(m => m.slug), ['m3']);
  assert.deepEqual(vehicleParts([item], 'alpina', 'm3'), []);
  assert.deepEqual(vehicleParts([item], 'bmw', 'b3'), []);
  assert.deepEqual(vehicleParts([item], 'alpina', 'b3'), [item]);
});

test('Huracán version matches are shared between the vehicle page and category finder', () => {
  const data = [
    listing('sto', 'NOVITEC', 'lamborghini', 'huracan_sto'),
    listing('sto-pipes', 'CAPRISTO', 'lamborghini', 'huracan', ['fit_huracan_sto']),
    listing('lp', 'CAPRISTO', 'lamborghini', 'huracan', ['fit_huracan_lp_610_4']),
    listing('lamborghini-huracan-valved-exhaust', 'Valvetronic Designs', 'lamborghini', 'huracan'),
    listing('held', 'CAPRISTO', 'lamborghini', 'huracan', ['review_price', 'fit_huracan_sto']),
  ];
  const catalogue = categoryCatalogue(data, 'exhausts');
  const sto = catalogue.models.lamborghini[0].variants.find(v => v.body === 'sto');
  assert.equal(vehicleChoiceHref('lamborghini', sto), '/vehicles/lamborghini/huracan?version=sto');
  const handles = matches => matches.map(p => p.handle).sort();
  assert.deepEqual(handles(catalogue.parts('lamborghini', sto)), ['sto', 'sto-pipes']);
  assert.deepEqual(handles(vehicleParts(data, 'lamborghini', 'huracan', 'sto')), ['sto', 'sto-pipes']);
  assert.deepEqual(handles(vehicleParts(data, 'lamborghini', 'huracan', 'base')), ['lamborghini-huracan-valved-exhaust', 'lp']);
});

test('model-only exhausts are separate from confirmed body selections', () => {
  const products = [
    listing('spider', 'NOVITEC', 'mclaren', 'artura', ['fit_artura_spider']),
    listing('unspecified', 'Valvetronic Designs', 'mclaren', 'artura', ['category_exhaust']),
  ];
  assert.deepEqual(vehicleParts(products, 'mclaren', 'artura', 'spider').map(p => p.handle), ['spider']);
  assert.deepEqual(vehicleParts(products, 'mclaren', 'artura', 'coupe'), []);
  assert.deepEqual(modelOnlyExhausts(products, 'mclaren', 'artura'), [products[1]]);
});

test('model results combine suppliers and keep the exact filtered back link', () => {
  const items = [listing('a', 'CAPRISTO', 'audi', 'rs_q8'), listing('b', 'Valvetronic Designs', 'audi', 'rsq8')];
  assert.equal(vehicleParts(items, 'audi', 'rs_q8').length, 2);
  const from = '/vehicles/audi/rs-q8?supplier=capristo&sort=price-up';
  assert.equal(productBackLink(items[0], from).href, from);
  assert.notEqual(productBackLink(items[0], '/vehicles/audi/r8').href, '/vehicles/audi/r8');
  const ghost = listing('ghost', 'NOVITEC', 'rolls_royce', 'ghost_ii_series_ii');
  const version = '/vehicles/rolls-royce/ghost?version=ii-series-ii&upgrade=wheels';
  assert.equal(productBackLink(ghost, version).href, version);
});

function gintani(handle, make, model, amount, tags = []) {
  return {
    ...listing('gintani-' + handle, 'Gintani', make, model, ['category_exhaust', 'review_fitment', 'review_price', ...tags]),
    priceRange: { minVariantPrice: { amount: String(amount), currencyCode: 'AED' } },
  };
}

test('Gintani brand finder scopes Aventador trims and keeps shared Ferrari parts on both models', () => {
  const { multiMakeCatalogue } = load(resolve(root, 'lib/shop/multi-make-catalogue.ts'));
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments.ts'));
  const svj = gintani('aventador-svj-ultimae', 'lamborghini', 'aventador', 52500);
  const sv = gintani('aventador-sv', 'lamborghini', 'aventador', 52500);
  const pista = gintani('ferrari-488-pista-f8', 'ferrari', '488', 46500, ['model_f8']);
  const pending = gintani('revuelto', 'lamborghini', 'revuelto', 64600, ['fitment_pending']);
  const { makes, products, fitments } = multiMakeCatalogue([svj, sv, pista, pending], 'gintani');
  assert.equal(products.length, 3);
  const aventador = makes.find(m => m.key === 'lamborghini').models[0];
  assert.deepEqual(aventador.versions.map(v => v.name), ['SV', 'SVJ', 'Ultimae']);
  const selection = { vehicle: ['lamborghini'], generation: [aventador.key],
    version: [aventador.key + ':aventador_svj'], body_style: [] };
  assert.equal(matchesFitment(fitments, svj.handle, selection, selection.vehicle), true);
  assert.equal(matchesFitment(fitments, sv.handle, selection, selection.vehicle), false);
  assert.deepEqual(fitments.byHandle[pista.handle].map(row => row.generation).sort(), ['ferrari-488', 'ferrari-f8']);
  assert.equal(makes.find(m => m.key === 'ferrari').models.find(m => m.key === 'ferrari-488').name, '488 Pista');
});

test('GINTANI systems match only the specified Lamborghini versions in cards, picker and filters', () => {
  const data = [
    gintani('aventador-svj-ultimae', 'lamborghini', 'aventador', 52500),
    gintani('aventador-sv', 'lamborghini', 'aventador', 52500),
    gintani('aventador-s', 'lamborghini', 'aventador', 52500),
    gintani('huracan', 'lamborghini', 'huracan', 28300, ['review_configuration']),
    gintani('revuelto', 'lamborghini', 'revuelto', 64600),
  ];
  const catalogue = categoryCatalogue(data, 'exhausts');
  const make = 'lamborghini';
  assert.equal(catalogue.parts(make).length, 5);
  for (const [model, versions] of [
    ['aventador', { svj: 0, ultimae: 0, sv: 1, s: 2 }],
    ['huracan', { sto: 3, tecnica: 3, performante: 3, evo: 3 }],
  ]) {
    const family = catalogue.models[make].find(choice => choice.slug === model);
    assert.deepEqual(family.variants.map(v => v.body).sort(), Object.keys(versions).sort());
    for (const version of family.variants) {
      assert.deepEqual(catalogue.parts(make, version), [data[versions[version.body]]]);
      assert.deepEqual(vehicleParts(data, make, model, version.body), [data[versions[version.body]]]);
    }
  }
  assert.deepEqual(vehicleParts(data, make, 'revuelto'), [data[4]]);
  for (const body of ['s_roadster', 'sv_roadster', 'svj_roadster', 'coupe', 'roadster']) {
    assert.deepEqual(vehicleParts(data, make, 'aventador', body), []);
  }
  for (const body of ['sterrato', 'base']) assert.deepEqual(vehicleParts(data, make, 'huracan', body), []);
});

test('GINTANI family listings do not imply Ferrari and McLaren body fitment', () => {
  const pista = gintani('ferrari-488-pista-f8', 'ferrari', '488', 46500, ['model_f8']);
  const v12 = gintani('ferrari-812-f12', 'ferrari', '812', 46500, ['model_f12']);
  const suv = gintani('ferrari-purosangue', 'ferrari', 'purosangue', 72700);
  const lt = gintani('mclaren-765lt', 'mclaren', '765lt', 39200);
  const data = [pista, v12, suv, lt];
  assert.deepEqual(vehicleParts(data, 'ferrari', 'purosangue'), [suv]);
  assert.deepEqual(vehicleParts(data, 'ferrari', '488', 'pista'), [pista]);
  assert.deepEqual(vehicleParts(data, 'ferrari', '488', 'pista_spider'), []);
  for (const [make, model, body, item] of [
    ['ferrari', '812', 'gts', v12], ['ferrari', 'f12', 'tdf', v12],
    ['ferrari', 'f8', 'spider', pista], ['mclaren', '765lt', 'coupe', lt],
  ]) {
    assert.deepEqual(modelOnlyExhausts(data, make, model), [item]);
    assert.deepEqual(vehicleParts(data, make, model, body), []);
    const href = '/vehicles/' + make + '/' + model;
    assert.equal(productBackLink(item, href).href, href);
  }
  const catalogue = categoryCatalogue([...data, listing('spider', 'CAPRISTO', 'ferrari', 'f8', ['fit_f8_spider'])], 'exhausts');
  const family = catalogue.models.ferrari.find(v => v.slug === 'f8');
  assert.ok(catalogue.parts('ferrari', family).includes(pista));
  assert.ok(!catalogue.parts('ferrari', family.variants[0]).includes(pista));
});

test('GINTANI review exceptions require the exact product, price, make and model', () => {
  const gt3 = gintani('porsche-992-gt3-gt3rs', 'porsche', '911', 62600);
  const data = [gt3, { ...gt3, handle: 'gintani-unchecked' },
    gintani('porsche-992-gt3-gt3rs', 'porsche', '911', 62000),
    { ...gt3, tags: [...gt3.tags, 'model_cayenne'] },
    { ...gt3, tags: [...gt3.tags, 'make_ferrari'] },
    { ...gt3, tags: [...gt3.tags, 'fitment_pending'] },
  ];
  assert.deepEqual(vehicleParts(data, 'porsche', '911'), [gt3]);
  assert.deepEqual(vehicleParts(data, 'porsche', 'cayenne'), []);
  assert.deepEqual(categoryCatalogue(data, 'exhausts').parts(''), [gt3]);
});

test('Huracán filters keep the edition, roof and drivetrain on the same application', () => {
  const { matchingApplications, hasDriveChoice, hasStyleChoice } = load(resolve(root, 'lib/shop/huracan-selection.ts'));
  const matches = [
    { version: 'evo', style: 'spyder', drive: 'awd' },
    { version: 'base', style: 'spyder', drive: 'rwd' },
    { version: 'performante', style: 'coupe' },
  ];
  const request = { version: ['evo'], body_style: ['spyder'], drivetrain: ['rwd'] };
  assert.deepEqual(matchingApplications(matches, request), []);
  assert.deepEqual(matchingApplications(matches, { ...request, version: ['base'] }), [matches[1]]);
  assert.deepEqual(matchingApplications(matches, { ...request, drivetrain: [] }), [matches[0]]);
  assert.deepEqual(matchingApplications(matches, { ...request, version: [], drivetrain: [] }), matches.slice(0, 2));
  assert.deepEqual(matchingApplications([], request), []);
  assert.equal(hasDriveChoice('performante'), false);
  assert.equal(hasDriveChoice(undefined), false);
  assert.equal(hasStyleChoice(undefined), false);
  for (const version of ['base', 'evo']) {
    assert.equal(hasStyleChoice(version), true);
    assert.equal(hasDriveChoice(version), true);
  }
  assert.equal(hasStyleChoice('performante'), true);
  assert.equal(hasStyleChoice('sto'), false);
});

test('catalogue links retain repeated filters and clean the first page URL', () => {
  const { pageHref, cataloguePage, pageSize } = load(resolve(root, 'lib/shop/catalogue-pages.ts'));
  const query = 'supplier=novitec&supplier=capristo&sort=name&page=2';
  assert.equal(pageSize, 24);
  assert.equal(pageHref('/search', query, 3), '/search?supplier=novitec&supplier=capristo&sort=name&page=3#parts');
  assert.equal(pageHref('/search', query, 1), '/search?supplier=novitec&supplier=capristo&sort=name#parts');
  assert.equal(pageHref('/brands/novitec', 'page=2', 1), '/brands/novitec#parts');
  assert.equal(cataloguePage('3'), 3);
  for (const raw of ['0', '-1', '1.2', 'bad', null]) assert.equal(cataloguePage(raw), 1);
});

test('numbered pagination stays compact and keeps adjacent pages accessible', () => {
  const { pageNumbers } = load(resolve(root, 'lib/shop/catalogue-pages.ts'));
  assert.deepEqual(pageNumbers(2, 3), [1, 2, 3]);
  assert.deepEqual(pageNumbers(1, 10), [1, 2, 3, 4, 5, null, 10]);
  assert.deepEqual(pageNumbers(6, 10), [1, null, 5, 6, 7, null, 10]);
  assert.deepEqual(pageNumbers(10, 10), [1, null, 6, 7, 8, 9, 10]);
});

test('only unfiltered catalogue pages have their own page canonical', () => {
  const { catalogueMetadata } = load(resolve(root, 'lib/shop/catalogue-pages.ts'));
  assert.equal(catalogueMetadata({ page: '2' }).suffix, '?page=2');
  assert.equal(catalogueMetadata({ page: '1' }).suffix, '');
  for (const key of ['make', 'version', 'body_style', 'drivetrain', 'upgrade', 'supplier', 'sort']) {
    const result = catalogueMetadata({ page: '2', [key]: 'value' });
    assert.equal(result.suffix, '');
    assert.equal(result.filtered, true);
  }
});

test('Huracán comparisons retain independent fitment and round-trip existing single-version links', () => {
  const { readConfigurations, writeConfigurations, versionApplications } = load(resolve(root, 'lib/shop/huracan-selection.ts'));
  const params = new URLSearchParams('body_style=spyder&drivetrain=rwd&upgrade=wheels');
  const configs = readConfigurations(params, ['evo']);
  assert.deepEqual(configs, { evo: { body_style: 'spyder', drivetrain: 'rwd' } });
  configs.base = { body_style: 'coupe', drivetrain: 'awd' };
  const versions = ['base', 'evo', 'tecnica'];
  writeConfigurations(params, versions, configs);
  assert.deepEqual(readConfigurations(params, [...versions].reverse()), configs);
  assert.equal(params.get('upgrade'), 'wheels');

  const matches = [
    { version: 'evo', style: 'spyder', drive: 'rwd' },
    { version: 'evo', style: 'coupe', drive: 'awd' },
    { version: 'base', style: 'coupe', drive: 'awd' },
    { version: 'base', style: 'spyder', drive: 'rwd' },
  ];
  assert.deepEqual(versionApplications(matches, 'evo', configs.evo), [matches[0]]);
  assert.deepEqual(versionApplications(matches, 'base', configs.base), [matches[2]]);
  writeConfigurations(params, ['base'], configs);
  assert.deepEqual(params.getAll('body_style'), ['coupe']);
  assert.deepEqual(params.getAll('drivetrain'), ['awd']);
  writeConfigurations(params, [], configs);
  assert.equal(params.toString(), 'upgrade=wheels');
  assert.deepEqual(readConfigurations(new URLSearchParams('body_style=spyder&drivetrain=awd'), ['performante']),
    { performante: { body_style: 'spyder' } });
});

test('By Vehicle can browse every edition together or preselect a filter while retaining NOVITEC gallery URLs', () => {
  const { novitecVariantFamilies, novitecListedVariants } = load(resolve(root, 'lib/shop/novitec-variants.ts'));
  for (const [make, models] of Object.entries(novitecVariantFamilies)) {
    for (const slug of Object.keys(models)) {
      const variants = novitecListedVariants(make, slug).map(({ key }) => ({ slug, body: key, brands: [] }));
      const car = { slug, variants, brands: [] };
      const modelPath = '/vehicles/' + make.replaceAll('_', '-') + '/' + slug.replaceAll('_', '-');
      assert.equal(vehicleFinderHref(make, car), modelPath);
      for (const version of variants) {
        const key = version.body.replaceAll('_', '-');
        assert.equal(vehicleFinderHref(make, car, version.body), modelPath + '?version=' + key);
        assert.equal(vehicleChoiceHref(make, version), modelPath + '?version=' + key);
        assert.equal(vehicleFinderHref(make, car, version.body, 'novitec'), vehicleChoiceHref(make, version, undefined, 'novitec'));
      }
    }
  }
});

const fiPart = (...rows) => listing('fi-' + rows.join('-'), 'FI Exhaust', 'legacy', 'legacy',
  ['fi-2026', 'category_exhaust', ...rows.map(row => 'fi_application_' + row)]);

test('Huracán roof filters retain version-level exhausts while respecting LP drivetrain codes', () => {
  const { huracanExhaustApplications } = load(resolve(root, 'lib/shop/huracan-exhausts.ts'));
  const { versionApplications, huracanFitmentNote } = load(resolve(root, 'lib/shop/huracan-selection.ts'));
  const exhaust = (handle, vendor, ...tags) => listing(handle, vendor, 'lamborghini', 'huracan', ['category_exhaust', ...tags]);
  const lp = exhaust('lamborghini-huracan-valved-exhaust', 'Valvetronic Designs');
  const capristo = exhaust('lp', 'Capristo', 'fit_huracan_lp_580_2', 'fit_huracan_lp610_4');
  const rwd = exhaust('rwd', 'Capristo', 'fit_huracan_lp580_2');
  const select = (product, config) => versionApplications(huracanExhaustApplications(product, ['base']), 'base', config);
  for (const body_style of ['coupe', 'spyder']) {
    for (const part of [fiPart(114), fiPart(115)]) {
      assert.equal(select(part, { body_style }).length, 1);
      assert.equal(select(part, { body_style, drivetrain: 'awd' }).length, 1);
      assert.deepEqual(select(part, { body_style, drivetrain: 'rwd' }), []);
      assert.equal(huracanFitmentNote(select(part, { body_style }), { base: { body_style } }), undefined);
    }
    for (const part of [lp, capristo]) {
      for (const drivetrain of ['awd', 'rwd']) assert.equal(select(part, { body_style, drivetrain }).length, 1);
    }
    assert.deepEqual(select(rwd, { body_style, drivetrain: 'awd' }), []);
    assert.deepEqual(select(exhaust('sku', 'NOVITEC', 'fit_huracan_lp610_4'), { body_style }), []);
    assert.deepEqual(select(listing('bonnet', 'Capristo', 'lamborghini', 'huracan', ['category_aerodynamics', 'fit_huracan_lp610_4']), { body_style }), []);
    assert.deepEqual(versionApplications([{ version: 'base', drive: 'awd' }], 'base', { body_style }), []);
  }
  const evo = { body_style: 'spyder', drivetrain: 'rwd' };
  for (const part of [fiPart(117), exhaust('gintani-huracan', 'Gintani')]) {
    const matches = huracanExhaustApplications(part, ['evo']);
    assert.equal(versionApplications(matches, 'evo', evo).length, 1);
    assert.equal(huracanFitmentNote(matches, { evo: { body_style: 'spyder' } }), undefined);
    assert.equal(huracanFitmentNote(matches, { evo }), 'Confirm drivetrain');
    assert.deepEqual(versionApplications(matches, 'performante', { body_style: 'spyder' }), []);
  }
  const performante = huracanExhaustApplications(fiPart(116), ['performante']);
  for (const body_style of ['coupe', 'spyder']) {
    const matches = versionApplications(performante, 'performante', { body_style });
    assert.equal(matches.length, 1);
    assert.equal(huracanFitmentNote(matches, { performante: { body_style } }), undefined);
  }
  assert.deepEqual(huracanExhaustApplications(lp, []), []);
});

test('FI 2026 application tags cover every priced vehicle row and no generic controls', () => {
  const { fiVehicles } = load(resolve(root, 'lib/shop/fi-vehicle-fitment'));
  const groups = load(resolve(root, 'lib/shop/fi-data.json'));
  assert.equal(groups.length, 253);
  const makes = new Set(), models = new Set();
  for (const [index, group] of groups.entries()) {
    const row = index + 1;
    const fits = fiVehicles(fiPart(row));
    if ([83,105,253].includes(row)) {
      assert.deepEqual(fits, []);
      continue;
    }
    const make = group.make.toLowerCase().replace('mercedes-benz', 'mercedes').replaceAll(' ', '_');
    assert.ok(fits.some(item => item.make === make), group.model);
    for (const fit of fits) {
      makes.add(fit.make);
      models.add(fit.make + '/' + fit.model);
    }
  }
  assert.equal(makes.size, 20);
  assert.equal(models.size, 131);
  assert.deepEqual(fiVehicles(fiPart(999)), []);
  assert.deepEqual(fiVehicles({ ...fiPart(71), vendor: 'Other' }), []);
});

test('FI vehicle selectors and social previews share the same model cutouts', () => {
  const { shareCard } = load(resolve(root, 'app/share/cards.ts'));
  const groups = load(resolve(root, 'lib/shop/fi-data.json'));
  const choices = buildVehicleChoices(prepareBrandCatalogue(groups.map((_, index) => fiPart(index + 1))));
  for (const [make, models] of Object.entries(choices)) {
    for (const { slug, profile } of models) {
      const path = ('vehicles/' + make + '/' + slug).replaceAll('_', '-');
      assert.ok(profile, path);
      assert.equal(shareCard(path)?.image, profile, path);
    }
  }
});

test('FI combined applications preserve model pairs and keep the same Shopify product ID', () => {
  const parts = prepareBrandCatalogue([fiPart(71), fiPart(245), fiPart(24,32), fiPart(229), fiPart()]);
  const choices = buildVehicleChoices(parts);
  assert.deepEqual(choices.bmw.map(m => m.slug).sort(), ['320i', '420i', 'm3', 'm4']);
  for (const model of ['m3', 'm4']) assert.deepEqual(vehicleParts(parts, 'bmw', model), [parts[0]]);
  assert.deepEqual(choices.toyota.map(m => m.slug), ['gr86']);
  assert.deepEqual(choices.subaru.map(m => m.slug), ['brz']);
  assert.deepEqual(vehicleParts(parts, 'toyota', 'brz'), []);
  assert.deepEqual(vehicleParts(parts, 'subaru', 'gr86'), []);
  assert.deepEqual(vehicleParts(parts, 'subaru', 'brz'), [parts[1]]);
  assert.ok(!choices.legacy);
});

test('FI shared versions count once, without inferring a Spider or a Speciale', () => {
  const { modelCatalogue } = load(resolve(root, 'lib/shop/model-catalogue'));
  const data = prepareBrandCatalogue([fiPart(86), fiPart(88), fiPart(114), fiPart(117)]);
  const entries = modelCatalogue(['gtb', 'gts', 'speciale'].map(slug =>
    ({ slug, parts: vehicleParts(data, 'ferrari', '296', slug) })), []);
  assert.deepEqual(entries, [{ product: data[0], versions: ['gtb', 'gts'] }]);
  assert.deepEqual(modelOnlyExhausts(data, 'ferrari', '12cilindri'), [data[1]]);
  assert.deepEqual(vehicleParts(data, 'ferrari', '12cilindri', 'spider'), []);
  assert.deepEqual(vehicleParts(data, 'lamborghini', 'huracan', 'evo'), [data[3]]);
  assert.deepEqual(vehicleParts(data, 'lamborghini', 'huracan', 'sto'), []);
  const catalogue = categoryCatalogue(data, 'exhausts');
  const model = catalogue.models.ferrari.find(choice => choice.slug === '12cilindri');
  assert.ok(model);
  assert.deepEqual(catalogue.parts('ferrari', model).map(p => p.handle), [data[1].handle]);
});

test('FI Porsche filters keep each phase, trim and body on its own application', () => {
  const { porscheFitments } = load(resolve(root, 'lib/shop/porsche-fitments'));
  const { matchesFitment } = load(resolve(root, 'lib/shop/catalogue-fitments'));
  const fits = porscheFitments([fiPart(229)], 'cayenne');
  const match = (generation, version, body_style) => matchesFitment(fits, 'fi-229',
    { generation: [generation], version: [version], body_style: [body_style] });
  assert.ok(match('e3-2','s','suv'));
  assert.ok(match('e3-1','gts','suv'));
  assert.ok(!match('e3-1','s','suv'));
  assert.ok(!match('e3-2','s','coupe'));
  const gt = porscheFitments([fiPart(214)], '911');
  assert.deepEqual(gt.options.generation.map(g => g.name), ['992.1']);
  assert.deepEqual(gt.options.version.map(v => v.name), ['GT3', 'GT3 RS']);
});

test('FI, Valvetronic and CAPRISTO model aliases share a single vehicle destination', () => {
  for (const [make, source, model, row] of [
    ['nissan','gtr','gt_r',190], ['nissan','400z','z',189], ['toyota','gr_supra','supra',238],
    ['bmw','x5m','x5_m',79], ['bmw','x6m','x6_m',80],
  ]) {
    const parts = prepareBrandCatalogue([fiPart(row), listing('other', 'CAPRISTO', make, source)]);
    const choices = buildVehicleChoices(parts)[make].filter(item => [model,source].includes(item.slug));
    assert.deepEqual(choices.map(item => item.slug), [model]);
    assert.equal(vehicleParts(parts,make,model).length, 2);
  }
});

test('CAPRISTO Cayenne grouped systems keep E2 phases and E3 downpipe restrictions', () => {
  const { porscheFitments, needsCayenneConfirmation } = load(resolve(root, 'lib/shop/porsche-fitments.ts'));
  const product = (slug, ...tags) => listing('capristo-porsche-cayenne-' + slug, 'Capristo', 'porsche', 'cayenne', tags);
  const parts = [
    product('92a-turbo-rear-muffler', 'fit_92a_turbo', 'fit_92a_turbo_facelift', 'fit_92a_turbo_s_vor_facelift', 'fit_92a_turbo_s_facelift'),
    product('92a-gts-rear-muffler', 'fit_92a_gts', 'fit_92a_gts_vor_facelift'),
    product('po536-sport-downpipes', 'fit_po536_cayenne_cayenne'),
    product('po536-single-pipe-exhaust', 'fit_po536_e_hybrid_singlepipe'),
  ];
  const fits = porscheFitments(parts, 'cayenne');
  const rows = i => fits.byHandle[parts[i].handle];
  assert.deepEqual(rows(0).map(r => r.generation + ':' + r.version).sort(),
    ['e2-1:turbo', 'e2-1:turbo-s', 'e2-2:turbo', 'e2-2:turbo-s']);
  assert.deepEqual(rows(1), [{ generation: 'e2-1', version: 'gts', body_style: 'suv' }]);
  assert.deepEqual(rows(2).map(r => r.generation), ['e3-1', 'e3-2']);
  assert.ok(needsCayenneConfirmation('cayenne', parts[2].handle));
  assert.deepEqual(rows(3).map(r => r.generation), ['e3-1']);
});

test('standard NF12 wheels reach both 12Cilindri versions without opening Spider fitment to other wheels', () => {
  const { vehicleParts } = load(resolve(root, 'lib/shop/vehicle-parts.ts'));
  const { lxpCategoryOf } = load(resolve(root, 'lib/shop/lxp-categories.ts'));
  const wheels = listing('novitec-ferrari-12cilindri-f4-012-10', 'Novitec', 'ferrari', '12cilindri', ['category_wheels'], 'Wheels');
  const unverified = { ...wheels, handle: 'unverified-12cilindri-wheel' };
  const [family] = buildVehicleChoices([wheels]).ferrari;
  assert.deepEqual(family.variants.map(v => v.body).sort(), ['coupe', 'spider']);
  for (const body of ['coupe', 'spider']) {
    const [match] = vehicleParts([wheels], 'ferrari', '12cilindri', body);
    assert.equal(match.handle, wheels.handle);
    assert.equal(lxpCategoryOf(match).slug, 'wheels');
    assert.equal(vehicleFinderHref('ferrari', family, body, 'novitec'), '/brands/novitec/ferrari/12cilindri/' + body);
    assert.equal(vehicleFinderHref('ferrari', family, body), '/vehicles/ferrari/12cilindri?version=' + body);
  }
  assert.deepEqual(vehicleParts([unverified], 'ferrari', '12cilindri', 'spider'), []);
});
