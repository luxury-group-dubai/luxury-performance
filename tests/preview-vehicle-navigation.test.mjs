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
const { vehicleChoiceHref } = load(resolve(root, 'app/preview/shop/vehicle-navigation.ts'));
const { selectRelatedProducts } = load(resolve(root, 'lib/shop/related-products.ts'));
const part = (vendor, make, model, title = `${vendor} exhaust`) => ({ id: `${vendor}-${make}-${model}`, title, vendor, tags: [`make_${make}`, `model_${model}`] });

const listing = (handle, vendor, make, model, tags = [], productType = 'Exhaust') => ({
  ...part(vendor, make, model, handle), handle, id: handle, productType, availableForSale: true,
  tags: [`make_${make}`, `model_${model}`, ...tags],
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
test('single-brand models open products and multiple brands open brand selection', () => {
  const choices = buildVehicleChoices([part('Capristo', 'toyota', 'supra'), part('Valvetronic Designs', 'toyota', 'supra'), part('Valvetronic Designs', 'subaru', 'wrx')]);
  assert.equal(vehicleChoiceHref('toyota', choices.toyota[0]), '/shop/brands/toyota/supra');
  const target = new URL(vehicleChoiceHref('subaru', choices.subaru[0]), 'https://example.com');
  assert.equal(target.pathname, '/shop/valvetronic/subaru/wrx');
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
    ['audi', 'rs_q8', 'RS Q8', ['/shop/capristo/audi/rs-q8', '/shop/valvetronic/audi/rsq8']],
    ['audi', 'tt_rs', 'TT RS', ['/shop/capristo/audi/tt-rs', '/shop/valvetronic/audi/ttrs']],
    ['ferrari', 'gtc4_lusso', 'GTC4Lusso', ['/shop/novitec/ferrari/gtc4-lusso', '/shop/valvetronic/ferrari/gtc4lusso']],
  ]) {
    const matching = choices[make].filter(choice => choice.name === name);
    assert.equal(matching.length, 1);
    assert.equal(matching[0].slug, slug);
    assert.equal(vehicleChoiceHref(make, matching[0]), `/shop/brands/${make}/${slug.replaceAll('_', '-')}`);
    assert.deepEqual(matching[0].brands.map(brand => new URL(brand.href, 'https://example.com').pathname).sort(), links);
  }
});

test('fitment shelves resolve the verified Valvetronic application and the directory’s supplier alias', () => {
  const m550i = listing('bmw-g30-m550i-valved-sport-exhaust-system', 'Valvetronic Designs', 'bmw', 'g30');
  assert.deepEqual(productFitmentNavigation(m550i).models, [
    { href: '/shop/valvetronic/bmw/m550i', name: 'BMW M550i' },
  ]);
  const capristo = listing('capristo-tt-rs', 'CAPRISTO', 'audi', 'tt_rs');
  assert.equal(productFitmentNavigation(capristo).models[0].href, '/shop/capristo/audi/tt-rs');
});

test('a multi-model TECHART product links each supported application once; unmatched and ambiguous tags do not create shelves', () => {
  const doorProjectors = listing('projectors', 'TECHART', 'porsche', '911',
    ['model_cayenne', 'fit_992_2', 'fit_992_2_carrera', 'fit_e3_1', 'fit_e3_2']);
  assert.deepEqual(productFitmentNavigation(doorProjectors).models, [
    { name: 'Porsche 911', href: '/shop/techart/porsche/911' },
    { name: 'Porsche Cayenne', href: '/shop/techart/porsche/cayenne' },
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
    { href: '/shop/novitec/mclaren/artura', name: 'McLaren Artura' },
  ]);
});
