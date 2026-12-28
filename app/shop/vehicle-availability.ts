import 'server-only';
import { isOfferedVariant } from '@/lib/shop/novitec-paused-variants';
import { storefront } from '@/lib/shop/storefront';
import { variantAvailability, type Availability } from '@/lib/shop/vehicle-parts';
import type { CatalogProduct, Variant } from '@/lib/shop/types';
import { isZacoeSpecialOrder } from '@/lib/shop/zacoe-stock';

type StockNode = {
  id: string;
  variants: {
    nodes: Pick<Variant, 'id' | 'availableForSale' | 'currentlyNotInStock' | 'sku'>[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
};

const query = `query VehicleAvailability($ids: [ID!]!, $references: Boolean!, $first: Int! = 10, $after: String) {
  nodes(ids: $ids) {
    ... on Product {
      id
      variants(first: $first, after: $after) { nodes { id availableForSale currentlyNotInStock sku @include(if: $references) } pageInfo { hasNextPage endCursor } }
    }
  }
}`;

// Only continue past the batch sample if a later variant could change the label.
async function cardStatus(product: StockNode): Promise<Availability | undefined> {
  let page = product.variants;
  let status = variantAvailability(page.nodes.filter(isOfferedVariant));
  while (page.pageInfo.hasNextPage && status !== 'In Stock') {
    const after = page.pageInfo.endCursor;
    if (!after) return undefined;
    const result = await storefront<{ nodes: (StockNode | null)[] }>(query, {
      ids: [product.id], references: false, first: 250, after,
    }).catch(() => null);
    const next = result?.nodes[0]?.variants;
    if (!next?.nodes.length || next.pageInfo.endCursor === after) return undefined;
    page = next;
    const nextStatus = variantAvailability(page.nodes.filter(isOfferedVariant));
    if (nextStatus !== 'Out of stock') status = nextStatus;
  }
  return status;
}

export async function vehicleAvailability(products: CatalogProduct[]) {
  return (await vehicleCardDetails(products, false)).statuses;
}

export async function vehicleCardDetails(products: CatalogProduct[], includeReferences: boolean) {
  const statuses: Record<string, Availability> = {};
  const references: Record<string, string> = {};
  const ids: string[] = [];
  const zacoeOrders = new Set(products.filter(isZacoeSpecialOrder).map(product => product.id));
  for (const product of products) {
    if ('draftReference' in product && typeof product.draftReference === 'string' &&
        'draftAvailability' in product && (product.draftAvailability === 'Special Order' ||
        product.draftAvailability === 'In Stock' || product.draftAvailability === 'Out of stock')) {
      statuses[product.id] = product.draftAvailability;
      if (includeReferences) references[product.id] = product.draftReference;
    } else if ('draftReference' in product && typeof product.draftReference === 'string' && product.vendor === 'FI Exhaust') {
      statuses[product.id] = 'Special Order';
      if (includeReferences) references[product.id] = product.draftReference.split(' + ')[0];
    } else ids.push(product.id);
  }
  // Don't infer stock from "availableForSale". Special orders can be purchased too.
  // Search can match most of the catalogue. Keep Shopify requests bounded.
  const batchSize = 64;
  async function loadBatch(start: number) {
    const result = await storefront<{ nodes: (StockNode | null)[] }>(query, {
      ids: ids.slice(start, start + batchSize), references: includeReferences,
    }).catch(() => null);
    for (const product of result?.nodes ?? []) {
      if (!product?.variants.nodes.length) continue;
      const { nodes, pageInfo } = product.variants;
      const status = await cardStatus(product);
      if (status) statuses[product.id] = zacoeOrders.has(product.id) && status === 'In Stock' ? 'Special Order' : status;
      if (includeReferences) {
        const skus = [...new Set(nodes.filter(isOfferedVariant).map(variant => variant.sku?.trim()).filter(Boolean))];
        if (skus.length) references[product.id] = skus.slice(0, 2).join(' / ')
          + (skus.length > 2 || pageInfo.hasNextPage ? ' …' : '');
      }
    }
  }
  const workers = Math.min(4, Math.ceil(ids.length / batchSize));
  await Promise.all(Array.from({ length: workers }, async (_, index) => {
    for (let start = index * batchSize; start < ids.length; start += workers * batchSize) {
      await loadBatch(start);
    }
  }));
  return { statuses, references };
}
