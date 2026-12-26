import palettes from './novitec-wheel-colours.json';
import type { Variant } from './types';

// NOVITEC 12Cilindri NF12, finishing colour options (including the sample photographs).
// https://www.novitecgroup.com/en/brands/ferrari/12-cilindri/12cilindri/tuningpart/1958
export function wheelColours(handle: string, variant: Pick<Variant, 'selectedOptions'>) {
  if (handle !== 'novitec-ferrari-12cilindri-f4-012-10') return;
  const finish = variant.selectedOptions.find(option => option.name === 'Finish')?.value;
  switch (finish) {
    case 'Solid Finish': return palettes.solid;
    case 'Brushed Transparent':
    case 'Polished Transparent': return palettes.transparent;
  }
}

export type WheelColour = typeof palettes.solid[number];
