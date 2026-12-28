import test from 'node:test';
import assert from 'node:assert/strict';
import { exhaustOptions, exhaustRange, tailpipeOffer, validNovitecSystem } from '../lib/shop/novitec-system.ts';
import { partsTotal, systemRequest, systemEnquiry, systemVariant, validSystem } from '../lib/shop/capristo-system.ts';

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

test('The shared 12Cilindri build accepts the model alone and rejects unknown versions', () => {
  assert.ok(validNovitecSystem(systemRequest('NOVITEC Ferrari 12Cilindri', [part('70')], [])));
  assert.ok(!validNovitecSystem(systemRequest('NOVITEC Ferrari 12Cilindri Other', [part('70')], [])));
});

test('Both bodies resolve live variants by SKU and carry the selected finish, price and link into review', () => {
  assert.equal(options.length, 15);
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
  assert.match(enquiry, /Finish: 999 Gold Plated/);
  assert.doesNotMatch(enquiry, /Inconel/);
  assert.match(enquiry, /variant=30/);
  assert.doesNotMatch(enquiry, /CAPRISTO/);
});

test('2027 12Cilindri finishes follow the price list even with older Shopify titles', () => {
  for (const [suffix, base] of [[20,10],[21,11],[71,70]]) {
    const product = products.find(p => p.handle === part(base).handle);
    const sku = 'F1 012 ' + suffix;
    const legacy = { ...product.variants.nodes[0], sku, title: 'Inconel' };
    const rears = exhaustOptions({ ...product, variants: { ...product.variants, nodes: [legacy, ...product.variants.nodes] } });
    assert.deepEqual(rears.map(p => p.detail), ['Stainless steel', '999 Gold Plated']);
    const request = base === 70 ? build(base) : build(base,17);
    request.parts[0].sku = sku;
    assert.ok(!validNovitecSystem(request));
  }
  assert.equal(part(17).detail, 'Black');
  assert.equal(part(15).detail, 'Heat protected');
  assert.equal(part(16).detail, 'Stainless steel');
  for (const suffix of [18,35,36]) assert.equal(part(suffix).detail, '999 Gold Plated');
});

test('12Cilindri tailpipe upgrade retains each material and shows the net change in total', () => {
  const priced = (sku, amount) => ({ ...part(sku), price: { amount: String(amount), currencyCode: 'AED' } });
  const rears = [priced(70,39900), priced(72,64900),
    priced(11,37900), priced(31,60900)];
  for (const pair of [priced(17,15900), priced(18,20900)]) {
    for (const [index, factory] of rears.slice(0,2).entries()) {
      const novitec = rears[index + 2];
      const off = tailpipeOffer(rears, factory, pair);
      const on = tailpipeOffer(rears, novitec, pair);
      assert.equal(off.alternate, novitec);
      assert.equal(on.alternate, factory);
      assert.deepEqual(off.extra, on.extra);
      assert.equal(on.base, factory.price);
      assert.equal(Number(off.extra.amount), Number(pair.price.amount) - (index === 1 ? 4000 : 2000));
      assert.equal(Number(on.base.amount) + Number(on.extra.amount), Number(partsTotal([novitec,pair]).amount));
    }
  }
});

test('RACE requires the full pair and a missing rear material cannot trigger a material swap', () => {
  for (const rear of [part(10), part(30), part(31)]) {
    for (const pair of [part(17), part(18)]) {
      const available = rear.code === '10' ? options : options.filter(p => p !== part(72));
      const offer = tailpipeOffer(available, rear, pair);
      assert.equal(offer.alternate, undefined);
      assert.equal(offer.base, rear.price);
      assert.equal(offer.extra, pair.price);
    }
  }
});

test('Factory tips and NOVITEC tips cannot be mixed or omitted', () => {
  for (const sku of [70,72]) {
    assert.ok(validNovitecSystem(build(sku)));
    assert.ok(!validNovitecSystem(build(sku,17)));
  }
  for (const sku of [10,30,11,31]) {
    assert.ok(!validNovitecSystem(build(sku)));
    assert.ok(validNovitecSystem(build(sku,18)));
  }
  assert.ok(!validNovitecSystem(build(17)));
});

test('Block mismatched electronics, duplicates, wrong products and malformed lines before cart writes', () => {
  for (const skus of [[],[90],[88,15],[70,88],[70,16,80],[70,16,88],[16,15,88],[70,72],[16,36],[15,35],[70,15,88,88],[15,80,80]]) {
    assert.ok(!validNovitecSystem(build(...skus)));
  }
  assert.ok(validNovitecSystem(build(35,80)));
  assert.ok(validNovitecSystem(build(72,35,88)));
  const request = build(70);
  for (const change of [{variantId:null},{sku:'F1 012 10'},{fils:-1},{handle:'capristo-123'}]) {
    assert.ok(!validNovitecSystem({...request, parts:[{...request.parts[0],...change}]}));
  }
  assert.ok(!validNovitecSystem({...request, parts:[null]}));
  assert.ok(!validNovitecSystem({...request, configuration:'NOVITEC Ferrari 296'}));
});

test('12Cilindri Coupé and Spider can combine both upgrades and both modules in a seven-part system', () => {
  for (const version of ['Coupé', 'Spider']) {
    for (const pipe of [16,36]) for (const cats of [15,35]) {
      const selected = [30,18,pipe,cats,80,88,90].map(part);
      const request = systemRequest('NOVITEC Ferrari 12Cilindri ' + version, selected, []);
      assert.ok(validNovitecSystem(request));
      assert.ok(validNovitecSystem({ ...request, parts: request.parts.toReversed() }));
      const enquiry = systemEnquiry(request.configuration, selected, 'NOVITEC');
      for (const line of request.parts) {
        assert.ok(enquiry.includes('SKU: ' + line.sku));
        assert.equal(systemVariant(products.find(p => p.handle === line.handle), line).sku, line.sku);
      }
      assert.equal(Number(partsTotal(selected).amount) * 100, request.parts.reduce((sum, p) => sum + p.fils, 0));
    }
  }
  for (const numbers of [[16,35], [70,15,88,80], [16,15,80], [70,16,15,88], [70,16,15,80]]) {
    assert.ok(validNovitecSystem(build(...numbers)));
  }
});
