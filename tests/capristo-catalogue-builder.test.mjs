import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { catalogueSystemHandles, catalogueSystems, hasPublishedSplitExhaust } from '../lib/shop/capristo-catalogue-builder.ts';
import { matchingSystem, selectedParts, systemFinder, versionLayout } from '../lib/shop/capristo-ferrari-builder.ts';
import { capristoPartPhoto, productCardPhoto } from '../lib/shop/product-card-photo.ts';
import { configuredGroups } from '../lib/shop/capristo-product-groups.ts';
import { builderOptions } from '../lib/shop/capristo-builder-options.ts';

function group(key, ...skus) {
  const nodes = skus.map((sku, index) => ({
    id: 'gid://shopify/ProductVariant/' + (index + 101), sku, availableForSale: true,
    price: { currencyCode: 'AED', amount: '1000' },
    selectedOptions: [{ name: 'Title', value: 'Default Title' }],
  }));
  return { handle: 'capristo-' + key, variants: { nodes, pageInfo: { hasNextPage: false } } };
}

function catalogueGroups() {
  return [...catalogueSystemHandles].map(handle => {
    const skus = configuredGroups.find(item => item.handle === handle)?.skus;
    return group(handle.slice(9), ...(skus ?? [handle.slice(9).toUpperCase()]));
  });
}

test('Every catalogue system has local artwork, including all 20 additional Ferraris', () => {
  const groups = catalogueGroups();
  const systems = catalogueSystems(groups);
  assert.equal(new Set(systems.map(s => s.model.split('-')[0])).size, 20);
  assert.equal(systems.filter(s => s.model.startsWith('ferrari-')).length, 20);
  assert.equal(systems.length, 130);
  assert.equal(groups.length, 315);
  for (const { handle } of groups) {
    const photo = productCardPhoto({ handle, featuredImage: null });
    assert.ok(photo?.url && existsSync(new URL('../public' + photo.url, import.meta.url)), handle);
  }
  const [corvette] = systems.filter(s => s.model === 'chevrolet-corvette');
  assert.equal(versionLayout(corvette, ['corvette_c7_z06']).name, 'C7 Z06');
  assert.equal(versionLayout(corvette, ['corvette_c8_stingray']).sections[0].options[0].handle, 'capristo-02ch09003012');
});

test('Huracán, Aventador and Gallardo use their own compatible mufflers, tips and catalyst pipes', () => {
  const systems = catalogueSystems(catalogueGroups());
  const layout = (model, trim) => matchingSystem(systems, 'lamborghini', 'lamborghini-' + model, [model + '_' + trim]).preset;
  const evo = layout('huracan', 'evo');
  const performante = layout('huracan', 'performante');
  assert.deepEqual(evo.sections[0].options.map(p => p.sku), ['02LA08203038', '02LA08203043']);
  assert.deepEqual(performante.sections[0].options.map(p => p.sku), ['02LA08203029', '02LA08203043']);
  assert.equal(performante.sections[1].options.length, 6);
  assert.ok(performante.sections[1].options.every(p => p.sku.startsWith('LP-02LA08203031-')));
  assert.ok(evo.sections[1].options.every(p => p.sku.startsWith('LP-02LA08203035-')));
  assert.equal(layout('huracan', 'tecnica').sections.length, 1);
  assert.equal(layout('aventador', 'svj').sections[1].options[0].sku, '02LA01303029');
  assert.equal(layout('aventador', 'sv').sections[1].options[0].sku, '02LA01303028');
  assert.deepEqual(layout('gallardo', '520').sections[0].options.map(p => p.sku), ['02LA06903007']);
  assert.equal(matchingSystem(systems, 'lamborghini', 'lamborghini-huracan', ['huracan_evo', 'huracan_performante']), null);
});

test('Choosing a kit with tailpipes or catalysts removes the duplicate component from the order', () => {
  const systems = catalogueSystems(catalogueGroups());
  for (const [model, layoutName, kit, bare] of [
    ['urus', 'Urus / Urus S', 'LP-02LA11203023-CF-BLK', '02LA11203024'],
    ['gallardo', 'Superleggera · Gen 1', 'LP-02LA06903008-CF-BLK-RC', 'LP-02LA06903010-RC'],
    ['revuelto', 'Lamborghini Revuelto (without OPF)', '02LA14803002', '02LA14803007'],
  ]) {
    const layout = systems.find(s => s.model === 'lamborghini-' + model).layouts.find(l => l.name === layoutName);
    const extra = layout.sections.at(-1);
    const pick = sku => selectedParts(layout, { [layout.sections[0].name]: sku, [extra.name]: extra.options[0].sku });
    assert.deepEqual(pick(kit).map(p => p.sku), [kit]);
    assert.deepEqual(pick(bare).map(p => p.sku), [bare, extra.options[0].sku]);
  }
});

test('Model and engine changes keep the correct generation and mutually exclusive component choices', () => {
  const systems = catalogueSystems(catalogueGroups());
  const forVersion = (model, version) => matchingSystem(systems, model.split('-')[0], model, [version]).preset;
  assert.equal(forVersion('bentley-continental_gt', 'continental_gt_2nd_generation_v8_s').sections[0].options[0].sku, '02BE03503001');
  assert.equal(forVersion('bentley-continental_gtc', 'continental_gtc_2nd_generation_w12').sections.length, 1);
  assert.equal(forVersion('aston_martin-vantage_v8', 'vantage_v8_years_2017_2024').sections[0].options[0].sku, '02AM05003021');
  assert.equal(matchingSystem(systems, 'aston_martin', 'aston_martin-vantage_v12', ['vantage_v12_years_2005_2007']), null);
  const trx = systems.find(s => s.model === 'dodge-ram_1500').layouts[1];
  assert.deepEqual(selectedParts(trx, { 'Centre muffler': '02DO10503021', Catalysts: '02DO10503018' }).map(p => p.sku),
    ['02DO10503021', '02DO10503018']);
  const mc20 = systems.find(s => s.model === 'maserati-mc20').layouts[0];
  assert.deepEqual(selectedParts(mc20, { 'Valved exhaust': 'stock', Catalysts: '02MA09203011' }).map(p => p.sku), ['02MA09203011']);
});

test('V12 Vantage replacement pipes replace sport cats only on the 2009–2017 car', () => {
  const pipes = group('02am05003002', '02AM05003002', '02AM05003003');
  pipes.variants.nodes.forEach((v, i) => {
    v.selectedOptions = [{ name: 'Silencing', value: i ? 'Non-silenced' : 'Silenced' }];
    v.price.amount = i ? '3500' : '6000';
  });
  const systems = catalogueSystems([...catalogueGroups(), pipes]);
  const v12 = systems.find(s => s.model === 'aston_martin-vantage_v12');
  const layout = versionLayout(v12, ['vantage_v12_years_2009_2017']);
  const section = layout.sections[1];
  const { primary, details } = builderOptions(section, '02AM05003003');
  assert.deepEqual(primary.map(c => c.label), ['100-cell sport catalysts', 'Replacement pipes']);
  assert.deepEqual(details[0].choices.map(c => c.label), ['Silenced', 'Non-silenced']);
  for (const part of section.options) {
    const items = selectedParts(layout, { 'Valved rear muffler': 'stock', Catalysts: part.sku });
    assert.deepEqual(items.map(item => item.sku), [part.sku]);
    if (part.handle === pipes.handle) {
      const variant = pipes.variants.nodes.find(v => v.sku === part.sku);
      assert.equal(part.href, '/products/' + pipes.handle + '?variant=' + variant.id.split('/').pop());
      assert.equal(part.price.amount, variant.price.amount);
    }
  }
  const applications = systems.flatMap(s => s.layouts).filter(l =>
    l.sections.some(section => section.options.some(o => o.handle === pipes.handle)));
  assert.deepEqual(applications, [layout]);
});

test('Every stock and selectable catalogue photo has a matching builder cutout', () => {
  for (const handle of catalogueSystemHandles) {
    const group = configuredGroups.find(item => item.handle === handle);
    const skus = group?.skus ?? [];
    for (const sku of ['', ...skus]) {
      const image = capristoPartPhoto(handle, sku);
      assert.match(image, /\.webp$/, handle + ' ' + sku);
      const mask = image.replace(/\.webp$/, '-mask.svg');
      for (const asset of [image, mask]) {
        assert.ok(existsSync(new URL('../public' + asset, import.meta.url)), asset);
      }
    }
  }
});

test('Ferrari market, year and engine choices only offer matching parts', () => {
  const systems = catalogueSystems([...catalogueSystemHandles].map(handle => group(handle.slice(9), 'sample')));
  const finder = systemFinder(systems);
  for (const system of systems.filter(item => item.model.startsWith('ferrari-'))) {
    assert.ok(finder.models.has(system.model));
    assert.equal(matchingSystem(systems, 'ferrari', system.model, []).model, system.model);
    for (const layout of system.layouts) {
      for (const version of layout.versions ?? []) {
        assert.equal(matchingSystem(systems, 'ferrari', system.model, [system.model + ':' + version]).preset, layout);
      }
    }
  }
  const parts = (model, ...versions) => matchingSystem(systems, 'ferrari', 'ferrari-' + model, versions)
    ?.preset.sections.map(section => section.options[0].handle.slice(9));
  assert.deepEqual(parts('308', '308_gtb_carburatore'), ['02fe05803004']);
  assert.deepEqual(parts('308', '308_qv'), ['ferrari-308-328-mondial-exhaust']);
  assert.deepEqual(parts('328', '328_gtb_us_version', '328_gts_us_version'), ['ferrari-308-328-us-valved-exhaust']);
  assert.equal(parts('328', '328_gtb_us_version', '328_gtb'), undefined);
  assert.deepEqual(parts('testarossa', 'testarossa_years_1985_1987'), ['ferrari-testarossa-1985-1987-exhaust', '02fe05905001']);
  assert.deepEqual(parts('testarossa', 'testarossa_years_1988_1991'), ['ferrari-512-testarossa-exhaust', '02fe05905004']);
  assert.deepEqual(parts('california', 'california_t'), ['02fe08303001']);
  assert.deepEqual(parts('gtc4_lusso', 'gtc4lusso_t'), ['02fe06403009']);
  assert.deepEqual(parts('gtc4_lusso', 'gtc4lusso_v12'), ['02fe06403003', '02fe06403002']);
});

test('360, 512 and late Testarossa can use both published listings without duplicating a combined exhaust', () => {
  const combined = ['capristo-ferrari-360-exhaust', 'capristo-ferrari-512-testarossa-exhaust'];
  const groups = catalogueGroups().filter(p => !combined.includes(p.handle) && p.handle !== 'capristo-02fe02203001');
  groups.push(group('02fe02203001', ...[1, 2, 3].map(i => 'LP-02FE02203001-S' + i)));
  const published = new Set(groups.map(p => p.handle));
  for (const handle of combined) {
    assert.ok(hasPublishedSplitExhaust(handle, published));
    const { sourceHandles } = configuredGroups.find(g => g.handle === handle);
    for (const source of sourceHandles) {
      assert.equal(hasPublishedSplitExhaust(handle, new Set([source])), false);
      const product = groups.find(p => p.handle === source);
      product.variants.nodes.forEach((v, i) => {
        v.selectedOptions = [{ name: 'Configuration', value: 'Choice ' + i }];
      });
    }
  }
  const systems = catalogueSystems(groups);
  for (const [model, version, count] of [['360', '', 5], ['512', '', 6], ['testarossa', 'testarossa_years_1988_1991', 6]]) {
    const match = matchingSystem(systems, 'ferrari', 'ferrari-' + model, version ? [version] : []);
    const layout = match.preset ?? systems.find(s => s.model === match.model).layouts[0];
    const exhaust = layout.sections[0];
    assert.equal(exhaust.options.length, count);
    const { primary } = builderOptions(exhaust);
    assert.deepEqual(primary.map(c => c.label), ['Valved', 'Non-valved']);
    const [valved, fixed] = primary.map(c => c.part);
    assert.equal(builderOptions(exhaust, valved.sku).details[0].choices.length, 2);
    const choices = builderOptions(exhaust, fixed.sku).details[0].choices;
    assert.equal(choices.length, count - 2);
    const [selected] = selectedParts(layout, { Exhaust: choices.at(-1).part.sku });
    const handle = model === '360' ? 'capristo-02fe02203001' : 'capristo-ferrari-512-testarossa-non-valved-exhaust';
    assert.equal(selected.href, '/products/' + handle + '?variant=' + (100 + choices.length));
    assert.match(capristoPartPhoto(selected.handle, selected.sku), /-fixed\.webp$/);
  }
  const early = matchingSystem(systems, 'ferrari', 'ferrari-testarossa', ['testarossa_years_1985_1987']);
  assert.equal(early.preset.sections[0].options[0].handle, 'capristo-ferrari-testarossa-1985-1987-exhaust');
  for (const handle of combined) groups.push(group(handle.slice(9), 'combined'));
  for (const system of catalogueSystems(groups).filter(s => ['ferrari-360', 'ferrari-512'].includes(s.model))) {
    assert.deepEqual(system.layouts[0].sections[0].options.map(o => o.sku), ['combined']);
  }
});

test('348 and 360 replacement pipes replace the catalysts, retain their own artwork and never double charge', () => {
  for (const [model, cats, pipes] of [['348', 'ferrari-348-sport-catalysts', '02fe06003003'], ['360', '02fe02203009', '02fe02203004']]) {
    const exhaust = group('ferrari-' + model + '-exhaust', 'rear');
    exhaust.previewOnly = true;
    const catalysts = group(cats, 'protected', 'bare');
    catalysts.variants.nodes.forEach((v, i) => { v.selectedOptions = [{ name: 'Heat protection', value: i ? 'Without' : 'With' }]; });
    const [system] = catalogueSystems([exhaust, catalysts, group(pipes, pipes.toUpperCase())]);
    const [layout] = system.layouts;
    const section = layout.sections[1];
    const { primary, details } = builderOptions(section, 'bare');
    assert.deepEqual(primary.map(c => c.part.sku), ['bare', pipes.toUpperCase()]);
    assert.equal(details[0].choices.length, 2);
    assert.equal(builderOptions(section, pipes.toUpperCase()).details.length, 0);
    const [rear, replacement] = selectedParts(layout, { Catalysts: pipes.toUpperCase() });
    assert.equal(rear.previewOnly, true);
    assert.equal(replacement.previewOnly, undefined);
    assert.equal(replacement.href, '/products/capristo-' + pipes + '?variant=101');
    assert.match(capristoPartPhoto(replacement.handle, replacement.sku), /test-pipes/);
    assert.deepEqual(selectedParts(layout, { Exhaust: 'stock', Catalysts: 'bare' }).map(part => part.sku), ['bare']);
  }
});

test('The Supra and Cullinan complete exhausts exclude duplicate standalone components', () => {
  for (const [handle, rear, complete, extra] of [
    ['toyota-gr-supra-a90-ces-3-exhaust', 'LP-02TO11703002-CF-BLK', 'LP-02TO11703001-RED', '02TO11703003'],
    ['rolls-royce-cullinan-valved-exhaust', '02RR12903005', '02RR12903004', '02RR12903001'],
  ]) {
    const [build] = catalogueSystems([group(handle, rear, complete), group(extra.toLowerCase(), extra)]);
    const [layout] = build.layouts;
    const [main, add] = layout.sections;
    const pick = sku => selectedParts(layout, { [main.name]: sku, [add.name]: extra });
    assert.deepEqual(pick(rear).map(o => o.sku), [rear, extra]);
    assert.deepEqual(pick('stock').map(o => o.sku), [extra]);
    assert.deepEqual(pick(complete).map(o => o.sku), [complete]);
    assert.equal(pick(complete)[0].href, '/products/capristo-' + handle + '?variant=102');
  }
});

test('An unavailable or incomplete variant list cannot become a priced build', () => {
  const item = group('02lo12103001', 'LP-02LO12103001-CF-BLK');
  item.variants.pageInfo.hasNextPage = true;
  assert.deepEqual(catalogueSystems([item]), []);
  item.variants.pageInfo.hasNextPage = false;
  item.variants.nodes[0].availableForSale = false;
  assert.deepEqual(catalogueSystems([item]), []);
});

test('Audi, BMW and AMG configurations respect engine, production date and particulate filter', () => {
  const systems = catalogueSystems(catalogueGroups());
  const options = (model, key, index = 0) => matchingSystem(systems, model.split('-')[0], model, [key])
    .preset.sections[index].options.map(o => o.sku);
  assert.deepEqual(options('audi-r8', 'r8_4s_facelift_with_opf'), ['02AU00803033']);
  assert.deepEqual(options('audi-r8', 'r8_4s_facelift_without_opf'), ['02AU00803040']);
  assert.deepEqual(options('bmw-m8', 'f93_years_from_11_2020'), ['02BM11603024']);
  assert.deepEqual(options('bmw-m8', 'f93_years_07_2019_11_2020'), ['02BM11603012']);
  assert.deepEqual(options('mercedes-c63', 'c63_w205_without_opf', 1), ['02MB02003030']);
  assert.deepEqual(options('mercedes-c63', 'c63_w205_with_opf', 1).sort(), ['02MB02003031', '02MB02003032']);
});

test('Porsche builds separate GT3 racing references, omit included manifolds and resolve Cayenne generations', () => {
  const systems = catalogueSystems(catalogueGroups());
  const layout = (id, key) => matchingSystem(systems, 'porsche', 'porsche-' + id, [key]).preset;
  const gt3 = layout('911', '992_1_gt3');
  const racing = layout('911', '992_2_gt3');
  const mufflers = build => build.sections[0].options.filter(o => o.handle.endsWith('rear-muffler'));
  assert.equal(mufflers(gt3).length, 12);
  assert.equal(mufflers(racing).length, 6);
  assert.ok(mufflers(racing).every(o => o.sku.startsWith('LP-02PO08603014-R-')));
  const choose = sku => selectedParts(gt3, { 'Valved exhaust': sku, Manifolds: '02PO08605013' });
  assert.equal(choose(mufflers(gt3)[0].sku).length, 2);
  assert.equal(choose(gt3.sections[0].options.find(o => o.handle.endsWith('complete-exhaust')).sku).length, 1);
  assert.equal(layout('cayenne', 'e2-1_turbo-s_suv').sections[0].options[0].sku, '02PO01703001');
  assert.equal(layout('cayenne', 'e2-2_turbo-s_suv').sections[0].options[0].sku, '02PO07703001');
});

test('The GLE catalyst connection follows the muffler without silently changing the selected SKU', () => {
  const cats = group('mercedes-gle500-and-amg-gle63-s-sport-catalysts', '02MB09103004', '02MB09103003');
  cats.variants.nodes.forEach((node, i) => {
    node.selectedOptions = [{ name: 'Rear muffler', value: i ? 'CAPRISTO' : 'Factory' }];
  });
  const [gle] = catalogueSystems([group('02mb09103002', '02MB09103002'), cats]);
  const choose = (rear, catalyst) => selectedParts(gle.layouts[0], {
    'Rear muffler': rear, 'Sport catalysts': catalyst,
  }).map(part => part.sku);
  assert.deepEqual(choose('stock', '02MB09103004'), ['02MB09103004']);
  assert.deepEqual(choose('02MB09103002', '02MB09103004'), ['02MB09103002']);
  assert.deepEqual(choose('02MB09103002', '02MB09103003'), ['02MB09103002', '02MB09103003']);
});

test('G80 OPF replacement is available only with the original rear exhaust', () => {
  const m3 = matchingSystem(catalogueSystems(catalogueGroups()), 'bmw', 'bmw-m3', ['g80_m3']).preset;
  for (const { sku } of m3.sections[0].options) {
    const parts = selectedParts(m3, { 'Valved exhaust': sku, 'OPF replacement pipes': '02BM07403014' });
    assert.deepEqual(parts.map(part => part.sku), [sku]);
  }
  assert.deepEqual(selectedParts(m3, { 'Valved exhaust': 'stock', 'OPF replacement pipes': '02BM07403014' })
    .map(part => part.sku), ['02BM07403014']);
});
