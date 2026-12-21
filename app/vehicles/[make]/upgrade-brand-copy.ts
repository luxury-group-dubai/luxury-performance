import { categoryOf } from '@/lib/shop/taxonomy';
import type { CatalogProduct } from '@/lib/shop/types';

const list = new Intl.ListFormat('en-GB');
const categories: Record<string, string> = {
  Aerodynamics: 'aero parts',
  'Performance & Exhaust': 'performance parts',
  Performance: 'performance upgrades',
  Exhaust: 'exhaust components',
  'Valved exhaust systems': 'valved exhaust systems',
  'Exhaust components': 'exhaust components',
  Downpipes: 'downpipes',
  'Front pipes': 'front pipes',
  Wheels: 'wheels',
  Suspension: 'suspension upgrades',
  Interior: 'interior trim',
  Accessories: 'accessories',
};

// Prefer distinctive products over generic categories and small fittings.
const examples = [
  'front spoilers', 'forged wheels', 'valved exhaust systems', 'exhaust systems',
  'diffusers', 'sport springs', 'downpipes', 'rear silencers', 'X-pipes',
  'tailpipes', 'mirror covers', 'wheel spacers',
];

function partLabel(title: string, category: string, single: boolean) {
  if (category === 'Aerodynamics') {
    if (/front (?:spoiler|lip)/i.test(title)) return single ? 'front spoiler' : 'front spoilers';
    if (/diffuser/i.test(title)) return single ? 'diffuser' : 'diffusers';
    if (/mirror covers/i.test(title)) return 'mirror covers';
  }
  if (category === 'Wheels' && /forged/i.test(title)) return 'forged wheels';
  if (/sport springs?/i.test(title)) return 'sport springs';
  if (/wheel spacers?/i.test(title)) return 'wheel spacers';
  if (category === 'Valved exhaust systems') return single ? 'valved exhaust system' : 'valved exhaust systems';
  if (/exhaust/i.test(category)) {
    if (/downpipes?/i.test(title)) return 'downpipes';
    if (/exhaust system/i.test(title)) {
      if (single && /rear exhaust system/i.test(title)) return 'rear exhaust system';
      return single ? 'exhaust system' : 'exhaust systems';
    }
    if (/tailpipes?|exhaust tips/i.test(title)) return 'tailpipes';
    if (/rear (?:muffler|silencer)/i.test(title)) return single ? 'rear silencer' : 'rear silencers';
    if (/x-pipe/i.test(title)) return single ? 'X-pipe' : 'X-pipes';
  }
  return undefined;
}

export function upgradeBrandDescription(products: CatalogProduct[], vehicle: string) {
  const labels = new Set<string>();
  const fallback = new Set<string>();
  for (const product of products) {
    const category = categoryOf(product);
    const label = partLabel(product.title, category, products.length === 1);
    if (label) labels.add(label);
    if (categories[category]) fallback.add(categories[category]);
  }
  const range = products.length === 1 ? [...labels] : examples.filter(label => labels.has(label));
  const copy = list.format((range.length ? range : [...fallback]).slice(0, 3)) || 'parts and accessories';
  return copy.charAt(0).toUpperCase() + copy.slice(1) + ' for the ' + vehicle + '.';
}
