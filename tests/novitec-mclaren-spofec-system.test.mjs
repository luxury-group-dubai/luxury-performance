import test from 'node:test';
import assert from 'node:assert/strict';
import { mcLarenSpofecSystem, resolveMcLarenSpofecParts, validMcLarenSpofecBuild } from '../lib/shop/novitec-mclaren-spofec-system.ts';
import { systemRequest, systemVariant } from '../lib/shop/capristo-system.ts';

function fixture(make, route) {
  const system = mcLarenSpofecSystem(make, route);
  const products = new Map();
  for (const [i, item] of system.options.entries()) {
    const { handle, sku } = item;
    if (!products.has(handle)) products.set(handle, { handle, variants: { pageInfo: { hasNextPage: false }, nodes: [] } });
    products.get(handle).variants.nodes.push({ sku, id: 'gid://shopify/ProductVariant/' + (i + 1),
      availableForSale: true, price: { amount: '77.50', currencyCode: 'AED' } });
  }
  const parts = resolveMcLarenSpofecParts(system, [...products.values()]);
  const request = (...articles) => systemRequest('NOVITEC ' + system.model,
    articles.map(article => parts.find(p => p.article === article)), ['Catalysts']);
  return { system, products, parts, request };
}

test('McLaren exhaust programmes use the same SKUs across compatible roofs and retain the version in review', () => {
  for (const slug of ['750s','765lt','720s','600lt','570s','artura','gt','senna']) {
    const { system, parts } = fixture('McLaren', slug);
    assert.equal(parts.length, system.options.length);
    for (const roof of ['coupe','spider']) {
      if (['gt','senna'].includes(slug)) {
        assert.equal(mcLarenSpofecSystem('McLaren', slug + '/' + roof), undefined);
        continue;
      }
      const variant = fixture('McLaren', slug + '/' + roof);
      assert.deepEqual(variant.parts, parts);
      assert.ok(variant.system.model.endsWith(roof === 'coupe' ? ' Coupé' : ' Spider'));
    }
  }
});

test('750S RACE locks the tailpipes and allows one catalyst choice, inlets and TECTRONIC', () => {
  const { request, products, system } = fixture('McLaren', '750s/spider');
  const valid = request('75075','75046','75065','75070','75080');
  assert.ok(validMcLarenSpofecBuild(valid));
  for (const line of valid.parts) assert.ok(systemVariant(products.get(line.handle), line));
  assert.ok(!validMcLarenSpofecBuild(request('75020')));
  assert.ok(validMcLarenSpofecBuild(request('75040')));
  assert.ok(!validMcLarenSpofecBuild(request('75020','75045','75060','75050')));
  assert.ok(!validMcLarenSpofecBuild(request('75020','75040','75080')));
  assert.ok(!validMcLarenSpofecBuild({ ...valid, configuration: 'NOVITEC McLaren 765LT' }));
  const noTips = [...products.values()].filter(p => !p.handle.includes('tailpipes'));
  assert.ok(!resolveMcLarenSpofecParts(system, noTips).some(p => p.group === 'rear'));
});

test('Artura pricing uses the standalone electronics SKU without the RACE exhaust', () => {
  const { request } = fixture('McLaren','artura');
  assert.ok(validMcLarenSpofecBuild(request('20015','20099')));
  assert.ok(validMcLarenSpofecBuild(request('20010','20043','20015','20080')));
  assert.ok(!validMcLarenSpofecBuild(request('20015','20080')));
  assert.ok(!validMcLarenSpofecBuild(request('20010','20035','20099')));
});

test('SPOFEC controllers require a matching valved exhaust and only the newer Ghost has a system', () => {
  for (const route of ['ghost','ghost/series_ii','ghost/original','dawn','spectre','phantom','wraith']) {
    assert.equal(mcLarenSpofecSystem('Rolls-Royce', route), undefined);
  }
  for (const route of ['ghost/ii','ghost/ii_series_ii']) {
    const { request } = fixture('Rolls-Royce', route);
    assert.ok(validMcLarenSpofecBuild(request('111141','111142')));
    assert.ok(validMcLarenSpofecBuild(request('111143','111142')));
    assert.ok(!validMcLarenSpofecBuild(request('111145','111142')));
    assert.ok(!validMcLarenSpofecBuild(request('111141','111143')));
  }
  for (const route of ['cullinan','cullinan/series_i','cullinan/series_ii']) {
    const { request } = fixture('Rolls-Royce', route);
    assert.ok(validMcLarenSpofecBuild(request('133310','133320')));
    assert.ok(!validMcLarenSpofecBuild(request('133311','133320')));
    assert.ok(!validMcLarenSpofecBuild(request('133320')));
    assert.equal(request('133320').parts[0].sku, 'R1-333-20');
  }
});

test('every supported option has a local transparent preview asset', async () => {
  const { mcLarenSpofecPhoto } = await import('../components/partners/novitec-photos.ts');
  const { readFileSync } = await import('node:fs');
  const photos = new Set();
  for (const route of ['750s','720s','765lt','gt','senna','artura','570s','600lt','cullinan','ghost/ii']) {
    const make = route === 'cullinan' || route === 'ghost/ii' ? 'Rolls-Royce' : 'McLaren';
    const { parts } = fixture(make, route);
    for (const part of parts) photos.add(mcLarenSpofecPhoto(part).src);
  }
  for (const src of photos) {
    const webp = readFileSync(new URL('../public' + src, import.meta.url));
    assert.equal(webp.toString('ascii', 8, 12), 'WEBP', src);
    assert.ok(webp.includes('ALPH') || webp.includes('VP8L'), src);
  }
});
