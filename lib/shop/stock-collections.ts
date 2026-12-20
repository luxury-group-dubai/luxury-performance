import type { CatalogProduct } from './types';
import { supplierOf } from './taxonomy';
import { isUsedPart } from './used-parts';

export function stockCollections<T extends CatalogProduct>(available: T[], usedOEM: T[]) {
  // Used OEM listings can also be members of Shopify's In Stock collection.
  const all = [...new Map([...available, ...usedOEM].map(item => [item.id, item])).values()];
  const groups = {
    all,
    new: all.filter(item => !isUsedPart(item)),
    used: all.filter(item => isUsedPart(item) && supplierOf(item) === 'oem'),
    urban: all.filter(item => supplierOf(item) === 'urban'),
  };
  const counts = { all: all.length, new: groups.new.length, used: groups.used.length, urban: groups.urban.length };
  return { groups, counts };
}

export type StockCounts = ReturnType<typeof stockCollections>['counts'];
