import { mcLarenSpofecSystem } from '@/lib/shop/novitec-mclaren-spofec-system';
import { mclarenModelOrder } from '@/lib/shop/novitec-mclaren-range';
import { rollsRoyceModelOrder } from '@/lib/shop/novitec-rolls-royce-range';
import { cache } from 'react';
import { getCatalog } from '@/lib/shop/storefront';
import { novitecMakes, novitecModelName, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { ferrariSystems } from '@/lib/shop/novitec-ferrari-system';
import { ferrariModelOrder } from '@/lib/shop/novitec-ferrari-range';
import { hasNovitecFerrariPage, novitecListedVariants } from '@/lib/shop/novitec-variants';
import { lamborghiniSystems } from '@/lib/shop/novitec-lamborghini-system';
import { lamborghiniModelOrder } from '@/lib/shop/novitec-lamborghini-range';
import { huracanProductSkus, huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { ferrariParts, vehicleParts } from '@/lib/shop/vehicle-parts';
import { supplierVehicleHref } from '@/lib/shop/routes';
import type { VehicleOption } from '@/lib/shop/catalogue-fitments';

type Destination = VehicleOption & { href: string; builder?: boolean };
export type ProgrammeNavigation = {
  makes: Destination[];
  models: (Destination & { make: string; versions: Destination[]; sharedSystem?: boolean })[];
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
      return parts.length ? [{ slug: key, name: label, count: parts.length, builder: model === '12cilindri' || Object.hasOwn(ferrariSystems, model + '/' + key),
        href: supplierVehicleHref('novitec', 'ferrari', model, key) }] : [];
    });
    const count = ids.size || ferrariParts(ferrari, model).length;
    return count ? [{ make: 'ferrari', slug: model, name: modelName, count, versions, builder: versions.some(v => v.builder) || Object.hasOwn(ferrariSystems, model),
      sharedSystem: versions.length > 1 && (model === '12cilindri' || Object.hasOwn(ferrariSystems, model)),
      href: supplierVehicleHref('novitec', 'ferrari', model) }] : [];
  });
  const make = 'lamborghini';
  const range = novitecProductsForMake(catalog, make);
  const lamborghiniModels = lamborghiniModelOrder.flatMap(model => {
    const name = novitecModelName(model);
    const ids = new Set<string>();
    const versions = novitecListedVariants(make, model).flatMap(({ key, name: fullName }) => {
      const parts = vehicleParts(range, make, model, key);
      parts.forEach(part => ids.add(part.id));
      if (!parts.length) return [];
      const scope = { brand: 'novitec', make, model, body: key };
      const label = key === 'original' ? 'Original' : key === 'base' ? 'LP 580-2 / 610-4'
        : fullName === name ? 'Coupé' : fullName.replace(name + ' ', '');
      const trims = huracanVersions(scope).flatMap(({ key: submodel }) => {
        const count = parts.filter(p => huracanProductSkus({ ...scope, submodel }, p.handle)?.length).length;
        const drive = key === 'performante' ? '' : submodel.startsWith('rwd') ? 'RWD ' : 'AWD ';
        const roof = submodel.endsWith('spyder') ? 'Spyder' : 'Coupé';
        return count ? [{ slug: key + '/' + submodel, count, builder: !!lamborghiniSystems[model + '/' + key + '/' + submodel], name: (key === 'base' ? '' : label + ' ') + drive + roof,
          href: supplierVehicleHref('novitec', make, model, key, undefined, submodel) }] : [];
      });
      return [{ slug: key, name: label, count: parts.length,
        builder: !!lamborghiniSystems[model + '/' + key] || trims.some(t => t.builder), href: supplierVehicleHref('novitec', make, model, key) }, ...trims];
    });
    const count = ids.size || vehicleParts(range, make, model).length;
    return count ? [{ make, slug: model, name, count, versions, builder: versions.some(v => v.builder) || Object.hasOwn(lamborghiniSystems, model), href: supplierVehicleHref('novitec', make, model) }] : [];
  });
  function otherModels(slug: 'mclaren' | 'rolls-royce', order: string[]) {
    const { tag, name: marque } = novitecMakes[slug];
    const products = novitecProductsForMake(catalog, tag);
    return order.flatMap(model => {
      const name = novitecModelName(model);
      const ids = new Set<string>();
      const versions = novitecListedVariants(tag, model).flatMap(({ key, name: version }) => {
        const parts = vehicleParts(products, tag, model, key);
        parts.forEach(p => ids.add(p.id));
        return parts.length ? [{ slug: key, name: model === 'ghost' ? version : version.replace(name + ' ', ''), count: parts.length,
          builder: !!mcLarenSpofecSystem(marque, model + '/' + key),
          href: supplierVehicleHref('novitec', tag, model, key) }] : [];
      });
      const count = ids.size || vehicleParts(products, tag, model).length;
      const system = mcLarenSpofecSystem(marque, model);
      return count ? [{ make: slug, slug: model, name, count, versions,
        builder: !!system || versions.some(v => v.builder), sharedSystem: !!system && versions.length > 1,
        href: supplierVehicleHref('novitec', tag, model) }] : [];
    });
  }
  return { makes, models: [...ferrariModels, ...lamborghiniModels,
    ...otherModels('mclaren', mclarenModelOrder), ...otherModels('rolls-royce', rollsRoyceModelOrder)] };
});

export async function programmeNavigation(make = '', model = '', body = ''): Promise<ProgrammeNavigation> {
  return { ...await programmes(), make: make.replaceAll('_', '-'), model, body };
}
