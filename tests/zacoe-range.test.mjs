import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(resolve(root, 'lib/shop/zacoe-range.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const mod = { exports: {} };
new Function('module', 'exports', compiled)(mod, mod.exports);
const { zacoeKits, zacoeSelection, filterZacoeKits, zacoeEnquiryHref, zacoeKitImage } = mod.exports;

test('all seven supplied programmes have unique IDs and two actual supplier images', () => {
  assert.equal(zacoeKits.length, 7);
  assert.equal(new Set(zacoeKits.map(kit => kit.id)).size, 7);
  assert.equal(new Set(zacoeKits.map(kit => kit.handle)).size, 7);
  assert.equal(new Set(zacoeKits.map(kit => kit.make)).size, 4);
  for (const kit of zacoeKits) {
    assert.ok(kit.handle.startsWith('zacoe-' + kit.make + '-'));
    assert.ok(kit.components.length > 0);
    for (const angle of ['front','rear']) {
      assert.ok(existsSync(resolve(root, 'public' + zacoeKitImage(kit.id, angle))));
    }
  }
});

test('old finder URLs resolve to the vehicle page and keep only applicable programme choices', () => {
  const {zacoePickerRedirect}=mod.exports;
  assert.equal(zacoePickerRedirect({make:'ferrari',model:'ferrari-sf90',version:'softkit'}),'/brands/zacoe/ferrari/sf90');
  assert.equal(zacoePickerRedirect({make:'bmw',model:'bmw-m2',upgrade:'aero'}),'/brands/zacoe/bmw/m2-g87');
  assert.equal(zacoePickerRedirect({model:'lamborghini-temerario',kit:'widebody',sort:'newest'},'lamborghini'),
    '/brands/zacoe/lamborghini/temerario?sort=newest&version=widebody');
  assert.equal(zacoePickerRedirect({make:'ferrari'}),'/brands/zacoe/ferrari');
  assert.equal(zacoePickerRedirect({},'ferrari'),undefined);
  assert.equal(zacoePickerRedirect({make:'unknown'}),undefined);
});

test('vehicle finder keeps Temerario widebody and soft kit distinct', () => {
  const selection = zacoeSelection('lamborghini','temerario','');
  assert.deepEqual(filterZacoeKits(selection).map(kit => kit.id), ['temerario-softkit','temerario-widebody']);
  assert.deepEqual(filterZacoeKits(zacoeSelection('lamborghini','temerario','widebody')).map(kit => kit.id), ['temerario-widebody']);
  assert.deepEqual(filterZacoeKits(zacoeSelection('ferrari','sf90','widebody')).map(kit => kit.id), ['sf90-softkit']);
  assert.equal(filterZacoeKits(zacoeSelection('no-such-make','unknown','')).length, 7);
});

test('enquiry preserves the exact BMW material and front scoop choice and does not imply checkout', () => {
  const bmw = zacoeKits.find(kit => kit.id === 'bmw-g87-widebody');
  assert.equal(bmw.options.length, 4);
  for (const configuration of bmw.options) {
    const url = new URL(zacoeEnquiryHref(bmw, configuration), 'https://example.test');
    assert.equal(url.pathname, '/contact');
    assert.equal(url.searchParams.get('vehicle'), 'BMW M2 G87');
    assert.equal(url.searchParams.get('interest'), 'Body Kits & Aero');
    assert.ok(url.searchParams.get('programme').endsWith(configuration));
    assert.ok(url.searchParams.get('programme').length <= 100);
  }
  assert.doesNotMatch(source,/US\$|AED\s*\d/);
});

test('dedicated make and model directories cover exactly the six supplied models with verified gallery images', () => {
  const { zacoeModels, zacoeMakes, zacoeBrandPath, zacoeModel, zacoeKitGallery } = mod.exports;
  assert.equal(zacoeMakes.length, 4);
  assert.equal(zacoeModels.length, 6);
  assert.equal(zacoeBrandPath('ferrari','296'), '/brands/zacoe/ferrari/296-gtb');
  assert.equal(zacoeBrandPath('bmw','m2'), '/brands/zacoe/bmw/m2-g87');
  assert.equal(zacoeBrandPath('lamborghini','lamborghini-temerario'), '/brands/zacoe/lamborghini/temerario');
  assert.equal(zacoeModel('bmw', 'sf90'), undefined);
  assert.equal(zacoeBrandPath('porsche','911'), '/brands/zacoe');
  for (const model of zacoeModels) {
    assert.equal(zacoeModel(model.make,model.tag),model);
    for (const kit of model.kits) {
      const photos=zacoeKitGallery(kit);
      assert.equal(photos.length, 5);
      for(const photo of photos) {
        assert.ok(existsSync(resolve(root,'public'+photo)),photo);
        assert.ok(existsSync(resolve(root,'public/images/home/zacoe-masks',photo.split('/').pop())),photo);
      }
    }
  }
  assert.equal(zacoeModel('lamborghini','temerario').kits.length, 2);
});
