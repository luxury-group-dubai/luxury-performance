import { display812Title, spacer812 } from './novitec-ferrari-fitment';
import { fiVehicles } from './fi-vehicle-fitment';
import { usedPartCopy } from './used-parts';
import { gintaniVersions, reviewedGintani } from './gintani-fitment';
import { prepareNovitecShop } from './novitec-programme';
import { vehicleModelKey } from './vehicle-model-key';
import { capristoProductFitments } from './capristo-fitment';
import { filterProducts, supplierOf, suppliers, tagsFor } from './taxonomy';
import { novitecListedVariants } from './novitec-variants';
import { valvetronicProductFitments } from './valvetronic-fitment';
import type { CatalogProduct } from './types';

const held = new Set(['review_fitment', 'fitment_pending', 'universal', 'fit_universal', 'review_price']);

// CAPRISTO uses model names for these two hardtops. Require an explicit
// application for each version rather than relying on the parent model tag.
const capristoBodies: Record<string, string[]> = {
  '12cilindri/coupe': ['12cilindri_12cilindri'],
  '488/spider': ['488_spider', '488_gts'],
  '488/pista': ['488_pista', '488_pista_488'],
  'roma/coupe': ['roma_roma'],
  '812/superfast': ['812_superfast_with_opf', '812_superfast_without_opf'],
};

export function ferrariParts(products: CatalogProduct[], model: string, body?: string) {
  const variants = novitecListedVariants('ferrari', model);
  if (!body && variants.length) return modelOnlyExhausts(products, 'ferrari', model);
  if (body && !variants.some(v => v.key === body)) return [];
  const eligible = products.filter(eligiblePart);
  const scope = { make: 'ferrari', model, body, brand: 'novitec' };
  const novitec = prepareNovitecShop(filterProducts(eligible, scope), scope);
  const alias = model === 'gtc4_lusso' ? 'gtc4lusso' : model;
  const keys = capristoBodies[model + '/' + body] ?? [model + '_' + body];
  const capristo = filterProducts(eligible, { make: 'ferrari', model: alias, brand: 'capristo' })
    .filter(p => !body || tagsFor(p, 'fit').some(key => keys.includes(key)));
  // Raw product pages can have split model tags (e.g. GTB and GTS).
  // The verified application below checks make, model and version together.
  const valvetronic = filterProducts(eligible, { make: 'ferrari', brand: 'valvetronic' })
    .filter(p => valvetronicProductFitments(p, 'ferrari', alias).some(fit => !body || fit.key === body));
  const complete = (item: CatalogProduct) => Number(/exhaust system/i.test(item.title));
  capristo.sort((a, b) => complete(b) - complete(a));

  // Interleave suppliers while keeping NOVITEC's published order for each version.
  const gintani = eligible.filter(p => supplierOf(p) === 'gintani' && matchesVehicleModel(p, 'ferrari', model)
    && (!body || matchesVehicleVersion(p, 'ferrari', model, body)));
  const fi = eligible.filter(p => supplierOf(p) === 'fi-exhaust' && matchesVehicleModel(p, 'ferrari', model)
    && (!body || matchesVehicleVersion(p, 'ferrari', model, body)));
  const zacoe = eligible.filter(p => supplierOf(p) === 'zacoe' && matchesVehicleModel(p, 'ferrari', model) && (!body || matchesVehicleVersion(p, 'ferrari', model, body)));
  const groups = [novitec, capristo, valvetronic, gintani, fi, zacoe];
  return interleave(groups);
}

// Mix suppliers on the shop landing page without changing search relevance.
export function shopFeaturedOrder(products: CatalogProduct[]) {
  const groups = new Map(suppliers.map(({ slug }) => [slug, [] as CatalogProduct[]]));
  for (const product of products) {
    const supplier = supplierOf(product);
    if (supplier !== 'collectibles') groups.get(supplier)!.push(product);
  }
  for (const group of groups.values()) {
    group.sort((a, b) => Number(!!b.featuredImage) - Number(!!a.featuredImage));
  }
  return interleave([...groups.values()]);
}

function interleave(groups: CatalogProduct[][]) {
  const result: CatalogProduct[] = [];
  for (let i = 0; i < Math.max(...groups.map(group => group.length)); i++) {
    for (const group of groups) if (group[i]) result.push(group[i]);
  }
  return result;
}

// A supplier's model tag alone doesn't prove a specific trim or body style.
const versionFits: Record<string, string[]> = {
  'huracan/base': ['lp580', 'lp610', 'lp580_2', 'lp610_4', 'lp_580_2', 'lp_610_4'],
  'aventador/coupe': ['lp700', 'lp_700_4'],
  'urus/original': ['urus'],
};

export function eligiblePart(p: CatalogProduct) {
  if (supplierOf(p) === 'gintani') return !!reviewedGintani(p);
  return supplierOf(p) !== 'collectibles' && !p.tags.some(tag => held.has(tag));
}

export function matchesVehicleModel(p: CatalogProduct, make: string, model: string) {
  if (supplierOf(p) === 'fi-exhaust') return fiVehicles(p).some(fit => fit.make === make && fit.model === model);
  if (supplierOf(p) === 'gintani') return !!gintaniVersions(p, make, model);
  if (!tagsFor(p, 'model').some(tag => vehicleModelKey(make, tag) === model)) return false;
  const makes = tagsFor(p, 'make');
  if (!makes.includes(make)) return false;
  if (makes.length === 1) {
    if (supplierOf(p) === 'techart' && make === 'porsche' && tagsFor(p, 'fit').length) {
      const family = model === '911' ? /^99[12]_/ : model === 'cayenne' ? /^e3_/ : null;
      if (family) return tagsFor(p, 'fit').some(fit => family.test(fit));
    }
    return true;
  }
  // One CAPRISTO listing spans Alpina B3/B4 and BMW M cars. Never cross-join the tags.
  if (supplierOf(p) === 'capristo') return capristoProductFitments(p, make, model)
    .some(fit => make === 'alpina' ? fit.key.startsWith(model + '_') : make === 'bmw' && !fit.key.startsWith(model + '_'));
  return valvetronicProductFitments(p, make, model).length > 0;
}

export function matchesVehicleVersion(p: CatalogProduct, make: string, model: string, body: string) {
  if (supplierOf(p) === 'fi-exhaust') return fiVehicles(p).some(fit => fit.make === make && fit.model === model && fit.versions.includes(body));
  if (supplierOf(p) === 'gintani') return gintaniVersions(p, make, model)?.includes(body) ?? false;
  const keys = versionFits[model + '/' + body] ?? [body];
  if (supplierOf(p) === 'valvetronic') return valvetronicProductFitments(p, make, model)
    .some(fit => keys.includes(fit.key) || fit.key === model + '_' + body);
  return tagsFor(p, 'fit').some(fit => keys.some(key => fit === model + '_' + key));
}

// Keep unversioned exhausts discoverable without counting them as a confirmed match.
export function gintaniModelOptions(products: CatalogProduct[], make: string, model: string) {
  if (!novitecListedVariants(make, model).length) return [];
  return products.filter(p => gintaniVersions(p, make, model)?.length === 0);
}

export function modelOnlyExhausts(products: CatalogProduct[], make: string, model: string) {
  const options = gintaniModelOptions(products, make, model);
  if (!novitecListedVariants(make, model).length) return options;
  options.push(...products.filter(p => eligiblePart(p) && fiVehicles(p).some(fit =>
    fit.make === make && fit.model === model && !fit.versions.length)));
  if (!['rolls_royce', 'mclaren'].includes(make)) return options;
  return options.concat(products.filter(p => eligiblePart(p) && ['valvetronic', 'capristo'].includes(supplierOf(p))
    && p.tags.includes('category_exhaust') && !tagsFor(p, 'fit').length
    && matchesVehicleModel(p, make, model) && !valvetronicProductFitments(p, make, model).length));
}

export function vehicleParts(products: CatalogProduct[], make: string, model: string, body?: string) {
  if (make === 'ferrari') return ferrariParts(products, model, body);
  const versions = novitecListedVariants(make, model);
  if (!body && versions.length) return modelOnlyExhausts(products, make, model);
  if (body && !versions.some(v => v.key === body)) return [];
  const items = products.filter(p => eligiblePart(p) && tagsFor(p, 'make').includes(make));
  const scope = { brand: 'novitec', make, model, body };
  const groups = suppliers.map(({ slug }) => {
    if (slug === 'novitec') return prepareNovitecShop(filterProducts(items, scope), scope);
    const matches = items.filter(p => supplierOf(p) === slug && matchesVehicleModel(p, make, model)
      && (!body || matchesVehicleVersion(p, make, model, body)));
    if (slug === 'capristo') matches.sort((a, b) => Number(/exhaust system/i.test(b.title)) - Number(/exhaust system/i.test(a.title)));
    return matches;
  });
  return interleave(groups);
}

function cardProductTitle(product: CatalogProduct) {
  return product.handle === 'capristo-ferrari-f430-and-430-scuderia-sport-catalysts'
    ? 'Ferrari F430 Sport Catalytic Converters' : display812Title(product);
}

// Search spans vehicles. Keep the model and version in the title while moving
// recognisable part numbers onto the same reference line as the vehicle grid.
export function searchCardCopy(product: CatalogProduct, sku?: string) {
  const used = usedPartCopy(product);
  if (used) return used;
  const cleaned = cardProductTitle(product).replace(/^(?:NOVITEC|CAPRISTO|TECHART|Valvetronic Designs|GINTANI|FI Exhaust)\s+(?:[-–—]\s*)?/i, '');
  const ref = / - ((?:[CFLMR]\d[ -][A-Z0-9]{3}[ -]\d{2}|\d{2}[A-Z]{2}\d{8}|\d{3}\.\d{3}\.\d{3}\.\d{3}).*)$/i.exec(cleaned);
  const title = ref ? cleaned.slice(0, ref.index) : cleaned;
  const reference = ref?.[1] ?? sku;
  const suffix = reference && ' - ' + reference;
  const name = !ref && suffix && title.endsWith(suffix) ? title.slice(0, -suffix.length) : title;
  return { title: name || product.title, reference };
}

export function vehicleCardCopy(product: CatalogProduct, makeName: string, name: string) {
  if (makeName === 'Ferrari') return ferrariCardCopy(product, name);
  const { title: original, reference } = searchCardCopy(product);
  let title = original;
  const car = makeName + ' ' + name;
  if (title.endsWith(' for ' + car)) title = title.slice(0, -(' for ' + car).length);
  if (title.startsWith(car + ' ')) title = title.slice(car.length + 1);
  return { title: title || product.title, reference };
}

export function coupeParts(products: CatalogProduct[]) {
  return ferrariParts(products, '12cilindri', 'coupe');
}

export function ferrariCardCopy(product: CatalogProduct, name: string) {
  const supplier = supplierOf(product);
  const cleaned = cardProductTitle(product).replace(/^(?:NOVITEC|CAPRISTO|Valvetronic Designs|GINTANI|FI Exhaust)\s*(?:-\s*)?/i, '');
  const reference = / - ((?:F\d[ -]\d{3}[ -]\d{2}|\d{2}FE\d{8})[^]*)$/i.exec(cleaned);
  let title = reference ? cleaned.slice(0, reference.index) : cleaned;
  if (supplier === 'novitec' && name.startsWith('812 ') && product.tags.includes('model_812_competizione')) {
    title = title.replace(/ for Ferrari 812$/, '');
  }
  if (product.handle === spacer812 && name.startsWith('812 Competizione')) {
    return { title, reference: 'F5 812 10/ 11' };
  }
  // Retain restrictions and version names whenever the title covers more than this car.
  if (title.endsWith(' for Ferrari ' + name)) title = title.slice(0, -(' for Ferrari ' + name).length);
  if (title.startsWith('Ferrari ' + name + ' ')) title = title.slice(('Ferrari ' + name + ' ').length);
  const sku = supplier === 'novitec' && /-(f\d)-(\d{3})-(\d{2})$/i.exec(product.handle);
  return { title, reference: reference?.[1] ?? (sku ? sku.slice(1).join(' ').toUpperCase() : undefined) };
}

export function coupeCardCopy(title: string) {
  const match = /^(?:NOVITEC|CAPRISTO) - (.+) for Ferrari 12Cilindri - (.+)$/i.exec(title);
  return match ? { title: match[1].replace(/^Novitec /i, ''), reference: match[2] } : { title };
}

export type Availability = 'In Stock' | 'Special Order' | 'Out of stock';

export function variantAvailability(variants: { availableForSale: boolean; currentlyNotInStock: boolean }[]): Availability {
  if (variants.some(v => v.availableForSale && !v.currentlyNotInStock)) return 'In Stock';
  return variants.some(v => v.availableForSale) ? 'Special Order' : 'Out of stock';
}
