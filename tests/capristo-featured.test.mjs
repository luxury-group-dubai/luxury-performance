import test from 'node:test';
import assert from 'node:assert/strict';
import { capristoFeatured } from '../lib/shop/capristo-featured.ts';
import { configuredGroups } from '../lib/shop/capristo-product-groups.ts';

test('CAPRISTO leads with five distinct flagship systems from the catalogue', () => {
  const parts = configuredGroups.map(group => ({ ...group, title: group.handle }));
  const ordered = capristoFeatured(parts);
  assert.deepEqual(ordered.slice(0, 5).map(product => product.make),
    ['ferrari', 'lamborghini', 'porsche', 'mclaren', 'bmw']);
  assert.equal(ordered[0].handle, 'capristo-ferrari-296-complete-exhaust');
  assert.equal(ordered.length, parts.length);
  assert.deepEqual(new Set(ordered), new Set(parts));
});

test('Complete systems and valved exhausts precede components and trim without mutating the input', () => {
  const cover = { handle: 'capristo-03fe13810007', title: '3-Piece Engine Bay Cover Full Carbon for Ferrari 296' };
  const cats = { handle: 'capristo-ferrari-296-sport-catalysts', title: 'Ferrari 296 Sport Catalytic Converters' };
  const diffuser = { handle: 'capristo-03fe13810006', title: 'Carbon Rear Diffuser for Ferrari 296' };
  const kit = { handle: 'capristo-ferrari-f8-complete-exhaust', title: 'Ferrari F8 Complete Exhaust' };
  const valved = { handle: 'capristo-02fe14903010', title: 'Exhaust System with Electronic Valves' };
  const mount = { handle: 'capristo-ferrari-f430-muffler-mounting-kit', title: 'Rear Muffler Mounting Kit' };
  const input = Object.freeze([cover, mount, diffuser, cats, valved, kit]);
  assert.deepEqual(capristoFeatured(input), [kit, valved, cats, diffuser, cover, mount]);
  assert.deepEqual(capristoFeatured([]), []);
});
