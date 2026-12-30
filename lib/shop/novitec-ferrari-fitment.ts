import type { CatalogProduct } from './types';

type Match = 'allowed' | 'excluded' | 'review';
export const sf90Bodies = [{ key: 'stradale', name: 'SF90 Stradale' }, { key: 'spider', name: 'SF90 Spider' }] as const;
export type SF90Body = typeof sf90Bodies[number]['key'];
export function isSF90Body(value?: string): value is SF90Body { return value === 'stradale' || value === 'spider'; }
export function isSF90Selection(f: { brand?: string; make?: string; model?: string }) { return f.brand === 'novitec' && f.make === 'ferrari' && f.model === 'sf90'; }
export function is812Selection(f: { brand?: string; make?: string; model?: string; body?: string }) { return f.brand === 'novitec' && f.make === 'ferrari' && (f.model === '812_gts' || f.model === '812_superfast' || (f.model === '812' && (f.body === 'gts' || f.body === 'superfast'))); }

export const spacer812 = 'novitec-ferrari-812-f5-812-10';

export function competizioneName(scope?: { brand?: string; make?: string; model?: string; body?: string }) {
  if (scope?.brand !== 'novitec' || scope.make !== 'ferrari' || scope.model !== '812') return;
  if (scope.body === 'competizione') return '812 Competizione';
  if (scope.body === 'competizione_a') return '812 Competizione A';
}

// Shared Shopify titles predate both Competizione applications. Keep narrower
// Superfast/GTS listings intact and use the original titles for fitment checks.
export function display812Title(product: Pick<CatalogProduct, 'tags' | 'title' | 'handle'>, edition?: string) {
  if (!product.tags.includes('model_812_competizione') || !product.tags.includes('model_812_competizione_a')) return product.title;
  const title = product.title.replace('812 Superfast & GTS', edition ?? '812');
  return edition && product.handle === spacer812 ? title.replace(/\/\s*12$/, '') : title;
}

// Catalogue tags can include both models even when the title specifies only one.
// Keep uncertain and special-programme listings separate for fitment confirmation.
export function ferrariVersionMatch(product: Pick<CatalogProduct, 'title'>, version: 'stradale' | 'spider' | 'gts' | 'superfast'): Match {
  const title = product.title.toLowerCase();
  if (/\bn[\s-]*largo\b|\bxx\b|\bcompetizione\b/.test(title)) return 'review';
  const sf90 = version === 'stradale' || version === 'spider';
  const first = sf90 ? /\bstradale\b/.test(title) : /\bsuperfast\b/.test(title);
  const second = sf90 ? /\bspider\b/.test(title) : /\bgts\b/.test(title);
  if (!first && !second) return 'review';
  return (version === 'stradale' || version === 'superfast' ? first : second) ? 'allowed' : 'excluded';
}
