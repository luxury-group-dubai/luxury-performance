import type { VehicleChoices } from '@/app/preview/shop/vehicle-navigation';
import { carMakes } from './car-makes';
import { normalizeSearch } from './search';
import { label, tagsFor } from './taxonomy';
import type { CatalogProduct } from './types';
import { isUsedPart } from './used-parts';

// Older used listings sometimes identify the make only in the product title.
export function stockMakes(product: CatalogProduct): string[] {
  const tagged = tagsFor(product, 'make');
  if (tagged.length || !isUsedPart(product)) return tagged;
  const title = ' ' + normalizeSearch(product.title) + ' ';
  const makes = title.startsWith(' land rover ') ? ['land_rover'] : carMakes;
  return makes.filter(make => title.includes(' ' + make.replaceAll('_', ' ') + ' '));
}

export function stockModels(product: CatalogProduct, choices: VehicleChoices, fittedModels: string[], title: string) {
  const tagged = tagsFor(product, 'model');
  // Earlier OEM imports use plain tags, e.g. "Porsche 911", instead of car_model_911.
  const used = isUsedPart(product);
  const plain = new Set(used ? product.tags.map(normalizeSearch) : []);
  // Match complete model names in the listing, never a substring in a part number.
  const modelText = used ? ' ' + normalizeSearch(title.split(' - ')[0]) + ' ' : '';
  return fittedModels.flatMap(make => {
    const cars = choices[make] ?? [];
    const names = new Map(tagged.map(slug => [slug, label(slug)]));
    for (const { slug, name } of cars) {
      const model = normalizeSearch(name);
      if (names.has(slug) || plain.has(model) || plain.has(normalizeSearch(label(make) + ' ' + name))
        || (model.length >= 2 && modelText.includes(' ' + model + ' '))) {
        names.set(slug, name);
      }
    }
    return [...names].map(([slug, name]) => ({ slug: make + '-' + slug, name, make }));
  });
}
