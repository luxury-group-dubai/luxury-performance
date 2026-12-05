import { filterProducts, label, supplierOf, tagsFor, type Filters } from './taxonomy';
import type { CatalogProduct } from './types';
import { is12CilindriSpiderProduct } from './novitec-12cilindri-fitment';
import { normalizeNovitecFilters, novitecVariantFamilies } from './novitec-variants';
import { addedFerrariModels, ferrariModelOrder } from './novitec-ferrari-range';
import { lamborghiniFamilyCovers, lamborghiniModelOrder, lamborghiniProfilePath, lamborghiniVariantFamilies } from './novitec-lamborghini-range';
import { mclarenModelCover, mclarenModelOrder, mclarenModelProfile, mclarenNames } from './novitec-mclaren-range';
import { rollsRoyceCoverSlugs, rollsRoyceModelOrder, rollsRoyceNames } from './novitec-rolls-royce-range';

export const novitecMakes = {
  ferrari: { tag: 'ferrari', name: 'Ferrari' },
  lamborghini: { tag: 'lamborghini', name: 'Lamborghini' },
  mclaren: { tag: 'mclaren', name: 'McLaren' },
  'rolls-royce': { tag: 'rolls_royce', name: 'Rolls-Royce' },
} as const;

export function novitecMake(slug: string) {
  return Object.hasOwn(novitecMakes, slug) ? novitecMakes[slug as keyof typeof novitecMakes] : undefined;
}

const lamborghiniVersions = Object.values(lamborghiniVariantFamilies).flat();
const lamborghiniNames = Object.fromEntries(lamborghiniVersions.map(version => [version.model, version.name]));
const lamborghiniCovers = Object.fromEntries(lamborghiniVersions.map(version => [version.model, version.model.replaceAll('_', '-')]));

const covers: Record<string, string> = {
  ...lamborghiniCovers, temerario: 'temerario',
  urus_original: 'urus',
  purosangue: 'purosangue', revuelto: 'revuelto', urus: 'urus',
  urus_performante: 'urus-performante', urus_s: 'urus-s',
  sf90: 'sf90', sf90_stradale: 'sf90', sf90_spider: 'sf90-spider',
  '12cilindri': '12cilindri', '849_testarossa': '849-testarossa-cutout', f8: 'f8', f8_tributo: 'f8-tributo', f8_spider: 'f8-spider',
  '812': '812-superfast', '812_superfast': '812-superfast', '812_gts': '812-gts',
  '750s': '750s', senna: 'senna',
  ...rollsRoyceCoverSlugs,
};

const versionsByMake = Object.fromEntries(Object.entries(novitecVariantFamilies).map(([make, families]) =>
  [make, Object.fromEntries(Object.entries(families).map(([family, variants]) => [family, variants.map(variant => variant.model)]))],
));

// Separate the family selector from the original version's product collection.
const versionModels: Record<string, string> = { urus_original: 'urus', cullinan_series_i: 'cullinan', '12cilindri_coupe': '12cilindri', '12cilindri_spider': '12cilindri' };

export function novitecModelName(model: string) {
  const ferrariName = addedFerrariModels[model]?.name;
  if (ferrariName) return ferrariName;
  if (model === '12cilindri_coupe') return '12Cilindri Coupé';
  if (model === '12cilindri_spider') return '12Cilindri Spider';
  if (model === 'huracan') return 'Huracán';
  if (Object.hasOwn(lamborghiniNames, model)) return lamborghiniNames[model];
  if (Object.hasOwn(mclarenNames, model)) return mclarenNames[model];
  if (Object.hasOwn(rollsRoyceNames, model)) return rollsRoyceNames[model];
  if (model === '750s') return '750S';
  return label(model).replace(/^F8 /i, 'F8 ').replace(/^SF90 /i, 'SF90 ');
}

export function novitecModelCover(model: string) {
  const mclarenCover = mclarenModelCover(model);
  if (mclarenCover) return mclarenCover;
  if (model === '12cilindri_spider' || model === '12cilindri_coupe') return '/images/novitec-models/' + model.replace('_', '-') + '-side.jpg';
  const cover = addedFerrariModels[model]?.cover ?? (Object.hasOwn(covers, model) ? covers[model] : undefined);
  return cover && `/images/novitec-models/official-covers/${cover}.jpg`;
}

// The manufacturer's family cards can use a different version from the parts catalogue.
const ferrariFamilyCovers: Record<string, string> = {
  '296': '296-speciale.jpg',
  '12cilindri': '12cilindri-n-largo-family.jpg',
  '849_testarossa': '849-testarossa-family.png',
  amalfi: 'amalfi.jpg',
  daytona_sp3: 'daytona-sp3.jpg',
  sf90: 'sf90-xx-spider.jpg',
  purosangue: 'purosangue.jpg',
  roma: 'roma-spider.jpg',
  '812': '812-competizione-a.jpg',
  f8: 'f8-spider.jpg',
  '488': '488-pista.jpg',
  gtc4_lusso: 'gtc4-lusso.jpg',
  '458': '458-speciale.jpg',
  f12: 'f12-n-largo.jpg',
};

export function novitecModelPickerCover(make: string, model: string, body?: string) {
  if (make === 'rolls_royce') {
    const version = body ?? novitecVariantFamilies[make]?.[model]?.[0]?.key;
    return novitecShopProfile(model, version)?.src ?? novitecModelCover(model);
  }
  if (make === 'lamborghini' && Object.hasOwn(lamborghiniFamilyCovers, model)) {
    return `/images/novitec-models/official-covers/${lamborghiniFamilyCovers[model]}.jpg`;
  }
  if (make !== 'ferrari') return novitecModelCover(model);
  return Object.hasOwn(ferrariFamilyCovers, model)
    ? `/images/novitec-models/official-covers/${ferrariFamilyCovers[model]}`
    : novitecModelCover(model);
}

const lamborghiniProfiles = new Set([
  'temerario', 'revuelto', 'urus',
  ...lamborghiniVersions.map(version => version.model),
]);

const lamborghiniProfileAliases: Record<string, string> = {
  urus_original: 'urus',
  huracan_base: 'huracan-base-coupe',
  huracan_evo: 'huracan-evo-coupe',
  huracan_performante: 'huracan-performante-coupe',
};

const ferrariProfileSlugs: Record<string, string> = {
  '12cilindri': '12cilindri-coupe',
  '12cilindri_coupe': '12cilindri-coupe',
  '12cilindri_spider': '12cilindri-spider',
  '849_testarossa': '849-testarossa',
  purosangue: 'purosangue',
  '812': '812-superfast',
  '812_superfast': '812-superfast',
  '812_gts': '812-gts',
  f8: 'f8-spider',
  f8_spider: 'f8-spider',
  f8_tributo: 'f8-tributo',
  sf90: 'sf90-stradale',
  sf90_stradale: 'sf90-stradale',
  sf90_spider: 'sf90-spider',
};

const soldOutFerrariModels = new Set(Object.values(novitecVariantFamilies.ferrari)
  .flat().filter(variant => variant.soldOut).map(variant => variant.model));

const graphiteProfiles = new Set(['senna', '812-superfast']);

export function novitecShopProfile(model: string, body?: string) {
  const version = body ? `${model}_${body}` : model;
  const mclarenProfile = mclarenModelProfile(version);
  if (mclarenProfile) return { src: mclarenProfile, name: novitecModelName(version), separateShadow: true };
  if (lamborghiniProfiles.has(version)) return {
    src: lamborghiniProfilePath(lamborghiniProfileAliases[version] ?? version.replaceAll('_', '-')),
    name: novitecModelName(version),
    separateShadow: true,
  };
  if (Object.hasOwn(rollsRoyceCoverSlugs, version)) return {
    src: `/images/novitec-models/shop-profiles/${rollsRoyceCoverSlugs[version]}-profile-v3.webp`,
    name: novitecModelName(version),
    separateShadow: true,
  };
  const ferrariPhoto = addedFerrariModels[version];
  const ferrariSlug = ferrariProfileSlugs[version] ?? (soldOutFerrariModels.has(version) ? undefined : ferrariPhoto?.cover);
  if (ferrariSlug) return {
    src: `/images/novitec-models/shop-profiles/${ferrariSlug}-profile-v3.webp`,
    name: novitecModelName(version),
    separateShadow: true,
  };
  if (ferrariPhoto) return {
    src: `/images/novitec-models/shop-profiles/${ferrariPhoto.cover}-profile.webp`,
    name: novitecModelName(version),
    separateShadow: true,
  };
  const profileModel = Object.hasOwn(covers, version) ? version : model;
  if (!Object.hasOwn(covers, profileModel)) return undefined;
  const slug = profileModel === 'f8' ? covers.f8_spider : covers[profileModel];
  const artwork = graphiteProfiles.has(slug) ? `${slug}-graphite` : slug;
  return {
    src: `/images/novitec-models/shop-profiles/${artwork}.webp`,
    name: novitecModelName(profileModel),
  };
}

export function novitecModelPath(make: string, model: string) {
  return '/partners/novitec/' + make + '/' + model.replaceAll('_', '-');
}

export function novitecProductsForMake(products: CatalogProduct[], make: string) {
  return products.filter(product => supplierOf(product) === 'novitec' && tagsFor(product, 'make').includes(make));
}

const marqueOrder: Record<string, Map<string, number>> = {
  ferrari: new Map(ferrariModelOrder.map((model, position) => [model, position])),
  lamborghini: new Map(lamborghiniModelOrder.map((model, position) => [model, position])),
  mclaren: new Map(mclarenModelOrder.map((model, position) => [model, position])),
  rolls_royce: new Map(rollsRoyceModelOrder.map((model, position) => [model, position])),
};

export function novitecModelKeys(products: CatalogProduct[], make: string) {
  const order = marqueOrder[make];
  return [...new Set(products.flatMap(product => tagsFor(product, 'model')).filter(key => /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(key)).map(key =>
    novitecModelFamily(make, key) ?? key,
  ))].sort((a, b) => ((order?.get(a) ?? Infinity) - (order?.get(b) ?? Infinity))
    || novitecModelName(a).localeCompare(novitecModelName(b), 'en', { numeric: true }));
}

export function novitecModelVersions(make: string, model: string) {
  const families = versionsByMake[make];
  return families && Object.hasOwn(families, model) ? families[model] : [];
}

export function novitecModelFamily(make: string, model: string) {
  return Object.entries(versionsByMake[make] ?? {}).find(([, versions]) => versions.includes(model))?.[0];
}

export function novitecModelScope(make: string, model: string): Filters {
  const scope = { brand: 'novitec', make, model: versionModels[model] ?? model };
  if (make === 'mclaren') return normalizeNovitecFilters(scope);
  if (make !== 'ferrari') return scope;
  const [family, body] = model.split('_');
  if ((family === 'f8' || family === 'sf90') && novitecModelVersions(make, family).includes(model)) {
    return { ...scope, model: family, body };
  }
  if (model === '812') return { brand: 'novitec', make };
  return scope;
}

export function novitecModelProducts(products: CatalogProduct[], make: string, model: string) {
  const scope = novitecModelScope(make, model);
  if (make === 'mclaren') return filterProducts(products, scope);
  const versions = novitecModelVersions(make, model);
  const keys = versions.length
    ? [model, ...versions.map(version => novitecModelScope(make, version).model ?? version)]
    : [scope.model ?? model];
  return novitecProductsForMake(products, make).filter(product => tagsFor(product, 'model').some(key => keys.includes(key))
    && (make !== 'ferrari' || model !== '12cilindri_spider' || is12CilindriSpiderProduct(product)));
}
