import { gintaniRangeMake } from './gintani-range';
import { supplierOf, tagsFor } from './taxonomy';
import type { CatalogProduct } from './types';

// Checked against GINTANI's exhaust listings and the priced Shopify import.
// The AED amount is a review guard only. Cards always display the storefront price.
// A model with no listed versions does not establish fitment for every body style.
type Review = { minimum: number; models: Record<string, string[]> };
const reviewed = new Map<string, Review>([
  ['gintani-aventador-svj-ultimae', { minimum: 52500, models: { aventador: ['svj', 'ultimae'] } }],
  ['gintani-aventador-sv', { minimum: 52500, models: { aventador: ['sv'] } }],
  ['gintani-aventador-s', { minimum: 52500, models: { aventador: ['s'] } }],
  ['gintani-huracan', { minimum: 28300, models: { huracan: ['tecnica', 'sto', 'evo', 'performante'] } }],
  ['gintani-revuelto', { minimum: 64600, models: { revuelto: [] } }],
  ['gintani-ferrari-812-f12', { minimum: 46500, models: { '812': [], f12: [] } }],
  ['gintani-ferrari-488-pista-f8', { minimum: 46500, models: { '488': ['pista'], f8: [] } }],
  ['gintani-ferrari-purosangue', { minimum: 72700, models: { purosangue: [] } }],
  ['gintani-mclaren-765lt', { minimum: 39200, models: { '765lt': [] } }],
  // The 911 directory is model-wide. Keep the 992 GT3 / GT3 RS restriction in the title.
  ['gintani-porsche-992-gt3-gt3rs', { minimum: 62600, models: { '911': [] } }],
]);

export function reviewedGintani(product: CatalogProduct) {
  const review = reviewed.get(product.handle);
  if (!review || supplierOf(product) !== 'gintani' || !product.tags.includes('category_exhaust')) return;
  const makes = tagsFor(product, 'make');
  const models = tagsFor(product, 'model');
  if (makes.length !== 1 || makes[0] !== gintaniRangeMake(product.handle)
    || !models.length || models.some(model => !Object.hasOwn(review.models, model))
    || product.tags.some(tag => ['fitment_pending', 'universal', 'fit_universal'].includes(tag))) return;
  const price = product.priceRange?.minVariantPrice;
  if (product.tags.includes('review_price') && (price?.currencyCode !== 'AED' || Number(price.amount) !== review.minimum)) return;
  return review;
}

export function gintaniVersions(product: CatalogProduct, make: string, model: string) {
  if (gintaniRangeMake(product.handle) !== make || !tagsFor(product, 'model').includes(model)) return;
  return reviewedGintani(product)?.models[model];
}
