import 'server-only';
import { selectRelatedProducts } from './related-products';
import { getCatalog } from './storefront';
import type { CatalogProduct } from './types';

const catalogLifetime = 5 * 60_000;
const retryDelay = 15_000;
let catalog: Promise<CatalogProduct[]> | undefined;
let refreshAt = 0;

export function getRelatedCatalog() {
  if (catalog && Date.now() < refreshAt) return catalog;

  // Share the in-flight load and its result within this server instance. Shopify
  // pages already use the Next fetch cache individually.
  refreshAt = Infinity;
  catalog = getCatalog().then(products => {
    refreshAt = Date.now() + catalogLifetime;
    return products;
  }).catch(() => {
    refreshAt = Date.now() + retryDelay;
    return [];
  });
  return catalog;
}

export async function getRelatedProducts(product: CatalogProduct, verifiedMakeKeys: readonly string[]) {
  const products = verifiedMakeKeys.length ? await getRelatedCatalog() : [];
  return selectRelatedProducts(product, products, verifiedMakeKeys);
}
