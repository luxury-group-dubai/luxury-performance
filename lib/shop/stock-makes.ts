import { vehicleMenu } from '@/lib/shop-navigation';
import { tagsFor } from './taxonomy';
import type { CatalogProduct } from './types';
import { isUsedPart } from './used-parts';

// Older used listings sometimes identify the make only in the product title.
export function stockMakes(product: CatalogProduct): string[] {
  const tagged = tagsFor(product, 'make');
  if (tagged.length || !isUsedPart(product)) return tagged;
  const title = product.title.toLowerCase().replace(/[-–—]/g, ' ');
  return vehicleMenu.flatMap(item => {
    const make = new URLSearchParams(item.href.split('?')[1]).get('make')!;
    const name = (make === 'mercedes' ? 'Mercedes' : item.name).toLowerCase().replace(/[-–—]/g, ' ');
    return title.includes(name) ? [make] : [];
  });
}
