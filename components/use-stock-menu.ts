'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { stockLinks } from '@/app/preview/shop/navigation';
import type { StockCounts } from '@/lib/shop/stock-collections';
import type { FeaturedStockItem } from '@/lib/shop/featured-stock';

type StockMenuData = { items: FeaturedStockItem[]; counts?: StockCounts };

export function useStockMenu() {
  const path = usePathname();
  const params = useSearchParams();
  const [data, setData] = useState<StockMenuData | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/featured-stock?menu=1', { signal: controller.signal })
      .then(response => response.ok ? response.json() : { items: [] })
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(() => { if (!controller.signal.aborted) setData({ items: [] }); });
    return () => controller.abort();
  }, []);
  return { items: data?.items, links: stockLinks(data?.counts, path === '/in-stock' ? params : undefined) };
}
