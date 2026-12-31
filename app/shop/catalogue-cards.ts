import 'server-only';
import type { CatalogProduct } from '@/lib/shop/types';
import { searchCardCopy } from '@/lib/shop/vehicle-parts';
import { stockThumbnail } from '@/lib/shop/stock-thumbnails';
import { withFeaturedPhoto } from '@/lib/shop/featured-photos';
import { vehicleCardDetails } from './vehicle-availability';

export function cataloguePhoto<T extends CatalogProduct>(item: T) {
  return { ...item, featuredImage: withFeaturedPhoto(item).featuredImage, ...stockThumbnail(item) };
}

export async function catalogueCards<T extends CatalogProduct>(matches: T[]) {
  const { statuses, references } = await vehicleCardDetails(matches, true);
  const cards = matches.map(product => {
    const { title, reference } = searchCardCopy(product, references[product.id]);
    return { ...product, cardTitle: title, reference };
  });
  return { cards, statuses };
}
