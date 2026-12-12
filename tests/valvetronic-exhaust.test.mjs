import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import ts from 'typescript';

function load(name) {
  const source = readFileSync(new URL('../components/home/valvetronic-exhaust-' + name + '.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } });
  const api = {};
  new Function('exports', 'require', outputText)(api, id => {
    if (id === 'three') return THREE;
    if (id === 'three/addons/libs/meshopt_decoder.module.js') return { MeshoptDecoder };
    throw Error('Unexpected dependency ' + id);
  });
  return api;
}
const { shouldPrepareExhaust } = load('motion');
const { decodeExhaust } = load('loader');

test('the initial page and pinned car stay outside the 3D preparation window', () => {
  const stage = { top: 1900, bottom: 9000 };
  assert.equal(shouldPrepareExhaust(stage, 720, 5997), false);
  assert.equal(shouldPrepareExhaust(stage, 720, 720), false);
  assert.equal(shouldPrepareExhaust(stage, 844, 720), false);
  assert.equal(shouldPrepareExhaust(stage, 720, 490), true);
  assert.equal(shouldPrepareExhaust(stage, 720), false);
  assert.equal(shouldPrepareExhaust({ top: 0, bottom: 2000 }, 720), true);
  assert.equal(shouldPrepareExhaust({ top: -9000, bottom: -1 }, 720, -9500), false);
});

for (const mobile of [true, false]) {
  const tier = mobile ? 'mobile' : 'desktop';
  test('the ' + tier + ' model has complete tubes, welds, materials and texture data', async () => {
    const file = readFileSync(new URL('../public/models/huracan-v1-' + tier + '.bin', import.meta.url));
    assert.ok(file.byteLength < (mobile ? 1_150_000 : 2_500_000));
    const signal = new AbortController().signal;
    const parts = await decodeExhaust(new Response(file), mobile, signal);
    assert.equal(parts.grain.length, 512 * 128 * 4);
    assert.equal(parts.tubes.length, 4);
    assert.equal(parts.joins.length, 6);
    for (const tube of parts.tubes) {
      assert.equal(tube.weldField.length, 4096 * 4);
      assert.equal(tube.heatField.length, 4096 * 4);
      assert.equal(tube.radialSegments, mobile ? 24 : 64);
      assert.equal(tube.outer.attributes.exhaustBend.count, (tube.tubularSegments + 1) * (tube.radialSegments + 1));
      assert.ok(tube.connections && tube.burns);
    }
    for (const join of parts.joins) {
      assert.deepEqual(join.groups.map(group => group.materialIndex), [0, 1]);
      assert.equal(join.groups.reduce((sum, group) => sum + group.count, 0), join.index.count);
    }
    for (const geometry of [...parts.joins, ...parts.tubes.flatMap(t => [t.inner, t.outer, t.connections, t.burns])]) {
      const count = geometry.attributes.position.count;
      assert.equal(geometry.attributes.normal.count, count);
      assert.equal(geometry.attributes.uv.count, count);
      assert.ok(geometry.index.array.every(index => index < count));
      const box = geometry.boundingBox.clone();
      geometry.computeBoundingBox();
      assert.ok(box.min.distanceTo(geometry.boundingBox.min) < .0001);
      assert.ok(box.max.distanceTo(geometry.boundingBox.max) < .0001);
    }
    await assert.rejects(decodeExhaust(new Response(file), !mobile, signal), /Unexpected exhaust asset/);
    await assert.rejects(decodeExhaust(new Response(file), mobile, AbortSignal.abort()), { name: 'AbortError' });
  });
}
