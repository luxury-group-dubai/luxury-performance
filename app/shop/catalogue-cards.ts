import 'server-only';
import type { CatalogProduct } from '@/lib/shop/types';
import { searchCardCopy } from '@/lib/shop/vehicle-parts';
import { vehicleCardDetails } from './vehicle-availability';

export async function catalogueCards(matches: CatalogProduct[]) {
  const { statuses, references } = await vehicleCardDetails(matches, true);
  const cards = matches.map(product => {
    const { title, reference } = searchCardCopy(product, references[product.id]);
    return { ...product, cardTitle: title, reference };
  });
  return { cards, statuses };
}
