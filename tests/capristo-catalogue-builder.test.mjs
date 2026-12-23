import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { catalogueSystemHandles, catalogueSystems } from '../lib/shop/capristo-catalogue-builder.ts';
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

test('Every catalogue system has local artwork, including all 20 additional Ferraris', () => {
  const groups = [...catalogueSystemHandles].map(handle => group(handle.slice(9), 'sample'));
  const systems = catalogueSystems(groups);
  assert.equal(new Set(systems.map(s => s.model.split('-')[0])).size, 11);
  assert.equal(systems.filter(s => s.model.startsWith('ferrari-')).length, 20);
  assert.equal(systems.length, 34);
  assert.equal(groups.length, 56);
  for (const { handle } of groups) {
    const photo = productCardPhoto({ handle, featuredImage: null });
    assert.ok(photo?.url && existsSync(new URL('../public' + photo.url, import.meta.url)), handle);
  }
  const [corvette] = systems.filter(s => s.model === 'chevrolet-corvette');
  assert.equal(versionLayout(corvette, ['corvette_c7_z06']).name, 'C7 Z06');
  assert.equal(versionLayout(corvette, ['corvette_c8_stingray']).sections[0].options[0].handle, 'capristo-02ch09003012');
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
