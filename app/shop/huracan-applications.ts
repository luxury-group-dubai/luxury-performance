import 'server-only';
import { huracanExhaustApplications } from '@/lib/shop/huracan-exhausts';
import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { huracanVariantDetails, lowestPrice } from '@/lib/shop/novitec-huracan-variants';
import type { HuracanMatch } from '@/lib/shop/huracan-selection';
import { supplierVehicleHref } from '@/lib/shop/routes';
import { variantAvailability } from '@/lib/shop/vehicle-parts';
import type { CatalogProduct } from '@/lib/shop/types';

export async function huracanApplications(products: (CatalogProduct & { versions?: string[] })[], body?: string) {
  const scope = { brand: 'novitec', make: 'lamborghini', model: 'huracan' };
  const scopes = (body ? [body] : ['base', 'evo', 'performante']).flatMap(version =>
    huracanVersions({ ...scope, body: version }).map(({ key }) => ({
      ...scope, body: version, submodel: key, resultKey: version + '/' + key,
    })));
  const matches: Record<string, HuracanMatch[]> = {};
  // Submodel keys repeat across editions. Batch once, but retain the full key.
  const details = await huracanVariantDetails(products, scopes);
  for (const { body: version, submodel, resultKey } of scopes) {
    const href = supplierVehicleHref('novitec', 'lamborghini', 'huracan', version, undefined, submodel);
    for (const [handle, variants] of Object.entries(details[resultKey])) {
      const refs = [...new Set(variants.map(v => v.sku).filter(Boolean))];
      (matches[handle] ??= []).push({
        version, style: submodel.endsWith('spyder') ? 'spyder' : 'coupe',
        drive: version === 'performante' ? undefined : submodel.startsWith('rwd') ? 'rwd' : 'awd',
        href, price: lowestPrice(variants), availability: variantAvailability(variants),
        reference: refs.slice(0, 2).join(' / ') + (refs.length > 2 ? ' …' : ''),
      });
    }
  }
  // STO, Tecnica and Sterrato have only one body style. Never infer a roof
  // for the other editions from a model-level exhaust or accessory listing.
  for (const product of products) {
    const versions = product.versions ?? [];
    const exhausts = huracanExhaustApplications(product, versions);
    if (exhausts.length) (matches[product.handle] ??= []).push(...exhausts);
    for (const version of versions) {
      if (['sto', 'tecnica', 'sterrato'].includes(version)) {
        (matches[product.handle] ??= []).push({ version, style: 'coupe' });
      }
    }
  }
  return { body, matches };
}
