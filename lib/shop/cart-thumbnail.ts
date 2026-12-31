import { withFeaturedPhoto } from './featured-photos';
import { gintaniCard } from './gintani-range';
import { productCardPhoto } from './product-card-photo';
import { stockThumbnail } from './stock-thumbnails';
import type { CartLine } from './types';
import { zacoePhotos, zacoeProgrammeHandles } from './zacoe-artwork';

// Only override Shopify photos when the catalogue has dedicated artwork.
export function cartThumbnailUrl({ product, id, sku, selectedOptions, image }: CartLine['merchandise']) {
  const { handle, title } = product;
  const stock = stockThumbnail(product);
  // Keep the actual set photo for used wheels that only have crop instructions.
  if (stock.wheelFrame) return undefined;
  if (stock.featuredImage) return stock.featuredImage.url;

  const gintani = gintaniCard(handle, title);
  if (gintani) return gintani.featuredImage.url;
  if (!product.featuredImage && zacoeProgrammeHandles.includes(handle)) {
    if (image) return undefined;
    const widebody = selectedOptions.some(option => option.value === 'Widebody Kit');
    return zacoePhotos(handle)[widebody ? 1 : 0]?.url;
  }
  const photo = productCardPhoto({
    ...withFeaturedPhoto(product), stockedVariantId: id, reference: sku ?? undefined,
  });
  return photo?.url.startsWith('/images/') ? photo.url : undefined;
}
