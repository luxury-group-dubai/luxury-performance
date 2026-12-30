import type { CatalogProduct } from './shop/types';
import { novitecFitmentTitle } from './shop/novitec-seo-titles';

// Maintain these with substantive copy/fitment releases. Never use today's
// date, a file mtime, or the deployment time for an unrelated code change.
export const editorialDates: Record<string, string> = {
  '/': '2026-12-30',
  '/about': '2026-12-21',
  // The policies were published on this domain on December 12.
  '/policies/privacy': '2026-12-12',
  '/policies/shipping': '2026-12-12',
  '/policies/terms': '2026-12-12',
  '/policies/returns': '2026-12-12',
  '/contact': '2026-12-22',
  '/novitec-12cilindri-n-largo': '2026-12-21',
  '/shop': '2026-12-26',
  '/in-stock': '2026-12-26',
  '/collectibles': '2026-12-21',
  '/brands': '2026-12-28',
  '/vehicles': '2026-12-28',
  '/categories': '2026-12-21',
  '/news': '2026-12-21',
  '/news/archive': '2026-12-21',
  '/news/novitec-rolls-royce-cullinan-overdose-s': '2026-12-21',
  '/news/gintani-lamborghini-aventador-svj-exhaust': '2026-12-11',
  '/news/capristo-ferrari-12cilindri-exhaust': '2026-12-21',
  '/news/valvetronic-huracan-valved-exhaust': '2026-12-10',
  '/news/techart-at-luxury-performance': '2026-12-21',
  '/news/novitec-ferrari-12cilindri-n-largo': '2026-12-21',
  '/news/novitec-ferrari-12cilindri-spider': '2026-12-21',
  '/news/novitec-ferrari-12cilindri': '2026-12-21',
  '/news/novitec-lamborghini-revuelto': '2026-12-21',
  '/news/novitec-lamborghini-urus-se': '2026-12-21',
  '/news/gintani-at-luxury-performance': '2026-12-21',
  '/news/novitec-at-luxury-performance': '2026-12-21',
  '/news/techart-porsche-upgrades-at-luxury-performance': '2026-12-21',
  '/news/capristo-at-luxury-performance': '2026-12-21',
  '/news/valvetronic-at-luxury-performance': '2026-12-21',
};

export const brandDates: Record<string, string> = {
  novitec: '2026-12-29',
  valvetronic: '2026-12-29',
  zacoe: '2026-12-28',
  capristo: '2026-12-24',
  gintani: '2026-12-23',
};

// Day precision avoids inventing a publication time for editorial changes.
export function shopifyDate(product: CatalogProduct) {
  const value = product.updatedAt || product.createdAt;
  if (!value || !Number.isFinite(Date.parse(value))) return;
  return new Date(value).toISOString().slice(0, 10);
}

export function productDate(product: CatalogProduct) {
  const updated = shopifyDate(product);
  const seo = product.seo;
  // #306 replaced automatic metadata and corrected specific NOVITEC titles.
  // Preserve Shopify dates for unaffected custom titles and descriptions.
  if (seo && (!seo.title?.trim() || !seo.description?.trim() || novitecFitmentTitle({ handle: product.handle, seo }))) {
    return updated && updated > '2026-12-30' ? updated : '2026-12-30';
  }
  return updated;
}

export function latestDate(products: CatalogProduct[], contentDate?: string) {
  let latest = contentDate;
  for (const product of products) {
    const date = shopifyDate(product);
    if (date && (!latest || date > latest)) latest = date;
  }
  return latest;
}
