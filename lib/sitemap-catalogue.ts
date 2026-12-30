import type { CatalogProduct } from './shop/types';
import { partners } from '@/lib/partners';
import { buildVehicleChoices } from '@/app/preview/shop/vehicle-data';
import { filterProducts } from '@/lib/shop/taxonomy';
import { hasNovitecProgramme } from '@/lib/shop/novitec-variants';
import { lamborghiniVariantFamilies } from '@/lib/shop/novitec-lamborghini-range';
import { huracanVersions } from '@/lib/shop/novitec-huracan-fitment';
import { carBrandPath, supplierVehicleHref, vehicleBrowseHref } from '@/lib/shop/routes';
import { novitecModelKeys, novitecModelPath, novitecProductsForMake } from '@/lib/shop/novitec-models';
import { zacoeBrandPath, zacoeMakes, zacoeModels } from '@/lib/shop/zacoe-range';

// Preserve the same canonical fitment destinations used by the vehicle picker.
export function cataloguePaths(products: CatalogProduct[]) {
  const routes = ['/vehicles'];
  const choices = buildVehicleChoices(products);
  // Only standalone catalogues belong here. The picker's supplier links can
  // contain filters or legacy paths which are not independent landing pages.
  for (const [make, models] of Object.entries(choices)) {
    if (models.length) routes.push(carBrandPath(make));
    for (const model of models) {
      routes.push(vehicleBrowseHref(make, model.slug));
      for (const choice of model.variants ?? [model]) {
        if (choice.brands.some(brand => brand.slug === 'techart') && make === 'porsche' && ['911', 'cayenne'].includes(model.slug)) {
          routes.push('/brands/techart/' + model.slug);
        }
        if (!choice.brands.some(brand => brand.slug === 'novitec')) continue;
        if (hasNovitecProgramme(make, model.slug)) routes.push(supplierVehicleHref('novitec', make, model.slug));
        if (choice.body && hasNovitecProgramme(make, model.slug, choice.body)) {
          routes.push(supplierVehicleHref('novitec', make, model.slug, choice.body));
        }
      }
    }
  }
  for (const version of lamborghiniVariantFamilies.huracan) {
    const scope = { brand: 'novitec', make: 'lamborghini', model: 'huracan', body: version.key };
    for (const submodel of huracanVersions(scope)) {
      const exact = { ...scope, submodel: submodel.key };
      if (filterProducts(products, exact).length) routes.push(supplierVehicleHref('novitec', 'lamborghini', 'huracan', version.key, undefined, submodel.key));
    }
  }
  const lamborghiniModels = novitecModelKeys(novitecProductsForMake(products, 'lamborghini'), 'lamborghini');
  routes.push(...lamborghiniModels.filter(model => Object.hasOwn(lamborghiniVariantFamilies, model)).map(model => novitecModelPath('lamborghini', model)));
  routes.push(...zacoeMakes.map(make => zacoeBrandPath(make.slug)), ...zacoeModels.map(model => zacoeBrandPath(model.make, model.model)));
  routes.push('/brands', ...partners.map(p => `/brands/${p.slug}`), ...['ferrari', 'lamborghini', 'mclaren', 'rolls-royce'].map(make => `/brands/novitec/${make}`));
  return new Set(routes);
}
