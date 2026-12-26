import 'server-only';
import snapshot from './public-demo-stock.json';
import { cache } from 'react';
import { getCollection } from '@/lib/shop/storefront';
import { supplierOf } from '@/lib/shop/taxonomy';
import { isUsedPart } from '@/lib/shop/used-parts';
import type { CatalogProduct } from '@/lib/shop/types';
import { getPreviewStock } from '../preview/shop/stock-data';

export const getStockGroups = cache(async (products: CatalogProduct[]) => {
  // Temporary phone preview. Vercel previews do not have Shopify Admin access.
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'codex/f8-wheel-demo') {
    const stock = (group: string) => snapshot.flatMap(([handle, stockedVariantId, stockedSku, amount, createdAt, kind]) => {
      const item = products.find(product => product.handle === handle);
      if (!item || group !== kind) return [];
      return [{ ...item, stockedVariantId, stockedSku, createdAt,
        priceRange: { minVariantPrice: { ...item.priceRange.minVariantPrice, amount } } }];
    });
    return { stockProducts: stock('stockProducts'), usedStockProducts: stock('usedStockProducts'), stockFailed: false };
  }
  const collection = await getCollection('in-stock').catch(() => null);
  const collectionIds = new Set(collection?.products.map(product => product.id));
  const candidates = products.filter(product => supplierOf(product) !== 'collectibles' &&
    (collectionIds.has(product.id) || (isUsedPart(product) && supplierOf(product) === 'oem')));
  const stock = await getPreviewStock(candidates).then(products => ({ products, failed: false })).catch(() => ({ products: [], failed: true }));
  return {
    stockProducts: stock.products.filter(product => collectionIds.has(product.id)),
    usedStockProducts: stock.products.filter(product => isUsedPart(product) && supplierOf(product) === 'oem'),
    stockFailed: stock.failed || !collection,
  };
});
