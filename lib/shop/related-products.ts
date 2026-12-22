import { verifiedProductApplications, type Application } from './product-applications';
import { audiC8ExhaustHandle, audiC8ExhaustSourceHandles } from './capristo-audi-exhaust';
import { capristoProductGroups, capristoSourceHandles } from './capristo-product-groups';
import { r8DraftHandles, r8GroupedSourceHandles } from './capristo-r8';
import { jaguarExhaustHandles, jaguarExhaustSourceHandles, jaguarValvedExhaustHandle } from './jaguar-exhausts';
import { categoryOf, supplierOf } from './taxonomy';
import type { CatalogProduct } from './types';
import { valvetronicVehicles } from './valvetronic-fitment';

type Selection = { products: CatalogProduct[]; sameModel: boolean; makeKey?: string };
const replacements = [
  ...capristoProductGroups.map(group => ({ required: [group.handle], superseded: capristoSourceHandles(group) })),
  { required: [jaguarValvedExhaustHandle], superseded: [...jaguarExhaustSourceHandles, ...jaguarExhaustHandles.slice(1)] },
  { required: jaguarExhaustHandles.slice(1), superseded: jaguarExhaustSourceHandles },
  { required: [audiC8ExhaustHandle], superseded: audiC8ExhaustSourceHandles },
  { required: r8DraftHandles, superseded: r8GroupedSourceHandles },
];

export function supersededProductHandles(catalog: readonly CatalogProduct[]) {
  const published = new Set(catalog.map(product => product.handle));
  return new Set(replacements.filter(group => group.required.every(handle => published.has(handle)))
    .flatMap(group => [...group.superseded]));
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
  const currentApps = verifiedProductApplications(current, makes);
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
  const handles = supersededProductHandles(catalog);
  handles.add(current.handle);
  for (const product of catalog) {
    if (!product.handle || ids.has(product.id) || handles.has(product.handle) || !product.availableForSale) continue;
    const apps = verifiedProductApplications(product, makes);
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
