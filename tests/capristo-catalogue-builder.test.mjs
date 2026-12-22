import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { catalogueSystemHandles, catalogueSystems } from '../lib/shop/capristo-catalogue-builder.ts';
import { selectedParts, versionLayout } from '../lib/shop/capristo-ferrari-builder.ts';
import { productCardPhoto } from '../lib/shop/product-card-photo.ts';

function group(key, ...skus) {
  const nodes = skus.map((sku, index) => ({
    id: 'gid://shopify/ProductVariant/' + (index + 101), sku, availableForSale: true,
    price: { currencyCode: 'AED', amount: '1000' },
    selectedOptions: [{ name: 'Title', value: 'Default Title' }],
  }));
  return { handle: 'capristo-' + key, variants: { nodes, pageInfo: { hasNextPage: false } } };
}

test('All ten additional makes have local card artwork, independent of product galleries', () => {
  const groups = [...catalogueSystemHandles].map(handle => group(handle.slice(9), 'sample'));
  const systems = catalogueSystems(groups);
  assert.equal(new Set(systems.map(s => s.model.split('-')[0])).size, 10);
  assert.equal(systems.length, 14);
  assert.equal(groups.length, 21);
  for (const { handle } of groups) {
    const photo = productCardPhoto({ handle, featuredImage: null });
    assert.ok(photo?.url && existsSync(new URL('../public' + photo.url, import.meta.url)), handle);
  }
  const [corvette] = systems.filter(s => s.model === 'chevrolet-corvette');
  assert.equal(versionLayout(corvette, ['corvette_c7_z06']).name, 'C7 Z06');
  assert.equal(versionLayout(corvette, ['corvette_c8_stingray']).sections[0].options[0].handle, 'capristo-02ch09003012');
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
