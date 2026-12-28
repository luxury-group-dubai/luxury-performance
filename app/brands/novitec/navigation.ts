import { cache } from 'react';
import { getCatalog } from '@/lib/shop/storefront';
import { novitecMakes, novitecModelName, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { ferrariModelOrder } from '@/lib/shop/novitec-ferrari-range';
import { hasNovitecFerrariPage, novitecListedVariants } from '@/lib/shop/novitec-variants';
import { ferrariParts } from '@/lib/shop/vehicle-parts';
import { supplierVehicleHref } from '@/lib/shop/routes';
import type { VehicleOption } from '@/lib/shop/catalogue-fitments';

type Destination = VehicleOption & { href: string; builder?: boolean };
export type ProgrammeNavigation = {
  makes: Destination[];
  models: (Destination & { make: string; versions: Destination[] })[];
  make: string;
  model: string;
  body: string;
};

// The finder links to real programmes. Count the union of their parts so shared SKUs
// appear only once on a model page, even when they fit several versions.
const programmes = cache(async () => {
  const catalog = await getCatalog();
  const makes = Object.entries(novitecMakes).map(([slug, { tag, name }]) => ({
    slug, name, count: novitecProductsForMake(catalog, tag).length, href: '/brands/novitec/' + slug,
  })).filter(make => make.count);
  const ferrari = novitecProductsForMake(catalog, 'ferrari');
  const ferrariModels = ferrariModelOrder.filter(model => hasNovitecFerrariPage(model)).flatMap(model => {
    const modelName = novitecModelName(model);
    const ids = new Set<string>();
    const versions = novitecListedVariants('ferrari', model).flatMap(({ key, name }) => {
      const parts = ferrariParts(ferrari, model, key);
      parts.forEach(part => ids.add(part.id));
      const label = name.startsWith(modelName + ' ') ? name.slice(modelName.length + 1) : name;
      return parts.length ? [{ slug: key, name: label, count: parts.length, builder: model === '12cilindri',
        href: supplierVehicleHref('novitec', 'ferrari', model, key) }] : [];
    });
    const count = ids.size || ferrariParts(ferrari, model).length;
    return count ? [{ make: 'ferrari', slug: model, name: modelName, count, versions,
      href: supplierVehicleHref('novitec', 'ferrari', model) }] : [];
  });
  return { makes, models: ferrariModels };
});

export async function programmeNavigation(make = '', model = '', body = ''): Promise<ProgrammeNavigation> {
  return { ...await programmes(), make, model, body };
}
