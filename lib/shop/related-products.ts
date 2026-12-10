import { vehicleModelKey } from '@/app/preview/shop/vehicle-navigation';
import { audiC8ExhaustHandle, audiC8ExhaustSourceHandles } from './capristo-audi-exhaust';
import { capristoProductFitments } from './capristo-fitment';
import { capristoProductGroups } from './capristo-product-groups';
import { r8DraftHandles, r8GroupedSourceHandles } from './capristo-r8';
import { jaguarExhaustHandles, jaguarExhaustSourceHandles, jaguarValvedExhaustHandle } from './jaguar-exhausts';
import { f8Bodies, f8BodyMatch } from './novitec-f8-fitment';
import { ferrariVersionMatch } from './novitec-ferrari-fitment';
import { categoryOf, supplierOf, tagsFor, techartGeneration } from './taxonomy';
import type { CatalogProduct } from './types';
import { valvetronicProductFitments, valvetronicVehicles } from './valvetronic-fitment';

type Application = { make: string; model: string; fits: string[] };
type Selection = { products: CatalogProduct[]; sameModel: boolean; makeKey?: string };
const excluded = new Set(['review_fitment', 'fitment_pending', 'fit_universal', 'universal']);
const replacements = [
  ...capristoProductGroups.map(group => ({ required: [group.handle], superseded: group.sourceHandles })),
  { required: [jaguarValvedExhaustHandle], superseded: [...jaguarExhaustSourceHandles, ...jaguarExhaustHandles.slice(1)] },
  { required: jaguarExhaustHandles.slice(1), superseded: jaguarExhaustSourceHandles },
  { required: [audiC8ExhaustHandle], superseded: audiC8ExhaustSourceHandles },
  { required: r8DraftHandles, superseded: r8GroupedSourceHandles },
];

function applications(product: CatalogProduct, makes: ReadonlySet<string>): Application[] {
  const supplier = supplierOf(product);
  if (supplier === 'collectibles' || product.tags.some(tag => excluded.has(tag)) || /\buniversal\b/i.test(product.title)) return [];
  if (supplier === 'valvetronic') {
    // The old import split chassis codes and trims into separate model tags.
    return (valvetronicVehicles(product) ?? []).filter(v => makes.has(v.make)).map(v => ({
      make: v.make, model: vehicleModelKey(v.make, v.model),
      fits: valvetronicProductFitments(product, v.make, v.model).map(fit => fit.key),
    }));
  }

  const taggedMakes = tagsFor(product, 'make');
  // Unpaired make/model lists cannot establish which model belongs to which make.
  if (taggedMakes.length !== 1 || !makes.has(taggedMakes[0])) return [];
  const make = taggedMakes[0];
  const models = tagsFor(product, 'model');
  const rawFits = tagsFor(product, 'fit');
  return models.flatMap(model => {
    let fits = rawFits;
    if (supplier === 'capristo' && rawFits.length) {
      const scoped = capristoProductFitments(product, make, model);
      if (!scoped.length && models.length > 1) return [];
      if (scoped.length) fits = scoped.map(fit => fit.key);
    }
    if (supplier === 'techart' && (model === '911' || model === 'cayenne')) {
      fits = rawFits.filter(fit => model === '911' ? /^99[12]_/.test(fit) : /^e3_/.test(fit));
      if (rawFits.length && !fits.length) return [];
      // Generation tags accompany trim-specific tags and do not establish all-trim fitment.
      fits = fits.filter(fit => techartGeneration(fit) !== fit || !fits.some(other => other.startsWith(fit + '_')));
    }
    if (supplier === 'novitec' && make === 'ferrari') {
      const family = model.split('_')[0];
      if (family === 'f8') {
        fits = f8Bodies.filter(body => f8BodyMatch(product, body.key) === 'allowed').map(body => body.key);
        return fits.length ? [{ make, model: family, fits }] : [];
      }
      if (family === 'sf90' || family === '812') {
        const bodies = family === 'sf90' ? ['stradale', 'spider'] as const : ['superfast', 'gts'] as const;
        fits = bodies.filter(body => ferrariVersionMatch(product, body) === 'allowed');
        return fits.length ? [{ make, model: family, fits }] : [];
      }
    }
    return [{ make, model: vehicleModelKey(make, model), fits }];
  });
}

function overlap(a: Application, b: Application) {
  if (a.make !== b.make || a.model !== b.model) return 0;
  if (!a.fits.length || !b.fits.length) return 1;
  return a.fits.some(fit => b.fits.includes(fit)) ? 2 : 0;
}

function partsCategory(product: CatalogProduct) {
  return supplierOf(product) === 'valvetronic' ? 'Exhaust' : categoryOf(product);
}

export function selectRelatedProducts(
  current: CatalogProduct, catalog: readonly CatalogProduct[], verifiedMakeKeys: readonly string[], limit = 4,
): Selection {
  const empty: Selection = { products: [], sameModel: false };
  const makes = new Set(verifiedMakeKeys);
  if (!makes.size || limit <= 0) return empty;
  const currentApps = applications(current, makes);
  if (!currentApps.length) return empty;
  const currentMake = currentApps[0].make;
  const singleMake = currentApps.every(app => app.make === currentMake);
  const category = partsCategory(current);
  const supplier = supplierOf(current);
  const chassis = new Set(supplier === 'valvetronic'
    ? valvetronicVehicles(current)?.map(v => v.generation).filter(Boolean) : []);
  const direct: { product: CatalogProduct; score: number }[] = [];
  const other: typeof direct = [];
  const ids = new Set([current.id]);
  const published = new Set(catalog.map(product => product.handle));
  const handles = new Set([current.handle, ...replacements.filter(group => group.required.every(handle => published.has(handle)))
    .flatMap(group => [...group.superseded])]);
  for (const product of catalog) {
    if (!product.handle || ids.has(product.id) || handles.has(product.handle) || !product.availableForSale) continue;
    const apps = applications(product, makes);
    if (!apps.length) continue;
    const sameSupplier = supplierOf(product) === supplier;
    const sameCategory = partsCategory(product) === category;
    const strength = Math.max(...apps.flatMap(app => currentApps.map(origin => overlap(origin, app))));
    if (strength) {
      direct.push({ product, score: strength * 4 + Number(sameCategory) * 2 + Number(sameSupplier) });
    } else {
      // A different car in the same category is an explicitly labelled browsing fallback.
      // Never use it to surface a conflicting generation/trim for this model.
      if (!singleMake || !sameCategory || category === 'Other parts' || apps.some(app =>
        app.make !== currentMake || currentApps.some(origin => origin.model === app.model))) continue;
      const sameChassis = sameSupplier && supplier === 'valvetronic' &&
        valvetronicVehicles(product)?.some(v => v.generation && chassis.has(v.generation));
      other.push({ product, score: Number(sameSupplier) * 2 + Number(!!sameChassis) });
    }
    ids.add(product.id);
    handles.add(product.handle);
  }
  const sameModel = direct.length > 0;
  const candidates = sameModel ? direct : other;
  const products = candidates.sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title) ||
    a.product.handle.localeCompare(b.product.handle)).slice(0, limit).map(candidate => candidate.product);
  return { products, sameModel, ...(!sameModel && products.length ? { makeKey: currentMake } : {}) };
}
