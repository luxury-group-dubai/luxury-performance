import { carMakes } from './car-makes';
import { normalizeSearch } from './search';
import { tagsFor } from './taxonomy';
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
