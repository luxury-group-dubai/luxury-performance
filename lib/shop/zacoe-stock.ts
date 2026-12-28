import type { CatalogProduct, Product } from './types';

// ZACOE launch products are explicitly supplier orders. Shopify's untracked
// variants are sellable without currentlyNotInStock, so don't imply shelf stock.
export function isZacoeSpecialOrder(product: Pick<CatalogProduct,'vendor'|'tags'>) {
  return product.vendor.trim().toUpperCase() === 'ZACOE' && product.tags.includes('special_order');
}
export function zacoeOrderProduct(product: Product): Product {
  if (!isZacoeSpecialOrder(product)) return product;
  return { ...product, variants: { ...product.variants, nodes: product.variants.nodes.map(variant =>
    variant.availableForSale && variant.requiresShipping ? { ...variant, currentlyNotInStock: true } : variant) } };
}
