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
