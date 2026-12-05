import 'server-only';
import { huracanProductSkus, matchesHuracanSku } from './novitec-huracan-fitment';
import { storefront } from './storefront';
import type { Filters } from './taxonomy';
import type { CatalogProduct, Money } from './types';

type VariantPrices = { id: string; variants: { nodes: { sku: string | null; price: Money }[]; pageInfo: { hasNextPage: boolean } } };

export async function huracanVariantPrices(products: CatalogProduct[], filters: Filters) {
  const prices: Record<string, Money> = {};
  const query = `query HuracanVariantPrices($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product { id variants(first: 40) { nodes { sku price { amount currencyCode } } pageInfo { hasNextPage } } }
    }
  }`;
  for (let index = 0; index < products.length; index += 8) {
    const batch = products.slice(index, index + 8);
    const { nodes } = await storefront<{ nodes: (VariantPrices | null)[] }>(query, { ids: batch.map(product => product.id) });
    for (const product of batch) {
      const allowed = huracanProductSkus(filters, product.handle);
      const variants = nodes.find(node => node?.id === product.id)?.variants;
      if (!allowed || !variants || variants.pageInfo.hasNextPage) continue;
      const matching = variants.nodes.filter(variant => matchesHuracanSku(allowed, variant.sku));
      const lowest = matching.reduce<Money | undefined>((price, variant) =>
        !price || Number(variant.price.amount) < Number(price.amount) ? variant.price : price, undefined);
      if (lowest) prices[product.handle] = lowest;
    }
  }
  return prices;
}
