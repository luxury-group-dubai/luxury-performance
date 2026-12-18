import data from './fi-data.json';
import type { CatalogueFitments } from './catalogue-fitments';
import type { CatalogProduct } from './types';

export type FiGroup = typeof data[number];
const key = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const makeKey = (make: string) => make === 'Mercedes-Benz' ? 'mercedes' : key(make).replaceAll('-', '_');
const priority = ['Ferrari', 'Lamborghini', 'Porsche', 'McLaren', 'Aston Martin', 'BMW', 'Mercedes-Benz', 'Audi'];
const rank = (make: string) => priority.indexOf(make) < 0 ? priority.length : priority.indexOf(make);

function modelFamily({ make, model }: FiGroup) {
  if (make === 'Lamborghini') return model.split(' ')[0];
  if (make === 'Porsche') {
    if (/^99[12]/.test(model)) return '911';
    return model.match(/718|Cayenne|Macan|Panamera/)?.[0] ?? model;
  }
  return model;
}

// Each tag points to one exact application in the FI 2026 sheet. A package
// shared by several models can carry several applications without duplicating a SKU.
export function fiCatalogue(products: CatalogProduct[]) {
  const modelByGeneration: Record<string, string> = {};
  const fitments: CatalogueFitments = {
    options: { generation: [], version: [], body_style: [] }, byHandle: {}, modelByGeneration,
  };
  const byApplication = new Map<string, string[]>();
  for (const product of products) {
    for (const tag of product.tags) {
      if (!tag.startsWith('fi_application_')) continue;
      const handles = byApplication.get(tag) ?? [];
      handles.push(product.handle);
      byApplication.set(tag, handles);
    }
  }
  const cars = data.flatMap((group, index) => {
    const handles = byApplication.get('fi_application_' + (index + 1));
    if (!handles || !group.make) return [];
    const family = modelFamily(group);
    const version = [family === group.model ? '' : group.model.replace(family + ' ', ''), group.details]
      .filter(Boolean).join(' · ');
    // The FI sheet files the shared GR86 / BRZ system under Toyota.
    if (group.model === 'GR86 ZN8/Subaru BRZ ZD8') return [
      { family: 'GR86', version, make: 'Toyota', handles },
      { family: 'BRZ', version, make: 'Subaru', handles },
    ];
    return [{ family, version, make: group.make, handles }];
  }).sort((a, b) => rank(a.make) - rank(b.make) || a.make.localeCompare(b.make, 'en'));
  const makes = [...new Set(cars.map(car => car.make))].map(name => {
    const groups = cars.filter(g => g.make === name);
    const models = [...new Set(groups.map(g => g.family))].sort((a, b) => a.localeCompare(b, 'en')).map(model => {
      const entries = groups.filter(g => g.family === model);
      const modelKey = makeKey(name) + '-' + key(model);
      const refine = new Set(entries.map(e => e.handles.join(','))).size > 1;
      modelByGeneration[modelKey] = makeKey(name);
      fitments.options.generation.push({ slug: modelKey, name: model });
      const versions = entries.flatMap(entry => {
        const version = refine ? modelKey + '-' + key(entry.version) : undefined;
        for (const handle of entry.handles) {
          (fitments.byHandle[handle] ??= []).push({ generation: modelKey, version });
        }
        if (!version) return [];
        fitments.options.version.push({ slug: version, name: entry.version });
        return [{ key: version, name: entry.version }];
      });
      return { name: model, key: modelKey, versions };
    });
    return { name, key: makeKey(name), models };
  });
  return { makes, fitments };
}


