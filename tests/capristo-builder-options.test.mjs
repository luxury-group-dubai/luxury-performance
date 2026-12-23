import test from 'node:test';
import assert from 'node:assert/strict';
import { builderOptions, finishName } from '../lib/shop/capristo-builder-options.ts';

function option(sku, amount, fields = {}) {
  return { sku, price: { amount, currencyCode: 'AED' },
    selectedOptions: Object.entries(fields).map(([name, value]) => ({ name, value })) };
}

test('The price beside a catalyst follows the selected heat protection and its exact SKU', () => {
  const options = ['100-cell', '250-cell'].flatMap((Catalyst, i) =>
    ['With', 'Without'].map((heat, j) => option(Catalyst + heat, j ? '20200' : i ? '26300' : '27800',
      { Catalyst, 'Heat protection': heat })));
  const { primary, details } = builderOptions({ options }, '100-cellWithout');
  assert.deepEqual(primary.map(c => c.part.sku), ['100-cellWithout', '250-cellWithout']);
  assert.equal(primary[1].part.price.amount, '20200');
  assert.equal(details[0].choices[0].part.price.amount, '27800');
});

test('Stock has no finish controls and a finish-only part keeps its selected SKU', () => {
  const options = ['Bronze', 'Silver / Grey'].map(colour => option(colour, '5000',
    { 'Tailpipe outer material': 'Carbon', 'Tailpipe insert colour': colour }));
  assert.deepEqual(builderOptions({ options }).details, []);
  const result = builderOptions({ options }, 'Silver / Grey');
  assert.equal(result.primary.length, 1);
  assert.equal(result.primary[0].part.sku, 'Silver / Grey');
  assert.deepEqual(result.details.map(d => d.finish), ['Outer material', 'Insert colour']);
  assert.equal(result.details[1].choices[0].part.sku, 'Bronze');
});

test('Corvette configured finishes split for display and retain the original compound Shopify option', () => {
  const options = ['Carbon', 'Black chrome aluminium'].flatMap(material =>
    ['Silver-grey', 'Bronze'].map(colour => option(material + colour, '30700',
      { 'Secondary catalysts': 'Retain', Tailpipes: 'Configurable', 'Tip finish': material + ' / ' + colour })));
  const { details } = builderOptions({ options }, 'CarbonBronze');
  assert.equal(details[1].choices[1].part, options[3]);
  assert.equal(details[2].choices[0].part, options[0]);
  assert.equal(options[3].selectedOptions[2].value, 'Black chrome aluminium / Bronze');
  assert.equal(finishName(details[2].choices[0].label), 'Silver / Grey');
});

test('Supra only offers inserts available for the selected package', () => {
  const options = ['Rear muffler', 'Complete'].flatMap((pkg, i) =>
    ['Black', i ? 'Red' : 'Bronze'].map(colour => option(pkg + colour, i ? '27200' : '22200',
      { 'Exhaust package': pkg, 'Tip material': 'Carbon', 'Insert colour': colour })));
  const { primary, details } = builderOptions({ options }, 'CompleteRed');
  assert.deepEqual(details[1].choices.map(c => c.label), ['Black', 'Red']);
  assert.equal(primary[0].part.sku, 'Rear mufflerBlack');
  assert.equal(primary[1].part.sku, 'CompleteRed');
});

test('Polished chrome is one finish alongside black chrome, not a tip and an insert', () => {
  const options = ['Black chrome-plated', 'Polished stainless steel / chrome'].map((finish, i) =>
    option(i ? '02MB08503004-EP' : '02MB08503004-SV', '12000', { Outlets: '4 tips', 'Tip finish': finish }));
  for (const { sku } of options) {
    const { details } = builderOptions({ options }, sku);
    assert.equal(details.length, 1);
    assert.deepEqual(details[0].choices.map(choice => choice.part), options);
  }
});
