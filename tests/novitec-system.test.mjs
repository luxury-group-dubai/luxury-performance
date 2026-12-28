import test from 'node:test';
import assert from 'node:assert/strict';
import { exhaustOptions, exhaustRange, validNovitecSystem } from '../lib/shop/novitec-system.ts';
import { systemRequest, systemEnquiry, systemVariant, validSystem } from '../lib/shop/capristo-system.ts';

const products = exhaustRange.map(({handle, skus}) => ({
  handle, variants: {pageInfo: {hasNextPage:false}, nodes: skus.map((sku, i) => ({
    sku, title: 'Material ' + i, selectedOptions: [{ name:'Material', value:String(i) }],
    id:'gid://shopify/ProductVariant/' + sku.slice(-2), availableForSale:true,
    price:{amount:String(100 + i), currencyCode:'AED'}
  })).reverse()}
}));
const options = products.flatMap(exhaustOptions);
const part = suffix => options.find(p => p.sku.endsWith(String(suffix)));
const build = (...numbers) => systemRequest('NOVITEC Ferrari 12Cilindri Coupé', numbers.map(part), []);

test('Both bodies resolve live variants by SKU and carry the selected finish, price and link into review', () => {
  assert.equal(options.length, 18);
  const selected = [30,18,15,88,90].map(part);
  const request = systemRequest('NOVITEC Ferrari 12Cilindri Spider', selected, []);
  assert.ok(validNovitecSystem(request));
  assert.ok(!validSystem(request));
  for (const entry of request.parts) {
    const p = products.find(product => product.handle === entry.handle);
    assert.equal(systemVariant(p, entry).sku, entry.sku);
    assert.equal(systemVariant(p, {...entry, fils:entry.fils+1}), undefined);
    assert.equal(systemVariant(p, {...entry, variantId:'999'}), undefined);
  }
  const enquiry = systemEnquiry(request.configuration, selected, 'NOVITEC');
  assert.match(enquiry, /12Cilindri Spider/);
  assert.match(enquiry, /Material: 2/);
  assert.match(enquiry, /variant=30/);
  assert.doesNotMatch(enquiry, /CAPRISTO/);
});

test('Factory tips and NOVITEC tips cannot be mixed or omitted', () => {
  for (const sku of [70,71,72]) {
    assert.ok(validNovitecSystem(build(sku)));
    assert.ok(!validNovitecSystem(build(sku,17)));
  }
  for (const sku of [10,20,30,11,21,31]) {
    assert.ok(!validNovitecSystem(build(sku)));
    assert.ok(validNovitecSystem(build(sku,18)));
  }
  assert.ok(!validNovitecSystem(build(17)));
});

test('Block mismatched electronics, duplicates, wrong products and malformed lines before cart writes', () => {
  for (const skus of [[],[90],[88,15],[70,88],[70,16,80],[80,88,15,70],[70,71],[16,35]]) {
    assert.ok(!validNovitecSystem(build(...skus)));
  }
  assert.ok(validNovitecSystem(build(35,80)));
  assert.ok(validNovitecSystem(build(71,35,88)));
  const request = build(70);
  for (const change of [{variantId:null},{sku:'F1 012 10'},{fils:-1},{handle:'capristo-123'}]) {
    assert.ok(!validNovitecSystem({...request, parts:[{...request.parts[0],...change}]}));
  }
  assert.ok(!validNovitecSystem({...request, parts:[null]}));
  assert.ok(!validNovitecSystem({...request, configuration:'NOVITEC Ferrari 296'}));
});
