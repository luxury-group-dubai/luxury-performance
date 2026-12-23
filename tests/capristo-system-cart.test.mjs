import test from 'node:test';
import assert from 'node:assert/strict';
import { capristoSystemParts, systemSelection, systemRequest, systemEnquiry, validSystem, systemVariant } from '../lib/shop/capristo-system.ts';
import { planAddition, orderLines, deliveryRequest, needsTiming } from '../lib/shop/order-policy.ts';

const variant = { id: 'gid://shopify/ProductVariant/123', sku: 'LP-02FE14903010-SLV',
  availableForSale: true, requiresShipping: true, price: { amount: '32400.0', currencyCode: 'AED' },
  selectedOptions: [{ name: 'Tailpipe insert colour', value: 'Silver' }] };
const rear = { handle: 'capristo-02fe14903010', variants: { nodes: [variant], pageInfo: { hasNextPage: false } } };
const mid = { handle: 'capristo-02fe14903004', priceRange: { minVariantPrice: { amount: '7500', currencyCode: 'AED' } }, featuredImage: { url: '/cross.webp' } };
const parts = capristoSystemParts([mid, { ...mid, handle: 'capristo-02fe14903005' }], [rear]);
const { selected } = systemSelection(parts, true, 'cross');
const request = systemRequest('Ferrari 12Cilindri', selected, ['Downpipes']);

test('The system request and WhatsApp draft carry the insert, exact SKU, prices and original sections', () => {
  assert.ok(validSystem(request));
  assert.deepEqual(request.parts.map(p => p.variantId), ['123', null]);
  const text = systemEnquiry(request.configuration, selected);
  for (const value of ['Ferrari 12Cilindri', 'Keeping stock: Downpipes', 'Tailpipe insert colour: Silver',
    'LP-02FE14903010-SLV', '02FE14903004', 'capristo-02fe14903010?variant=123', 'AED 32,400', 'AED 39,900', 'excluding installation']) {
    assert.ok(text.includes(value), value);
  }
  assert.equal(request.parts.length, 2);
});

test('Reject empty, duplicate, unrelated, mismatched, stale or ambiguous selections', () => {
  const [part] = request.parts;
  for (const items of [[], [part, part], [{ ...part, handle: 'other' }], [null]]) {
    assert.equal(validSystem({ ...request, parts: items }), false);
  }
  assert.equal(systemVariant(rear, part), variant);
  assert.equal(systemVariant(rear, { ...part, variantId: null }), variant);
  for (const change of [{ variantId: '124' }, { sku: 'other' }, { fils: 1 }])
    assert.equal(systemVariant(rear, { ...part, ...change }), undefined);
  const ambiguous = { ...rear, variants: { ...rear.variants, nodes: [variant, variant] } };
  assert.equal(systemVariant(ambiguous, { ...part, variantId: null }), undefined);
});

test('Stock already allocated to the cart triggers a supplier notice and preserves timing and system context', () => {
  const stock = { tracked: true, quantity: 1, policy: 'continue' };
  const cart = [{ quantity: 1, merchandise: variant, attributes: [] }];
  const allocation = planAddition(cart, variant, stock, 1, false);
  assert.ok(allocation.needsNotice);
  assert.ok(planAddition(cart, variant, { ...stock, policy: 'deny' }, 1, false).exceedsStock);
  assert.equal(planAddition([], variant, stock, 1, false).needsNotice, false);
  const [line] = orderLines(variant.id, 1, 'group', allocation, request.configuration);
  const item = { ...line, merchandise: { ...variant, product: { handle: rear.handle, title: 'Rear exhaust' } } };
  assert.ok(needsTiming(item));
  assert.ok(deliveryRequest([item]).includes(request.configuration));
  const split = orderLines(variant.id, 3, 'id', planAddition([], variant, stock, 3, false));
  assert.deepEqual(split.map(row => row.quantity), [1, 2]);
});

test('Supplier-only products and system parts add directly and retain the lead-time warning', () => {
  for (const stock of [
    { tracked: true, quantity: 0, policy: 'continue' },
    { tracked: true, quantity: -1, policy: 'continue' },
    { tracked: false, quantity: 10, policy: 'continue' },
  ]) {
    for (const configuration of [undefined, request.configuration]) {
      const allocation = planAddition([], variant, stock, 1, false);
      assert.equal(allocation.needsNotice, false);
      assert.equal(allocation.exceedsStock, false);
      const added = orderLines(variant.id, 1, 'group', allocation, configuration);
      assert.equal(added.length, 1);
      const [line] = added;
      assert.equal(line.quantity, 1);
      assert.ok(needsTiming({ ...line, merchandise: variant }));
      assert.equal(line.attributes.find(a => a.key === '_lxp_system')?.value, configuration);
      assert.equal(line.attributes.find(a => a.key === 'Order type')?.value, 'Special order — supplier lead time applies');
      assert.equal(planAddition([{ ...line, merchandise: variant }], variant, stock, 1, false).needsNotice, false);
    }
  }
});

test('Only the excess over positive stock needs confirmation, with stock-only limits still enforced', () => {
  const stock = { tracked: true, quantity: 3, policy: 'continue' };
  const cart = [{ quantity: 2, merchandise: variant, attributes: [] }];
  assert.equal(planAddition(cart, variant, stock, 1, false).needsNotice, false);
  const mixed = planAddition(cart, variant, stock, 3, false);
  assert.ok(mixed.needsNotice);
  assert.deepEqual(mixed.plan, { stock: 3, inCart: 2, stocked: 1, special: 2 });
  const lines = orderLines(variant.id, 3, 'group', mixed);
  assert.deepEqual(lines.map(line => [line.quantity, needsTiming({ ...line, merchandise: { ...variant, currentlyNotInStock: false } })]),
    [[1, false], [2, true]]);
  for (const allocation of [planAddition(cart, variant, stock, 3, true),
    planAddition(cart, variant, { ...stock, policy: 'deny' }, 3, false)]) {
    assert.ok(allocation.exceedsStock);
    assert.equal(allocation.needsNotice, false);
  }
});
