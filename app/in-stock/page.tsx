import type { Metadata } from 'next';
import { ShopEntryPage } from '../shop/entry-page';
import { inStockShopPath } from '@/lib/shop/taxonomy';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filtered = Object.keys(await searchParams).some(key => !key.startsWith('utm_'));
  return {
    title: 'In-Stock Performance Parts in Dubai',
    description: 'Browse available performance upgrades, used OEM parts and URBAN kits at Luxury Performance in Dubai.',
    alternates: { canonical: inStockShopPath },
    robots: { index: process.env.SHOP_SEO_LIVE === 'true' && !filtered, follow: true },
  };
}

export default function InStock() {
  return <ShopEntryPage inStock />;
}
