import type { CatalogProduct, Photo, Product } from './types';

// Combine existing configuration URLs with Shopify Files linked to this variant.
export type GalleryReference = { image?: { url: string } | null };

export function variantGalleryUrls(photos: unknown, references: GalleryReference[] = []) {
  const urls = new Set<string>();
  if (Array.isArray(photos)) for (const url of photos) if (typeof url === 'string' && url) urls.add(url);
  for (const file of references) if (file.image?.url) urls.add(file.image.url);
  return [...urls];
}

const techartStandInAlt = /^(?:generic )?techart (?:generic )?placeholder\b/i;
// The manual cover was uploaded both under its original name and under a generic upload name.
const techartStandInFile = /\/(?:csm_manuals_3000x1000px_acd7ddab10|upload-1790773406423|techart-(?:generic-placeholder|product-photo-pending))(?:_[a-f0-9-]+)?\.(?:jpe?g|png|webp)(?:$|[?#])/i;

function isTechartStandIn(photo: Photo | null) {
  return !!photo && (techartStandInAlt.test(photo.altText?.trim() ?? '') || techartStandInFile.test(photo.url));
}

export function normalizeCatalogPhoto(product: CatalogProduct): CatalogProduct {
  if (product.vendor.trim().toLowerCase() !== 'techart' || !isTechartStandIn(product.featuredImage)) return product;
  return { ...product, featuredImage: null };
}

export function normalizeProductPhotos(product: Product): Product {
  if (product.vendor.trim().toLowerCase() !== 'techart') return product;

  const images = product.images.nodes.filter(photo => !isTechartStandIn(photo));
  const variants = product.variants.nodes.map(variant => isTechartStandIn(variant.image) ? { ...variant, image: null } : variant);
  const featured = isTechartStandIn(product.featuredImage) ? null : product.featuredImage;
  const featuredImage = featured ?? images[0] ?? variants.find(variant => variant.image)?.image ?? null;
  return { ...product, featuredImage, images: { ...product.images, nodes: images }, variants: { ...product.variants, nodes: variants } };
}
