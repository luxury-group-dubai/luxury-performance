import assert from 'node:assert/strict';
import test from 'node:test';
import { modelAnchor, resolveTuningModel, tuningPath } from '../app/tuning/tuning-path.ts';
import makes from '../app/tuning/packages.json' with { type: 'json' };
import { engineOptions, groupSharedPackages } from '../app/tuning/engine-options.ts';

function matches(slug, name) {
  const make = makes.find(item => item.slug === slug);
  return make.models.filter(model => !name || model.name === name).flatMap(model =>
    engineOptions(model, slug).flatMap(engine =>
      engine.packages.map(pkg => ({ model, engine, pkg }))));
}

test('shared Ferrari stages list all body styles and respect the selected model', () => {
  const entries = matches('ferrari');
  const groups = groupSharedPackages(entries);
  const twelve = groups.filter(item => item.model.name === '12Cilindri');
  assert.deepEqual(twelve.map(item => item.pkg.sku), ['LXP-860']);
  assert.match(twelve[0].engine.name, /Coupé · Spider/);
  const stages = groups.filter(item => item.model.name === '296');
  assert.deepEqual(stages.map(item => item.pkg.sku), ['LXP-970', 'LXP-1000']);
  assert.equal(stages[0].engine, stages[1].engine);
  const spider = entries.filter(row => row.model.name === '12Cilindri Spider');
  assert.equal(spider.length, 1);
  assert.deepEqual(groupSharedPackages(spider), spider);
});

test('Fiat 124 keeps Abarth separate even with the same SKU and preserves the chassis details', () => {
  const groups = groupSharedPackages(matches('fiat', '124 Spider'));
  assert.deepEqual(groups.map(item => item.pkg.sku), ['LXP-190', 'LXP-190']);
  assert.deepEqual(groups.map(item => item.engine.stock), [140, 170]);
  assert.match(groups[0].engine.name, /NFM 2017–2020 · NF 2016–2020/);
  assert.match(groups[1].engine.name, /Abarth/);
});

test('different hardware or prices prevent consolidation', () => {
  const [coupe] = matches('ferrari', '12Cilindri');
  const [spider] = matches('ferrari', '12Cilindri Spider');
  for (const change of [{priceAed: coupe.pkg.priceAed + 100}, {included: ['Extra hardware']}]) {
    const pkg = { ...spider.pkg, ...change };
    const engine = { ...spider.engine, packages: [pkg] };
    assert.equal(groupSharedPackages([coupe, { model: spider.model, engine, pkg }]).length, 2);
  }
});

test('all makes retain every distinct package specification under the matching model family', () => {
  const signatures = rows => new Set(rows.map(({model,engine,pkg}) =>
    JSON.stringify([model.family ?? model.name, engine.name.split(' · ')[0], engine.stock, pkg])));
  for (const make of makes) {
    const input = matches(make.slug);
    assert.deepEqual(signatures(groupSharedPackages(input)), signatures(input), make.slug);
  }
});

test('every tuning row has a named engine and a reachable model', () => {
  for (const make of makes) {
    for (const model of make.models) {
      assert.equal(resolveTuningModel(make, modelAnchor(model)).model, model);
      for (const engine of model.engines) {
        assert.ok(engine.name.trim(), make.slug + ' ' + model.name);
        if (!engine.legacyModel) continue;
        const selection = resolveTuningModel(make, modelAnchor({name: engine.legacyModel}));
        assert.equal(selection.model, model);
        assert.equal(selection.engine, engine);
      }
    }
  }
});

test('the old Urus V8 link selects only its six stages under the single Urus model', () => {
  const make = makes.find(item => item.slug === 'lamborghini');
  assert.deepEqual(make.models.filter(m => m.name.startsWith('Urus')).map(m => m.name), ['Urus']);
  const previous = resolveTuningModel(make, 'urus-4-0-v8-biturbo');
  assert.equal(previous.model.name, 'Urus');
  assert.equal(previous.engine.packages.length, 6);
  assert.equal(previous.engine.stock, undefined);
  assert.equal(matches('lamborghini', 'Urus').length, 14);
  assert.equal(resolveTuningModel(make, 'urus').engine, undefined);
  const url = new URL(tuningPath(previous), 'http://localhost:3000');
  assert.equal(url.hash, '#urus');
  assert.equal(url.searchParams.get('engine'), previous.engine.name);
});
