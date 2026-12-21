import { reviewedGintani } from './gintani-fitment';
import { categoryOf, supplierOf } from './taxonomy';
import { lxpCategoryBySlug, lxpCategoryOf } from './lxp-categories';
import type { CatalogProduct } from './types';

export const categoryPages = [
  { slug: 'performance-and-exhausts', name: 'Performance & Exhausts', intro: 'Explore exhaust systems and performance upgrades for your car. Choose a model to check the available parts.' },
  { slug: 'interior', name: 'Interior', intro: 'Find interior trim, carbon fibre details and cabin upgrades for your vehicle.' },
  { slug: 'exhausts', name: 'Exhausts', intro: 'Compare complete exhaust systems, rear silencers, downpipes and tips. Select your car to narrow the range.' },
  { slug: 'body-kits-and-aero', name: 'Body Kits & Aero', intro: 'Explore body kits, spoilers, diffusers and carbon fibre parts. Choose your model to check the available designs.' },
  { slug: 'wheels', name: 'Wheels', intro: 'Browse wheel sets and finishes. Choose your car to compare the available sizes and mounting options.' },
  { slug: 'suspension', name: 'Suspension', intro: 'Explore lowering springs, lift systems and suspension components for your car.' },
  { slug: 'accessories', name: lxpCategoryBySlug('accessories')!.name, intro: 'Browse lights, reflectors, indicators and other vehicle-specific accessories. Filter by model to check fitment.' },
];

export function categoryHref(slug: string, make?: string, model?: string, body?: string) {
  const query = new URLSearchParams();
  if (make) query.set('make', make);
  if (make && model) query.set('model', model);
  if (make && model && body) query.set('body', body);
  return '/categories/' + slug + (query.size ? '?' + query : '');
}

export function inShopCategory(product: CatalogProduct, slug: string) {
  if (supplierOf(product) === 'gintani') return (slug === 'exhausts' || slug === 'performance-and-exhausts') && !!reviewedGintani(product);
  if (supplierOf(product) === 'collectibles' || product.tags.some(tag =>
    ['review_fitment', 'review_price', 'fitment_pending'].includes(tag))) return false;
  if (slug !== 'exhausts') return lxpCategoryOf(product).slug === slug;
  // The shop's broader Performance & Exhausts filter also includes tuning boxes.
  const raw = product.programmeCategory ? { ...product, programmeCategory: undefined } : product;
  return lxpCategoryOf(raw).slug === 'performance-and-exhausts' && categoryOf(raw) !== 'Performance';
}
