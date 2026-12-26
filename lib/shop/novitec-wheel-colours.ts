import palettes from './novitec-wheel-colours.json';
import type { Product, Variant } from './types';

// NOVITEC publishes the same samples for NF, NL, MC and SPOFEC SP wheels.
// https://www.novitecgroup.com/en/brands/ferrari/12-cilindri/12cilindri/tuningpart/1958
// https://www.novitecgroup.com/en/brands/rolls-royce/ghost-ii-2/ghost-series2/tuningpart/1849
const wheelDesign = /\b(?:NF(?:8|9|10|11|12)|NL[4-7]|MC[34]|SP[2-4])\b/i;

export function wheelColours({ tags, title }: Pick<Product, 'tags' | 'title'>, variant: Pick<Variant, 'selectedOptions'>) {
  if (!tags.includes('category_wheels') || tags.includes('condition_used') ||
      !(tags.includes('brand_novitec') || tags.includes('brand_spofec')) ||
      !wheelDesign.test(title)) return;

  const finish = variant.selectedOptions.find(option => option.name === 'Finish')?.value;
  switch (finish) {
    case 'Solid Finish': return palettes.solid;
    case 'Brushed Transparent':
    case 'Polished Transparent':
    case 'Brushed or Polished Transparent': return palettes.transparent;
    case undefined:
      // The older tyre-only listings have no separately priced finish upgrade.
      if (variant.selectedOptions.some(({ name, value }) =>
        (name === 'Tyres' || name === 'Variant') && (value === 'With Tyres' || value === 'Without Tyres')))
        return palettes.solid;
  }
}

export type WheelColour = typeof palettes.solid[number];
