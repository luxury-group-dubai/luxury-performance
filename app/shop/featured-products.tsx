import { Suspense } from 'react';
import { featuredReturnHref } from '@/components/shop/product-navigation';
import { ShopProductCard } from '@/components/shop/shop-product-card';
import { searchCardCopy } from '@/lib/shop/vehicle-parts';
import type { CatalogProduct } from '@/lib/shop/types';
import { vehicleCardDetails } from './vehicle-availability';
import rail from '@/components/home/home-rail.module.css';
import { CategoryPreview } from './category-preview';
import { withFeaturedPhoto } from '@/lib/shop/featured-photos';

type CardInfo = { stock: ReturnType<typeof vehicleCardDetails>; id: string };

export async function AvailabilityBadge({ stock, id }: CardInfo) {
  const state = (await stock).statuses[id];
  if (!state) return null;
  return <span data-state={state}>{state}</span>;
}

type Preview = { slug: string; name: string; href: string; count: number; picks: CatalogProduct[] };

export function FeaturedProducts({ previews, initial, id, heading }: {
  previews: Preview[]; initial?: string; id: string; heading?: string;
}) {
  if (!previews.length) return null;
  const unique = new Map(previews.flatMap(category => category.picks).map(item => [item.id, item]));
  const homepage = id === 'featured-products';
  const stock = vehicleCardDetails([...unique.values()], false);
  return <CategoryPreview id={id} heading={heading} key={initial} initial={initial} categories={previews.map(({ picks, ...category }) => ({
    ...category,
    cards: picks.map(product => {
      const { title } = searchCardCopy(product);
      const card = <ShopProductCard key={product.id} product={homepage ? product : withFeaturedPhoto(product)} from={homepage ? featuredReturnHref : undefined} heading="h3" title={title}
        featured
        sizes="(max-width: 760px) 74vw, (max-width: 1050px) 40vw, (min-width: 1800px) 480px, 27vw"
        badge={<Suspense fallback={null}><AvailabilityBadge stock={stock} id={product.id} /></Suspense>} />;
      return homepage ? <div className={rail.slot} key={product.id}>{card}</div> : card;
    }),
  }))} />;
}
