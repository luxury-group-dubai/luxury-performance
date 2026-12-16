import assert from 'node:assert/strict';
import test from 'node:test';
import { carContours, contours } from '../app/brands/voltrix/processing-dots.ts';

test('unrelated high-contrast edges do not produce a rectangular loading mask', () => {
  const width = 40, height = 30;
  const data = new Uint8ClampedArray(width*height*4);
  for (const x of [4, 35]) for (const y of [4, 25]) data[(y*width+x)*4] = 255;
  const canvas = {getContext: () => ({drawImage() {}, getImageData: () => ({data})})};
  const old = globalThis.document;
  try {
    globalThis.document = {createElement: () => canvas};
    const field = contours(canvas, width, height);
    assert.ok(field[15*width+20] > 10);
  } finally {
    if (old === undefined) delete globalThis.document;
    else globalThis.document = old;
  }
});

test('follows the main vehicle, preserving the stepped roofline and ignoring a second car', () => {
  const width = 40, height = 30;
  const pixels = new Uint8Array(width*height);
  for (let y = 8; y < 25; y++) {
    const start = y < 15 ? 13 : 4;
    pixels.fill(255, y*width + start, y*width + 28);
    pixels.fill(255, y*width + 33, y*width + 39);
  }
  const field = carContours({pixels, width, height}, width, height);
  assert.ok(field[10*width+19] < 0);
  assert.ok(field[10*width+8] > 0);
  assert.ok(field[19*width+8] < 0);
  assert.ok(field[19*width+36] > 0);
});

test('rejects empty and full-frame predictions', () => {
  for (const value of [0, 255]) {
    assert.equal(carContours({pixels: new Uint8Array(1600).fill(value), width: 40, height: 40}, 20, 20), null);
  }
});
