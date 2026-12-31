import type { VehicleChoice, VehicleChoices } from '@/app/preview/shop/vehicle-navigation';
import type { CatalogueFitments } from './catalogue-fitments';
import { porscheFitments } from './porsche-fitments';
import { stockMakes, stockModels } from './stock-makes';
import { tagsFor } from './taxonomy';
import { usedPartCopy } from './used-parts';
import { vehicleParts } from './vehicle-parts';
import type { CatalogProduct } from './types';

// The finder uses make → model → version. Build the same applications as
// By Vehicle, so a model-wide listing never implies a confirmed version.
export function allProductsFitments<T extends CatalogProduct>(cards: T[], choices: VehicleChoices,
  applications?: ReadonlyMap<VehicleChoice, CatalogProduct[]>) {
  const modelByGeneration: Record<string, string> = {};
  const fitments: CatalogueFitments = {
    options: { generation: [], version: [], body_style: [] }, byHandle: {}, modelByGeneration,
  };
  const versionNames = new Map<string, string>();
  // Category links use the same verified applications as the make-page cards.
  // Only the general shop and search also infer used OEM fitment from titles.
  const products = cards.map(item => ({ ...item, fittedModels: applications
    ? tagsFor(item, 'make').filter(make => Object.hasOwn(choices, make)) : stockMakes(item) }));
  // Legacy used parts have model-level evidence only, as on In Stock.
  const usedByModel = new Map<string, CatalogProduct[]>();
  if (!applications) for (const product of products) {
    const copy = usedPartCopy(product);
    if (!copy) continue;
    for (const { slug } of stockModels(product, choices, product.fittedModels, copy.title)) {
      const list = usedByModel.get(slug) ?? [];
      list.push(product);
      usedByModel.set(slug, list);
    }
  }
  for (const [make, models] of Object.entries(choices)) {
    const inventory = products.filter(item => item.fittedModels.includes(make));
    if (!inventory.length) continue;
    for (const model of models) {
      const generation = make + '-' + model.slug;
      let matched = false;
      function add(part: CatalogProduct, version?: string, name?: string) {
        // Category links carry the raw body key, which can mean different things on different models.
        if (applications && version) version = generation + '-' + version;
        const rows = fitments.byHandle[part.handle] ??= [];
        if (rows.some(row => row.generation === generation && row.version === version)) return;
        rows.push({ generation, version });
        if (version && name) versionNames.set(version, name);
        matched = true;
      }
      for (const part of usedByModel.get(generation) ?? []) add(part);
      // For a family with versions this returns the unversioned parts only.
      const parts = applications?.get(model) ?? vehicleParts(inventory, make, model.slug);
      const porsche = make === 'porsche' ? porscheFitments(parts, model.slug) : undefined;
      for (const part of parts) {
        add(part);
        if (!porsche) continue;
        for (const row of porsche.byHandle[part.handle] ?? []) {
          const fields = (['generation', 'version', 'body_style'] as const).flatMap(field =>
            porsche.options[field].filter(option => option.slug === row[field]));
          if (fields.length) add(part, fields.map(option => option.slug).join('_'), fields.map(option => option.name).join(' '));
        }
      }
      for (const variant of model.variants ?? []) {
        if (!variant.body) continue;
        const name = variant.name.startsWith(model.name + ' ') ? variant.name.slice(model.name.length + 1) : variant.name;
        // The same key can mean Urus in one family and Series I in another.
        const key = name === model.name ? model.slug + '-' + variant.body : variant.body;
        const matches = applications?.get(variant) ?? vehicleParts(inventory, make, model.slug, variant.body);
        for (const part of matches) {
          add(part, applications ? variant.body : key.replaceAll('_', '-'), name);
        }
      }
      if (matched) {
        modelByGeneration[generation] = make;
        fitments.options.generation.push({ slug: generation, name: model.name });
      }
    }
  }
  fitments.options.version = Array.from(versionNames, ([slug, name]) => ({ slug, name }));
  return { products, fitments };
}
