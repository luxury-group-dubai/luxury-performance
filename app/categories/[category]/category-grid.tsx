'use client';

import { ShopProductCard } from '@/components/shop/shop-product-card';
import { ProductPages } from '@/app/shop/product-pages';
import type { CatalogProduct } from '@/lib/shop/types';
import type { Availability } from '@/lib/shop/vehicle-parts';

export function CategoryGrid({ initial, availability, total, page }: {
  initial: CatalogProduct[]; availability: Record<string, Availability>; total: number; page: number;
}) {
  return <ProductPages total={total} serverPage={page}>
    {() => initial.map(item => {
      const state = availability[item.id];
      return <ShopProductCard key={item.id} product={item}
        sizes="(max-width: 700px) 44vw, (max-width: 1050px) 30vw, (max-width: 1279px) 24vw, 18vw"
        badge={state && <span data-state={state}>{state}</span>} />;
    })}
  </ProductPages>;
}
