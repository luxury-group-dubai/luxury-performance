import 'server-only';
import { isOfferedVariant } from './novitec-paused-variants';
import { huracanProductSkus, matchesHuracanSku } from './novitec-huracan-fitment';
import { storefront } from './storefront';
import { filterProducts, type Filters } from './taxonomy';
import type { CatalogProduct, Variant } from './types';

type Match = Pick<Variant, 'id' | 'sku' | 'price' | 'availableForSale' | 'currentlyNotInStock'>;
type VariantPrices = { id: string; variants: { nodes: Match[]; pageInfo: { hasNextPage: boolean } } };
type SubmodelScope = Filters & { submodel: string; resultKey?: string };

export async function huracanVariantDetails(products: CatalogProduct[], scopes: SubmodelScope[]) {
  const details: Record<string, Record<string, Match[]>> = {};
  const scopesById = new Map<string, SubmodelScope[]>();
  for (const scope of scopes) {
    details[scope.resultKey ?? scope.submodel] = {};
    for (const product of filterProducts(products, scope)) {
      const matchingScopes = scopesById.get(product.id) ?? [];
      matchingScopes.push(scope);
      scopesById.set(product.id, matchingScopes);
    }
  }

  // Query products shared by several versions only once.
  const candidates = products.filter(product => scopesById.has(product.id));
  const query = `query HuracanVariantPrices($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product { id variants(first: 40) { nodes { id sku availableForSale currentlyNotInStock price { amount currencyCode } } pageInfo { hasNextPage } } }
    }
  }`;
  for (let index = 0; index < candidates.length; index += 8) {
    const batch = candidates.slice(index, index + 8);
    const { nodes } = await storefront<{ nodes: (VariantPrices | null)[] }>(query, { ids: batch.map(product => product.id) });
    for (const product of batch) {
      const variants = nodes.find(node => node?.id === product.id)?.variants;
      if (!variants || variants.pageInfo.hasNextPage) continue;
      for (const scope of scopesById.get(product.id) ?? []) {
        const allowed = huracanProductSkus(scope, product.handle);
        if (!allowed?.length) continue;
        const matching = variants.nodes.filter(variant => isOfferedVariant(variant) && matchesHuracanSku(allowed, variant.sku));
        if (matching.length) details[scope.resultKey ?? scope.submodel][product.handle] = matching;
      }
    }
  }
  return details;
}

export function lowestPrice(matches: Match[]) {
  return matches.reduce((lowest, variant) =>
    Number(variant.price.amount) < Number(lowest.amount) ? variant.price : lowest, matches[0].price);
}
