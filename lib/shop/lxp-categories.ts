import { categoryOf } from './taxonomy';
import type { CatalogProduct } from './types';

const performanceCategory = 'performance-and-exhausts';
const legacyPerformanceCategories = new Set(['exhausts', 'performance-and-tuning']);

export const lxpCategories = [
  { slug: performanceCategory, name: 'Performance & Exhausts', supplierCategories: ['Performance', 'Performance & Exhaust', 'Exhaust', 'Valved exhaust systems', 'Downpipes', 'Front pipes', 'Exhaust components'] },
  { slug: 'body-kits-and-aero', name: 'Body Kits & Aero', supplierCategories: ['Aerodynamics'] },
  { slug: 'wheels', name: 'Wheels', supplierCategories: ['Wheels'] },
  { slug: 'suspension', name: 'Suspension', supplierCategories: ['Suspension'] },
  { slug: 'interior', name: 'Interior', supplierCategories: ['Interior'] },
  { slug: 'accessories', name: 'Accessories & Other Parts', supplierCategories: ['Accessories', 'Other parts', 'Special Parts'] },
];

export function lxpCategoryOf(product: CatalogProduct) {
  const supplierCategory = categoryOf(product);
  const category = supplierCategory === 'Special Parts'
    ? categoryOf({ ...product, programmeCategory: undefined })
    : supplierCategory;
  return lxpCategories.find(entry => entry.supplierCategories.includes(category)) ?? lxpCategories[lxpCategories.length - 1];
}

export function lxpCategoryBySlug(slug?: string | null) {
  return lxpCategories.find(category => category.slug === slug);
}

export function lxpCategoryScope(pathname: string) {
  const match = /^\/shop\/brands\/([a-z0-9-]+)\/upgrades\/([a-z0-9-]+)$/.exec(pathname);
  if (!match) return;
  const slug = legacyPerformanceCategories.has(match[2]) ? performanceCategory : match[2];
  const category = lxpCategoryBySlug(slug);
  if (category) return { make: match[1].replaceAll('-', '_'), category };
}
