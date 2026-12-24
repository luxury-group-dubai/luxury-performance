import test from 'node:test';
import assert from 'node:assert/strict';
import { retiredCapristo, capristoRedirect, currentCapristoPart, capristoCartUpdates } from '../lib/shop/capristo-retired.ts';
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
