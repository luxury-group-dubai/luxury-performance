import test from 'node:test';
import assert from 'node:assert/strict';
import { retiredCapristo, legacyCapristo, capristoRedirect, currentCapristoPart, capristoCartUpdates } from '../lib/shop/capristo-retired.ts';
import { capristoSourceHandles, configuredGroups } from '../lib/shop/capristo-product-groups.ts';

test('Every retired listing and original variant goes directly to its final published group', () => {
  const ids = new Set();
  assert.equal(Object.keys(retiredCapristo).length, 419);
  for (const [old, [handle, variants]] of Object.entries(retiredCapristo)) {
    const group = configuredGroups.find(g => g.handle === handle);
    assert.ok(group && capristoSourceHandles(group).includes(old), old);
    assert.ok(!retiredCapristo[handle]);
    const path = '/products/' + old;
    const target = '/products/' + handle + '?variant=';
    assert.equal(capristoRedirect(path, new URLSearchParams()), target + Object.values(variants)[0]);
    for (const [id, value] of Object.entries(variants)) {
      ids.add(id);
      assert.match(value, /^\d+$/);
      const params = new URLSearchParams({variant:id, fit:'coupe', utm_source:'bookmark'});
      assert.equal(capristoRedirect(path, params), target + value + '&fit=coupe&utm_source=bookmark');
      assert.deepEqual(currentCapristoPart(old, id), {handle, variantId:value});
    }
  }
  assert.equal(ids.size, 888);
  assert.equal(capristoRedirect('/products/other', new URLSearchParams()), null);
});

test('November listings skip intermediate archives and select the exact live SKU', () => {
  assert.equal(Object.keys(legacyCapristo).length, 10);
  for (const [old, [handle, variants]] of Object.entries(legacyCapristo)) {
    assert.ok(!retiredCapristo[old] && !retiredCapristo[handle] && !legacyCapristo[handle]);
    const [[from, to]] = Object.entries(variants);
    const path = '/products/' + old;
    const target = '/products/' + handle + '?variant=' + to;
    assert.equal(capristoRedirect(path, new URLSearchParams()), target);
    assert.equal(capristoRedirect(path + '/', new URLSearchParams({ variant: from })), target);
    assert.deepEqual(currentCapristoPart(old, from), { handle, variantId: to });
    assert.equal(currentCapristoPart(old, 'unknown'), null);
  }
  assert.equal(capristoRedirect('/products/capristo-02fe00403026', new URLSearchParams()),
    '/products/capristo-ferrari-458-sport-catalysts?variant=68592340303925');
});

test('The draft F355 catalyst only links to the model catalogue and cannot be ordered', () => {
  const old = 'capristo-02fe03003011';
  const params = new URLSearchParams('variant=67957323006005&utm_source=bookmark&make=audi');
  assert.equal(capristoRedirect('/products/' + old, params),
    '/brands/capristo?make=ferrari&model=ferrari-355&utm_source=bookmark');
  assert.equal(currentCapristoPart(old, '67957323006005'), null);
});

test('Preserve the selected finish, quantities and system attributes without guessing a cart variant', () => {
  const handle = 'capristo-03fe12310009';
  const prefix = 'gid://shopify/ProductVariant/';
  const attributes = [{key:'_lxp_system',value:'Ferrari F8 Spider'}];
  const line = {id:'line',quantity:2,attributes,merchandise:{product:{handle},id:prefix+'67957330640949'}};
  const other = { ...line, merchandise: {product:{handle:'other'},id:prefix+'67957330640949'} };
  assert.deepEqual(capristoCartUpdates([line,other]), [{id:'line',quantity:2,attributes,merchandiseId:prefix+'68592339583029'}]);
  assert.equal(currentCapristoPart(handle, prefix+'99999'), null);
  assert.equal(currentCapristoPart(handle, 'constructor'), null);
  assert.deepEqual(currentCapristoPart('capristo-02fe14903004', null), {handle:'capristo-ferrari-12cilindri-midpipes',variantId:null});
});
