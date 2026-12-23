import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { prepareBrandCatalogue } from '@/app/preview/shop/brand-catalogue';
import { label, tagsFor } from './taxonomy';
import { eligiblePart, matchesVehicleModel } from './vehicle-parts';
import { valvetronicProductFitments } from './valvetronic-fitment';
import { gintaniVersions } from './gintani-fitment';
import { capristoProductFitments } from './capristo-fitment';
import { porscheFitments } from './porsche-fitments';
import { supersededProductHandles } from './related-products';
import { capristoVersionKey, type CatalogueFitments } from './catalogue-fitments';
import type { CatalogProduct } from './types';

export const featuredMakes = ['ferrari', 'lamborghini', 'porsche', 'mclaren', 'aston_martin', 'bmw', 'mercedes', 'audi'];

const covers: Record<string, string> = {
  bmw: 'm3', porsche: '911', lamborghini: 'huracan', ferrari: '458',
  audi: 'r8', mercedes: 'gt', mclaren: '720s', nissan: 'gtr',
};
const modelNames: Record<string, string> = {
  dbs: 'DBS', dbs_v12: 'DBS V12', gt: 'GT', g_class: 'G-Class', sls: 'SLS', xm: 'XM',
  g63_4x42: 'G 63 4×4²', continental_gt: 'Continental GT', continental_gtc: 'Continental GTC',
};

export type MultiMakeBrand = 'capristo' | 'valvetronic' | 'gintani';

// Only verified accessories belong in this filter. Missing fitment alone is insufficient.
const capristoUniversal = new Set([
  'capristo-04az00703003',
  'capristo-04az00703002',
  'capristo-04az00703009',
  'capristo-04az00703011',
  'capristo-exhaust-valves',
  'capristo-04az00703021',
  'capristo-04az00703020',
  'capristo-04az00703001',
  'capristo-02az00103001',
]);

export function catalogueMakes(product: CatalogProduct, brand: MultiMakeBrand) {
  const makes = tagsFor(product, 'make');
  return brand === 'capristo' && !makes.length && capristoUniversal.has(product.handle) ? ['universal'] : makes;
}

const gintaniModels: Record<string, string> = {
  '488': '488 Pista', '911': '911 (992 GT3 / GT3 RS)',
};
const gintaniTrims: Record<string, string> = {
  sv: 'SV', svj: 'SVJ', s: 'S', sto: 'STO', evo: 'EVO',
};

function gintaniOptions(part: CatalogProduct, make: string, model: string) {
  return (gintaniVersions(part, make, model) ?? []).map(trim => ({
    key: model + '_' + trim, version: gintaniTrims[trim] ?? label(trim),
  }));
}

const ferrari308Versions = new Map([
  ['308_gtb_carburatore', 'GTB Carburettor'],
  ['308_qv', 'GTB / GTS QV'],
  ['308_qv_us_version', 'GTB / GTS QV (US Spec)'],
]);

function capristoVersions(part: CatalogProduct, make: string, model: string) {
  // The V12 mufflers and shared FF crossover have no version tags. The T
  // exhaust uses the compact GTC4Lusso spelling in the source catalogue.
  if (make === 'ferrari' && model === 'gtc4_lusso') {
    if (part.handle === 'capristo-02fe06403009') return [{ key: 'gtc4lusso_t', version: 'T' }];
    if (['capristo-02fe06403002', 'capristo-02fe06403003'].includes(part.handle))
      return [{ key: 'gtc4lusso_v12', version: 'V12' }];
  }
  if (make === 'ferrari' && model === 'california' &&
    ['capristo-02fe06303001', 'capristo-ferrari-california-sport-catalysts'].includes(part.handle))
    return [{ key: 'california_california', version: '4.3 V8' }];
  const fits = capristoProductFitments(part, make, model);
  if (make === 'ferrari' && model === '308') {
    // Both QV body styles use the same exhaust within each market.
    const choices = new Map(fits.map(fit => [capristoVersionKey(fit.key), fit.version]));
    return Array.from(choices, ([key, name]) => ({ key, version: ferrari308Versions.get(key) ?? name }));
  }
  return fits.map(fit => {
    if (make === 'aston_martin' && model === 'vantage_v12') {
      const years = /^vantage_v12_years_(\d{4})_(\d{4})$/.exec(fit.key);
      if (years) return { ...fit, version: years[1] + '–' + years[2] };
    }
    if (make === 'ferrari' && fit.key === '488_gts') return { key: '488_spider', version: 'Spider' };
    if (make === 'ferrari' && fit.key === '488_pista_488') return { key: '488_pista', version: 'Pista' };
    if (fit.key === '12cilindri_12cilindri' || fit.key === 'roma_roma') return { key: fit.key, version: 'Coupé' };
    // Both LP tag spellings occur in the Huracán catalogue.
    const lp = /^huracan_lp_?(580_2|610_4)$/.exec(fit.key);
    if (lp) return { key: 'huracan_lp' + lp[1], version: 'LP ' + lp[1].replace('_', '-') };
    const version = fit.version.replace(/^(.+) \1$/i, '$1').replace(/\b(Sto|Evo|Gt|Svj|Sv|Lp|Lmx|Suv)\b/g, word => word.toUpperCase())
      .replace('LP 700 4', 'LP 700-4')
      .replace(/\bCoupe\b/g, 'Coupé');
    return { ...fit, version };
  });
}

// Use the same phase and body restrictions as the By Vehicle Cayenne catalogue.
function cayenneVersions(parts: CatalogProduct[]) {
  const { options, byHandle } = porscheFitments(parts, 'cayenne');
  return (part: CatalogProduct) => (byHandle[part.handle] ?? []).map(row => {
    const fields = ['generation', 'version', 'body_style'] as const;
    return {
      key: fields.map(field => row[field]).filter(Boolean).join('_'),
      version: fields.map(field => options[field].find(option => option.slug === row[field])?.name).filter(Boolean).join(' '),
    };
  });
}

export function multiMakeCatalogue(source: CatalogProduct[], brand: MultiMakeBrand) {
  const superseded = brand === 'capristo' ? supersededProductHandles(source) : new Set<string>();
  const products = prepareBrandCatalogue(source.filter(part => eligiblePart(part) && !superseded.has(part.handle)));
  const choices = buildVehicleChoices(products);
  const modelByGeneration: Record<string, string> = {};
  const fitments: CatalogueFitments = {
    options: { generation: [], version: [], body_style: [] }, byHandle: {}, modelByGeneration,
  };
  const makes = Object.entries(choices).flatMap(([make, cars]) => {
    const inventory = products.filter(item => tagsFor(item, 'make').includes(make));
    const models = cars.flatMap(car => {
      const parts = inventory.filter(item => matchesVehicleModel(item, make, car.slug));
      if (!parts.length) return [];
      const key = make + '-' + car.slug;
      const name = (brand === 'gintani' ? gintaniModels[car.slug] : undefined) ?? modelNames[car.slug] ?? car.name;
      const options = new Map<string, string>();
      const versionsFor = brand === 'gintani' ? gintaniOptions
        : brand === 'valvetronic' ? valvetronicProductFitments
        : make === 'porsche' && car.slug === 'cayenne' ? cayenneVersions(parts) : capristoVersions;
      const matches = parts.map(product => {
        const versions: { key: string; version: string; generationLabel?: string }[] = versionsFor(product, make, car.slug);
        for (const choice of versions) {
          options.set(choice.key, [choice.generationLabel, choice.version].filter(Boolean).join(' '));
        }
        return { handle: product.handle, versions };
      });
      // Don't ask for a trim when it can't distinguish two choices.
      const distinct = new Set(matches.map(row => row.versions.map(item => item.key).sort().join(',')));
      const refine = distinct.size > 1 && options.size > 1;
      const versions = refine ? [...options].map(([slug, title]) => ({ key: slug, name: title })) : [];
      if (brand === 'capristo' && key === 'ferrari-308') {
        const order = [...ferrari308Versions.keys()];
        versions.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
      } else if (brand !== 'valvetronic') versions.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
      modelByGeneration[key] = make;
      fitments.options.generation.push({ slug: key, name });
      for (const option of versions) {
        if (!fitments.options.version.some(item => item.slug === option.key)) {
          fitments.options.version.push({ slug: option.key, name: option.name });
        }
      }
      for (const match of matches) {
        const rows = fitments.byHandle[match.handle] ??= [];
        if (!refine || !match.versions.length) rows.push({ generation: key });
        else for (const option of match.versions) rows.push({ generation: key, version: option.key });
      }
      return [{ key, name, versions, car }];
    });
    if (!models.length) return [];
    const cover = (models.find(item => item.car.slug === covers[make]) ?? models[0]).car;
    return [{ key: make, name: label(make), cover, models: models.map(({ key, name, versions }) => ({ key, name, versions })) }];
  });
  const priority = Object.keys(covers);
  const rank = (key: string) => priority.includes(key) ? priority.indexOf(key) : priority.length;
  makes.sort((a, b) => rank(a.key) - rank(b.key) || a.name.localeCompare(b.name));
  return { products, makes, fitments };
}
