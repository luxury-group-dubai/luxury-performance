import { vehicleModelKey } from '@/app/preview/shop/vehicle-navigation';
import { capristoProductFitments } from './capristo-fitment';
import { f8Bodies, f8BodyMatch } from './novitec-f8-fitment';
import { ferrariVersionMatch } from './novitec-ferrari-fitment';
import type { CatalogProduct } from './types';
import { supplierOf, tagsFor, techartGeneration } from './taxonomy';
import { valvetronicProductFitments, valvetronicVehicles } from './valvetronic-fitment';

export type Application = { make: string; model: string; fits: string[] };
const excluded = new Set(['review_fitment', 'fitment_pending', 'fit_universal', 'universal']);

export function verifiedProductApplications(product: CatalogProduct, makes: ReadonlySet<string>): Application[] {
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
