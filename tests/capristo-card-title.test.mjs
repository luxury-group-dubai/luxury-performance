import test from 'node:test';
import assert from 'node:assert/strict';
import { capristoCardTitle as title } from '../lib/shop/capristo-card-title.ts';

test('only removes selected vehicle context on CAPRISTO cards', () => {
  const name = 'Ferrari 296 Complete Exhaust System';
  assert.equal(title(name), name);
  assert.equal(title(name, 'Ferrari'), '296 Complete Exhaust System');
  assert.equal(title(name, 'Ferrari', '296'), 'Complete Exhaust System');
  assert.equal(title('Carbon Rear Spoiler for Ferrari 296', 'Ferrari'), 'Carbon Rear Spoiler for 296');
  assert.equal(title('GPF Replacement Pipes with Electric Flaps for Ferrari 296', 'Ferrari', '296'), 'Valved GPF Replacement Pipes');
  assert.equal(title('Ferrari 12Cilindri Midpipes', 'Ferrari', '12cilindri'), 'Midpipes');
  assert.equal(title('Universal Remote Control', 'Universal'), 'Universal Remote Control');
});

test('preserves shared fitment, trim and installation constraints', () => {
  assert.equal(title('BMW M3 and M4 G8X Valved Exhaust', 'BMW', 'M3'), 'M3 and M4 G8X Valved Exhaust');
  assert.equal(title('Lamborghini Huracan EVO Rear Muffler', 'Lamborghini', 'Huracán'), 'EVO Rear Muffler');
  assert.equal(title('Exhaust for Porsche 911 992 GT3', 'Porsche', '911'), 'Exhaust for 992 GT3');
  assert.equal(title('Pipes for Mercedes-AMG C63 (for OEM exhaust system)', 'Mercedes-Benz', 'C63'), 'Pipes (for OEM exhaust system)');
  assert.equal(title('Exhaust for Ferrari 308 (for Carburettor Vehicles)', 'Ferrari', '308'), 'Exhaust (for Carburettor Vehicles)');
  assert.equal(title('Tips for OEM exhaust', 'Ferrari', '296'), 'Tips for OEM exhaust');
  assert.equal(title('Tailpipes for Ferrari 430 (for OEM system)', 'Ferrari', 'F430'), 'Tailpipes (for OEM system)');
  assert.equal(title('Exhaust Valve Kit (for Ferrari 355)', 'Ferrari', '355'), 'Exhaust Valve Kit');
  const restriction = 'Exhaust System - Not Approved for Mercedes SL500';
  assert.equal(title(restriction, 'Mercedes-Benz', 'SL500'), restriction);
});
