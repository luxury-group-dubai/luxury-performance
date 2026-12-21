import 'server-only';
import { huracanVariantDetails, lowestPrice } from './novitec-huracan-variants';
import type { Filters } from './taxonomy';
import type { CatalogProduct } from './types';

type SubmodelScope = Filters & { submodel: string };

export async function huracanVariantPrices(products: CatalogProduct[], scopes: SubmodelScope[]) {
  const details = await huracanVariantDetails(products, scopes);
  return Object.fromEntries(Object.entries(details).map(([key, parts]) => [
    key, Object.fromEntries(Object.entries(parts).map(([handle, matches]) => [handle, lowestPrice(matches)])),
  ]));
}
