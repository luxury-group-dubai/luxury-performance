import assert from 'node:assert/strict';
import test from 'node:test';
import { clearStoredPhoto, rememberPhoto, storedPhoto } from '../app/brands/voltrix/photo-session.ts';

function tab(t) {
  const items = new Map();
  const sessionStorage = {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key),
  };
  class FileReader {
    async readAsDataURL(blob) {
      this.result = 'data:image/jpeg;base64,' + Buffer.from(await blob.arrayBuffer()).toString('base64');
      this.onload();
    }
  }
  for (const [name, value] of Object.entries({sessionStorage, FileReader})) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous);
      else delete globalThis[name];
    });
  }
  return sessionStorage;
}

test('the upload and wrap survive refresh separately and clear together', async t => {
  const storage = tab(t);
  const { signal } = new AbortController();
  assert.equal(storedPhoto(), null);
  await rememberPhoto(new Blob(['reference']), signal);
  assert.equal(storedPhoto().colour, null);
  await rememberPhoto(new Blob(['generated']), signal, 'green');
  const restored = storedPhoto();
  assert.equal(restored.colour, 'green');
  assert.equal(await restored.blob.text(), 'generated');
  assert.equal(await restored.reference.text(),'reference');
  assert.ok(storage.getItem('voltrix.original.v1'));
  await rememberPhoto(new Blob(['second']), signal);
  assert.equal(await storedPhoto().blob.text(), 'second');
  assert.equal(storedPhoto().colour, null);
  clearStoredPhoto();
  assert.equal(storedPhoto(), null);
});

test('interrupted or over-quota preparation leaves the original available for manual retry', async t => {
  const storage = tab(t);
  const original = new Blob(['car']);
  const controller = new AbortController();
  await rememberPhoto(original, controller.signal);
  const saving = rememberPhoto(new Blob(['paint']), controller.signal, 'green');
  controller.abort();
  assert.equal(await saving, false);
  const set = storage.setItem;
  storage.setItem = (key,value) => { if (key === 'voltrix.original.v1') return set(key,value); throw new DOMException('Storage full', 'QuotaExceededError'); };
  assert.equal(await rememberPhoto(new Blob(['paint']), new AbortController().signal, 'green'), false);
  assert.equal(await storedPhoto().blob.text(), 'car');
  assert.equal(storedPhoto().colour, null);
});

test('old previews can attach a comparison locally without changing the generated frame', async t => {
  tab(t);
  const { signal } = new AbortController();
  await rememberPhoto(new Blob(['wrap']), signal, 'magenta');
  assert.equal(storedPhoto().reference, undefined);
  await rememberPhoto(new Blob(['before']), signal, 'comparison');
  assert.equal(await storedPhoto().reference.text(), 'before');
  assert.equal(await storedPhoto().blob.text(), 'wrap');
  clearStoredPhoto();
  assert.equal(await rememberPhoto(new Blob(['before']), signal, 'comparison'), false);
  assert.equal(storedPhoto(), null);
});

test('when only one photo fits, keep the generated preview without exposing it as an original', async t => {
  const storage = tab(t);
  const { signal } = new AbortController();
  await rememberPhoto(new Blob(['before']), signal);
  const set = storage.setItem;
  storage.setItem = (key,value) => {
    if (storage.getItem('voltrix.original.v1')) throw new DOMException('Storage full','QuotaExceededError');
    set(key,value);
  };
  assert.equal(await rememberPhoto(new Blob(['after']), signal, 'green'), false);
  assert.equal(storedPhoto().reference, undefined);
  assert.equal(await storedPhoto().blob.text(), 'after');
});

test('one dual frame restores the wrap and trim without a second image', async t => {
  const storage = tab(t);
  const {signal} = new AbortController();
  await rememberPhoto(new Blob(['car']),signal);
  await rememberPhoto(new Blob(['dual frame']),signal,'dual');
  const saved = storedPhoto();
  assert.equal(saved.colour,'dual');
  assert.equal(await saved.blob.text(),'dual frame');
  assert.equal(await saved.reference.text(),'car');
  assert.equal(saved.stealth,undefined);
  assert.equal(storage.getItem('voltrix.stealth.v1'),null);
  await rememberPhoto(new Blob(['next']),signal);
  assert.equal(storedPhoto().colour,null);
});

test('existing pairs are still readable and a new wrap retires the old Stealth frame', async t => {
  const storage = tab(t);
  const {signal} = new AbortController();
  await rememberPhoto(new Blob(['car']),signal);
  await rememberPhoto(new Blob(['standard']),signal,'green');
  storage.setItem('voltrix.stealth.v1',btoa('night'));
  assert.equal(await storedPhoto().stealth.text(),'night');
  await rememberPhoto(new Blob(['replacement']),signal,'dual');
  assert.equal(storage.getItem('voltrix.stealth.v1'),null);
  clearStoredPhoto();
  assert.equal(storedPhoto(),null);
});
