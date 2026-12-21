import type { StockProduct } from '@/app/preview/shop/stock-data';
import { isUsedPart, wheelGroupSize, wheelGroupUnit } from './used-parts';

export function featuredStock(available: StockProduct[], used: StockProduct[]) {
  const eligible = (product: StockProduct) => product.availableForSale && product.featuredImage?.url
    && product.stockedVariantId && Number(product.priceRange.minVariantPrice.amount) > 0;
  const parts = available.filter(eligible);
  const oem = used.filter(eligible);
  const selected = new Map<string, StockProduct>();
  // Keep the catalogue order, reserving one spot for used OEM when available.
  for (const product of [...parts.slice(0, 2), ...oem.slice(0, 1), ...parts, ...oem]) {
    selected.set(product.handle, product);
    if (selected.size === 3) break;
  }
  return [...selected.values()].map(product => {
    const size = wheelGroupSize(product);
    return {
      handle: product.handle,
      title: product.title.replace(/ - Used$/i, ''),
      image: product.featuredImage!.url,
      variant: product.stockedVariantId,
      price: product.priceRange.minVariantPrice,
      unit: size ? wheelGroupUnit(size) : undefined,
      used: isUsedPart(product),
    };
  });
}

export type FeaturedStockItem = ReturnType<typeof featuredStock>[number];
