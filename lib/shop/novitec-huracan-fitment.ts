import confirmedSkus from './novitec-huracan-skus.json';
import { lamborghiniProfilePath } from './novitec-lamborghini-range';
import type { Filters } from './taxonomy';

const versions: Record<string, readonly { key: string; name: string }[]> = {
  base: [
    { key: 'rwd', name: 'Huracán RWD' },
    { key: 'rwd_spyder', name: 'Huracán RWD Spyder' },
    { key: 'coupe', name: 'Huracán Coupé' },
    { key: 'spyder', name: 'Huracán Spyder' },
  ],
  evo: [
    { key: 'rwd', name: 'Huracán EVO RWD' },
    { key: 'rwd_spyder', name: 'Huracán EVO RWD Spyder' },
    { key: 'coupe', name: 'Huracán EVO Coupé' },
    { key: 'spyder', name: 'Huracán EVO Spyder' },
  ],
  performante: [
    { key: 'coupe', name: 'Huracán Performante Coupé' },
    { key: 'spyder', name: 'Huracán Performante Spyder' },
  ],
};

// Entries require an exact NOVITEC sub-model listing and a matching price-sheet SKU.
// Wheel sets use the 2027 paired axle references for each approved design.
// A group tag or an absent listing does not establish compatibility.
const skus: Record<string, Record<string, readonly string[]>> = confirmedSkus;
// Cached Shopify sets can still have the old repeated finish reference.
const normalizeSku = (sku: string) => sku.replace(/[\s-]/g, '').toUpperCase()
  .replace(/^(L4222\d{2}\/\d{2})\+L4222(BR|PO)$/, '$1$2');

const isHuracan = ({ brand, make, model }: Filters) => brand === 'novitec' && make === 'lamborghini' && model === 'huracan';

export function huracanVersions(filters: Filters) {
  const { body } = filters;
  if (!isHuracan(filters) || !body || !Object.hasOwn(versions, body)) return [];
  return versions[body].map(version => {
    const slug = `huracan-${body}-${version.key.replaceAll('_', '-')}`;
    return {
      ...version,
      image: `/images/novitec-models/official-covers/${slug}.jpg`,
      profile: lamborghiniProfilePath(slug),
    };
  });
}

export function huracanVersion(filters: Filters) {
  return huracanVersions(filters).find(version => version.key === filters.submodel);
}

export function huracanProductSkus(filters: Filters, handle: string): readonly string[] | undefined {
  if (!filters.submodel || !isHuracan(filters)) return undefined;
  if (!huracanVersion(filters)) return [];
  const parts = skus[`${filters.body}/${filters.submodel}`];
  return Object.hasOwn(parts, handle) ? parts[handle] : [];
}

export function matchesHuracanSku(allowed: readonly string[], sku: string | null) {
  return !!sku && allowed.some(candidate => normalizeSku(candidate) === normalizeSku(sku));
}
