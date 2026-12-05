import 'server-only';
import { huracanProductSkus, matchesHuracanSku } from './novitec-huracan-fitment';
import { storefront } from './storefront';
import { filterProducts, type Filters } from './taxonomy';
import type { CatalogProduct, Money } from './types';

type VariantPrices = { id: string; variants: { nodes: { sku: string | null; price: Money }[]; pageInfo: { hasNextPage: boolean } } };
type SubmodelScope = Filters & { submodel: string };

export async function huracanVariantPrices(products: CatalogProduct[], scopes: SubmodelScope[]) {
  const prices: Record<string, Record<string, Money>> = {};
  const scopesById = new Map<string, SubmodelScope[]>();
  for (const scope of scopes) {
    prices[scope.submodel] = {};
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
      ... on Product { id variants(first: 40) { nodes { sku price { amount currencyCode } } pageInfo { hasNextPage } } }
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
        const matching = variants.nodes.filter(variant => matchesHuracanSku(allowed, variant.sku));
        const lowest = matching.reduce<Money | undefined>((price, variant) =>
          !price || Number(variant.price.amount) < Number(price.amount) ? variant.price : price, undefined);
        if (lowest) prices[scope.submodel][product.handle] = lowest;
      }
    }
  }
  return prices;
}
