import { withSharing } from '@/lib/share-metadata';
import type { Metadata } from 'next';
import { getCatalog } from '@/lib/shop/storefront';
import { stockCollections } from '@/lib/shop/stock-collections';
import { stockPageMetadata } from '@/lib/shop/catalogue-pages';
import { getStockGroups } from '../shop/stock-groups';
import { ShopEntryPage } from '../shop/entry-page';
import { inStockShopPath } from '@/lib/shop/taxonomy';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = await searchParams;
  let total = 0;
  if (query.page !== undefined) {
    const { stockProducts, usedStockProducts, stockFailed } = await getStockGroups(await getCatalog());
    if (!stockFailed) total = stockCollections(stockProducts, usedStockProducts).counts.all;
  }
  const { filtered, suffix, titleSuffix } = stockPageMetadata(query, total);
  return withSharing({
    title: 'In-Stock Performance Parts in Dubai' + titleSuffix,
    description: 'Browse available performance upgrades, used OEM parts and URBAN kits at Luxury Performance in Dubai.',
    alternates: { canonical: inStockShopPath + suffix },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
  });
}

export default function InStock() {
  return <ShopEntryPage inStock />;
}
