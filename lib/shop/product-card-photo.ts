import type { CatalogProduct } from './types';

// Card artwork is separate from the Shopify gallery and variant photos.
const collectiblePhotos = new Map([
  ['mula-arts-koenigsegg-one-1-engine-1-4', 'one-1-engine'],
  ['mula-arts-koenigsegg-jesko-7287-1-8', 'jesko-white'],
  ['mula-arts-koenigsegg-regera-1-8', 'regera-green'],
  ['mula-arts-koenigsegg-jesko-7336-1-8', 'jesko-yellow'],
  ['mula-arts-koenigsegg-jesko-engine-1-6', 'jesko-engine'],
  ['mula-arts-aston-martin-valkyrie-1-8', 'valkyrie-green'],
  ['mula-arts-koenigsegg-jesko-7258-1-8', 'jesko-orange'],
]);

export function productCardPhoto(product: CatalogProduct) {
  const name = collectiblePhotos.get(product.handle);
  return name ? { url: `/images/collectibles/${name}.webp`, altText: null } : product.featuredImage;
}
