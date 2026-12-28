import test from 'node:test';
import assert from 'node:assert/strict';
import { lineColour, orderLines, planAddition, checkoutLines, checkoutIssue, needsTiming, deliveryRequest } from '../lib/shop/order-policy.ts';

const part = {
  quantity: 1, attributes: [],
  merchandise: { id: 'gid://shopify/ProductVariant/44932185948213', requiresShipping: true,
    product: {handle:'novitec-exhaust-with-flap-stainless-812',title:'NOVITEC 812 exhaust'},
    title:'Stainless steel', sku:'F1 812 21', availableForSale:true, currentlyNotInStock:false },
};
const supplier = { ...part, attributes:[{key:'_lxp_fulfillment',value:'special_order'}] };
const service = { ...part, attributes:[{key:'_installation_for',value:'group'}],
  merchandise:{...part.merchandise, requiresShipping:false, currentlyNotInStock:true} };

test('Both stock and supplier lines retain the wheel colour for checkout and WhatsApp', () => {
  const allocation = planAddition([], part.merchandise, {tracked:true, quantity:1, policy:'continue'}, 2, false);
  const lines = orderLines(part.merchandise.id, 2, 'wheel-set', allocation, undefined, 'Satin Gold');
  assert.deepEqual(lines.map(lineColour), ['Satin Gold', 'Satin Gold']);
  assert.match(deliveryRequest([{...part, ...lines[1]}]), /Wheel colour: Satin Gold/);
  assert.equal(lineColour(orderLines(part.merchandise.id, 2, 'standard', allocation)[0]), undefined);
});

test('Acknowledged supplier orders keep the timing notice and can check out alone or with stocked items', async () => {
  for (const rows of [[supplier], [part,supplier], [supplier,service]]) {
    const checked = await checkoutLines(rows, async () => 1);
    assert.ok(checked.some(needsTiming));
    assert.equal(checkoutIssue(checked), undefined);
  }
  const backordered = {...supplier, merchandise:{...supplier.merchandise, currentlyNotInStock:true}};
  assert.equal(checkoutIssue(await checkoutLines([backordered], async () => 0)), undefined);
  assert.ok(needsTiming({...part,attributes:[{key:'Order type',value:'Special order — supplier lead time applies'}]}));
  assert.ok(needsTiming({...part,merchandise:{...part.merchandise,currentlyNotInStock:true}}));
});

test('Special orders never bypass stock checks for other units or unavailable products', async () => {
  const checked = await checkoutLines([part, supplier], async () => 0);
  assert.match(checkoutIssue(checked), /Stock changed/);
  assert.equal(checked[1].confirmTiming, undefined);
  assert.match(checkoutIssue([{...supplier, merchandise:{...supplier.merchandise,availableForSale:false}}]), /no longer available/);
  assert.equal(checkoutIssue(await checkoutLines([part, service], async () => 1)), undefined);
});

test('Verify total physical quantity by variant and fail closed when stock changes', async () => {
  assert.equal((await checkoutLines([part, service], async () => 1)).some(needsTiming),false);
  assert.equal((await checkoutLines([part, part], async () => 1)).every(needsTiming),true);
  assert.ok((await checkoutLines([part], async () => 0)).some(needsTiming));
  await assert.rejects(checkoutLines([part], async () => { throw Error('stock unavailable'); }));
});

test('Availability request retains SKU, quantity, finish, product URL and linked installation', () => {
  const text = deliveryRequest([{...supplier,quantity:2,installation:{included:true}}, service]);
  assert.equal(text.match(/F1 812 21/g).length,1);
  for (const detail of ['2 × NOVITEC 812 exhaust','Stainless steel','Installation requested','?variant=44932185948213']) assert.ok(text.includes(detail));
});
