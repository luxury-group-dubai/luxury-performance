import test from 'node:test';
import assert from 'node:assert/strict';
import { capristoSystemParts, systemSelection } from '../lib/shop/capristo-system.ts';

const product = (sku, amount, currencyCode = 'AED') => ({
  handle: 'capristo-' + sku,
  priceRange: { minVariantPrice: { amount, currencyCode } },
});
const rear = product('02fe14903010', '32400');
const cross = { ...product('02fe14903004', '7500'), featuredImage: { url: '/cross.webp' } };
const straight = product('02fe14903005', '7500');
const other = product('02fe14903001', '26000');

test('The 12Cilindri builder only charges for the selected sections', () => {
  const parts = capristoSystemParts([other, straight, cross, rear]);
  for (const [valved, mid, expected, amount] of [
    [false, 'stock', [], '0'],
    [false, 'cross', [cross], '7500'],
    [false, 'straight', [straight], '7500'],
    [true, 'stock', [rear], '32400'],
    [true, 'cross', [rear, cross], '39900'],
    [true, 'straight', [rear, straight], '39900'],
  ]) {
    const { selected, total } = systemSelection(parts, valved, mid);
    assert.deepEqual(selected.map(p => p.handle), expected.map(p => p.handle));
    assert.deepEqual(total, { amount, currencyCode: 'AED' });
  }
});

test('The builder uses catalogue prices and skips incomplete or invalid sets', () => {
  assert.equal(capristoSystemParts([rear, cross, other]), null);
  assert.equal(capristoSystemParts([rear, { ...cross, featuredImage: null }, straight]), null);
  for (const [price, currency] of [['0'], ['NaN'], ['7500', 'USD']]) {
    assert.equal(capristoSystemParts([rear, cross, product('02fe14903005', price, currency)]), null);
  }
  const parts = capristoSystemParts([rear, cross, product('02fe14903005', '7200.45')]);
  assert.equal(systemSelection(parts, true, 'straight').total.amount, '39600.45');
});

const option = (sku, id, amount) => ({
  id: 'gid://shopify/ProductVariant/' + id, sku, price: { amount, currencyCode: 'AED' },
  image: sku === '02FE14903005' ? null : { url: '/' + sku + '.webp' },
});
const mids = { handle: 'capristo-ferrari-12cilindri-midpipes', variants: { nodes: [
  option('02FE14903005', 35, '7500'), option('02FE14903004', 34, '7300'),
] } };
const cats = { handle: 'capristo-ferrari-12cilindri-sport-cat-downpipes', variants: { nodes: [
  option('02FE14903001', 31, '25600'), option('02FE14903007', 37, '25100'),
] } };

test('Grouped parts use the exact Shopify option link, SKU and price in either order', () => {
  const parts = capristoSystemParts([rear, mids, cats], [cats, mids]);
  const build = systemSelection(parts, true, 'straight', 'cat250');
  assert.equal(build.total.amount, '65500');
  assert.deepEqual(build.selected.map(p => [p.sku, p.href]), [
    ['02FE14903010', '/products/' + rear.handle],
    ['02FE14903005', '/products/' + mids.handle + '?variant=35'],
    ['02FE14903001', '/products/' + cats.handle + '?variant=31'],
  ]);
  const alternate = systemSelection(parts, false, 'cross', 'cat100');
  assert.equal(alternate.total.amount, '32400');
  assert.deepEqual(alternate.selected.map(p => p.href), [
    '/products/' + mids.handle + '?variant=34', '/products/' + cats.handle + '?variant=37',
  ]);
  assert.equal(systemSelection(parts, false, 'stock', 'cat100').total.amount, '25100');
  assert.equal(systemSelection(parts, false, 'stock').selected.length, 0);
});

test('The builder supports staged publication without guessing missing variants', () => {
  const mixed = capristoSystemParts([rear, cross, straight, cats], [cats]);
  assert.deepEqual(systemSelection(mixed, false, 'cross', 'cat250').selected.map(p => p.href),
    ['/products/' + cross.handle, '/products/' + cats.handle + '?variant=31']);
  const incomplete = { ...mids, variants: { nodes: [mids.variants.nodes[1]] } };
  assert.equal(capristoSystemParts([rear, incomplete], [incomplete]), null);
});

import { configuredGroups, otherMakeGroups, selectorGroups, ferrariGroups, ferrari296EcuNote, lamborghiniGroups, porscheGroups, completeCapristoGroup } from '../lib/shop/capristo-product-groups.ts';
import { ferrari296Controls, ferrariSystems, purosangueAssembly, selectedParts, builderHandles } from '../lib/shop/capristo-ferrari-builder.ts';
import { partsTotal } from '../lib/shop/capristo-system.ts';

test('Every grouped CAPRISTO source is replaced once and only by the exact SKU set', () => {
  const sources = configuredGroups.flatMap(group => group.sourceHandles);
  assert.equal(new Set(sources).size, sources.length);
  for (const group of configuredGroups) {
    const variants = group.skus.map(sku => ({ sku }));
    assert.equal(new Set(group.skus).size, group.variantCount);
    assert.ok(completeCapristoGroup(group.handle, variants.reverse()));
    assert.ok(!completeCapristoGroup(group.handle, variants.slice(1)));
    assert.ok(!completeCapristoGroup(group.handle, [variants[1], ...variants.slice(1)]));
  }
  for (const handle of builderHandles) assert.ok(ferrariGroups.some(group => group.handle === handle));
});

const ferrariCards = ['02fe13803012','02fe12703006','02fe03703001','02fe03703004']
  .map(sku => ({ ...product(sku,'1250'), availableForSale: true }));
const builtGroups = ferrariGroups.filter(group => builderHandles.has(group.handle)).map(group => ({
  handle: group.handle, variants: { nodes: group.skus.map((sku,i) => ({
    ...option(sku, 100+i, String(3000+i)), availableForSale: true, selectedOptions: [],
  })) },
}));
const builds = ferrariSystems(ferrariCards, builtGroups);

test('Ferrari builder keeps complete systems separate from add-ons and prices only the chosen SKU', () => {
  assert.equal(builds.length, 7);
  const [complete, modular] = builds.find(b => b.model === '296').layouts;
  assert.equal(complete.sections[0].options.length, 12);
  const choices = { 'Complete exhaust': 'LP-02FE13803026-BCA-BRZ', 'Valved GPF replacement pipes': '02FE13803012' };
  const selected = selectedParts(complete, choices);
  assert.equal(selected.length, 1);
  assert.equal(selected[0].sku, choices['Complete exhaust']);
  assert.ok(selected[0].href.endsWith('?variant=111'));
  assert.equal(partsTotal(selected).amount, '3011');
  assert.equal(partsTotal(selectedParts(modular, choices)).amount, '4250');
  assert.deepEqual(selectedParts(modular, { 'Sport catalysts': 'stock' }), []);
});

test('Purosangue keeps each midpipe and package on one exact variant and prices downpipes independently', () => {
  const [layout] = builds.find(b => b.model === 'purosangue').layouts;
  for (const [index, sku] of ['stock', '02FE14403006', '02FE14403007', '02FE14403009', '02FE14403010'].entries()) {
    for (const [cat, choice] of ['stock', '02FE14403016', '02FE14403011'].entries()) {
      const parts = selectedParts(layout, { 'Valved exhaust': sku, 'Sport cat downpipes': choice });
      const view = purosangueAssembly(parts);
      assert.equal(view.mid, ['stock', 'cross', 'straight', 'cross', 'straight'][index]);
      assert.equal(view.density, ['Stock', '100-cell', '250-cell'][cat]);
      assert.deepEqual(parts.map(p => p.sku), [sku, choice].filter(value => value !== 'stock'));
      if (index) assert.ok(view.exhaust.href.endsWith('?variant=' + (99 + index)));
      if (cat) assert.ok(view.cats.href.endsWith('?variant=' + (99 + cat)));
      assert.equal(Number(partsTotal(parts).amount), (index ? 2999 + index : 0) + (cat ? 2999 + cat : 0));
    }
  }
});

test('296 twin tailpipes select a single matching kit and keep the previous component choices', () => {
  const system = structuredClone(builds.find(b => b.model === '296'));
  const [kit, separate] = system.layouts;
  for (const part of [...kit.sections[0].options, ...separate.sections[0].options]) {
    const value = /13803027|13803023/.test(part.sku) ? '100-cell' : '250-cell';
    part.selectedOptions = [{ name: 'Catalyst', value }];
    if (part.sku.startsWith('LP-')) part.selectedOptions.push(
      { name: 'Tailpipe outer material', value: part.sku.split('-')[2] },
      { name: 'Tailpipe insert colour', value: part.sku.split('-')[3] });
  }
  let state = { layout: separate, choices: {} };
  const controls = () => ferrari296Controls(system, state.layout, state.choices);
  const choose = (field, sku) => { state = controls().change(field, sku); };
  const skus = () => selectedParts(state.layout, state.choices).map(o => o.sku);
  choose('cats', 'stock');
  assert.deepEqual(skus(), []);
  choose('tips', 'capristo');
  assert.equal(controls().gpf, true);
  assert.equal(controls().cat.sku, '02FE13803023');
  assert.deepEqual(skus(), ['LP-02FE13803027-CF-BLK']);
  choose('tips', 'stock');
  assert.deepEqual(skus(), []);
  choose('cats', '02FE13803002');
  choose('tips', 'capristo');
  assert.deepEqual(skus(), ['LP-02FE13803026-CF-BLK']);
  choose('finish', 'LP-02FE13803026-BCA-BRZ');
  choose('cats', '02FE13803023');
  assert.deepEqual(skus(), ['LP-02FE13803027-BCA-BRZ']);
  choose('pipes', 'stock');
  assert.deepEqual(skus(), ['02FE13803023']);
  choose('tips', 'capristo');
  choose('cats', 'stock');
  assert.deepEqual(skus(), ['02FE13803012']);
  choose('tips', 'capristo');
  choose('tips', 'stock');
  assert.deepEqual(skus(), ['02FE13803012']);
});

test('The builder omits ECU notes while the 296 product page distinguishes catalyst types', () => {
  for (const system of builds) {
    for (const { sections } of system.layouts) {
      for (const { options } of sections) {
        for (const option of options) assert.doesNotMatch(option.note ?? '', /ECU/i);
      }
    }
  }
  const [complete, individual] = builds.find(b => b.model === '296').layouts;
  for (const section of [complete.sections[0], individual.sections[0]]) {
    for (const { sku } of section.options) {
      const required = sku.startsWith('LP-02FE13803027-') || sku === '02FE13803023';
      assert.equal(ferrari296EcuNote(sku), required ? 'ECU programming required.' : 'ECU programming may be required.', sku);
    }
  }
});

test('Ferrari downpipe replacements are mutually exclusive and match the selected OPF layout', () => {
  const replacements = ['02fe12303010', '02fe03703005', '02fe03703016'].map(sku =>
    ({ ...product(sku, '2150'), availableForSale: true }));
  const systems = ferrariSystems([...ferrariCards, ...replacements], builtGroups);
  const [kit, standalone] = systems.find(item => item.model === 'f8').layouts;
  assert.deepEqual(selectedParts(kit, { 'Complete exhaust': '02FE12303024' }).map(p => p.sku), ['02FE12303024']);
  assert.deepEqual(selectedParts(standalone, { 'Sport catalysts': '02FE12303010' }).map(p => p.sku), ['02FE12303010']);
  const [opf, nonOpf] = systems.find(item => item.model === '812').layouts;
  const [f12] = systems.find(item => item.model === 'f12').layouts;
  for (const [layout, sku] of [[opf, '02FE03703016'], [nonOpf, '02FE03703005'], [f12, '02FE03703005']]) {
    const options = layout.sections[2].options.filter(p => p.selectedOptions[0]?.value === 'Replacement pipes');
    assert.deepEqual(options.map(p => p.sku), [sku]);
    const selected = selectedParts(layout, { 'Valved rear muffler': 'stock', 'Sport cat downpipes': sku });
    assert.equal(partsTotal(selected).amount, '2150');
    assert.equal(selected[0].href, '/products/capristo-' + sku.toLowerCase());
  }
  for (const model of ['sf90', 'roma']) {
    const [layout] = systems.find(item => item.model === model).layouts;
    const choices = Object.fromEntries(layout.sections.map(section => [section.name, 'stock']));
    assert.deepEqual(selectedParts(layout, choices), []);
    const cats = layout.sections.at(-1).options[1];
    assert.equal(selectedParts(layout, { ...choices, 'Sport cat downpipes': cats.sku })[0].href, cats.href);
  }
});

test('812 layouts never carry an incompatible downpipe across OPF selections', () => {
  const [opf, nonOpf] = builds.find(b => b.model === '812').layouts;
  const choices = { 'Sport cat downpipes': '02FE03703012' };
  assert.equal(selectedParts(opf, choices)[1].sku, '02FE03703012');
  assert.equal(selectedParts(nonOpf, choices)[1].sku, '02FE03703011');
  const without = ferrariSystems(ferrariCards, builtGroups.filter(p => !p.handle.includes('812-opf')));
  assert.ok(!without.some(b => b.model === '812'));
  assert.ok(without.some(b => b.model === 'f12'));
});

import { capristoVariantCards, capristoVariantForFilter } from '../lib/shop/capristo-variant-cards.ts';

test('Ferrari version links follow both vehicle and brand filters and avoid ambiguous preselection', () => {
  const options = capristoVariantCards({ handle: 'capristo-ferrari-488-valved-exhaust', variants: { nodes: [
    option('02FE08703005', 10, '17400'), option('02FE08703020', 20, '17400'),
  ] } });
  assert.equal(capristoVariantForFilter(options, ['ferrari-488:488_pista']).variantId, '20');
  assert.equal(capristoVariantForFilter(options, ['pista-spider']).reference, '02FE08703020');
  assert.equal(capristoVariantForFilter(options, ['spider', 'gtb']).variantId, '10');
  assert.equal(capristoVariantForFilter(options, ['pista', 'gtb']), undefined);
});

test('Lamborghini groups preserve all source SKUs and match by version before selecting a finish', () => {
  assert.equal(lamborghiniGroups.length, 16);
  assert.equal(lamborghiniGroups.flatMap(group => group.sourceHandles).length, 37);
  assert.equal(new Set(lamborghiniGroups.flatMap(group => group.skus)).size, 93);
  const options = slug => {
    const group = lamborghiniGroups.find(g => g.handle === 'capristo-lamborghini-' + slug);
    return capristoVariantCards({ handle: group.handle, variants: { nodes: group.skus.map((sku, i) => ({
      sku, id: String(i + 1), availableForSale: true, price: { amount: String(i + 10) },
    })) } });
  };
  const tips = options('huracan-tailpipes');
  assert.equal(capristoVariantForFilter(tips, ['lamborghini-huracan:huracan_performante']).variantId, '7');
  assert.equal(capristoVariantForFilter(tips, ['evo', 'sto']).variantId, '1');
  assert.equal(capristoVariantForFilter(tips, ['evo', 'performante']), undefined);
  assert.equal(capristoVariantForFilter(options('huracan-x-pipe-rear-muffler'), ['performante']).reference, '02LA08203029');
  assert.equal(capristoVariantForFilter(options('aventador-cat-replacement-pipes'), ['svj']).reference, '02LA01303029');
  assert.equal(capristoVariantForFilter(options('gallardo-500-520-rear-muffler'), ['520']).reference, '02LA06903007');
  assert.equal(capristoVariantForFilter(options('murcielago-complete-exhaust'), ['lp-670-sv']).reference, '02LA01403009');
});

test('Porsche group membership preserves the racing SKUs and keeps the two RS systems separate', () => {
  assert.equal(porscheGroups.length, 31);
  assert.equal(new Set(porscheGroups.flatMap(group => group.sourceHandles)).size, 78);
  assert.equal(new Set(porscheGroups.flatMap(group => group.skus)).size, 183);
  const groupFor = slug => porscheGroups.find(g => g.handle === 'capristo-porsche-' + slug);
  assert.deepEqual(groupFor('718-spyder-rs-rear-muffler').models, ['boxster']);
  assert.deepEqual(groupFor('718-cayman-gt4-rs-rear-muffler').models, ['cayman']);
  const group = groupFor('911-992-gt3-rear-muffler');
  const options = capristoVariantCards({ handle: group.handle, variants: { nodes: group.skus.map((sku, i) => ({
    sku, id: String(i + 1), availableForSale: true, price: { amount: sku.includes('-R-') ? '1' : '2' },
  })) } });
  assert.equal(capristoVariantForFilter(options, ['porsche-911:992_1_gt3_rs']).variantId, '1');
  assert.equal(capristoVariantForFilter(options, ['porsche-911:992_2_gt3']).variantId, '13');
  assert.equal(capristoVariantForFilter(options, ['992-2:gt3'], ['992-2']).reference, '02PO08603014-R');
  assert.equal(capristoVariantForFilter(options, [], ['992-1', '992-2']), undefined);
});

test('Porsche trim, phase and OPF selections resolve to the correct part on both catalogues', () => {
  const choice = (slug, version, generation = []) => {
    const group = porscheGroups.find(g => g.handle === 'capristo-porsche-' + slug);
    const options = capristoVariantCards({ handle: group.handle, variants: { nodes: group.skus.map((sku, i) => ({
      sku, id: String(i + 1), availableForSale: true, price: { amount: String(i + 10) },
    })) } });
    return capristoVariantForFilter(options, [version], generation)?.reference;
  };
  assert.equal(choice('911-991-2-carrera-sport-catalysts', '991_2_carrera_gts_without_opf'), '02PO03903034');
  assert.equal(choice('911-991-2-carrera-sport-catalysts', '991-2:carrera-gts', ['991-2']), undefined);
  assert.equal(choice('cayenne-92a-turbo-rear-muffler', 'e2-2_turbo_suv'), '02PO07703001');
  assert.equal(choice('cayenne-92a-turbo-rear-muffler', 'e2-1:turbo-s', ['e2-1']), '02PO01703001');
  assert.equal(choice('panamera-970-valved-exhaust', '970:turbo-s-executive'), '02PO04703006');
  assert.equal(choice('panamera-970-valved-exhaust', '970_turbo_s_turbo_s'), '02PO04703004');
});

test('Remaining CAPRISTO makes include the earlier selectors once and retain all finishes', () => {
  const groups = [...otherMakeGroups, ...selectorGroups];
  assert.equal(new Set(groups.map(group => group.handle)).size, 85);
  assert.equal(new Set(groups.flatMap(group => group.sourceHandles)).size, 221);
  assert.equal(new Set(groups.flatMap(group => group.skus)).size, 489);
  assert.ok(groups.some(group => group.handle === 'capristo-jaguar-f-type-valved-exhaust'));
  assert.equal(groups.filter(group => group.models.includes('r8')).length, 4);
  assert.equal(groups.find(group => group.handle === 'capristo-bmw-m3-and-m4-g8x-valved-exhaust').variantCount, 24);
});

test('CAPRISTO filters preserve body, production and OPF restrictions in the remaining makes', () => {
  function match(handle, fit) {
    const group = configuredGroups.find(g => g.handle === 'capristo-' + handle);
    const options = capristoVariantCards({ handle: group.handle, variants: { nodes: group.skus.map((sku, i) => ({
      sku, id: String(i + 1), price: { amount: String(i + 1) }, availableForSale: true,
    })) } });
    return capristoVariantForFilter(options, [fit])?.reference;
  }
  assert.equal(match('audi-rs3-8ya-exhaust-system', 'rs3_8ya_sedan'), '02AU10903015');
  assert.equal(match('audi-rs3-8ya-exhaust-system', 'rs3_8ya_sportback'), '02AU10903013');
  assert.equal(match('bmw-m8-f93-valved-exhaust', 'f93_years_from_11_2020'), '02BM11603024');
  assert.equal(match('mercedes-amg-c63-205-sport-cat-downpipes', 'c63_w205_without_opf'), '02MB02003030');
  assert.equal(match('audi-r8-type-4s-valved-exhaust', 'r8_4s_facelift_with_opf'), '02AU00803033');
});
