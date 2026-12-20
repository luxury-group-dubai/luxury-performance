import { fiRows } from './fi-vehicle-fitment';
import { hasStyleChoice, type HuracanMatch } from './huracan-selection';
import { supplierOf, tagsFor } from './taxonomy';
import type { CatalogProduct } from './types';
import { valvetronicProductFitments } from './valvetronic-fitment';

// The caller supplies the editions that passed the By Vehicle fitment checks.
// These suppliers catalogue exhausts by edition, often without a roof field.
// Never extend that treatment to body panels or NOVITEC's SKU-specific rows.
export function huracanExhaustApplications(product: CatalogProduct, versions: string[]): HuracanMatch[] {
  const brand = supplierOf(product);
  if (!['capristo', 'valvetronic', 'gintani', 'fi-exhaust'].includes(brand)
    || !product.tags.includes('category_exhaust')) return [];

  const matches: HuracanMatch[] = [];
  for (const version of versions) {
    if (!hasStyleChoice(version)) continue;
    if (version === 'base') {
      // Keep LP580-2 and LP610-4 distinct even on shared listings.
      const keys = brand === 'valvetronic'
        ? valvetronicProductFitments(product, 'lamborghini', 'huracan').map(fit => fit.key)
        : tagsFor(product, 'fit').map(tag => tag.replace(/^huracan_/, ''));
      const codes = keys.map(key => key.replaceAll('_', ''));
      if (codes.some(code => /^lp580(2)?$/.test(code))) {
        matches.push({ version, style: 'unspecified', drive: 'rwd' });
      }
      if (codes.some(code => /^lp610(4)?$/.test(code)) || fiRows(product).some(id => id === 114 || id === 115)) {
        matches.push({ version, style: 'unspecified', drive: 'awd' });
      }
    } else {
      matches.push({ version, style: 'unspecified', drive: version === 'evo' ? 'unspecified' : undefined });
    }
  }
  return matches;
}
