import type { Filters } from './taxonomy';
import { addedFerrariFamilies } from './novitec-ferrari-range';
import { huracanVersion } from './novitec-huracan-fitment';
import { lamborghiniModelOrder, lamborghiniVariantFamilies } from './novitec-lamborghini-range';
import { mclarenModelOrder, mclarenVariantFamilies } from './novitec-mclaren-range';
import { rollsRoyceModelOrder, rollsRoyceVariantFamilies } from './novitec-rolls-royce-range';

type Variant = { key: string; name: string; model: string; tag: string; soldOut?: boolean; isNew?: boolean };
export const novitecVariantFamilies: Record<string, Record<string, readonly Variant[]>> = {
  ferrari: {
    ...addedFerrariFamilies,
    '12cilindri': [
      { key: 'spider', name: '12Cilindri Spider', model: '12cilindri_spider', tag: '12cilindri' },
      { key: 'coupe', name: '12Cilindri Coupé', model: '12cilindri_coupe', tag: '12cilindri' },
    ],
    '812': [
      { key: 'gts', name: '812 GTS', model: '812_gts', tag: '812_gts' },
      { key: 'superfast', name: '812 Superfast', model: '812_superfast', tag: '812_superfast' },
      { key: 'competizione', name: '812 Competizione', model: '812_competizione', tag: '812_competizione' },
      { key: 'competizione_a', name: '812 Competizione A', model: '812_competizione_a', tag: '812_competizione_a' },
    ],
    f8: [
      { key: 'spider', name: 'F8 Spider', model: 'f8_spider', tag: 'f8' },
      { key: 'tributo', name: 'F8 Tributo', model: 'f8_tributo', tag: 'f8' },
    ],
    sf90: [
      { key: 'spider', name: 'SF90 Spider', model: 'sf90_spider', tag: 'sf90' },
      { key: 'stradale', name: 'SF90 Stradale', model: 'sf90_stradale', tag: 'sf90' },
    ],
  },
  lamborghini: lamborghiniVariantFamilies,
  mclaren: mclarenVariantFamilies,
  rolls_royce: rollsRoyceVariantFamilies,
};

export function novitecFilterVariants(filters: Filters) {
  if (filters.brand !== 'novitec' || !filters.make || !filters.model) return [];
  return novitecVariantFamilies[filters.make]?.[filters.model] ?? [];
}

export function novitecListedVariants(make: string, model: string) {
  const family = novitecVariantFamilies[make];
  if (!family || !Object.hasOwn(family, model)) return [];
  return family[model].filter(variant => !variant.soldOut);
}

const ferrariSingles = new Set(['849_testarossa', 'purosangue', 'amalfi', 'daytona_sp3', 'gtc4_lusso']);

export function hasNovitecFerrariPage(model: string, body?: string) {
  if (ferrariSingles.has(model)) return !body;
  if (!Object.hasOwn(novitecVariantFamilies.ferrari, model)) return false;
  return !body || novitecListedVariants('ferrari', model).some(version => version.key === body);
}

export function hasNovitecLamborghiniPage(model: string, body?: string, submodel?: string) {
  if (!lamborghiniModelOrder.some(key => key === model)) return false;
  if (!body) return !submodel;
  if (!novitecListedVariants('lamborghini', model).some(v => v.key === body)) return false;
  return !submodel || !!huracanVersion({ brand: 'novitec', make: 'lamborghini', model, body, submodel });
}

export function hasNovitecProgramme(make: string, model: string, body?: string, submodel?: string) {
  if (make === 'lamborghini') return hasNovitecLamborghiniPage(model, body, submodel);
  if (submodel) return false;
  if (make === 'ferrari') return hasNovitecFerrariPage(model, body);
  const models = make === 'mclaren' ? mclarenModelOrder : make === 'rolls_royce' ? rollsRoyceModelOrder : [];
  return models.includes(model) && (!body || novitecListedVariants(make, model).some(v => v.key === body));
}

export function normalizeNovitecFilters(filters: Filters): Filters {
  if (filters.brand !== 'novitec' || !filters.make || !filters.model) return filters;
  for (const [family, variants] of Object.entries(novitecVariantFamilies[filters.make] ?? {})) {
    if (family === filters.model) return filters;
    const selected = variants.find(variant => variant.model === filters.model);
    if (selected) return { ...filters, model: family, body: filters.body ?? selected.key };
  }
  return filters;
}

export function novitecFilterModelKeys(filters: Filters) {
  const variants = novitecFilterVariants(filters);
  if (!variants.length) return filters.model ? [filters.model] : [];
  const selected = filters.body ? variants.filter(variant => variant.key === filters.body) : variants;
  return [...new Set(selected.map(variant => variant.tag))];
}
